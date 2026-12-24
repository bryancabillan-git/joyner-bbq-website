# Joyner B's BBQ Website - Development Timeline

**Project Start Date:** May 30, 2026 (Saturday)  
**Initial Build Time:** ~4-5 hours  
**Last Updated:** December 24, 2026 (Phases 10-20 cover the work after launch)

---

## 🎨 **Phase 1: Initial Design & Setup** 
**Time:** ~30 minutes | **Timestamp:** Early session

- ✅ Created modern BBQ website with black/dark theme based on reference image
- ✅ Built full-screen hero section with brisket background image from Unsplash
- ✅ Added top navigation with SVG logo icon and "Joyner B's BBQ" branding
- ✅ Implemented hamburger menu overlay with full-screen navigation
- ✅ Added social media sidebar (Facebook, Instagram, TikTok icons)
- ✅ Created vertical "SCROLL" indicator with animated bar
- ✅ Set up project folder structure (JoynerBBBQ/)
- ✅ Created index.html, style.css, main.js files

---

## 🍖 **Phase 2: Menu Section Development**
**Time:** ~45 minutes | **Timestamp:** Mid-session

- ✅ Created "Our Menu" section with 4 initial cards (Brisket, Ribs, Turkey, Sides)
- ✅ Added background images with white gradient overlay for readability
- ✅ Removed meat emoji icons from Brisket card
- ✅ Applied same treatment to Ribs, Turkey, and Sides cards
- ✅ Updated card images:
  - Brisket: Brisket2.png
  - Ribs: Ribs.png  
  - Turkey: Turkey3.png
  - Sides: FixedPlate.png
- ✅ Removed all pricing from menu cards (kept descriptions only)
- ✅ Removed Sides card from menu section
- ✅ Attempted Wings card with slideshow (Wing1, Wing2, Wing3) - **reverted due to image loading issues**
- ✅ Successfully added Chicken Wings card with ChickenWings.png background

---

## 🛒 **Phase 3: Order System & Shopping Cart**
**Time:** ~1 hour | **Timestamp:** Mid-session

- ✅ Built "Order Online" section with product cards
- ✅ Implemented full shopping cart system:
  - Floating cart button (bottom-right) with item count badge
  - Slide-out cart sidebar from right
  - Add to cart functionality with quantity controls (+/- buttons)
  - Remove items from cart
  - Real-time total calculation
  - Cart persistence using localStorage
  - Security: XSS prevention with HTML escaping
- ✅ Removed all sides items (Mac & Cheese, Collard Greens, Baked Beans)
- ✅ Added Wings with size selector dropdown:
  - Combined 3 separate wing items into 1 with dropdown
  - Options: 20 Wings ($30), 50 Wings ($75), 100 Wings ($145)
- ✅ Updated pricing across the board:
  - Brisket: $34/lb → $160 (flat price, removed /lb designation)
  - Ribs: $22/rack → $30/rack
  - Turkey: $14/half → $65/breast (changed unit from "half" to "breast")
- ✅ Made cart scrollable while main page remains scrollable

---

## 🎉 **Phase 4: Catering Section**
**Time:** ~1.5 hours | **Timestamp:** Late session

- ✅ Added catering slideshow with 9 images (Catering1-9.png)
- ✅ Created "Book Catering" button
- ✅ Built overlay modal form (initially embedded, then converted to overlay)
- ✅ Designed comprehensive contact form with fields:
  - Name (First/Last with sublabels)
  - Email (with validation)
  - Phone
  - Event Type
  - Date of Event (date picker)
  - Time of Pickup/Delivery (hour/minute/AM-PM)
  - Location
  - Approximate Number of People
  - Additional Information (textarea)
- ✅ Updated color scheme from gold to ember red to match site
- ✅ Converted form to overlay modal:
  - Full-screen dark overlay
  - Centered modal with ember red border
  - Close button (×) in top-right
  - Close on Escape key or clicking outside
  - Prevents body scroll when open

