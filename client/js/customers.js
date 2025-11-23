/**
 * Customers & Suppliers module
 */

import storage from './storage.js';
import { formatCurrency, showToast, showModal, hideModal, validateEmail, validateGSTIN } from './utils.js';
import { Grid } from './grid.js';

let customersGrid = null;

export async function renderCustomers() {
    return `
        <div class="customers-page">
            <div class="page-header">
                <h1>Customers & Suppliers</h1>
                <div class="page-actions">
                    <button class="btn btn-primary" onclick="window.addCustomer()">+ Add Customer/Supplier</button>
                </div>
            </div>
            
            <div class="customers-toolbar">
                <input type="text" class="search-input" id="customers-search" placeholder="Search..." oninput="window.filterCustomers()">
                <select class="filter-select" id="type-filter" onchange="window.filterCustomers()">
                    <option value="">All Types</option>
                    <option value="Customer">Customers</option>
                    <option value="Supplier">Suppliers</option>
                </select>
            </div>
            
            <div id="customers-grid-container"></div>
        </div>
        
        <!-- Customer Editor Modal -->
        <div class="modal" id="customer-editor-modal">
            <div class="modal-header">
                <h2 id="customer-editor-title">New Customer/Supplier</h2>
                <button class="modal-close" onclick="window.closeCustomerEditor()">&times;</button>
            </div>
            <div class="modal-body">
                <form id="customer-form" onsubmit="window.saveCustomer(event)">
                    <div class="form-row">
                        <div class="form-group">
                            <label>Name *</label>
                            <input type="text" id="customer-name" class="form-input" required>
                        </div>
                        <div class="form-group">
                            <label>Type *</label>
                            <select id="customer-type" class="form-input" required>
                                <option value="Customer">Customer</option>
                                <option value="Supplier">Supplier</option>
                            </select>
                        </div>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label>Phone</label>
                            <input type="tel" id="customer-phone" class="form-input">
                        </div>
                        <div class="form-group">
                            <label>Email</label>
                            <input type="email" id="customer-email" class="form-input">
                        </div>
                    </div>
                    <div class="form-group">
                        <label>Address</label>
                        <textarea id="customer-address" class="form-input" rows="2"></textarea>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label>GSTIN</label>
                            <input type="text" id="customer-gstin" class="form-input" placeholder="27ABCDE1234F1Z5">
                        </div>
                        <div class="form-group">
                            <label>Opening Balance</label>
                            <input type="number" id="customer-balance" class="form-input" value="0" step="0.01">
                        </div>
                    </div>
                    <div class="form-actions">
                        <button type="button" class="btn btn-secondary" onclick="window.closeCustomerEditor()">Cancel</button>
                        <button type="submit" class="btn btn-primary">Save</button>
                    </div>
                </form>
            </div>
        </div>
        
        <!-- Customer Details Side Panel -->
        <div class="side-panel" id="customer-details-panel">
            <div class="side-panel-header">
                <h2 id="customer-details-name"></h2>
                <button class="side-panel-close" onclick="window.closeCustomerDetails()">&times;</button>
            </div>
            <div class="side-panel-body" id="customer-details-content">
                <!-- Details will be populated here -->
            </div>
        </div>
    `;
}

export function initCustomers() {
    const data = storage.getData();
    const customers = data.customers || [];
    
    const columns = [
        { key: 'name', label: 'Name', width: '200px' },
        { key: 'type', label: 'Type', width: '120px' },
        { key: 'phone', label: 'Phone', width: '150px' },
        { key: 'email', label: 'Email', width: '200px' },
        { key: 'address', label: 'Address', width: '250px' },
        { key: 'gstin', label: 'GSTIN', width: '150px' },
        { key: 'openingBalance', label: 'Opening Balance', type: 'currency', width: '150px' }
    ];
    
    const container = document.getElementById('customers-grid-container');
    if (container) {
        customersGrid = new Grid(container, {
            columns: columns,
            data: customers,
            onRowSelect: (row) => {
                window.showCustomerDetails(row.id);
            }
        });
    }
}

// Global functions
window.addCustomer = function() {
    currentCustomer = {
        id: storage.generateId(),
        name: '',
        type: 'Customer',
        phone: '',
        email: '',
        address: '',
        gstin: '',
        openingBalance: 0,
        createdAt: new Date().toISOString()
    };
    
    openCustomerEditor();
};

window.editCustomer = function(customerId) {
    const customer = storage.findItem('customers', customerId);
    if (customer) {
        currentCustomer = { ...customer };
        openCustomerEditor();
    }
};

let currentCustomer = null;

function openCustomerEditor() {
    if (!currentCustomer) return;
    
    document.getElementById('customer-name').value = currentCustomer.name || '';
    document.getElementById('customer-type').value = currentCustomer.type || 'Customer';
    document.getElementById('customer-phone').value = currentCustomer.phone || '';
    document.getElementById('customer-email').value = currentCustomer.email || '';
    document.getElementById('customer-address').value = currentCustomer.address || '';
    document.getElementById('customer-gstin').value = currentCustomer.gstin || '';
    document.getElementById('customer-balance').value = currentCustomer.openingBalance || 0;
    
    document.getElementById('customer-editor-title').textContent = 
        currentCustomer.id && storage.findItem('customers', currentCustomer.id) ? 'Edit Customer/Supplier' : 'New Customer/Supplier';
    
    showModal('customer-editor-modal');
}

