# Deployment Summary

## Contract Deployment Details

**Contract Name:** InvoicePaymentAssurance  
**Deployment Date:** Saturday, March 7, 2026  
**Network:** Local Hardhat Network (localhost:8545)  
**Chain ID:** 31337  

### Contract Address
```
0x5FbDB2315678afecb367f032d93F642f64180aa3
```

### Configuration Files Updated

#### Backend (.env)
- CONTRACT_ADDRESS: 0x5FbDB2315678afecb367f032d93F642f64180aa3
- PROVIDER_URL: http://127.0.0.1:8545

#### Frontend (.env)
- REACT_APP_CONTRACT_ADDRESS: 0x5FbDB2315678afecb367f032d93F642f64180aa3
- REACT_APP_PROVIDER_URL: http://127.0.0.1:8545

### Next Steps

1. **Start the local blockchain** (if not already running):
   ```bash
   npx hardhat node
   ```

2. **Start the backend server**:
   ```bash
   cd backend
   npm start
   ```

3. **Start the frontend**:
   ```bash
   cd frontend
   npm start
   ```

### Deploying to Testnet (Optional)

To deploy to Sepolia testnet:

1. Update `.env` file with:
   - SEPOLIA_URL (Infura/Alchemy endpoint)
   - PRIVATE_KEY (your wallet private key)
   - ETHERSCAN_API_KEY (for verification)

2. Run deployment:
   ```bash
   npx hardhat run scripts/deploy.js --network sepolia
   ```

3. Verify contract:
   ```bash
   npx hardhat verify --network sepolia DEPLOYED_CONTRACT_ADDRESS
   ```