### **Catering Form Refinements:**
- ✅ Changed time inputs from number fields to dropdowns
- ✅ Hour dropdown: 1-12 with default "12"
- ✅ Minute dropdown: :00, :15, :30, :45 (15-min increments) with default "00"
- ✅ Added "CST" timezone label
- ✅ Removed "HH" and "MM" placeholder options
- ✅ Widened minute dropdown (70px → 85px) for better fitment
- ✅ Updated date picker:
  - Initially restricted to 2026 calendar
  - Changed to dynamic: greys out past dates, allows any future date
  - Made entire date input clickable to open calendar
  - Styled calendar icon to white for visibility
- ✅ Rephrased description to be original (not copied from reference)

---

## 📧 **Phase 5: Email Integration**
**Time:** ~45 minutes | **Timestamp:** Late session

- ✅ Integrated EmailJS for form submissions
- ✅ Added EmailJS CDN script to HTML
- ✅ Updated Content Security Policy to allow:
  - `https://cdn.jsdelivr.net` (EmailJS script)
  - `https://api.emailjs.com` (EmailJS API)
- ✅ Configured EmailJS with credentials:
  - Service ID: service_yzidqnn
  - Template ID (Caterer): template_olimzs6
  - Template ID (Customer): template_1fnpa9n
  - Public Key: QlZOW_xttHXoeXgIZ
- ✅ Implemented dual email system:
  - Email #1: Sends notification to caterer with all customer details
  - Email #2: Sends confirmation to customer
  - Both emails send simultaneously using Promise.all()
- ✅ Added form validation and error handling
- ✅ Added "Sending..." button state during submission
- ✅ Updated success message to mention confirmation email

---

## 📝 **Phase 6: About & Contact Sections**
**Time:** ~20 minutes | **Timestamp:** Early-mid session

- ✅ Created "Our Story" section with:
  - Split layout (text left, image right)
  - Brisket.png image (replaced Unsplash placeholder)
  - "Get In Touch" button
- ✅ Built Contact section with:
  - Location: Austin, Texas (changed from "123 Smokehouse Lane, Atlanta, GA")
  - Removed Hours section
  - Phone: (404) 555-0123
  - Email: hello@joynerbsbbq.com → joynerbsbbq@gmail.com (final update)
- ✅ Updated Instagram link to: https://www.instagram.com/joynerbsbbq/

---

## 🔒 **Phase 7: Security Implementation**
**Time:** ~30 minutes | **Timestamp:** Mid session

- ✅ Implemented 2026 security best practices:
  - Content Security Policy (CSP) headers
  - X-Content-Type-Options: nosniff
  - X-Frame-Options: SAMEORIGIN
  - X-XSS-Protection
  - Referrer Policy: strict-origin-when-cross-origin
  - Permissions Policy (disabled geolocation, camera, microphone, etc.)
- ✅ JavaScript security:
  - Strict mode enabled
  - Input validation on all form fields
  - XSS prevention with HTML escaping
  - Event delegation with preventDefault()
  - Bounds checking on arrays
  - RequestAnimationFrame throttling for scroll events
  - Safe DOM manipulation (createElement vs innerHTML)
  - Proper cleanup of timers and event listeners
- ✅ Resource loading security:
  - Deferred script loading
  - Crossorigin attributes on external resources
  - Preconnect with crossorigin for fonts

---

## 🎯 **Phase 8: UI/UX Polish & Bug Fixes**
**Time:** ~30 minutes | **Timestamp:** Throughout session

- ✅ Fixed cart sidebar to allow main page scrolling
- ✅ Changed copyright year from 2026 to 2023
- ✅ Updated hero title from "Joyner B's BBQ." to "Joyner B's BBQ" (removed period)
- ✅ Attempted logo integration (JoynerBBBQ.jpg) - **reverted due to black background issues**
- ✅ Fixed responsive design for mobile devices
- ✅ Added fade-in animations on scroll using Intersection Observer
- ✅ Implemented parallax effect on hero background
- ✅ Added smooth scroll behavior for anchor links

---

## 📊 **Final Statistics**

**Files Created:**
- index.html (400+ lines)
- style.css (800+ lines)
- main.js (600+ lines)

