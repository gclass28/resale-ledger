# Resale Ledger

[日本語 README](README.md)

Resale Ledger is a lightweight, free-to-use inventory and profit calculator for independent resellers, small retail businesses, and vintage sellers. It is a client-side web application with a Japanese interface, requiring no account, backend, or installed dependencies.

## Motivation and project status

Small merchants often need to track many unique items while accounting for acquisition costs, marketplace fees and shipping. This project aims to make per-item profitability and outstanding inventory cost easier to understand.

This is an early-stage project. There are no verified user counts, adoption metrics, or measured business outcomes.

## Features

- Create, edit and delete product records, including optional SKU, category and notes
- Track purchased and sold quantities, with a one-click sale action
- Live per-unit profit and margin calculations
- Dashboard for inventory quantity and cost, revenue, estimated realized profit and potential profit
- Search, filter and sort inventory
- UTF-8 CSV import and export
- Browser-local storage, without a backend
- Responsive layout and clearly labeled optional fictional sample records

## Running locally

Download or clone the repository and open `index.html` in a modern browser. If local file storage is restricted, serve the directory with Python 3:

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

Visit http://localhost:8000. No package installation is needed. The app UI is currently Japanese.

Click 商品を追加 (Add item), enter the product details, and save. Click ＋販売 (Record sale) to increment the sold quantity. Use 編集 (Edit) to correct the item. CSV出力 exports a backup; CSV取込 imports a backup and replaces the current inventory after confirmation.

## Calculations

All amounts are integer Japanese yen (JPY). The fee rate accepts up to two decimal places.

| Metric | Formula |
|---|---|
| Unit cost | Purchase price + acquisition expense per unit |
| Selling fee | Sale price × fee rate, rounded to nearest yen |
| Unit profit | Sale price − unit cost − selling fee − shipping − other expense |
| Margin | Unit profit / sale price × 100; undefined for zero sale price |
| Remaining stock | Purchased quantity − sold quantity |
| Inventory value | Unit cost × remaining stock |
| Revenue | Sale price × sold quantity |
| Estimated realized profit | Unit profit × sold quantity |
| Potential profit | Unit profit × remaining stock |

Example: purchase price ¥10,000, acquisition expense ¥500, sale price ¥25,000, fee rate 10%, shipping ¥450 and other expense ¥50 gives ¥11,500 profit and 46% margin per unit.

Dashboard totals cover all records regardless of active filters. Each record represents a batch with identical purchase and sale terms. Use separate records for different terms. Editing a record recalculates past estimated profit. There is no immutable sales history, returns workflow, tax calculation, multi-currency support, or cross-device synchronization. This is not accounting or tax filing software.

## Storage and CSV

Data is stored in browser localStorage for the current origin and device. It is not encrypted. Clearing browser data or changing origins can remove or separate it. Export backups regularly. The app does not send inventory data to a backend.

Imports replace existing records after confirmation and support up to 5,000 records / 20 MB in the app's exported format. The header is:

```csv
id,name,sku,category,quantity,sold,cost,acquisition,price,feeRate,shipping,other,notes
```

IDs must be unique and non-empty; SKUs are optional. Only import trusted CSV files. Spreadsheet programs may interpret text fields as formulas, so treat untrusted files as plain text rather than opening them directly in spreadsheet software.

## Development

Node.js 20+ is sufficient for dependency-free tests:

```bash
node --test tests/*.test.cjs
node --check app.js
```

The calculation, validation, and CSV logic is in `core.js`; `app.js` handles the UI, local persistence, and inventory actions. The GitHub Actions workflow runs the tests on pushes and pull requests.

Bug reports and contributions are welcome through GitHub Issues and pull requests once the repository is published. Do not include private business records in issues. Potential future work includes an English UI, sales history, returns, and multi-currency support; these are not implemented or promised.

## License

MIT. See [LICENSE](LICENSE). Set the copyright holder before publishing.
