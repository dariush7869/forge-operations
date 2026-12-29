# Forge Operations

[![Site quality checks](https://github.com/dariush7869/forge-operations/actions/workflows/site-quality.yml/badge.svg)](https://github.com/dariush7869/forge-operations/actions/workflows/site-quality.yml)

[Open the live demo](https://dariush7869.github.io/forge-operations/)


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


## Quality checks

[View automated test runs](https://github.com/dariush7869/forge-operations/actions/workflows/site-quality.yml). Each push and pull request runs JavaScript syntax validation, local link and accessibility-reference checks, order filtering, data validation, HTML escaping, and CSV formula-guard regression checks. Tests exercise application logic with DOM stubs; they are not full end-to-end browser tests or a comprehensive accessibility/security audit.

## Scope


This is a front-end portfolio project, not production management software. Inventory and the historical revenue series are fixed illustrative data; order totals and the customer directory update when demo orders are added or edited. Browser storage is device-local and can be reset by clearing this site's local storage.
