# Joyner B's BBQ Website

Modern, responsive BBQ restaurant website with online ordering and direct catering contact.

## 🍖 Features

- **Hero Section** - Full-screen hero with parallax effect
- **Menu Showcase** - Visual menu cards with background images
- **Online Ordering** - Shopping cart and checkout request system with localStorage persistence
- **Catering Contact** - Direct email contact overlay for catering inquiries
- **Email Notifications** - Order notification and customer confirmation emails
- **Security** - Modern 2026 security standards (CSP, XSS prevention)
- **Responsive Design** - Mobile-friendly layout

## 🚀 Tech Stack

- HTML5
- CSS3 (Custom properties, Flexbox, Grid)
- Vanilla JavaScript (ES6+)
- EmailJS for form submissions
- Google Fonts (Bebas Neue, Inter)

## 📧 EmailJS Configuration

The site uses EmailJS for online order requests:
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
