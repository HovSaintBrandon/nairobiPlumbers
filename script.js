/**
 * Nairobi Plumbers — script.js
 * Shared JavaScript for splash transitions, navigation, services, blog,
 * live products API, WhatsApp ordering, and inquiry basket.
 */

/* ============================================================
   SITE CONFIG
   ============================================================ */
const SITE = {
  name:      "Nairobi Plumbers",
  phone:     "+254 706 379 094",
  phoneHref: "tel:+254706379094",
  email:     "nairobiplumbers@gmail.com",
  address:   "Ngong Road, Kilimani, Nairobi",
  whatsapp:  "254706379094",
};

const DEFAULT_API_ORIGIN = "https://nairobiplumbers-scraper.onrender.com";

function resolveApiOrigin() {
  if (typeof window === "undefined") return DEFAULT_API_ORIGIN;
  if (typeof window.API_ORIGIN === "string" && window.API_ORIGIN.trim()) {
    return window.API_ORIGIN.trim().replace(/\/+$/, "");
  }
  const meta = document.querySelector('meta[name="api-origin"]');
  if (meta?.content?.trim()) {
    return meta.content.trim().replace(/\/+$/, "");
  }
  return DEFAULT_API_ORIGIN;
}

const API_ORIGIN = resolveApiOrigin();
const PLACEHOLDER_IMAGE = `${API_ORIGIN}/api/images/placeholder`;

