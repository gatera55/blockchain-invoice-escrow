const express = require('express');
const fs = require('fs');
const path = require('path');
const router = express.Router();
const PDFService = require('../services/pdfService');

// Generate PDF for invoice
router.post('/generate', async (req, res) => {
    try {
        const { 
            invoiceId, 
            freelancer, 
            client, 
            description, 
            amount, 
            status,
            createdAt,
            txHash
        } = req.body;
        
        if (!invoiceId || !freelancer || !client || !description || !amount) {
            return res.status(400).json({ 
                success: false, 
                error: 'Missing required fields' 
            });
        }
        
        const pdfPath = await PDFService.generateInvoicePDF({
            invoiceId,
            freelancer,
            client,
            description,
            amount,
            status,
            createdAt,
            txHash
        });
        
        res.json({ 
            success: true, 
            message: 'PDF generated successfully',
            pdfPath,
            downloadUrl: `/pdfs/${path.basename(pdfPath)}`
        });
        
    } catch (error) {
        console.error('PDF generation error:', error);
        res.status(500).json({ 
            success: false, 
            error: 'Failed to generate PDF',
            message: error.message 
        });
    }
});

// Download PDF (filename validated to prevent path traversal)
router.get('/download/:filename', (req, res) => {
    const filename = path.basename(req.params.filename);
    if (!filename || !/^invoice_[a-zA-Z0-9_-]+\.pdf$/.test(filename)) {
        return res.status(400).json({ success: false, error: 'Invalid filename' });
    }
    const filePath = path.join(__dirname, '../public/pdfs', filename);
    if (!fs.existsSync(filePath)) {
        return res.status(404).json({ success: false, error: 'File not found' });
    }
    res.download(filePath, filename);
});

module.exports = router;
