/**
 * Utility functions for Vyapaar Mitra
 */

/**
 * Format currency
 */
export function formatCurrency(amount, currency = 'INR') {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: currency,
        minimumFractionDigits: 2
    }).format(amount);
}

/**
 * Format date
 */
export function formatDate(date, format = 'short') {
    if (!date) return '';
    const d = new Date(date);
    if (format === 'short') {
        return d.toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' });
    } else if (format === 'long') {
        return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' });
    }
    return d.toISOString().split('T')[0];
}

/**
 * Format number
 */
export function formatNumber(num, decimals = 2) {
    if (num === null || num === undefined) return '0.00';
    return parseFloat(num).toFixed(decimals);
}

/**
 * Parse number safely
 */
export function parseNumber(str) {
    if (typeof str === 'number') return str;
    const parsed = parseFloat(str);
    return isNaN(parsed) ? 0 : parsed;
}

/**
 * Calculate GST amounts
 */
export function calculateGST(amount, gstPercent, isIGST = false) {
    const gst = (amount * gstPercent) / 100;
    if (isIGST) {
        return { igst: gst, cgst: 0, sgst: 0 };
    } else {
        return { cgst: gst / 2, sgst: gst / 2, igst: 0 };
    }
}

/**
 * Calculate line total for invoice item
 */
export function calculateLineTotal(quantity, unitPrice, discount = 0, gstPercent = 0) {
    const subtotal = quantity * unitPrice;
    const discountAmount = (subtotal * discount) / 100;
    const afterDiscount = subtotal - discountAmount;
    const gst = (afterDiscount * gstPercent) / 100;
    return afterDiscount + gst;
}

/**
 * Debounce function
 */
export function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Show toast notification
 */
export function showToast(message, type = 'info', duration = 3000) {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.classList.add('show');
    }, 10);
    
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, duration);
}

/**
 * Show loading spinner
 */
export function showLoading() {
    const spinner = document.getElementById('loading-spinner');
    if (spinner) spinner.classList.add('show');
}

/**
 * Hide loading spinner
 */
export function hideLoading() {
    const spinner = document.getElementById('loading-spinner');
    if (spinner) spinner.classList.remove('show');
}

/**
 * Show modal
 */
export function showModal(modalId) {
    const modal = document.getElementById(modalId);
    const overlay = document.getElementById('modal-overlay');
    if (modal && overlay) {
        overlay.classList.add('show');
        modal.classList.add('show');
        document.body.style.overflow = 'hidden';
    }
}

/**
 * Hide modal
 */
export function hideModal(modalId) {
    const modal = document.getElementById(modalId);
    const overlay = document.getElementById('modal-overlay');
    if (modal && overlay) {
        overlay.classList.remove('show');
        modal.classList.remove('show');
        document.body.style.overflow = '';
    }
}

/**
 * Close all modals
 */
export function closeAllModals() {
    const modals = document.querySelectorAll('.modal.show');
    const overlay = document.getElementById('modal-overlay');
    modals.forEach(modal => modal.classList.remove('show'));
    if (overlay) overlay.classList.remove('show');
    document.body.style.overflow = '';
}

/**
 * Download file
 */
export function downloadFile(content, filename, mimeType = 'application/json') {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

/**
 * Read file as text
 */
export function readFileAsText(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target.result);
        reader.onerror = reject;
        reader.readAsText(file);
    });
}

/**
 * Parse CSV to JSON
 */
export function parseCSV(csvText) {
    const lines = csvText.split('\n').filter(line => line.trim());
    if (lines.length === 0) return [];
    
    const headers = lines[0].split(',').map(h => h.trim());
    const rows = [];
    
    for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(',').map(v => v.trim());
        const row = {};
        headers.forEach((header, index) => {
            row[header] = values[index] || '';
        });
        rows.push(row);
    }
    
    return rows;
}

/**
 * Convert JSON to CSV
 */
export function jsonToCSV(data, headers = null) {
    if (!data || data.length === 0) return '';
    
    const keys = headers || Object.keys(data[0]);
    const csvRows = [keys.join(',')];
    
    data.forEach(row => {
        const values = keys.map(key => {
            const value = row[key] || '';
            // Escape commas and quotes
            if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
                return `"${value.replace(/"/g, '""')}"`;
            }
            return value;
        });
        csvRows.push(values.join(','));
    });
    
    return csvRows.join('\n');
}

/**
 * Validate email
 */
export function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

/**
 * Validate GSTIN
 */
export function validateGSTIN(gstin) {
    if (!gstin) return true; // Optional
    const re = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
    return re.test(gstin);
}

/**
 * Get theme from localStorage
 */
export function getTheme() {
    return localStorage.getItem('vyapaar_mitra_theme') || 'light';
}

/**
 * Set theme
 */
export function setTheme(theme) {
    localStorage.setItem('vyapaar_mitra_theme', theme);
    document.body.setAttribute('data-theme', theme);
}

/**
 * Initialize theme
 */
export function initTheme() {
    const theme = getTheme();
    setTheme(theme);
}

/**
 * Toggle theme
 */
export function toggleTheme() {
    const current = getTheme();
    const newTheme = current === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
}