function resolveApiImageUrl(imagePath) {
  if (!imagePath) return PLACEHOLDER_IMAGE;
  if (/^https?:\/\//i.test(imagePath)) return imagePath;
  return `${API_ORIGIN}${imagePath.startsWith("/") ? imagePath : `/${imagePath}`}`;
}

function waLink(msg) {
  return `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(msg)}`;
}

/* ============================================================
   DARK / LIGHT THEME TOGGLE (Sun = Light Mode, Moon = Dark Mode)
   ============================================================ */
function getSavedTheme() {
  try {
    return localStorage.getItem("np_theme") === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}

function applyTheme(theme) {
  if (theme === "dark") {
    document.documentElement.setAttribute("data-theme", "dark");
  } else {
    document.documentElement.removeAttribute("data-theme");
  }
}

// Apply saved theme immediately to avoid flash
applyTheme(getSavedTheme());

function createThemeButton() {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.id = "theme-toggle";
  btn.className = "theme-toggle";
  btn.innerHTML = `
    <svg class="theme-toggle__sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4"/>
      <line x1="12" y1="2" x2="12" y2="5"/>
      <line x1="12" y1="19" x2="12" y2="22"/>
      <line x1="4.93" y1="4.93" x2="7.05" y2="7.05"/>
      <line x1="16.95" y1="16.95" x2="19.07" y2="19.07"/>
      <line x1="2" y1="12" x2="5" y2="12"/>
      <line x1="19" y1="12" x2="22" y2="12"/>
      <line x1="4.93" y1="19.07" x2="7.05" y2="16.95"/>
      <line x1="16.95" y1="7.05" x2="19.07" y2="4.93"/>
    </svg>
    <svg class="theme-toggle__moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
    </svg>`;
  return btn;
}

function initTheme() {
  let btn = document.getElementById("theme-toggle");
  if (!btn) {
    const target =
      document.querySelector(".navbar__right") ||
      document.querySelector(".navbar__inner");
    if (target) {
      btn = createThemeButton();
      const hamburger = target.querySelector(".navbar__hamburger");
      if (hamburger) {
        target.insertBefore(btn, hamburger);
      } else {
        target.appendChild(btn);
      }
    }
  }
  if (!btn) return;

  const syncButtonState = () => {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    btn.setAttribute("aria-pressed", String(isDark));
    btn.setAttribute("aria-label", isDark ? "Dark mode active — switch to light mode" : "Light mode active — switch to dark mode");
    btn.setAttribute("title", isDark ? "Dark mode (click for light mode)" : "Light mode (click for dark mode)");
  };

  syncButtonState();

  btn.addEventListener("click", () => {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    const next = isDark ? "light" : "dark";
    applyTheme(next);
    try {
      localStorage.setItem("np_theme", next);
    } catch {
      /* ignore storage errors */
    }
    syncButtonState();
  });
}

/* ============================================================
   NAVY LOGO SPLASH SCREEN (Page Entry & Exit Transition)
   ============================================================ */
const OFFICIAL_LOGO = "/assets/official_logo.png";

function ensureOfficialFavicon() {
  const head = document.head;
  if (!head) return;
  let icon = head.querySelector('link[rel="icon"]');
  if (!icon) {
    icon = document.createElement("link");
    icon.rel = "icon";
    icon.type = "image/png";
    head.appendChild(icon);
  }
  icon.href = OFFICIAL_LOGO;

  let apple = head.querySelector('link[rel="apple-touch-icon"]');
  if (!apple) {
    apple = document.createElement("link");
    apple.rel = "apple-touch-icon";
    head.appendChild(apple);
  }
  apple.href = OFFICIAL_LOGO;
}

ensureOfficialFavicon();

function ensureSplashElement() {
  let splash = document.getElementById("np-splash");
  if (!splash) {
    splash = document.createElement("div");
    splash.id = "np-splash";
    splash.className = "np-splash";
    splash.setAttribute("aria-hidden", "true");
    splash.innerHTML = `
      <div class="np-splash__inner">
        <div class="np-splash__emblem">
          <img src="${OFFICIAL_LOGO}" alt="Nairobi Plumbers">
        </div>
        <div class="np-splash__wordmark">NAIROBI PLUMBERS</div>
        <div class="np-splash__rule"></div>
        <div class="np-splash__script">Nairobi &amp; Eldoret</div>
      </div>`;
    document.body.prepend(splash);
  }
  return splash;
}

function initSplash() {
  const splash = ensureSplashElement();
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hideDelay = reducedMotion ? 120 : 950;

  const hideSplash = () => {
    splash.classList.add("is-hidden");
  };

  setTimeout(hideSplash, hideDelay);

  // Ensure bfcache back/forward navigation never leaves splash stuck
  window.addEventListener("pageshow", () => {
    setTimeout(hideSplash, 150);
  });

  // Smooth navy logo transition when navigating between internal pages
  document.addEventListener("click", (e) => {
    const link = e.target.closest("a");
    if (!link) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;

    const href = link.getAttribute("href");
    if (
      !href ||
      href.startsWith("#") ||
      href.startsWith("tel:") ||
      href.startsWith("mailto:") ||
      link.target === "_blank"
    ) {
      return;
    }

    let targetUrl;
    try {
      targetUrl = new URL(link.href, window.location.href);
    } catch {
      return;
    }

    if (targetUrl.origin !== window.location.origin) return;
    if (targetUrl.pathname === window.location.pathname && targetUrl.hash) return;

    e.preventDefault();
    splash.classList.remove("is-hidden");
    setTimeout(() => {
      window.location.href = targetUrl.href;
    }, reducedMotion ? 100 : 420);
  });
}

/* ============================================================
   HERO SLIDES DATA (Existing Carousel Photos)
   ============================================================ */
const heroSlides = [
  {
    subtitle: "Bathroom Renovation & Fitting Craft",
    desc:     "Licensed plumbers ready to help with modern bathroom upgrades, quality fittings, and clean finishing.",
    image:    "/assets/courosel/hero-bathroom.jpg",
  },
  {
    subtitle: "Kitchen Sink & Tap Repairs",
    desc:     "Prompt leak repairs, mixer tap installations, and tidy workmanship in your home or business.",
    image:    "/assets/courosel/hero-kitchen.jpg",
  },
  {
    subtitle: "Glass Shower Cubicles & Enclosures",
    desc:     "Tailored tempered-glass shower enclosures fitted with precision across Nairobi estates.",
    image:    "/assets/courosel/hero-shower.jpg",
  },
];

/* ============================================================
   SERVICES DATA (Existing Project & Asset Photos)
   ============================================================ */
const services = [
  {
    title: "Toilet Repair & Drain Unclogging",
    desc:  "Fast diagnostics, cistern & valve repairs, and clean drain line clearing across Nairobi homes and offices.",
    href:  "/services/toilet-repair-nairobi/",
    image: "/assets/courosel/blog-pipes.jpg",
  },
  {
    title: "Emergency Plumbing — 24/7",
    desc:  "Calm, rapid response for burst pipes, sudden leaks, and urgent shutoffs day or night, weekends included.",
    href:  "/services/emergency-plumber-nairobi/",
    image: "/assets/courosel/blog-heater.jpg",
  },
  {
    title: "Bathroom Renovation Services",
    desc:  "Complete makeovers — tiling, vanities, shower enclosures, and fixtures installed with a 1-year workmanship guarantee.",
    href:  "/services/bathroom-renovation-nairobi/",
    image: "/assets/courosel/blog-renovation.jpg",
  },
  {
    title: "Water Heater & Instant Showers",
    desc:  "Safe supply and installation of instant showers, storage heaters, and solar water systems.",
    href:  "/services/water-heater-installation-nairobi/",
    image: "/assets/storage-heater.png",
  },
  {
    title: "Drain & Sewer Cleaning",
    desc:  "Thorough unblocking and preventative pipe inspection using modern equipment — tidy, honest, and upfront.",
    href:  "/services/drain-cleaning-nairobi/",
    image: "/assets/courosel/hero-kitchen.jpg",
  },
  {
    title: "Biodigester Installation",
    desc:  "Eco-friendly, low-maintenance waste management systems built for Nairobi and surrounding residential plots.",
    href:  "/services/biodigester-installation-kenya/",
    image: "/assets/courosel/hero-shower.jpg",
  },
];

/* ============================================================
   BLOG DATA
   ============================================================ */
const blogPosts = [
  {
    title:   "How to Choose the Right Water Heater for Your Home",
    excerpt: "Instant vs storage heaters — we break down the pros and cons so you can make the right decision for your Nairobi home.",
    image:   "/assets/courosel/blog-heater.jpg",
    readMin: 4,
  },
  {
    title:   "Signs Your Pipes Need Immediate Attention",
    excerpt: "Ignoring minor leaks can lead to major water damage. Here are the warning signs every Nairobi homeowner should know.",
    image:   "/assets/courosel/blog-pipes.jpg",
    readMin: 3,
  },
  {
    title:   "Complete Guide to Bathroom Renovation in Nairobi",
    excerpt: "Planning a bathroom makeover? Our step-by-step guide covers budgeting, materials, timelines, and choosing the right plumber.",
    image:   "/assets/courosel/blog-renovation.jpg",
    readMin: 6,
  },
];

/* ============================================================
   NAVBAR & MOBILE MENU
   ============================================================ */
function initNavbar() {
  const navInner = document.querySelector(".navbar__inner");
  if (navInner && !navInner.querySelector(".navbar__mobile-phone")) {
    const mobilePhone = document.createElement("a");
    mobilePhone.href = SITE.phoneHref;
    mobilePhone.className = "navbar__mobile-phone";
    mobilePhone.setAttribute("aria-label", `Call ${SITE.phone}`);
    mobilePhone.innerHTML = `<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1-9.4 0-17-7.6-17-17 0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1L6.6 10.8z"/></svg>0706 379 094`;
    const targetRight = navInner.querySelector(".navbar__right") || navInner;
    const toggleOrHam = targetRight.querySelector(".theme-toggle, .navbar__hamburger");
    if (toggleOrHam) {
      targetRight.insertBefore(mobilePhone, toggleOrHam);
    } else {
      targetRight.appendChild(mobilePhone);
    }
  }

  let hamburger = document.getElementById("hamburger");
  if (!hamburger && navInner) {
    hamburger = document.createElement("button");
    hamburger.type = "button";
    hamburger.id = "hamburger";
    hamburger.className = "navbar__hamburger";
    hamburger.setAttribute("aria-label", "Open menu");
    const targetRight = navInner.querySelector(".navbar__right") || navInner;
    targetRight.appendChild(hamburger);
  }
  if (hamburger && hamburger.children.length === 0) {
    hamburger.innerHTML = "<span></span><span></span><span></span>";
  }

  let mobileMenu = document.getElementById("mobile-menu");
  if (!mobileMenu) {
    mobileMenu = document.createElement("div");
    mobileMenu.id = "mobile-menu";
    mobileMenu.className = "mobile-menu";
    mobileMenu.setAttribute("role", "dialog");
    mobileMenu.setAttribute("aria-modal", "true");
    mobileMenu.setAttribute("aria-label", "Mobile menu");
    mobileMenu.innerHTML = `
      <div class="mobile-menu__header">
        <span class="navbar__brand-name" style="color:#fff;">Nairobi Plumbers</span>
        <button class="mobile-menu__close" id="mobile-close" aria-label="Close menu">&times;</button>
      </div>
      <nav>
        <a href="/">Home</a>
        <a href="/services/">Plumbing Services</a>
        <a href="/products/">Plumbing Products</a>
        <a href="/about/">About Us</a>
        <a href="/contact/">Contact Us</a>
      </nav>
      <a href="${SITE.phoneHref}" class="mobile-menu__phone">Call ${SITE.phone}</a>`;
    document.body.appendChild(mobileMenu);
  }

  const closeBtn = document.getElementById("mobile-close");
  if (closeBtn && !closeBtn.textContent.trim()) {
    closeBtn.innerHTML = "&times;";
  }

  if (hamburger && mobileMenu) {
    hamburger.addEventListener("click", () => mobileMenu.classList.add("open"));
    closeBtn?.addEventListener("click", () => mobileMenu.classList.remove("open"));
    mobileMenu.addEventListener("click", (e) => {
      if (e.target === mobileMenu) mobileMenu.classList.remove("open");
    });
    mobileMenu.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => mobileMenu.classList.remove("open"));
    });
  }
}

