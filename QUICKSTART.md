# Quick Start Guide

## Installation & Setup

1. **Install Node.js** (v14 or higher)
   - Download from https://nodejs.org/

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Start the Server**
   ```bash
   npm run dev
   ```

4. **Open in Browser**
   - Navigate to: http://localhost:3000

## First Steps

1. **Explore the Dashboard**
   - View KPIs and recent activity
   - Sample data is pre-loaded

2. **Add a Customer**
   - Go to "Customers" tab
   - Click "+ Add Customer/Supplier"
   - Fill in the form and save

3. **Add Inventory Items**
   - Go to "Inventory" tab
   - Click "+ Add Item"
   - Edit cells by double-clicking

4. **Create Your First Invoice**
   - Go to "Invoices" tab
   - Click "+ New Invoice"
   - Select customer and add items
   - Save the invoice

5. **Export Your Data**
   - Go to "Backup" tab
   - Click "Export as JSON" to download backup

## Keyboard Shortcuts

- `Ctrl + N` - New Invoice
- `Ctrl + S` - Save
- `Ctrl + F` - Search
- `Ctrl + K` - Command Palette
- `Esc` - Close modals
- Arrow keys - Navigate cells
- `Enter` - Edit cell

## Tips

- All data is stored in browser localStorage
- Export regularly for backups
- Use dark mode toggle in navbar
- Double-click cells to edit in grids
- Use search and filters to find data quickly

## Troubleshooting

**Server won't start:**
- Check if port 3000 is available
- Make sure Node.js is installed
- Run `npm install` again

**Data not saving:**
- Check browser console for errors
- Ensure localStorage is enabled
- Try clearing browser cache

**Styles not loading:**
- Check browser console for 404 errors
- Verify server is running
- Hard refresh (Ctrl+F5)

