# Blockchain Invoice & Payment Assurance System

A full-stack DApp for **freelancers and clients** to create, approve, pay, and release invoices via a **smart contract escrow**. Payments are held on-chain until work is confirmed, with optional dispute handling and PDF invoice generation.

## Purpose

- **Freelancers**: Create invoices, receive payment only after client approval and escrow release.
- **Clients**: Approve invoices, deposit to escrow, release payment when satisfied (or raise disputes).
- **Security**: Funds are held in a smart contract until release or dispute resolution.

## Tech Stack

| Layer        | Stack                          |
|-------------|---------------------------------|
| Frontend    | React, Web3, Axios             |
| Backend     | Node.js, Express               |
| Blockchain  | Web3, Solidity (Hardhat/Ganache) |
| PDF         | PDFKit (invoice export)        |

## Project Structure

```
real ones/
├── backend/          # Express API, invoice registry, PDF, blockchain service
├── frontend/         # React app (MetaMask / HTTP provider)
├── contracts/        # Solidity (if present)
└── artifacts/        # Compiled contract ABI (used by backend)
```

## Setup

### 1. Blockchain

- Run a local node (e.g. **Hardhat** on `http://127.0.0.1:8545` or **Ganache** on `http://127.0.0.1:7545`).
- Deploy the invoice/escrow contract and note the contract address.

### 2. Backend

```bash
cd backend
cp .env.example .env
# Edit .env: set CONTRACT_ADDRESS and PROVIDER_URL to match your chain
npm install
npm run dev
```

API runs at `http://localhost:3001`. Health check: `GET /health`.

### 3. Frontend

```bash
cd frontend
# Optional: .env with REACT_APP_CONTRACT_ADDRESS and REACT_APP_PROVIDER_URL
npm install
npm start
```

App runs at `http://localhost:3000`. Connect MetaMask to your local chain (e.g. chainId `0x539` for Hardhat).

## Environment

- **Backend** (`backend/.env`): `PORT`, `PROVIDER_URL`, `CONTRACT_ADDRESS`, `FRONTEND_URL`.
- **Frontend**: `REACT_APP_CONTRACT_ADDRESS`, `REACT_APP_PROVIDER_URL` (optional; defaults point to localhost).

## API Overview

| Method | Path | Description |
|--------|------|-------------|
| GET    | `/api/invoices` | List all invoices (registry) |
| GET    | `/api/invoices/freelancer/:address` | Invoices by freelancer |
| GET    | `/api/invoices/client/:address` | Invoices by client |
| POST   | `/api/invoices` | Register new invoice |
| PATCH  | `/api/invoices/:id/status` | Update status (Approved, Paid, etc.) |
| POST   | `/api/pdf/generate` | Generate invoice PDF |
| GET    | `/pdfs/:filename` | Download generated PDF (static) |

## License

MIT
