# Blockchain Invoice & Payment Assurance System - Setup Guide

## Quick Start for Windows PowerShell

### Step 1: Install Node.js
Download and install from: https://nodejs.org/

### Step 2: Set Up Ganache (Local Blockchain)

1. Download Ganache from: https://trufflesuite.com/ganache
2. Install and open Ganache
3. Click "Quickstart" 
4. Note the RPC Server: `http://127.0.0.1:7545`
5. Save one of the private keys shown

### Step 3: Deploy Smart Contract Using Remix

**Follow these exact steps:**

1. Open browser and go to: https://remix.ethereum.org/

2. In Remix:
   - Click on "File Explorer" icon (top left)
   - Click "Create New File"
   - Name it: `InvoicePaymentAssurance.sol`
   - Copy entire content from `contracts/InvoicePaymentAssurance.sol`
   - Paste into Remix editor

3. Compile the contract:
   - Click "Solidity Compiler" icon (left sidebar)
   - Click "Compile InvoicePaymentAssurance.sol" button
   - Wait for successful compilation

4. Deploy the contract:
   - Click "Deploy & Run Transactions" icon
   - In "Environment" dropdown, select: "Web3 Provider"
   - A popup will appear, enter: `http://127.0.0.1:7545`
   - Click "OK"
   - Make sure "Account" shows an address with ETH balance
   - Click "Deploy" (orange button)
   - MetaMask will pop up - confirm the transaction
   - Wait for deployment to complete

5. Copy the deployed contract address:
   - Look under "Deployed Contracts" section
   - Copy the address (starts with 0x...)
   - You'll need this for backend and frontend .env files

### Step 4: Configure MetaMask

1. Click MetaMask extension in your browser
2. Click network dropdown (top left, might say "Ethereum Mainnet")
3. Click "Add Network"
4. Fill in:
   - Network Name: `Local Ganache`
   - RPC URL: `http://127.0.0.1:7545`
   - Chain ID: `1337`
   - Currency Symbol: `ETH`
5. Click "Save"
6. Import account:
   - Click account circle (top right)
   - Click "Import Account"
   - Paste one of the private keys from Ganache
   - Click "Import"

### Step 5: Set Up Backend

Open PowerShell in the project directory:

```powershell
# Navigate to backend folder
cd backend

# Install dependencies
npm install

# Create .env file
notepad .env
```

In Notepad, paste (replace YOUR_CONTRACT_ADDRESS with actual address):

```
PORT=3001
PROVIDER_URL=http://127.0.0.1:7545
CONTRACT_ADDRESS=YOUR_CONTRACT_ADDRESS
FRONTEND_URL=http://localhost:3000
```

Save and close Notepad.

### Step 6: Set Up Frontend

Open a NEW PowerShell window:

```powershell
# Navigate to frontend folder
cd frontend

# Install dependencies
npm install

# Create .env file
notepad .env
```

In Notepad, paste (replace YOUR_CONTRACT_ADDRESS with same address):

```
REACT_APP_CONTRACT_ADDRESS=YOUR_CONTRACT_ADDRESS
REACT_APP_API_URL=http://localhost:3001/api
```

Save and close Notepad.

### Step 7: Start the Application

**Terminal 1 - Backend:**

```powershell
cd backend
npm start
```

Wait for message: `🚀 Server running on port 3001`

**Terminal 2 - Frontend (open new PowerShell):**

```powershell
cd frontend
npm start
```

Wait for browser to open automatically at `http://localhost:3000`

### Step 8: Test the DApp

1. **Connect MetaMask**: The app should show your connected address
2. **Create Invoice**:
   - Click "+ Create Invoice"
   - Enter a client address (can use another Ganache account)
   - Enter description: "Test invoice for services"
   - Enter amount: 0.5
   - Click "Create Invoice"
   - MetaMask will pop up - confirm transaction
3. **Wait for confirmation**: Invoice appears in the list

## Common Issues & Solutions

### Issue: "Cannot find module 'web3'"
**Solution**: 
```powershell
cd backend
npm install web3
```

### Issue: MetaMask won't connect
**Solution**:
1. Refresh browser page (F5)
2. Make sure you're on Local Ganache network in MetaMask
3. Clear browser cache

### Issue: Transaction fails
**Solution**:
1. Check you have ETH in MetaMask (should have 100 ETH from Ganache)
2. Verify contract address is correct in both .env files
3. Make sure Ganache is still running

### Issue: Port 3001 already in use
**Solution**:
```powershell
# Find process using port 3001
netstat -ano | findstr :3001

# Kill the process (replace XXXX with PID number)
taskkill /PID XXXX /F
```

### Issue: Blank white screen
**Solution**:
1. Press F12 to open browser console
2. Look for red errors
3. Most likely backend isn't running or contract address is wrong

## Testing the Full Flow

### Scenario: Freelancer creates invoice, Client pays

**As Freelancer:**
1. Create invoice for 0.5 ETH
2. Wait for client approval

**As Client (switch MetaMask account):**
1. See invoice in dashboard
2. Click "Approve"
3. Click "Pay" to deposit to escrow

**Back as Freelancer:**
1. See payment in escrow
2. Click "Release Payment"
3. Receive 0.495 ETH (1% platform fee)

## Project Structure

```
real ones/
├── contracts/
│   └── InvoicePaymentAssurance.sol    # Smart contract
├── backend/
│   ├── server.js                      # Express server
│   ├── routes/
│   │   ├── invoices.js               # Invoice API routes
│   │   └── pdf.js                    # PDF generation routes
│   ├── services/
│   │   ├── blockchainService.js      # Web3 integration
│   │   └── pdfService.js             # PDF generation
│   └── package.json
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── App.js                    # Main React component
│   │   ├── index.js                  # React entry point
│   │   └── index.css                 # Styles
│   └── package.json
├── truffle-config.js                  # Truffle configuration
└── README.md                          # This guide
```

## Next Steps

1. ✅ Get familiar with the codebase
2. ✅ Test all features (create, approve, pay, release)
3. ✅ Try dispute resolution flow
4. ✅ Customize the UI if needed
5. ✅ Deploy to testnet (Goerli/Sepolia) for real testing

## Useful Commands

**Backend:**
```powershell
cd backend
npm start          # Start server
npm run dev        # Development mode with auto-reload
```

**Frontend:**
```powershell
cd frontend
npm start          # Start React dev server
npm run build      # Build for production
```

**Smart Contract:**
```powershell
# If using Truffle
truffle compile    # Compile contracts
truffle migrate    # Deploy contracts
truffle console    # Interactive console
```

---

**Need Help?** Check the main README.md for detailed documentation!
