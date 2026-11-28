# AGENTS.md

## Stack
- Node.js CommonJS application using Express 4 and body-parser 1.
- Browser UI is static HTML, CSS, and JavaScript served from `public/`.
- Application data is stored in `data/db.json` through `lib/store.js`.

## Module map
- `routes/customers.js` — customer listing and Khata settlement endpoints.
- `routes/orders.js` — order listing, lookup, creation, and cancellation endpoints.
- `routes/products.js` — product catalog and active coupon endpoints.
- `routes/reports.js` — dashboard, GST reconciliation, pricing preview, and admin export endpoints.
- `lib/coupons.js` — coupon lookup, normalization, validation, and discount calculation.
- `lib/dates.js` — current date and date-key/fiscal-year helpers.
- `lib/inventory.js` — product lookup, sellable stock, stock checks, reservation, and summaries.
- `lib/invoice.js` — printable invoice HTML and invoice figure calculation.
- `lib/ledger.js` — customer balances, Khata order debits/reversals, and settlements.
- `lib/orders.js` — order add, lookup, cancellation, and filtering.
- `lib/pricing.js` — order subtotal, discount, and GST-inclusive checkout totals.
- `lib/reports.js` — dashboard summary and invoice-to-ledger GST reconciliation.
- `lib/store.js` — synchronous JSON database read/write and audit log append.
- `lib/tax.js` — HSN GST rate resolution and CGST/SGST split.

## Commands
- Start the app: `npm start` (runs `node server.js`).
- Run tests: `node --test`.

## Rules
1. Write characterization tests before changing behaviour.
2. Change only the module(s) the ticket is about.
3. Tests never read or write `data/db.json`; they use in-memory data.
4. Add no dependencies.
5. Make the smallest fix that works.

## Current ticket
Invoice total and GST breakdown do not match what the customer was billed.
Allowed files: `lib/invoice.js` (`lib/tax.js` only if truly needed).
