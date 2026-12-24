// ── Menu overlay toggle ──────────────────────────────────────────────────────
const menuBtn     = document.querySelector('.nav__menu');
const menuOverlay = document.getElementById('menuOverlay');
const menuClose   = document.getElementById('menuClose');
const menuLinks   = document.querySelectorAll('.menu-overlay__link');

function openMenu() {
  menuOverlay.classList.add('is-open');
  menuBtn.setAttribute('aria-expanded', 'true');
  menuClose.focus();
  document.body.style.overflow = 'hidden';
}

function closeMenu() {
  menuOverlay.classList.remove('is-open');
  menuBtn.setAttribute('aria-expanded', 'false');
  menuBtn.focus();
  document.body.style.overflow = '';
}

// Use event delegation and validate event targets
menuBtn.addEventListener('click', (e) => {
  e.preventDefault();
  openMenu();
});

menuClose.addEventListener('click', (e) => {
  e.preventDefault();
  closeMenu();
});

// Close when a nav link is clicked
menuLinks.forEach(link => link.addEventListener('click', (e) => {
  // Validate that the link is internal before closing
  const href = link.getAttribute('href');
  if (href && href.startsWith('#')) {
    closeMenu();
  }
}));

// Close on Escape key
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menuOverlay.classList.contains('is-open')) {
    e.preventDefault();
    closeMenu();
  }
});

// ── Smooth scroll for CTA ────────────────────────────────────────────────────
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const href = this.getAttribute('href');
    // Validate href is a proper anchor link
    if (href && href.length > 1 && href.startsWith('#')) {
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth' });
      }
    }
  });
});

// ── Dev site indicator ───────────────────────────────────────────────────────
// Shows a small "Dev Site" tab only on the dev deployment and local previews.
// Production hostnames never match, so this is safe to merge into main.
(function () {
  'use strict';

  const host = window.location.hostname;
  const isDevHost =
    /^blue-moss-066623d10(\.\d+)?\.azurestaticapps\.net$/.test(host) ||
    host === 'dev.joynerbsbbq.com' ||
    host === 'localhost' ||
    host === '127.0.0.1';

  if (!isDevHost) return;

  document.title = `DEV · ${document.title}`;

  const badge = document.createElement('div');
  badge.className = 'dev-badge';
  badge.textContent = 'Dev Site';
  document.body.appendChild(badge);
})();

// ── Subtle parallax on hero background ──────────────────────────────────────
const hero = document.querySelector('.hero');

if (hero) {
  let ticking = false;
  
  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        const scrollY = window.scrollY;
        if (scrollY < window.innerHeight) {
          hero.style.backgroundPositionY = `calc(50% + ${scrollY * 0.3}px)`;
        }
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
}

// ── Fade-in on scroll (Intersection Observer) ────────────────────────────────
const fadeEls = document.querySelectorAll('.about__text, .about__image-wrap, .contact__item');

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  fadeEls.forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(24px)';
    el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(el);
  });

  // Add visible state via JS (avoids needing extra CSS class)
  const style = document.createElement('style');
  style.textContent = `
    .is-visible {
      opacity: 1 !important;
      transform: translateY(0) !important;
    }
  `;
  document.head.appendChild(style);
} else {
  // Fallback for browsers without IntersectionObserver
  fadeEls.forEach(el => {
    el.style.opacity = '1';
    el.style.transform = 'translateY(0)';
  });
}

// ── Catering Slideshow ───────────────────────────────────────────────────────
(function () {
  'use strict';
  
  const slides   = document.querySelectorAll('.slideshow__slide');
  const dotsWrap = document.querySelector('.slideshow__dots');

  if (!slides.length || !dotsWrap) return;

  let current  = 0;
  let timer    = null;
  const DELAY  = 3000;  // 3 seconds per image
  const TOTAL  = slides.length;

  // Build dot indicators
  slides.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.classList.add('slideshow__dot');
    dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
    if (i === 0) dot.classList.add('is-active');
    dot.addEventListener('click', () => {
      stopTimer();
      goTo(i);
      startTimer();
    });
    dotsWrap.appendChild(dot);
  });

  const dots = dotsWrap.querySelectorAll('.slideshow__dot');

  function goTo(index) {
    // Validate index is within bounds
    if (index < 0 || index >= TOTAL) return;
    
    slides[current].classList.remove('is-active');
    dots[current].classList.remove('is-active');
    current = index;
    slides[current].classList.add('is-active');
    dots[current].classList.add('is-active');
  }

  function next() {
    goTo((current + 1) % TOTAL);
  }

  function startTimer() {
    if (timer) clearInterval(timer);
    timer = setInterval(next, DELAY);
  }

  function stopTimer() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  }

  // Pause on hover, resume on leave
  const track = document.querySelector('.slideshow__track');
  if (track) {
    track.addEventListener('mouseenter', stopTimer);
    track.addEventListener('mouseleave', startTimer);
  }

  // Kick it off
  startTimer();
  
  // Clean up on page unload
  window.addEventListener('beforeunload', stopTimer);
})();

