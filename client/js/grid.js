/**
 * Spreadsheet-like grid component
 * Supports keyboard navigation, editing, sorting, filtering
 */

export class Grid {
    constructor(container, options = {}) {
        this.container = typeof container === 'string' ? document.querySelector(container) : container;
        this.options = {
            columns: options.columns || [],
            data: options.data || [],
            editable: options.editable !== false,
            sortable: options.sortable !== false,
            filterable: options.filterable !== false,
            resizable: options.resizable !== false,
            onCellChange: options.onCellChange || null,
            onRowSelect: options.onRowSelect || null,
            onRowDoubleClick: options.onRowDoubleClick || null,
            ...options
        };
        
        this.data = [...this.options.data];
        this.filteredData = [...this.data];
        this.sortColumn = null;
        this.sortDirection = 'asc';
        this.activeCell = null;
        this.selectedRange = null;
        this.editingCell = null;
        this.columnWidths = {};
        
        this.init();
    }

    init() {
        this.render();
        this.attachEventListeners();
    }

    /**
     * Render grid
     */
    render() {
        if (!this.container) return;
        
        this.container.innerHTML = '';
        this.container.className = 'grid-container';
        
        // Formula bar
        const formulaBar = document.createElement('div');
        formulaBar.className = 'formula-bar';
        formulaBar.innerHTML = `
            <div class="formula-bar-label">Formula:</div>
            <input type="text" class="formula-bar-input" id="formula-input" readonly>
        `;
        this.container.appendChild(formulaBar);
        
        // Grid wrapper
        const gridWrapper = document.createElement('div');
        gridWrapper.className = 'grid-wrapper';
        
        // Table
        const table = document.createElement('table');
        table.className = 'grid-table';
        
        // Header
        const thead = document.createElement('thead');
        const headerRow = document.createElement('tr');
        headerRow.className = 'grid-header-row';
        
        this.options.columns.forEach((col, index) => {
            const th = document.createElement('th');
            th.className = 'grid-header-cell';
            th.dataset.column = col.key;
            th.style.width = this.columnWidths[col.key] || col.width || '150px';
            
            const headerContent = document.createElement('div');
            headerContent.className = 'grid-header-content';
            
            const label = document.createElement('span');
            label.className = 'grid-header-label';
            label.textContent = col.label || col.key;
            headerContent.appendChild(label);
            
            if (this.options.sortable && col.sortable !== false) {
                const sortBtn = document.createElement('button');
                sortBtn.className = 'grid-sort-btn';
                sortBtn.innerHTML = '⇅';
                sortBtn.title = 'Sort';
                sortBtn.onclick = (e) => {
                    e.stopPropagation();
                    this.sort(col.key);
                };
                headerContent.appendChild(sortBtn);
            }
            
            if (this.options.filterable && col.filterable !== false) {
                const filterBtn = document.createElement('button');
                filterBtn.className = 'grid-filter-btn';
                filterBtn.innerHTML = '🔽';
                filterBtn.title = 'Filter';
                filterBtn.onclick = (e) => {
                    e.stopPropagation();
                    this.showFilter(col.key);
                };
                headerContent.appendChild(filterBtn);
            }
            
            if (this.options.resizable && col.resizable !== false) {
                const resizeHandle = document.createElement('div');
                resizeHandle.className = 'grid-resize-handle';
                resizeHandle.onmousedown = (e) => {
                    e.stopPropagation();
                    this.startResize(col.key, e);
                };
                th.appendChild(resizeHandle);
            }
            
            th.appendChild(headerContent);
            headerRow.appendChild(th);
        });
        
        thead.appendChild(headerRow);
        table.appendChild(thead);
        
        // Body
        const tbody = document.createElement('tbody');
        tbody.className = 'grid-body';
        
        this.filteredData.forEach((row, rowIndex) => {
            const tr = document.createElement('tr');
            tr.className = 'grid-row';
            tr.dataset.rowIndex = rowIndex;
            
            this.options.columns.forEach((col, colIndex) => {
                const td = document.createElement('td');
                td.className = 'grid-cell';
                td.dataset.column = col.key;
                td.dataset.rowIndex = rowIndex;
                td.dataset.columnIndex = colIndex;
                
                const value = this.getCellValue(row, col.key);
                td.textContent = this.formatCellValue(value, col);
                
                if (this.options.editable && col.editable !== false) {
                    td.classList.add('editable');
                }
                
                tr.appendChild(td);
            });
            
            tbody.appendChild(tr);
        });
        
        table.appendChild(tbody);
        gridWrapper.appendChild(table);
        this.container.appendChild(gridWrapper);
        
        // Store references
        this.table = table;
        this.tbody = tbody;
        this.formulaInput = document.getElementById('formula-input');
    }