/* ============================================================
   SCROLL REVEAL & FAQ ACCORDION
   ============================================================ */
function initScrollReveal() {
  const revealEls = document.querySelectorAll(".reveal, .reveal-left, .reveal-right");
  if (!revealEls.length) return;

  if (!("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  revealEls.forEach((el) => observer.observe(el));
}

function initFaq() {
  document.querySelectorAll(".faq-item__q").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.parentElement;
      const isOpen = item.classList.contains("open");
      document.querySelectorAll(".faq-item").forEach((i) => i.classList.remove("open"));
      if (!isOpen) item.classList.add("open");
    });
  });
}

/* ============================================================
   HERO PHOTO SWITCHER
   ============================================================ */
function initHero() {
  const slidesWrap = document.querySelector(".hero__slides");
  const dotsWrap   = document.querySelector(".hero__dots");
  const prevBtn    = document.querySelector(".hero__prev");
  const nextBtn    = document.querySelector(".hero__next");
  const subtitle   = document.getElementById("hero-subtitle");
  const desc       = document.getElementById("hero-desc");

  if (!slidesWrap) return;

  heroSlides.forEach((s, i) => {
    const div = document.createElement("div");
    div.className = "hero__slide" + (i === 0 ? " active" : "");
    div.innerHTML = `<img src="${s.image}" alt="${s.subtitle}" loading="${i === 0 ? "eager" : "lazy"}">`;
    slidesWrap.appendChild(div);

    const dot = document.createElement("button");
    dot.className = "hero__dot" + (i === 0 ? " active" : "");
    dot.setAttribute("aria-label", `Slide ${i + 1}`);
    dot.addEventListener("click", () => goTo(i));
    dotsWrap?.appendChild(dot);
  });

  const slides = document.querySelectorAll(".hero__slide");
  const dots   = document.querySelectorAll(".hero__dot");
  let current  = 0;
  let timer;

  function goTo(idx) {
    slides[current].classList.remove("active");
    dots[current]?.classList.remove("active");
    current = (idx + heroSlides.length) % heroSlides.length;
    slides[current].classList.add("active");
    dots[current]?.classList.add("active");
    if (subtitle) subtitle.textContent = heroSlides[current].subtitle;
    if (desc)     desc.textContent     = heroSlides[current].desc;
    resetTimer();
  }

  function resetTimer() {
    clearInterval(timer);
    timer = setInterval(() => goTo(current + 1), 5500);
  }

  prevBtn?.addEventListener("click", () => goTo(current - 1));
  nextBtn?.addEventListener("click", () => goTo(current + 1));
  resetTimer();
}

