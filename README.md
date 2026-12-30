# Nuvori

A fictional budget-shopping design prototype with a home page, product details, cart, and checkout. All visible store copy is in English.

## Run locally

Requires Node.js. No package installation or build step is needed.

```sh
node server.cjs
```

Open http://127.0.0.1:4173/. To use a different port, set the NUVORI_PORT environment variable.

## Static hosting

Upload this folder's contents to a static host. For GitHub Pages, use the repository root as the publishing folder. The site uses hash routes and needs no server-side routing. server.cjs is only a local preview helper.

## Features

- 32 products with generated images, shared across all screens.
- Random product and recommendation order on each page load.
- USD prices; $15 minimum before coupons; free shipping on every eligible order.
- HELLO10: 10% off orders $30+, capped at $3.
- Cart and preferences are stored locally in the browser.

## Prototype notice

No real orders, payments, or deliveries occur. Product imagery, reviews, stock, sales, and activity counts are fictional. Activity counts are simulated and are not live analytics. Countdown timers are presentation elements and do not expire prices or coupons. These marketing patterns are included for a design study. Form entries are not sent to an external service.

Research notes, screenshots, source-image alternatives, and authoring/test scripts are intentionally excluded from this distribution.

## Web upload edition

Product PNG images were converted to JPEG at quality 88 with original pixel dimensions retained. All image paths were updated. Total folder size is approximately 8.7 MB. Upload the contents of this folder, including the assets folder, directly to the repository root.
