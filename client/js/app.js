/**
 * Main application entry point
 */

import router from './router.js';
import { initTheme, toggleTheme, closeAllModals, showModal, hideModal } from './utils.js';
import { renderDashboard } from './dashboard.js';
import { renderLedgers, initLedgers } from './ledgers.js';
import { renderInventory, initInventory } from './inventory.js';
import { renderInvoices, initInvoices } from './invoices.js';
import { renderCustomers, initCustomers } from './customers.js';
import { renderReports, initReports } from './reports.js';
import { renderBackup } from './importExport.js';

// Initialize theme
initTheme();

// Register routes
router.register('dashboard', renderDashboard);
router.register('ledgers', renderLedgers);
router.register('inventory', renderInventory);
router.register('invoices', renderInvoices);
router.register('customers', renderCustomers);
router.register('reports', renderReports);
router.register('backup', renderBackup);

// Handle route-loaded events to initialize modules
window.addEventListener('routeLoaded', (e) => {
    const route = e.detail.route;
    
    switch (route) {
        case 'ledgers':
            setTimeout(() => initLedgers(), 100);
            break;
        case 'inventory':
            setTimeout(() => initInventory(), 100);
            break;
        case 'invoices':
            setTimeout(() => initInvoices(), 100);
            break;
        case 'customers':
            setTimeout(() => initCustomers(), 100);
            break;
        case 'reports':
            setTimeout(() => initReports(), 100);
            break;
    }
});

// Theme toggle
document.getElementById('theme-toggle')?.addEventListener('click', () => {
    toggleTheme();
});

// Help modal
document.getElementById('help-btn')?.addEventListener('click', () => {
    showModal('help-modal');
});

// Modal close handlers
document.querySelectorAll('.modal-close').forEach(btn => {
    btn.addEventListener('click', (e) => {
        const modalId = e.target.dataset.modal || e.target.closest('.modal-close')?.dataset.modal;
        if (modalId) {
            hideModal(modalId);
        } else {
            closeAllModals();
        }
    });
});

// Close modals on overlay click
document.getElementById('modal-overlay')?.addEventListener('click', () => {
    closeAllModals();
});

// Close modals on Escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeAllModals();
    }
});

// Global keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Ctrl+N - New Invoice
    if (e.ctrlKey && e.key === 'n') {
        e.preventDefault();
        router.navigate('invoices');
        setTimeout(() => {
            if (window.createNewInvoice) {
                window.createNewInvoice();
            }
        }, 200);
    }
    
    // Ctrl+F - Focus search
    if (e.ctrlKey && e.key === 'f') {
        e.preventDefault();
        const searchInput = document.getElementById('global-search');
        if (searchInput) {
            searchInput.focus();
        }
    }
    
    // Ctrl+K - Command palette
    if (e.ctrlKey && e.key === 'k') {
        e.preventDefault();
        showModal('command-palette');
    }
    
    // Ctrl+S - Save (context-dependent)
    if (e.ctrlKey && e.key === 's') {
        e.preventDefault();
        // Try to save current form/grid
        if (window.saveInvoice) {
            const modal = document.getElementById('invoice-editor-modal');
            if (modal && modal.classList.contains('show')) {
                window.saveInvoice();
            }
        }
        if (window.saveCustomer) {
            const modal = document.getElementById('customer-editor-modal');
            if (modal && modal.classList.contains('show')) {
                document.getElementById('customer-form')?.requestSubmit();
            }
        }
    }
});

// Global search
document.getElementById('global-search')?.addEventListener('input', (e) => {
    const query = e.target.value.toLowerCase();
    if (query.length < 2) return;
    
    // Simple global search - could be enhanced
    console.log('Global search:', query);
});

// Make router available globally for onclick handlers
window.router = router;

// Initialize app
console.log('Vyapaar Mitra initialized');

