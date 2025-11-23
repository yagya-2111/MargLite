/**
 * Import/Export module for Backup & Restore
 */

import storage from './storage.js';
import { showToast, downloadFile, readFileAsText, parseCSV, jsonToCSV } from './utils.js';
import router from './router.js';

export async function renderBackup() {
    return `
        <div class="backup-page">
            <div class="page-header">
                <h1>Backup & Restore</h1>
                <p class="page-subtitle">Export or import your data</p>
            </div>
            
            <div class="backup-sections">
                <div class="backup-card">
                    <div class="card-header">
                        <h2>Export Data</h2>
                    </div>
                    <div class="card-body">
                        <p>Export all your data as JSON or CSV files for backup.</p>
                        <div class="backup-actions">
                            <button class="btn btn-primary" onclick="window.exportAllData('json')">Export as JSON</button>
                            <button class="btn btn-secondary" onclick="window.exportAllData('csv')">Export as CSV</button>
                        </div>
                    </div>
                </div>
                
                <div class="backup-card">
                    <div class="card-header">
                        <h2>Import Data</h2>
                    </div>
                    <div class="card-body">
                        <p>Import data from a previously exported JSON or CSV file.</p>
                        <div class="import-section">
                            <input type="file" id="import-file" accept=".json,.csv" style="display: none;" onchange="window.handleFileImport(event)">
                            <button class="btn btn-primary" onclick="document.getElementById('import-file').click()">Choose File</button>
                            <span id="import-file-name" class="file-name"></span>
                        </div>
                        <div class="import-preview" id="import-preview" style="display: none;">
                            <h3>Import Preview</h3>
                            <div id="import-preview-content"></div>
                            <div class="import-actions">
                                <button class="btn btn-primary" onclick="window.confirmImport()">Confirm Import</button>
                                <button class="btn btn-secondary" onclick="window.cancelImport()">Cancel</button>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div class="backup-card warning">
                    <div class="card-header">
                        <h2>Reset Data</h2>
                    </div>
                    <div class="card-body">
                        <p>Reset all data to default sample data. This action cannot be undone!</p>
                        <button class="btn btn-danger" onclick="window.resetAllData()">Reset All Data</button>
                    </div>
                </div>
            </div>
        </div>
    `;
}

let importData = null;
let importType = null;

window.exportAllData = function(format) {
    const data = storage.getData();
    
    if (format === 'json') {
        const json = storage.backupData();
        downloadFile(json, `vyapaar_mitra_backup_${new Date().toISOString().split('T')[0]}.json`, 'application/json');
        showToast('Data exported as JSON', 'success');
    } else if (format === 'csv') {
        // Export each section as separate CSV
        const sections = ['customers', 'inventory', 'invoices'];
        sections.forEach(section => {
            const sectionData = data[section] || [];
            if (sectionData.length > 0) {
                const csv = jsonToCSV(sectionData);
                downloadFile(csv, `${section}_${new Date().toISOString().split('T')[0]}.csv`, 'text/csv');
            }
        });
        showToast('Data exported as CSV files', 'success');
    }
};

window.handleFileImport = async function(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const fileName = document.getElementById('import-file-name');
    if (fileName) {
        fileName.textContent = file.name;
    }
    
    try {
        const fileContent = await readFileAsText(file);
        
        if (file.name.endsWith('.json')) {
            importType = 'json';
            try {
                importData = JSON.parse(fileContent);
                showImportPreview(importData, 'json');
            } catch (error) {
                showToast('Invalid JSON file', 'error');
            }
        } else if (file.name.endsWith('.csv')) {
            importType = 'csv';
            const csvData = parseCSV(fileContent);
            showImportPreview(csvData, 'csv');
        } else {
            showToast('Unsupported file format', 'error');
        }
    } catch (error) {
        console.error('Import error:', error);
        showToast('Error reading file', 'error');
    }
};

function showImportPreview(data, type) {
    const preview = document.getElementById('import-preview');
    const previewContent = document.getElementById('import-preview-content');
    
    if (!preview || !previewContent) return;
    
    if (type === 'json') {
        // Show summary of imported data
        const summary = `
            <div class="import-summary">
                <p><strong>Customers:</strong> ${data.customers?.length || 0}</p>
                <p><strong>Inventory Items:</strong> ${data.inventory?.length || 0}</p>
                <p><strong>Invoices:</strong> ${data.invoices?.length || 0}</p>
                <p><strong>Backup Date:</strong> ${data.backupDate ? new Date(data.backupDate).toLocaleString() : 'N/A'}</p>
            </div>
        `;
        previewContent.innerHTML = summary;
    } else {
        // Show CSV preview table
        if (data.length > 0) {
            const headers = Object.keys(data[0]);
            const previewRows = data.slice(0, 10); // Show first 10 rows
            
            let table = '<table class="data-table"><thead><tr>';
            headers.forEach(header => {
                table += `<th>${header}</th>`;
            });
            table += '</tr></thead><tbody>';
            
            previewRows.forEach(row => {
                table += '<tr>';
                headers.forEach(header => {
                    table += `<td>${row[header] || ''}</td>`;
                });
                table += '</tr>';
            });
            table += '</tbody></table>';
            
            if (data.length > 10) {
                table += `<p class="text-muted">Showing first 10 of ${data.length} rows</p>`;
            }
            
            previewContent.innerHTML = table;
        }
    }
    
    preview.style.display = 'block';
}

window.confirmImport = function() {
    if (!importData) return;
    
    if (importType === 'json') {
        // Import JSON data
        if (storage.importData(JSON.stringify(importData))) {
            showToast('Data imported successfully', 'success');
            // Reload page to refresh all data
            setTimeout(() => {
                window.location.reload();
            }, 1000);
        } else {
            showToast('Error importing data', 'error');
        }
    } else if (importType === 'csv') {
        // CSV import - would need mapping UI in real app
        showToast('CSV import requires column mapping (feature coming soon)', 'info');
    }
    
    cancelImport();
};

window.cancelImport = function() {
    importData = null;
    importType = null;
    const preview = document.getElementById('import-preview');
    if (preview) preview.style.display = 'none';
    const fileInput = document.getElementById('import-file');
    if (fileInput) fileInput.value = '';
    const fileName = document.getElementById('import-file-name');
    if (fileName) fileName.textContent = '';
};

window.resetAllData = function() {
    if (confirm('Are you sure you want to reset all data? This action cannot be undone!')) {
        storage.resetData();
        showToast('Data reset to default', 'success');
        setTimeout(() => {
            window.location.reload();
        }, 1000);
    }
};

