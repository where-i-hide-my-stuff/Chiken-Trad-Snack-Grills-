# Task 05: still opening, backend changes, packages (needs owner OK)

## Opening screen
A still screen, no video or 3D: name, one real food photo (none yet: text only), headline 1 from `04-design.md`, "اطلب هلّق", pickup and hours, three menu prices.
Mockup: https://claude.ai/artifact/MHaVC53mUpxGoGvFFvWyu2 (private until the owner of that link shares it).

## Backend changes
| Change | What | Task |
|---|---|---|
| Menu | Item gets `category`, `description` (optional), `hidden` | 06 |
| No price yet | `priceCents` may be empty: shown, server refuses to order it | 06 |
| Sizes | Each size is its own item | 06 |
| Delivery or pickup | Order gets `fulfilment`; pickup needs a branch and no address | 08 |
| Delivery fee | Admin-managed areas with a fee; the order keeps a copy of area and fee | 08 |
| Whish | New payment method, paid on delivery or pickup like cash | 08 |
| Dollars | Admin sets the rate; order keeps the rate and whether the customer pays LBP or USD | 08 |
| Hours | Server refuses orders outside 08:00 to 24:00, Asia/Beirut | 08 |

The server calculates fee, total and dollar amount. Admin only: areas, rate, menu. Hidden items cannot be ordered.
Migrations: `a02_menu`, `a03_delivery`. Existing orders become delivery orders.
The duplicate-order check must compare the new fields too.

## Packages
None new. Font files and their license are added to the project at task 15.

## Task 07 (order steps): proposal
Skip it. The current statuses are enough. Task 08 would then need only 06.

## Questions for the owner
1. Skip task 07? Recommended: yes.
2. Keep sign-in to order, as the template does? Recommended: yes for version 1. It needs a working email service.
3. Round dollar totals to 2 decimals? Recommended: yes.
4. Refuse orders when closed? Recommended: yes.

## Missing
Delivery places and fees, dollar rate, missing prices, whether معركة also delivers.
