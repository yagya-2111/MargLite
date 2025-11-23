/**
 * Invoice / Billing module
 */

import storage from './storage.js';
import { formatCurrency, formatDate, calculateGST, calculateLineTotal, showToast, showModal, hideModal } from './utils.js';
import { Grid } from './grid.js';
import router from './router.js';

let invoiceGrid = null;
let currentInvoice = null;
let invoiceItemsGrid = null;

export async function renderInvoices() {
    const data = storage.getData();
    const invoices = data.invoices || [];
    
    return `
        <div class="invoices-page">
            <div class="page-header">
                <h1>Invoices</h1>
                <div class="page-actions">
                    <button class="btn btn-primary" onclick="window.createNewInvoice()">+ New Invoice</button>
                </div>
            </div>
            
            <div class="invoices-toolbar">
                <input type="text" class="search-input" id="invoices-search" placeholder="Search invoices..." oninput="window.filterInvoices()">
            </div>
            
            <div id="invoices-grid-container"></div>
        </div>
        
        <!-- Invoice Editor Modal -->
        <div class="modal" id="invoice-editor-modal">
            <div class="modal-header">
                <h2 id="invoice-editor-title">New Invoice</h2>
                <button class="modal-close" onclick="window.closeInvoiceEditor()">&times;</button>
            </div>
            <div class="modal-body invoice-editor">
                <div class="invoice-header-form">
                    <div class="form-row">
                        <div class="form-group">
                            <label>Invoice Number</label>
                            <input type="text" id="invoice-number" class="form-input" placeholder="INV-2024-001">
                        </div>
                        <div class="form-group">
                            <label>Date</label>
                            <input type="date" id="invoice-date" class="form-input" value="${new Date().toISOString().split('T')[0]}">
                        </div>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label>Customer</label>
                            <input type="text" id="invoice-customer" class="form-input" list="customers-list" placeholder="Select or type customer name">
                            <datalist id="customers-list"></datalist>
                        </div>
                        <div class="form-group">
                            <label>GSTIN (Optional)</label>
                            <input type="text" id="invoice-gstin" class="form-input" placeholder="GSTIN">
                        </div>
                    </div>
                    <div class="form-group">
                        <label>Billing Address</label>
                        <textarea id="invoice-address" class="form-input" rows="2" placeholder="Billing address"></textarea>
                    </div>
                </div>
                
                <div class="invoice-items-section">
                    <div class="section-header">
                        <h3>Line Items</h3>
                        <button class="btn btn-sm" onclick="window.addInvoiceItem()">+ Add Item</button>
                    </div>
                    <div id="invoice-items-grid-container"></div>
                </div>
                
                <div class="invoice-totals">
                    <div class="totals-row">
                        <span>Subtotal:</span>
                        <span id="invoice-subtotal">₹0.00</span>
                    </div>
                    <div class="totals-row">
                        <span>CGST:</span>
                        <span id="invoice-cgst">₹0.00</span>
                    </div>
                    <div class="totals-row">
                        <span>SGST:</span>
                        <span id="invoice-sgst">₹0.00</span>
                    </div>
                    <div class="totals-row">
                        <span>IGST:</span>
                        <span id="invoice-igst">₹0.00</span>
                    </div>
                    <div class="totals-row total">
                        <span>Grand Total:</span>
                        <span id="invoice-grand-total">₹0.00</span>
                    </div>
                </div>
                
                <div class="invoice-actions">
                    <button class="btn btn-secondary" onclick="window.printInvoice()">Print</button>
                    <button class="btn btn-secondary" onclick="window.downloadInvoicePDF()">Download PDF</button>
                    <button class="btn btn-primary" onclick="window.saveInvoice()">Save Invoice</button>
                </div>
            </div>
        </div>
    `;
}

export function initInvoices() {
    const data = storage.getData();
    const invoices = data.invoices || [];
    
    // Invoices list columns
    const columns = [
        { key: 'invoiceNumber', label: 'Invoice #', width: '150px' },
        { key: 'date', label: 'Date', type: 'date', width: '120px' },
        { key: 'customerName', label: 'Customer', width: '200px' },
        { key: 'grandTotal', label: 'Total', type: 'currency', width: '120px' },
        { key: 'status', label: 'Status', width: '100px' }
    ];
    
    const container = document.getElementById('invoices-grid-container');
    if (container) {
        invoiceGrid = new Grid(container, {
            columns: columns,
            data: invoices,
            onRowDoubleClick: (row) => {
                window.editInvoice(row.id);
            }
        });
    }
    
    // Populate customers datalist
    const customersList = document.getElementById('customers-list');
    if (customersList) {
        const customers = data.customers.filter(c => c.type === 'Customer');
        customers.forEach(customer => {
            const option = document.createElement('option');
            option.value = customer.name;
            option.dataset.customerId = customer.id;
            customersList.appendChild(option);
        });
    }
}