// ── Shopping Cart System ─────────────────────────────────────────────────────
(function () {
  'use strict';

  let cart = [];
  
  const cartSidebar = document.getElementById('cartSidebar');
  const cartToggle = document.getElementById('cartToggle');
  const cartClose = document.getElementById('cartClose');
  const cartItems = document.getElementById('cartItems');
  const cartEmpty = document.getElementById('cartEmpty');
  const cartTotal = document.getElementById('cartTotal');
  const cartBadge = document.getElementById('cartBadge');
  const checkoutBtn = document.getElementById('checkoutBtn');
  const checkoutOverlay = document.getElementById('checkoutOverlay');
  const checkoutClose = document.getElementById('checkoutClose');
  const checkoutDone = document.getElementById('checkoutDone');
  const checkoutForm = document.getElementById('checkoutForm');
  const checkoutPhone = document.getElementById('checkoutPhone');
  const checkoutTip = document.getElementById('checkoutTip');
  const checkoutTipField = document.getElementById('checkoutTipField');
  const checkoutTipHint = document.getElementById('checkoutTipHint');
  const checkoutSubtotalRow = document.getElementById('checkoutSubtotalRow');
  const checkoutSummarySubtotal = document.getElementById('checkoutSummarySubtotal');
  const checkoutTipRow = document.getElementById('checkoutTipRow');
  const checkoutSummaryTip = document.getElementById('checkoutSummaryTip');
  const checkoutSummaryItems = document.getElementById('checkoutSummaryItems');
  const checkoutSummaryTotal = document.getElementById('checkoutSummaryTotal');
  const checkoutStatus = document.getElementById('checkoutStatus');
  const checkoutSuccess = document.getElementById('checkoutSuccess');
  const checkoutSuccessMessage = document.getElementById('checkoutSuccessMessage');
  const submitOrderBtn = document.getElementById('submitOrderBtn');
  const checkoutPanel = checkoutOverlay ? checkoutOverlay.querySelector('.modal-panel--checkout') : null;
  const checkoutEyebrow = document.getElementById('checkoutEyebrow');
  const checkoutTitle = document.getElementById('checkoutTitle');
  const checkoutDesc = document.getElementById('checkoutDesc');
  const checkoutLayout = document.getElementById('checkoutLayout');
  const checkoutPaymentInfo = document.getElementById('checkoutPaymentInfo');
  const checkoutPaymentQr = document.getElementById('checkoutPaymentQr');
  const checkoutQrImage = document.getElementById('checkoutQrImage');
  const checkoutPay = document.getElementById('checkoutPay');
  const checkoutPayOrderNumber = document.getElementById('checkoutPayOrderNumber');
  const checkoutPayLink = document.getElementById('checkoutPayLink');

  const EMAIL_SERVICE_ID = 'service_yzidqnn';
  const ORDER_NOTIFICATION_TEMPLATE_ID = 'template_olimzs6';
  const ORDER_CONFIRMATION_TEMPLATE_ID = 'template_1fnpa9n';
  const CONTACT_EMAIL = 'joynerbsbbq@gmail.com';
  const PAYMENT_LINK_ENDPOINT = '/api/createSquarePaymentLink';
  const PAYMENT_ERROR_MESSAGE = `We couldn't start your payment. Your cart has been saved. Please try again or email ${CONTACT_EMAIL}.`;
  const EMAIL_WAIT_MS = 8000;
  const TIP_HINT = 'Added to your total and paid through Square.';

  const CHECKOUT_STEP_TEXT = {
    form: {
      eyebrow: 'Review Your Order',
      title: 'Checkout',
      desc: "Review your order and enter your contact information. You'll pay securely on Square's checkout page."
    },
    pay: {
      eyebrow: 'Almost Done',
      title: 'Pay with Square',
      desc: "Your order is ready. Complete your payment on Square's secure checkout page."
    },
    success: {
      eyebrow: 'Order Placed',
      title: 'Thank You',
      desc: ''
    }
  };

  let checkoutLastFocus = null;
  let checkoutSubmitting = false;

  if (!cartSidebar || !cartToggle) return;

  // Rebuild saved cart entries from the current menu so stale or edited localStorage
  // cannot change the product name, unit, or displayed price in an order email.
  function getCatalogItem(id) {
    const regularItem = Array.from(document.querySelectorAll('.order-item[data-id]'))
      .find(item => item.getAttribute('data-id') === id);

    if (regularItem) {
      return {
        id,
        name: regularItem.getAttribute('data-name'),
        price: parseFloat(regularItem.getAttribute('data-price')),
        unit: regularItem.getAttribute('data-unit')
      };
    }

    if (id && id.startsWith('wings-')) {
      const count = id.slice('wings-'.length);
      const option = Array.from(document.querySelectorAll('#wingsSize option'))
        .find(item => item.value.startsWith(`${count}|`));

      if (option) {
        const [, priceValue] = option.value.split('|');
        return {
          id,
          name: `${count} Wings`,
          price: parseFloat(priceValue),
          unit: 'order'
        };
      }
    }

    return null;
  }

  function normalizeCart(savedCart) {
    if (!Array.isArray(savedCart)) return [];

    return savedCart.reduce((normalized, savedItem) => {
      const catalogItem = getCatalogItem(savedItem && savedItem.id);
      const quantity = Number.parseInt(savedItem && savedItem.quantity, 10);

      if (!catalogItem || !Number.isFinite(catalogItem.price) || quantity < 1) {
        return normalized;
      }

      normalized.push({
        ...catalogItem,
        quantity: Math.min(quantity, 99)
      });
      return normalized;
    }, []);
  }

  // Load cart from localStorage
  function loadCart() {
    try {
      const saved = localStorage.getItem('joynerbbq_cart');
      if (saved) {
        cart = normalizeCart(JSON.parse(saved));
        saveCart();
      }
    } catch (e) {
      console.error('Failed to load cart:', e);
      cart = [];
    }

    updateCartUI();
  }

  // Save cart to localStorage
  function saveCart() {
    try {
      localStorage.setItem('joynerbbq_cart', JSON.stringify(cart));
    } catch (e) {
      console.error('Failed to save cart:', e);
    }
  }

  // Open cart sidebar
  function openCart() {
    cartSidebar.classList.add('is-open');
  }

  // Close cart sidebar
  function closeCart() {
    cartSidebar.classList.remove('is-open');
  }

  // Add item to cart
  function addToCart(id, name, price, unit, quantity) {
    // Validate inputs
    if (!id || !name || !price || quantity < 1) return;
    
    const existingItem = cart.find(item => item.id === id);
    
    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cart.push({ id, name, price, unit, quantity });
    }
    
    saveCart();
    updateCartUI();
    openCart();
  }

  // Remove item from cart
  function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    saveCart();
    updateCartUI();
  }

  // Calculate total
  function calculateTotal() {
    return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  }

  function formatMoney(value) {
    return `$${Number(value).toFixed(2)}`;
  }

  function formatCents(cents) {
    return formatMoney(cents / 100);
  }

  // "3 × $160.00 each" or "2 × $95.00 per rack"
  function describeQuantity(quantity, unitPrice, unit) {
    return `${quantity} × ${unitPrice} ${unit === 'each' ? 'each' : `per ${unit}`}`;
  }

  function cartSubtotalCents() {
    return Math.round(calculateTotal() * 100);
  }

  // Keeps only digits and one decimal point, with up to 5 dollar digits and 2 cent digits.
  function sanitizeTip(value) {
    const cleaned = value.replace(/[^\d.]/g, '');
    const dot = cleaned.indexOf('.');
    const whole = (dot === -1 ? cleaned : cleaned.slice(0, dot)).slice(0, 5);
    if (dot === -1) return whole;
    return `${whole}.${cleaned.slice(dot + 1).replace(/\./g, '').slice(0, 2)}`;
  }

  // "12.5" -> 1250 cents. Works on whole numbers so there's no floating-point rounding.
  function parseTipCents(value) {
    const match = /^(\d{0,5})(?:\.(\d{0,2}))?$/.exec(value);
    if (!match) return NaN;
    const dollars = match[1] ? parseInt(match[1], 10) : 0;
    const cents = match[2] ? parseInt(match[2].padEnd(2, '0'), 10) : 0;
    return dollars * 100 + cents;
  }

  // Returns the tip in cents, or an error message if it can't be used.
  function readTip() {
    const cents = parseTipCents(checkoutTip ? checkoutTip.value.trim() : '');
    const subtotal = cartSubtotalCents();
    if (Number.isNaN(cents)) return { cents: 0, error: 'Enter the tip as a dollar amount, like 10 or 12.50.' };
    if (cents > subtotal) return { cents: 0, error: `The tip can't be more than the order subtotal (${formatCents(subtotal)}).` };
    return { cents, error: '' };
  }

  // Refreshes the tip hint and the summary totals while the customer types.
  function updateTip() {
    const tip = readTip();
    if (checkoutTipHint) {
      checkoutTipHint.textContent = tip.error || TIP_HINT;
      checkoutTipHint.classList.toggle('is-error', Boolean(tip.error));
    }
    if (checkoutTip) checkoutTip.setAttribute('aria-invalid', tip.error ? 'true' : 'false');
    renderCheckoutSummary();
  }

  // rows: [{ name, detail, price }] with display-ready text; totals: { subtotal, tip, total } in cents.
  // The Subtotal and Tip lines only appear when there's a tip.
  function renderSummaryRows(rows, totals) {
    if (!checkoutSummaryItems || !checkoutSummaryTotal) return;

    checkoutSummaryItems.replaceChildren();

    rows.forEach(rowData => {
      const row = document.createElement('div');
      row.className = 'checkout-summary__item';

      const itemMain = document.createElement('div');
      itemMain.className = 'checkout-summary__item-main';

      const name = document.createElement('span');
      name.className = 'checkout-summary__item-name';
      name.textContent = rowData.name;

      const detail = document.createElement('span');
      detail.className = 'checkout-summary__item-detail';
      detail.textContent = rowData.detail;

      const linePrice = document.createElement('span');
      linePrice.className = 'checkout-summary__item-price';
      linePrice.textContent = rowData.price;

      itemMain.append(name, detail);
      row.append(itemMain, linePrice);
      checkoutSummaryItems.appendChild(row);
    });

    const hasTip = totals.tip > 0;
    if (checkoutSubtotalRow) checkoutSubtotalRow.hidden = !hasTip;
    if (checkoutTipRow) checkoutTipRow.hidden = !hasTip;
    if (checkoutSummarySubtotal) checkoutSummarySubtotal.textContent = formatCents(totals.subtotal);
    if (checkoutSummaryTip) checkoutSummaryTip.textContent = formatCents(totals.tip);
    checkoutSummaryTotal.textContent = formatCents(totals.total);
  }

  function renderCheckoutSummary() {
    const subtotal = cartSubtotalCents();
    const tip = readTip().cents;
    renderSummaryRows(cart.map(item => ({
      name: item.name,
      detail: describeQuantity(item.quantity, formatMoney(item.price), item.unit),
      price: formatMoney(item.price * item.quantity)
    })), { subtotal, tip, total: subtotal + tip });
  }

  // Shows one checkout step: 'form' (contact details), 'pay' (Square link) or 'success'.
  function setCheckoutStep(step, hasQr = false) {
    const text = CHECKOUT_STEP_TEXT[step];

    if (checkoutPanel) checkoutPanel.classList.toggle('is-paying', step === 'pay');
    if (checkoutEyebrow) checkoutEyebrow.textContent = text.eyebrow;
    if (checkoutTitle) checkoutTitle.textContent = text.title;
    if (checkoutDesc) {
      checkoutDesc.textContent = text.desc;
      checkoutDesc.hidden = !text.desc;
    }

    if (checkoutLayout) checkoutLayout.hidden = step === 'success';
    if (checkoutTipField) checkoutTipField.hidden = step !== 'form';
    if (checkoutPaymentInfo) checkoutPaymentInfo.hidden = step !== 'form';
    if (checkoutPaymentQr) checkoutPaymentQr.hidden = !(step === 'pay' && hasQr);
    checkoutForm.hidden = step !== 'form';
    if (checkoutPay) checkoutPay.hidden = step !== 'pay';
    checkoutSuccess.hidden = step !== 'success';
  }

  function resetPaymentStep() {
    if (checkoutPayLink) checkoutPayLink.setAttribute('href', '#');
    if (checkoutPayOrderNumber) checkoutPayOrderNumber.textContent = '';
    if (checkoutQrImage) checkoutQrImage.removeAttribute('src');
  }

  function isSquareCheckoutUrl(value) {
    try {
      const url = new URL(value);
      return url.protocol === 'https:' && (url.hostname === 'square.link' || url.hostname.endsWith('.square.link'));
    } catch {
      return false;
    }
  }

  function restoreBodyScroll() {
    const underlyingOverlay = document.querySelector('.page-overlay.is-open, #cateringContactOverlay.is-open');
    document.body.style.overflow = underlyingOverlay ? 'hidden' : '';
  }

  function openCheckout() {
    if (!checkoutOverlay || !checkoutForm || cart.length === 0) return;

    checkoutLastFocus = document.activeElement;
    updateTip();
    checkoutStatus.textContent = '';
    checkoutStatus.classList.remove('is-error');
    resetPaymentStep();
    setCheckoutStep('form');
    closeCart();
    checkoutOverlay.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    checkoutClose.focus();
  }

  function closeCheckout() {
    if (!checkoutOverlay || checkoutSubmitting) return;

    checkoutOverlay.classList.remove('is-open');
    restoreBodyScroll();
    checkoutForm.reset();
    resetPaymentStep();
    setCheckoutStep('form');
    checkoutStatus.textContent = '';
    checkoutStatus.classList.remove('is-error');

    if (checkoutLastFocus && typeof checkoutLastFocus.focus === 'function') {
      checkoutLastFocus.focus();
    }
  }

  // Opens the checkout overlay with a thank-you message after Square sends the customer back.
  function showCheckoutSuccess(orderNumber) {
    if (!checkoutOverlay || !checkoutSuccessMessage) return;

    checkoutLastFocus = document.activeElement;
    const reference = orderNumber ? ` (order ${orderNumber})` : '';
    checkoutSuccessMessage.textContent = `We received your order${reference}. Square will email your payment receipt, and we'll be in touch to confirm timing.`;
    setCheckoutStep('success');
    closeCart();
    checkoutOverlay.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    if (checkoutDone) checkoutDone.focus();
  }

  // Asks the API to create a Square checkout for the cart. The API looks up its own
  // prices, so only item IDs, quantities and the tip (in cents) are sent.
  async function requestPaymentLink(customer, tip) {
    const userError = message => Object.assign(new Error(message), { userMessage: message });

    let response;
    try {
      response = await fetch(PAYMENT_LINK_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cart.map(item => ({ id: item.id, quantity: item.quantity })),
          customer,
          tip
        }),
        signal: typeof AbortSignal !== 'undefined' && AbortSignal.timeout ? AbortSignal.timeout(30000) : undefined
      });
    } catch {
      throw userError(PAYMENT_ERROR_MESSAGE);
    }

    let data = {};
    try {
      data = await response.json();
    } catch {
      data = {};
    }

    if (!response.ok) {
      throw userError(typeof data.error === 'string' && data.error ? data.error : PAYMENT_ERROR_MESSAGE);
    }

    if (!isSquareCheckoutUrl(data.url) || !Array.isArray(data.items) || !Number.isInteger(data.total)) {
      throw userError(PAYMENT_ERROR_MESSAGE);
    }

    return data;
  }

  // Sends the existing EmailJS order emails. Failures are logged but never block payment.
  // Waits briefly so the requests aren't cancelled when the customer leaves for Square.
  async function sendOrderEmails(customer, order) {
    if (typeof emailjs === 'undefined') return;

    const details = buildOrderDetails(customer, order);
    const sends = Promise.allSettled([
      emailjs.send(EMAIL_SERVICE_ID, ORDER_NOTIFICATION_TEMPLATE_ID, details),
      emailjs.send(EMAIL_SERVICE_ID, ORDER_CONFIRMATION_TEMPLATE_ID, details)
    ]).then(results => {
      results.forEach((result, index) => {
        if (result.status === 'rejected') {
          console.error(index === 0 ? 'Order notification email failed:' : 'Order confirmation email failed:', result.reason);
        }
      });
    });

    await Promise.race([sends, new Promise(resolve => setTimeout(resolve, EMAIL_WAIT_MS))]);
  }

  // The API's tip and subtotal, falling back sensibly if a field is missing.
  function orderTip(order) {
    return Number.isInteger(order.tip) && order.tip > 0 ? order.tip : 0;
  }

  function orderSubtotal(order) {
    return Number.isInteger(order.subtotal) ? order.subtotal : order.total - orderTip(order);
  }

  function showPaymentStep(order) {
    renderSummaryRows(order.items.map(item => ({
      name: item.name,
      detail: describeQuantity(item.quantity, formatCents(item.unitAmount), item.unit),
      price: formatCents(item.lineTotal)
    })), { subtotal: orderSubtotal(order), tip: orderTip(order), total: order.total });

    checkoutPayOrderNumber.textContent = order.orderNumber;
    checkoutPayLink.setAttribute('href', order.url);

    const hasQr = typeof order.qrCode === 'string' && /^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(order.qrCode);
    if (hasQr) {
      checkoutQrImage.src = order.qrCode;
    } else {
      checkoutQrImage.removeAttribute('src');
    }

    checkoutStatus.textContent = '';
    setCheckoutStep('pay', hasQr);
    checkoutPayLink.focus();
  }

  function buildOrderDetails(customer, order) {
    const orderNumber = order.orderNumber;
    const submittedAt = new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      timeZone: 'America/Chicago',
      timeZoneName: 'short'
    }).format(new Date());

    const tip = orderTip(order);
    let orderItems = order.items.map((item, index) => [
      `${index + 1}. ${item.name}`,
      `   ${describeQuantity(item.quantity, formatCents(item.unitAmount), item.unit)}`,
      `   Line total: ${formatCents(item.lineTotal)}`
    ].join('\n')).join('\n\n');
    // Listed under the items so the existing email templates show the tip without changes
    if (tip > 0) orderItems += `\n\nTip: ${formatCents(tip)}`;

    return {
      order_number: orderNumber,
      customer_name: customer.name,
      customer_email: customer.email,
      customer_phone: customer.phone,
      customer_notes: customer.notes || 'None provided',
      reply_to: customer.email,
      order_items: orderItems,
      order_subtotal: formatCents(orderSubtotal(order)),
      order_tip: formatCents(tip),
      order_total: formatCents(order.total),
      payment_method: 'Square online checkout',
      submitted_at: submittedAt,
      contact_email: CONTACT_EMAIL
    };
  }

  function formatPhoneNumber(value) {
    const digits = value.replace(/\D/g, '').slice(0, 10);

    if (digits.length < 3) return digits;
    if (digits.length === 3) return `${digits}-`;
    if (digits.length < 6) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
    if (digits.length === 6) return `${digits.slice(0, 3)}-${digits.slice(3)}-`;
    return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
  }

  async function submitOrder(event) {
    event.preventDefault();

    if (!checkoutForm || !submitOrderBtn || cart.length === 0) return;

    if (!checkoutForm.reportValidity()) return;

    const customer = {
      name: document.getElementById('checkoutName').value.trim(),
      email: document.getElementById('checkoutEmail').value.trim(),
      phone: document.getElementById('checkoutPhone').value.trim(),
      notes: document.getElementById('checkoutNotes').value.trim()
    };

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneDigits = customer.phone.replace(/\D/g, '');
    if (!customer.name || !emailPattern.test(customer.email) || phoneDigits.length !== 10) {
      checkoutStatus.textContent = 'Please enter your name, a valid email address, and a 10-digit phone number.';
      checkoutStatus.classList.add('is-error');
      return;
    }

    const tip = readTip();
    if (tip.error) {
      checkoutStatus.textContent = tip.error;
      checkoutStatus.classList.add('is-error');
      if (checkoutTip) checkoutTip.focus();
      return;
    }

    const originalButtonText = submitOrderBtn.textContent;
    checkoutSubmitting = true;
    checkoutClose.disabled = true;
    submitOrderBtn.disabled = true;
    submitOrderBtn.textContent = 'Preparing Payment...';
    checkoutStatus.textContent = 'Preparing your secure Square checkout...';
    checkoutStatus.classList.remove('is-error');

    try {
      // The cart stays saved until Square sends the customer back after paying.
      const order = await requestPaymentLink(customer, tip.cents);
      await sendOrderEmails(customer, order);
      showPaymentStep(order);
    } catch (error) {
      console.error('Checkout failed:', error);
      checkoutStatus.textContent = error && error.userMessage ? error.userMessage : PAYMENT_ERROR_MESSAGE;
      checkoutStatus.classList.add('is-error');
    } finally {
      checkoutSubmitting = false;
      checkoutClose.disabled = false;
      submitOrderBtn.disabled = false;
      submitOrderBtn.textContent = originalButtonText;
    }
  }

  // Update cart UI
  function updateCartUI() {
    const total = calculateTotal();
    const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    
    // Update badge
    if (cartBadge) {
      cartBadge.textContent = itemCount > 0 ? itemCount : '';
    }
    
    // Update total
    if (cartTotal) {
      cartTotal.textContent = `$${total.toFixed(2)}`;
    }
    
    // Update cart items
    if (cart.length === 0) {
      if (cartEmpty) cartEmpty.style.display = 'block';
      if (cartItems) cartItems.innerHTML = '';
      if (checkoutBtn) checkoutBtn.disabled = true;
    } else {
      if (cartEmpty) cartEmpty.style.display = 'none';
      if (checkoutBtn) checkoutBtn.disabled = false;
      
      if (cartItems) {
        cartItems.innerHTML = cart.map(item => `
          <div class="cart-item">
            <div class="cart-item__header">
              <span class="cart-item__name">${escapeHtml(item.name)}</span>
              <button class="cart-item__remove" data-id="${escapeHtml(item.id)}" aria-label="Remove ${escapeHtml(item.name)}">×</button>
            </div>
            <div class="cart-item__details">
              <span class="cart-item__qty">${item.quantity} × $${item.price} / ${escapeHtml(item.unit)}</span>
              <span class="cart-item__price">$${(item.price * item.quantity).toFixed(2)}</span>
            </div>
          </div>
        `).join('');
        
        // Attach remove handlers
        cartItems.querySelectorAll('.cart-item__remove').forEach(btn => {
          btn.addEventListener('click', (e) => {
            e.preventDefault();
            const id = btn.getAttribute('data-id');
            if (id) removeFromCart(id);
          });
        });
      }
    }
  }

  // Escape HTML to prevent XSS
  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  // Event listeners
  if (cartToggle) {
    cartToggle.addEventListener('click', (e) => {
      e.preventDefault();
      openCart();
    });
  }

  if (cartClose) {
    cartClose.addEventListener('click', (e) => {
      e.preventDefault();
      closeCart();
    });
  }

  // Close cart on escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && cartSidebar.classList.contains('is-open')) {
      e.preventDefault();
      closeCart();
    }
  });

  // Checkout overlay controls
  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', (e) => {
      e.preventDefault();
      openCheckout();
    });
  }

  if (checkoutClose) {
    checkoutClose.addEventListener('click', (e) => {
      e.preventDefault();
      closeCheckout();
    });
  }

  if (checkoutDone) {
    checkoutDone.addEventListener('click', (e) => {
      e.preventDefault();
      closeCheckout();
    });
  }

  if (checkoutOverlay) {
    checkoutOverlay.addEventListener('click', (e) => {
      if (e.target === checkoutOverlay) closeCheckout();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !e.defaultPrevented && checkoutOverlay && checkoutOverlay.classList.contains('is-open')) {
      e.preventDefault();
      closeCheckout();
    }
  });

  if (checkoutPhone) {
    checkoutPhone.addEventListener('input', () => {
      checkoutPhone.value = formatPhoneNumber(checkoutPhone.value);
    });
  }

  if (checkoutTip) {
    checkoutTip.addEventListener('input', () => {
      const cleaned = sanitizeTip(checkoutTip.value);
      if (cleaned !== checkoutTip.value) checkoutTip.value = cleaned;
      updateTip();
    });

    // Pressing Enter in the tip box submits the checkout form, like the other fields
    checkoutTip.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        if (checkoutForm) checkoutForm.requestSubmit();
      }
    });
  }

  if (checkoutForm) {
    checkoutForm.addEventListener('submit', submitOrder);
  }

  // Handle add to cart buttons
  document.querySelectorAll('.order-item').forEach(item => {
    const addBtn = item.querySelector('.btn-add-cart');
    const qtyInput = item.querySelector('.qty-input');
    const minusBtn = item.querySelector('.qty-btn--minus');
    const plusBtn = item.querySelector('.qty-btn--plus');
    
    if (!addBtn || !qtyInput) return;
    
    // Check if this is the wings item with size selector
    const isWings = item.classList.contains('order-item--wings');
    const sizeSelect = isWings ? item.querySelector('.size-select') : null;
    
    // Quantity controls
    if (minusBtn) {
      minusBtn.addEventListener('click', (e) => {
        e.preventDefault();
        const current = parseInt(qtyInput.value) || 1;
        if (current > 1) {
          qtyInput.value = current - 1;
        }
      });
    }
    
    if (plusBtn) {
      plusBtn.addEventListener('click', (e) => {
        e.preventDefault();
        const current = parseInt(qtyInput.value) || 1;
        const max = parseInt(qtyInput.getAttribute('max')) || 99;
        if (current < max) {
          qtyInput.value = current + 1;
        }
      });
    }
    
    // Validate input
    qtyInput.addEventListener('input', () => {
      let val = parseInt(qtyInput.value);
      const min = parseInt(qtyInput.getAttribute('min')) || 1;
      const max = parseInt(qtyInput.getAttribute('max')) || 99;
      
      if (isNaN(val) || val < min) {
        qtyInput.value = min;
      } else if (val > max) {
        qtyInput.value = max;
      }
    });
    
    // Add to cart
    addBtn.addEventListener('click', (e) => {
      e.preventDefault();
      
      let id, name, price, unit;
      const quantity = parseInt(qtyInput.value) || 1;
      
      if (isWings && sizeSelect) {
        // Handle wings with size selector
        const selectedValue = sizeSelect.value;
        const [count, priceValue] = selectedValue.split('|');
        id = `wings-${count}`;
        name = `${count} Wings`;
        price = parseFloat(priceValue);
        unit = 'order';
      } else {
        // Handle regular items
        id = item.getAttribute('data-id');
        name = item.getAttribute('data-name');
        price = parseFloat(item.getAttribute('data-price'));
        unit = item.getAttribute('data-unit');
      }
      
      if (id && name && price && unit) {
        addToCart(id, name, price, unit, quantity);
        qtyInput.value = 1; // Reset quantity
      }
    });
  });

  // Initialize
  loadCart();

  // Square redirects here after payment (?payment=success&order=...). Clear the cart,
  // show a thank-you message, and remove the query string so a refresh doesn't repeat it.
  // This page alone doesn't prove payment; confirm paid orders in the Square Dashboard.
  (function handlePaymentReturn() {
    const params = new URLSearchParams(window.location.search);
    if (params.get('payment') !== 'success') return;

    const orderNumber = (params.get('order') || '').replace(/[^A-Za-z0-9-]/g, '').slice(0, 40);
    cart = [];
    saveCart();
    updateCartUI();
    showCheckoutSuccess(orderNumber);

    if (window.history && typeof window.history.replaceState === 'function') {
      window.history.replaceState(null, '', window.location.pathname + window.location.hash);
    }
  })();
})();