/* ============================================================
   HOME PAGE SECTIONS
   ============================================================ */
function initHomePage() {
  const sg = document.getElementById("services-grid");
  if (sg) {
    sg.innerHTML = services
      .map(
        (s, idx) => `
      <article class="service-card--navy reveal delay-${(idx % 3) + 1}">
        <a href="${s.href}" class="service-card__img-wrap">
          <img src="${s.image}" alt="${s.title}" loading="lazy" onerror="this.src='/assets/instant-shower.png'">
        </a>
        <div class="service-card__body">
          <div>
            <a href="${s.href}"><h3 class="service-card__title">${s.title}</h3></a>
            <p class="service-card__desc">${s.desc}</p>
          </div>
          <div class="service-card__links">
            <a href="${s.href}" class="service-card__learn">Learn More &rarr;</a>
            <a href="${waLink(`Hello Nairobi Plumbers, I would like to inquire about: ${s.title}`)}" target="_blank" rel="noreferrer" class="service-card__wa-pill">WhatsApp</a>
          </div>
        </div>
      </article>`
      )
      .join("");
  }

  const bg = document.getElementById("blog-grid");
  if (bg) {
    bg.innerHTML = blogPosts
      .map(
        (b, idx) => `
      <article class="blog-card reveal delay-${idx + 1}">
        <div class="blog-card__img-wrap">
          <img src="${b.image}" alt="${b.title}" loading="lazy" onerror="this.src='/assets/instant-shower.png'">
        </div>
        <div class="blog-card__body">
          <p class="blog-card__meta">${b.readMin} min read</p>
          <h3 class="blog-card__title">${b.title}</h3>
          <p class="blog-card__excerpt">${b.excerpt}</p>
          <a href="/blog/" class="blog-card__link">
            Read Article
            <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
          </a>
        </div>
      </article>`
      )
      .join("");
  }

  // Re-observe dynamically injected cards
  initScrollReveal();
}

/* ============================================================
   PRODUCTS PAGE (Preserves Live API Call)
   ============================================================ */
function parseKesPrice(value) {
  if (typeof value === "number" && Number.isFinite(value)) return Math.round(value);
  if (!value) return 0;
  const cleaned = String(value).replace(/,/g, "");
  const match = cleaned.match(/(\d+(?:\.\d+)?)/);
  return match ? Math.round(Number(match[1])) : 0;
}