// Global functions
window.createNewInvoice = function() {
    currentInvoice = {
        id: storage.generateId(),
        invoiceNumber: `INV-${new Date().getFullYear()}-${String(storage.getData().invoices.length + 1).padStart(3, '0')}`,
        date: new Date().toISOString().split('T')[0],
        customerId: '',
        customerName: '',
        billingAddress: '',
        gstin: '',
        items: [],
        subtotal: 0,
        cgst: 0,
        sgst: 0,
        igst: 0,
        grandTotal: 0,
        status: 'Unpaid',
        createdAt: new Date().toISOString()
    };
    
    openInvoiceEditor();
};

window.editInvoice = function(invoiceId) {
    const invoice = storage.findItem('invoices', invoiceId);
    if (invoice) {
        currentInvoice = { ...invoice };
        openInvoiceEditor();
    }
};

function openInvoiceEditor() {
    if (!currentInvoice) return;
    
    // Populate form
    document.getElementById('invoice-number').value = currentInvoice.invoiceNumber || '';
    document.getElementById('invoice-date').value = currentInvoice.date ? currentInvoice.date.split('T')[0] : new Date().toISOString().split('T')[0];
    document.getElementById('invoice-customer').value = currentInvoice.customerName || '';
    document.getElementById('invoice-gstin').value = currentInvoice.gstin || '';
    document.getElementById('invoice-address').value = currentInvoice.billingAddress || '';
    
    // Initialize items grid
    initInvoiceItemsGrid();
    
    // Update title
    document.getElementById('invoice-editor-title').textContent = 
        currentInvoice.id && storage.findItem('invoices', currentInvoice.id) ? 'Edit Invoice' : 'New Invoice';
    
    showModal('invoice-editor-modal');
}

window.closeInvoiceEditor = function() {
    hideModal('invoice-editor-modal');
    currentInvoice = null;
};

function initInvoiceItemsGrid() {
    const items = currentInvoice.items || [];
    
    const columns = [
        { key: 'itemName', label: 'Item', width: '200px' },
        { key: 'hsn', label: 'HSN', width: '100px' },
        { key: 'quantity', label: 'Qty', type: 'number', width: '80px', editable: true },
        { key: 'unit', label: 'Unit', width: '80px' },
        { key: 'unitPrice', label: 'Unit Price', type: 'currency', width: '120px', editable: true },
        { key: 'discount', label: 'Discount %', type: 'number', width: '100px', editable: true },
        { key: 'gstPercent', label: 'GST %', type: 'number', width: '100px', editable: true },
        { key: 'lineTotal', label: 'Line Total', type: 'currency', width: '120px' }
    ];
    
    const container = document.getElementById('invoice-items-grid-container');
    if (container) {
        invoiceItemsGrid = new Grid(container, {
            columns: columns,
            data: items,
            onCellChange: (row, key, value, index) => {
                // Update item
                const item = currentInvoice.items[index];
                item[key] = value;
                
                // Recalculate line total
                if (['quantity', 'unitPrice', 'discount', 'gstPercent'].includes(key)) {
                    item.lineTotal = calculateLineTotal(
                        parseFloat(item.quantity || 0),
                        parseFloat(item.unitPrice || 0),
                        parseFloat(item.discount || 0),
                        parseFloat(item.gstPercent || 0)
                    );
                }
                
                updateInvoiceTotals();
                invoiceItemsGrid.updateData(currentInvoice.items);
            }
        });
    }
    
    updateInvoiceTotals();
}

window.addInvoiceItem = function() {
    if (!currentInvoice) return;
    
    const newItem = {
        id: storage.generateId(),
        itemId: '',
        itemName: 'Select Item',
        hsn: '',
        quantity: 1,
        unit: 'PCS',
        unitPrice: 0,
        discount: 0,
        gstPercent: 18,
        lineTotal: 0
    };
    
    if (!currentInvoice.items) {
        currentInvoice.items = [];
    }
    
    currentInvoice.items.push(newItem);
    
    if (invoiceItemsGrid) {
        invoiceItemsGrid.updateData(currentInvoice.items);
    }
    
    // Open item selector or allow direct edit
    showItemSelector(newItem);
};

function showItemSelector(item) {
    const data = storage.getData();
    const inventory = data.inventory || [];
    
    // Simple prompt for now - could be a modal
    const itemName = prompt('Enter item name or select from inventory:', item.itemName);
    if (itemName) {
        const inventoryItem = inventory.find(inv => inv.name === itemName || inv.sku === itemName);
        if (inventoryItem) {
            item.itemId = inventoryItem.id;
            item.itemName = inventoryItem.name;
            item.hsn = inventoryItem.hsn;
            item.unit = inventoryItem.unit;
            item.unitPrice = inventoryItem.salePrice;
            item.gstPercent = inventoryItem.gstPercent;
            item.lineTotal = calculateLineTotal(item.quantity, item.unitPrice, item.discount, item.gstPercent);
        } else {
            item.itemName = itemName;
        }
        
        if (invoiceItemsGrid) {
            invoiceItemsGrid.updateData(currentInvoice.items);
            updateInvoiceTotals();
        }
    }
}

