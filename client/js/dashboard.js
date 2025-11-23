/**
 * Dashboard module
 */

import storage from './storage.js';
import { formatCurrency, formatDate } from './utils.js';
import router from './router.js';

export async function renderDashboard() {
    const data = storage.getData();
    
    // Calculate KPIs
    const today = new Date().toISOString().split('T')[0];
    const todaySales = data.invoices
        .filter(inv => inv.date.startsWith(today))
        .reduce((sum, inv) => sum + (inv.grandTotal || 0), 0);
    
    const outstandingReceivables = data.invoices
        .filter(inv => inv.status === 'Unpaid')
        .reduce((sum, inv) => sum + (inv.grandTotal || 0), 0);
    
    const outstandingPayables = data.purchaseLedger
        .filter(entry => entry.status === 'Unpaid')
        .reduce((sum, entry) => sum + (entry.total || 0), 0);
    
    const totalStockValue = data.inventory
        .reduce((sum, item) => sum + (item.inStock * item.purchasePrice || 0), 0);
    
    const gstSummary = data.invoices.reduce((acc, inv) => {
        acc.cgst += inv.cgst || 0;
        acc.sgst += inv.sgst || 0;
        acc.igst += inv.igst || 0;
        return acc;
    }, { cgst: 0, sgst: 0, igst: 0 });
    
    // Recent invoices
    const recentInvoices = [...data.invoices]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5);
    
    // Recent stock updates (simplified - would track actual updates in real app)
    const recentStock = [...data.inventory]
        .filter(item => item.inStock !== item.openingStock)
        .slice(0, 5);
    
    return `
        <div class="dashboard">
            <div class="page-header">
                <h1>Dashboard</h1>
                <p class="page-subtitle">Overview of your business</p>
            </div>
            
            <div class="kpi-grid">
                <div class="kpi-card">
                    <div class="kpi-icon" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2">
                            <line x1="12" y1="1" x2="12" y2="23"></line>
                            <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
                        </svg>
                    </div>
                    <div class="kpi-content">
                        <div class="kpi-label">Today's Sales</div>
                        <div class="kpi-value">${formatCurrency(todaySales)}</div>
                    </div>
                </div>
                
                <div class="kpi-card">
                    <div class="kpi-icon" style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2">
                            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                            <circle cx="12" cy="10" r="3"></circle>
                        </svg>
                    </div>
                    <div class="kpi-content">
                        <div class="kpi-label">Outstanding Receivables</div>
                        <div class="kpi-value">${formatCurrency(outstandingReceivables)}</div>
                    </div>
                </div>
                
                <div class="kpi-card">
                    <div class="kpi-icon" style="background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2">
                            <path d="M3 10c0 7 9 13 9 13s9-6 9-13a9 9 0 0 0-18 0z"></path>
                            <circle cx="12" cy="10" r="3"></circle>
                        </svg>
                    </div>
                    <div class="kpi-content">
                        <div class="kpi-label">Outstanding Payables</div>
                        <div class="kpi-value">${formatCurrency(outstandingPayables)}</div>
                    </div>
                </div>
                
                <div class="kpi-card">
                    <div class="kpi-icon" style="background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2">
                            <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
                            <line x1="3" y1="6" x2="21" y2="6"></line>
                            <path d="M16 10a4 4 0 0 1-8 0"></path>
                        </svg>
                    </div>
                    <div class="kpi-content">
                        <div class="kpi-label">Total Stock Value</div>
                        <div class="kpi-value">${formatCurrency(totalStockValue)}</div>
                    </div>
                </div>
            </div>
            
            <div class="dashboard-grid">
                <div class="dashboard-card">
                    <div class="card-header">
                        <h2>GST / Tax Summary</h2>
                    </div>
                    <div class="card-body">
                        <div class="tax-summary">
                            <div class="tax-item">
                                <span class="tax-label">CGST</span>
                                <span class="tax-value">${formatCurrency(gstSummary.cgst)}</span>
                            </div>
                            <div class="tax-item">
                                <span class="tax-label">SGST</span>
                                <span class="tax-value">${formatCurrency(gstSummary.sgst)}</span>
                            </div>
                            <div class="tax-item">
                                <span class="tax-label">IGST</span>
                                <span class="tax-value">${formatCurrency(gstSummary.igst)}</span>
                            </div>
                            <div class="tax-item total">
                                <span class="tax-label">Total Tax</span>
                                <span class="tax-value">${formatCurrency(gstSummary.cgst + gstSummary.sgst + gstSummary.igst)}</span>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div class="dashboard-card">
                    <div class="card-header">
                        <h2>Recent Invoices</h2>
                        <button class="btn-link" onclick="window.router.navigate('invoices')">View All</button>
                    </div>
                    <div class="card-body">
                        ${recentInvoices.length > 0 ? `
                            <table class="data-table">
                                <thead>
                                    <tr>
                                        <th>Invoice #</th>
                                        <th>Customer</th>
                                        <th>Date</th>
                                        <th>Amount</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${recentInvoices.map(inv => `
                                        <tr onclick="window.router.navigate('invoices')">
                                            <td>${inv.invoiceNumber}</td>
                                            <td>${inv.customerName}</td>
                                            <td>${formatDate(inv.date)}</td>
                                            <td>${formatCurrency(inv.grandTotal)}</td>
                                            <td><span class="badge badge-${inv.status === 'Paid' ? 'success' : 'warning'}">${inv.status}</span></td>
                                        </tr>
                                    `).join('')}
                                </tbody>
                            </table>
                        ` : '<p class="empty-state">No invoices yet</p>'}
                    </div>
                </div>
            </div>
            
            <div class="dashboard-card">
                <div class="card-header">
                    <h2>Stock Status</h2>
                    <button class="btn-link" onclick="window.router.navigate('inventory')">View All</button>
                </div>
                <div class="card-body">
                    ${recentStock.length > 0 ? `
                        <table class="data-table">
                            <thead>
                                <tr>
                                    <th>SKU</th>
                                    <th>Product Name</th>
                                    <th>In Stock</th>
                                    <th>Unit</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${recentStock.map(item => `
                                    <tr onclick="window.router.navigate('inventory')">
                                        <td>${item.sku}</td>
                                        <td>${item.name}</td>
                                        <td>${item.inStock}</td>
                                        <td>${item.unit}</td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    ` : '<p class="empty-state">No stock updates</p>'}
                </div>
            </div>
        </div>
    `;
}

