# Blockchain Invoice & Payment Assurance System - Quick Start Script
# Run this in PowerShell to verify your setup

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Blockchain Invoice System - Setup Check" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check Node.js
Write-Host "Checking Node.js..." -ForegroundColor Yellow
try {
    $nodeVersion = node --version
    Write-Host "✓ Node.js installed: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "✗ Node.js not found! Please install from https://nodejs.org/" -ForegroundColor Red
}

# Check npm
Write-Host "Checking npm..." -ForegroundColor Yellow
try {
    $npmVersion = npm --version
    Write-Host "✓ npm installed: v$npmVersion" -ForegroundColor Green
} catch {
    Write-Host "✗ npm not found!" -ForegroundColor Red
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Next Steps:" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "1. Install Ganache from: https://trufflesuite.com/ganache" -ForegroundColor White
Write-Host "2. Deploy smart contract using Remix IDE:" -ForegroundColor White
Write-Host "   - Go to https://remix.ethereum.org/" -ForegroundColor Gray
Write-Host "   - Create file: InvoicePaymentAssurance.sol" -ForegroundColor Gray
Write-Host "   - Copy content from contracts/InvoicePaymentAssurance.sol" -ForegroundColor Gray
Write-Host "   - Compile and deploy to Web3 Provider (http://127.0.0.1:7545)" -ForegroundColor Gray
Write-Host ""
Write-Host "3. Set up backend:" -ForegroundColor White
Write-Host "   cd backend" -ForegroundColor Cyan
Write-Host "   npm install" -ForegroundColor Cyan
Write-Host "   Create .env file with CONTRACT_ADDRESS" -ForegroundColor Cyan
Write-Host ""
Write-Host "4. Set up frontend:" -ForegroundColor White
Write-Host "   cd frontend" -ForegroundColor Cyan
Write-Host "   npm install" -ForegroundColor Cyan
Write-Host "   Create .env file with CONTRACT_ADDRESS" -ForegroundColor Cyan
Write-Host ""
Write-Host "5. Start the application:" -ForegroundColor White
Write-Host "   Terminal 1: cd backend; npm start" -ForegroundColor Cyan
Write-Host "   Terminal 2: cd frontend; npm start" -ForegroundColor Cyan
Write-Host ""
Write-Host "For detailed instructions, see SETUP_GUIDE.md" -ForegroundColor Yellow
Write-Host ""