function updateInvoiceTotals() {
    if (!currentInvoice) return;
    
    const items = currentInvoice.items || [];
    const subtotal = items.reduce((sum, item) => {
        const itemSubtotal = (item.quantity || 0) * (item.unitPrice || 0);
        const discount = (itemSubtotal * (item.discount || 0)) / 100;
        return sum + itemSubtotal - discount;
    }, 0);
    
    // Calculate GST (simplified - assumes same state for all items)
    const totalGST = items.reduce((sum, item) => {
        const itemSubtotal = (item.quantity || 0) * (item.unitPrice || 0);
        const discount = (itemSubtotal * (item.discount || 0)) / 100;
        const afterDiscount = itemSubtotal - discount;
        return sum + (afterDiscount * (item.gstPercent || 0)) / 100;
    }, 0);
    
    // For simplicity, split GST equally (in real app, check if inter-state)
    currentInvoice.subtotal = subtotal;
    currentInvoice.cgst = totalGST / 2;
    currentInvoice.sgst = totalGST / 2;
    currentInvoice.igst = 0;
    currentInvoice.grandTotal = subtotal + totalGST;
    
    // Update UI
    document.getElementById('invoice-subtotal').textContent = formatCurrency(subtotal);
    document.getElementById('invoice-cgst').textContent = formatCurrency(currentInvoice.cgst);
    document.getElementById('invoice-sgst').textContent = formatCurrency(currentInvoice.sgst);
    document.getElementById('invoice-igst').textContent = formatCurrency(currentInvoice.igst);
    document.getElementById('invoice-grand-total').textContent = formatCurrency(currentInvoice.grandTotal);
}

window.saveInvoice = function() {
    if (!currentInvoice) return;
    
    // Get form values
    currentInvoice.invoiceNumber = document.getElementById('invoice-number').value;
    currentInvoice.date = document.getElementById('invoice-date').value;
    currentInvoice.customerName = document.getElementById('invoice-customer').value;
    currentInvoice.gstin = document.getElementById('invoice-gstin').value;
    currentInvoice.billingAddress = document.getElementById('invoice-address').value;
    
    // Find customer ID
    const data = storage.getData();
    const customer = data.customers.find(c => c.name === currentInvoice.customerName);
    if (customer) {
        currentInvoice.customerId = customer.id;
    }
    
    // Update totals
    updateInvoiceTotals();
    
    // Save or update
    if (currentInvoice.id && storage.findItem('invoices', currentInvoice.id)) {
        storage.updateItem('invoices', currentInvoice.id, currentInvoice);
        showToast('Invoice updated', 'success');
    } else {
        storage.addItem('invoices', currentInvoice);
        showToast('Invoice saved', 'success');
        
        // Update inventory
        currentInvoice.items.forEach(item => {
            if (item.itemId) {
                const invItem = storage.findItem('inventory', item.itemId);
                if (invItem) {
                    invItem.inStock = (invItem.inStock || 0) - (item.quantity || 0);
                    storage.updateItem('inventory', item.itemId, { inStock: invItem.inStock });
                }
            }
        });
    }
    
    closeInvoiceEditor();
    
    // Refresh invoices list
    if (invoiceGrid) {
        const data = storage.getData();
        invoiceGrid.updateData(data.invoices);
    }
    
    // Refresh router to update dashboard
    router.navigate('invoices', false);
};

window.printInvoice = function() {
    // Print current invoice
    window.print();
};

window.downloadInvoicePDF = async function() {
    if (!currentInvoice) return;
    
    try {
        const response = await fetch('/api/invoice/pdf', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(currentInvoice)
        });
        
        if (response.ok) {
            const blob = await response.blob();
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${currentInvoice.invoiceNumber}.pdf`;
            a.click();
            URL.revokeObjectURL(url);
            showToast('PDF downloaded', 'success');
        } else {
            showToast('Error generating PDF', 'error');
        }
    } catch (error) {
        console.error('PDF error:', error);
        showToast('Error generating PDF', 'error');
    }
};

window.filterInvoices = function() {
    if (!invoiceGrid) return;
    
    const search = document.getElementById('invoices-search')?.value || '';
    const data = storage.getData();
    let filtered = [...data.invoices];
    
    if (search) {
        const searchLower = search.toLowerCase();
        filtered = filtered.filter(inv => 
            inv.invoiceNumber?.toLowerCase().includes(searchLower) ||
            inv.customerName?.toLowerCase().includes(searchLower)
        );
    }
    
    invoiceGrid.updateData(filtered);
};

