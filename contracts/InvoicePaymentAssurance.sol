// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract InvoicePaymentAssurance {
    
    enum InvoiceStatus { Created, Approved, Paid, Disputed, Resolved, Rejected }
    enum DisputeStatus { None, BuyerDispute, SellerDispute, Resolved }
    
    struct Invoice {
        uint256 id;
        address freelancer;
        address client;
        string description;
        uint256 amount;
        uint256 createdAt;
        uint256 approvedAt;
        uint256 paidAt;
        InvoiceStatus status;
        DisputeStatus disputeStatus;
        string disputeReason;
        address resolver;
        bool exists;
    }
    
    struct Escrow {
        uint256 invoiceId;
        address holder;
        uint256 amount;
        bool active;
    }
    
    mapping(uint256 => Invoice) public invoices;
    mapping(uint256 => Escrow) public escrows;
    mapping(address => uint256[]) public freelancerInvoices;
    mapping(address => uint256[]) public clientInvoices;
    
    uint256 public invoiceCount;
    uint256 public platformFeePercent = 1; // 1% platform fee
    
    event InvoiceCreated(
        uint256 indexed invoiceId,
        address indexed freelancer,
        address indexed client,
        uint256 amount
    );
    
    event InvoiceApproved(uint256 indexed invoiceId, address indexed client);
    event InvoicePaid(uint256 indexed invoiceId, address indexed client);
    event DisputeRaised(uint256 indexed invoiceId, address indexed raiser, string reason);
    event DisputeResolved(uint256 indexed invoiceId, address indexed resolver, bool refundToClient);
    event PaymentReleased(uint256 indexed invoiceId, address indexed freelancer, uint256 amount);
    event PaymentRefunded(uint256 indexed invoiceId, address indexed client, uint256 amount);
    
    modifier onlyFreelancer(uint256 _invoiceId) {
        require(msg.sender == invoices[_invoiceId].freelancer, "Only freelancer can call");
        _;
    }
    
    modifier onlyClient(uint256 _invoiceId) {
        require(msg.sender == invoices[_invoiceId].client, "Only client can call");
        _;
    }
    
    modifier invoiceExists(uint256 _invoiceId) {
        require(invoices[_invoiceId].exists, "Invoice does not exist");
        _;
    }
    
    modifier invoiceNotPaid(uint256 _invoiceId) {
        require(invoices[_invoiceId].status != InvoiceStatus.Paid, "Invoice already paid");
        _;
    }
    
    function createInvoice(
        address _client,
        string memory _description,
        uint256 _amount
    ) external returns (uint256) {
        require(_client != address(0), "Invalid client address");
        require(_amount > 0, "Amount must be greater than 0");
        
        invoiceCount++;
        
        Invoice storage invoice = invoices[invoiceCount];
        invoice.id = invoiceCount;
        invoice.freelancer = msg.sender;
        invoice.client = _client;
        invoice.description = _description;
        invoice.amount = _amount;
        invoice.createdAt = block.timestamp;
        invoice.status = InvoiceStatus.Created;
        invoice.disputeStatus = DisputeStatus.None;
        invoice.exists = true;
        
        freelancerInvoices[msg.sender].push(invoiceCount);
        clientInvoices[_client].push(invoiceCount);
        
        emit InvoiceCreated(invoiceCount, msg.sender, _client, _amount);
        
        return invoiceCount;
    }
    
    function approveInvoice(uint256 _invoiceId) 
        external 
        onlyClient(_invoiceId) 
        invoiceExists(_invoiceId)
        invoiceNotPaid(_invoiceId)
    {
        Invoice storage invoice = invoices[_invoiceId];
        require(invoice.status == InvoiceStatus.Created, "Invoice not in created state");
        
        invoice.status = InvoiceStatus.Approved;
        invoice.approvedAt = block.timestamp;
        
        emit InvoiceApproved(_invoiceId, msg.sender);
    }
    
    function depositToEscrow(uint256 _invoiceId) 
        external 
        payable 
        onlyClient(_invoiceId) 
        invoiceExists(_invoiceId)
        invoiceNotPaid(_invoiceId)
    {
        Invoice storage invoice = invoices[_invoiceId];
        require(invoice.status == InvoiceStatus.Approved, "Invoice not approved");
        require(msg.value >= invoice.amount, "Insufficient payment amount");
        
        escrows[_invoiceId] = Escrow({
            invoiceId: _invoiceId,
            holder: address(this),
            amount: msg.value,
            active: true
        });
        
        invoice.status = InvoiceStatus.Paid;
        invoice.paidAt = block.timestamp;
        
        emit InvoicePaid(_invoiceId, msg.sender);
    }
    
    function releasePayment(uint256 _invoiceId) 
        external 
        onlyFreelancer(_invoiceId) 
        invoiceExists(_invoiceId)
    {
        Invoice storage invoice = invoices[_invoiceId];
        require(invoice.status == InvoiceStatus.Paid, "Invoice not paid");
        require(invoice.disputeStatus == DisputeStatus.None, "Dispute active");
        
        Escrow storage escrow = escrows[_invoiceId];
        require(escrow.active, "Escrow not active");
        
        uint256 platformFee = (invoice.amount * platformFeePercent) / 100;
        uint256 freelancerAmount = invoice.amount - platformFee;
        
        escrow.active = false;
        invoice.status = InvoiceStatus.Resolved;
        
        bool success = payable(invoice.freelancer).send(freelancerAmount);
        require(success, "Payment to freelancer failed");
        
        if (platformFee > 0) {
            bool feeSuccess = payable(msg.sender).send(platformFee);
            require(feeSuccess, "Platform fee transfer failed");
        }
        
        emit PaymentReleased(_invoiceId, invoice.freelancer, freelancerAmount);
    }
    
    function raiseDispute(uint256 _invoiceId, string memory _reason) 
        external 
        invoiceExists(_invoiceId)
        invoiceNotPaid(_invoiceId)
    {
        Invoice storage invoice = invoices[_invoiceId];
        require(
            msg.sender == invoice.freelancer || msg.sender == invoice.client,
            "Only parties can raise dispute"
        );
        require(invoice.disputeStatus == DisputeStatus.None, "Dispute already exists");
        
        if (msg.sender == invoice.client) {
            invoice.disputeStatus = DisputeStatus.BuyerDispute;
        } else {
            invoice.disputeStatus = DisputeStatus.SellerDispute;
        }
        
        invoice.disputeReason = _reason;
        
        emit DisputeRaised(_invoiceId, msg.sender, _reason);
    }
    
    function resolveDispute(uint256 _invoiceId, bool refundToClient) 
        external 
        invoiceExists(_invoiceId)
    {
        Invoice storage invoice = invoices[_invoiceId];
        require(invoice.disputeStatus != DisputeStatus.None, "No active dispute");
        require(msg.sender == invoice.freelancer || msg.sender == invoice.client, "Only parties can resolve");
        
        Escrow storage escrow = escrows[_invoiceId];
        require(escrow.active, "Escrow not active");
        
        escrow.active = false;
        invoice.disputeStatus = DisputeStatus.Resolved;
        invoice.resolver = msg.sender;
        
        if (refundToClient) {
            bool success = payable(invoice.client).send(escrow.amount);
            require(success, "Refund to client failed");
            emit PaymentRefunded(_invoiceId, invoice.client, escrow.amount);
        } else {
            uint256 platformFee = (invoice.amount * platformFeePercent) / 100;
            uint256 freelancerAmount = invoice.amount - platformFee;
            
            bool success = payable(invoice.freelancer).send(freelancerAmount);
            require(success, "Payment to freelancer failed");
            
            if (platformFee > 0) {
                bool feeSuccess = payable(msg.sender).send(platformFee);
                require(feeSuccess, "Platform fee transfer failed");
            }
            
            emit PaymentReleased(_invoiceId, invoice.freelancer, freelancerAmount);
        }
        
        invoice.status = InvoiceStatus.Resolved;
    }
    
    function rejectInvoice(uint256 _invoiceId) 
        external 
        onlyClient(_invoiceId) 
        invoiceExists(_invoiceId)
    {
        Invoice storage invoice = invoices[_invoiceId];
        require(invoice.status == InvoiceStatus.Created, "Invoice not in created state");
        require(invoice.disputeStatus == DisputeStatus.None, "Dispute active");
        
        invoice.status = InvoiceStatus.Rejected;
    }
    
    function getInvoice(uint256 _invoiceId) 
        external 
        view 
        returns (
            uint256 id,
            address freelancer,
            address client,
            string memory description,
            uint256 amount,
            uint256 createdAt,
            uint256 approvedAt,
            uint256 paidAt,
            InvoiceStatus status,
            DisputeStatus disputeStatus,
            string memory disputeReason
        )
    {
        Invoice storage invoice = invoices[_invoiceId];
        return (
            invoice.id,
            invoice.freelancer,
            invoice.client,
            invoice.description,
            invoice.amount,
            invoice.createdAt,
            invoice.approvedAt,
            invoice.paidAt,
            invoice.status,
            invoice.disputeStatus,
            invoice.disputeReason
        );
    }
    
    function getFreelancerInvoices(address _freelancer) 
        external 
        view 
        returns (uint256[] memory)
    {
        return freelancerInvoices[_freelancer];
    }
    
    function getClientInvoices(address _client) 
        external 
        view 
        returns (uint256[] memory)
    {
        return clientInvoices[_client];
    }
    
    function getEscrowDetails(uint256 _invoiceId) 
        external 
        view 
        returns (
            uint256 invoiceId,
            address holder,
            uint256 amount,
            bool active
        )
    {
        Escrow storage escrow = escrows[_invoiceId];
        return (
            escrow.invoiceId,
            escrow.holder,
            escrow.amount,
            escrow.active
        );
    }
    
    receive() external payable {}
}