    /**
     * Get cell value
     */
    getCellValue(row, key) {
        return row[key] !== undefined ? row[key] : '';
    }

    /**
     * Format cell value
     */
    formatCellValue(value, column) {
        if (value === null || value === undefined) return '';
        
        if (column.type === 'number') {
            return parseFloat(value).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        } else if (column.type === 'currency') {
            return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(value);
        } else if (column.type === 'date') {
            return new Date(value).toLocaleDateString('en-IN');
        } else if (column.type === 'boolean') {
            return value ? 'Yes' : 'No';
        }
        
        return String(value);
    }

    /**
     * Attach event listeners
     */
    attachEventListeners() {
        if (!this.tbody) return;
        
        // Cell click
        this.tbody.addEventListener('click', (e) => {
            const cell = e.target.closest('.grid-cell');
            if (cell) {
                this.selectCell(cell);
            }
        });
        
        // Cell double-click to edit
        this.tbody.addEventListener('dblclick', (e) => {
            const cell = e.target.closest('.grid-cell.editable');
            if (cell) {
                this.startEdit(cell);
            }
        });
        
        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (this.editingCell) {
                if (e.key === 'Enter') {
                    this.finishEdit();
                    e.preventDefault();
                } else if (e.key === 'Escape') {
                    this.cancelEdit();
                    e.preventDefault();
                }
                return;
            }
            
            if (!this.activeCell) return;
            
            const cell = this.activeCell;
            const rowIndex = parseInt(cell.dataset.rowIndex);
            const colIndex = parseInt(cell.dataset.columnIndex);
            
            switch (e.key) {
                case 'ArrowUp':
                    e.preventDefault();
                    this.moveToCell(rowIndex - 1, colIndex);
                    break;
                case 'ArrowDown':
                    e.preventDefault();
                    this.moveToCell(rowIndex + 1, colIndex);
                    break;
                case 'ArrowLeft':
                    e.preventDefault();
                    this.moveToCell(rowIndex, colIndex - 1);
                    break;
                case 'ArrowRight':
                case 'Tab':
                    e.preventDefault();
                    this.moveToCell(rowIndex, colIndex + 1);
                    break;
                case 'Enter':
                    if (cell.classList.contains('editable')) {
                        this.startEdit(cell);
                    }
                    break;
            }
        });
    }

    /**
     * Select cell
     */
    selectCell(cell) {
        // Remove previous selection
        if (this.activeCell) {
            this.activeCell.classList.remove('active');
        }
        
        this.activeCell = cell;
        cell.classList.add('active');
        
        // Update formula bar
        const rowIndex = parseInt(cell.dataset.rowIndex);
        const columnKey = cell.dataset.column;
        const row = this.filteredData[rowIndex];
        if (row) {
            const value = this.getCellValue(row, columnKey);
            if (this.formulaInput) {
                this.formulaInput.value = value;
            }
        }
        
        // Scroll into view
        cell.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        
        // Callback
        if (this.options.onRowSelect && row) {
            this.options.onRowSelect(row, rowIndex);
        }
    }

    /**
     * Move to cell
     */
    moveToCell(rowIndex, colIndex) {
        const rows = this.tbody.querySelectorAll('.grid-row');
        if (rowIndex < 0 || rowIndex >= rows.length) return;
        
        const row = rows[rowIndex];
        const cells = row.querySelectorAll('.grid-cell');
        if (colIndex < 0 || colIndex >= cells.length) return;
        
        this.selectCell(cells[colIndex]);
    }

    /**
     * Start editing cell
     */
    startEdit(cell) {
        if (this.editingCell) {
            this.finishEdit();
        }
        
        this.editingCell = cell;
        const rowIndex = parseInt(cell.dataset.rowIndex);
        const columnKey = cell.dataset.column;
        const row = this.filteredData[rowIndex];
        const column = this.options.columns.find(col => col.key === columnKey);
        
        const value = this.getCellValue(row, columnKey);
        
        const input = document.createElement('input');
        input.type = column?.type === 'number' ? 'number' : 'text';
        input.className = 'grid-cell-input';
        input.value = value;
        
        cell.textContent = '';
        cell.appendChild(input);
        input.focus();
        input.select();
        
        // Handle input events
        input.addEventListener('blur', () => {
            this.finishEdit();
        });
    }

    /**
     * Finish editing cell
     */
    finishEdit() {
        if (!this.editingCell) return;
        
        const cell = this.editingCell;
        const input = cell.querySelector('.grid-cell-input');
        if (!input) return;
        
        const rowIndex = parseInt(cell.dataset.rowIndex);
        const columnKey = cell.dataset.column;
        const row = this.filteredData[rowIndex];
        const column = this.options.columns.find(col => col.key === columnKey);
        
        let newValue = input.value;
        
        // Type conversion
        if (column?.type === 'number') {
            newValue = parseFloat(newValue) || 0;
        } else if (column?.type === 'boolean') {
            newValue = newValue.toLowerCase() === 'true' || newValue === '1' || newValue.toLowerCase() === 'yes';
        }
        
        // Update data
        row[columnKey] = newValue;
        this.data[this.data.indexOf(row)] = row;
        
        // Update display
        cell.textContent = this.formatCellValue(newValue, column);
        
        // Callback
        if (this.options.onCellChange) {
            this.options.onCellChange(row, columnKey, newValue, rowIndex);
        }
        
        this.editingCell = null;
    }

    /**
     * Cancel editing
     */
    cancelEdit() {
        if (!this.editingCell) return;
        
        const cell = this.editingCell;
        const rowIndex = parseInt(cell.dataset.rowIndex);
        const columnKey = cell.dataset.column;
        const row = this.filteredData[rowIndex];
        const column = this.options.columns.find(col => col.key === columnKey);
        
        const value = this.getCellValue(row, columnKey);
        cell.textContent = this.formatCellValue(value, column);
        
        this.editingCell = null;
    }

    /**
     * Sort by column
     */
    sort(columnKey) {
        if (this.sortColumn === columnKey) {
            this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
        } else {
            this.sortColumn = columnKey;
            this.sortDirection = 'asc';
        }
        
        this.filteredData.sort((a, b) => {
            const aVal = a[columnKey];
            const bVal = b[columnKey];
            
            let comparison = 0;
            if (aVal < bVal) comparison = -1;
            if (aVal > bVal) comparison = 1;
            
            return this.sortDirection === 'asc' ? comparison : -comparison;
        });
        
        this.render();
    }

    /**
     * Show filter dialog
     */
    showFilter(columnKey) {
        // Simple filter implementation
        const filterValue = prompt(`Filter ${columnKey}:`);
        if (filterValue === null) return;
        
        if (filterValue.trim() === '') {
            this.filteredData = [...this.data];
        } else {
            this.filteredData = this.data.filter(row => {
                const value = String(this.getCellValue(row, columnKey)).toLowerCase();
                return value.includes(filterValue.toLowerCase());
            });
        }
        
        this.render();
    }

    /**
     * Start column resize
     */
    startResize(columnKey, e) {
        const th = e.target.closest('th');
        const startX = e.clientX;
        const startWidth = th.offsetWidth;
        
        const onMouseMove = (e) => {
            const diff = e.clientX - startX;
            const newWidth = startWidth + diff;
            th.style.width = newWidth + 'px';
            this.columnWidths[columnKey] = newWidth + 'px';
        };
        
        const onMouseUp = () => {
            document.removeEventListener('mousemove', onMouseMove);
            document.removeEventListener('mouseup', onMouseUp);
        };
        
        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseup', onMouseUp);
    }

    /**
     * Update data
     */
    updateData(newData) {
        this.data = [...newData];
        this.filteredData = [...this.data];
        this.render();
    }

    /**
     * Add row
     */
    addRow(rowData = {}) {
        this.data.push(rowData);
        this.filteredData = [...this.data];
        this.render();
    }

    /**
     * Delete row
     */
    deleteRow(rowIndex) {
        if (rowIndex >= 0 && rowIndex < this.data.length) {
            this.data.splice(rowIndex, 1);
            this.filteredData = [...this.data];
            this.render();
        }
    }

    /**
     * Get data
     */
    getData() {
        return this.data;
    }
}

