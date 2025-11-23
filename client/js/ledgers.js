/**
 * Ledgers module (Sales & Purchase)
 */

import storage from './storage.js';
import { formatCurrency, formatDate } from './utils.js';
import { Grid } from './grid.js';

let salesGrid = null;
let purchaseGrid = null;

export async function renderLedgers() {
    const data = storage.getData();
    
    // Process invoices into sales ledger
    const salesLedgerData = data.invoices.map(inv => ({
        id: inv.id,
        date: inv.date,
        invoiceNo: inv.invoiceNumber,
        partyName: inv.customerName,
        amount: inv.subtotal,
        tax: (inv.cgst || 0) + (inv.sgst || 0) + (inv.igst || 0),
        total: inv.grandTotal,
        status: inv.status,
        notes: ''
    }));
    
    // Purchase ledger (from purchaseLedger or empty)
    const purchaseLedgerData = data.purchaseLedger || [];
    
    return `
        <div class="ledgers-page">
            <div class="page-header">
                <h1>Ledgers</h1>
                <div class="page-actions">
                    <button class="btn btn-primary" onclick="window.addLedgerEntry('sales')">+ Add Sales Entry</button>
                    <button class="btn btn-secondary" onclick="window.addLedgerEntry('purchase')">+ Add Purchase Entry</button>
                </div>
            </div>
            
            <div class="tabs">
                <button class="tab-btn active" data-tab="sales">Sales Ledger</button>
                <button class="tab-btn" data-tab="purchase">Purchase Ledger</button>
            </div>
            
            <div class="tab-content">
                <div class="tab-pane active" id="sales-ledger">
                    <div class="ledger-toolbar">
                        <input type="text" class="search-input" id="sales-search" placeholder="Search...">
                        <input type="date" class="date-filter" id="sales-date-from" placeholder="From Date">
                        <input type="date" class="date-filter" id="sales-date-to" placeholder="To Date">
                        <button class="btn btn-sm" onclick="window.filterSalesLedger()">Filter</button>
                        <button class="btn btn-sm" onclick="window.clearSalesFilter()">Clear</button>
                    </div>
                    <div id="sales-grid-container"></div>
                </div>
                
                <div class="tab-pane" id="purchase-ledger">
                    <div class="ledger-toolbar">
                        <input type="text" class="search-input" id="purchase-search" placeholder="Search...">
                        <input type="date" class="date-filter" id="purchase-date-from" placeholder="From Date">
                        <input type="date" class="date-filter" id="purchase-date-to" placeholder="To Date">
                        <button class="btn btn-sm" onclick="window.filterPurchaseLedger()">Filter</button>
                        <button class="btn btn-sm" onclick="window.clearPurchaseFilter()">Clear</button>
                    </div>
                    <div id="purchase-grid-container"></div>
                </div>
            </div>
        </div>
    `;
}

