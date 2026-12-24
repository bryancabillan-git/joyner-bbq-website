# Joyner B's BBQ Website

Website for Joyner B's BBQ in Austin, Texas: menu, online ordering with Square-hosted payment,
and catering contact.

Everything in this repository is deployed with the site, and this README is publicly readable
at `/README.md`. Never put access tokens, passwords or other secrets in the repository.

## 📍 Current Status (December 24, 2026)

| | Production | Dev |
|---|---|---|
| URL | https://joynerbsbbq.com | https://blue-moss-066623d10.6.azurestaticapps.net |
| Branch | `main` | `dev` |
| Azure Static Web App | `ashy-dune-0e5375210` | `blue-moss-066623d10` |
| Workflow file | `azure-static-web-apps-ashy-dune-0e5375210.yml` | `azure-static-web-apps-blue-moss-066623d10.yml` |
| Workflow `api_location` | `"api"` | `"api"` |
| Checkout | Square-hosted payment (live Square), optional tip, EmailJS emails | Same, using the Square Sandbox |

- **Production** went live with Square payments on December 18, 2026 (commit `1ac3640`, the
  merge of `dev` into `main`).
- **Dev** and production run the same code. The optional tip at checkout went live on both on December 24, 2026.
- A real card payment can only be tested on production (see
  [Testing in the Square Sandbox](#testing-in-the-square-sandbox)).

## 🍖 Features

- **Hero** - Full-screen hero with parallax background, social icons and an "Order Online"
  button
- **Navigation** - "MENU" button opens a full-screen list of links (Home, About, Catering,
  Contact)
- **Our Story** - About section, directly below the hero
- **Order Online** - See-through overlay with photos, descriptions, prices, quantity controls
  and a reheating notice. Opens from the hero's "Order Online" button or a visit to `/#order`.
  The older `/#menu` address opens it too. The cart button and cart panel stay usable on top.
  (This replaced the separate Our Menu screen.)
- **Cart** - Slide-out cart saved in the browser (localStorage). Saved carts are re-priced
  from the current menu when the page loads
- **Checkout** - Centered overlay with an itemized summary, total, contact form (name, email,
  phone that auto-formats as `512-555-0100`, optional notes) and the contact email for
  questions or changes
- **Tip** - Optional "Add a Tip" dollar field in the Order Summary. The summary shows
  Subtotal, Tip and Total as the customer types. The tip can't be more than the order subtotal,
  and it's added to the Square order as its own "Tip" line
- **Square payment** - "Continue to Payment" creates an itemized Square order, then shows
  "Pay Securely with Square" and, on larger screens, a QR code for paying on a phone. Card
  details are entered only on Square's page
- **Catering** - Photo slideshow and a "Book Catering" overlay that asks customers to email
  their event details to `joynerbsbbq@gmail.com`
- **Contact and footer** - Location, phone, email, and social links (Facebook links go to the
  business page)
- **Dev site badge** - A small "Dev Site" tag and a "DEV ·" tab title appear only on the dev
  site and local previews, never on joynerbsbbq.com
- **Security** - Content Security Policy and related headers, HTML escaping, server-side
  pricing for payments, no card data on the site

### Menu and Prices

| Item | Price | Order ID |
|---|---|---|
| Brisket | $175 each | `brisket` |
| Ribs | $30 per rack | `ribs` |
| Dino Ribs | $95 per rack | `dino-ribs` |
| Turkey | $65 per breast | `turkey` |
| Wings | 20 for $30, 50 for $75, 100 for $145 | `wings-20`, `wings-50`, `wings-100` |

**Keep prices in sync.** When a price changes, update both:
1. `index.html`: the item's `data-price` (and the wings size options)
2. `api/src/lib/checkout.js`: the `CATALOG` entry, in cents

Square always charges the `CATALOG` price, whatever the page shows.

## 🚀 Tech Stack

- HTML5, CSS3 and vanilla JavaScript (no build step for the site)
- Azure Static Web Apps (Free plan) with managed Azure Functions (Node 22) for the payment API
- Square Checkout API (`CreatePaymentLink`, API version `2026-11-18`)
- EmailJS for order emails
- `qrcode` npm package for the payment QR code
- Cloudflare for DNS, proxy/DDoS protection and the www redirect
- Google Fonts (Bebas Neue, Inter)

## 💳 Square Payments

### How checkout works

1. The customer adds items to the cart, selects **Checkout**, enters their contact details,
   optionally adds a tip, and selects **Continue to Payment**.
2. The browser sends only item IDs, quantities and the tip (in cents) to
   `POST /api/createSquarePaymentLink`. Any price the browser sends is ignored.
3. The function (`api/src/functions/createSquarePaymentLink.js`, logic in
   `api/src/lib/checkout.js`) validates the cart, contact details and tip, prices each item from
   `CATALOG`, and asks Square to create an itemized order with a one-time payment link. A tip is
   added as an order-wide, non-taxable service charge named "Tip", with a fixed amount (the
   format Square recommends for a set tip amount). The tip can't be more than the subtotal.
4. The checkout overlay shows the order number, Square's itemized total (with Subtotal and Tip
   lines when there's a tip), a **Pay Securely with Square** button and (on larger screens) a
   QR code of the same link. EmailJS sends both order emails at this step.
5. The customer pays on Square's page by card or digital wallet. Square's own tip prompt and
   bank transfers are turned off, so customers aren't asked to tip twice. Square emails the
   customer a receipt.
6. Square sends the customer to `SQUARE_REDIRECT_URL`. The site clears the cart and shows a
   thank-you message with the order number.

The thank-you page is **not proof of payment**, because anyone can open that address. Confirm
each order is paid in the Square Dashboard before preparing it. The order's payment note holds
the website order number, customer name, phone, email, tip and notes.

Because the tip is a service charge, Square reports it under **service charges**, not as a
card tip. Square's built-in tip prompt (`allow_tipping`) would record a real tip instead, but it
asks for the tip on Square's page rather than on the website.

### Environment variables

Set these on each Static Web App under **Settings → Environment variables**, with the
**Production** environment selected (that's each app's main environment). Never commit them.

| Name | Value |
|---|---|
| `SQUARE_ENVIRONMENT` | Exactly `sandbox` or `production` (lowercase, no quotes) |
| `SQUARE_ACCESS_TOKEN` | Square access token for that environment |
| `SQUARE_LOCATION_ID` | Square location ID for the same environment |
| `SQUARE_REDIRECT_URL` | Page Square returns to after payment, e.g. `https://joynerbsbbq.com/?payment=success` |

Where to find the Square values: [Square Developer Console](https://developer.squareup.com/apps)
→ the app → toggle **Sandbox** or **Production** at the top → **Credentials** (access token) and
**Locations** (location ID).

Setup lessons from the dev site:
- `SQUARE_ENVIRONMENT` is the literal word `sandbox` or `production`, not the Square app name.
- The token and location ID must come from the same side of the toggle. A Sandbox token with a
  Production location ID fails with `Invalid location id`.
- Copy the **Access token**, not the Application ID (`sandbox-sq0idb-...`) or Application secret.
- Select **Apply** in the edit panel and again at the bottom of the page, or nothing is saved.
- Azure restarts the API after a settings change. If every `/api` address keeps returning
  "The service is unavailable" for several minutes, delete the setting you changed and add it
  again.

### Testing in the Square Sandbox

- Square's hosted checkout page is **preview-only** in the Sandbox: the card fields and Pay
  button are greyed out, and test card numbers can't be entered.
- To simulate a payment, open the payment link and use Square's **Checkout API Sandbox Testing
  Panel**: **Next**, then **Test Payment**. The payment and order then appear in the Sandbox test
  account's Square Dashboard (Developer Console → **Sandbox test accounts**).
- A simulated payment doesn't send the customer back to the site. To see the thank-you screen,
  open `/?payment=success&order=TEST` on the dev site.
- In the Sandbox only, a failed payment request returns Square's error code, field and
  description (access token removed) under `debug`. Production returns only the customer message.
- The full card flow can only be tested on production: place one real order with your own card,
  then refund it in the Square Dashboard. Normal processing fees apply.

### Going live on production

Done on December 18, 2026. Kept here as a record, and for setting up a new production app:

1. In `.github/workflows/azure-static-web-apps-ashy-dune-0e5375210.yml`, set
   `api_location: "api"` (done in commit `1ac3640`).
2. On the `ashy-dune-0e5375210` app, add the four Square settings with Production values and
   `SQUARE_REDIRECT_URL` = `https://joynerbsbbq.com/?payment=success`.
3. Make sure the two EmailJS templates use the order format below.
4. Merge `dev` into `main`.
5. Place one real order, confirm the redirect, order and payment in Square, then refund it.

To publish later dev changes, merge `dev` into `main` again. No setup steps are needed.

## 📧 EmailJS Configuration

EmailJS sends both order emails when the customer reaches the "Pay with Square" step, before
they pay, so an email alone doesn't mean the order is paid. If EmailJS is slow or fails,
payment still goes ahead.

- Service ID: `service_yzidqnn`
- Business order notification: `template_olimzs6`
- Customer order confirmation: `template_1fnpa9n`
- Public Key: `QlZOW_xttHXoeXgIZ`

These templates used to send catering requests. The catering form was removed and both
templates now carry orders.

Both templates receive these variables:
`order_number`, `customer_name`, `customer_email`, `customer_phone`, `customer_notes`,
`reply_to`, `order_items`, `order_subtotal`, `order_tip`, `order_total`, `payment_method`,
`submitted_at`, `contact_email`.

When there's a tip, `order_items` ends with a `Tip: $X.XX` line and `order_total` includes it,
so the templates below show the tip without changes. `order_subtotal` and `order_tip` are there
if you want separate lines.

Configure `template_olimzs6` as the business notification:
- To Email: `joynerbsbbq@gmail.com`
- Reply To: `{{customer_email}}`
- Subject: `New Joyner B's BBQ order {{order_number}} — {{order_total}}`

Suggested body:

```text
New online order

Order: {{order_number}}
Submitted: {{submitted_at}}

CUSTOMER
Name: {{customer_name}}
Email: {{customer_email}}
Phone: {{customer_phone}}
Notes: {{customer_notes}}

ITEMIZED ORDER
{{order_items}}

TOTAL: {{order_total}}
Payment: {{payment_method}}

Confirm payment in the Square Dashboard before preparing this order.
```

Configure `template_1fnpa9n` as the customer confirmation:
- To Email: `{{customer_email}}`
- Reply To: `joynerbsbbq@gmail.com`
- Subject: `We received your Joyner B's BBQ order {{order_number}}`

Suggested body:

```text
Hi {{customer_name}},

We received your order. Square will email your payment receipt once your payment is complete,
and Joyner B's BBQ will contact you to confirm pickup or delivery timing.

Order: {{order_number}}
Submitted: {{submitted_at}}

{{order_items}}

TOTAL: {{order_total}}

Questions or changes: {{contact_email}}
```

## 🌐 Domain and DNS

- Cloudflare manages DNS for `joynerbsbbq.com`. The root domain is proxied (orange cloud) to the
  production Static Web App with SSL mode **Full**.
- `www.joynerbsbbq.com` isn't a custom domain in Azure. A Cloudflare redirect rule sends it to the
  root domain:
  - Request URL (wildcard): `http*://www.joynerbsbbq.com/*`
  - Target URL: `https://joynerbsbbq.com/${2}`, status `301`, preserve query string
- Square suggested `www` CNAME and `@` A records when setting up Square. Those records would
  move the whole website to Square Online, so they were **not** added. Payments use Square's
  hosted checkout instead, with no DNS changes.

## 🛠️ Development Workflow

- Make changes on `dev`. Every push to `dev` deploys the dev site. Merging into `main` deploys
  production. Avoid opening pull requests into `main`: the production workflow would create a
  preview copy inside the production app.
- This machine's git login has GitHub's "workflow" permission (added December 18, 2026), so
  changes to `.github/workflows/*` can be pushed normally. Without it, GitHub rejects the push
  and workflow files have to be edited on the GitHub website.
- Preview the site locally with any static file server. Local previews show the dev badge.
- Running the payment API locally needs `npm install` in `api/`, Azure Functions Core Tools and
  the Static Web Apps CLI (`swa start . --api-location api`), with Sandbox settings in
  `api/local.settings.json`. That file is git-ignored; never commit it.

## 📁 Project Structure

```
JoynerBBBQ/
├── index.html                  # Page markup, including the order, checkout and catering overlays
├── style.css                   # All styles
├── main.js                     # Overlays, cart, checkout, EmailJS, dev badge, slideshow
├── staticwebapp.config.json    # API runtime (Node 22)
├── api/                        # Managed Azure Functions API
│   ├── host.json
│   ├── package.json            # @azure/functions, qrcode
│   ├── src/functions/createSquarePaymentLink.js   # POST /api/createSquarePaymentLink
│   └── src/lib/checkout.js     # Validation, CATALOG prices, Square request, QR code
├── .github/workflows/
│   ├── azure-static-web-apps-ashy-dune-0e5375210.yml   # Production (main)
│   └── azure-static-web-apps-blue-moss-066623d10.yml   # Dev (dev)
├── Images/
│   ├── Catering/               # Catering slideshow (Catering1-9.png)
│   ├── Brisket.png             # Our Story photo
│   ├── Brisket2.png, Ribs.png, Turkey3.png, ChickenWings.png
│   ├── dinoribs.jpeg           # Dino Ribs, used by the removed Our Menu screen
│   ├── dinoribmenu.jpeg        # Dino Ribs, Order Online
│   └── ...                     # Other photos not currently used on the page
└── JoynerBBQTimeline/
    └── PROJECT_TIMELINE.md     # Detailed log of the original build and first deployment
```

## 📜 Change History

**May 30-31, 2026** - Original site built and deployed to Azure with Cloudflare. See
`JoynerBBQTimeline/PROJECT_TIMELINE.md` for details.

**July 12, 2026**
- Added the reheating notice to Order Online, with an email contact instead of a phone number
- Replaced the logo with a 🍗 emoji and added a matching favicon

**November 26, 2026**
- Moved Our Story above Our Menu
- Turned Our Menu and Order Online into see-through overlays (the old page sections were
  removed); order cards centered in one row on desktop
- Made the reheating notice white, smaller and bold
- Added the www-to-root redirect in Cloudflare, so `www.joynerbsbbq.com` stops returning an
  Azure 404

**November 28, 2026**
- Linked both Facebook icons to the business page
- Added Dino Ribs to Our Menu and Order Online

**November 30, 2026**
- Changed Dino Ribs pricing to $95 per rack
- Added the checkout overlay: itemized summary, contact form and EmailJS order emails
- Replaced the catering form with an email contact overlay and moved its two EmailJS templates
  over to orders

**December 3, 2026** - Checkout phone numbers auto-format as `512-555-0100`

**December 10, 2026**
- Created the dev environment (`dev` branch, `blue-moss-066623d10` Static Web App)
- Added the dev site badge

**December 16, 2026** (dev, then production on December 18)
- Added Square-hosted checkout: managed Azure Function, server-side prices, Pay with Square
  button, QR code and thank-you return page
- Removed the sample QR placeholder image
- Added Sandbox-only error details for diagnosing setup problems
- Configured Square Sandbox settings on the dev app and confirmed a 3-brisket test order
  ($480.00, itemized) reaches Square
- Trimmed the MENU list to Home, About, Catering and Contact
- Renamed the hero button to "Order Online"; it opens the order screen
- Removed the Our Menu screen; `/#menu` now opens Order Online
- Changed the contact phone number to (432) 270-1755
- Raised Brisket from $160 to $175

**December 18, 2026** - Went live on production
- Set `api_location: "api"` in the production workflow (git login given GitHub's "workflow"
  permission, so workflow files can now be pushed from this machine)
- Added Production Square settings to the production app and updated both EmailJS templates
- Merged `dev` into `main`; confirmed a live 1-brisket checkout ($175.00) on `square.link`

**December 24, 2026** (dev, then production the same day)
- Added an optional tip at checkout: the summary shows Subtotal, Tip and Total as you type,
  and the tip goes to Square as a non-taxable "Tip" service charge (capped at the subtotal)
- Order emails list the tip under the items and get new `order_subtotal` and `order_tip` fields

## 📌 Open Items

- Place one real order on production with your own card, confirm it in Square, then refund it
- Place one real order with a tip on production, check the "Tip" line in Square, then refund it
- The footer Instagram link and both TikTok links still point to `#`
- Optional: a Square webhook so the site can confirm payments automatically

## 📝 License

© 2023 Joyner B's BBQ. All rights reserved.

## 📞 Contact

- **Location:** Austin, Texas
- **Phone:** (432) 270-1755
- **Email:** joynerbsbbq@gmail.com
- **Instagram:** [@joynerbsbbq](https://www.instagram.com/joynerbsbbq/)
- **Facebook:** [Joyner B's BBQ](https://www.facebook.com/people/Joyner-B-s-BBQ/61584717062169/)
