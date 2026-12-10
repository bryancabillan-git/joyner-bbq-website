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
  const checkoutSummaryItems = document.getElementById('checkoutSummaryItems');
  const checkoutSummaryTotal = document.getElementById('checkoutSummaryTotal');
  const checkoutStatus = document.getElementById('checkoutStatus');
  const checkoutSuccess = document.getElementById('checkoutSuccess');
  const checkoutSuccessMessage = document.getElementById('checkoutSuccessMessage');
  const submitOrderBtn = document.getElementById('submitOrderBtn');

  const EMAIL_SERVICE_ID = 'service_yzidqnn';
  const ORDER_NOTIFICATION_TEMPLATE_ID = 'template_olimzs6';
  const ORDER_CONFIRMATION_TEMPLATE_ID = 'template_1fnpa9n';
  const CONTACT_EMAIL = 'joynerbsbbq@gmail.com';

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

  function renderCheckoutSummary() {
    if (!checkoutSummaryItems || !checkoutSummaryTotal) return;

    checkoutSummaryItems.replaceChildren();

    cart.forEach(item => {
      const row = document.createElement('div');
      row.className = 'checkout-summary__item';

      const itemMain = document.createElement('div');
      itemMain.className = 'checkout-summary__item-main';

      const name = document.createElement('span');
      name.className = 'checkout-summary__item-name';
      name.textContent = item.name;

      const detail = document.createElement('span');
      detail.className = 'checkout-summary__item-detail';
      detail.textContent = `${item.quantity} × ${formatMoney(item.price)} per ${item.unit}`;

      const linePrice = document.createElement('span');
      linePrice.className = 'checkout-summary__item-price';
      linePrice.textContent = formatMoney(item.price * item.quantity);

      itemMain.append(name, detail);
      row.append(itemMain, linePrice);
      checkoutSummaryItems.appendChild(row);
    });

    checkoutSummaryTotal.textContent = formatMoney(calculateTotal());
  }

  function restoreBodyScroll() {
    const underlyingOverlay = document.querySelector('.page-overlay.is-open, #cateringContactOverlay.is-open');
    document.body.style.overflow = underlyingOverlay ? 'hidden' : '';
  }

  function openCheckout() {
    if (!checkoutOverlay || !checkoutForm || cart.length === 0) return;

    checkoutLastFocus = document.activeElement;
    renderCheckoutSummary();
    checkoutStatus.textContent = '';
    checkoutStatus.classList.remove('is-error');
    checkoutForm.hidden = false;
    checkoutSuccess.hidden = true;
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
    checkoutForm.hidden = false;
    checkoutSuccess.hidden = true;
    checkoutStatus.textContent = '';
    checkoutStatus.classList.remove('is-error');

    if (checkoutLastFocus && typeof checkoutLastFocus.focus === 'function') {
      checkoutLastFocus.focus();
    }
  }

  function buildOrderDetails(customer) {
    const orderNumber = `JB-${Date.now().toString(36).toUpperCase()}`;
    const submittedAt = new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      timeZone: 'America/Chicago',
      timeZoneName: 'short'
    }).format(new Date());

    const orderItems = cart.map((item, index) => [
      `${index + 1}. ${item.name}`,
      `   ${item.quantity} × ${formatMoney(item.price)} per ${item.unit}`,
      `   Line total: ${formatMoney(item.price * item.quantity)}`
    ].join('\n')).join('\n\n');

    return {
      order_number: orderNumber,
      customer_name: customer.name,
      customer_email: customer.email,
      customer_phone: customer.phone,
      customer_notes: customer.notes || 'None provided',
      reply_to: customer.email,
      order_items: orderItems,
      order_total: formatMoney(calculateTotal()),
      payment_method: 'Pending — Venmo or Square (no payment submitted)',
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

    if (typeof emailjs === 'undefined') {
      checkoutStatus.textContent = `Email service is unavailable. Please email ${CONTACT_EMAIL}.`;
      checkoutStatus.classList.add('is-error');
      return;
    }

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

    const orderDetails = buildOrderDetails(customer);
    const originalButtonText = submitOrderBtn.textContent;
    checkoutSubmitting = true;
    checkoutClose.disabled = true;
    submitOrderBtn.disabled = true;
    submitOrderBtn.textContent = 'Sending Order...';
    checkoutStatus.textContent = 'Sending your order request...';
    checkoutStatus.classList.remove('is-error');

    try {
      // Send the business notification first. The cart is only cleared after this succeeds.
      await emailjs.send(EMAIL_SERVICE_ID, ORDER_NOTIFICATION_TEMPLATE_ID, orderDetails);

      let confirmationSent = true;
      try {
        await emailjs.send(EMAIL_SERVICE_ID, ORDER_CONFIRMATION_TEMPLATE_ID, orderDetails);
      } catch (confirmationError) {
        confirmationSent = false;
        console.error('Order confirmation email failed:', confirmationError);
      }

      cart = [];
      saveCart();
      updateCartUI();
      checkoutForm.hidden = true;
      checkoutSuccess.hidden = false;
      checkoutSuccessMessage.textContent = confirmationSent
        ? `Thank you, ${customer.name}. Order request ${orderDetails.order_number} was sent successfully. A confirmation was sent to ${customer.email}.`
        : `Thank you, ${customer.name}. Order request ${orderDetails.order_number} was sent to Joyner B's BBQ, but the confirmation email could not be delivered. Please save this order number and contact us if needed.`;
    } catch (error) {
      console.error('Order notification email failed:', error);
      checkoutStatus.textContent = `We could not send your order request. Your cart has been saved. Please try again or email ${CONTACT_EMAIL}.`;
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
})();

// ── See-through page overlays (food menu, order online) ─────────────────────
// Links to #menu or #order open the matching overlay over the page instead of scrolling.
// Kept below the cart code so Escape closes an open cart first (it marks the key as handled).
(function () {
  'use strict';

  const cartSidebar = document.getElementById('cartSidebar');
  const isCartOpen = () => !!cartSidebar && cartSidebar.classList.contains('is-open');

  function setupOverlay({ overlayId, closeId, hash, keepOpenSelector, cartOnTop }) {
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

    document.querySelectorAll(`a[href="${hash}"]`).forEach(link => {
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

    // Old links such as joynerbsbbq.com/#menu still open the overlay
    if (window.location.hash === hash) {
      openOverlay();
    }
  }

  setupOverlay({
    overlayId: 'foodMenu',
    closeId: 'foodMenuClose',
    hash: '#menu',
    keepOpenSelector: '.food-menu__item, .section__eyebrow, .section__title, .page-overlay__close',
    cartOnTop: false
  });

  setupOverlay({
    overlayId: 'orderOverlay',
    closeId: 'orderOverlayClose',
    hash: '#order',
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