// ── See-through page overlay (order online) ──────────────────────────────────
// Links to #order open the order overlay over the page instead of scrolling. #menu is an
// older address for the removed Our Menu screen, so it opens Order Online too.
// Kept below the cart code so Escape closes an open cart first (it marks the key as handled).
(function () {
  'use strict';

  const cartSidebar = document.getElementById('cartSidebar');
  const isCartOpen = () => !!cartSidebar && cartSidebar.classList.contains('is-open');

  function setupOverlay({ overlayId, closeId, hashes, keepOpenSelector, cartOnTop }) {
    const overlay  = document.getElementById(overlayId);
    const closeBtn = document.getElementById(closeId);

    if (!overlay || !closeBtn) return;

    let lastFocus = null;

    function openOverlay() {
      lastFocus = document.activeElement;
      overlay.classList.add('is-open');
      document.body.style.overflow = 'hidden';
      closeBtn.focus();
    }

    function closeOverlay() {
      overlay.classList.remove('is-open');
      document.body.style.overflow = '';
      if (lastFocus && typeof lastFocus.focus === 'function') {
        lastFocus.focus();
      }
    }

    document.querySelectorAll(hashes.map(hash => `a[href="${hash}"]`).join(', ')).forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        openOverlay();
      });
    });

    closeBtn.addEventListener('click', (e) => {
      e.preventDefault();
      closeOverlay();
    });

    // Close when clicking the see-through background (anywhere outside the cards and heading).
    // While the cart is open on top, a background click is ignored so it can't close the order screen by accident.
    overlay.addEventListener('click', (e) => {
      if (e.target.closest(keepOpenSelector)) return;
      if (cartOnTop && isCartOpen()) return;
      closeOverlay();
    });

    // Close on Escape key, unless something on top (nav overlay, cart) already handled it
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !e.defaultPrevented && overlay.classList.contains('is-open')) {
        e.preventDefault();
        closeOverlay();
      }
    });

    // Saved links such as joynerbsbbq.com/#order (or the older /#menu) open the overlay
    if (hashes.includes(window.location.hash)) {
      openOverlay();
    }
  }

  setupOverlay({
    overlayId: 'orderOverlay',
    closeId: 'orderOverlayClose',
    hashes: ['#order', '#menu'],
    keepOpenSelector: '.order-item, .order-notice, .section__eyebrow, .section__title, .page-overlay__close',
    cartOnTop: true
  });
})();

// ── Catering Contact Overlay ────────────────────────────────────────────────
(function () {
  'use strict';

  const overlay = document.getElementById('cateringContactOverlay');
  const openBtn = document.getElementById('openCateringContact');
  const closeBtn = document.getElementById('closeCateringContact');

  if (!overlay || !openBtn || !closeBtn) return;

  let lastFocus = null;

  function openOverlay() {
    lastFocus = document.activeElement;
    overlay.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  }

  function closeOverlay() {
    overlay.classList.remove('is-open');
    const anotherOverlay = document.querySelector('.page-overlay.is-open, #checkoutOverlay.is-open');
    document.body.style.overflow = anotherOverlay ? 'hidden' : '';

    if (lastFocus && typeof lastFocus.focus === 'function') {
      lastFocus.focus();
    }
  }

  openBtn.addEventListener('click', (e) => {
    e.preventDefault();
    openOverlay();
  });

  closeBtn.addEventListener('click', (e) => {
    e.preventDefault();
    closeOverlay();
  });

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeOverlay();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !e.defaultPrevented && overlay.classList.contains('is-open')) {
      e.preventDefault();
      closeOverlay();
    }
  });
})();
