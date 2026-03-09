import React, { useState, useEffect } from 'react';
import Web3 from 'web3';
import axios from 'axios';

const API_URL = 'http://localhost:3001/api';

function App() {
  const [account, setAccount] = useState(null);
  const [web3, setWeb3] = useState(null);
  const [contract, setContract] = useState(null);
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  
  // Form state
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [clientAddress, setClientAddress] = useState('');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [activeRole, setActiveRole] = useState('freelancer');

  const CONTRACT_ABI = [
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "invoiceId",
        "type": "uint256"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "raiser",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "string",
        "name": "reason",
        "type": "string"
      }
    ],
    "name": "DisputeRaised",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "invoiceId",
        "type": "uint256"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "resolver",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "bool",
        "name": "refundToClient",
        "type": "bool"
      }
    ],
    "name": "DisputeResolved",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "invoiceId",
        "type": "uint256"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "client",
        "type": "address"
      }
    ],
    "name": "InvoiceApproved",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "invoiceId",
        "type": "uint256"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "freelancer",
        "type": "address"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "client",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "amount",
        "type": "uint256"
      }
    ],
    "name": "InvoiceCreated",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "invoiceId",
        "type": "uint256"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "client",
        "type": "address"
      }
    ],
    "name": "InvoicePaid",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "invoiceId",
        "type": "uint256"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "client",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "amount",
        "type": "uint256"
      }
    ],
    "name": "PaymentRefunded",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "invoiceId",
        "type": "uint256"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "freelancer",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "amount",
        "type": "uint256"
      }
    ],
    "name": "PaymentReleased",
    "type": "event"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "_invoiceId",
        "type": "uint256"
      }
    ],
    "name": "approveInvoice",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      },
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "name": "clientInvoices",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "_client",
        "type": "address"
      },
      {
        "internalType": "string",
        "name": "_description",
        "type": "string"
      },
      {
        "internalType": "uint256",
        "name": "_amount",
        "type": "uint256"
      }
    ],
    "name": "createInvoice",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "_invoiceId",
        "type": "uint256"
      }
    ],
    "name": "depositToEscrow",
    "outputs": [],
    "stateMutability": "payable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "name": "escrows",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "invoiceId",
        "type": "uint256"
      },
      {
        "internalType": "address",
        "name": "holder",
        "type": "address"
      },
      {
        "internalType": "uint256",
        "name": "amount",
        "type": "uint256"
      },
      {
        "internalType": "bool",
        "name": "active",
        "type": "bool"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      },
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "name": "freelancerInvoices",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "_client",
        "type": "address"
      }
    ],
    "name": "getClientInvoices",
    "outputs": [
      {
        "internalType": "uint256[]",
        "name": "",
        "type": "uint256[]"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "_invoiceId",
        "type": "uint256"
      }
    ],
    "name": "getEscrowDetails",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "invoiceId",
        "type": "uint256"
      },
      {
        "internalType": "address",
        "name": "holder",
        "type": "address"
      },
      {
        "internalType": "uint256",
        "name": "amount",
        "type": "uint256"
      },
      {
        "internalType": "bool",
        "name": "active",
        "type": "bool"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "_freelancer",
        "type": "address"
      }
    ],
    "name": "getFreelancerInvoices",
    "outputs": [
      {
        "internalType": "uint256[]",
        "name": "",
        "type": "uint256[]"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "_invoiceId",
        "type": "uint256"
      }
    ],
    "name": "getInvoice",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "id",
        "type": "uint256"
      },
      {
        "internalType": "address",
        "name": "freelancer",
        "type": "address"
      },
      {
        "internalType": "address",
        "name": "client",
        "type": "address"
      },
      {
        "internalType": "string",
        "name": "description",
        "type": "string"
      },
      {
        "internalType": "uint256",
        "name": "amount",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "createdAt",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "approvedAt",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "paidAt",
        "type": "uint256"
      },
      {
        "internalType": "uint8",
        "name": "status",
        "type": "uint8"
      },
      {
        "internalType": "uint8",
        "name": "disputeStatus",
        "type": "uint8"
      },
      {
        "internalType": "string",
        "name": "disputeReason",
        "type": "string"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "name": "invoices",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "id",
        "type": "uint256"
      },
      {
        "internalType": "address",
        "name": "freelancer",
        "type": "address"
      },
      {
        "internalType": "address",
        "name": "client",
        "type": "address"
      },
      {
        "internalType": "string",
        "name": "description",
        "type": "string"
      },
      {
        "internalType": "uint256",
        "name": "amount",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "createdAt",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "approvedAt",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "paidAt",
        "type": "uint256"
      },
      {
        "internalType": "uint8",
        "name": "status",
        "type": "uint8"
      },
      {
        "internalType": "uint8",
        "name": "disputeStatus",
        "type": "uint8"
      },
      {
        "internalType": "string",
        "name": "disputeReason",
        "type": "string"
      },
      {
        "internalType": "address",
        "name": "resolver",
        "type": "address"
      },
      {
        "internalType": "bool",
        "name": "exists",
        "type": "bool"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "invoiceCount",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "platformFeePercent",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "_invoiceId",
        "type": "uint256"
      },
      {
        "internalType": "string",
        "name": "_reason",
        "type": "string"
      }
    ],
    "name": "raiseDispute",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "_invoiceId",
        "type": "uint256"
      }
    ],
    "name": "releasePayment",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "_invoiceId",
        "type": "uint256"
      }
    ],
    "name": "rejectInvoice",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "_invoiceId",
        "type": "uint256"
      },
      {
        "internalType": "bool",
        "name": "_refundToClient",
        "type": "bool"
      }
    ],
    "name": "resolveDispute",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  }
];

  const CONTRACT_ADDRESS = process.env.REACT_APP_CONTRACT_ADDRESS || '0x5FbDB2315678afecb367f032d93F642f64180aa3';

  const normalizeUint256 = (value, label = 'Value') => {
    if (typeof value === 'bigint') {
      return value.toString();
    }

    if (typeof value === 'number') {
      if (!Number.isInteger(value) || value < 0 || !Number.isFinite(value)) {
        throw new Error(`${label} must be a non-negative integer`);
      }
      return String(value);
    }

    if (typeof value === 'string') {
      const trimmed = value.trim();
      if (!trimmed) throw new Error(`${label} is required`);

      if (trimmed.startsWith('0x') || trimmed.startsWith('0X')) {
        try {
          return Web3.utils.hexToNumberString(trimmed);
        } catch {
          throw new Error(`${label} is not a valid hex uint256`);
        }
      }

      if (!/^\d+$/.test(trimmed)) {
        throw new Error(`${label} must be a numeric uint256`);
      }
      const normalized = trimmed.replace(/^0+/, '');
      return normalized === '' ? '0' : normalized;
    }

    throw new Error(`${label} must be a uint256-compatible value`);
  };

  useEffect(() => {
    initWeb3();
  }, []);

  useEffect(() => {
    if (account && contract) {
      loadInvoices();
    }
  }, [account, contract]);

  useEffect(() => {
    if (!window.ethereum) return;

    const handleAccountsChanged = (accounts) => {
      setAccount(accounts && accounts.length ? accounts[0] : null);
      setError(null);
    };

    const handleChainChanged = () => {
      window.location.reload();
    };

    window.ethereum.on('accountsChanged', handleAccountsChanged);
    window.ethereum.on('chainChanged', handleChainChanged);

    return () => {
      window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
      window.ethereum.removeListener('chainChanged', handleChainChanged);
    };
  }, []);

  const initWeb3 = async () => {
    try {
      // Use provider URL from env or default to local Hardhat
      const providerUrl = process.env.REACT_APP_PROVIDER_URL || 'http://127.0.0.1:8545';
      
      console.log('🔍 Initializing Web3...');
      console.log('Provider URL:', providerUrl);
      console.log('Contract Address:', CONTRACT_ADDRESS);
      
      if (window.ethereum) {
        // Try to connect through MetaMask first
        console.log('🦊 MetaMask detected, attempting connection...');
        
        // Check current network and switch to localhost if needed
        try {
          const chainId = await window.ethereum.request({ method: 'eth_chainId' });
          const localhostChainId = '0x7A69'; // 31337 in hex (Hardhat default)
          
          console.log('Current chainId:', chainId, 'Expected:', localhostChainId);
          
          if (chainId !== localhostChainId) {
            console.log('⚠️ Switching to Hardhat network...');
            try {
              await window.ethereum.request({
                method: 'wallet_switchEthereumChain',
                params: [{ chainId: localhostChainId }],
              });
            } catch (switchError) {
              // This error code indicates that the chain has not been added to MetaMask
              if (switchError.code === 4902) {
                console.log('Adding Hardhat network to MetaMask...');
                await window.ethereum.request({
                  method: 'wallet_addEthereumChain',
                  params: [{
                    chainId: localhostChainId,
                    chainName: 'Hardhat Local',
                    nativeCurrency: { name: 'ETH', symbol: 'ETH', decimals: 18 },
                    rpcUrls: [providerUrl],
                  }],
                });
              } else {
                throw new Error('Failed to switch network');
              }
            }
          }
        } catch (networkError) {
          console.error('Network switch error:', networkError);
          // Continue anyway, user can switch manually
        }
        
        const web3Instance = new Web3(window.ethereum);
        try {
          await window.ethereum.request({ method: 'eth_requestAccounts' });
        } catch (requestError) {
          // MetaMask error -32002: a permission request is already pending.
          const isPendingRequest =
            requestError?.code === -32002 ||
            /already pending/i.test(requestError?.message || '');

          if (!isPendingRequest) {
            throw requestError;
          }

          const existingAccounts = await window.ethereum.request({ method: 'eth_accounts' });
          if (!existingAccounts || existingAccounts.length === 0) {
            throw new Error(
              'MetaMask has a pending connection request. Open MetaMask, approve/reject it, then refresh.'
            );
          }
        }
        
        const accounts = await web3Instance.eth.getAccounts();
        console.log('✅ Connected accounts:', accounts);
        setAccount(accounts[0]);
        setWeb3(web3Instance);

        if (CONTRACT_ADDRESS) {
          const contractInstance = new web3Instance.eth.Contract(CONTRACT_ABI, CONTRACT_ADDRESS);
          setContract(contractInstance);
          console.log('✅ Contract initialized with MetaMask provider at:', CONTRACT_ADDRESS);
        }

        console.log('✅ Web3 initialized with MetaMask');
      } else {
        // Fallback to direct HTTP provider (Hardhat local node)
        console.log('⚠️ No MetaMask found, using direct HTTP provider');
        const web3Instance = new Web3(new Web3.providers.HttpProvider(providerUrl));
        
        // Get the first account from Hardhat
        console.log('Fetching accounts from Hardhat...');
        const accounts = await web3Instance.eth.getAccounts();
        console.log('✅ Hardhat accounts:', accounts);
        
        if (accounts.length > 0) {
          setAccount(accounts[0]);
          setWeb3(web3Instance);

          if (CONTRACT_ADDRESS) {
            const contractInstance = new web3Instance.eth.Contract(CONTRACT_ABI, CONTRACT_ADDRESS);
            setContract(contractInstance);
            console.log('✅ Contract initialized at:', CONTRACT_ADDRESS);
          }

          console.log('✅ Web3 initialized with direct provider');
        } else {
          throw new Error('No accounts available from provider');
        }
      }
    } catch (err) {
      console.error('❌ Web3 initialization error:', err);
      setError('Failed to initialize Web3: ' + err.message);
    }
  };

  const loadInvoices = async () => {
    if (!account || !contract) return;
    
    setLoading(true);
    try {
      const configuredRpcUrl = process.env.REACT_APP_PROVIDER_URL || 'http://127.0.0.1:8545';
      const liveCode = await web3.eth.getCode(CONTRACT_ADDRESS);
      if (!liveCode || liveCode === '0x') {
        let rpcCode = '0x';
        try {
          const rpcCodeResp = await axios.post(configuredRpcUrl, {
            jsonrpc: '2.0',
            method: 'eth_getCode',
            params: [CONTRACT_ADDRESS, 'latest'],
            id: 1
          });
          rpcCode = rpcCodeResp?.data?.result || '0x';
        } catch {
          // ignore rpc probe errors and fall through
        }

        if (rpcCode && rpcCode !== '0x') {
          throw new Error(
            `MetaMask is on the wrong network. Contract exists on ${configuredRpcUrl}. Switch network and refresh.`
          );
        }

        throw new Error(`No contract deployed at ${CONTRACT_ADDRESS}. Redeploy and update REACT_APP_CONTRACT_ADDRESS.`);
      }

      const probeData = contract.methods.invoiceCount().encodeABI();
      const probeResult = await web3.eth.call({ to: CONTRACT_ADDRESS, data: probeData });
      if (!probeResult || probeResult === '0x') {
        throw new Error(
          `Contract at ${CONTRACT_ADDRESS} does not match InvoicePaymentAssurance ABI. Redeploy and update REACT_APP_CONTRACT_ADDRESS.`
        );
      }

      const [freelancerIds, clientIds] = await Promise.all([
        contract.methods.getFreelancerInvoices(account).call(),
        contract.methods.getClientInvoices(account).call()
      ]);

      const invoiceIds = Array.from(
        new Set([...(freelancerIds || []), ...(clientIds || [])].map((id) => String(id)))
      );

      const statusNames = ['Created', 'Approved', 'Paid', 'Disputed', 'Resolved', 'Rejected'];

      const onChainInvoices = await Promise.all(
        invoiceIds.map(async (invoiceId) => {
          const inv = await contract.methods.getInvoice(invoiceId).call();
          const toIso = (v) => (v && v !== '0' ? new Date(Number(v) * 1000).toISOString() : null);
          return {
            invoiceId: String(inv.id ?? invoiceId),
            freelancer: inv.freelancer?.toLowerCase(),
            client: inv.client?.toLowerCase(),
            description: inv.description,
            amount: String(inv.amount),
            status: statusNames[Number(inv.status)] || 'Unknown',
            createdAt: toIso(inv.createdAt),
            approvedAt: toIso(inv.approvedAt),
            paidAt: toIso(inv.paidAt),
            txHash: null
          };
        })
      );

      // Optional: enrich tx hash from backend registry if available.
      let backendMap = new Map();
      try {
        const allRes = await axios.get(`${API_URL}/invoices`);
        const all = allRes?.data?.data || [];
        backendMap = new Map(all.map((i) => [String(i.invoiceId), i]));
      } catch {
        // Backend may be empty/restarted; on-chain data is the source of truth.
      }

      const merged = onChainInvoices.map((inv) => {
        const reg = backendMap.get(String(inv.invoiceId));
        return {
          ...inv,
          txHash: reg?.txHash || inv.txHash
        };
      });

      merged.sort((a, b) => Number(b.invoiceId) - Number(a.invoiceId));
      setInvoices(merged);
      setLoading(false);
    } catch (err) {
      const msg = err?.message || 'Unknown error';
      const decodeErr = /Parameter decoding error|Returned values aren't valid/i.test(msg);
      setError(
        decodeErr
          ? `Failed to load invoices from blockchain: contract/network mismatch. Verify MetaMask network and REACT_APP_CONTRACT_ADDRESS (${CONTRACT_ADDRESS}).`
          : 'Failed to load invoices from blockchain: ' + msg
      );
      setLoading(false);
    }
  };

  const downloadPDF = async (invoice) => {
    try {
      const response = await axios.post(`${API_URL}/pdf/generate`, {
        invoiceId: invoice.invoiceId.toString(),
        freelancer: invoice.freelancer,
        client: invoice.client,
        description: invoice.description,
        amount: invoice.amount,
        status: invoice.status,
        createdAt: invoice.createdAt || new Date().toISOString(),
        txHash: invoice.txHash
      });

      if (response.data.success) {
        // Open the PDF in a new tab
        window.open(`http://localhost:3001${response.data.downloadUrl}`, '_blank');
      }
    } catch (err) {
      setError('Failed to generate PDF: ' + err.message);
    }
  };

  const createInvoice = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      console.log('📝 Create invoice called');
      console.log('Contract:', contract);
      console.log('Web3:', web3);
      console.log('Account:', account);
      
      if (!contract || !web3) {
        console.error('❌ Contract or Web3 not initialized!');
        console.error('Contract value:', contract);
        console.error('Web3 value:', web3);
        throw new Error('Contract not initialized. Deploy the smart contract first.');
      }

      if (!clientAddress || !description || !amount) {
        throw new Error('Please fill in all fields');
      }

      if (account && clientAddress.toLowerCase() === account.toLowerCase()) {
        throw new Error('Client address cannot be the same as your connected freelancer address.');
      }

      const contractCode = await web3.eth.getCode(CONTRACT_ADDRESS);
      if (!contractCode || contractCode === '0x') {
        const configuredRpcUrl = process.env.REACT_APP_PROVIDER_URL || 'http://127.0.0.1:8545';
        let rpcCode = '0x';
        try {
          const rpcCodeResp = await axios.post(configuredRpcUrl, {
            jsonrpc: '2.0',
            method: 'eth_getCode',
            params: [CONTRACT_ADDRESS, 'latest'],
            id: 1
          });
          rpcCode = rpcCodeResp?.data?.result || '0x';
        } catch (rpcErr) {
          console.warn('Could not query configured RPC for contract code:', rpcErr?.message || rpcErr);
        }

        if (rpcCode && rpcCode !== '0x') {
          throw new Error(
            `MetaMask is on the wrong network. Contract exists on ${configuredRpcUrl}. Switch MetaMask to that network and refresh.`
          );
        }

        throw new Error(`No contract deployed at ${CONTRACT_ADDRESS}. Redeploy and update REACT_APP_CONTRACT_ADDRESS.`);
      }

      const probeData = contract.methods.invoiceCount().encodeABI();
      const probeResult = await web3.eth.call({ to: CONTRACT_ADDRESS, data: probeData });
      if (!probeResult || probeResult === '0x') {
        throw new Error(
          `Contract at ${CONTRACT_ADDRESS} does not match the expected ABI. Redeploy InvoicePaymentAssurance and update REACT_APP_CONTRACT_ADDRESS.`
        );
      }

      const amountWei = web3.utils.toWei(amount, 'ether');
      
      console.log('Creating invoice...');
      console.log('Client:', clientAddress);
      console.log('Description:', description);
      console.log('Amount:', amountWei);
      
      // Send the actual transaction.
      const receipt = await contract.methods.createInvoice(clientAddress, description, amountWei).send({
        from: account,
        gas: 500000
      });
      const txHash = receipt.transactionHash;
      const txFailed = receipt.status === false || receipt.status === '0x0' || receipt.status === 0;
      if (txFailed) {
        throw new Error('Transaction reverted. Check contract and parameters.');
      }

      let invoiceId = '';
      const invoiceCreatedSig = web3.utils.keccak256('InvoiceCreated(uint256,address,address,uint256)');
      if (Array.isArray(receipt.logs)) {
        for (const log of receipt.logs) {
          if (
            Array.isArray(log.topics) &&
            log.topics.length > 1 &&
            typeof log.topics[0] === 'string' &&
            log.topics[0].toLowerCase() === invoiceCreatedSig.toLowerCase()
          ) {
            try {
              invoiceId = normalizeUint256(log.topics[1], 'Invoice ID');
              break;
            } catch {
              invoiceId = '';
            }
          }
        }
      }

      if (!invoiceId) {
        // Fallback: read invoiceCount with a raw eth_call response.
        const countData = contract.methods.invoiceCount().encodeABI();
        const countHex = await web3.eth.call({ to: CONTRACT_ADDRESS, data: countData });
        if (countHex && typeof countHex === 'string' && countHex !== '0x') {
          invoiceId = normalizeUint256(countHex, 'Invoice ID');
        }
      }
      if (!invoiceId || !/^\d+$/.test(invoiceId)) {
        throw new Error('Could not read invoice ID. Transaction hash: ' + txHash);
      }

      console.log('Invoice created in blockchain, ID:', invoiceId);
      console.log('Transaction hash:', txHash);

      // Register in backend
      await axios.post(`${API_URL}/invoices`, {
        invoiceId,
        freelancer: account,
        client: clientAddress,
        description,
        amount: amountWei,
        txHash,
      });

      // Generate PDF
      const pdfResponse = await axios.post(`${API_URL}/pdf/generate`, {
        invoiceId,
        freelancer: account,
        client: clientAddress,
        description,
        amount: amountWei,
        status: 'Created',
        createdAt: new Date().toISOString(),
        txHash,
      });

      console.log('PDF generated:', pdfResponse.data);

      setSuccess(`Invoice #${invoiceId} created successfully! PDF generated.`);
      setShowCreateForm(false);
      setClientAddress('');
      setDescription('');
      setAmount('');
      loadInvoices();
      setLoading(false);
    } catch (err) {
      console.error('Create invoice error:', err);
      const msg = err?.message || '';
      const isRpcError = /RPC endpoint|too many errors|retrying|ECONNREFUSED|network/i.test(msg);
      setError(
        isRpcError
          ? 'Cannot reach the blockchain. Start the local node: open a terminal in the project folder and run: npx hardhat node (then deploy the contract and set CONTRACT_ADDRESS in .env).'
          : 'Failed to create invoice: ' + msg
      );
      setLoading(false);
    }
  };

  const approveInvoice = async (invoiceId) => {
    setLoading(true);
    try {
      const normalizedInvoiceId = normalizeUint256(invoiceId, 'Invoice ID');
      await contract.methods.approveInvoice(normalizedInvoiceId).send({
        from: account,
        gas: 300000
      });
      
      try {
        await axios.patch(`${API_URL}/invoices/${normalizedInvoiceId}/status`, {
          status: 'Approved'
        });
      } catch (apiErr) {
        console.warn('Backend status sync failed after approve:', apiErr?.message || apiErr);
      }

      setSuccess('Invoice approved!');
      loadInvoices();
      setLoading(false);
    } catch (err) {
      setError('Failed to approve invoice: ' + err.message);
      setLoading(false);
    }
  };

  const payInvoice = async (invoiceId, amount) => {
    setLoading(true);
    try {
      const normalizedInvoiceId = normalizeUint256(invoiceId, 'Invoice ID');
      const normalizedAmount = normalizeUint256(amount, 'Amount');

      await contract.methods.depositToEscrow(normalizedInvoiceId).send({
        from: account,
        value: normalizedAmount,
        gas: 500000
      });

      try {
        await axios.patch(`${API_URL}/invoices/${normalizedInvoiceId}/status`, {
          status: 'Paid'
        });
      } catch (apiErr) {
        console.warn('Backend status sync failed after pay:', apiErr?.message || apiErr);
      }

      setSuccess('Payment deposited to escrow!');
      loadInvoices();
      setLoading(false);
    } catch (err) {
      setError('Failed to pay invoice: ' + err.message);
      setLoading(false);
    }
  };

  const releasePayment = async (invoiceId) => {
    setLoading(true);
    try {
      const normalizedInvoiceId = normalizeUint256(invoiceId, 'Invoice ID');
      await contract.methods.releasePayment(normalizedInvoiceId).send({
        from: account,
        gas: 500000
      });

      try {
        await axios.patch(`${API_URL}/invoices/${normalizedInvoiceId}/status`, {
          status: 'Resolved'
        });
      } catch (apiErr) {
        console.warn('Backend status sync failed after release:', apiErr?.message || apiErr);
      }

      setSuccess('Payment released to freelancer!');
      loadInvoices();
      setLoading(false);
    } catch (err) {
      setError('Failed to release payment: ' + err.message);
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      'Created': 'badge-created',
      'Approved': 'badge-approved',
      'Paid': 'badge-paid',
      'Disputed': 'badge-disputed',
      'Resolved': 'badge-resolved',
      'Rejected': 'badge-rejected'
    };
    return <span className={`badge ${statusMap[status] || 'badge-created'}`}>{status}</span>;
  };

  const getRoleLabel = (invoice) => {
    const isFreelancer = account?.toLowerCase() === invoice?.freelancer?.toLowerCase();
    const isClient = account?.toLowerCase() === invoice?.client?.toLowerCase();
    if (isFreelancer && isClient) return 'Freelancer + Client';
    if (isFreelancer) return 'Freelancer';
    if (isClient) return 'Client';
    return 'Viewer';
  };

  const freelancerInvoices = invoices.filter(
    (inv) => account?.toLowerCase() === inv?.freelancer?.toLowerCase()
  );
  const clientInvoices = invoices.filter(
    (inv) => account?.toLowerCase() === inv?.client?.toLowerCase()
  );
  const displayedInvoices = activeRole === 'freelancer' ? freelancerInvoices : clientInvoices;

  const getRoleStats = (roleInvoices, role) => {
    const stats = {
      total: roleInvoices.length,
      created: 0,
      approved: 0,
      paid: 0,
      resolved: 0,
      pendingAction: 0
    };

    for (const inv of roleInvoices) {
      const status = inv?.status || '';
      if (status === 'Created') stats.created += 1;
      if (status === 'Approved') stats.approved += 1;
      if (status === 'Paid') stats.paid += 1;
      if (status === 'Resolved') stats.resolved += 1;
      if (role === 'client' && (status === 'Created' || status === 'Approved')) stats.pendingAction += 1;
      if (role === 'freelancer' && status === 'Paid') stats.pendingAction += 1;
    }

    return stats;
  };

  const currentStats = getRoleStats(displayedInvoices, activeRole);

  return (
    <div className="container">
      <header style={{ marginBottom: '30px', textAlign: 'center' }}>
        <h1 style={{ color: '#2c3e50', marginBottom: '10px' }}>
          🔗 Blockchain Invoice & Payment Assurance
        </h1>
        <p style={{ color: '#7f8c8d' }}>
          Secure freelancer payments with smart contract escrow
        </p>
      </header>

      {error && <div className="error">{error}</div>}
      {success && <div className="success">{success}</div>}

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <strong>Connected:</strong> {account ? `${account.substring(0, 6)}...${account.substring(account.length - 4)}` : 'Not connected'}
          </div>
          <button 
            className="btn btn-primary"
            onClick={() => setShowCreateForm(!showCreateForm)}
          >
            {showCreateForm ? 'Cancel' : '+ Create Invoice'}
          </button>
        </div>
      </div>

      <div className="card">
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '16px' }}>
          <button
            className={`btn ${activeRole === 'freelancer' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveRole('freelancer')}
          >
            Freelancer Dashboard ({freelancerInvoices.length})
          </button>
          <button
            className={`btn ${activeRole === 'client' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveRole('client')}
          >
            Client Dashboard ({clientInvoices.length})
          </button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '10px' }}>
          <div style={{ padding: '10px', border: '1px solid #eee', borderRadius: '6px' }}>
            <div style={{ fontSize: '12px', color: '#6c757d' }}>Total</div>
            <strong>{currentStats.total}</strong>
          </div>
          <div style={{ padding: '10px', border: '1px solid #eee', borderRadius: '6px' }}>
            <div style={{ fontSize: '12px', color: '#6c757d' }}>Created</div>
            <strong>{currentStats.created}</strong>
          </div>
          <div style={{ padding: '10px', border: '1px solid #eee', borderRadius: '6px' }}>
            <div style={{ fontSize: '12px', color: '#6c757d' }}>Approved</div>
            <strong>{currentStats.approved}</strong>
          </div>
          <div style={{ padding: '10px', border: '1px solid #eee', borderRadius: '6px' }}>
            <div style={{ fontSize: '12px', color: '#6c757d' }}>Paid</div>
            <strong>{currentStats.paid}</strong>
          </div>
          <div style={{ padding: '10px', border: '1px solid #eee', borderRadius: '6px' }}>
            <div style={{ fontSize: '12px', color: '#6c757d' }}>Resolved</div>
            <strong>{currentStats.resolved}</strong>
          </div>
          <div style={{ padding: '10px', border: '1px solid #eee', borderRadius: '6px' }}>
            <div style={{ fontSize: '12px', color: '#6c757d' }}>Needs Action</div>
            <strong>{currentStats.pendingAction}</strong>
          </div>
        </div>
      </div>

      {showCreateForm && (
        <div className="card">
          <h2 style={{ marginBottom: '20px' }}>Create New Invoice</h2>
          <form onSubmit={createInvoice}>
            <div className="form-group">
              <label>Client Address</label>
              <input
                type="text"
                value={clientAddress}
                onChange={(e) => setClientAddress(e.target.value)}
                placeholder="0x..."
                required
              />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe services rendered..."
                rows="4"
                required
              />
            </div>
            <div className="form-group">
              <label>Amount (ETH)</label>
              <input
                type="text"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.5"
                required
              />
            </div>
            <button type="submit" className="btn btn-success" disabled={loading}>
              {loading ? 'Creating...' : 'Create Invoice'}
            </button>
          </form>
        </div>
      )}

      <div className="card">
        <h2 style={{ marginBottom: '20px' }}>
          {activeRole === 'freelancer' ? 'Freelancer Invoices' : 'Client Invoices'}
        </h2>
        {displayedInvoices.some(inv => inv.txHash) && (
          <div style={{ marginBottom: '16px', padding: '10px 12px', background: '#f8f9fa', borderRadius: '6px', fontSize: '13px' }}>
            <strong>All transactions:</strong>
            <ul style={{ margin: '8px 0 0 0', paddingLeft: '20px' }}>
              {displayedInvoices.filter(inv => inv.txHash).map(inv => (
                <li key={inv.invoiceId} style={{ marginBottom: '4px', wordBreak: 'break-all' }}>
                  Invoice #{inv.invoiceId}: <code>{inv.txHash}</code>
                </li>
              ))}
            </ul>
          </div>
        )}
        {loading && !displayedInvoices.length && <div className="loading">Loading...</div>}
        {!displayedInvoices.length && !loading && (
          <p style={{ color: '#7f8c8d' }}>
            {activeRole === 'freelancer'
              ? 'No freelancer invoices yet. Create your first invoice.'
              : 'No client invoices yet. Switch account or wait for invoices sent to this wallet.'}
          </p>
        )}
        {displayedInvoices.map((invoice) => (
          <div key={invoice.invoiceId} style={{ 
            border: '1px solid #eee', 
            padding: '15px', 
            marginBottom: '15px',
            borderRadius: '5px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
              <strong>Invoice #{invoice.invoiceId}</strong>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                {getStatusBadge(invoice.status)}
                <span
                  style={{
                    fontSize: '11px',
                    padding: '2px 8px',
                    borderRadius: '999px',
                    background: '#e9ecef',
                    color: '#495057',
                    fontWeight: 600
                  }}
                >
                  {getRoleLabel(invoice)}
                </span>
              </div>
            </div>
            <p style={{ marginBottom: '10px' }}>{invoice.description}</p>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
              <span><strong>Amount:</strong> {web3?.utils.fromWei(invoice.amount, 'ether')} ETH</span>
              <span>
                <strong>{activeRole === 'freelancer' ? 'Client' : 'Freelancer'}:</strong>{' '}
                {activeRole === 'freelancer'
                  ? `${invoice.client?.substring(0, 6)}...${invoice.client?.substring(invoice.client.length - 4)}`
                  : `${invoice.freelancer?.substring(0, 6)}...${invoice.freelancer?.substring(invoice.freelancer.length - 4)}`}
              </span>
            </div>
            {invoice.txHash && (
              <div style={{ marginBottom: '12px', fontSize: '12px', color: '#6c757d' }}>
                <strong>Transaction:</strong>{' '}
                <code style={{ wordBreak: 'break-all', background: '#f1f3f4', padding: '2px 6px', borderRadius: '4px' }}>
                  {invoice.txHash}
                </code>
                <button
                  type="button"
                  onClick={() => { navigator.clipboard.writeText(invoice.txHash); setSuccess('Tx hash copied!'); setTimeout(() => setSuccess(null), 2000); }}
                  style={{ marginLeft: '8px', fontSize: '11px', padding: '2px 8px', cursor: 'pointer' }}
                >
                  Copy
                </button>
              </div>
            )}
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button className="btn btn-secondary" onClick={() => downloadPDF(invoice)}>
                📄 Download PDF
              </button>
              {invoice.status === 'Created' && account?.toLowerCase() === invoice.client?.toLowerCase() && (
                <button className="btn btn-success" onClick={() => approveInvoice(invoice.invoiceId)}>
                  Approve
                </button>
              )}
              {invoice.status === 'Approved' && account?.toLowerCase() === invoice.client?.toLowerCase() && (
                <button className="btn btn-danger" onClick={() => payInvoice(invoice.invoiceId, invoice.amount)}>
                  Pay
                </button>
              )}
              {invoice.status === 'Paid' && account?.toLowerCase() === invoice.freelancer?.toLowerCase() && (
                <button className="btn btn-success" onClick={() => releasePayment(invoice.invoiceId)}>
                  Release Payment
                </button>
              )}
              {invoice.status === 'Created' && (
                <button className="btn btn-danger" style={{ fontSize: '12px' }}>
                  Raise Dispute
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
