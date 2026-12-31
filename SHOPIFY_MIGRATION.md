# ReeshKeys — Shopify Migration Guide

This folder contains the local interactive preview for **ReeshKeys** (suggested domains: `reeshkeys.shop` or `reeshe.shop`).

## Files in This Preview
- `index.html` — Storefront layout (announcement bar, search, categories, hero spotlight, trust strip, catalog, modals, cart drawer).
- `styles.css` — Dark gaming theme design tokens and responsive styles.
- `app.js` — Product catalog data, search/filter/sort logic, product quick-view modal, and localStorage cart drawer.
- `shopify-products-sample.csv` — Ready-to-import Shopify CSV matching the preview products (`Variant Requires Shipping = FALSE` for digital delivery).

## Step-by-Step: Move This Preview to Shopify
1. **Create a Shopify Dev Store (Free)**
   - Sign up on Shopify Partners (`partners.shopify.com`) and create a development store with INR currency and India as the store country.
2. **Import Products**
   - Go to **Shopify Admin → Products → Import** and upload `shopify-products-sample.csv`.
   - Note: Valorant accounts are set to `draft` by default so you can verify payment gateway compliance before publishing them.
3. **Convert UI to Shopify Theme (Liquid)**
   - Upload `styles.css` into `assets/reeshkeys.css`.
   - Move the header, hero, catalog grid, and footer into `sections/`.
   - Replace the static `PRODUCTS` array in `app.js` with Liquid loops (`{% for product in collection.products %}`) or Shopify Ajax Cart API (`/cart/add.js`).
4. **Connect Payments (India)**
   - Install **Razorpay** or **Cashfree** in **Settings → Payments** to accept UPI, GPay, PhonePe, Paytm, and cards.
5. **Enable Automated Key Delivery**
   - Install a digital-key delivery app such as **Keysender**, **SendOwl**, or **Sky Pilot**, and upload your unused Xbox/Steam/Epic codes into the app's inventory vault.
6. **Add Legal Pages Before Launch**
   - Create **Refund Policy** (clearly stating digital keys cannot be refunded after reveal), **Terms of Service**, and **Privacy Policy**.
