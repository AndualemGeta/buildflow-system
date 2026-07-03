# Implementation Notes

This starter system converts the provided workflow and prototype into a real application structure.

## Role mapping

- Contractor: create requests, track delivery, confirm received materials.
- Supplier: review requests, check inventory, update stock, generate invoices.
- Dispatcher: assign the nearest suitable truck, issue job tickets, update delivery status.
- Truck Driver: view job tickets and update loading/delivery progress.

## Lifecycle statuses

The backend supports these order statuses:

`submitted`, `validated`, `inventory_checked`, `partially_available`, `approved`, `truck_assigned`, `loading`, `dispatched`, `in_transit`, `arrived_site`, `delivered`, `contractor_confirmed`, `invoice_generated`, `closed`, `cancelled`.

## Truck matching logic

The first version uses:

1. Available truck only.
2. Truck capacity must be greater than or equal to the approved/requested order quantity.
3. Distance is calculated with the Haversine formula using truck GPS and site GPS.
4. Recommended trucks are sorted by nearest distance.

Future improvements can include cost per kilometer, driver rating, traffic, truck owner reliability, and material-specific truck suitability.

## Production hardening checklist

- Add real JWT login and password reset.
- Add file upload for weighbridge/proof-of-delivery photos.
- Add Google Maps, Mapbox, or OpenStreetMap routing.
- Add notification channels: SMS, email, WhatsApp, or in-app notifications.
- Add role permissions middleware to protect API endpoints.
- Add audit logs for inventory and status changes.
- Add unit and integration tests.