function formatKes(amount) {
  const num = parseKesPrice(amount);
  return num > 0 ? `KES ${num.toLocaleString()}` : "Price on request";
}

let catalogCache = null;
let catalogPromise = null;

async function fetchProductsCatalog(force = false) {
  if (!force && catalogCache) return catalogCache;
  if (!force && catalogPromise) return catalogPromise;

  catalogPromise = fetch(`${API_ORIGIN}/api/products`)
    .then(async (res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const payload = await res.json();
      if (!payload?.success || !Array.isArray(payload.data)) {
        throw new Error("Invalid products response");
      }
      catalogCache = payload.data;
      return catalogCache;
    })
    .finally(() => {
      catalogPromise = null;
    });

  return catalogPromise;
}

function resolveProductMeta(p) {
  const rawOriginal = parseKesPrice(p.originalPrice ?? p.price);
  const rawFinal = parseKesPrice(p.finalPrice ?? p.salePrice ?? p.price ?? rawOriginal);
  const activePrice = rawFinal > 0 ? rawFinal : rawOriginal;
  const computedDiscount = parseKesPrice(p.discount);
  const discount = computedDiscount > 0
    ? computedDiscount
    : rawOriginal > activePrice
      ? rawOriginal - activePrice
      : 0;
  const originalPrice = discount > 0 && rawOriginal > activePrice ? rawOriginal : 0;

  const slug = p.url
    ? p.url.split("/").filter(Boolean).pop()
    : String(p.name || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const productPageUrl = `https://nairobiplumbers.co.ke/products/${slug}/`;
  const imageUrl = resolveApiImageUrl(p.image);

  return {
    id: p.id || slug,
    name: p.name || "Product",
    price: activePrice,
    originalPrice,
    discount,
    image: imageUrl,
    url: productPageUrl,
    waLink: p.waLink || "",
  };
}

function renderProductsSkeleton(count = 8) {
  return Array.from({ length: count })
    .map(
      () => `
      <div class="skeleton-card" aria-hidden="true">
        <div class="np-skel skeleton-card__img">
          <span class="np-skel skeleton-card__badge"></span>
        </div>
        <div class="skeleton-card__body">
          <span class="np-skel skeleton-card__title"></span>
          <span class="np-skel skeleton-card__title--short"></span>
          <span class="np-skel skeleton-card__desc"></span>
          <span class="np-skel skeleton-card__desc--short"></span>
          <div class="skeleton-card__prices">
            <span class="np-skel skeleton-card__price"></span>
            <span class="np-skel skeleton-card__old"></span>
          </div>
          <span class="np-skel skeleton-card__btn"></span>
          <span class="np-skel skeleton-card__btn"></span>
        </div>
      </div>`
    )
    .join("");
}

function renderCategoriesSkeleton(count = 8) {
  const widths = [66, 78, 56, 72, 62, 74, 60, 68];
  return Array.from({ length: count })
    .map(
      (_, i) => `
      <li class="skeleton-cat" aria-hidden="true">
        <span class="np-skel skeleton-cat__name" style="width:${widths[i % widths.length]}%"></span>
        <span class="np-skel skeleton-cat__count"></span>
      </li>`
    )
    .join("");
}

async function initProductsPage() {
  const container   = document.getElementById("products-grid");
  const catList     = document.getElementById("category-list");
  const searchInput = document.getElementById("product-search");
  if (!container) return;

  let allProducts = [];
  let activeCategory = new URLSearchParams(window.location.search).get("category") || "all";
  let searchQuery = searchInput?.value?.trim().toLowerCase() || "";

  function showLoadingSkeleton() {
    container.setAttribute("aria-busy", "true");
    container.innerHTML = renderProductsSkeleton(8);
    if (catList) {
      catList.setAttribute("aria-busy", "true");
      catList.innerHTML = renderCategoriesSkeleton(8);
    }
  }

  function applyFilters() {
    let list = allProducts;
    if (activeCategory !== "all") {
      list = list.filter((p) => p.category === activeCategory);
    }
    if (searchQuery) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(searchQuery) ||
          (p.description && p.description.toLowerCase().includes(searchQuery))
      );
    }
    renderGrid(list);
  }

  function renderGrid(list) {
    container.removeAttribute("aria-busy");
    if (list.length === 0) {
      container.innerHTML = `
        <div class="products-status">
          <p>No products found matching your selection.</p>
        </div>`;
      return;
    }
    container.innerHTML = list.map((p) => productCardHtml(p)).join("");

    container.querySelectorAll(".product-card__basket-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const name  = btn.getAttribute("data-name") || "Product";
        const price = parseKesPrice(btn.getAttribute("data-price"));
        const image = btn.getAttribute("data-image") || "";
        const url   = btn.getAttribute("data-url") || "";
        window.addToBasket?.({ name, price, image, url });
      });
    });
  }

  function renderCategories() {
    if (!catList) return;
    catList.removeAttribute("aria-busy");
    const cats = allProducts.reduce((acc, p) => {
      acc[p.category] = (acc[p.category] || 0) + 1;
      return acc;
    }, {});

    if (activeCategory !== "all" && !cats[activeCategory]) {
      activeCategory = "all";
    }

    let html = `<li><a href="#" class="${activeCategory === "all" ? "active" : ""}" data-cat="all">All Products <span>(${allProducts.length})</span></a></li>`;
    Object.entries(cats)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .forEach(([cat, count]) => {
        const isActive = activeCategory === cat ? "active" : "";
        html += `<li><a href="#" class="${isActive}" data-cat="${escapeAttr(cat)}">${escapeHtml(cat)} <span style="color:var(--muted)">(${count})</span></a></li>`;
      });

    catList.innerHTML = html;
    catList.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        catList.querySelectorAll("a").forEach((a) => a.classList.remove("active"));
        link.classList.add("active");
        activeCategory = link.getAttribute("data-cat") || "all";
        applyFilters();
      });
    });
  }

  async function loadCatalog(force = false) {
    showLoadingSkeleton();
    try {
      allProducts = await fetchProductsCatalog(force);
      window.hydrateBasketFromProducts?.(allProducts);
      renderCategories();
      applyFilters();
    } catch (err) {
      console.warn("API unavailable:", err);
      container.removeAttribute("aria-busy");
      if (catList) {
        catList.removeAttribute("aria-busy");
        catList.innerHTML = '<li><a href="#" class="active" data-cat="all">All Products (0)</a></li>';
      }
      container.innerHTML = `
        <div class="products-status">
          <p>Unable to load products right now. Our server may be waking up — please retry.</p>
          <button type="button" class="btn btn-primary" id="retry-products-btn">Retry Loading Products</button>
        </div>`;
      document.getElementById("retry-products-btn")?.addEventListener("click", () => loadCatalog(true));
    }
  }

  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      searchQuery = e.target.value.trim().toLowerCase();
      applyFilters();
    });
  }

  await loadCatalog(false);
}