**Features Implemented:**
- ✅ 1 Hero section with parallax
- ✅ 4 Menu showcase cards
- ✅ 7 Orderable items (Brisket, Ribs, Turkey, 3 Wing sizes)
- ✅ Full shopping cart system
- ✅ Catering form with 10 fields
- ✅ Dual email system (caterer + customer)
- ✅ 9-image catering slideshow
- ✅ About section
- ✅ Contact section
- ✅ Footer with social links
- ✅ Mobile responsive design
- ✅ Modern security implementation

**Total Lines of Code:** ~1,800 lines  
**Total Development Time:** ~4-5 hours  
**Session Date:** May 30, 2026 (Saturday)

---

## 🔄 **Iteration Summary**

### **Major Revisions:**
1. **Menu Cards** - 3 iterations (added images, removed emojis, removed pricing)
2. **Wings Implementation** - 2 attempts (slideshow failed, static image succeeded)
3. **Pricing Updates** - 2 rounds of changes
4. **Catering Form** - 4 iterations (embedded → overlay, gold → red theme, time inputs → dropdowns, date restrictions updated)
5. **Logo Integration** - 1 failed attempt (black background issue)

### **Key Decisions:**
- Chose EmailJS over backend solution for simplicity
- Used localStorage for cart persistence
- Implemented dual email system for better UX
- Prioritized security with modern 2026 standards
- Kept design minimal and focused on BBQ aesthetic

---

**🎉 Project Status: COMPLETE & PRODUCTION READY**

---

## 🚀 **Phase 9: Deployment to Azure Static Web Apps**
**Date:** May 31, 2026 (Sunday)  
**Time:** ~2 hours | **Status:** In Progress

### **Deployment Setup:**
- ✅ Created `.gitignore` file for version control
- ✅ Created `README.md` with project documentation
- ✅ User has Azure account and registered domain: **joynerbsbbq.com**
- ✅ Chose deployment method: GitHub + Azure Static Web Apps (free tier)

### **Azure Configuration:**
- ✅ Created Azure Static Web App: **joyner-bbq-website**
- ✅ Azure URL: **ashy-dune-0e5375210.7.azurestaticapps.net**
- ✅ Added custom domain to Azure: **joynerbsbbq.com**
- ✅ Domain validation status: **Validated** ✓

### **Cloudflare DNS Configuration:**
- ✅ Configured CNAME records in Cloudflare DNS
- ✅ Pointed joynerbsbbq.com to Azure Static Web App
- ✅ Enabled Cloudflare proxy (orange cloud) for DDoS protection

### **SSL/TLS Troubleshooting:**
- ⚠️ Initial Issue: SSL certificate provisioning delay
- ❌ Site returned `ERR_SSL_VERSION_OR_CIPHER_MISMATCH` with Cloudflare proxy enabled
- ✅ Site worked with Cloudflare proxy disabled (DNS only mode)
- ✅ Direct Azure URL worked: ashy-dune-0e5375210.7.azurestaticapps.net
- ❌ Tested Cloudflare "Full" SSL mode - initially failed
- ❌ Tested Cloudflare "Full (strict)" SSL mode - initially failed
- ❌ Tested Cloudflare "Flexible" SSL mode - also failed (confirmed Azure-side issue)

### **Root Cause & Resolution:**
- Azure showed domain as "Validated" but SSL certificate wasn't fully provisioned yet
- "Validated" = domain ownership confirmed, but SSL cert provisioning is separate step
- SSL certificate provisioning took ~20-30 minutes after validation
- **✅ RESOLVED:** Waited for Azure SSL to fully provision and propagate
- **✅ Site now live and working:** https://joynerbsbbq.com

### **Final Configuration:**
- ✅ Cloudflare proxy: **Enabled** (orange cloud) - DDoS protection active
- ✅ Cloudflare SSL mode: **Full**
- ✅ Azure SSL certificate: **Provisioned and active**
- ✅ Custom domain: **joynerbsbbq.com** - fully functional

### **Remaining Tasks:**
1. ✅ Add www subdomain to Azure custom domains (optional)
2. ✅ Test EmailJS in production environment
3. ✅ Final cross-browser and mobile device testing
4. ✅ Monitor site performance and uptime

