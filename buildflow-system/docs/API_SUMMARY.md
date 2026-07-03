# API Summary

Base URL: `http://localhost:4000/api`

## Orders

- `GET /orders` - list orders with items
- `POST /orders` - create contractor order request
- `POST /orders/:id/check-inventory` - approve or partially approve quantities based on stock

## Inventory

- `GET /inventory` - list stock levels by material and yard
- `GET /inventory/materials` - list material catalog
- `PATCH /inventory/:id` - update stock level or pickup location

## Trucks

- `GET /trucks` - list trucks
- `GET /trucks/recommendations/:orderId` - recommend available trucks by capacity and nearest distance
- `PATCH /trucks/:id/location` - update last known truck location

## Dispatch

- `GET /dispatch/tickets` - list job tickets
- `POST /dispatch/assign` - assign truck to order and create ticket
- `POST /dispatch/tickets/:ticketId/status` - update ticket status and order lifecycle

## Invoices

- `GET /invoices` - list invoices
- `POST /invoices/generate/:orderId` - create invoice from confirmed/final quantities

## Reports

- `GET /reports/summary` - dashboard summary for orders, trucks, inventory, and revenue
