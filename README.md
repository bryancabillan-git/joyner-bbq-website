# Joyner B's BBQ Website

Modern, responsive BBQ restaurant website with online ordering and direct catering contact.

## 🍖 Features

- **Hero Section** - Full-screen hero with parallax effect
- **Menu Showcase** - Visual menu cards with background images
- **Online Ordering** - Shopping cart with localStorage persistence and Square-hosted payment
- **Catering Contact** - Direct email contact overlay for catering inquiries
- **Email Notifications** - Order notification and customer confirmation emails
- **Security** - Modern 2026 security standards (CSP, XSS prevention)
- **Responsive Design** - Mobile-friendly layout

## 🚀 Tech Stack

- HTML5
- CSS3 (Custom properties, Flexbox, Grid)
- Vanilla JavaScript (ES6+)
- EmailJS for order emails
- Azure Functions (managed by Static Web Apps) + Square Checkout API for payments
- Google Fonts (Bebas Neue, Inter)

## 💳 Square Payments

Checkout sends the cart's item IDs and quantities to `POST /api/createSquarePaymentLink`
(`api/src/functions/createSquarePaymentLink.js`). The function looks up prices in its own
catalog (`api/src/lib/checkout.js`), creates an itemized Square order, and returns a one-time
Square-hosted payment link plus a QR code. Customers enter card details on Square's page,
so card data never touches this site.

**Keep prices in sync:** when a price changes, update both the `data-price` (and wings size
options) in `index.html` and `CATALOG` in `api/src/lib/checkout.js`. Square always charges the
`CATALOG` price.

The function reads these Static Web App environment variables (Azure portal → the app →
Settings → Environment variables). Never commit them:

| Name | Value |
|---|---|
| `SQUARE_ENVIRONMENT` | `sandbox` or `production` |
| `SQUARE_ACCESS_TOKEN` | Square access token for that environment |
| `SQUARE_LOCATION_ID` | Square location ID for that environment |
| `SQUARE_REDIRECT_URL` | Page Square returns to after payment, e.g. `https://joynerbsbbq.com/?payment=success` |

The return page clears the cart and shows a thank-you message. It is not proof of payment:
confirm each order is paid in the Square Dashboard before preparing it.

### Environments

| | Production | Dev |
|---|---|---|
| Branch | `main` | `dev` |
| Static Web App | `ashy-dune-0e5375210` | `blue-moss-066623d10` |
| URL | https://joynerbsbbq.com | https://blue-moss-066623d10.6.azurestaticapps.net |
| Square | not yet configured | Sandbox |

The dev site shows a small "Dev Site" tag. Before payments go live on production, set
`api_location: "api"` in the production workflow and add production Square settings to the
production app.

## 📧 EmailJS Configuration

EmailJS sends both order emails when the customer reaches the "Pay with Square" step, before
they pay:
- Service ID: `service_yzidqnn`
- Business order notification: `template_olimzs6`
- Customer order confirmation: `template_1fnpa9n`
- Public Key: `QlZOW_xttHXoeXgIZ`

Both EmailJS templates receive these variables:
- `order_number`
- `customer_name`
- `customer_email`
- `customer_phone`
- `customer_notes`
- `reply_to`
- `order_items`
- `order_total`
- `payment_method`
- `submitted_at`
- `contact_email`

Configure `template_olimzs6` as the business notification:
- To Email: `joynerbsbbq@gmail.com`
- Reply To: `{{customer_email}}`
- Subject: `New Joyner B's BBQ order {{order_number}} — {{order_total}}`

Suggested body:

```text
New online order request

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

Questions or changes: {{contact_email}}
```

Configure `template_1fnpa9n` as the customer confirmation:
- To Email: `{{customer_email}}`
- Reply To: `joynerbsbbq@gmail.com`
- Subject: `We received your Joyner B's BBQ order request {{order_number}}`

Suggested body:

```text
Hi {{customer_name}},

We received your order request. Joyner B's BBQ will confirm availability, timing, and payment details before your order is finalized.

Order: {{order_number}}
Submitted: {{submitted_at}}

{{order_items}}

TOTAL: {{order_total}}
Payment: {{payment_method}}

Questions or changes: {{contact_email}}
```

## 🛠️ Local Development

1. Clone the repository
2. Open `index.html` in a browser
3. No build process required - pure static site

## 📁 Project Structure

```
JoynerBBBQ/
├── index.html          # Main HTML file
├── style.css           # All styles
├── main.js             # JavaScript functionality
├── staticwebapp.config.json  # API runtime (Node 22)
├── api/                # Azure Functions API (Square checkout)
│   ├── src/functions/createSquarePaymentLink.js
│   └── src/lib/checkout.js   # Validation, server-side prices, Square request
├── Images/             # Image assets
│   ├── Catering/       # Catering slideshow images
│   ├── Brisket2.png
│   ├── Ribs.png
│   ├── Turkey3.png
│   ├── ChickenWings.png
│   └── FixedPlate.png
└── JoynerBBQTimeline/  # Project documentation
    └── PROJECT_TIMELINE.md
```

## 🌐 Deployment

Hosted on Azure Static Web Apps with Cloudflare for DDoS protection and CDN.

## 📝 License

© 2023 Joyner B's BBQ. All rights reserved.

## 📞 Contact

- **Location:** Austin, Texas
- **Phone:** (404) 555-0123
- **Email:** joynerbsbbq@gmail.com
- **Instagram:** [@joynerbsbbq](https://www.instagram.com/joynerbsbbq/)