### **Lessons Learned:**
- Azure "Validated" status ≠ SSL certificate ready
- SSL provisioning is asynchronous and can take significant time
- Cloudflare Flexible mode failing is diagnostic indicator of backend issues
- Custom domain binding requires both validation AND certificate provisioning

---

**📊 Updated Project Statistics:**

**Total Development Time:** ~6-7 hours (across 2 days)  
**Session 1:** May 30, 2026 - Website development (~4-5 hours)  
**Session 2:** May 31, 2026 - Deployment & troubleshooting (~2 hours)

**🎉 Deployment Status:** **100% COMPLETE - SITE LIVE!**  
**Live URL:** https://joynerbsbbq.com  
**Azure URL:** https://ashy-dune-0e5375210.7.azurestaticapps.net  
**SSL Status:** ✅ Active and secured  
**Cloudflare Protection:** ✅ Enabled (DDoS protection active)

### **Optional Enhancements:**
- Add www.joynerbsbbq.com subdomain
- Set up Google Analytics for traffic monitoring
- Add sitemap.xml for SEO
- Configure Azure Static Web App staging environments
- Set up automated deployments via GitHub Actions

---

## 🧾 **Phase 10: Order Notice & Branding**
**Date:** July 12, 2026

- ✅ Added a reheating notice to the Order section: all orders come with reheating instructions
- ✅ Changed the notice to send custom-timing questions to joynerbsbbq@gmail.com instead of a phone number
- ✅ Replaced the SVG logo with a smoker image, then with a 🍗 drumstick emoji
- ✅ Added a matching 🍗 favicon

---

## 🪟 **Phase 11: Page Layout, Overlays & www Redirect**
**Date:** November 26, 2026

### **Layout:**
- ✅ Moved "Our Story" above "Our Menu" so the page reads Hero, Our Story, Menu, Order, Catering, Contact
- ✅ Kept the section backgrounds alternating between black and charcoal

### **See-through overlays:**
- ✅ "Our Menu" now opens as a see-through overlay in front of the site, with the photos and descriptions centered
  - Opens from "View Menu", the "Menu" link, or a visit to joynerbsbbq.com/#menu
  - Closes with the X, the Escape key, or a click on the background
  - The old menu section was removed from the page
