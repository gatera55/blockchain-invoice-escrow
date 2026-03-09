const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const morgan = require('morgan');
const path = require('path');
const fs = require('fs');

// Load environment variables with explicit path
const dotenv = require('dotenv');
const envPath = path.join(__dirname, '.env');
dotenv.config({ path: envPath });

const invoiceRoutes = require('./routes/invoices');
const pdfRoutes = require('./routes/pdf');
const blockchainService = require('./services/blockchainService');

const app = express();
const PORT = process.env.PORT || 3001;

// Initialize Blockchain Service
async function initializeBlockchain() {
    try {
        // Load contract ABI from artifacts
        const abiPath = path.join(__dirname, '..', 'artifacts', 'contracts', 'InvoicePaymentAssurance.sol', 'InvoicePaymentAssurance.json');
        const abiData = JSON.parse(fs.readFileSync(abiPath, 'utf8'));
        const contractABI = abiData.abi;
        
        // Get contract address and provider URL from .env
        const contractAddress = process.env.CONTRACT_ADDRESS;
        const providerUrl = process.env.PROVIDER_URL || 'http://127.0.0.1:8545';
        
        if (!contractAddress) {
            console.error('❌ CONTRACT_ADDRESS not found in .env file');
            return false;
        }
        
        // Initialize the blockchain service
        const initialized = await blockchainService.initialize(providerUrl, contractABI, contractAddress);
        
        if (initialized) {
            console.log(`📄 Contract Address: ${contractAddress}`);
        } else {
            console.error('❌ Failed to initialize blockchain service');
        }
        
        return initialized;
    } catch (error) {
        console.error('❌ Error loading contract ABI:', error.message);
        return false;
    }
}

// Middleware
app.use(cors());
app.use(morgan('dev'));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Static files for PDFs
app.use('/pdfs', express.static(path.join(__dirname, 'public/pdfs')));

// Routes
app.use('/api/invoices', invoiceRoutes);
app.use('/api/pdf', pdfRoutes);

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'OK', message: 'Invoice Payment Backend is running' });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ 
        error: 'Internal Server Error',
        message: err.message 
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ error: 'Not Found' });
});

app.listen(PORT, async () => {
    // Initialize blockchain connection
    await initializeBlockchain();
    
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`📍 Health check: http://localhost:${PORT}/health`);
});

module.exports = app;
