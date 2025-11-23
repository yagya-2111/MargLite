/**
 * Inventory / Stock Management module
 */

import storage from './storage.js';
import { formatCurrency, showToast, jsonToCSV, downloadFile } from './utils.js';
import { Grid } from './grid.js';

let inventoryGrid = null;

export async function renderInventory() {
    return `
        <div class="inventory-page">
            <div class="page-header">
                <h1>Inventory / Stock Management</h1>
                <div class="page-actions">
                    <button class="btn btn-primary" onclick="window.addInventoryItem()">+ Add Item</button>
                    <button class="btn btn-secondary" onclick="window.exportInventory()">Export CSV</button>
                </div>
            </div>
            
            <div class="inventory-toolbar">
                <input type="text" class="search-input" id="inventory-search" placeholder="Search by SKU, Name, Category..." oninput="window.filterInventory()">
                <select class="filter-select" id="category-filter" onchange="window.filterInventory()">
                    <option value="">All Categories</option>
                </select>
            </div>
            
            <div id="inventory-grid-container"></div>
        </div>
    `;
}

export function initInventory() {
    const data = storage.getData();
    const inventory = data.inventory || [];
    
    // Get unique categories
    const categories = [...new Set(inventory.map(item => item.category).filter(Boolean))];
    const categoryFilter = document.getElementById('category-filter');
    if (categoryFilter) {
        categories.forEach(cat => {
            const option = document.createElement('option');
            option.value = cat;
            option.textContent = cat;
            categoryFilter.appendChild(option);
        });
    }
    
    // Inventory columns
    const columns = [
        { key: 'sku', label: 'SKU', width: '120px', editable: true },
        { key: 'name', label: 'Product Name', width: '200px', editable: true },
        { key: 'hsn', label: 'HSN/SAC', width: '100px', editable: true },
        { key: 'unit', label: 'Unit', width: '80px', editable: true },
        { key: 'openingStock', label: 'Opening Stock', type: 'number', width: '120px', editable: true },
        { key: 'inStock', label: 'In Stock', type: 'number', width: '120px', editable: true },
        { key: 'purchasePrice', label: 'Purchase Price', type: 'currency', width: '130px', editable: true },
        { key: 'salePrice', label: 'Sale Price', type: 'currency', width: '130px', editable: true },
        { key: 'gstPercent', label: 'GST %', type: 'number', width: '100px', editable: true },
        { key: 'category', label: 'Category', width: '150px', editable: true }
    ];
    
    const container = document.getElementById('inventory-grid-container');
    if (container) {
        inventoryGrid = new Grid(container, {
            columns: columns,
            data: inventory,
            onCellChange: (row, key, value, index) => {
                // Update inventory item
                storage.updateItem('inventory', row.id, { [key]: value });
                showToast('Inventory updated', 'success');
            }
        });
    }
}

// Global functions
window.addInventoryItem = function() {
    const newItem = {
        id: storage.generateId(),
        sku: `PROD-${Date.now().toString(36).toUpperCase()}`,
        name: 'New Product',
        hsn: '',
        unit: 'PCS',
        openingStock: 0,
        inStock: 0,
        purchasePrice: 0,
        salePrice: 0,
        gstPercent: 18,
        category: 'General',
        createdAt: new Date().toISOString()
    };
    
    storage.addItem('inventory', newItem);
    
    // Refresh grid
    if (inventoryGrid) {
        const data = storage.getData();
        inventoryGrid.updateData(data.inventory);
    }
    
    showToast('Item added', 'success');
};

window.filterInventory = function() {
    if (!inventoryGrid) return;
    
    const search = document.getElementById('inventory-search')?.value || '';
    const category = document.getElementById('category-filter')?.value || '';
    
    const data = storage.getData();
    let filtered = [...data.inventory];
    
    if (search) {
        const searchLower = search.toLowerCase();
        filtered = filtered.filter(item => 
            item.sku?.toLowerCase().includes(searchLower) ||
            item.name?.toLowerCase().includes(searchLower) ||
            item.category?.toLowerCase().includes(searchLower)
        );
    }
    
    if (category) {
        filtered = filtered.filter(item => item.category === category);
    }
    
    inventoryGrid.updateData(filtered);
};

window.exportInventory = function() {
    const data = storage.getData();
    const csv = jsonToCSV(data.inventory);
    downloadFile(csv, `inventory_${new Date().toISOString().split('T')[0]}.csv`, 'text/csv');
    showToast('Inventory exported', 'success');
};

