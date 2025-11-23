/**
 * Reports module
 */

import storage from './storage.js';
import { formatCurrency, formatDate, downloadFile, jsonToCSV } from './utils.js';
import { Grid } from './grid.js';

let currentReportGrid = null;

export async function renderReports() {
    return `
        <div class="reports-page">
            <div class="page-header">
                <h1>Reports</h1>
            </div>
            
            <div class="tabs">
                <button class="tab-btn active" data-tab="sales">Sales Report</button>
                <button class="tab-btn" data-tab="purchase">Purchase Report</button>
                <button class="tab-btn" data-tab="tax">Tax/GST Summary</button>
                <button class="tab-btn" data-tab="inventory">Inventory Valuation</button>
            </div>
            
            <div class="tab-content">
                <div class="tab-pane active" id="sales-report">
                    <div class="report-filters">
                        <input type="date" id="sales-from-date" class="date-filter" placeholder="From Date">
                        <input type="date" id="sales-to-date" class="date-filter" placeholder="To Date">
                        <select id="sales-customer-filter" class="filter-select">
                            <option value="">All Customers</option>
                        </select>
                        <button class="btn btn-primary" onclick="window.generateSalesReport()">Generate Report</button>
                        <button class="btn btn-secondary" onclick="window.exportSalesReport()">Export CSV</button>
                    </div>
                    <div id="sales-report-grid"></div>
                </div>
                
                <div class="tab-pane" id="purchase-report">
                    <div class="report-filters">
                        <input type="date" id="purchase-from-date" class="date-filter" placeholder="From Date">
                        <input type="date" id="purchase-to-date" class="date-filter" placeholder="To Date">
                        <button class="btn btn-primary" onclick="window.generatePurchaseReport()">Generate Report</button>
                        <button class="btn btn-secondary" onclick="window.exportPurchaseReport()">Export CSV</button>
                    </div>
                    <div id="purchase-report-grid"></div>
                </div>
                
                <div class="tab-pane" id="tax-report">
                    <div class="report-filters">
                        <input type="date" id="tax-from-date" class="date-filter" placeholder="From Date">
                        <input type="date" id="tax-to-date" class="date-filter" placeholder="To Date">
                        <button class="btn btn-primary" onclick="window.generateTaxReport()">Generate Report</button>
                        <button class="btn btn-secondary" onclick="window.exportTaxReport()">Export CSV</button>
                    </div>
                    <div id="tax-report-grid"></div>
                </div>
                
                <div class="tab-pane" id="inventory-report">
                    <div class="report-filters">
                        <select id="inventory-category-filter" class="filter-select">
                            <option value="">All Categories</option>
                        </select>
                        <button class="btn btn-primary" onclick="window.generateInventoryReport()">Generate Report</button>
                        <button class="btn btn-secondary" onclick="window.exportInventoryReport()">Export CSV</button>
                    </div>
                    <div id="inventory-report-grid"></div>
                </div>
            </div>
        </div>
    `;
}

export function initReports() {
    // Populate customer filter
    const data = storage.getData();
    const customers = data.customers.filter(c => c.type === 'Customer');
    const customerFilter = document.getElementById('sales-customer-filter');
    if (customerFilter) {
        customers.forEach(customer => {
            const option = document.createElement('option');
            option.value = customer.id;
            option.textContent = customer.name;
            customerFilter.appendChild(option);
        });
    }
    
    // Populate category filter
    const categories = [...new Set(data.inventory.map(item => item.category).filter(Boolean))];
    const categoryFilter = document.getElementById('inventory-category-filter');
    if (categoryFilter) {
        categories.forEach(cat => {
            const option = document.createElement('option');
            option.value = cat;
            option.textContent = cat;
            categoryFilter.appendChild(option);
        });
    }
    
    // Tab switching
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
            
            btn.classList.add('active');
            const tab = btn.dataset.tab;
            document.getElementById(`${tab}-report`).classList.add('active');
        });
    });
    
    // Generate default reports
    generateSalesReport();
}

window.generateSalesReport = function() {
    const data = storage.getData();
    const fromDate = document.getElementById('sales-from-date')?.value;
    const toDate = document.getElementById('sales-to-date')?.value;
    const customerId = document.getElementById('sales-customer-filter')?.value;
    
    let invoices = [...data.invoices];
    
    // Filter by date
    if (fromDate) {
        invoices = invoices.filter(inv => inv.date >= fromDate);
    }
    if (toDate) {
        invoices = invoices.filter(inv => inv.date <= toDate);
    }
    
    // Filter by customer
    if (customerId) {
        invoices = invoices.filter(inv => inv.customerId === customerId);
    }
    
    // Prepare report data
    const reportData = invoices.map(inv => ({
        'Invoice #': inv.invoiceNumber,
        'Date': formatDate(inv.date),
        'Customer': inv.customerName,
        'Subtotal': inv.subtotal,
        'CGST': inv.cgst || 0,
        'SGST': inv.sgst || 0,
        'IGST': inv.igst || 0,
        'Total': inv.grandTotal,
        'Status': inv.status
    }));
    
    // Add summary row
    const totals = {
        'Invoice #': 'TOTAL',
        'Date': '',
        'Customer': '',
        'Subtotal': invoices.reduce((sum, inv) => sum + (inv.subtotal || 0), 0),
        'CGST': invoices.reduce((sum, inv) => sum + (inv.cgst || 0), 0),
        'SGST': invoices.reduce((sum, inv) => sum + (inv.sgst || 0), 0),
        'IGST': invoices.reduce((sum, inv) => sum + (inv.igst || 0), 0),
        'Total': invoices.reduce((sum, inv) => sum + (inv.grandTotal || 0), 0),
        'Status': ''
    };
    reportData.push(totals);
    
    renderReport('sales-report-grid', reportData);
};