export function initLedgers() {
    const data = storage.getData();
    
    // Sales ledger columns
    const salesColumns = [
        { key: 'date', label: 'Date', type: 'date', width: '120px' },
        { key: 'invoiceNo', label: 'Invoice No', width: '150px' },
        { key: 'partyName', label: 'Party Name', width: '200px' },
        { key: 'amount', label: 'Amount', type: 'currency', width: '120px' },
        { key: 'tax', label: 'Tax', type: 'currency', width: '120px' },
        { key: 'total', label: 'Total', type: 'currency', width: '120px' },
        { key: 'status', label: 'Status', width: '100px' },
        { key: 'notes', label: 'Notes', width: '200px', editable: true }
    ];
    
    // Process invoices into sales ledger
    const salesLedgerData = data.invoices.map(inv => ({
        id: inv.id,
        date: inv.date,
        invoiceNo: inv.invoiceNumber,
        partyName: inv.customerName,
        amount: inv.subtotal,
        tax: (inv.cgst || 0) + (inv.sgst || 0) + (inv.igst || 0),
        total: inv.grandTotal,
        status: inv.status,
        notes: ''
    }));
    
    // Purchase ledger columns
    const purchaseColumns = [
        { key: 'date', label: 'Date', type: 'date', width: '120px' },
        { key: 'invoiceNo', label: 'Invoice No', width: '150px' },
        { key: 'partyName', label: 'Party Name', width: '200px' },
        { key: 'amount', label: 'Amount', type: 'currency', width: '120px' },
        { key: 'tax', label: 'Tax', type: 'currency', width: '120px' },
        { key: 'total', label: 'Total', type: 'currency', width: '120px' },
        { key: 'status', label: 'Status', width: '100px' },
        { key: 'notes', label: 'Notes', width: '200px', editable: true }
    ];
    
    const purchaseLedgerData = data.purchaseLedger || [];
    
    // Initialize grids
    const salesContainer = document.getElementById('sales-grid-container');
    const purchaseContainer = document.getElementById('purchase-grid-container');
    
    if (salesContainer) {
        salesGrid = new Grid(salesContainer, {
            columns: salesColumns,
            data: salesLedgerData,
            onRowSelect: (row) => {
                // Could open invoice details
            },
            onCellChange: (row, key, value, index) => {
                // Update notes
                if (key === 'notes') {
                    const invoice = storage.findItem('invoices', row.id);
                    if (invoice) {
                        storage.updateItem('invoices', row.id, { notes: value });
                    }
                }
            }
        });
    }
    
    if (purchaseContainer) {
        purchaseGrid = new Grid(purchaseContainer, {
            columns: purchaseColumns,
            data: purchaseLedgerData,
            onCellChange: (row, key, value, index) => {
                if (key === 'notes') {
                    storage.updateItem('purchaseLedger', row.id, { notes: value });
                }
            }
        });
    }
    
    // Tab switching
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
            
            btn.classList.add('active');
            const tab = btn.dataset.tab;
            document.getElementById(`${tab}-ledger`).classList.add('active');
        });
    });
}

// Global functions for buttons
window.addLedgerEntry = function(type) {
    // Simple add entry
    const entry = {
        id: storage.generateId(),
        date: new Date().toISOString(),
        invoiceNo: '',
        partyName: '',
        amount: 0,
        tax: 0,
        total: 0,
        status: 'Unpaid',
        notes: ''
    };
    
    if (type === 'sales') {
        storage.addItem('invoices', entry);
    } else {
        storage.addItem('purchaseLedger', entry);
    }
    
    // Refresh
    window.location.reload();
};

window.filterSalesLedger = function() {
    // Filter implementation
    const search = document.getElementById('sales-search')?.value || '';
    const fromDate = document.getElementById('sales-date-from')?.value || '';
    const toDate = document.getElementById('sales-date-to')?.value || '';
    
    // Simple filter - would implement proper filtering
    if (salesGrid) {
        const data = storage.getData();
        let filtered = data.invoices.map(inv => ({
            id: inv.id,
            date: inv.date,
            invoiceNo: inv.invoiceNumber,
            partyName: inv.customerName,
            amount: inv.subtotal,
            tax: (inv.cgst || 0) + (inv.sgst || 0) + (inv.igst || 0),
            total: inv.grandTotal,
            status: inv.status,
            notes: ''
        }));
        
        if (search) {
            filtered = filtered.filter(item => 
                item.partyName.toLowerCase().includes(search.toLowerCase()) ||
                item.invoiceNo.toLowerCase().includes(search.toLowerCase())
            );
        }
        
        salesGrid.updateData(filtered);
    }
};

window.clearSalesFilter = function() {
    document.getElementById('sales-search').value = '';
    document.getElementById('sales-date-from').value = '';
    document.getElementById('sales-date-to').value = '';
    window.filterSalesLedger();
};

window.filterPurchaseLedger = function() {
    // Similar to sales filter
};

window.clearPurchaseFilter = function() {
    document.getElementById('purchase-search').value = '';
    document.getElementById('purchase-date-from').value = '';
    document.getElementById('purchase-date-to').value = '';
    window.filterPurchaseLedger();
};