window.closeCustomerEditor = function() {
    hideModal('customer-editor-modal');
    currentCustomer = null;
};

window.saveCustomer = function(event) {
    event.preventDefault();
    
    if (!currentCustomer) return;
    
    const name = document.getElementById('customer-name').value.trim();
    const email = document.getElementById('customer-email').value.trim();
    const gstin = document.getElementById('customer-gstin').value.trim();
    
    // Validation
    if (!name) {
        showToast('Name is required', 'error');
        return;
    }
    
    if (email && !validateEmail(email)) {
        showToast('Invalid email address', 'error');
        return;
    }
    
    if (gstin && !validateGSTIN(gstin)) {
        showToast('Invalid GSTIN format', 'error');
        return;
    }
    
    // Update customer
    currentCustomer.name = name;
    currentCustomer.type = document.getElementById('customer-type').value;
    currentCustomer.phone = document.getElementById('customer-phone').value;
    currentCustomer.email = email;
    currentCustomer.address = document.getElementById('customer-address').value;
    currentCustomer.gstin = gstin;
    currentCustomer.openingBalance = parseFloat(document.getElementById('customer-balance').value) || 0;
    
    // Save or update
    if (currentCustomer.id && storage.findItem('customers', currentCustomer.id)) {
        storage.updateItem('customers', currentCustomer.id, currentCustomer);
        showToast('Customer updated', 'success');
    } else {
        storage.addItem('customers', currentCustomer);
        showToast('Customer added', 'success');
    }
    
    closeCustomerEditor();
    
    // Refresh grid
    if (customersGrid) {
        const data = storage.getData();
        customersGrid.updateData(data.customers);
    }
};

window.filterCustomers = function() {
    if (!customersGrid) return;
    
    const search = document.getElementById('customers-search')?.value || '';
    const type = document.getElementById('type-filter')?.value || '';
    
    const data = storage.getData();
    let filtered = [...data.customers];
    
    if (search) {
        const searchLower = search.toLowerCase();
        filtered = filtered.filter(customer => 
            customer.name?.toLowerCase().includes(searchLower) ||
            customer.email?.toLowerCase().includes(searchLower) ||
            customer.phone?.includes(search)
        );
    }
    
    if (type) {
        filtered = filtered.filter(customer => customer.type === type);
    }
    
    customersGrid.updateData(filtered);
};

window.showCustomerDetails = function(customerId) {
    const customer = storage.findItem('customers', customerId);
    if (!customer) return;
    
    const data = storage.getData();
    
    // Calculate outstanding balance
    const invoices = data.invoices.filter(inv => inv.customerId === customerId);
    const outstanding = invoices
        .filter(inv => inv.status === 'Unpaid')
        .reduce((sum, inv) => sum + inv.grandTotal, 0);
    
    // Recent invoices
    const recentInvoices = invoices
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 5);
    
    document.getElementById('customer-details-name').textContent = customer.name;
    
    const content = `
        <div class="customer-details">
            <div class="detail-section">
                <h3>Contact Information</h3>
                <p><strong>Type:</strong> ${customer.type}</p>
                <p><strong>Phone:</strong> ${customer.phone || 'N/A'}</p>
                <p><strong>Email:</strong> ${customer.email || 'N/A'}</p>
                <p><strong>Address:</strong> ${customer.address || 'N/A'}</p>
                <p><strong>GSTIN:</strong> ${customer.gstin || 'N/A'}</p>
            </div>
            
            <div class="detail-section">
                <h3>Financial Summary</h3>
                <p><strong>Opening Balance:</strong> ${formatCurrency(customer.openingBalance || 0)}</p>
                <p><strong>Outstanding Balance:</strong> ${formatCurrency(outstanding)}</p>
            </div>
            
            <div class="detail-section">
                <h3>Recent Invoices</h3>
                ${recentInvoices.length > 0 ? `
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Invoice #</th>
                                <th>Date</th>
                                <th>Amount</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${recentInvoices.map(inv => `
                                <tr>
                                    <td>${inv.invoiceNumber}</td>
                                    <td>${new Date(inv.date).toLocaleDateString()}</td>
                                    <td>${formatCurrency(inv.grandTotal)}</td>
                                    <td><span class="badge badge-${inv.status === 'Paid' ? 'success' : 'warning'}">${inv.status}</span></td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                ` : '<p>No invoices yet</p>'}
            </div>
        </div>
    `;
    
    document.getElementById('customer-details-content').innerHTML = content;
    document.getElementById('customer-details-panel').classList.add('show');
};

window.closeCustomerDetails = function() {
    document.getElementById('customer-details-panel').classList.remove('show');
};

