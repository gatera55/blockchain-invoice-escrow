const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

class PDFService {
    static async generateInvoicePDF(invoiceData) {
        return new Promise((resolve, reject) => {
            try {
                // Ensure directory exists
                const pdfDir = path.join(__dirname, '../public/pdfs');
                if (!fs.existsSync(pdfDir)) {
                    fs.mkdirSync(pdfDir, { recursive: true });
                }
                
                const fileName = `invoice_${invoiceData.invoiceId}_${Date.now()}.pdf`;
                const filePath = path.join(pdfDir, fileName);
                
                // Create PDF document
                const doc = new PDFDocument({ 
                    size: 'A4', 
                    margin: 50 
                });
                
                const stream = fs.createWriteStream(filePath);
                doc.pipe(stream);
                
                // Header
                doc.fontSize(24).text('INVOICE', { align: 'center' });
                doc.moveDown();
                
                // Invoice details
                doc.fontSize(16).text(`Invoice ID: ${invoiceData.invoiceId}`, { align: 'left' });
                doc.text(`Date: ${new Date(invoiceData.createdAt || Date.now()).toLocaleDateString()}`, { align: 'left' });
                doc.text(`Status: ${invoiceData.status || 'Created'}`, { align: 'left' });
                doc.moveDown();
                
                // Freelancer info
                doc.fontSize(14).text('From (Freelancer):', { underline: true });
                doc.fontSize(12).text(invoiceData.freelancer);
                doc.moveDown();
                
                // Client info
                doc.fontSize(14).text('To (Client):', { underline: true });
                doc.fontSize(12).text(invoiceData.client);
                doc.moveDown();
                
                // Description
                doc.fontSize(14).text('Description:', { underline: true });
                doc.fontSize(12).text(invoiceData.description);
                doc.moveDown();
                
                // Amount
                doc.fontSize(14).text('Amount Due:', { underline: true });
                doc.fontSize(16).text(`${invoiceData.amount} wei`, { align: 'right' });
                doc.moveDown();
                
                // Transaction hash if available
                if (invoiceData.txHash) {
                    doc.fontSize(12).text(`Transaction Hash: ${invoiceData.txHash}`, { 
                        align: 'left',
                        continued: false 
                    });
                    doc.moveDown();
                }
                
                // Footer
                doc.fontSize(10).text(
                    'This is a blockchain-secured invoice. Payment is protected by smart contract escrow.',
                    { align: 'center' }
                );
                
                // Finalize PDF
                doc.end();
                
                stream.on('finish', () => {
                    resolve(filePath);
                });
                
                stream.on('error', (error) => {
                    reject(error);
                });
                
            } catch (error) {
                reject(error);
            }
        });
    }
}

module.exports = PDFService;
