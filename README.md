# Forge Operations

An original, responsive operations-dashboard concept by **Dariush Manouchehri**.

Forge explores how a compact industrial workspace can present orders, inventory and customer activity without clutter. Every record is fictional; the project does not connect to a real business, server, or external service.

## Features
- Overview with live summary metrics
- Comparative revenue visualization with three time ranges (simulated historical series)
- Inventory category breakdown and stock table
- Searchable, filterable order list with editable order details and local browser persistence
- Customer directory derived from the order records
- CSV export of all orders, or the filtered set when viewing Orders
- Responsive navigation, keyboard-accessible controls, and reduced-motion support

## Run locally

Open `index.html` in a modern browser, or serve this folder:

```sh
python3 -m http.server 8000
```

Open http://localhost:8000. No build process or external dependencies are required.

## Project structure

- `index.html` — semantic interface and dialogs
- `styles.css` — visual system and responsive layout
- `app.js` — rendering, navigation, local storage, filters, editing and export

## Scope

This is a front-end portfolio project, not production management software. Inventory and the historical revenue series are fixed illustrative data; order totals and the customer directory update when demo orders are added or edited. Browser storage is device-local and can be reset by clearing this site's local storage.
