const { Web3 } = require('web3');

class BlockchainService {
    constructor() {
        this.web3 = null;
        this.contract = null;
        this.account = null;
    }

    async initialize(providerUrl, contractABI, contractAddress) {
        try {
            // Initialize Web3
            if (providerUrl) {
                this.web3 = new Web3(providerUrl);
            } else {
                // Default to local Ganache
                this.web3 = new Web3('http://127.0.0.1:7545');
            }

            // Get accounts
            const accounts = await this.web3.eth.getAccounts();
            this.account = accounts[0];

            // Initialize contract
            if (contractABI && contractAddress) {
                this.contract = new this.web3.eth.Contract(contractABI, contractAddress);
            }

            console.log('✅ Blockchain service initialized');
            console.log(`📍 Connected to: ${providerUrl || 'http://127.0.0.1:7545'}`);
            console.log(`👤 Account: ${this.account}`);
            
            return true;
        } catch (error) {
            console.error('❌ Blockchain initialization failed:', error.message);
            return false;
        }
    }

    async createInvoice(clientAddress, description, amount) {
        try {
            if (!this.contract) {
                throw new Error('Contract not initialized');
            }

            // Call the method to get the return value
            const invoiceId = await this.contract.methods.createInvoice(
                clientAddress,
                description,
                amount
            ).call({ from: this.account });

            // Send the transaction
            const receipt = await this.contract.methods.createInvoice(
                clientAddress,
                description,
                amount
            ).send({ from: this.account });
            
            return {
                success: true,
                invoiceId: invoiceId.toString(),
                txHash: receipt.transactionHash,
                receipt
            };
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }

    async approveInvoice(invoiceId) {
        try {
            const receipt = await this.contract.methods.approveInvoice(invoiceId)
                .send({ from: this.account });

            return {
                success: true,
                txHash: receipt.transactionHash
            };
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }

    async depositToEscrow(invoiceId, amount) {
        try {
            const receipt = await this.contract.methods.depositToEscrow(invoiceId)
                .send({ 
                    from: this.account,
                    value: amount
                });

            return {
                success: true,
                txHash: receipt.transactionHash
            };
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }

    async releasePayment(invoiceId) {
        try {
            const receipt = await this.contract.methods.releasePayment(invoiceId)
                .send({ from: this.account });

            return {
                success: true,
                txHash: receipt.transactionHash
            };
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }

    async raiseDispute(invoiceId, reason) {
        try {
            const receipt = await this.contract.methods.raiseDispute(invoiceId, reason)
                .send({ from: this.account });

            return {
                success: true,
                txHash: receipt.transactionHash
            };
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }

    async resolveDispute(invoiceId, refundToClient) {
        try {
            const receipt = await this.contract.methods.resolveDispute(invoiceId, refundToClient)
                .send({ from: this.account });

            return {
                success: true,
                txHash: receipt.transactionHash
            };
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }

    async getInvoice(invoiceId) {
        try {
            const invoice = await this.contract.methods.getInvoice(invoiceId).call();
            const toTimestamp = (val) => (val != null && val !== '0') ? new Date(Number(val) * 1000) : null;

            return {
                success: true,
                data: {
                    id: invoice.id,
                    freelancer: invoice.freelancer,
                    client: invoice.client,
                    description: invoice.description,
                    amount: invoice.amount,
                    createdAt: toTimestamp(invoice.createdAt),
                    approvedAt: toTimestamp(invoice.approvedAt),
                    paidAt: toTimestamp(invoice.paidAt),
                    status: this.getStatusName(invoice.status),
                    disputeStatus: this.getDisputeStatusName(invoice.disputeStatus),
                    disputeReason: invoice.disputeReason
                }
            };
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }

    getStatusName(statusCode) {
        const statuses = ['Created', 'Approved', 'Paid', 'Disputed', 'Resolved', 'Rejected'];
        return statuses[statusCode] || 'Unknown';
    }

    getDisputeStatusName(statusCode) {
        const statuses = ['None', 'BuyerDispute', 'SellerDispute', 'Resolved'];
        return statuses[statusCode] || 'Unknown';
    }

    async getFreelancerInvoices(freelancerAddress) {
        try {
            const invoiceIds = await this.contract.methods.getFreelancerInvoices(freelancerAddress).call();
            return {
                success: true,
                invoiceIds
            };
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }

    async getClientInvoices(clientAddress) {
        try {
            const invoiceIds = await this.contract.methods.getClientInvoices(clientAddress).call();
            return {
                success: true,
                invoiceIds
            };
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }
}

module.exports = new BlockchainService();