window.exportSalesReport = function() {
    const grid = currentReportGrid;
    if (!grid) return;
    
    const data = grid.getData();
    const csv = jsonToCSV(data);
    downloadFile(csv, `sales_report_${new Date().toISOString().split('T')[0]}.csv`, 'text/csv');
};

window.generatePurchaseReport = function() {
    const data = storage.getData();
    const fromDate = document.getElementById('purchase-from-date')?.value;
    const toDate = document.getElementById('purchase-to-date')?.value;
    
    let purchases = [...(data.purchaseLedger || [])];
    
    if (fromDate) {
        purchases = purchases.filter(p => p.date >= fromDate);
    }
    if (toDate) {
        purchases = purchases.filter(p => p.date <= toDate);
    }
    
    const reportData = purchases.map(p => ({
        'Date': formatDate(p.date),
        'Invoice #': p.invoiceNo || '',
        'Party': p.partyName,
        'Amount': p.amount || 0,
        'Tax': p.tax || 0,
        'Total': p.total || 0,
        'Status': p.status || 'Unpaid'
    }));
    
    renderReport('purchase-report-grid', reportData);
};

window.exportPurchaseReport = function() {
    const grid = currentReportGrid;
    if (!grid) return;
    
    const data = grid.getData();
    const csv = jsonToCSV(data);
    downloadFile(csv, `purchase_report_${new Date().toISOString().split('T')[0]}.csv`, 'text/csv');
};

window.generateTaxReport = function() {
    const data = storage.getData();
    const fromDate = document.getElementById('tax-from-date')?.value;
    const toDate = document.getElementById('tax-to-date')?.value;
    
    let invoices = [...data.invoices];
    
    if (fromDate) {
        invoices = invoices.filter(inv => inv.date >= fromDate);
    }
    if (toDate) {
        invoices = invoices.filter(inv => inv.date <= toDate);
    }
    
    // Group by GST rate
    const taxGroups = {};
    invoices.forEach(inv => {
        inv.items?.forEach(item => {
            const rate = item.gstPercent || 0;
            if (!taxGroups[rate]) {
                taxGroups[rate] = { cgst: 0, sgst: 0, igst: 0, taxable: 0 };
            }
            const taxable = (item.quantity || 0) * (item.unitPrice || 0) - ((item.quantity || 0) * (item.unitPrice || 0) * (item.discount || 0) / 100);
            taxGroups[rate].taxable += taxable;
            taxGroups[rate].cgst += (taxable * rate / 100) / 2;
            taxGroups[rate].sgst += (taxable * rate / 100) / 2;
        });
    });
    
    const reportData = Object.entries(taxGroups).map(([rate, values]) => ({
        'GST Rate %': rate,
        'Taxable Amount': values.taxable,
        'CGST': values.cgst,
        'SGST': values.sgst,
        'IGST': values.igst,
        'Total Tax': values.cgst + values.sgst + values.igst
    }));
    
    renderReport('tax-report-grid', reportData);
};

window.exportTaxReport = function() {
    const grid = currentReportGrid;
    if (!grid) return;
    
    const data = grid.getData();
    const csv = jsonToCSV(data);
    downloadFile(csv, `tax_report_${new Date().toISOString().split('T')[0]}.csv`, 'text/csv');
};

window.generateInventoryReport = function() {
    const data = storage.getData();
    const category = document.getElementById('inventory-category-filter')?.value;
    
    let inventory = [...data.inventory];
    
    if (category) {
        inventory = inventory.filter(item => item.category === category);
    }
    
    const reportData = inventory.map(item => ({
        'SKU': item.sku,
        'Product Name': item.name,
        'HSN': item.hsn,
        'Category': item.category,
        'In Stock': item.inStock,
        'Unit': item.unit,
        'Purchase Price': item.purchasePrice,
        'Sale Price': item.salePrice,
        'Stock Value': item.inStock * item.purchasePrice,
        'GST %': item.gstPercent
    }));
    
    const totalValue = reportData.reduce((sum, item) => sum + (item['Stock Value'] || 0), 0);
    reportData.push({
        'SKU': 'TOTAL',
        'Product Name': '',
        'HSN': '',
        'Category': '',
        'In Stock': '',
        'Unit': '',
        'Purchase Price': '',
        'Sale Price': '',
        'Stock Value': totalValue,
        'GST %': ''
    });
    
    renderReport('inventory-report-grid', reportData);
};

window.exportInventoryReport = function() {
    const grid = currentReportGrid;
    if (!grid) return;
    
    const data = grid.getData();
    const csv = jsonToCSV(data);
    downloadFile(csv, `inventory_report_${new Date().toISOString().split('T')[0]}.csv`, 'text/csv');
};

function renderReport(containerId, data) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    if (data.length === 0) {
        container.innerHTML = '<p class="empty-state">No data available</p>';
        return;
    }
    
    // Get columns from first row
    const columns = Object.keys(data[0]).map(key => ({
        key: key,
        label: key,
        width: '150px',
        type: key.includes('Amount') || key.includes('Price') || key.includes('Value') || key.includes('Total') || key.includes('Tax') ? 'currency' : 'text'
    }));
    
    currentReportGrid = new Grid(container, {
        columns: columns,
        data: data,
        editable: false,
        sortable: true,
        filterable: false
    });
}

