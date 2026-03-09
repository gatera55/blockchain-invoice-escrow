const express = require('express');
const router = express.Router();
const blockchainService = require('../services/blockchainService');

// In-memory invoice registry
const invoiceRegistry = new Map();

// Get all invoices
router.get('/', (req, res) => {
    const invoices = Array.from(invoiceRegistry.values());
    res.json({ success: true, count: invoices.length, data: invoices });
});

// Get single invoice
router.get('/:id', (req, res) => {
    const invoice = invoiceRegistry.get(req.params.id);
    if (!invoice) return res.status(404).json({ success: false, error: 'Invoice not found' });
    res.json({ success: true, data: invoice });
});

// Get invoices by freelancer
router.get('/freelancer/:address', (req, res) => {
    const invoices = Array.from(invoiceRegistry.values())
        .filter(inv => inv.freelancer.toLowerCase() === req.params.address.toLowerCase());
    res.json({ success: true, count: invoices.length, data: invoices });
});

// Get invoices by client
router.get('/client/:address', (req, res) => {
    const invoices = Array.from(invoiceRegistry.values())
        .filter(inv => inv.client.toLowerCase() === req.params.address.toLowerCase());
    res.json({ success: true, count: invoices.length, data: invoices });
});

// Create invoice and record on blockchain
router.post('/', async (req, res) => {
    const { invoiceId, freelancer, client, description, amount } = req.body;
    if (!invoiceId || !freelancer || !client || !description || !amount) {
        return res.status(400).json({ success: false, error: 'Missing required fields' });
    }

    try {
        // Call smart contract to create invoice
        const tx = await blockchainService.createInvoice(invoiceId, freelancer, client, amount);

        const invoice = {
            invoiceId,
            freelancer: freelancer.toLowerCase(),
            client: client.toLowerCase(),
            description,
            amount: amount.toString(),
            status: 'Created',
            createdAt: new Date().toISOString(),
            txHash: tx.hash,
            blockchainData: {
                txHash: tx.hash,
                blockNumber: tx.blockNumber
            }
        };

        invoiceRegistry.set(invoiceId.toString(), invoice);

        res.status(201).json({ success: true, message: 'Invoice created and recorded on blockchain', data: invoice });
    } catch (err) {
        console.error('Blockchain transaction failed:', err.message);
        res.status(500).json({ success: false, error: 'Blockchain transaction failed', details: err.message });
    }
});

// Update invoice status and optionally record on blockchain
router.patch('/:id/status', async (req, res) => {
    const { status } = req.body;
    const invoice = invoiceRegistry.get(req.params.id);
    if (!invoice) return res.status(404).json({ success: false, error: 'Invoice not found' });

    try {
        let blockchainData = invoice.blockchainData || {};

        // Optional: record status change on-chain
        if (['Approved', 'Paid', 'Disputed', 'Resolved'].includes(status)) {
            const tx = await blockchainService.updateInvoiceStatus(invoice.invoiceId, status);
            blockchainData = { ...blockchainData, statusTxHash: tx.hash, statusBlockNumber: tx.blockNumber };
        }

        invoice.status = status;
        invoice.blockchainData = blockchainData;

        // Add timestamp
        const timestampField = {
            'Approved': 'approvedAt',
            'Paid': 'paidAt',
            'Disputed': 'disputedAt',
            'Resolved': 'resolvedAt'
        }[status];
        if (timestampField) invoice[timestampField] = new Date().toISOString();

        invoiceRegistry.set(req.params.id, invoice);
        res.json({ success: true, message: 'Invoice status updated', data: invoice });
    } catch (err) {
        console.error('Failed to update status on blockchain:', err.message);
        res.status(500).json({ success: false, error: 'Failed to update status on blockchain', details: err.message });
    }
});

// Delete invoice
router.delete('/:id', (req, res) => {
    const deleted = invoiceRegistry.delete(req.params.id);
    if (!deleted) return res.status(404).json({ success: false, error: 'Invoice not found' });
    res.json({ success: true, message: 'Invoice deleted' });
});

module.exports = router;