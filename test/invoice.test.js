'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

function order(id, coupon, items) {
  return { id, coupon, items };
}

function assertCurrentCalculations(fixture, expectedInvoice, expectedCheckout) {
  const invoiceFigures = invoice.computeInvoiceFigures(fixture);
  const checkoutFigures = pricing.computeTotals(fixture.items, fixture.coupon);

  assert.deepEqual(invoiceFigures, expectedInvoice);
  assert.deepEqual(
    {
      subtotal: checkoutFigures.subtotal,
      discount: checkoutFigures.discount,
      tax: checkoutFigures.tax,
      cgst: checkoutFigures.cgst,
      sgst: checkoutFigures.sgst,
      total: checkoutFigures.total
    },
    expectedCheckout
  );
}

test('CURRENT BEHAVIOUR: order #1001 invoice uses supplied 5% and 12% rates with no coupon', function () {
  const fixture = order(1001, '', [
    { id: 2, name: 'Dal', sku: 'GRN-002', hsn: '0713', price: 165, qty: 2, gstRate: 5 },
    { id: 6, name: 'Ghee', sku: 'DRY-001', hsn: '0405', price: 140, qty: 2, gstRate: 12 }
  ]);

  assertCurrentCalculations(fixture,
    {
      subtotal: 610,
      discount: 0,
      tax: 50.1,
      cgst: 25.05,
      sgst: 25.05,
      total: 660.1,
      rows: [
        { name: 'Dal', sku: 'GRN-002', hsn: '0713', qty: 2, price: 165, gstPercent: 5, line: 330, lineTax: 16.5 },
        { name: 'Ghee', sku: 'DRY-001', hsn: '0405', qty: 2, price: 140, gstPercent: 12, line: 280, lineTax: 33.6 }
      ]
    },
    { subtotal: 610, discount: 0, tax: 50.1, cgst: 25.05, sgst: 25.05, total: 660.1 }
  );
});

test('order #1002 invoice matches checkout for SAVE10', function () {
  const fixture = order(1002, 'SAVE10', [
    { id: 1, name: 'Rice', sku: 'GRN-001', hsn: '1006', price: 640, qty: 1, gstRate: 5 },
    { id: 4, name: 'Sunflower Oil', sku: 'OIL-001', hsn: '1512', price: 190, qty: 2, gstRate: 5 }
  ]);

  assertCurrentCalculations(fixture,
    {
      subtotal: 1020,
      discount: 102,
      tax: 45.9,
      cgst: 22.95,
      sgst: 22.95,
      total: 963.9,
      rows: [
        { name: 'Rice', sku: 'GRN-001', hsn: '1006', qty: 1, price: 640, gstPercent: 5, line: 640, lineTax: 28.8 },
        { name: 'Sunflower Oil', sku: 'OIL-001', hsn: '1512', qty: 2, price: 190, gstPercent: 5, line: 380, lineTax: 17.1 }
      ]
    },
    { subtotal: 1020, discount: 102, tax: 45.9, cgst: 22.95, sgst: 22.95, total: 963.9 }
  );
});

test('order #1004 invoice matches checkout with the SAVE10 ₹150 cap', function () {
  const fixture = order(1004, 'SAVE10', [
    { id: 5, name: 'Groundnut Oil', sku: 'OIL-002', hsn: '1508', price: 1120, qty: 2, gstRate: 5 }
  ]);

  assertCurrentCalculations(fixture,
    {
      subtotal: 2240,
      discount: 150,
      tax: 104.5,
      cgst: 52.25,
      sgst: 52.25,
      total: 2194.5,
      rows: [
        { name: 'Groundnut Oil', sku: 'OIL-002', hsn: '1508', qty: 2, price: 1120, gstPercent: 5, line: 2240, lineTax: 104.5 }
      ]
    },
    { subtotal: 2240, discount: 150, tax: 104.5, cgst: 52.25, sgst: 52.25, total: 2194.5 }
  );
});

test('CURRENT BEHAVIOUR: order #1008 invoice and checkout agree for undiscounted 18% items', function () {
  const fixture = order(1008, '', [
    { id: 8, name: 'Tea', sku: 'BEV-001', hsn: '0902', price: 140, qty: 1, gstRate: 18 },
    { id: 12, name: 'Kokum Sherbet', sku: 'BEV-003', hsn: '2106', price: 180, qty: 2, gstRate: 18 }
  ]);

  assertCurrentCalculations(fixture,
    {
      subtotal: 500,
      discount: 0,
      tax: 90,
      cgst: 45,
      sgst: 45,
      total: 590,
      rows: [
        { name: 'Tea', sku: 'BEV-001', hsn: '0902', qty: 1, price: 140, gstPercent: 18, line: 140, lineTax: 25.2 },
        { name: 'Kokum Sherbet', sku: 'BEV-003', hsn: '2106', qty: 2, price: 180, gstPercent: 18, line: 360, lineTax: 64.8 }
      ]
    },
    { subtotal: 500, discount: 0, tax: 90, cgst: 45, sgst: 45, total: 590 }
  );
});

test('invoice uses per-line HSN slabs and applies coupon before GST', function () {
  const fixture = order(1100, 'SAVE10', [
    { id: 1, name: 'Rice', sku: 'GRN-001', hsn: '1006', price: 640, qty: 1, gstRate: 5 },
    { id: 6, name: 'Ghee', sku: 'DRY-001', hsn: '0405', price: 450, qty: 2, gstRate: 12 }
  ]);

  const figures = invoice.computeInvoiceFigures(fixture);
  const checkout = pricing.computeTotals(fixture.items, fixture.coupon);
  assert.deepEqual(figures, {
    subtotal: 1540,
    discount: 150,
    tax: 126.36,
    cgst: 63.18,
    sgst: 63.18,
    total: 1516.36,
    rows: [
      { name: 'Rice', sku: 'GRN-001', hsn: '1006', qty: 1, price: 640, gstPercent: 5, line: 640, lineTax: 28.88 },
      { name: 'Ghee', sku: 'DRY-001', hsn: '0405', qty: 2, price: 450, gstPercent: 12, line: 900, lineTax: 97.48 }
    ]
  });
  assert.deepEqual(
    { subtotal: figures.subtotal, discount: figures.discount, tax: figures.tax, cgst: figures.cgst, sgst: figures.sgst, total: figures.total },
    { subtotal: checkout.subtotal, discount: checkout.discount, tax: checkout.tax, cgst: checkout.cgst, sgst: checkout.sgst, total: checkout.total }
  );
  assert.deepEqual(
    figures.rows.map(function (row) { return { gstPercent: row.gstPercent, lineTax: row.lineTax }; }),
    checkout.lines.map(function (line) { return { gstPercent: line.gstPercent, lineTax: line.tax }; })
  );
});
