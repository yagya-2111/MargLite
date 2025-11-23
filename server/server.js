/**
 * Express server for Vyapaar Mitra
 * Serves static files and handles PDF generation
 */

const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve static files from client directory
app.use(express.static(path.join(__dirname, '../client')));

// CORS headers (if needed)
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
    if (req.method === 'OPTIONS') {
        res.sendStatus(200);
    } else {
        next();
    }
});

// API Routes

// Export data endpoint
app.post('/api/export', (req, res) => {
    try {
        const data = req.body;
        const jsonString = JSON.stringify(data, null, 2);
        
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Content-Disposition', `attachment; filename="vyapaar_mitra_export_${new Date().toISOString().split('T')[0]}.json"`);
        res.send(jsonString);
    } catch (error) {
        console.error('Export error:', error);
        res.status(500).json({ error: 'Failed to export data' });
    }
});

// Generate PDF from invoice
app.post('/api/invoice/pdf', async (req, res) => {
    try {
        const invoice = req.body;
        
        // Generate HTML for invoice
        const html = generateInvoiceHTML(invoice);
        
        // For now, return HTML (in production, use a PDF library like puppeteer or pdfkit)
        // Since we want to keep dependencies minimal, we'll return HTML that can be printed
        res.setHeader('Content-Type', 'text/html');
        res.send(html);
        
        // Alternative: Use a PDF library
        // const PDFDocument = require('pdfkit');
        // const doc = new PDFDocument();
        // res.setHeader('Content-Type', 'application/pdf');
        // res.setHeader('Content-Disposition', `attachment; filename="${invoice.invoiceNumber}.pdf"`);
        // doc.pipe(res);
        // // Add invoice content to PDF
        // doc.text(`Invoice: ${invoice.invoiceNumber}`, { align: 'center' });
        // // ... more PDF content
        // doc.end();
    } catch (error) {
        console.error('PDF generation error:', error);
        res.status(500).json({ error: 'Failed to generate PDF' });
    }
});

// Import data endpoint (validation only, actual import happens in frontend)
app.post('/api/import', (req, res) => {
    try {
        const data = req.body;
        
        // Validate data structure
        if (!data || typeof data !== 'object') {
            return res.status(400).json({ error: 'Invalid data format' });
        }
        
        // Return validated data
        res.json({ 
            success: true, 
            data: data,
            message: 'Data validated successfully' 
        });
    } catch (error) {
        console.error('Import error:', error);
        res.status(500).json({ error: 'Failed to validate import data' });
    }
});

// Generate invoice HTML for printing/PDF
function generateInvoiceHTML(invoice) {
    const items = invoice.items || [];
    const subtotal = invoice.subtotal || 0;
    const cgst = invoice.cgst || 0;
    const sgst = invoice.sgst || 0;
    const igst = invoice.igst || 0;
    const grandTotal = invoice.grandTotal || 0;
    
    return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Invoice ${invoice.invoiceNumber}</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: Arial, sans-serif;
            padding: 40px;
            color: #333;
        }
        .invoice-header {
            margin-bottom: 30px;
            border-bottom: 2px solid #333;
            padding-bottom: 20px;
        }
        .invoice-header h1 {
            font-size: 32px;
            margin-bottom: 10px;
        }
        .invoice-info {
            display: flex;
            justify-content: space-between;
            margin-top: 20px;
        }
        .invoice-info div {
            flex: 1;
        }
        .invoice-info h3 {
            margin-bottom: 10px;
            font-size: 14px;
            text-transform: uppercase;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            margin: 20px 0;
        }
        th, td {
            padding: 12px;
            text-align: left;
            border-bottom: 1px solid #ddd;
        }
        th {
            background: #f5f5f5;
            font-weight: bold;
        }
        .text-right {
            text-align: right;
        }
        .totals {
            margin-top: 20px;
            display: flex;
            justify-content: flex-end;
        }
        .totals table {
            width: 300px;
        }
        .totals td {
            padding: 8px 12px;
        }
        .totals .total-row {
            font-weight: bold;
            font-size: 18px;
            border-top: 2px solid #333;
        }
        @media print {
            body { padding: 20px; }
        }
    </style>
</head>
<body>
    <div class="invoice-header">
        <h1>INVOICE</h1>
        <div class="invoice-info">
            <div>
                <h3>Bill To:</h3>
                <p>${invoice.customerName || ''}</p>
                <p>${invoice.billingAddress || ''}</p>
                ${invoice.gstin ? `<p>GSTIN: ${invoice.gstin}</p>` : ''}
            </div>
            <div style="text-align: right;">
                <p><strong>Invoice #:</strong> ${invoice.invoiceNumber || ''}</p>
                <p><strong>Date:</strong> ${new Date(invoice.date).toLocaleDateString()}</p>
            </div>
        </div>
    </div>
    
    <table>
        <thead>
            <tr>
                <th>Item</th>
                <th>HSN</th>
                <th>Qty</th>
                <th>Unit</th>
                <th>Unit Price</th>
                <th>Discount %</th>
                <th>GST %</th>
                <th class="text-right">Total</th>
            </tr>
        </thead>
        <tbody>
            ${items.map(item => `
                <tr>
                    <td>${item.itemName || ''}</td>
                    <td>${item.hsn || ''}</td>
                    <td>${item.quantity || 0}</td>
                    <td>${item.unit || ''}</td>
                    <td>₹${parseFloat(item.unitPrice || 0).toFixed(2)}</td>
                    <td>${item.discount || 0}%</td>
                    <td>${item.gstPercent || 0}%</td>
                    <td class="text-right">₹${parseFloat(item.lineTotal || 0).toFixed(2)}</td>
                </tr>
            `).join('')}
        </tbody>
    </table>
    
    <div class="totals">
        <table>
            <tr>
                <td>Subtotal:</td>
                <td class="text-right">₹${subtotal.toFixed(2)}</td>
            </tr>
            <tr>
                <td>CGST:</td>
                <td class="text-right">₹${cgst.toFixed(2)}</td>
            </tr>
            <tr>
                <td>SGST:</td>
                <td class="text-right">₹${sgst.toFixed(2)}</td>
            </tr>
            ${igst > 0 ? `
            <tr>
                <td>IGST:</td>
                <td class="text-right">₹${igst.toFixed(2)}</td>
            </tr>
            ` : ''}
            <tr class="total-row">
                <td>Grand Total:</td>
                <td class="text-right">₹${grandTotal.toFixed(2)}</td>
            </tr>
        </table>
    </div>
    
    <div style="margin-top: 40px; text-align: center; color: #666;">
        <p>Thank you for your business!</p>
    </div>
    
    <script>
        window.onload = function() {
            window.print();
        };
    </script>
</body>
</html>
    `;
}

// Catch all route - serve index.html for SPA routing
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../client/index.html'));
});

// Start server
app.listen(PORT, () => {
    console.log(`Vyapaar Mitra server running on http://localhost:${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});

module.exports = app;

