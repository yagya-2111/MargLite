# Vyapaar Mitra

A modern, spreadsheet-style accounting & billing web application built with vanilla JavaScript, HTML, CSS, and Node.js/Express.

## Features

- 📊 **Dashboard** - Overview with KPIs, recent activity, and tax summaries
- 📝 **Ledgers** - Sales and Purchase ledgers with spreadsheet-style interface
- 📦 **Inventory Management** - Stock tracking with inline editing
- 🧾 **Invoice/Billing** - Create and manage invoices with automatic calculations
- 👥 **Customers & Suppliers** - Manage customer and supplier information
- 📈 **Reports** - Generate sales, purchase, tax, and inventory reports
- 💾 **Backup & Restore** - Export/import data as JSON or CSV (no database required)

## Tech Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript (ES6+)
- **Backend**: Node.js with Express
- **Storage**: Browser localStorage (no database)
- **Export**: JSON/CSV file support

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn

### Installation

1. Clone or download this repository
2. Install dependencies:

```bash
npm install
```

### Running the Application

#### Development Mode

```bash
npm run dev
```

The application will be available at `http://localhost:3000`

#### Production Mode

```bash
npm start
```

## Project Structure

```
Vyapaar Mitra/
├── client/
│   ├── index.html          # Main HTML file
│   ├── styles/
│   │   ├── main.css        # Main styles
│   │   └── theme.css         # Light/Dark theme styles
│   ├── js/
│   │   ├── app.js          # Main application entry
│   │   ├── router.js       # Simple router
│   │   ├── storage.js      # localStorage wrapper
│   │   ├── grid.js         # Spreadsheet grid component
│   │   ├── utils.js        # Utility functions
│   │   ├── dashboard.js    # Dashboard module
│   │   ├── ledgers.js      # Ledgers module
│   │   ├── inventory.js    # Inventory module
│   │   ├── invoices.js     # Invoice module
│   │   ├── customers.js    # Customers module
│   │   ├── reports.js      # Reports module
│   │   └── importExport.js # Backup/Restore module
│   └── assets/             # Icons, images, etc.
├── server/
│   └── server.js           # Express server
├── package.json
└── README.md
```

## Usage

### Keyboard Shortcuts

- `Ctrl + N` - New Invoice
- `Ctrl + S` - Save current form/grid
- `Ctrl + F` - Focus search bar
- `Ctrl + K` - Open command palette
- `Esc` - Close modals
- Arrow keys - Navigate cells in grids
- `Tab` / `Shift + Tab` - Move horizontally
- `Enter` - Edit cell / Confirm

### Creating an Invoice

1. Navigate to **Invoices** from the top menu
2. Click **+ New Invoice**
3. Fill in customer details
4. Add line items by clicking **+ Add Item**
5. Select items from inventory or enter manually
6. Totals are calculated automatically
7. Click **Save Invoice** to save

### Managing Inventory

1. Navigate to **Inventory**
2. Click **+ Add Item** to add new products
3. Double-click any cell to edit inline
4. Use search and filters to find items
5. Export to CSV for backup

### Backup & Restore

1. Navigate to **Backup**
2. Click **Export as JSON** to download all data
3. To restore, click **Choose File** and select your backup JSON file
4. Review the preview and click **Confirm Import**

## Data Storage

All data is stored in the browser's localStorage. No database is required. Data persists across browser sessions but is specific to the browser and device.

**Important**: Always export your data regularly as backups. Clearing browser data will delete all stored information.

## Features in Detail

### Spreadsheet Grid Component

The application includes a custom-built spreadsheet grid with:
- Keyboard navigation (arrow keys, Tab, Enter)
- Inline cell editing
- Column sorting
- Basic filtering
- Column resizing
- Formula bar display

### Light/Dark Mode

Toggle between light and dark themes using the theme button in the navbar. Your preference is saved in localStorage.

### Responsive Design

The application is designed desktop-first but works on tablets. Mobile support is limited due to the spreadsheet-heavy interface.

## Browser Support

- Chrome/Edge (recommended)
- Firefox
- Safari
- Opera

## Limitations

- No server-side data persistence (localStorage only)
- PDF generation returns HTML (can be printed to PDF)
- Formula support is minimal (basic calculations only)
- No multi-user support
- Data is browser-specific

## Future Enhancements

- Full PDF generation with proper PDF library
- Enhanced formula support
- Multi-user support with backend database
- Cloud sync option
- Mobile app
- Advanced reporting and analytics

## License

MIT License - feel free to use and modify as needed.

## Support

For issues or questions, please check the Help section in the application (click the ? icon in the navbar).

---

**Note**: This is a demo/educational project. For production use, consider adding proper authentication, database persistence, and enhanced security measures.

