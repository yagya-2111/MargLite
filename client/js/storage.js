/**
 * LocalStorage wrapper for Vyapaar Mitra data
 * Handles all data persistence with versioning
 */

const STORAGE_KEY = 'vyapaar_mitra_data_v1';
const CURRENT_VERSION = 1;

class Storage {
    constructor() {
        this.data = this.loadData();
    }

    /**
     * Load data from localStorage or return default structure
     */
    loadData() {
        try {
            const stored = localStorage.getItem(STORAGE_KEY);
            if (stored) {
                const parsed = JSON.parse(stored);
                // Handle version migration if needed
                if (parsed.version < CURRENT_VERSION) {
                    return this.migrateData(parsed);
                }
                return parsed;
            }
        } catch (error) {
            console.error('Error loading data:', error);
        }
        return this.getDefaultData();
    }

    /**
     * Get default data structure with sample data
     */
    getDefaultData() {
        return {
            version: CURRENT_VERSION,
            customers: [
                {
                    id: '1',
                    name: 'ABC Corporation',
                    type: 'Customer',
                    phone: '+91 98765 43210',
                    email: 'contact@abccorp.com',
                    address: '123 Business St, Mumbai',
                    gstin: '27ABCDE1234F1Z5',
                    openingBalance: 0,
                    createdAt: new Date().toISOString()
                },
                {
                    id: '2',
                    name: 'XYZ Suppliers',
                    type: 'Supplier',
                    phone: '+91 98765 43211',
                    email: 'info@xyzsuppliers.com',
                    address: '456 Trade Ave, Delhi',
                    gstin: '07WXYZ9876G2H8',
                    openingBalance: 0,
                    createdAt: new Date().toISOString()
                }
            ],
            inventory: [
                {
                    id: '1',
                    sku: 'PROD-001',
                    name: 'Premium Widget A',
                    hsn: '8471',
                    unit: 'PCS',
                    openingStock: 100,
                    inStock: 100,
                    purchasePrice: 50,
                    salePrice: 75,
                    gstPercent: 18,
                    category: 'Widgets',
                    createdAt: new Date().toISOString()
                },
                {
                    id: '2',
                    sku: 'PROD-002',
                    name: 'Standard Widget B',
                    hsn: '8471',
                    unit: 'PCS',
                    openingStock: 200,
                    inStock: 200,
                    purchasePrice: 30,
                    salePrice: 45,
                    gstPercent: 18,
                    category: 'Widgets',
                    createdAt: new Date().toISOString()
                },
                {
                    id: '3',
                    sku: 'SERV-001',
                    name: 'Consulting Service',
                    hsn: '9983',
                    unit: 'HRS',
                    openingStock: 0,
                    inStock: 0,
                    purchasePrice: 0,
                    salePrice: 1000,
                    gstPercent: 18,
                    category: 'Services',
                    createdAt: new Date().toISOString()
                }
            ],
            invoices: [
                {
                    id: 'INV-001',
                    invoiceNumber: 'INV-2024-001',
                    date: new Date().toISOString(),
                    customerId: '1',
                    customerName: 'ABC Corporation',
                    billingAddress: '123 Business St, Mumbai',
                    gstin: '27ABCDE1234F1Z5',
                    items: [
                        {
                            id: '1',
                            itemId: '1',
                            itemName: 'Premium Widget A',
                            hsn: '8471',
                            quantity: 10,
                            unit: 'PCS',
                            unitPrice: 75,
                            discount: 0,
                            gstPercent: 18,
                            lineTotal: 885
                        }
                    ],
                    subtotal: 750,
                    cgst: 67.5,
                    sgst: 67.5,
                    igst: 0,
                    grandTotal: 885,
                    status: 'Paid',
                    createdAt: new Date().toISOString()
                }
            ],
            salesLedger: [],
            purchaseLedger: [],
            settings: {
                theme: 'light',
                currency: 'INR',
                taxType: 'GST',
                companyName: 'My Company',
                companyAddress: '',
                companyGSTIN: ''
            }
        };
    }

    /**
     * Migrate data from older versions
     */
    migrateData(oldData) {
        // Future migration logic here
        return oldData;
    }

    /**
     * Save data to localStorage
     */
    saveData() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
            return true;
        } catch (error) {
            console.error('Error saving data:', error);
            return false;
        }
    }

    /**
     * Get all data
     */
    getData() {
        return this.data;
    }

    /**
     * Get specific data section
     */
    getSection(section) {
        return this.data[section] || [];
    }

    /**
     * Set specific data section
     */
    setSection(section, value) {
        this.data[section] = value;
        this.saveData();
    }

    /**
     * Add item to a section
     */
    addItem(section, item) {
        if (!this.data[section]) {
            this.data[section] = [];
        }
        if (!item.id) {
            item.id = this.generateId();
        }
        this.data[section].push(item);
        this.saveData();
        return item;
    }

    /**
     * Update item in a section
     */
    updateItem(section, id, updates) {
        const items = this.data[section] || [];
        const index = items.findIndex(item => item.id === id);
        if (index !== -1) {
            items[index] = { ...items[index], ...updates };
            this.saveData();
            return items[index];
        }
        return null;
    }

    /**
     * Delete item from a section
     */
    deleteItem(section, id) {
        const items = this.data[section] || [];
        const index = items.findIndex(item => item.id === id);
        if (index !== -1) {
            items.splice(index, 1);
            this.saveData();
            return true;
        }
        return false;
    }

    /**
     * Find item by ID in a section
     */
    findItem(section, id) {
        const items = this.data[section] || [];
        return items.find(item => item.id === id);
    }

    /**
     * Generate unique ID
     */
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    /**
     * Export all data as JSON
     */
    exportData() {
        return JSON.stringify(this.data, null, 2);
    }

    /**
     * Import data from JSON
     */
    importData(jsonString) {
        try {
            const imported = JSON.parse(jsonString);
            if (imported.version) {
                this.data = imported;
                this.saveData();
                return true;
            }
            return false;
        } catch (error) {
            console.error('Error importing data:', error);
            return false;
        }
    }

    /**
     * Reset all data to default
     */
    resetData() {
        this.data = this.getDefaultData();
        this.saveData();
    }

    /**
     * Backup data (same as export but with timestamp)
     */
    backupData() {
        const backup = {
            ...this.data,
            backupDate: new Date().toISOString()
        };
        return JSON.stringify(backup, null, 2);
    }
}

// Export singleton instance
const storage = new Storage();
export default storage;

