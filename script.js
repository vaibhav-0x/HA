/* ==========================================================================
   BrandLOL — Vanilla JavaScript Engine
   100% Local Receipt Generator, Canvas Meme Studio, Confetti & Share Helpers
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     Utility Helpers
     ------------------------------------------------------------------------ */

  const prefersReducedMotion = () =>
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function randomItem(list) {
    return list[Math.floor(Math.random() * list.length)];
  }

  function shuffle(list) {
    const arr = list.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function formatMoney(num) {
    return '$' + num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function slugify(str) {
    return (
      str
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 32) || 'brand'
    );
  }

  function formatCurrentDate() {
    const now = new Date();
    const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    return `${months[now.getMonth()]} ${String(now.getDate()).padStart(2, '0')}, ${now.getFullYear()}`;
  }

  /* ------------------------------------------------------------------------
     Toast Notifications
     ------------------------------------------------------------------------ */

  const toastContainer = document.getElementById('toast-container');

  function showToast(message, type = 'success') {
    if (!toastContainer) return;
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;

    const badge = document.createElement('span');
    badge.className = 'toast-badge';
    badge.setAttribute('aria-hidden', 'true');
    badge.textContent = type === 'error' ? '⚠️' : '😂';

    const text = document.createElement('span');
    text.textContent = message;

    toast.appendChild(badge);
    toast.appendChild(text);
    toastContainer.appendChild(toast);

    requestAnimationFrame(() => {
      toast.classList.add('show');
    });

    window.setTimeout(() => {
      toast.classList.remove('show');
      window.setTimeout(() => {
        if (toast.parentNode) {
          toast.parentNode.removeChild(toast);
        }
      }, 280);
    }, 3200);
  }

  /* ------------------------------------------------------------------------
     Clipboard & Web Share Helpers (Works on HTTPS & local file://)
     ------------------------------------------------------------------------ */

  async function copyToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (_err) {
        // Fallback below
      }
    }

    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(textarea);
      return ok;
    } catch (_err) {
      return false;
    }
  }

  async function shareContent({ title, text, url, file }) {
    if (navigator.share) {
      try {
        if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({ title, text, files: [file] });
          return 'shared';
        }
        const payload = { title, text };
        if (url && /^https?:\/\//i.test(url)) {
          payload.url = url;
        }
        await navigator.share(payload);
        return 'shared';
      } catch (err) {
        if (err && err.name === 'AbortError') {
          return 'cancelled';
        }
      }
    }

    const fallbackText = url && /^https?:\/\//i.test(url) ? `${text}\n${url}` : text;
    const copied = await copyToClipboard(fallbackText);
    return copied ? 'copied' : 'failed';
  }

  /* ------------------------------------------------------------------------
     Lightweight Canvas Confetti Engine
     ------------------------------------------------------------------------ */

  const confettiCanvas = document.getElementById('confetti-canvas');
  const confettiCtx = confettiCanvas ? confettiCanvas.getContext('2d') : null;
  let confettiParticles = [];
  let confettiFrameId = null;

  function resizeConfettiCanvas() {
    if (!confettiCanvas) return;
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  }

  function launchConfetti(originX, originY) {
    if (!confettiCanvas || !confettiCtx || prefersReducedMotion()) return;
    resizeConfettiCanvas();

    const colors = ['#facc15', '#8b5cf6', '#38f8a7', '#f472b6', '#ffffff'];
    const startX = typeof originX === 'number' ? originX : window.innerWidth * 0.5;
    const startY = typeof originY === 'number' ? originY : window.innerHeight * 0.35;

    for (let i = 0; i < 64; i++) {
      const angle = (Math.PI * 2 * i) / 64 + (Math.random() - 0.5) * 0.4;
      const speed = 4 + Math.random() * 7;
      confettiParticles.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 4,
        size: 5 + Math.random() * 6,
        color: colors[i % colors.length],
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.25,
        life: 1,
        decay: 0.012 + Math.random() * 0.01,
      });
    }

    if (!confettiFrameId) {
      confettiFrameId = requestAnimationFrame(stepConfetti);
    }
  }

  function stepConfetti() {
    if (!confettiCtx || !confettiCanvas) return;
    confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);

    confettiParticles = confettiParticles.filter((p) => p.life > 0);

    for (let i = 0; i < confettiParticles.length; i++) {
      const p = confettiParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.22;
      p.vx *= 0.99;
      p.rotation += p.vRot;
      p.life -= p.decay;

      confettiCtx.save();
      confettiCtx.globalAlpha = Math.max(0, p.life);
      confettiCtx.translate(p.x, p.y);
      confettiCtx.rotate(p.rotation);
      confettiCtx.fillStyle = p.color;
      confettiCtx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
      confettiCtx.restore();
    }

    if (confettiParticles.length > 0) {
      confettiFrameId = requestAnimationFrame(stepConfetti);
    } else {
      confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
      confettiFrameId = null;
    }
  }

  window.addEventListener('resize', resizeConfettiCanvas);
  resizeConfettiCanvas();

  /* ------------------------------------------------------------------------
     Navigation, Mobile Menu & Scroll Reveal
     ------------------------------------------------------------------------ */

  const mobileToggle = document.getElementById('mobile-menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');
  const navLinks = document.querySelectorAll('.nav-link');
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-link, .mobile-cta-btn');
  const navCreateBtn = document.getElementById('nav-create-btn');

  function setMobileMenuOpen(open) {
    if (!mobileToggle || !mobileNav) return;
    mobileToggle.setAttribute('aria-expanded', String(open));
    mobileNav.hidden = !open;
  }

  if (mobileToggle && mobileNav) {
    mobileToggle.addEventListener('click', () => {
      const isOpen = mobileToggle.getAttribute('aria-expanded') === 'true';
      setMobileMenuOpen(!isOpen);
    });

    mobileNavLinks.forEach((link) => {
      link.addEventListener('click', () => setMobileMenuOpen(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && mobileToggle.getAttribute('aria-expanded') === 'true') {
        setMobileMenuOpen(false);
        mobileToggle.focus();
      }
    });
  }

  if (navCreateBtn) {
    navCreateBtn.addEventListener('click', () => {
      window.setTimeout(() => {
        const brandInput = document.getElementById('brand-name');
        if (brandInput) brandInput.focus({ preventScroll: true });
      }, 450);
    });
  }

  // Active section highlight & scroll reveal
  const revealElements = document.querySelectorAll('.reveal');
  const trackedSections = document.querySelectorAll('section[id]');

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );

    revealElements.forEach((el) => revealObserver.observe(el));

    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            navLinks.forEach((link) => {
              link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
            });
          }
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );

    trackedSections.forEach((sec) => navObserver.observe(sec));
  } else {
    revealElements.forEach((el) => el.classList.add('is-visible'));
  }

  /* ------------------------------------------------------------------------
     Hero Interactive Sample Receipt Preview
     ------------------------------------------------------------------------ */

  const HERO_SAMPLES = [
    {
      store: 'STARBUCKS AUDIT',
      meta: 'COFFEE & FOOD · SAVAGE MODE',
      items: [
        ['1x Venti Ice Cube Cup', '$7.95'],
        ['1x Wrong Name On Cup', '$1.50'],
        ['1x Splash Of Oat Milk', '$2.25'],
        ['1x Wi-Fi Novel Writing', '$0.00'],
      ],
      total: '$11.70',
      verdict: '"Paid $11 to feel productive for 45 mins."',
    },
    {
      store: 'APPLE REALITY BILL',
      meta: 'TECH & GADGETS · BRUTAL MODE',
      items: [
        ['1x Same Phone (New Color)', '$1,199.00'],
        ['1x Courage (No Charger)', '$49.00'],
        ['1x Dongle For Your Dongle', '$39.00'],
        ['1x Polishing Cloth Pro', '$19.00'],
      ],
      total: '$1,306.00',
      verdict: '"Revolutionary camera bump. See you next fall."',
    },
    {
      store: 'DUOLINGO INVOICE',
      meta: 'STREAMING & APPS · SAVAGE MODE',
      items: [
        ['1x Passive-Aggressive Owl', '$0.00'],
        ['3x Midnight Streak Threats', '$14.99'],
        ['1x "The Bear Drinks Milk"', '$4.50'],
        ['1x Emotional Guilt Trip', '$29.00'],
      ],
      total: '$48.49',
      verdict: '"Do your Spanish lesson or the owl visits."',
    },
    {
      store: 'NETFLIX STATEMENT',
      meta: 'STREAMING · BRUTAL MODE',
      items: [
        ['45m Scrolling Home Screen', '$15.49'],
        ['1x Favorite Show Canceled', '$99.00'],
        ['1x "Are You Still Watching?"', '$4.99'],
        ['1x Password Police Fine', '$7.99'],
      ],
      total: '$127.47',
      verdict: '"Ended up rewatching a 2008 sitcom anyway."',
    },
  ];

  let heroSampleIndex = 0;
  const heroCard = document.getElementById('hero-demo-receipt');
  const heroCycleBtn = document.getElementById('hero-cycle-btn');
  const heroStoreEl = document.getElementById('hero-rcpt-store');
  const heroMetaEl = document.getElementById('hero-rcpt-meta');
  const heroItemsEl = document.getElementById('hero-rcpt-items');
  const heroTotalEl = document.getElementById('hero-rcpt-total');
  const heroVerdictEl = document.getElementById('hero-rcpt-verdict');

  function cycleHeroSample() {
    if (!heroCard || !heroStoreEl || !heroItemsEl) return;
    heroSampleIndex = (heroSampleIndex + 1) % HERO_SAMPLES.length;
    const sample = HERO_SAMPLES[heroSampleIndex];

    heroCard.classList.add('is-swapping');
    window.setTimeout(() => {
      heroStoreEl.textContent = sample.store;
      heroMetaEl.textContent = sample.meta;
      heroTotalEl.textContent = sample.total;
      heroVerdictEl.textContent = sample.verdict;

      heroItemsEl.innerHTML = '';
      sample.items.forEach(([name, price]) => {
        const li = document.createElement('li');
        const spanName = document.createElement('span');
        spanName.textContent = name;
        const spanPrice = document.createElement('span');
        spanPrice.textContent = price;
        li.appendChild(spanName);
        li.appendChild(spanPrice);
        heroItemsEl.appendChild(li);
      });

      heroCard.classList.remove('is-swapping');
    }, 150);
  }

  if (heroCard) {
    heroCard.addEventListener('click', cycleHeroSample);
    heroCard.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        cycleHeroSample();
      }
    });
  }

  if (heroCycleBtn) {
    heroCycleBtn.addEventListener('click', cycleHeroSample);
  }

  /* ------------------------------------------------------------------------
     Brand Receipt Generator — Rich Local Humor Database
     ------------------------------------------------------------------------ */

  const CATEGORY_LABELS = {
    tech: 'Tech & Gadgets',
    food: 'Coffee & Fast Food',
    fashion: 'Fashion & Streetwear',
    streaming: 'Streaming & Social',
    luxury: 'Luxury & Beauty',
    fitness: 'Fitness & Wellness',
    saas: 'SaaS & Startups',
    finance: 'Finance & Crypto',
    travel: 'Airlines & Travel',
    other: 'General Hype',
  };

  const HUMOR_META = {
    mild: {
      label: 'MILD TEASE',
      taxLabel: 'VIBE TAX (10%)',
      taxRate: 0.1,
      cashiers: ['POLITE INTERN #02', 'FRIENDLY CRITIC', 'GENTLE AUDITOR'],
      payments: [
        'PAID VIA: ENTHUSIASTIC IMPULSE BUY',
        'PAID VIA: GOOD VIBES & CARD',
        'PAID VIA: WEEKLY TREAT BUDGET',
      ],
      ratings: [
        { stars: '★★★★☆', text: 'RATING: 4.2/5 — LOVABLY PREDICTABLE' },
        { stars: '★★★★☆', text: 'RATING: 4.5/5 — HARMLESSLY EXTRA' },
        { stars: '★★★★★', text: 'RATING: 4.7/5 — CHARMINGLY OVERHYPED' },
      ],
      comments: [
        '"Honestly, we still kind of love you anyway."',
        '"A little dramatic, yet somehow worth the click."',
        '"Cute branding. Your accountant is mildly concerned."',
        '"Zero regrets, except maybe checking the bank app."',
      ],
    },
    savage: {
      label: 'SAVAGE ROAST',
      taxLabel: 'AUDACITY TAX (18%)',
      taxRate: 0.18,
      cashiers: ['SARCASM BOT #04', 'ROAST INSPECTOR', 'MARKETING REALIST'],
      payments: [
        'PAID VIA: BLIND BRAND LOYALTY',
        'PAID VIA: PEER PRESSURE PAY',
        'PAID VIA: "IT WAS ON SALE" EXCUSES',
      ],
      ratings: [
        { stars: '★★★★★', text: 'RATING: 4.9/5 — CERTIFIED REALITY CHECK' },
        { stars: '★★★★☆', text: 'RATING: 4.6/5 — PEAK MARKETING THEATRE' },
        { stars: '★★★★★', text: 'RATING: 5.0/5 — MAXIMUM AUDACITY' },
      ],
      comments: [
        '"90% branding, 10% product, 100% confident about it."',
        '"Your marketing team deserves a medal and a timeout."',
        '"Bold of you to charge extra for common sense."',
        '"Screenshot this before their PR team sees it."',
      ],
    },
    brutal: {
      label: 'ABSOLUTELY BRUTAL',
      taxLabel: 'EGO SURCHARGE (29%)',
      taxRate: 0.29,
      cashiers: ['NO-MERCY AUDITOR', 'REALITY CHECKER #99', 'BRUTAL HONESTY DEPT'],
      payments: [
        'PAID VIA: FINANCIAL POOR DECISIONS',
        'PAID VIA: RECURRING REGRET PLAN',
        'PAID VIA: UNRECOVERABLE HYPE COIN',
      ],
      ratings: [
        { stars: '★★★★★', text: 'RATING: 10/10 — EMOTIONAL DAMAGE' },
        { stars: '★☆☆☆☆', text: 'RATING: 1.2/5 — DELUSION LEVEL MAX' },
        { stars: '★★★★★', text: 'RATING: 99/100 — CERTIFIED DELULU' },
      ],
      comments: [
        '"Not a single meeting questioned this price tag, huh?"',
        '"Sold separately: actual value and your dignity."',
        '"This brand runs purely on vibes and unpaid interns."',
        '"Even the thermal printer felt bad printing this total."',
      ],
    },
  };

  // Famous brand custom easter-egg pools
  const BRAND_EASTER_EGGS = {
    apple: [
      { name: '1x Same Phone, 2mm Thinner', price: 1199.0 },
      { name: '1x Charger Sold Separately', price: 39.0 },
      { name: '1x Proprietary Dongle Adapter', price: 49.0 },
      { name: '1x "Best We Ever Made" Speech', price: 199.0 },
      { name: '1x Polishing Cloth Pro Max', price: 19.0 },
      { name: '1x Titanium Buzzword Fee', price: 150.0 },
    ],
    starbucks: [
      { name: '1x Cup Of 80% Ice Cubes', price: 7.45 },
      { name: '1x Completely Misspelled Name', price: 1.5 },
      { name: '1x Splash Of Oat Milk Tax', price: 1.95 },
      { name: '1x Seasonal Pumpkin Panic', price: 6.85 },
      { name: '1x 4-Hour Laptop Squatting', price: 0.0 },
      { name: '1x 14-Word Custom Order', price: 3.25 },
    ],
    tesla: [
      { name: '1x "Coming Next Year" Promise', price: 999.0 },
      { name: '1x Giant iPad Glued To Dash', price: 450.0 },
      { name: '1x Panel Gap Surprise Feature', price: 0.0 },
      { name: '1x Software Update At 2 AM', price: 49.99 },
      { name: '1x Fart Noise Horn Upgrade', price: 120.0 },
    ],
    netflix: [
      { name: '45m Scrolling For A Movie', price: 15.49 },
      { name: '1x Canceling Your Fav Show', price: 89.0 },
      { name: '1x "Still Watching?" Judgment', price: 4.99 },
      { name: '1x Password Sharing Fine', price: 7.99 },
      { name: '1x Price Hike Email (Again)', price: 3.0 },
    ],
    spotify: [
      { name: '1x "Shuffle" Plays Same 8 Songs', price: 11.99 },
      { name: '1x Wrapped Personality Crisis', price: 19.99 },
      { name: '1x Loud Ad About Ad-Free Tier', price: 0.0 },
      { name: '1x Podcast You Never Asked For', price: 6.5 },
      { name: '1x 2 AM Sad Playlist Algorithm', price: 14.0 },
    ],
    duolingo: [
      { name: '1x Threatening Green Owl Stare', price: 0.0 },
      { name: '3x Guilt-Trip Notifications', price: 9.99 },
      { name: '1x Streak Freeze Panic Purchase', price: 14.99 },
      { name: '1x "The Duck Eats Bread" Lesson', price: 4.5 },
      { name: '1x 11:58 PM Survival Practice', price: 19.0 },
    ],
    nike: [
      { name: '1x Swoosh Logo Markup', price: 145.0 },
      { name: '1x Lost SNKRS App Drop', price: 0.0 },
      { name: '1x Reseller Bot Convenience Fee', price: 240.0 },
      { name: '1x Dramatic Slow-Mo Ad Sweat', price: 35.0 },
      { name: '1x "Just Do It" Motivation', price: 29.99 },
    ],
    adobe: [
      { name: '1x Monthly Subscription Trap', price: 59.99 },
      { name: '1x Early Cancellation Penalty', price: 249.0 },
      { name: '1x Mandatory Cloud Popup', price: 19.0 },
      { name: '1x Unsaved File Crash Trauma', price: 99.0 },
      { name: '1x "Free Trial" Credit Card Lock', price: 29.99 },
    ],
    amazon: [
      { name: '1x Giant Box For 1 Lip Balm', price: 4.99 },
      { name: '1x 2 AM Impulse Gadget Buy', price: 37.85 },
      { name: '1x Prime Video Ads Surprise', price: 2.99 },
      { name: '1x 4.9★ Fake Review Deduction', price: 12.0 },
      { name: '1x Same-Day Regret Delivery', price: 9.99 },
    ],
    ikea: [
      { name: '1x Unpronounceable Shelf Name', price: 79.0 },
      { name: '1x Missing Wooden Dowel #7', price: 0.0 },
      { name: '1x 2-Hour Showroom Maze Escape', price: 15.0 },
      { name: '1x Swedish Meatball Recovery', price: 9.99 },
      { name: '1x Relationship Assembly Test', price: 129.0 },
    ],
    mcdonald: [
      { name: '1x Broken Ice Cream Machine', price: 0.0 },
      { name: '1x Fries Eaten On Drive Home', price: 4.89 },
      { name: '1x Missing Dipping Sauce Fee', price: 0.75 },
      { name: '1x Crispy Sprite Electroshock', price: 2.49 },
      { name: '1x Midnight Regret Combo', price: 13.49 },
    ],
    meta: [
      { name: '1x Suspiciously Accurate Ad', price: 0.0 },
      { name: '1x Metaverse Legs (Pending)', price: 299.0 },
      { name: '1x Relative Political Comment', price: 19.99 },
      { name: '1x 3-Hour Reels Time Warp', price: 45.0 },
      { name: '1x "We Value Privacy" Banner', price: 0.01 },
    ],
    ryanair: [
      { name: '1x Breathing Oxygen Surcharge', price: 18.0 },
      { name: '1x Carry-On Bag Tape Measure', price: 65.0 },
      { name: '1x Seat Next To Your Friend', price: 24.0 },
      { name: '1x Hard Landing Applause', price: 0.0 },
      { name: '1x Airport 90km From City', price: 42.0 },
    ],
    linkedin: [
      { name: '1x "Humbled To Announce" Post', price: 0.0 },
      { name: '1x Coffee Taught Me B2B Sales', price: 39.0 },
      { name: '1x Unsolicited Pitch DM', price: 14.99 },
      { name: '1x Thought Leader Buzzwords', price: 79.0 },
      { name: '1x Premium Badge Flex', price: 39.99 },
    ],
  };

  // Category-specific pools organized by humor level
  const CATEGORY_POOLS = {
    tech: {
      mild: [
        { name: '1x Sleek Matte Packaging', price: 24.0 },
        { name: '1x "Pro" Added To Product Name', price: 99.0 },
        { name: '1x Mandatory Software Update', price: 0.0 },
        { name: '1x Minimalist Keynote Slide', price: 19.99 },
        { name: '1x Slightly Faster Chip (2%)', price: 149.0 },
        { name: '1x Glowing LED Accent Strip', price: 29.5 },
      ],
      savage: [
        { name: '1x "AI-Powered" Sticker Slap', price: 199.0 },
        { name: '1x Removed Useful Port Fee', price: 79.0 },
        { name: '1x Planned Obsolescence Timer', price: 149.99 },
        { name: '1x Mandatory Account Login', price: 19.0 },
        { name: '1x Beta Feature Sold As Final', price: 89.0 },
        { name: '1x Cloud Sync Outage Drama', price: 34.5 },
      ],
      brutal: [
        { name: '1x Rebranded 2022 Hardware', price: 499.0 },
        { name: '1x Subscription To Use Buttons', price: 29.99 },
        { name: '1x 47-Page Privacy Surrender', price: 0.0 },
        { name: '1x Unfixable Glued Battery', price: 179.0 },
        { name: '1x Vaporware Demo Promise', price: 299.0 },
        { name: '1x Support Chatbot Loop Hell', price: 65.0 },
      ],
    },
    food: {
      mild: [
        { name: '1x Artisanal Word Markup', price: 4.5 },
        { name: '1x Aesthetic Cup Photo Tax', price: 2.25 },
        { name: '1x Extra Sauce Packet Negotiation', price: 0.95 },
        { name: '1x "Secret Menu" Inside Joke', price: 6.5 },
        { name: '1x Cozy Café Playlist Vibes', price: 1.75 },
        { name: '1x Slightly Lukewarm Pastry', price: 5.25 },
      ],
      savage: [
        { name: '1x Shrinkflation Mini Portion', price: 14.99 },
        { name: '1x 25% Tip Screen Stare-Down', price: 4.75 },
        { name: '1x "Craft" Tap Water Glass', price: 3.5 },
        { name: '1x Delivery Fee + Mystery Fee', price: 9.85 },
        { name: '1x Photo Looked 3x Bigger', price: 7.25 },
        { name: '1x Overpriced Avocado Smear', price: 6.0 },
      ],
      brutal: [
        { name: '1x Sad Soggy Takeout Surprise', price: 18.5 },
        { name: '1x $14 Salad Mostly Lettuce', price: 14.0 },
        { name: '1x Mandatory "Service" Mystery', price: 8.95 },
        { name: '1x Burnt Bean Artisanal Roast', price: 7.75 },
        { name: '1x Zero Napkins In Bag Penalty', price: 2.5 },
        { name: '1x Stomach Regret Warranty', price: 11.99 },
      ],
    },
    fashion: {
      mild: [
        { name: '1x Minimalist Woven Logo Tag', price: 45.0 },
        { name: '1x "Limited Drop" Countdown', price: 35.0 },
        { name: '1x Oversized Fit Confidence', price: 68.0 },
        { name: '1x Aesthetic Tote Bag Bonus', price: 18.0 },
        { name: '1x Influencer Unboxing Glow', price: 29.0 },
        { name: '1x Neutral Beige Colorway', price: 54.0 },
      ],
      savage: [
        { name: '1x Plain White Tee + Logo', price: 145.0 },
        { name: '1x Pre-Ripped Jean Holes', price: 89.0 },
        { name: '1x Artificial Scarcity Hype', price: 120.0 },
        { name: '1x Unreadable Gothic Font', price: 42.0 },
        { name: '1x Sold Out In 0.4 Seconds', price: 0.0 },
        { name: '1x Dry Clean Only Torture', price: 38.0 },
      ],
      brutal: [
        { name: '1x $4 Cotton Sold For $280', price: 276.0 },
        { name: '1x Unwearable Runway Concept', price: 490.0 },
        { name: '1x Polyester Pretending Silk', price: 135.0 },
        { name: '1x Influencer Gifted Free Tax', price: 95.0 },
        { name: '1x Zero Pockets Design Crime', price: 55.0 },
        { name: '1x Shrinks 2 Sizes First Wash', price: 79.0 },
      ],
    },
    streaming: {
      mild: [
        { name: '1x "Just One More Episode" Lie', price: 4.99 },
        { name: '1x Curated For You Algorithm', price: 9.99 },
        { name: '1x Skip Intro Button Relief', price: 1.5 },
        { name: '1x Cozy Rainy Night Binge', price: 6.99 },
        { name: '1x Auto-Play Next Trap', price: 3.99 },
        { name: '1x Year-End Stats Obsession', price: 5.0 },
      ],
      savage: [
        { name: '1x Unskippable 30s Double Ad', price: 12.99 },
        { name: '1x Endless Doomscroll Vortex', price: 19.99 },
        { name: '1x Annual "Small" Price Hike', price: 6.0 },
        { name: '1x Cliffhanger Show Canceled', price: 49.0 },
        { name: '1x Basic Plan Now Has Ads', price: 8.99 },
        { name: '1x 2 Hours Lost Before Bed', price: 15.0 },
      ],
      brutal: [
        { name: '1x Attention Span Evaporation', price: 199.0 },
        { name: '1x 9-Step Cancel Maze Quest', price: 39.99 },
        { name: '1x Rage-Bait Feed Engagement', price: 24.5 },
        { name: '1x Forgot Free Trial Renewal', price: 119.99 },
        { name: '1x 1080p Locked Behind VIP', price: 17.99 },
        { name: '1x Algorithmic Existential Dread', price: 44.0 },
      ],
    },
    luxury: {
      mild: [
        { name: '1x Heavy Magnetic Gift Box', price: 65.0 },
        { name: '1x French-Sounding Ingredient', price: 95.0 },
        { name: '1x Velvet Ribbon Presentation', price: 35.0 },
        { name: '1x Boutique Champagne Sip', price: 40.0 },
        { name: '1x Subtle Monogram Flex', price: 120.0 },
        { name: '1x Whisper-Quiet Store Vibe', price: 50.0 },
      ],
      savage: [
        { name: '1x Tiny 15ml Miracle Dropper', price: 210.0 },
        { name: '1x Judgmental Store Greeter', price: 85.0 },
        { name: '1x "Heritage" Story Padding', price: 320.0 },
        { name: '1x Gold Foil Box Worth $2', price: 140.0 },
        { name: '1x Waitlist For Paying More', price: 250.0 },
        { name: '1x Perfume Ad Making Zero Sense', price: 165.0 },
      ],
      brutal: [
        { name: '1x Same Cream, Fancy Jar', price: 380.0 },
        { name: '1x Canvas Bag Priced Like Car', price: 950.0 },
        { name: '1x Status Anxiety Surcharge', price: 420.0 },
        { name: '1x "Exclusive" Mass Production', price: 295.0 },
        { name: '1x Unpronounceable Flex Fee', price: 175.0 },
        { name: '1x Financial Recovery Counseling', price: 199.0 },
      ],
    },
    fitness: {
      mild: [
        { name: '1x Matching Athleisure Motivation', price: 64.0 },
        { name: '1x Giant Emotional Water Bottle', price: 42.0 },
        { name: '1x 5 AM Sunrise Hustle Vibe', price: 19.0 },
        { name: '1x Post-Workout Smoothie Reward', price: 12.5 },
        { name: '1x Step Counter Pride Boost', price: 9.99 },
        { name: '1x Fresh Gym Playlist Energy', price: 4.99 },
      ],
      savage: [
        { name: '1x Unused January Membership', price: 89.0 },
        { name: '1x Chalky "Birthday Cake" Whey', price: 54.99 },
        { name: '1x Unsolicited Cold Plunge Tip', price: 39.0 },
        { name: '1x Mirror Selfie Lighting Tax', price: 24.0 },
        { name: '1x $18 Green Pond Juice', price: 18.0 },
        { name: '1x Toxic Positivity Coach Yell', price: 45.0 },
      ],
      brutal: [
        { name: '1x Must Mail Letter To Cancel', price: 149.0 },
        { name: '1x Placebo Wellness Dust Tub', price: 98.0 },
        { name: '1x 10,000-Word Biohack Lecture', price: 75.0 },
        { name: '1x Annual "Maintenance" Scam', price: 59.99 },
        { name: '1x Sore Legs, Zero Abs Yet', price: 49.0 },
        { name: '1x Cult-Level Spin Class Fee', price: 112.0 },
      ],
    },
    saas: {
      mild: [
        { name: '1x Clean Dashboard Gradient', price: 29.0 },
        { name: '1x "Book A Demo" Button Hunt', price: 15.0 },
        { name: '1x Weekly Product Digest Email', price: 0.0 },
        { name: '1x Collaborative Sticky Notes', price: 19.0 },
        { name: '1x Friendly Mascot Illustration', price: 12.0 },
        { name: '1x "Synergy" Slide Mention', price: 24.0 },
      ],
      savage: [
        { name: '1x "Contact Sales" Mystery Tier', price: 499.0 },
        { name: '1x Per-Seat Tax For 1 Intern', price: 49.0 },
        { name: '1x Basic SSO Enterprise Ransom', price: 299.0 },
        { name: '1x "AI Copilot" Chatbot Pop-Up', price: 79.0 },
        { name: '1x 6-Step Onboarding Webinar', price: 35.0 },
        { name: '1x Tool Replacing 1 Spreadsheet', price: 129.0 },
      ],
      brutal: [
        { name: '1x Annual Auto-Renew Ambush', price: 899.0 },
        { name: '1x 400 Buzzwords, 2 Features', price: 249.0 },
        { name: '1x "Disrupting" Paper Clips', price: 175.0 },
        { name: '1x Export CSV Requires Pro+', price: 199.0 },
        { name: '1x Friday 5 PM Breaking Update', price: 95.0 },
        { name: '1x Founder LinkedIn Essay Tax', price: 69.0 },
      ],
    },
    finance: {
      mild: [
        { name: '1x Sleek Metal Card Clink', price: 25.0 },
        { name: '1x Confetti On $2 Deposit', price: 0.0 },
        { name: '1x Friendly Cashback Illusion', price: 14.99 },
        { name: '1x Minimalist Chart App UI', price: 9.99 },
        { name: '1x Automated Savings Pat', price: 5.0 },
        { name: '1x "Financial Freedom" Slogan', price: 19.0 },
      ],
      savage: [
        { name: '1x Hidden "Convenience" Fee', price: 29.95 },
        { name: '1x 0.01% APY Generosity', price: 0.01 },
        { name: '1x Buy High, Panic Sell Mode', price: 240.0 },
        { name: '1x Fine Print Microscope Test', price: 45.0 },
        { name: '1x "Not Financial Advice" Hedge', price: 59.0 },
        { name: '1x Overdraft Fee For Being Broke', price: 35.0 },
      ],
      brutal: [
        { name: '1x Imaginary Coin Roadmap', price: 499.0 },
        { name: '1x "Trust Me Bro" Whitepaper', price: 199.0 },
        { name: '1x 45-Min Hold Music Torture', price: 75.0 },
        { name: '1x Monthly Fee To Hold Cash', price: 24.99 },
        { name: '1x Crypto Bro Podcast Echo', price: 88.0 },
        { name: '1x Portfolio Red-Candle Shock', price: 310.0 },
      ],
    },
    travel: {
      mild: [
        { name: '1x Window Seat Cloud Photo', price: 18.0 },
        { name: '1x Tiny Biscoff Cookie Joy', price: 2.5 },
        { name: '1x Early Boarding Optimism', price: 24.0 },
        { name: '1x Scenic Delay Coffee Break', price: 7.5 },
        { name: '1x Neck Pillow Confidence', price: 19.99 },
        { name: '1x Gate Change Cardio Walk', price: 0.0 },
      ],
      savage: [
        { name: '1x Seat Selection Ransom Fee', price: 49.0 },
        { name: '1x Overhead Bin Hunger Games', price: 35.0 },
        { name: '1x 2-Inch Legroom Compression', price: 79.0 },
        { name: '1x $14 Airport Bottle Of Water', price: 14.0 },
        { name: '1x "Weather Delay" Sunny Sky', price: 65.0 },
        { name: '1x Resort Fee (No Resort)', price: 55.0 },
      ],
      brutal: [
        { name: '1x Lost Luggage World Tour', price: 299.0 },
        { name: '1x Middle Seat By Bathroom', price: 89.0 },
        { name: '1x Wi-Fi That Loads Nothing', price: 29.99 },
        { name: '1x $12 Meal Voucher Insult', price: 12.0 },
        { name: '1x Rebooking Fee > Ticket Cost', price: 340.0 },
        { name: '1x 3 AM Gate Sprint Marathon', price: 45.0 },
      ],
    },
    other: {
      mild: [
        { name: '1x Catchy Tagline Brainworm', price: 14.99 },
        { name: '1x Aesthetic Packaging Box', price: 19.5 },
        { name: '1x Friendly Mascot Energy', price: 12.0 },
        { name: '1x "New & Improved" Label', price: 22.0 },
        { name: '1x Newsletter Welcome Discount', price: 0.0 },
        { name: '1x Subtle Logo Glow-Up', price: 29.0 },
      ],
      savage: [
        { name: '1x Overworked Intern Social Post', price: 19.99 },
        { name: '1x "We Are A Family" Slogan', price: 49.0 },
        { name: '1x Rebrand Nobody Asked For', price: 149.0 },
        { name: '1x 4 Emails A Day Newsletter', price: 24.0 },
        { name: '1x Buzzword Mission Statement', price: 85.0 },
        { name: '1x Fake Urgency Countdown', price: 39.0 },
      ],
      brutal: [
        { name: '1x Pure Unfiltered Delusion', price: 199.0 },
        { name: '1x 95% Hype, 5% Substance', price: 249.0 },
        { name: '1x "Game-Changing" Normal Item', price: 129.0 },
        { name: '1x Apologies Note In Notes App', price: 0.0 },
        { name: '1x Main-Character Syndrome', price: 175.0 },
        { name: '1x Unnecessary QR Code Everywhere', price: 32.0 },
      ],
    },
  };

  // Personality keyword triggers to make custom personality inputs shine
  const PERSONALITY_KEYWORDS = [
    { match: /minimal|clean|simple|sleek/i, item: { name: '1x Empty White Space Tax', price: 89.0 } },
    { match: /overpric|expens|pricey|luxury|rich|boujee/i, item: { name: '1x Audacious Luxury Markup', price: 245.0 } },
    { match: /\bai\b|smart|future|robot|tech/i, item: { name: '1x "Powered By AI" Sticker', price: 149.0 } },
    { match: /eco|green|sustain|earth|organic|vegan/i, item: { name: '1x Paper Straw Virtue Badge', price: 18.5 } },
    { match: /chaos|chaotic|unhinged|wild|meme|loud|owl/i, item: { name: '1x Unhinged Social Media Intern', price: 42.0 } },
    { match: /cult|obsess|fan|hype|viral|tiktok/i, item: { name: '1x Cult Following Membership', price: 99.99 } },
    { match: /fast|cheap|budget|quick|discount/i, item: { name: '1x Questionable Quality Gamble', price: 9.99 } },
    { match: /coffee|caffeine|latte|matcha|oat/i, item: { name: '1x Overcaffeinated Brand Energy', price: 8.75 } },
    { match: /startup|disrupt|founder|hustle|grind/i, item: { name: '1x Pitch Deck Buzzword Salad', price: 120.0 } },
    { match: /exclusiv|limited|rare|vip|secret/i, item: { name: '1x Artificial Waitlist Drama', price: 115.0 } },
    { match: /slow|delay|cancel|late|broken/i, item: { name: '1x "We Appreciate Your Patience"', price: 39.0 } },
  ];

  // Current generated receipt state
  // Six Physical Receipt Templates (Thermal, Movie Ticket, Doctor Script, Boarding Pass, Parking Fine, Hotel Folio)
  const RECEIPT_TEMPLATES = {
    thermal: {
      name: 'Thermal Bill',
      topBand: '',
      agency: '*** BRANDLOL REALITY CHECK ***',
      brandPrefix: '',
      showRx: false,
      orderPrefix: 'BILL #',
      cashierPrefix: 'AUDITOR:',
      colLeft: 'QTY ITEM DESCRIPTION',
      colRight: 'AMOUNT',
      totalLabel: 'TOTAL DUE',
      footerNote: 'NO REFUNDS ON MARKETING HYPE.',
      specialStrip: null,
      extraStamp: null,
      canvas: {
        paper: '#faf7ef',
        ink: '#141414',
        muted: '#4b4a46',
        dash: '#8d8a80',
        border: null,
        bandBg: null,
        bandInk: null,
        accent: '#141414',
        edgeStyle: 'zigzag',
      },
    },
    ticket: {
      name: 'Movie Ticket',
      topBand: '★ BRANDLOL CINEMA · ADMIT ONE ★',
      agency: 'NOW SHOWING IN IMAX DELUSION',
      brandPrefix: 'FEATURE PRESENTATION',
      showRx: false,
      orderPrefix: 'ADMIT #',
      cashierPrefix: 'USHER:',
      colLeft: 'CONCESSIONS & AUDACITY',
      colRight: 'TICKET',
      totalLabel: 'BOX OFFICE TOTAL',
      footerNote: 'NON-REFUNDABLE AFTER OPENING CREDITS.',
      specialStrip: () => ['SCREEN: HYPE 04', 'ROW: LOL', 'SEAT: 99', 'SHOW: NOW'],
      extraStamp: null,
      canvas: {
        paper: '#fdf2ce',
        ink: '#29160b',
        muted: '#6b3216',
        dash: '#b45309',
        border: '#b91c1c',
        bandBg: '#b91c1c',
        bandInk: '#fef3c7',
        accent: '#991b1b',
        edgeStyle: 'notches',
      },
    },
    doctor: {
      name: 'Doctor Script',
      topBand: 'BRANDLOL CLINIC · MARKETING RECOVERY DEPT.',
      agency: 'OFFICIAL REALITY PRESCRIPTION',
      brandPrefix: 'PATIENT / BRAND',
      showRx: true,
      orderPrefix: 'RX #',
      cashierPrefix: 'PHYSICIAN:',
      colLeft: 'PRESCRIBED DOSAGE / ROAST',
      colRight: 'COPAY',
      totalLabel: 'CLINIC BALANCE',
      footerNote: 'TAKE TWICE DAILY WITH A GRAIN OF REALITY.',
      specialStrip: (data) => [`DIAGNOSIS: ${data.humorLabel}`, 'REFILLS: 0 (DO NOT REPEAT)'],
      extraStamp: {
        label: 'PRESCRIBING PHYSICIAN SIGNATURE',
        text: 'Dr. I. M. Honest, MD  ·  DEA #LOL-404',
      },
      canvas: {
        paper: '#f1f7fd',
        ink: '#0f2942',
        muted: '#3b5878',
        dash: '#60a5fa',
        border: '#93c5fd',
        bandBg: '#1d4ed8',
        bandInk: '#eff6ff',
        accent: '#1d4ed8',
        edgeStyle: 'rxpad',
      },
    },
    boarding: {
      name: 'Boarding Pass',
      topBand: 'BRANDLOL AIRLINES · PRIORITY BOARDING PASS',
      agency: 'FLIGHT TO REALITY CHECK',
      brandPrefix: 'PASSENGER NAME',
      showRx: false,
      orderPrefix: 'FLIGHT #',
      cashierPrefix: 'GATE AGENT:',
      colLeft: 'BAGGAGE & HIDDEN FEES',
      colRight: 'FEE',
      totalLabel: 'TOTAL FARE',
      footerNote: 'GATE CLOSES THE SECOND HYPE RUNS OUT.',
      specialStrip: 'flight',
      extraStamp: null,
      canvas: {
        paper: '#f8fafc',
        ink: '#0f172a',
        muted: '#475569',
        dash: '#64748b',
        border: '#cbd5e1',
        bandBg: '#0f2952',
        bandInk: '#ffffff',
        accent: '#f59e0b',
        edgeStyle: 'notches',
      },
    },
    citation: {
      name: 'Parking Fine',
      topBand: 'OFFICIAL MARKETING VIOLATION NOTICE',
      agency: 'DEPT. OF BRAND AUDACITY ENFORCEMENT',
      brandPrefix: 'OFFENDING BRAND',
      showRx: false,
      orderPrefix: 'CASE #',
      cashierPrefix: 'OFFICER:',
      colLeft: 'VIOLATION & OFFENSE',
      colRight: 'FINE',
      totalLabel: 'TOTAL FINE DUE',
      footerNote: 'FAILURE TO LAUGH DOUBLES THIS PENALTY.',
      specialStrip: () => ['CODE: §404-HYPE', 'ZONE: NO-DELUSION', 'PLEA: GUILTY'],
      extraStamp: {
        label: '',
        text: 'APPEAL DENIED',
      },
      canvas: {
        paper: '#fef08a',
        ink: '#111111',
        muted: '#27272a',
        dash: '#111111',
        border: '#111111',
        bandBg: '#111111',
        bandInk: '#fde047',
        accent: '#dc2626',
        edgeStyle: 'citation',
      },
    },
    hotel: {
      name: 'Hotel Folio',
      topBand: 'THE GRAND DELUSION HOTEL & SPA',
      agency: 'PRIVATE CONCIERGE CHECKOUT FOLIO',
      brandPrefix: 'DISTINGUISHED GUEST',
      showRx: false,
      orderPrefix: 'FOLIO #',
      cashierPrefix: 'CONCIERGE:',
      colLeft: 'MINIBAR & SUITE CHARGES',
      colRight: 'CHARGES',
      totalLabel: 'FOLIO BALANCE',
      footerNote: 'THANK YOU FOR OVERPAYING WITH US.',
      specialStrip: () => ['SUITE: 404', 'CHECK-OUT: OVERDUE', 'TIER: EXTRA VIP'],
      extraStamp: null,
      canvas: {
        paper: '#fcfaf2',
        ink: '#2c2416',
        muted: '#6b5a3c',
        dash: '#c9a760',
        border: '#b58b3c',
        bandBg: '#2c2416',
        bandInk: '#e9c97a',
        accent: '#b58b3c',
        edgeStyle: 'hotel',
      },
    },
  };

  // Current generated receipt state
  let currentReceiptData = null;

  function getSelectedReceiptTemplate() {
    const checked = document.querySelector('input[name="receiptTemplate"]:checked');
    return checked && RECEIPT_TEMPLATES[checked.value] ? checked.value : 'thermal';
  }

  function buildReceiptData(brandName, category, personality, humorLevel, templateId) {
    const cleanBrand = brandName.trim();
    const lowerBrand = cleanBrand.toLowerCase();
    const meta = HUMOR_META[humorLevel] || HUMOR_META.savage;
    const categoryPool = (CATEGORY_POOLS[category] || CATEGORY_POOLS.other)[humorLevel] || CATEGORY_POOLS.other.savage;
    const activeTemplateId = RECEIPT_TEMPLATES[templateId] ? templateId : getSelectedReceiptTemplate();

    const chosenItems = [];
    const usedNames = new Set();

    function addItem(item) {
      if (!usedNames.has(item.name)) {
        usedNames.add(item.name);
        chosenItems.push({ name: item.name, price: item.price });
      }
    }

    // 1. Check famous brand easter eggs
    const matchedBrandKey = Object.keys(BRAND_EASTER_EGGS).find((key) => lowerBrand.includes(key));
    if (matchedBrandKey) {
      const easterItems = shuffle(BRAND_EASTER_EGGS[matchedBrandKey]).slice(0, 3);
      easterItems.forEach(addItem);
    }

    // 2. Check optional personality keywords
    const cleanPersonality = (personality || '').trim();
    if (cleanPersonality.length > 0) {
      const matchedTraits = PERSONALITY_KEYWORDS.filter((entry) => entry.match.test(cleanPersonality));
      if (matchedTraits.length > 0) {
        shuffle(matchedTraits)
          .slice(0, 2)
          .forEach((entry) => addItem(entry.item));
      } else {
        // Turn the user's own first personality phrase into a tailored funny line item
        const snippet = cleanPersonality.split(/[,.;]+/)[0].trim().slice(0, 22);
        if (snippet) {
          const traitPrice = humorLevel === 'brutal' ? 149.0 : humorLevel === 'savage' ? 69.0 : 24.5;
          addItem({
            name: `1x "${snippet}" Energy`,
            price: traitPrice,
          });
        }
      }
    }

    // 3. Fill remaining slots up to 5 items from category + humor pool
    const shuffledCategory = shuffle(categoryPool);
    for (let i = 0; i < shuffledCategory.length && chosenItems.length < 5; i++) {
      addItem(shuffledCategory[i]);
    }

    // Calculate subtotal, humor tax, and total
    const subtotal = chosenItems.reduce((sum, item) => sum + item.price, 0);
    const taxAmount = Math.round(subtotal * meta.taxRate * 100) / 100;
    const total = subtotal + taxAmount;

    const orderNum = 'BL-' + Math.floor(1000 + Math.random() * 9000);
    const serial = `BL-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}-LOL`;
    const ratingObj = randomItem(meta.ratings);

    return {
      templateId: activeTemplateId,
      brandName: cleanBrand,
      categoryKey: category,
      categoryLabel: CATEGORY_LABELS[category] || 'General Hype',
      personality: cleanPersonality,
      humorLevel,
      humorLabel: meta.label,
      date: formatCurrentDate(),
      orderNum,
      cashier: randomItem(meta.cashiers),
      items: chosenItems,
      subtotal,
      taxLabel: meta.taxLabel,
      taxAmount,
      total,
      payment: randomItem(meta.payments),
      comment: randomItem(meta.comments),
      ratingStars: ratingObj.stars,
      ratingLabel: ratingObj.text,
      serial,
    };
  }

  /* ------------------------------------------------------------------------
     Render Multi-Template Receipt to DOM + Plain Text + PNG Export
     ------------------------------------------------------------------------ */

  const thermalReceiptEl = document.getElementById('thermal-receipt');
  const receiptTopBandEl = document.getElementById('receipt-top-band');
  const receiptAgencyTextEl = document.getElementById('receipt-agency-text');
  const receiptRxSymbolEl = document.getElementById('receipt-rx-symbol');
  const receiptBrandPrefixEl = document.getElementById('receipt-brand-prefix');
  const receiptBrandTitleEl = document.getElementById('receipt-brand-title');
  const receiptCategoryTextEl = document.getElementById('receipt-category-text');
  const receiptHumorTextEl = document.getElementById('receipt-humor-text');
  const receiptSpecialStripEl = document.getElementById('receipt-special-strip');
  const receiptDateTextEl = document.getElementById('receipt-date-text');
  const receiptOrderTextEl = document.getElementById('receipt-order-text');
  const receiptCashierTextEl = document.getElementById('receipt-cashier-text');
  const receiptColLeftEl = document.getElementById('receipt-col-left');
  const receiptColRightEl = document.getElementById('receipt-col-right');
  const receiptItemListEl = document.getElementById('receipt-item-list');
  const receiptSubtotalEl = document.getElementById('receipt-subtotal');
  const receiptTaxLabelEl = document.getElementById('receipt-tax-label');
  const receiptTaxAmountEl = document.getElementById('receipt-tax-amount');
  const receiptTotalLabelEl = document.getElementById('receipt-total-label');
  const receiptTotalAmountEl = document.getElementById('receipt-total-amount');
  const receiptPaymentTextEl = document.getElementById('receipt-payment-text');
  const receiptCommentTextEl = document.getElementById('receipt-comment-text');
  const receiptExtraStampEl = document.getElementById('receipt-extra-stamp');
  const receiptRatingStarsEl = document.getElementById('receipt-rating-stars');
  const receiptRatingLabelEl = document.getElementById('receipt-rating-label');
  const receiptSerialTextEl = document.getElementById('receipt-serial-text');
  const receiptFooterNoteEl = document.getElementById('receipt-footer-note');

  function renderReceiptToDOM(data, animate = true) {
    currentReceiptData = data;
    if (!thermalReceiptEl || !receiptItemListEl) return;

    const tpl = RECEIPT_TEMPLATES[data.templateId] || RECEIPT_TEMPLATES.thermal;
    thermalReceiptEl.setAttribute('data-template', data.templateId || 'thermal');

    // Top Band
    if (receiptTopBandEl) {
      if (tpl.topBand) {
        receiptTopBandEl.textContent = tpl.topBand;
        receiptTopBandEl.hidden = false;
      } else {
        receiptTopBandEl.textContent = '';
        receiptTopBandEl.hidden = true;
      }
    }

    if (receiptAgencyTextEl) receiptAgencyTextEl.textContent = tpl.agency;
    if (receiptRxSymbolEl) receiptRxSymbolEl.hidden = !tpl.showRx;

    if (receiptBrandPrefixEl) {
      if (tpl.brandPrefix) {
        receiptBrandPrefixEl.textContent = tpl.brandPrefix;
        receiptBrandPrefixEl.hidden = false;
      } else {
        receiptBrandPrefixEl.textContent = '';
        receiptBrandPrefixEl.hidden = true;
      }
    }

    receiptBrandTitleEl.textContent = data.brandName.toUpperCase();
    receiptCategoryTextEl.textContent = data.categoryLabel.toUpperCase();
    receiptHumorTextEl.textContent = data.humorLabel;

    // Template-specific strip (seat/row, Rx diagnosis, flight route, citation code, hotel suite)
    if (receiptSpecialStripEl) {
      receiptSpecialStripEl.innerHTML = '';
      if (tpl.specialStrip === 'flight') {
        const route = document.createElement('div');
        route.className = 'receipt-flight-route';

        const fromBox = document.createElement('div');
        const fromCode = document.createElement('span');
        fromCode.className = 'flight-code';
        fromCode.textContent = 'HYP';
        const fromSub = document.createElement('span');
        fromSub.className = 'flight-sub';
        fromSub.textContent = 'HYPE CITY';
        fromBox.appendChild(fromCode);
        fromBox.appendChild(fromSub);

        const midBox = document.createElement('div');
        midBox.style.textAlign = 'center';
        const plane = document.createElement('span');
        plane.className = 'flight-plane';
        plane.textContent = '✈';
        const gateSub = document.createElement('span');
        gateSub.className = 'flight-sub';
        gateSub.textContent = 'GATE EGO · SEAT 14B';
        midBox.appendChild(plane);
        midBox.appendChild(gateSub);

        const toBox = document.createElement('div');
        toBox.style.textAlign = 'right';
        const toCode = document.createElement('span');
        toCode.className = 'flight-code';
        toCode.textContent = 'LOL';
        const toSub = document.createElement('span');
        toSub.className = 'flight-sub';
        toSub.textContent = 'REALITY CHECK';
        toBox.appendChild(toCode);
        toBox.appendChild(toSub);

        route.appendChild(fromBox);
        route.appendChild(midBox);
        route.appendChild(toBox);
        receiptSpecialStripEl.appendChild(route);
        receiptSpecialStripEl.hidden = false;
      } else if (typeof tpl.specialStrip === 'function') {
        const tokens = tpl.specialStrip(data);
        tokens.forEach((tok) => {
          const span = document.createElement('span');
          span.textContent = tok;
          receiptSpecialStripEl.appendChild(span);
        });
        receiptSpecialStripEl.hidden = false;
      } else {
        receiptSpecialStripEl.hidden = true;
      }
    }

    receiptDateTextEl.textContent = `DATE: ${data.date}`;
    receiptOrderTextEl.textContent = `${tpl.orderPrefix}${data.orderNum}`;
    receiptCashierTextEl.textContent = `${tpl.cashierPrefix} ${data.cashier}`;
    if (receiptColLeftEl) receiptColLeftEl.textContent = tpl.colLeft;
    if (receiptColRightEl) receiptColRightEl.textContent = tpl.colRight;
    if (receiptTotalLabelEl) receiptTotalLabelEl.textContent = tpl.totalLabel;
    if (receiptFooterNoteEl) receiptFooterNoteEl.textContent = tpl.footerNote;

    receiptItemListEl.innerHTML = '';
    data.items.forEach((item) => {
      const li = document.createElement('li');
      li.className = 'receipt-item';

      const nameSpan = document.createElement('span');
      nameSpan.className = 'receipt-item-name';
      nameSpan.textContent = item.name;

      const priceSpan = document.createElement('span');
      priceSpan.className = 'receipt-item-price';
      priceSpan.textContent = formatMoney(item.price);

      li.appendChild(nameSpan);
      li.appendChild(priceSpan);
      receiptItemListEl.appendChild(li);
    });

    receiptSubtotalEl.textContent = formatMoney(data.subtotal);
    receiptTaxLabelEl.textContent = data.taxLabel;
    receiptTaxAmountEl.textContent = formatMoney(data.taxAmount);
    receiptTotalAmountEl.textContent = formatMoney(data.total);
    receiptPaymentTextEl.textContent = data.payment;
    receiptCommentTextEl.textContent = data.comment;

    // Extra Doctor Signature or Parking Citation Stamp
    if (receiptExtraStampEl) {
      receiptExtraStampEl.innerHTML = '';
      if (tpl.extraStamp) {
        if (tpl.extraStamp.label) {
          const strong = document.createElement('strong');
          strong.textContent = tpl.extraStamp.label;
          receiptExtraStampEl.appendChild(strong);
        }
        const span = document.createElement('span');
        span.textContent = tpl.extraStamp.text;
        receiptExtraStampEl.appendChild(span);
        receiptExtraStampEl.hidden = false;
      } else {
        receiptExtraStampEl.hidden = true;
      }
    }

    receiptRatingStarsEl.textContent = data.ratingStars;
    receiptRatingLabelEl.textContent = data.ratingLabel;
    receiptSerialTextEl.textContent = data.serial;

    if (animate && !prefersReducedMotion()) {
      thermalReceiptEl.classList.remove('is-printing');
      void thermalReceiptEl.offsetWidth;
      thermalReceiptEl.classList.add('is-printing');
    }
  }

  function formatReceiptPlainText(data) {
    const tpl = RECEIPT_TEMPLATES[data.templateId] || RECEIPT_TEMPLATES.thermal;
    const line = '----------------------------------------';
    const rows = data.items.map((item) => {
      const priceStr = formatMoney(item.price);
      const maxNameLen = Math.max(10, 40 - priceStr.length - 1);
      const trimmed =
        item.name.length > maxNameLen ? item.name.slice(0, maxNameLen - 1) + '…' : item.name;
      const dots = ' '.repeat(Math.max(1, 40 - trimmed.length - priceStr.length));
      return `${trimmed}${dots}${priceStr}`;
    });

    const headerLines = [
      tpl.topBand || tpl.agency,
      tpl.showRx ? `℞ PATIENT: ${data.brandName.toUpperCase()}` : data.brandName.toUpperCase(),
      `${data.categoryLabel.toUpperCase()} · ${data.humorLabel}`,
    ];

    if (tpl.specialStrip === 'flight') {
      headerLines.push('ROUTE: HYP (HYPE CITY) ✈ LOL (REALITY CHECK) · GATE EGO');
    } else if (typeof tpl.specialStrip === 'function') {
      headerLines.push(tpl.specialStrip(data).join(' · '));
    }

    headerLines.push(`DATE: ${data.date}   ${tpl.orderPrefix}${data.orderNum}`);
    headerLines.push(`${tpl.cashierPrefix} ${data.cashier}`);

    const footerLines = [
      line,
      `SUBTOTAL: ${formatMoney(data.subtotal)}`,
      `${data.taxLabel}: ${formatMoney(data.taxAmount)}`,
      `${tpl.totalLabel}: ${formatMoney(data.total)}`,
      line,
      data.payment,
      data.comment,
    ];

    if (tpl.extraStamp) {
      footerLines.push(tpl.extraStamp.text);
    }

    footerLines.push(`${data.ratingStars} ${data.ratingLabel}`);
    footerLines.push(tpl.footerNote);
    footerLines.push('Made with BrandLOL 😂');

    return [...headerLines, line, ...rows, ...footerLines].join('\n');
  }

  function downloadReceiptAsPNG(data) {
    const tpl = RECEIPT_TEMPLATES[data.templateId] || RECEIPT_TEMPLATES.thermal;
    const theme = tpl.canvas;
    const canvas = document.createElement('canvas');
    const width = 640;
    const height = 980;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Dark studio backdrop so screenshot looks sharp when shared
    const bgGrad = ctx.createLinearGradient(0, 0, width, height);
    bgGrad.addColorStop(0, '#120e24');
    bgGrad.addColorStop(1, '#090810');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    const paperX = 56;
    const paperY = 44;
    const paperW = width - 112;
    const paperH = height - 88;

    // Soft receipt shadow + paper fill
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.48)';
    ctx.shadowBlur = 30;
    ctx.shadowOffsetY = 14;
    ctx.fillStyle = theme.paper;
    ctx.fillRect(paperX, paperY, paperW, paperH);
    ctx.restore();

    // Subtle lined paper effect for Doctor's Rx Script
    if (theme.edgeStyle === 'rxpad') {
      ctx.save();
      ctx.strokeStyle = 'rgba(59, 130, 246, 0.1)';
      ctx.lineWidth = 1;
      for (let ry = paperY + 60; ry < paperY + paperH; ry += 26) {
        ctx.beginPath();
        ctx.moveTo(paperX, ry);
        ctx.lineTo(paperX + paperW, ry);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Serrated zig-zag top & bottom edges for Thermal Receipt
    if (theme.edgeStyle === 'zigzag') {
      const toothW = 16;
      const toothH = 9;
      ctx.fillStyle = theme.paper;
      for (let x = paperX; x < paperX + paperW; x += toothW) {
        const nextX = Math.min(x + toothW, paperX + paperW);
        const midX = (x + nextX) / 2;
        ctx.beginPath();
        ctx.moveTo(x, paperY);
        ctx.lineTo(midX, paperY - toothH);
        ctx.lineTo(nextX, paperY);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(x, paperY + paperH);
        ctx.lineTo(midX, paperY + paperH + toothH);
        ctx.lineTo(nextX, paperY + paperH);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Outer & inner decorative frame for ticket / hotel / citation / doctor / boarding
    if (theme.border) {
      ctx.save();
      ctx.strokeStyle = theme.border;
      ctx.lineWidth = theme.edgeStyle === 'citation' ? 4 : 2.5;
      ctx.strokeRect(paperX + 1, paperY + 1, paperW - 2, paperH - 2);
      if (theme.edgeStyle === 'hotel' || data.templateId === 'ticket') {
        ctx.lineWidth = 1.2;
        ctx.strokeRect(paperX + 8, paperY + 8, paperW - 16, paperH - 16);
      }
      ctx.restore();
    }

    const padX = paperX + 36;
    const rightX = paperX + paperW - 36;
    const centerX = width / 2;
    let y = paperY + 40;

    // Optional Top Band Banner (Movie Ticket, Doctor Script, Boarding Pass, Citation, Hotel)
    if (tpl.topBand && theme.bandBg) {
      const bandH = 44;
      ctx.fillStyle = theme.bandBg;
      ctx.fillRect(paperX, paperY, paperW, bandH);
      if (data.templateId === 'boarding') {
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(paperX, paperY + bandH - 4, paperW, 4);
      } else if (data.templateId === 'citation') {
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(paperX, paperY + bandH - 4, paperW, 4);
      }
      ctx.fillStyle = theme.bandInk || '#ffffff';
      ctx.font = 'bold 14px "JetBrains Mono", "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(tpl.topBand, centerX, paperY + bandH / 2);
      ctx.textBaseline = 'alphabetic';
      y = paperY + bandH + 30;
    }

    const drawDash = (withNotches = false) => {
      ctx.save();
      ctx.strokeStyle = theme.dash;
      ctx.lineWidth = withNotches ? 2 : 1.5;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.moveTo(padX, y);
      ctx.lineTo(rightX, y);
      ctx.stroke();
      ctx.restore();

      if (withNotches && theme.edgeStyle === 'notches') {
        ctx.save();
        ctx.fillStyle = '#0d0a1a';
        ctx.beginPath();
        ctx.arc(paperX, y, 13, -Math.PI / 2, Math.PI / 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(paperX + paperW, y, 13, Math.PI / 2, (Math.PI * 3) / 2);
        ctx.fill();
        ctx.restore();
      }
      y += 26;
    };

    // Agency line
    ctx.fillStyle = theme.muted;
    ctx.font = 'bold 13px "JetBrains Mono", "Courier New", monospace';
    ctx.textAlign = tpl.showRx ? 'left' : 'center';
    ctx.fillText(tpl.agency, tpl.showRx ? padX : centerX, y);
    y += tpl.brandPrefix ? 22 : 34;

    // Brand Title (+ Rx Symbol if Doctor Script)
    if (tpl.showRx) {
      ctx.save();
      ctx.fillStyle = '#1d4ed8';
      ctx.font = 'bold 46px Georgia, serif';
      ctx.textAlign = 'left';
      ctx.fillText('℞', padX, y + 24);
      ctx.fillStyle = theme.muted;
      ctx.font = 'bold 11px "JetBrains Mono", "Courier New", monospace';
      ctx.fillText(tpl.brandPrefix, padX + 54, y - 4);
      ctx.fillStyle = theme.ink;
      ctx.font = 'bold 26px "JetBrains Mono", "Courier New", monospace';
      ctx.fillText(data.brandName.toUpperCase().slice(0, 18), padX + 54, y + 24);
      ctx.restore();
      y += 44;
    } else {
      if (tpl.brandPrefix) {
        ctx.fillStyle = theme.muted;
        ctx.font = 'bold 11px "JetBrains Mono", "Courier New", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(tpl.brandPrefix, centerX, y);
        y += 28;
      }
      ctx.fillStyle = data.templateId === 'ticket' ? '#991b1b' : theme.ink;
      ctx.font =
        data.templateId === 'hotel'
          ? 'bold 30px Georgia, serif'
          : 'bold 30px "JetBrains Mono", "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(data.brandName.toUpperCase().slice(0, 22), centerX, y);
      y += 24;
    }

    ctx.fillStyle = theme.muted;
    ctx.font = '13px "JetBrains Mono", "Courier New", monospace';
    ctx.textAlign = tpl.showRx ? 'left' : 'center';
    ctx.fillText(`${data.categoryLabel.toUpperCase()} · ${data.humorLabel}`, tpl.showRx ? padX : centerX, y);
    y += 18;

    // Special Strip Box
    if (tpl.specialStrip === 'flight') {
      const boxY = y;
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(padX, boxY, rightX - padX, 52);
      ctx.strokeStyle = '#cbd5e1';
      ctx.strokeRect(padX, boxY, rightX - padX, 52);

      ctx.fillStyle = '#0f2952';
      ctx.font = 'bold 24px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText('HYP', padX + 14, boxY + 28);
      ctx.textAlign = 'right';
      ctx.fillText('LOL', rightX - 14, boxY + 28);

      ctx.fillStyle = '#d97706';
      ctx.font = 'bold 20px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('✈', centerX, boxY + 26);

      ctx.fillStyle = '#475569';
      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText('HYPE CITY', padX + 14, boxY + 44);
      ctx.textAlign = 'center';
      ctx.fillText('GATE EGO · SEAT 14B', centerX, boxY + 44);
      ctx.textAlign = 'right';
      ctx.fillText('REALITY CHECK', rightX - 14, boxY + 44);
      y += 72;
    } else if (typeof tpl.specialStrip === 'function') {
      const stripText = tpl.specialStrip(data).join('  ·  ');
      ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
      ctx.fillRect(padX, y, rightX - padX, 32);
      ctx.strokeStyle = theme.dash;
      ctx.lineWidth = 1;
      ctx.strokeRect(padX, y, rightX - padX, 32);
      ctx.fillStyle = theme.ink;
      ctx.font = 'bold 12px "JetBrains Mono", "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(stripText, centerX, y + 20);
      y += 50;
    } else {
      y += 12;
    }

    // Meta Row
    ctx.fillStyle = theme.muted;
    ctx.font = '12px "JetBrains Mono", "Courier New", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`DATE: ${data.date}`, padX, y);
    ctx.textAlign = 'right';
    ctx.fillText(`${tpl.orderPrefix}${data.orderNum}`, rightX, y);
    y += 20;

    ctx.textAlign = 'left';
    ctx.fillText(`${tpl.cashierPrefix} ${data.cashier}`, padX, y);
    y += 18;

    drawDash(false);

    // Column Header
    ctx.font = 'bold 12px "JetBrains Mono", "Courier New", monospace';
    ctx.fillStyle = theme.muted;
    ctx.textAlign = 'left';
    ctx.fillText(tpl.colLeft, padX, y);
    ctx.textAlign = 'right';
    ctx.fillText(tpl.colRight, rightX, y);
    y += 26;

    // Items
    ctx.font = '15px "JetBrains Mono", "Courier New", monospace';
    ctx.fillStyle = theme.ink;
    data.items.forEach((item) => {
      ctx.textAlign = 'left';
      const label = item.name.length > 31 ? item.name.slice(0, 30) + '…' : item.name;
      ctx.fillText(label, padX, y);
      ctx.font = 'bold 15px "JetBrains Mono", "Courier New", monospace';
      ctx.textAlign = 'right';
      ctx.fillText(formatMoney(item.price), rightX, y);
      ctx.font = '15px "JetBrains Mono", "Courier New", monospace';
      y += 30;
    });

    y += 4;
    drawDash(false);

    // Totals
    ctx.font = '14px "JetBrains Mono", "Courier New", monospace';
    ctx.fillStyle = theme.muted;
    ctx.textAlign = 'left';
    ctx.fillText('SUBTOTAL', padX, y);
    ctx.textAlign = 'right';
    ctx.fillText(formatMoney(data.subtotal), rightX, y);
    y += 24;

    ctx.textAlign = 'left';
    ctx.fillText(data.taxLabel, padX, y);
    ctx.textAlign = 'right';
    ctx.fillText(formatMoney(data.taxAmount), rightX, y);
    y += 30;

    ctx.fillStyle = data.templateId === 'ticket' ? '#991b1b' : theme.ink;
    ctx.font = 'bold 20px "JetBrains Mono", "Courier New", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(tpl.totalLabel, padX, y);
    ctx.textAlign = 'right';
    ctx.fillText(formatMoney(data.total), rightX, y);
    y += 22;

    // Perforation tear line (with side cutouts for Movie Ticket & Boarding Pass!)
    drawDash(true);

    // Payment & Comment
    ctx.textAlign = 'center';
    ctx.fillStyle = theme.muted;
    ctx.font = '12px "JetBrains Mono", "Courier New", monospace';
    ctx.fillText(data.payment, centerX, y);
    y += 26;

    ctx.fillStyle = theme.ink;
    ctx.font = 'italic 14px "JetBrains Mono", "Courier New", monospace';
    y = drawWrappedCenteredText(ctx, data.comment, centerX, y, paperW - 84, 21);
    y += 12;

    // Extra Doctor Signature or Parking Citation Red Stamp
    if (tpl.extraStamp) {
      if (data.templateId === 'citation') {
        ctx.save();
        ctx.translate(centerX, y + 10);
        ctx.rotate(-0.07);
        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = 3;
        ctx.strokeRect(-92, -16, 184, 32);
        ctx.fillStyle = '#dc2626';
        ctx.font = 'bold 16px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(tpl.extraStamp.text, 0, 5);
        ctx.restore();
        y += 40;
      } else {
        ctx.save();
        ctx.textAlign = 'left';
        ctx.fillStyle = '#475569';
        ctx.font = 'bold 11px "JetBrains Mono", monospace';
        ctx.fillText(tpl.extraStamp.label, padX, y + 4);
        ctx.fillStyle = '#1e3a8a';
        ctx.font = 'italic 15px Georgia, serif';
        ctx.fillText(tpl.extraStamp.text, padX, y + 24);
        ctx.strokeStyle = '#1d4ed8';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(padX, y + 32);
        ctx.lineTo(rightX, y + 32);
        ctx.stroke();
        ctx.restore();
        y += 50;
      }
    }

    ctx.textAlign = 'center';
    ctx.fillStyle = theme.ink;
    ctx.font = 'bold 17px "JetBrains Mono", "Courier New", monospace';
    ctx.fillText(data.ratingStars, centerX, y);
    y += 20;

    ctx.font = 'bold 12px "JetBrains Mono", "Courier New", monospace';
    ctx.fillText(data.ratingLabel, centerX, y);
    y += 20;

    // Barcode lines
    const barStart = padX + 48;
    const barEnd = rightX - 48;
    let bx = barStart;
    let seed = data.brandName.length * 13 + 7;
    ctx.fillStyle = theme.ink;
    while (bx < barEnd) {
      seed = (seed * 31 + 17) % 97;
      const bw = (seed % 4) + 1;
      const gap = (seed % 3) + 2;
      if (bx + bw <= barEnd) {
        ctx.fillRect(bx, y, bw, 32);
      }
      bx += bw + gap;
    }
    y += 48;

    ctx.fillStyle = theme.muted;
    ctx.font = '11px "JetBrains Mono", "Courier New", monospace';
    ctx.fillText(`${data.serial}  ·  ${tpl.footerNote}`, centerX, y);

    const link = document.createElement('a');
    link.download = `brandlol-${data.templateId}-${slugify(data.brandName)}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  }

  function drawWrappedCenteredText(ctx, text, x, startY, maxWidth, lineHeight) {
    const words = text.split(' ');
    let line = '';
    let y = startY;

    for (let i = 0; i < words.length; i++) {
      const testLine = line ? `${line} ${words[i]}` : words[i];
      if (ctx.measureText(testLine).width > maxWidth && line) {
        ctx.fillText(line, x, y);
        line = words[i];
        y += lineHeight;
      } else {
        line = testLine;
      }
    }
    if (line) {
      ctx.fillText(line, x, y);
      y += lineHeight;
    }
    return y;
  }

  /* ------------------------------------------------------------------------
     Receipt Form Wiring, Validation & Loading Animation
     ------------------------------------------------------------------------ */

  const receiptForm = document.getElementById('receipt-form');
  const brandNameInput = document.getElementById('brand-name');
  const brandNameError = document.getElementById('brand-name-error');
  const brandCategorySelect = document.getElementById('brand-category');
  const brandPersonalityInput = document.getElementById('brand-personality');
  const formFeedbackEl = document.getElementById('form-feedback');
  const generateReceiptBtn = document.getElementById('generate-receipt-btn');
  const loaderStatusText = document.getElementById('loader-status-text');

  const LOADING_QUIPS = [
    'Auditing marketing buzzwords...',
    'Calculating audacity tax...',
    'Printing official reality check...',
  ];

  let isGeneratingReceipt = false;

  function setFieldError(message) {
    if (!brandNameInput || !brandNameError) return;
    if (message) {
      brandNameInput.classList.add('is-invalid');
      brandNameInput.setAttribute('aria-invalid', 'true');
      brandNameError.textContent = message;
      brandNameError.hidden = false;
    } else {
      brandNameInput.classList.remove('is-invalid');
      brandNameInput.removeAttribute('aria-invalid');
      brandNameError.textContent = '';
      brandNameError.hidden = true;
    }
  }

  function setFormFeedback(message, type) {
    if (!formFeedbackEl) return;
    if (!message) {
      formFeedbackEl.hidden = true;
      formFeedbackEl.textContent = '';
      formFeedbackEl.className = 'form-feedback';
      return;
    }
    formFeedbackEl.textContent = message;
    formFeedbackEl.className = `form-feedback ${type}`;
    formFeedbackEl.hidden = false;
  }

  function getSelectedHumorLevel() {
    const checked = document.querySelector('input[name="humorLevel"]:checked');
    return checked ? checked.value : 'savage';
  }

  // Instant live template switching on radio selection
  const receiptTemplateRadios = document.querySelectorAll('input[name="receiptTemplate"]');
  receiptTemplateRadios.forEach((radio) => {
    radio.addEventListener('change', () => {
      if (!radio.checked || !currentReceiptData) return;
      const tplId = radio.value;
      const tpl = RECEIPT_TEMPLATES[tplId] || RECEIPT_TEMPLATES.thermal;
      currentReceiptData = { ...currentReceiptData, templateId: tplId };
      renderReceiptToDOM(currentReceiptData, true);
      showToast(`Switched receipt format to ${tpl.name}!`, 'success');
    });
  });

  function runReceiptGeneration(triggerButtonEl) {
    if (isGeneratingReceipt) return;
    const rawName = brandNameInput ? brandNameInput.value.trim() : '';

    if (!rawName) {
      setFieldError('Please enter a brand name to roast (e.g., Apple, Starbucks, or your startup).');
      setFormFeedback('Add a brand name first so our printer knows who to bill!', 'error');
      if (brandNameInput) brandNameInput.focus();
      showToast('Enter a brand name first!', 'error');
      return;
    }

    if (rawName.length < 2) {
      setFieldError('Brand name should be at least 2 characters long.');
      setFormFeedback('Give us at least 2 letters to work with!', 'error');
      if (brandNameInput) brandNameInput.focus();
      return;
    }

    setFieldError('');
    setFormFeedback('', '');

    isGeneratingReceipt = true;
    const btnLabel = generateReceiptBtn ? generateReceiptBtn.querySelector('.btn-label') : null;
    const btnLoader = generateReceiptBtn ? generateReceiptBtn.querySelector('.btn-loader') : null;

    if (generateReceiptBtn && btnLabel && btnLoader) {
      generateReceiptBtn.disabled = true;
      btnLabel.hidden = true;
      btnLoader.hidden = false;
    }

    const quipDuration = prefersReducedMotion() ? 120 : 210;
    if (loaderStatusText) loaderStatusText.textContent = LOADING_QUIPS[0];

    window.setTimeout(() => {
      if (loaderStatusText) loaderStatusText.textContent = LOADING_QUIPS[1];
    }, quipDuration);

    window.setTimeout(() => {
      if (loaderStatusText) loaderStatusText.textContent = LOADING_QUIPS[2];
    }, quipDuration * 2);

    window.setTimeout(() => {
      const category = brandCategorySelect ? brandCategorySelect.value : 'tech';
      const personality = brandPersonalityInput ? brandPersonalityInput.value : '';
      const humor = getSelectedHumorLevel();
      const templateId = getSelectedReceiptTemplate();
      const tpl = RECEIPT_TEMPLATES[templateId] || RECEIPT_TEMPLATES.thermal;

      const receipt = buildReceiptData(rawName, category, personality, humor, templateId);
      renderReceiptToDOM(receipt, true);

      if (generateReceiptBtn && btnLabel && btnLoader) {
        generateReceiptBtn.disabled = false;
        btnLabel.hidden = false;
        btnLoader.hidden = true;
      }
      isGeneratingReceipt = false;

      setFormFeedback(`Fresh ${tpl.name} (${receipt.humorLabel.toLowerCase()}) printed for ${receipt.brandName}!`, 'success');
      showToast(`${tpl.name} printed for ${receipt.brandName}! 😂`, 'success');

      // Launch confetti centered near receipt
      const targetEl = triggerButtonEl || thermalReceiptEl;
      if (targetEl) {
        const rect = targetEl.getBoundingClientRect();
        launchConfetti(rect.left + rect.width / 2, Math.max(120, Math.min(rect.top + 80, window.innerHeight * 0.6)));
      } else {
        launchConfetti();
      }
    }, quipDuration * 3);
  }

  if (brandNameInput) {
    brandNameInput.addEventListener('input', () => {
      if (brandNameInput.value.trim().length >= 2) {
        setFieldError('');
      }
    });
  }

  if (receiptForm) {
    receiptForm.addEventListener('submit', (event) => {
      event.preventDefault();
      runReceiptGeneration(thermalReceiptEl);
    });
  }

  // Quick Try Buttons (Hero + Form Presets)
  const quickBrandButtons = document.querySelectorAll('.quick-brand-btn, .preset-btn');
  quickBrandButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const brand = btn.getAttribute('data-brand') || '';
      const category = btn.getAttribute('data-category') || 'tech';
      const personality = btn.getAttribute('data-personality') || '';

      if (brandNameInput) brandNameInput.value = brand;
      if (brandCategorySelect) brandCategorySelect.value = category;
      if (brandPersonalityInput) brandPersonalityInput.value = personality;
      setFieldError('');

      const generatorSection = document.getElementById('receipt-generator');
      if (generatorSection && btn.classList.contains('quick-brand-btn')) {
        generatorSection.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      }

      runReceiptGeneration(thermalReceiptEl);
    });
  });

  // Receipt Action Buttons
  const copyReceiptBtn = document.getElementById('copy-receipt-btn');
  const downloadReceiptBtn = document.getElementById('download-receipt-btn');
  const shareReceiptBtn = document.getElementById('share-receipt-btn');
  const rerollReceiptBtn = document.getElementById('reroll-receipt-btn');

  if (copyReceiptBtn) {
    copyReceiptBtn.addEventListener('click', async () => {
      if (!currentReceiptData) return;
      const text = formatReceiptPlainText(currentReceiptData);
      const ok = await copyToClipboard(text);
      if (ok) {
        showToast('Receipt copied to clipboard! Ready to paste.', 'success');
      } else {
        showToast('Could not access clipboard. Try downloading the PNG instead.', 'error');
      }
    });
  }

  if (downloadReceiptBtn) {
    downloadReceiptBtn.addEventListener('click', () => {
      if (!currentReceiptData) return;
      const tpl = RECEIPT_TEMPLATES[currentReceiptData.templateId] || RECEIPT_TEMPLATES.thermal;
      downloadReceiptAsPNG(currentReceiptData);
      showToast(`Saved ${currentReceiptData.brandName} ${tpl.name} as PNG!`, 'success');
    });
  }

  if (shareReceiptBtn) {
    shareReceiptBtn.addEventListener('click', async () => {
      if (!currentReceiptData) return;
      const tpl = RECEIPT_TEMPLATES[currentReceiptData.templateId] || RECEIPT_TEMPLATES.thermal;
      const shareText = formatReceiptPlainText(currentReceiptData);
      const result = await shareContent({
        title: `${currentReceiptData.brandName} ${tpl.name} — BrandLOL 😂`,
        text: shareText,
        url: window.location.href,
      });

      if (result === 'shared') {
        showToast('Receipt shared! Spread the laughs.', 'success');
      } else if (result === 'copied') {
        showToast('Sharing unavailable here — receipt copied to clipboard instead!', 'success');
      } else if (result === 'failed') {
        showToast('Unable to share automatically. Use Download PNG!', 'error');
      }
    });
  }

  if (rerollReceiptBtn) {
    rerollReceiptBtn.addEventListener('click', () => {
      if (!currentReceiptData) return;
      const fresh = buildReceiptData(
        currentReceiptData.brandName,
        currentReceiptData.categoryKey,
        currentReceiptData.personality,
        currentReceiptData.humorLevel,
        getSelectedReceiptTemplate()
      );
      renderReceiptToDOM(fresh, true);
      showToast(`Fresh roast rolled for ${fresh.brandName}!`, 'success');
    });
  }

  // Initialize default sample receipt on load (without animation/confetti)
  const initialReceipt = buildReceiptData('Apple', 'tech', 'Minimalist, overpriced, courage', 'savage', 'thermal');
  if (brandNameInput) brandNameInput.value = 'Apple';
  if (brandCategorySelect) brandCategorySelect.value = 'tech';
  if (brandPersonalityInput) brandPersonalityInput.value = 'Minimalist, overpriced, courage';
  renderReceiptToDOM(initialReceipt, false);

  /* ------------------------------------------------------------------------
     Meme Generator — 8 Built-In Canvas Templates (100% Local, Zero CORS)
     ------------------------------------------------------------------------ */

  const memeCanvas = document.getElementById('meme-canvas');
  const memeCtx = memeCanvas ? memeCanvas.getContext('2d') : null;
  const templateGridEl = document.getElementById('meme-template-grid');
  const memeTopInput = document.getElementById('meme-top-text');
  const memeBottomInput = document.getElementById('meme-bottom-text');
  const memeCaptionInput = document.getElementById('meme-caption-text');
  const memeFontSizeInput = document.getElementById('meme-font-size');
  const memeFontSizeVal = document.getElementById('meme-font-size-val');
  const colorSwatches = document.querySelectorAll('.color-swatch');
  const randomMemeBtn = document.getElementById('random-meme-btn');
  const resetMemeBtn = document.getElementById('reset-meme-btn');
  const downloadMemeBtn = document.getElementById('download-meme-btn');
  const shareMemeBtn = document.getElementById('share-meme-btn');

  const memeState = {
    templateId: 'hotline',
    topText: memeTopInput ? memeTopInput.value : 'RELEASING A FINISHED PRODUCT',
    bottomText: memeBottomInput ? memeBottomInput.value : "ADDING 'AI-POWERED' TO A TOASTER",
    captionText: memeCaptionInput ? memeCaptionInput.value : 'Marketing team deserves a raise 😂',
    fontSize: 44,
    textColor: '#ffffff',
  };

  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function wrapMemeLines(ctx, text, maxWidth) {
    const clean = (text || '').trim();
    if (!clean) return [];
    const words = clean.split(/\s+/);
    const lines = [];
    let current = '';

    for (let i = 0; i < words.length; i++) {
      const candidate = current ? `${current} ${words[i]}` : words[i];
      if (ctx.measureText(candidate).width > maxWidth && current) {
        lines.push(current);
        current = words[i];
      } else {
        current = candidate;
      }
    }
    if (current) lines.push(current);
    return lines.slice(0, 4);
  }

  function drawOutlinedText(ctx, text, x, y, maxWidth, fontSize, color, align = 'center', verticalAnchor = 'middle') {
    if (!text || !text.trim()) return;
    ctx.save();
    ctx.font = `900 ${fontSize}px "Bricolage Grotesque", Impact, "Arial Black", sans-serif`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.miterLimit = 2;

    const lines = wrapMemeLines(ctx, text.toUpperCase(), maxWidth);
    const lineHeight = fontSize * 1.15;
    let startY = y;

    if (verticalAnchor === 'middle') {
      startY = y - ((lines.length - 1) * lineHeight) / 2;
    } else if (verticalAnchor === 'bottom') {
      startY = y - (lines.length - 1) * lineHeight;
    }

    ctx.strokeStyle = '#090810';
    ctx.lineWidth = Math.max(5, Math.round(fontSize * 0.16));
    ctx.fillStyle = color;

    lines.forEach((line, idx) => {
      const ly = startY + idx * lineHeight;
      ctx.strokeText(line, x, ly);
      ctx.fillText(line, x, ly);
    });
    ctx.restore();
  }

  const MEME_TEMPLATES = [
    {
      id: 'hotline',
      name: 'Hotline Roast',
      draw(ctx, w, h, state, isThumb) {
        const halfH = h / 2;
        const leftW = w * 0.42;

        // Top Panel (Nope)
        const topGrad = ctx.createLinearGradient(0, 0, leftW, halfH);
        topGrad.addColorStop(0, '#f43f5e');
        topGrad.addColorStop(1, '#fb923c');
        ctx.fillStyle = topGrad;
        ctx.fillRect(0, 0, leftW, halfH);

        // Top Right Text Box
        ctx.fillStyle = '#18142a';
        ctx.fillRect(leftW, 0, w - leftW, halfH);

        // Bottom Panel (Yes!)
        const botGrad = ctx.createLinearGradient(0, halfH, leftW, h);
        botGrad.addColorStop(0, '#7c3aed');
        botGrad.addColorStop(1, '#10b981');
        ctx.fillStyle = botGrad;
        ctx.fillRect(0, halfH, leftW, halfH);

        // Bottom Right Text Box
        ctx.fillStyle = '#100d1e';
        ctx.fillRect(leftW, halfH, w - leftW, halfH);

        // Crisp Panel Dividers
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = isThumb ? 3 : 6;
        ctx.beginPath();
        ctx.moveTo(0, halfH);
        ctx.lineTo(w, halfH);
        ctx.moveTo(leftW, 0);
        ctx.lineTo(leftW, h);
        ctx.stroke();

        // Expressive Reaction Badges
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `${Math.round(h * 0.16)}px system-ui, sans-serif`;
        ctx.fillText('🙅‍♂️', leftW * 0.5, halfH * 0.44);
        ctx.fillText('👉😎', leftW * 0.5, halfH + halfH * 0.44);

        ctx.font = `800 ${Math.round(h * 0.048)}px "Bricolage Grotesque", sans-serif`;
        ctx.fillStyle = '#ffffff';
        ctx.fillText('HARD PASS', leftW * 0.5, halfH * 0.78);
        ctx.fillText('BRAND GENIUS', leftW * 0.5, halfH + halfH * 0.78);

        if (!isThumb) {
          const textX = leftW + (w - leftW) / 2;
          const textW = w - leftW - 54;
          drawOutlinedText(ctx, state.topText, textX, halfH * 0.5, textW, state.fontSize * 0.88, state.textColor);
          drawOutlinedText(ctx, state.bottomText, textX, halfH + halfH * 0.5, textW, state.fontSize * 0.88, state.textColor);
        }
      },
    },
    {
      id: 'buttons',
      name: 'Two Red Buttons',
      draw(ctx, w, h, state, isThumb) {
        // Metallic Dashboard Background
        const bg = ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, '#1e293b');
        bg.addColorStop(0.58, '#0f172a');
        bg.addColorStop(1, '#1e1b4b');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        // Console Plate
        ctx.fillStyle = '#334155';
        drawRoundedRect(ctx, w * 0.07, h * 0.1, w * 0.86, h * 0.46, 24);
        ctx.fill();
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = isThumb ? 2 : 4;
        ctx.stroke();

        // Two Glossy Red Buttons
        const btnPositions = [w * 0.3, w * 0.7];
        btnPositions.forEach((bx) => {
          // Base bezel
          ctx.fillStyle = '#0f172a';
          ctx.beginPath();
          ctx.ellipse(bx, h * 0.38, w * 0.15, h * 0.09, 0, 0, Math.PI * 2);
          ctx.fill();
          // Red button body
          const btnGrad = ctx.createRadialGradient(bx - 12, h * 0.31, 6, bx, h * 0.34, w * 0.14);
          btnGrad.addColorStop(0, '#fb7185');
          btnGrad.addColorStop(0.55, '#ef4444');
          btnGrad.addColorStop(1, '#991b1b');
          ctx.fillStyle = btnGrad;
          ctx.beginPath();
          ctx.ellipse(bx, h * 0.34, w * 0.125, h * 0.075, 0, 0, Math.PI * 2);
          ctx.fill();
        });

        // Sweating CMO character bottom half
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `${Math.round(h * 0.22)}px system-ui, sans-serif`;
        ctx.fillText('😰', w * 0.5, h * 0.78);

        if (!isThumb) {
          drawOutlinedText(ctx, state.topText, w * 0.3, h * 0.2, w * 0.36, state.fontSize * 0.62, state.textColor);
          drawOutlinedText(ctx, state.bottomText, w * 0.7, h * 0.2, w * 0.36, state.fontSize * 0.62, state.textColor);
        }
      },
    },
    {
      id: 'fine',
      name: 'This Is Fine PR',
      draw(ctx, w, h, state, isThumb) {
        // Warm fiery PR crisis room
        const bg = ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, '#7c2d12');
        bg.addColorStop(0.55, '#ea580c');
        bg.addColorStop(1, '#facc15');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        // Stylized Cartoon Flames
        const flameColors = ['#dc2626', '#f97316', '#fde047'];
        for (let layer = 0; layer < 3; layer++) {
          ctx.fillStyle = flameColors[layer];
          ctx.beginPath();
          ctx.moveTo(0, h);
          const peaks = 7 + layer * 2;
          const baseH = h * (0.42 + layer * 0.13);
          for (let i = 0; i <= peaks; i++) {
            const px = (w / peaks) * i;
            const py = i % 2 === 0 ? baseH : baseH - h * (0.14 - layer * 0.025);
            ctx.quadraticCurveTo(px - w / (peaks * 2), py - 18, px, py);
          }
          ctx.lineTo(w, h);
          ctx.closePath();
          ctx.fill();
        }

        // Calm Table & Mug Centerpiece
        ctx.fillStyle = '#451a03';
        ctx.fillRect(w * 0.22, h * 0.68, w * 0.56, h * 0.07);

        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `${Math.round(h * 0.21)}px system-ui, sans-serif`;
        ctx.fillText('☕🙂', w * 0.5, h * 0.53);

        if (!isThumb) {
          drawOutlinedText(ctx, state.topText, w * 0.5, h * 0.14, w - 72, state.fontSize, state.textColor, 'center', 'top');
          drawOutlinedText(ctx, state.bottomText, w * 0.5, h * 0.88, w - 72, state.fontSize, state.textColor, 'center', 'bottom');
        }
      },
    },
    {
      id: 'stonks',
      name: 'Brand Stonks',
      draw(ctx, w, h, state, isThumb) {
        const bg = ctx.createLinearGradient(0, 0, w, h);
        bg.addColorStop(0, '#07112b');
        bg.addColorStop(0.6, '#131d47');
        bg.addColorStop(1, '#092c38');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        // Retro Perspective Grid
        ctx.strokeStyle = 'rgba(56, 248, 167, 0.18)';
        ctx.lineWidth = 1.5;
        for (let gx = 0; gx <= w; gx += w / 10) {
          ctx.beginPath();
          ctx.moveTo(gx, 0);
          ctx.lineTo(gx, h);
          ctx.stroke();
        }
        for (let gy = 0; gy <= h; gy += h / 8) {
          ctx.beginPath();
          ctx.moveTo(0, gy);
          ctx.lineTo(w, gy);
          ctx.stroke();
        }

        // Glowing Rising Chart Line
        ctx.save();
        ctx.strokeStyle = '#38f8a7';
        ctx.shadowColor = '#38f8a7';
        ctx.shadowBlur = isThumb ? 4 : 18;
        ctx.lineWidth = isThumb ? 4 : 10;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(w * 0.08, h * 0.74);
        ctx.lineTo(w * 0.28, h * 0.64);
        ctx.lineTo(w * 0.42, h * 0.7);
        ctx.lineTo(w * 0.64, h * 0.44);
        ctx.lineTo(w * 0.86, h * 0.24);
        ctx.stroke();

        // Arrowhead
        ctx.fillStyle = '#38f8a7';
        ctx.beginPath();
        ctx.moveTo(w * 0.9, h * 0.2);
        ctx.lineTo(w * 0.8, h * 0.22);
        ctx.lineTo(w * 0.87, h * 0.32);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // STONKS Stamp
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `${Math.round(h * 0.16)}px system-ui, sans-serif`;
        ctx.fillText('📈🤑', w * 0.26, h * 0.42);

        if (!isThumb) {
          drawOutlinedText(ctx, state.topText, w * 0.5, h * 0.12, w - 72, state.fontSize, state.textColor, 'center', 'top');
          drawOutlinedText(ctx, state.bottomText, w * 0.5, h * 0.88, w - 72, state.fontSize, state.textColor, 'center', 'bottom');
        }
      },
    },
    {
      id: 'galaxy',
      name: 'Galaxy Brain',
      draw(ctx, w, h, state, isThumb) {
        const halfH = h / 2;
        const rightW = w * 0.42;
        const leftW = w - rightW;

        // Top Left & Right (Tiny Brain)
        ctx.fillStyle = '#181825';
        ctx.fillRect(0, 0, leftW, halfH);
        const dimGrad = ctx.createRadialGradient(leftW + rightW * 0.5, halfH * 0.5, 8, leftW + rightW * 0.5, halfH * 0.5, rightW * 0.6);
        dimGrad.addColorStop(0, '#475569');
        dimGrad.addColorStop(1, '#0f172a');
        ctx.fillStyle = dimGrad;
        ctx.fillRect(leftW, 0, rightW, halfH);

        // Bottom Left & Right (Cosmic Galaxy Brain)
        ctx.fillStyle = '#0e0a1f';
        ctx.fillRect(0, halfH, leftW, halfH);
        const cosmicGrad = ctx.createRadialGradient(leftW + rightW * 0.5, halfH + halfH * 0.5, 10, leftW + rightW * 0.5, halfH + halfH * 0.5, rightW * 0.68);
        cosmicGrad.addColorStop(0, '#fef08a');
        cosmicGrad.addColorStop(0.35, '#a855f7');
        cosmicGrad.addColorStop(0.7, '#2563eb');
        cosmicGrad.addColorStop(1, '#090810');
        ctx.fillStyle = cosmicGrad;
        ctx.fillRect(leftW, halfH, rightW, halfH);

        // Cosmic Rays on bottom right
        ctx.save();
        ctx.strokeStyle = 'rgba(255,255,255,0.35)';
        ctx.lineWidth = isThumb ? 1 : 2.5;
        const cx = leftW + rightW * 0.5;
        const cy = halfH + halfH * 0.5;
        for (let a = 0; a < 12; a++) {
          const rad = (Math.PI * 2 * a) / 12;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(rad) * 18, cy + Math.sin(rad) * 18);
          ctx.lineTo(cx + Math.cos(rad) * (rightW * 0.45), cy + Math.sin(rad) * (halfH * 0.45));
          ctx.stroke();
        }
        ctx.restore();

        // Borders
        ctx.strokeStyle = '#a78bfa';
        ctx.lineWidth = isThumb ? 2 : 5;
        ctx.beginPath();
        ctx.moveTo(0, halfH);
        ctx.lineTo(w, halfH);
        ctx.moveTo(leftW, 0);
        ctx.lineTo(leftW, h);
        ctx.stroke();

        // Icons
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `${Math.round(h * 0.14)}px system-ui, sans-serif`;
        ctx.fillText('🧠', cx, halfH * 0.5);
        ctx.font = `${Math.round(h * 0.18)}px system-ui, sans-serif`;
        ctx.fillText('🤯✨', cx, cy);

        if (!isThumb) {
          drawOutlinedText(ctx, state.topText, leftW * 0.5, halfH * 0.5, leftW - 50, state.fontSize * 0.85, state.textColor);
          drawOutlinedText(ctx, state.bottomText, leftW * 0.5, halfH + halfH * 0.5, leftW - 50, state.fontSize * 0.85, state.textColor);
        }
      },
    },
    {
      id: 'changemind',
      name: 'Change My Mind',
      draw(ctx, w, h, state, isThumb) {
        // Sunny Park Backdrop
        const sky = ctx.createLinearGradient(0, 0, 0, h);
        sky.addColorStop(0, '#38bdf8');
        sky.addColorStop(0.55, '#bae6fd');
        sky.addColorStop(0.55, '#4ade80');
        sky.addColorStop(1, '#166534');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, w, h);

        // Smug Host Behind Table
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `${Math.round(h * 0.18)}px system-ui, sans-serif`;
        ctx.fillText('😏☕', w * 0.5, h * 0.29);

        // Table Top
        ctx.fillStyle = '#334155';
        ctx.fillRect(w * 0.1, h * 0.42, w * 0.8, h * 0.07);

        // Giant White Poster Banner
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.3)';
        ctx.shadowBlur = 18;
        ctx.fillStyle = '#faf7ef';
        drawRoundedRect(ctx, w * 0.12, h * 0.48, w * 0.76, h * 0.42, 12);
        ctx.fill();
        ctx.restore();

        // Poster border & footer strip
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = isThumb ? 2 : 5;
        drawRoundedRect(ctx, w * 0.12, h * 0.48, w * 0.76, h * 0.42, 12);
        ctx.stroke();

        ctx.fillStyle = '#1e293b';
        ctx.font = `900 ${Math.round(h * 0.042)}px "Bricolage Grotesque", sans-serif`;
        ctx.fillText('CHANGE MY MIND', w * 0.5, h * 0.84);

        if (!isThumb) {
          const posterText = [state.topText, state.bottomText].filter(Boolean).join(' — ');
          ctx.save();
          ctx.fillStyle = '#0f172a';
          const sz = Math.round(state.fontSize * 0.76);
          ctx.font = `800 ${sz}px "Bricolage Grotesque", sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          const lines = wrapMemeLines(ctx, posterText, w * 0.66);
          const lh = sz * 1.18;
          const startY = h * 0.64 - ((lines.length - 1) * lh) / 2;
          lines.forEach((line, idx) => {
            ctx.fillText(line, w * 0.5, startY + idx * lh);
          });
          ctx.restore();
        }
      },
    },
    {
      id: 'breaking',
      name: 'Breaking News',
      draw(ctx, w, h, state, isThumb) {
        // TV News Studio Gradient
        const studio = ctx.createLinearGradient(0, 0, w, h);
        studio.addColorStop(0, '#1e1b4b');
        studio.addColorStop(0.5, '#312e81');
        studio.addColorStop(1, '#0f172a');
        ctx.fillStyle = studio;
        ctx.fillRect(0, 0, w, h);

        // Studio Globe Rings
        ctx.strokeStyle = 'rgba(167, 139, 250, 0.2)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.36, h * 0.24, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(w * 0.5, h * 0.36, h * 0.24, h * 0.1, 0, 0, Math.PI * 2);
        ctx.stroke();

        // LIVE Badge
        ctx.fillStyle = '#ef4444';
        drawRoundedRect(ctx, w * 0.05, h * 0.06, w * 0.16, h * 0.07, 6);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `800 ${Math.round(h * 0.036)}px "Plus Jakarta Sans", sans-serif`;
        ctx.fillText('LIVE', w * 0.13, h * 0.095);

        // News Anchor Emoji
        ctx.font = `${Math.round(h * 0.22)}px system-ui, sans-serif`;
        ctx.fillText('🎙️😳', w * 0.5, h * 0.36);

        // Red BREAKING NEWS Banner
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(0, h * 0.62, w, h * 0.11);
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'left';
        ctx.font = `900 ${Math.round(h * 0.056)}px "Bricolage Grotesque", sans-serif`;
        ctx.fillText('BREAKING BRAND NEWS', w * 0.05, h * 0.676);

        // White Headline Ticker Band
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(0, h * 0.73, w, h * 0.2);

        // Yellow Ticker Footnote
        ctx.fillStyle = '#facc15';
        ctx.fillRect(0, h * 0.93, w, h * 0.07);

        if (!isThumb) {
          drawOutlinedText(ctx, state.topText, w * 0.5, h * 0.16, w - 80, state.fontSize * 0.84, state.textColor);
          ctx.save();
          ctx.fillStyle = '#0f172a';
          const sz = Math.round(state.fontSize * 0.72);
          ctx.font = `800 ${sz}px "Bricolage Grotesque", sans-serif`;
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          const lines = wrapMemeLines(ctx, (state.bottomText || '').toUpperCase(), w * 0.88).slice(0, 2);
          const lh = sz * 1.12;
          const startY = h * 0.83 - ((lines.length - 1) * lh) / 2;
          lines.forEach((line, i) => ctx.fillText(line, w * 0.05, startY + i * lh));
          ctx.restore();
        }
      },
    },
    {
      id: 'distracted',
      name: 'Distracted Brand',
      draw(ctx, w, h, state, isThumb) {
        // Vibrant Pop-Art 3-Zone Street Backdrop
        ctx.fillStyle = '#1e1b4b';
        ctx.fillRect(0, 0, w, h);

        // Left Spotlight (Shiny Buzzword)
        ctx.fillStyle = '#ec4899';
        ctx.fillRect(0, 0, w * 0.34, h);
        // Center Spotlight (The Brand)
        ctx.fillStyle = '#8b5cf6';
        ctx.fillRect(w * 0.34, 0, w * 0.32, h);
        // Right Spotlight (Loyal Customers)
        ctx.fillStyle = '#334155';
        ctx.fillRect(w * 0.66, 0, w * 0.34, h);

        // Crisp Panel Dividers
        ctx.strokeStyle = '#090810';
        ctx.lineWidth = isThumb ? 2 : 6;
        ctx.beginPath();
        ctx.moveTo(w * 0.34, 0);
        ctx.lineTo(w * 0.34, h);
        ctx.moveTo(w * 0.66, 0);
        ctx.lineTo(w * 0.66, h);
        ctx.stroke();

        // Characters
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `${Math.round(h * 0.19)}px system-ui, sans-serif`;
        ctx.fillText('✨🤖', w * 0.17, h * 0.5);
        ctx.fillText('😍👀', w * 0.5, h * 0.5);
        ctx.fillText('😒💔', w * 0.83, h * 0.5);

        ctx.fillStyle = '#ffffff';
        ctx.font = `800 ${Math.round(h * 0.036)}px "Bricolage Grotesque", sans-serif`;
        ctx.fillText('SHINY HYPE', w * 0.17, h * 0.68);
        ctx.fillText('THE BRAND', w * 0.5, h * 0.68);
        ctx.fillText('ACTUAL USERS', w * 0.83, h * 0.68);

        if (!isThumb) {
          drawOutlinedText(ctx, state.topText, w * 0.5, h * 0.13, w - 72, state.fontSize * 0.92, state.textColor, 'center', 'top');
          drawOutlinedText(ctx, state.bottomText, w * 0.5, h * 0.88, w - 72, state.fontSize * 0.92, state.textColor, 'center', 'bottom');
        }
      },
    },
  ];

  const RANDOM_MEME_CAPTIONS = [
    {
      templateId: 'hotline',
      top: 'FIXING THE BUG USERS REPORTED',
      bottom: 'CHANGING THE LOGO FONT BY 1PX',
      caption: 'Q4 Rebrand Complete 😂',
    },
    {
      templateId: 'buttons',
      top: 'RAISE PRICES BY 30%',
      bottom: 'SHRINK THE PACKAGE BY 30%',
      caption: 'Why not both? — Every Brand',
    },
    {
      templateId: 'fine',
      top: 'CUSTOMER SUPPORT INBOX AT 9,999',
      bottom: 'POSTING A FUNNY TIKTOK INSTEAD',
      caption: 'PR Crisis Management 101 🔥',
    },
    {
      templateId: 'stonks',
      top: 'PUTS "ARTISANAL" ON TAP WATER',
      bottom: 'CHARGES $9.50 PER BOTTLE',
      caption: 'Brand Strategy Masterclass 📈',
    },
    {
      templateId: 'galaxy',
      top: 'SELLING A GOOD PRODUCT ONCE',
      bottom: 'TURN A HEATED SEAT INTO A SUBSCRIPTION',
      caption: 'Recurring Revenue Mindset 🤯',
    },
    {
      templateId: 'changemind',
      top: '90% OF "LIMITED EDITIONS"',
      bottom: 'WILL RESTOCK NEXT TUESDAY',
      caption: 'FOMO Marketing Exposed',
    },
    {
      templateId: 'breaking',
      top: 'BRAND REMOVES FREE FEATURE',
      bottom: 'RELAUNCHES IT AS "PRO+" FOR $19/MONTH',
      caption: 'Live from Marketing HQ 🎙️',
    },
    {
      templateId: 'distracted',
      top: 'EXISTING LOYAL CUSTOMERS',
      bottom: 'NEW USERS GETTING 50% OFF',
      caption: 'Every Telecom & Streaming App',
    },
    {
      templateId: 'hotline',
      top: 'SHOWING THE ACTUAL PRICE',
      bottom: '"CONTACT SALES FOR CUSTOM QUOTE"',
      caption: 'B2B SaaS Energy 💀',
    },
    {
      templateId: 'fine',
      top: 'FREE TRIAL RENEWED AT 3:01 AM',
      bottom: 'CANCEL BUTTON HIDDEN IN 7 MENUS',
      caption: 'Unsubscribe Boss Fight',
    },
    {
      templateId: 'stonks',
      top: 'REMOVES CHARGER FROM THE BOX',
      bottom: 'CALLS IT COURAGE AND SAVING TREES',
      caption: 'Peak Corporate Spin 😂',
    },
    {
      templateId: 'buttons',
      top: 'SEND 4 PROMO EMAILS TODAY',
      bottom: 'SEND "WE MISS YOU" AFTER 2 HOURS',
      caption: 'Clingy Newsletter Energy',
    },
  ];

  let lastRandomMemeIndex = -1;

  function renderMemeCanvas() {
    if (!memeCanvas || !memeCtx) return;
    const w = memeCanvas.width;
    const h = memeCanvas.height;

    memeCtx.clearRect(0, 0, w, h);

    const template =
      MEME_TEMPLATES.find((t) => t.id === memeState.templateId) || MEME_TEMPLATES[0];

    template.draw(memeCtx, w, h, memeState, false);

    // Optional Extra Caption / Punchline Tag pill at bottom-left
    const extra = (memeState.captionText || '').trim();
    if (extra) {
      memeCtx.save();
      memeCtx.font = '700 20px "Plus Jakarta Sans", system-ui, sans-serif';
      const padX = 16;
      const metrics = memeCtx.measureText(extra);
      const boxW = Math.min(w - 200, metrics.width + padX * 2);
      const boxH = 38;
      const bx = 18;
      const by = h - boxH - 16;

      memeCtx.fillStyle = 'rgba(9, 8, 16, 0.82)';
      drawRoundedRect(memeCtx, bx, by, boxW, boxH, 10);
      memeCtx.fill();
      memeCtx.strokeStyle = 'rgba(250, 204, 21, 0.7)';
      memeCtx.lineWidth = 1.5;
      memeCtx.stroke();

      memeCtx.fillStyle = '#fde047';
      memeCtx.textAlign = 'left';
      memeCtx.textBaseline = 'middle';
      memeCtx.fillText(extra, bx + padX, by + boxH / 2, boxW - padX * 2);
      memeCtx.restore();
    }

    // Subtle BrandLOL Watermark (bottom-right)
    memeCtx.save();
    memeCtx.font = '800 18px "Bricolage Grotesque", system-ui, sans-serif';
    memeCtx.fillStyle = 'rgba(9, 8, 16, 0.74)';
    drawRoundedRect(memeCtx, w - 154, h - 46, 138, 30, 8);
    memeCtx.fill();
    memeCtx.fillStyle = '#ffffff';
    memeCtx.textAlign = 'center';
    memeCtx.textBaseline = 'middle';
    memeCtx.fillText('BrandLOL 😂', w - 85, h - 31);
    memeCtx.restore();
  }

  function buildTemplateGrid() {
    if (!templateGridEl) return;
    templateGridEl.innerHTML = '';

    MEME_TEMPLATES.forEach((tpl) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `template-card${tpl.id === memeState.templateId ? ' active' : ''}`;
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', String(tpl.id === memeState.templateId));
      btn.setAttribute('data-template-id', tpl.id);

      const thumbCanvas = document.createElement('canvas');
      thumbCanvas.className = 'template-thumb';
      thumbCanvas.width = 160;
      thumbCanvas.height = 128;
      const tCtx = thumbCanvas.getContext('2d');
      if (tCtx) {
        tpl.draw(tCtx, 160, 128, memeState, true);
      }

      const title = document.createElement('span');
      title.className = 'template-title';
      title.textContent = tpl.name;

      btn.appendChild(thumbCanvas);
      btn.appendChild(title);

      btn.addEventListener('click', () => {
        memeState.templateId = tpl.id;
        updateTemplateSelectionUI();
        renderMemeCanvas();
      });

      templateGridEl.appendChild(btn);
    });
  }

  function updateTemplateSelectionUI() {
    if (!templateGridEl) return;
    const cards = templateGridEl.querySelectorAll('.template-card');
    cards.forEach((card) => {
      const isSelected = card.getAttribute('data-template-id') === memeState.templateId;
      card.classList.toggle('active', isSelected);
      card.setAttribute('aria-checked', String(isSelected));
    });
  }

  // Bind Meme Controls
  if (memeTopInput) {
    memeTopInput.addEventListener('input', () => {
      memeState.topText = memeTopInput.value;
      renderMemeCanvas();
    });
  }

  if (memeBottomInput) {
    memeBottomInput.addEventListener('input', () => {
      memeState.bottomText = memeBottomInput.value;
      renderMemeCanvas();
    });
  }

  if (memeCaptionInput) {
    memeCaptionInput.addEventListener('input', () => {
      memeState.captionText = memeCaptionInput.value;
      renderMemeCanvas();
    });
  }

  if (memeFontSizeInput) {
    memeFontSizeInput.addEventListener('input', () => {
      memeState.fontSize = Number(memeFontSizeInput.value) || 44;
      if (memeFontSizeVal) memeFontSizeVal.textContent = String(memeState.fontSize);
      renderMemeCanvas();
    });
  }

  colorSwatches.forEach((swatch) => {
    swatch.addEventListener('click', () => {
      const chosenColor = swatch.getAttribute('data-color') || '#ffffff';
      memeState.textColor = chosenColor;
      colorSwatches.forEach((s) => s.classList.toggle('active', s === swatch));
      renderMemeCanvas();
    });
  });

  if (randomMemeBtn) {
    randomMemeBtn.addEventListener('click', () => {
      let nextIdx = Math.floor(Math.random() * RANDOM_MEME_CAPTIONS.length);
      if (nextIdx === lastRandomMemeIndex) {
        nextIdx = (nextIdx + 1) % RANDOM_MEME_CAPTIONS.length;
      }
      lastRandomMemeIndex = nextIdx;

      const pick = RANDOM_MEME_CAPTIONS[nextIdx];
      memeState.templateId = pick.templateId;
      memeState.topText = pick.top;
      memeState.bottomText = pick.bottom;
      memeState.captionText = pick.caption;

      if (memeTopInput) memeTopInput.value = pick.top;
      if (memeBottomInput) memeBottomInput.value = pick.bottom;
      if (memeCaptionInput) memeCaptionInput.value = pick.caption;

      updateTemplateSelectionUI();
      renderMemeCanvas();
      showToast('Random meme caption loaded! 🎲', 'success');
    });
  }

  if (resetMemeBtn) {
    resetMemeBtn.addEventListener('click', () => {
      memeState.templateId = 'hotline';
      memeState.topText = 'RELEASING A FINISHED PRODUCT';
      memeState.bottomText = "ADDING 'AI-POWERED' TO A TOASTER";
      memeState.captionText = 'Marketing team deserves a raise 😂';
      memeState.fontSize = 44;
      memeState.textColor = '#ffffff';

      if (memeTopInput) memeTopInput.value = memeState.topText;
      if (memeBottomInput) memeBottomInput.value = memeState.bottomText;
      if (memeCaptionInput) memeCaptionInput.value = memeState.captionText;
      if (memeFontSizeInput) memeFontSizeInput.value = '44';
      if (memeFontSizeVal) memeFontSizeVal.textContent = '44';

      colorSwatches.forEach((s) =>
        s.classList.toggle('active', s.getAttribute('data-color') === '#ffffff')
      );

      updateTemplateSelectionUI();
      renderMemeCanvas();
      showToast('Meme editor reset.', 'success');
    });
  }

  if (downloadMemeBtn) {
    downloadMemeBtn.addEventListener('click', () => {
      if (!memeCanvas) return;
      renderMemeCanvas();
      const dataUrl = memeCanvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `brandlol-meme-${memeState.templateId}.png`;
      link.href = dataUrl;
      link.click();

      const rect = downloadMemeBtn.getBoundingClientRect();
      launchConfetti(rect.left + rect.width / 2, rect.top);
      showToast('Meme downloaded as PNG! Go post it 😂', 'success');
    });
  }

  if (shareMemeBtn) {
    shareMemeBtn.addEventListener('click', async () => {
      if (!memeCanvas) return;
      renderMemeCanvas();

      const summary = [memeState.topText, memeState.bottomText, memeState.captionText]
        .filter(Boolean)
        .join(' / ');

      let pngFile = null;
      if (memeCanvas.toBlob && typeof File !== 'undefined') {
        pngFile = await new Promise((resolve) => {
          memeCanvas.toBlob((blob) => {
            if (!blob) return resolve(null);
            resolve(new File([blob], `brandlol-meme-${memeState.templateId}.png`, { type: 'image/png' }));
          }, 'image/png');
        });
      }

      const result = await shareContent({
        title: 'BrandLOL Meme 😂',
        text: `${summary} — Made on BrandLOL 😂`,
        url: window.location.href,
        file: pngFile,
      });

      if (result === 'shared') {
        showToast('Meme shared successfully!', 'success');
      } else if (result === 'copied') {
        showToast('Web Share not supported here — meme text copied to clipboard!', 'success');
      } else if (result === 'failed') {
        showToast('Tap Download PNG to save and share your meme.', 'error');
      }
    });
  }

  // Initialize Meme Studio
  buildTemplateGrid();
  renderMemeCanvas();

  // Re-render meme canvas once web fonts finish loading so crisp display font appears immediately
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      renderMemeCanvas();
    });
  }

  /* ------------------------------------------------------------------------
     Footer Share & Current Year
     ------------------------------------------------------------------------ */

  const footerShareBtn = document.getElementById('footer-share-btn');
  const currentYearEl = document.getElementById('current-year');

  if (currentYearEl) {
    currentYearEl.textContent = String(new Date().getFullYear());
  }

  if (footerShareBtn) {
    footerShareBtn.addEventListener('click', async () => {
      const result = await shareContent({
        title: 'BrandLOL 😂 — Brand Receipt & Meme Generator',
        text: 'Turn any brand into a hilarious thermal-paper receipt and roast its marketing on BrandLOL 😂',
        url: window.location.href,
      });

      if (result === 'shared') {
        showToast('Thanks for sharing BrandLOL! 😂', 'success');
      } else if (result === 'copied') {
        showToast('Share link copied to clipboard!', 'success');
      } else if (result === 'failed') {
        showToast('Copy the page URL from your browser bar to share BrandLOL!', 'error');
      }
    });
  }
})();