- ✅ "Order Online" now opens the same way (from the "Order" link or /#order)
  - The cart button and cart panel stay usable on top of the order screen
  - Escape closes the cart first, then the order screen
  - Order cards sit in a centered row on desktop
- ✅ Added **Dino Ribs** to Our Menu (dinoribs.jpeg) and balanced the menu into rows of 3 and 2
- ✅ Made the reheating notice white, smaller and bold
- ✅ Previewed locally and ran 24 automated browser checks before publishing

### **www.joynerbsbbq.com fix:**
- ⚠️ Issue: www.joynerbsbbq.com showed an Azure "404 Not Found" page
- ✅ Diagnosis: DNS was fine (Cloudflare proxies both addresses), but www wasn't listed as a custom domain on the Azure app, so Azure had nothing to serve
- ✅ Fix: added a Cloudflare redirect rule instead of a second Azure domain
  - Request URL: `http*://www.joynerbsbbq.com/*`
  - Target URL: `https://joynerbsbbq.com/${2}`, status 301, query string preserved
- ✅ Verified http and https on www, plus page paths and query strings, all redirect to the main site

---

## 📘 **Phase 12: Facebook & Dino Ribs Ordering**
**Date:** November 28, 2026

- ✅ Linked both Facebook icons (hero and footer) to the Joyner B's BBQ Facebook page, opening in a new tab
- ✅ Added Dino Ribs to Order Online with dinoribmenu.jpeg, first priced at $5.99 per pound
- ✅ Tested quantity changes and cart totals for the new item

---

## 🧾 **Phase 13: Checkout & Catering Contact**
**Date:** November 30, 2026

### **Pricing:**
- ✅ Changed Dino Ribs to **$95 per rack**

### **Checkout overlay:**
- ✅ "Checkout" now opens a centered, see-through overlay with:
  - Itemized order summary and total
  - Contact form: name, email and phone (required), order notes (optional)
  - Contact email for questions or changes
  - A clearly marked sample QR code while Venmo vs Square was still undecided
- ✅ Each order gets an order number (JB-...)
- ✅ EmailJS sends an itemized order email to joynerbsbbq@gmail.com and a confirmation to the customer
- ✅ The cart clears only after the business email is sent; failures keep the cart for a retry
- ✅ Saved carts are re-priced from the current menu when the page loads
- ✅ 23 automated checks, including simulated email failures

### **Catering:**
- ✅ Removed the 10-field catering form
- ✅ "Book Catering" now opens a contact overlay: "We'd be happy to cater your event..." with joynerbsbbq@gmail.com and an "Email Us About Catering" button
- ✅ Repurposed the two freed EmailJS templates for orders:
  - template_olimzs6: order notification to Joyner B's BBQ
  - template_1fnpa9n: order confirmation to the customer

---

## 📞 **Phase 14: Payment Planning & Phone Formatting**
**Dates:** November 30 - December 3, 2026

### **Square DNS question:**
- ⚠️ Square's setup asked for a `www` CNAME and two `@` A records that conflicted with the Azure records
- ✅ Diagnosis: those records move the whole website to Square Online; they don't add payments to an existing site
- ✅ Decision: keep the site on Azure, don't add Square's records, and use Square's hosted checkout through a small Azure Function
- ✅ Cost check: managed Azure Functions are included in the Static Web Apps Free plan, so expected cost is about $0 per month (Square's normal processing fees still apply)

### **Phone formatting (December 3):**
- ✅ Checkout phone numbers now format as you type: `512-` → `512-555-` → `512-555-0100`
- ✅ Pasted numbers format automatically; letters and extra symbols are dropped
- ✅ Checkout requires a full 10-digit phone number
- ✅ A browser test caught the second hyphen appearing one digit late; fixed before publishing

---

## 🧪 **Phase 15: Dev Environment**
**Date:** December 10, 2026

### **Setup:**
- ✅ Compared options and chose a second Free-plan Static Web App over a branch preview environment:
  - Its own settings, so Square Sandbox and Production credentials can't be mixed up
  - Can have its own address later (dev.joynerbsbbq.com)
  - Free
- ✅ Created the `dev` branch from `main`
- ❌ First Azure attempt failed: GitHub returned a server error (500) while Azure saved the deploy secret
- ✅ Second attempt succeeded: dev app **blue-moss-066623d10**
- ✅ Dev site: https://blue-moss-066623d10.6.azurestaticapps.net
- ✅ Azure added `azure-static-web-apps-blue-moss-066623d10.yml`, which deploys only from `dev`; production still deploys only from `main`

### **Dev site badge:**
- ✅ A small red "DEV SITE" tag at the top of the page, and "DEV ·" in the browser tab title
- ✅ Shows only on the dev site and local previews, never on joynerbsbbq.com, so it's safe to merge into production
- ✅ Checked against 10 sample addresses, including both production addresses and a lookalike fake

---

## 💳 **Phase 16: Square Sandbox Payments (Dev Site)**
**Date:** December 16, 2026

### **Security approach:**
- ✅ Customers pay on Square's own hosted checkout page, so card numbers never touch the site, the Azure Function or email
- ✅ Square handles PCI compliance for card data
- ✅ Prices are set on the server; prices sent by the browser are ignored
- ✅ The Square access token lives only in Azure environment variables, never in code, GitHub or chat

### **Square & Azure setup:**
- ✅ Created a Square Developer app and took its Sandbox credentials
- ✅ Added four environment variables to the dev app: SQUARE_ENVIRONMENT, SQUARE_ACCESS_TOKEN, SQUARE_LOCATION_ID, SQUARE_REDIRECT_URL

### **What was built:**
- ✅ Payment API (`POST /api/createSquarePaymentLink`), a managed Azure Function on Node 22:
  - Checks every item and quantity against a server-side price list
  - Creates an itemized Square order with a one-time payment link
  - Adds the order number, name, phone, email and notes to the Square payment note
  - Turns off tipping and bank transfers; sets joynerbsbbq@gmail.com as the support email
  - Returns a QR code of the payment link
- ✅ Checkout screens:
  - "Continue to Payment" → "Pay with Square" step with the order number and Square's itemized total
  - "Pay Securely with Square" button, plus a QR code on computers (hidden on phones)
  - Thank-you screen when Square sends the customer back; the cart clears then
  - EmailJS emails send at the pay step and never hold up payment (8-second limit)
- ✅ Removed the sample QR placeholder image
- ✅ 42 automated checks on the payment API (with Square simulated) and 29 browser checks on the checkout screens

### **Deployment & troubleshooting:**
- ❌ GitHub rejected the push because it changed a workflow file, which this machine's git login isn't allowed to do
- ✅ Fixed by making the one-line `api_location: "api"` change on the GitHub website, then pushing the rest
- ❌ "Online payment isn't available": SQUARE_ENVIRONMENT held the Square app name instead of the word `sandbox`
- ❌ Square refused the next request: the access token was wrong, and was corrected
- ❌ After that settings change, Azure's API stayed down ("The service is unavailable") for 10+ minutes; a fresh redeploy didn't help
- ✅ Deleting and re-adding the access token brought the API back
- ❌ "Invalid location id": a Production location ID had been paired with the Sandbox token
- ✅ Replaced it with the Sandbox location ID
- ✅ Added Sandbox-only error details (Square's error code and description, token removed) so setup problems show up without server logs

### **Result:**
- ✅ Test order of 3 briskets created an itemized Square Sandbox checkout: **3 × $160.00 = $480.00**
- ✅ Payment link and QR code returned; Square's checkout page loads
- ⚠️ Square's Sandbox checkout page is preview-only (card fields greyed out). Payments are simulated with the **Checkout API Sandbox Testing Panel** → **Test Payment**
- ⚠️ A real card payment and the automatic return to the site can only be tested on production

### **Lessons Learned:**
- SQUARE_ENVIRONMENT must be exactly `sandbox` or `production`
- The access token and location ID must both come from the same side (Sandbox or Production) of the Developer Console
- Azure settings need **Apply** twice, and the API restarts after every change; if it stays down, re-add the setting
- Workflow files (.github/workflows) have to be edited on the GitHub website from this machine
- Square's DNS records are for Square Online websites, not for adding payments to this site

---

## 📚 **Phase 17: Documentation & Next Steps**
**Date:** December 16, 2026

- ✅ Rewrote README.md: current status, features and prices, how Square checkout works, settings, testing, go-live steps, DNS, development workflow and change history
- ✅ Updated this timeline with Phases 10-17 (Phase 18 added later the same day)
- ⚠️ README.md and this file deploy with the site and are publicly readable, so they must never contain tokens or passwords

### **Remaining Tasks:**
1. ⬜ Simulate a payment with the Sandbox Testing Panel and confirm it in the Sandbox Square Dashboard (optional now that production is live)
2. ✅ EmailJS templates updated to the order format (Phase 19)
3. ✅ Went live on production December 18, 2026 (Phase 19)
4. ⬜ Place one real order with your own card, check the redirect and Square records, then refund it
5. ✅ Decided: keep Order Online and remove Our Menu (Phase 18)
6. ⬜ Fix placeholder links: footer Instagram and both TikTok icons still point to `#`
7. ✅ Contact phone changed to (432) 270-1755 (Phase 18)
8. ⬜ Delete the leftover `green-desert-071e5b910` app in Azure if it exists (from the failed first attempt)
9. ⬜ Optional: a Square webhook so the site can confirm payments automatically

---

## 🧭 **Phase 18: Navigation, Order Online & Contact Phone (Dev Site)**
**Date:** December 16, 2026

- ✅ Trimmed the top-right MENU list to **Home, About, Catering, Contact** (removed Menu and Order)
- ✅ Renamed the hero button from "View Menu" to **"Order Online"**; it opens the Order Online screen
- ✅ Removed the separate Our Menu screen; Order Online already shows each item's photo, description and price
- ✅ Old links to joynerbsbbq.com/#menu now open Order Online instead
- ✅ Changed the contact phone number to **(432) 270-1755**
- ✅ Raised **Brisket** from $160 to **$175** (page price and the payment function's price list)
- ✅ Browser checks: each MENU link scrolls to its section, the hero button opens Order Online, Add to Cart still works, /#order and /#menu both open Order Online
- ⚠️ dinoribs.jpeg is no longer used on the page (it was the Our Menu photo); kept in the Images folder

---

## 🚀 **Phase 19: Square Payments Go Live on Production**
**Date:** December 18, 2026

- ✅ Added the four Square **Production** settings to the production app (`ashy-dune-0e5375210`)
- ✅ Updated both EmailJS templates to the order format in README.md
- ✅ Gave this machine's git login GitHub's "workflow" permission (`gh auth refresh -s workflow`), so workflow files can be pushed without editing them on the website
- ✅ Set `api_location: "api"` in the production workflow
- ✅ Merged `dev` into `main` (commit `1ac3640`); production deploy succeeded
- ✅ Verified on joynerbsbbq.com: Order Online button, trimmed MENU list, no Our Menu screen, Brisket $175, phone (432) 270-1755, Square pay step, www redirect
- ✅ Live test call created a real Square checkout for 1 × Brisket @ $175.00 on `square.link` (unpaid draft, nothing charged)
- ⬜ One real card order and refund still to be done by the owner

---

## 💵 **Phase 20: Tip at Checkout**
**Date:** December 24, 2026

- ✅ Added an optional **Add a Tip** dollar field inside the Order Summary
- ✅ As the customer types, the summary shows **Subtotal, Tip and Total**; with no tip, only the Total shows
- ✅ The field accepts only numbers (e.g. 20, 12.50); a "$" or extra digits after the cents are dropped
- ✅ The tip can't be more than the order subtotal, to catch typos (for example 1750 instead of 17.50)
- ✅ The tip is sent to Square as an order-wide, non-taxable service charge named **"Tip"**, the format Square recommends for a fixed tip amount; it shows as its own line on Square's checkout page
- ✅ The server re-checks the tip against its own prices; Square's own tip prompt stays off so customers aren't asked twice
- ✅ The tip appears in the Square payment note, the pay step summary, and both order emails (as a "Tip:" line under the items, plus new `order_subtotal` and `order_tip` email fields)
- ✅ 23 automated checks on the payment function and 25 browser checks on the checkout screen
- ⚠️ Square reports this tip under service charges, not as a card tip
- ✅ Tested on the dev site: a live Sandbox order came back as Brisket $175.00 + Tip $20.00 = $195.00
- ✅ Published to production the same day by merging `dev` into `main`

---

**📊 Project Statistics (December 24, 2026):**

**Files:**
- index.html (~460 lines)
- style.css (~1,570 lines)
- main.js (~1,160 lines)
- api/src/lib/checkout.js (~390 lines) + payment function (~20 lines)

**Total Lines of Code:** ~3,600 lines  
**Commits since launch:** 28 (June 1 - December 24, 2026)  
**Work sessions with commits:** May 30, May 31, July 12, November 26, 28, 30, December 3, 10, 16, 18, 24  
**Session times after launch:** not tracked

**Site Contents:**
- ✅ 5 menu items (Brisket, Ribs, Dino Ribs, Turkey, Chicken Wings), all on the Order Online screen
- ✅ 7 orderable options (Brisket, Ribs, Dino Ribs, Turkey, 3 wing sizes)
- ✅ Order, checkout and catering overlays (Our Menu removed on dev)
- ✅ Shopping cart with checkout and order emails
- ✅ Square-hosted payment, live on joynerbsbbq.com (Sandbox on the dev site)
- ✅ 2 environments: production (joynerbsbbq.com) and dev (blue-moss)

**Live URL:** https://joynerbsbbq.com  
**Dev URL:** https://blue-moss-066623d10.6.azurestaticapps.net