async function initProductDetailPage() {
  const detailGrid = document.querySelector(".product-detail-grid");
  if (!detailGrid) return;

  const titleEl = detailGrid.querySelector("h1");
  const imgBox = detailGrid.querySelector(".product-detail-img");
  const imgEl = detailGrid.querySelector(".product-detail-img img");
  const priceEl = detailGrid.querySelector(".product-price");
  const descEl = detailGrid.querySelector(".product-desc");
  const waBtn = detailGrid.querySelector("a.btn-whatsapp");
  const targetName = titleEl?.textContent?.trim().toLowerCase();
  if (!targetName) return;

  imgBox?.classList.add("is-loading");
  try {
    const list = await fetchProductsCatalog(false);
    const match = list.find((p) => String(p.name || "").trim().toLowerCase() === targetName);
    if (!match) return;

    const meta = resolveProductMeta(match);
    if (imgEl) {
      imgEl.src = meta.image;
      imgEl.onerror = () => {
        imgEl.onerror = null;
        imgEl.src = PLACEHOLDER_IMAGE;
      };
    }
    if (priceEl) {
      priceEl.innerHTML = meta.originalPrice > 0
        ? `<span>${formatKes(meta.price)}</span> <span class="product-card__original" style="font-size:1.1rem;margin-left:0.5rem;">${formatKes(meta.originalPrice)}</span> <span class="product-card__save" style="font-size:0.85rem;margin-left:0.4rem;">Save KES ${meta.discount.toLocaleString()}</span>`
        : formatKes(meta.price);
    }
    if (descEl && match.description) {
      descEl.textContent = match.description;
    }
    if (waBtn && meta.waLink) {
      waBtn.href = meta.waLink;
    }
  } catch (err) {
    console.warn("Detail hydration skipped:", err);
  } finally {
    imgBox?.classList.remove("is-loading");
  }
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function escapeAttr(str) {
  return String(str ?? "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function productCardHtml(p) {
  const meta = resolveProductMeta(p);
  const badgeText = meta.discount > 0
    ? `Save KES ${meta.discount.toLocaleString()}`
    : p.badge || "";
  const badgeHtml = badgeText ? `<div class="product-card__badge">${escapeHtml(badgeText)}</div>` : "";
  const priceLabel = formatKes(meta.price);
  const waText = [
    "Hello Nairobi Plumbers, I would like to inquire and order:",
    "",
    `*${meta.name}*`,
    `Price: *${priceLabel}*`,
    `Picture: ${meta.image}`,
    `Product URL: ${meta.url}`,
    "",
    "Thank you!",
  ].join("\n");
  const waUrl = meta.waLink || waLink(waText);

  return `
    <div class="product-card">
      ${badgeHtml}
      <div class="product-card__img-wrap">
        <img src="${escapeAttr(meta.image)}" alt="${escapeAttr(meta.name)}" class="product-card__img" loading="lazy" onerror="this.onerror=null;this.src='${escapeAttr(PLACEHOLDER_IMAGE)}'">
      </div>
      <div class="product-card__content">
        <h3 class="product-card__title">${escapeHtml(meta.name)}</h3>
        ${p.description ? `<p class="product-card__desc">${escapeHtml(p.description)}</p>` : ""}
        <div class="product-card__prices">
          <span class="product-card__price">${priceLabel}</span>
          ${meta.originalPrice > 0 ? `<span class="product-card__original">${formatKes(meta.originalPrice)}</span>` : ""}
          ${meta.discount > 0 ? `<span class="product-card__save">Save KES ${meta.discount.toLocaleString()}</span>` : ""}
        </div>
        <div class="product-card__actions">
          <a href="${escapeAttr(waUrl)}" target="_blank" rel="noreferrer" class="product-card__btn">
            <svg width="15" height="15" viewBox="0 0 448 512" fill="currentColor"><path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z"/></svg>
            Order Via WhatsApp
          </a>
          <button
            type="button"
            class="product-card__basket-btn"
            data-name="${escapeAttr(meta.name)}"
            data-price="${meta.price}"
            data-image="${escapeAttr(meta.image)}"
            data-url="${escapeAttr(meta.url)}"
          >
            + Add to Inquiry Basket
          </button>
        </div>
      </div>
    </div>`;
}

/* ============================================================
   INQUIRY BASKET (localStorage: np_basket)
   ============================================================ */
function initInquiry() {
  const floatBtn = document.getElementById("inquiry-float");
  const drawer   = document.getElementById("inquiry-drawer");
  const backdrop = document.getElementById("inquiry-backdrop");
  const closeBtn = document.getElementById("inquiry-close");
  const list     = document.getElementById("inquiry-list");
  const empty    = document.getElementById("inquiry-empty");
  const footer   = document.getElementById("inquiry-footer");
  const waBtn    = document.getElementById("inquiry-wa-btn");
  const clearBtn = document.getElementById("inquiry-clear");
  const countEls = document.querySelectorAll(".inquiry-count");
  const totalEl  = document.getElementById("inquiry-total-amount");

  let basket = [];
  try {
    const raw = JSON.parse(localStorage.getItem("np_basket") || "[]");
    basket = Array.isArray(raw)
      ? raw.map((item) => ({
          name:  item.name || "Product",
          price: parseKesPrice(item.price),
          qty:   Math.max(1, Number(item.qty) || 1),
          image: item.image || "/assets/instant-shower.png",
          url:   item.url || "",
        }))
      : [];
  } catch {
    basket = [];
  }

  function save() {
    localStorage.setItem("np_basket", JSON.stringify(basket));
  }

  function render() {
    if (!list) return;
    const totalQty = basket.reduce((sum, item) => sum + (item.qty || 1), 0);
    countEls.forEach((el) => (el.textContent = totalQty));

    if (basket.length === 0) {
      if (empty)  empty.style.display  = "";
      if (footer) footer.style.display = "none";
      list.innerHTML = "";
    } else {
      if (empty)  empty.style.display  = "none";
      if (footer) footer.style.display = "";

      list.innerHTML = basket
        .map((item, idx) => {
          const qty = item.qty || 1;
          const unitPrice = parseKesPrice(item.price);
          const lineTotal = unitPrice * qty;
          return `
        <li class="inquiry-drawer__item">
          <img
            src="${escapeAttr(item.image || "/assets/instant-shower.png")}"
            alt="${escapeAttr(item.name)}"
            class="inquiry-drawer__thumb"
            onerror="this.src='/assets/instant-shower.png'"
          >
          <div class="inquiry-drawer__info">
            <span class="inquiry-drawer__name">${escapeAttr(item.name)}</span>
            <div class="inquiry-drawer__meta">
              <div class="inquiry-qty">
                <button type="button" onclick="updateBasketQty(${idx}, -1)" aria-label="Decrease quantity">&minus;</button>
                <span>${qty}</span>
                <button type="button" onclick="updateBasketQty(${idx}, 1)" aria-label="Increase quantity">+</button>
              </div>
              <span class="inquiry-drawer__price">${unitPrice > 0 ? `KES ${lineTotal.toLocaleString()}` : "Price on request"}</span>
            </div>
          </div>
          <button type="button" class="inquiry-drawer__remove" onclick="removeItem(${idx})" aria-label="Remove">&times;</button>
        </li>`;
        })
        .join("");

      const total = basket.reduce((sum, item) => sum + parseKesPrice(item.price) * (item.qty || 1), 0);
      if (totalEl) totalEl.textContent = `KES ${total.toLocaleString()}`;

      if (waBtn) {
        const lines = [
          "Hello Nairobi Plumbers, I would like to inquire about the following items:",
          "",
        ];
        basket.forEach((item, i) => {
          const qty = item.qty || 1;
          const unit = parseKesPrice(item.price);
          const subtotal = unit * qty;
          const priceText = unit > 0
            ? `KES ${unit.toLocaleString()} x ${qty} = *KES ${subtotal.toLocaleString()}*`
            : `Qty: ${qty} (Price on request)`;
          lines.push(`${i + 1}. *${item.name}*`);
          lines.push(`   ${priceText}`);
          if (item.image) lines.push(`   Picture: ${item.image}`);
          if (item.url)   lines.push(`   Product URL: ${item.url}`);
          lines.push("");
        });
        lines.push(`*Total Items:* ${totalQty}`);
        lines.push(`*Estimated Total: KES ${total.toLocaleString()}*`);
        lines.push("");
        lines.push("Please confirm availability and installation/delivery details. Thank you!");

        waBtn.href = waLink(lines.join("\n"));
      }
    }
  }

  window.updateBasketQty = (idx, delta) => {
    if (!basket[idx]) return;
    const nextQty = (basket[idx].qty || 1) + delta;
    if (nextQty <= 0) {
      basket.splice(idx, 1);
    } else {
      basket[idx].qty = nextQty;
    }
    save();
    render();
  };

  window.removeItem = (idx) => {
    basket.splice(idx, 1);
    save();
    render();
  };

  window.addToBasket = (item) => {
    const parsedPrice = parseKesPrice(item.price);
    const existing = basket.find((b) => b.name === item.name);
    if (existing) {
      existing.qty = (existing.qty || 1) + 1;
      if (parsedPrice > 0) existing.price = parsedPrice;
      if (item.image) existing.image = item.image;
      if (item.url)   existing.url = item.url;
    } else {
      basket.push({
        name:  item.name || "Product",
        price: parsedPrice,
        qty:   1,
        image: item.image || "/assets/instant-shower.png",
        url:   item.url || "",
      });
    }
    save();
    render();
    drawer?.classList.add("open");
  };

  window.hydrateBasketFromProducts = (products) => {
    if (!Array.isArray(products) || basket.length === 0) return;
    let changed = false;
    const byName = new Map(
      products.map((p) => [p.name.trim().toLowerCase(), resolveProductMeta(p)])
    );
    basket.forEach((item) => {
      const match = byName.get((item.name || "").trim().toLowerCase());
      if (!match) return;
      if (parseKesPrice(item.price) === 0 && match.price > 0) {
        item.price = match.price;
        changed = true;
      }
      if ((!item.image || item.image.startsWith("/assets/") || item.image.includes("quickfixplumbers")) && match.image) {
        item.image = match.image;
        changed = true;
      }
      if (match.price > 0 && parseKesPrice(item.price) !== match.price) {
        item.price = match.price;
        changed = true;
      }
      if (!item.url && match.url) {
        item.url = match.url;
        changed = true;
      }
    });
    if (changed) {
      save();
      render();
    }
  };

  floatBtn?.addEventListener("click", () => drawer?.classList.add("open"));
  closeBtn?.addEventListener("click", () => drawer?.classList.remove("open"));
  backdrop?.addEventListener("click", () => drawer?.classList.remove("open"));
  clearBtn?.addEventListener("click", () => {
    basket = [];
    save();
    render();
  });

  render();
}

/* ============================================================
   BOOTSTRAP
   ============================================================ */
document.addEventListener("DOMContentLoaded", () => {
  initNavbar();
  initTheme();
  initSplash();
  initHero();
  initFaq();
  initInquiry();
  initScrollReveal();

  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  const path = window.location.pathname;
  if (path === "/" || path.endsWith("/index.html") && !path.includes("/products/") && !path.includes("/services/") && !path.includes("/about/") && !path.includes("/contact/") && !path.includes("/areas/") && !path.includes("/blog/") && !path.includes("/faq/")) {
    initHomePage();
  } else if (path.includes("/products/")) {
    if (document.getElementById("products-grid")) {
      initProductsPage();
    } else {
      initProductDetailPage();
    }
  } else if (path.includes("/blog/")) {
    initHomePage();
  }
});
