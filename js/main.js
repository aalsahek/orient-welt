(function () {
  const state = {
    lang: localStorage.getItem("orientWeltLang") || "en",
    homeProductCategory: null,
    navPill: null,
    rotatingTimer: null,
    lastFocus: null,
    productsStageSwiper: null
  };

  function t(key) {
    return window.translations?.[state.lang]?.[key] || window.translations?.en?.[key] || key;
  }

  function applyProductRangeDirection() {
    const isArabic = state.lang === "ar";
    const filterHeading = document.querySelector('[data-i18n="products.filter.title"]')?.parentElement;
    const filterBar = document.getElementById("filter-bar");
    const grid = document.getElementById("product-grid");
    const modal = document.getElementById("product-modal");
    const ctaStrip = document.querySelector(".cta-strip");
    [filterHeading, filterBar, grid, modal, ctaStrip].forEach((el) => {
      if (el) el.dir = isArabic ? "rtl" : "ltr";
    });
  }

  function sizeFooterIcon() {
    const icon = document.querySelector(".footer-icon");
    const columns = document.querySelectorAll(".footer-brand, .footer-links, .footer-contact");
    if (!icon || !columns.length) return;
    const tallest = Math.max(...[...columns].map((el) => el.offsetHeight));
    icon.style.height = `${tallest * 0.9}px`;
  }

  function applyTranslations() {
    document.documentElement.lang = state.lang;
    document.querySelectorAll("[data-i18n]").forEach((node) => {
      if (node.classList.contains("word")) {
        node.removeAttribute("data-word-text");
      }
      node.textContent = t(node.dataset.i18n);
    });
    document.querySelectorAll("[data-lang]").forEach((button) => {
      button.classList.toggle("active", button.dataset.lang === state.lang);
    });
    renderHomeProductTabs();
    renderProducts();
    applyProductRangeDirection();
    refreshProductsStageCarousel();
    initRotatingText();
    requestAnimationFrame(() => updateNavPill(undefined, false));
    requestAnimationFrame(sizeFooterIcon);
  }

  function setupNavigation() {
    const current = location.pathname.split("/").pop() || "index.html";
    const nav = document.querySelector(".primary-nav");
    const links = [...document.querySelectorAll(".primary-nav a")];
    if (nav && !nav.querySelector(".nav-active-pill")) {
      state.navPill = document.createElement("span");
      state.navPill.className = "nav-active-pill";
      state.navPill.setAttribute("aria-hidden", "true");
      nav.prepend(state.navPill);
    } else {
      state.navPill = nav?.querySelector(".nav-active-pill") || null;
    }

    links.forEach((link) => {
      const isActive = link.getAttribute("href") === current;
      link.classList.toggle("active", isActive);
      if (isActive) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
      link.addEventListener("click", () => {
        links.forEach((item) => item.classList.remove("active"));
        link.classList.add("active", "is-pressing");
        updateNavPill(link, true);
        window.setTimeout(() => link.classList.remove("is-pressing"), 160);
      });
    });
    const toggle = document.querySelector(".menu-toggle");
    const header = document.querySelector(".site-header");
    toggle?.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    document.querySelectorAll("[data-lang]").forEach((button) => {
      button.addEventListener("click", () => {
        state.lang = button.dataset.lang;
        localStorage.setItem("orientWeltLang", state.lang);
        applyTranslations();
      });
    });
    window.addEventListener("resize", () => {
      window.requestAnimationFrame(() => updateNavPill(undefined, false));
      window.requestAnimationFrame(sizeFooterIcon);
    });
    header?.addEventListener("mousemove", (event) => {
      const rect = header.getBoundingClientRect();
      header.style.setProperty("--glare-x", `${event.clientX - rect.left}px`);
      header.style.setProperty("--glare-y", `${event.clientY - rect.top}px`);
      header.classList.add("is-glowing");
    });
    header?.addEventListener("mouseleave", () => {
      header.classList.remove("is-glowing");
    });
    setupScrollChromeEffect(header);
    requestAnimationFrame(() => updateNavPill(undefined, false));
  }

  function setupScrollChromeEffect(header) {
    let ticking = false;
    let previousY = Math.max(0, window.scrollY || document.documentElement.scrollTop || 0);

    function update() {
      const scroller = document.scrollingElement || document.documentElement;
      const currentY = Math.max(0, window.scrollY || scroller.scrollTop || 0);

      if (header && !header.classList.contains("is-glowing")) {
        header.style.setProperty("--glare-x", "50%");
        header.style.setProperty("--glare-y", "50%");
      }
      previousY = currentY;
      ticking = false;
    }

    function requestUpdate() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    }

    update();
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);
  }

  function updateNavPill(target = document.querySelector(".primary-nav a.active"), animate = true) {
    const nav = document.querySelector(".primary-nav");
    const pill = state.navPill || nav?.querySelector(".nav-active-pill");
    if (!nav || !pill || !target) return;
    pill.classList.toggle("is-snapping", !animate);
    pill.style.width = `${target.offsetWidth}px`;
    pill.style.height = `${target.offsetHeight}px`;
    pill.style.transform = `translate(${target.offsetLeft}px, ${target.offsetTop}px)`;
    if (!animate) {
      requestAnimationFrame(() => pill.classList.remove("is-snapping"));
    }
  }

  function setupCarousel(radioSelector = ".hero-radio", controlsSelector = ".hero-controls label", intervalMs = 5000) {
    const radios = [...document.querySelectorAll(radioSelector)];
    const controls = [...document.querySelectorAll(controlsSelector)];
    if (!radios.length) return;

    let slide = 0;
    let timer = null;

    function showSlide(index) {
      slide = (index + radios.length) % radios.length;
      radios[slide].checked = true;
      clearInterval(timer);
      timer = setInterval(() => showSlide(slide + 1), intervalMs);
    }

    radios.forEach((radio, index) => {
      radio.addEventListener("change", () => {
        if (radio.checked) showSlide(index);
      });
    });
    controls.forEach((control, index) => {
      control.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          radios[index].checked = true;
          showSlide(index);
        }
      });
      control.addEventListener("click", () => showSlide(index));
    });
    showSlide(0);
  }

  function setupHomeHeroScrollEffect() {
    const hero = document.querySelector(".hero-carousel");
    if (document.body.dataset.page !== "home" || !hero) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let ticking = false;
    let heroTop = hero.offsetTop;

    function setProgress(progress) {
      const eased = Math.min(1, Math.max(0, progress));
      hero.style.setProperty("--home-hero-y", `${-10 * eased}vh`);
      hero.style.setProperty("--home-hero-opacity", String(Math.max(0, 1 - (1.2 * eased))));
      hero.style.setProperty("--home-hero-blur", `${8 * eased}px`);
      hero.style.setProperty("--home-hero-controls-opacity", String(Math.max(0, 1 - (1.6 * eased))));
      hero.style.setProperty("--home-hero-controls-y", `${34 * eased}px`);
    }

    function update() {
      if (reduceMotion.matches) {
        setProgress(0);
        ticking = false;
        return;
      }
      const scroller = document.scrollingElement || document.documentElement;
      const currentY = window.scrollY || scroller.scrollTop || 0;
      const distance = Math.max(1, hero.offsetHeight * .58);
      setProgress((currentY - heroTop) / distance);
      ticking = false;
    }

    function requestUpdate() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    }

    update();
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", () => {
      heroTop = hero.offsetTop;
      requestUpdate();
    });
    reduceMotion.addEventListener?.("change", requestUpdate);
  }

  function setupStoryParallax() {
    const bgLayers = [...document.querySelectorAll(".story-slide")]
      .map((slide) => ({ slide, bg: slide.querySelector(".story-slide-bg") }))
      .filter((layer) => layer.bg);
    const photoLayers = [...document.querySelectorAll(".story-slide-photo")]
      .map((photo) => ({
        photo,
        slide: photo.closest(".story-slide"),
        base: photo.dataset.parallaxBase || "0px",
        factor: parseFloat(photo.dataset.parallaxFactor || "0")
      }))
      .filter((layer) => layer.slide);
    if (!bgLayers.length && !photoLayers.length) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const BG_FACTOR = 0.3;
    let ticking = false;

    function shiftFor(rect, factor) {
      const viewportMid = window.innerHeight / 2;
      const maxShift = rect.height * 0.4;
      const raw = (viewportMid - (rect.top + rect.height / 2)) * factor;
      return Math.max(-maxShift, Math.min(maxShift, raw));
    }

    function update() {
      if (reduceMotion.matches) {
        bgLayers.forEach(({ bg }) => { bg.style.transform = ""; });
        photoLayers.forEach(({ photo, base }) => { photo.style.translate = `0 ${base}`; });
        ticking = false;
        return;
      }
      bgLayers.forEach(({ slide, bg }) => {
        const factor = parseFloat(bg.dataset.parallaxFactor ?? BG_FACTOR);
        const shift = shiftFor(slide.getBoundingClientRect(), factor);
        bg.style.transform = `translateY(${shift}px)`;
      });
      photoLayers.forEach(({ photo, slide, base, factor }) => {
        const shift = shiftFor(slide.getBoundingClientRect(), factor);
        photo.style.translate = `0 calc(${base} + ${shift}px)`;
      });
      ticking = false;
    }

    function requestUpdate() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    }

    update();
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);
    reduceMotion.addEventListener?.("change", requestUpdate);
  }

  function initHandwrittenHeading() {
    const svg = document.querySelector(".handwritten-svg");
    const paths = [...document.querySelectorAll(".handwritten-path")];
    if (!svg || !paths.length) return;

    const svgNS = "http://www.w3.org/2000/svg";
    let defs = svg.querySelector("defs");
    if (!defs) {
      defs = document.createElementNS(svgNS, "defs");
      svg.insertBefore(defs, svg.firstChild);
    }

    // Each glyph gets its own clip rect sized to its own bounding box
    // (padded slightly), defaulting to full coverage so the heading is a
    // normal solid word if JS/anime.js never runs. Filling the glyph shape
    // itself (rather than stroking its outline) is what keeps each letter
    // solid instead of a hollow double line.
    const reveals = paths.map((path, i) => {
      const bbox = path.getBBox();
      const pad = Math.max(bbox.width, bbox.height) * 0.06;
      const x0 = bbox.x - pad;
      const x1 = bbox.x + bbox.width + pad;
      const rect = document.createElementNS(svgNS, "rect");
      rect.setAttribute("x", x0);
      rect.setAttribute("y", bbox.y - pad);
      rect.setAttribute("width", x1 - x0);
      rect.setAttribute("height", bbox.height + pad * 2);

      const clipPath = document.createElementNS(svgNS, "clipPath");
      clipPath.id = `handwrittenClip${i}`;
      clipPath.setAttribute("clipPathUnits", "userSpaceOnUse");
      clipPath.appendChild(rect);
      defs.appendChild(clipPath);
      path.setAttribute("clip-path", `url(#${clipPath.id})`);

      return { rect, x0, x1 };
    });

    if (!window.anime || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Arabic reads right to left, so the last glyph in DOM/left-to-right
    // order (the rightmost one) must reveal first. Plays once on load and
    // settles on the fully-revealed state — no loop/alternate, so letters
    // don't keep vanishing and redrawing forever.
    const total = reveals.length;
    anime({
      targets: reveals.map((r) => r.rect),
      x: (el, i) => [reveals[i].x1, reveals[i].x0],
      width: (el, i) => [0, reveals[i].x1 - reveals[i].x0],
      easing: "easeInOutSine",
      duration: 260,
      delay: (el, i) => (total - 1 - i) * 70
    });
  }

  function setupProductsStageCarousel() {
    const carousel = document.querySelector(".products-coverflow");
    const modal = document.getElementById("product-stage-modal");
    if (!carousel || !window.Swiper) return;

    renderProductsStageSlides();
    state.productsStageSwiper = createProductsStageSwiper(carousel);
    setupProductsStageAutoplayHover(carousel, state.productsStageSwiper);
    setupProductsFeatureReveal(state.productsStageSwiper);

    function closeStageModal() {
      if (!modal) return;
      modal.hidden = true;
      document.body.classList.remove("modal-open");
    }

    function openStageModal(product) {
      if (!modal || !product) return;
      const title = product.name?.[state.lang] || product.name?.en || "";
      const description = product.description?.[state.lang] || product.short?.[state.lang] || product.description?.en || product.short?.en || "";
      const packaging = product.packaging?.[state.lang] || product.spec?.[state.lang] || product.packaging?.en || product.spec?.en || "-";
      const storage = product.storage?.[state.lang] || product.storage?.en || "-";
      const origin = product.origin?.[state.lang] || product.origin?.en || "-";

      document.getElementById("stage-modal-image").src = product.image;
      document.getElementById("stage-modal-image").alt = product.alt?.[state.lang] || product.alt?.en || title;
      document.getElementById("stage-modal-title").textContent = title;
      document.getElementById("stage-modal-description").textContent = description;
      document.getElementById("stage-modal-carton").textContent = packaging;
      document.getElementById("stage-modal-pallet").textContent = origin;
      document.getElementById("stage-modal-storage").textContent = storage;
      document.getElementById("stage-modal-ean").textContent = product.ean || "-";
      document.getElementById("stage-modal-weight").textContent = productWeight(product);
      modal.hidden = false;
      document.body.classList.add("modal-open");
    }

    carousel.addEventListener("click", (event) => {
      const slide = event.target.closest(".product-stage-card");
      if (!slide || !slide.classList.contains("swiper-slide-active")) return;
      const product = window.products?.find((item) => item.id === slide.dataset.productId);
      openStageModal(product);
    });

    modal?.querySelectorAll("[data-stage-modal-close]").forEach((button) => {
      button.addEventListener("click", closeStageModal);
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && modal && !modal.hidden) closeStageModal();
    });
  }

  function createProductsStageSwiper(carousel) {
    const slideCount = carousel.querySelectorAll(".swiper-slide").length;
    const initialSlide = slideCount ? Math.floor(slideCount / 2) : 0;
    return new window.Swiper(carousel, {
      effect: "coverflow",
      centeredSlides: true,
      slidesPerView: "auto",
      initialSlide,
      loop: true,
      grabCursor: true,
      speed: 620,
      autoplay: {
        delay: 2800,
        disableOnInteraction: false,
        pauseOnMouseEnter: false
      },
      coverflowEffect: {
        rotate: 32,
        stretch: 10,
        depth: 300,
        modifier: 1.1,
        scale: 0.88,
        slideShadows: false
      },
      navigation: {
        nextEl: ".products-stage-carousel .swiper-button-next",
        prevEl: ".products-stage-carousel .swiper-button-prev"
      },
      pagination: {
        el: ".products-stage-carousel .swiper-pagination",
        clickable: true
      }
    });
  }

  function setupProductsStageAutoplayHover(carousel, swiper) {
    if (!carousel || !swiper?.autoplay) return;
    if (carousel.dataset.autoplayHoverBound === "true") return;
    carousel.dataset.autoplayHoverBound = "true";

    carousel.addEventListener("pointerover", (event) => {
      const slide = event.target.closest(".product-stage-card");
      if (slide?.classList.contains("swiper-slide-active")) {
        state.productsStageSwiper?.autoplay?.stop();
      }
    });

    carousel.addEventListener("pointerout", (event) => {
      const slide = event.target.closest(".product-stage-card");
      if (!slide?.classList.contains("swiper-slide-active")) return;
      if (slide.contains(event.relatedTarget)) return;
      state.productsStageSwiper?.autoplay?.start();
    });
  }

  function restartProductsFeatureReveal() {
    const featureBar = document.querySelector(".products-feature-bar");
    if (!featureBar) return;
    featureBar.classList.remove("is-revealing");
    void featureBar.offsetWidth;
    featureBar.classList.add("is-revealing");
  }

  function setupProductsFeatureReveal(swiper) {
    if (!swiper?.on) return;
    restartProductsFeatureReveal();
    swiper.on("slideChangeTransitionStart", restartProductsFeatureReveal);
  }

  function productText(value, lang = state.lang) {
    if (!value || typeof value !== "object") return value || "";
    return value[lang] || value.en || "";
  }

  function extractWeight(text) {
    const match = String(text || "").match(/\b\d+(?:[.,]\d+)?\s?(?:kg|g)\b/i);
    return match ? match[0].replace(/\s+/g, "") : "400g";
  }

  function productWeight(product) {
    const weights = {
      coriander: "200g",
      "okra-zero": "750g"
    };
    return product.weight || weights[product.id] || extractWeight(product.spec?.[state.lang] || product.spec?.en || product.packaging?.[state.lang] || product.packaging?.en);
  }

  function renderProductsStageSlides() {
    const wrapper = document.querySelector(".products-coverflow .swiper-wrapper");
    if (!wrapper || !window.products?.length) return;
    const shortNames = {
      en: {
        "ardh-shawki": "خرشوف أقراص (أرضي شوكي)",
        "coriander": "كزبرة ناعمة",
        "eggplant": "باذنجان مشوي (مهروس)",
        "falafel": "فلافل",
        "foul": "فول أخضر (حبة كاملة)",
        "green-bean": "فاصوليا خضراء",
        "mango": "شرائح المانجو",
        "mlokhya-leafs": "ملوخية ورق",
        "mlokhya": "ملوخية ناعمة",
        "peas-carrots": "بازلاء مع جزر",
        "peas": "بازلاء خضراء",
        "peeled-foul": "فول مُقشر",
        "okra-zero": "بامية ممتازة (زيرو)",
        "okra-f1": "بامية (F1)",
        "okra-extra": "بامية إكسترا (فاين)"
      },
      de: {
        "ardh-shawki": "Artischockenböden",
        "coriander": "Koriander fein gehackt",
        "eggplant": "Geröstete Auberginenpaste",
        "foul": "Dicke Bohnen",
        "green-bean": "Junge Brechbohnen",
        "mango": "Mango in Streifen",
        "mlokhya-leafs": "Molokhia (Blätter)",
        "mlokhya": "Molokhia (gehackt)",
        "peas-carrots": "Erbsen & Karotten",
        "peas": "Grüne Erbsen",
        "peeled-foul": "Saubohnen (geschält)",
        "okra-zero": "Okraschoten (Zero)",
        "okra-f1": "Okraschoten F1",
        "okra-extra": "Okra Extra (Fein)"
      }
    };
    wrapper.innerHTML = window.products.filter((product) => product.category === "vegetables").map((product) => {
      const name = shortNames[state.lang]?.[product.id] || productText(product.name, state.lang);
      const weight = productWeight(product);
      const nameDir = state.lang === "en" ? ' dir="rtl" lang="ar"' : "";
      return `
        <article class="swiper-slide product-stage-card" data-product-id="${product.id}">
          <img class="product-stage-image" src="${product.image}" alt="${productText(product.alt, state.lang) || name}" loading="lazy">
          <div class="product-stage-label"><h3${nameDir}>${name} (${weight})</h3></div>
        </article>`;
    }).join("");
  }

  function refreshProductsStageCarousel() {
    const carousel = document.querySelector(".products-coverflow");
    if (!carousel || !window.Swiper || !window.products?.length) return;
    if (state.productsStageSwiper) {
      state.productsStageSwiper.destroy(true, true);
    }
    renderProductsStageSlides();
    state.productsStageSwiper = createProductsStageSwiper(carousel);
    setupProductsStageAutoplayHover(carousel, state.productsStageSwiper);
    setupProductsFeatureReveal(state.productsStageSwiper);
  }

  function setupProductsStageSnap() {
    const stage = document.querySelector(".products-stage-section");
    if (document.body.dataset.page !== "products" || !stage || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let ticking = false;
    let snapping = false;
    let snapped = false;
    let lastY = window.scrollY;

    function updateSnapState() {
      const currentY = window.scrollY;
      const direction = currentY > lastY ? "down" : "up";
      const rect = stage.getBoundingClientRect();
      const viewHeight = window.innerHeight;
      const approachingFromAbove = direction === "down" && rect.top > 0 && rect.top < viewHeight * 0.62;
      const approachingFromBelow = direction === "up" && rect.top < 0 && rect.bottom > viewHeight * 0.38;
      const farAway = rect.top > viewHeight * 0.86 || rect.bottom < viewHeight * 0.14;

      if (farAway) snapped = false;

      if (!snapping && !snapped && (approachingFromAbove || approachingFromBelow)) {
        snapping = true;
        snapped = true;
        stage.scrollIntoView({ behavior: "smooth", block: "start" });
        window.setTimeout(() => {
          snapping = false;
        }, 520);
      }

      lastY = currentY;
      ticking = false;
    }

    function requestSnapUpdate() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(updateSnapState);
    }

    window.addEventListener("scroll", requestSnapUpdate, { passive: true });
  }

  // Growing wreath: the stems draw upward and each grain or leaf sprouts as the stem reaches it.
  // Generated from the --ow-frame wreath geometry; replaces its clip-path reveal where JS runs.
  const OW_WREATH = "<svg class='ow-wreath' viewBox='0 0 100 100' aria-hidden='true' focusable='false'><path class='w-stem' pathLength='1' d='M44.4 89.6A40 40 0 0 1 28.8 16.1' fill='none' stroke='#d9a23a' stroke-width='1' stroke-linecap='round'/><g transform='translate(36.3 87.6) rotate(-188.0) scale(0.85)'><g class='w-bud' style='--t:0.10s'><path d='M0 0C2.4-1.7 5.6-1.9 8.5 0C5.6 1.9 2.4 1.7 0 0Z' fill='#f7be49'/><path d='M8.5 0L13 0' stroke='#f7be49' stroke-width='.5' stroke-linecap='round' opacity='.8'/></g></g><g transform='translate(36.3 87.6) rotate(-132.0) scale(0.85)'><g class='w-bud' style='--t:0.15s'><path d='M0 0C2.4-1.7 5.6-1.9 8.5 0C5.6 1.9 2.4 1.7 0 0Z' fill='#f7be49'/><path d='M8.5 0L13 0' stroke='#f7be49' stroke-width='.5' stroke-linecap='round' opacity='.8'/></g></g><g transform='translate(28.2 83.5) rotate(-175.0) scale(0.85)'><g class='w-bud' style='--t:0.21s'><path d='M0 0C2.4-1.7 5.6-1.9 8.5 0C5.6 1.9 2.4 1.7 0 0Z' fill='#f7be49'/><path d='M8.5 0L13 0' stroke='#f7be49' stroke-width='.5' stroke-linecap='round' opacity='.8'/></g></g><g transform='translate(28.2 83.5) rotate(-119.0) scale(0.85)'><g class='w-bud' style='--t:0.26s'><path d='M0 0C2.4-1.7 5.6-1.9 8.5 0C5.6 1.9 2.4 1.7 0 0Z' fill='#f7be49'/><path d='M8.5 0L13 0' stroke='#f7be49' stroke-width='.5' stroke-linecap='round' opacity='.8'/></g></g><g transform='translate(21.2 77.8) rotate(-162.0) scale(0.85)'><g class='w-bud' style='--t:0.33s'><path d='M0 0C2.4-1.7 5.6-1.9 8.5 0C5.6 1.9 2.4 1.7 0 0Z' fill='#f7be49'/><path d='M8.5 0L13 0' stroke='#f7be49' stroke-width='.5' stroke-linecap='round' opacity='.8'/></g></g><g transform='translate(21.2 77.8) rotate(-106.0) scale(0.85)'><g class='w-bud' style='--t:0.38s'><path d='M0 0C2.4-1.7 5.6-1.9 8.5 0C5.6 1.9 2.4 1.7 0 0Z' fill='#f7be49'/><path d='M8.5 0L13 0' stroke='#f7be49' stroke-width='.5' stroke-linecap='round' opacity='.8'/></g></g><g transform='translate(15.7 70.6) rotate(-149.0) scale(0.85)'><g class='w-bud' style='--t:0.44s'><path d='M0 0C2.4-1.7 5.6-1.9 8.5 0C5.6 1.9 2.4 1.7 0 0Z' fill='#f7be49'/><path d='M8.5 0L13 0' stroke='#f7be49' stroke-width='.5' stroke-linecap='round' opacity='.8'/></g></g><g transform='translate(15.7 70.6) rotate(-93.0) scale(0.85)'><g class='w-bud' style='--t:0.49s'><path d='M0 0C2.4-1.7 5.6-1.9 8.5 0C5.6 1.9 2.4 1.7 0 0Z' fill='#f7be49'/><path d='M8.5 0L13 0' stroke='#f7be49' stroke-width='.5' stroke-linecap='round' opacity='.8'/></g></g><g transform='translate(12.0 62.4) rotate(-136.0) scale(0.85)'><g class='w-bud' style='--t:0.55s'><path d='M0 0C2.4-1.7 5.6-1.9 8.5 0C5.6 1.9 2.4 1.7 0 0Z' fill='#f7be49'/><path d='M8.5 0L13 0' stroke='#f7be49' stroke-width='.5' stroke-linecap='round' opacity='.8'/></g></g><g transform='translate(12.0 62.4) rotate(-80.0) scale(0.85)'><g class='w-bud' style='--t:0.60s'><path d='M0 0C2.4-1.7 5.6-1.9 8.5 0C5.6 1.9 2.4 1.7 0 0Z' fill='#f7be49'/><path d='M8.5 0L13 0' stroke='#f7be49' stroke-width='.5' stroke-linecap='round' opacity='.8'/></g></g><g transform='translate(10.2 53.5) rotate(-123.0) scale(0.85)'><g class='w-bud' style='--t:0.66s'><path d='M0 0C2.4-1.7 5.6-1.9 8.5 0C5.6 1.9 2.4 1.7 0 0Z' fill='#f7be49'/><path d='M8.5 0L13 0' stroke='#f7be49' stroke-width='.5' stroke-linecap='round' opacity='.8'/></g></g><g transform='translate(10.2 53.5) rotate(-67.0) scale(0.85)'><g class='w-bud' style='--t:0.71s'><path d='M0 0C2.4-1.7 5.6-1.9 8.5 0C5.6 1.9 2.4 1.7 0 0Z' fill='#f7be49'/><path d='M8.5 0L13 0' stroke='#f7be49' stroke-width='.5' stroke-linecap='round' opacity='.8'/></g></g><g transform='translate(10.4 44.4) rotate(-110.0) scale(0.85)'><g class='w-bud' style='--t:0.77s'><path d='M0 0C2.4-1.7 5.6-1.9 8.5 0C5.6 1.9 2.4 1.7 0 0Z' fill='#f7be49'/><path d='M8.5 0L13 0' stroke='#f7be49' stroke-width='.5' stroke-linecap='round' opacity='.8'/></g></g><g transform='translate(10.4 44.4) rotate(-54.0) scale(0.85)'><g class='w-bud' style='--t:0.82s'><path d='M0 0C2.4-1.7 5.6-1.9 8.5 0C5.6 1.9 2.4 1.7 0 0Z' fill='#f7be49'/><path d='M8.5 0L13 0' stroke='#f7be49' stroke-width='.5' stroke-linecap='round' opacity='.8'/></g></g><g transform='translate(12.7 35.7) rotate(-97.0) scale(0.85)'><g class='w-bud' style='--t:0.88s'><path d='M0 0C2.4-1.7 5.6-1.9 8.5 0C5.6 1.9 2.4 1.7 0 0Z' fill='#f7be49'/><path d='M8.5 0L13 0' stroke='#f7be49' stroke-width='.5' stroke-linecap='round' opacity='.8'/></g></g><g transform='translate(12.7 35.7) rotate(-41.0) scale(0.85)'><g class='w-bud' style='--t:0.93s'><path d='M0 0C2.4-1.7 5.6-1.9 8.5 0C5.6 1.9 2.4 1.7 0 0Z' fill='#f7be49'/><path d='M8.5 0L13 0' stroke='#f7be49' stroke-width='.5' stroke-linecap='round' opacity='.8'/></g></g><g transform='translate(16.8 27.6) rotate(-84.0) scale(0.85)'><g class='w-bud' style='--t:0.99s'><path d='M0 0C2.4-1.7 5.6-1.9 8.5 0C5.6 1.9 2.4 1.7 0 0Z' fill='#f7be49'/><path d='M8.5 0L13 0' stroke='#f7be49' stroke-width='.5' stroke-linecap='round' opacity='.8'/></g></g><g transform='translate(16.8 27.6) rotate(-28.0) scale(0.85)'><g class='w-bud' style='--t:1.04s'><path d='M0 0C2.4-1.7 5.6-1.9 8.5 0C5.6 1.9 2.4 1.7 0 0Z' fill='#f7be49'/><path d='M8.5 0L13 0' stroke='#f7be49' stroke-width='.5' stroke-linecap='round' opacity='.8'/></g></g><g transform='translate(22.7 20.7) rotate(-71.0) scale(0.85)'><g class='w-bud' style='--t:1.11s'><path d='M0 0C2.4-1.7 5.6-1.9 8.5 0C5.6 1.9 2.4 1.7 0 0Z' fill='#f7be49'/><path d='M8.5 0L13 0' stroke='#f7be49' stroke-width='.5' stroke-linecap='round' opacity='.8'/></g></g><g transform='translate(22.7 20.7) rotate(-15.0) scale(0.85)'><g class='w-bud' style='--t:1.16s'><path d='M0 0C2.4-1.7 5.6-1.9 8.5 0C5.6 1.9 2.4 1.7 0 0Z' fill='#f7be49'/><path d='M8.5 0L13 0' stroke='#f7be49' stroke-width='.5' stroke-linecap='round' opacity='.8'/></g></g><g transform='translate(30.0 15.4) rotate(-58.0) scale(0.95)'><g class='w-bud' style='--t:1.20s'><path d='M0 0C2.4-1.7 5.6-1.9 8.5 0C5.6 1.9 2.4 1.7 0 0Z' fill='#f7be49'/><path d='M8.5 0L13 0' stroke='#f7be49' stroke-width='.5' stroke-linecap='round' opacity='.8'/></g></g><path class='w-stem' pathLength='1' d='M55.6 89.6A40 40 0 0 0 71.2 16.1' fill='none' stroke='#6aa233' stroke-width='1' stroke-linecap='round'/><g transform='translate(63.7 87.6) rotate(-54.0) scale(0.55)'><g class='w-bud' style='--t:0.10s'><path d='M0 0C5-3.6 12.5-3.8 19 0C12.5 3.4 5 3.2 0 0Z' fill='#AFE1AF' fill-opacity='.9'/><path d='M1.5 0Q9 -.6 17 0' fill='none' stroke='rgba(8,20,10,.35)' stroke-width='.6'/></g></g><g transform='translate(63.7 87.6) rotate(14.0) scale(0.55)'><g class='w-bud' style='--t:0.15s'><path d='M0 0C5-3.6 12.5-3.8 19 0C12.5 3.4 5 3.2 0 0Z' fill='#88c345' fill-opacity='.9'/><path d='M1.5 0Q9 -.6 17 0' fill='none' stroke='rgba(8,20,10,.35)' stroke-width='.6'/></g></g><g transform='translate(73.5 82.4) rotate(-70.0) scale(0.55)'><g class='w-bud' style='--t:0.24s'><path d='M0 0C5-3.6 12.5-3.8 19 0C12.5 3.4 5 3.2 0 0Z' fill='#88c345' fill-opacity='.9'/><path d='M1.5 0Q9 -.6 17 0' fill='none' stroke='rgba(8,20,10,.35)' stroke-width='.6'/></g></g><g transform='translate(73.5 82.4) rotate(-2.0) scale(0.55)'><g class='w-bud' style='--t:0.29s'><path d='M0 0C5-3.6 12.5-3.8 19 0C12.5 3.4 5 3.2 0 0Z' fill='#AFE1AF' fill-opacity='.9'/><path d='M1.5 0Q9 -.6 17 0' fill='none' stroke='rgba(8,20,10,.35)' stroke-width='.6'/></g></g><g transform='translate(81.5 74.6) rotate(-86.0) scale(0.55)'><g class='w-bud' style='--t:0.38s'><path d='M0 0C5-3.6 12.5-3.8 19 0C12.5 3.4 5 3.2 0 0Z' fill='#AFE1AF' fill-opacity='.9'/><path d='M1.5 0Q9 -.6 17 0' fill='none' stroke='rgba(8,20,10,.35)' stroke-width='.6'/></g></g><g transform='translate(81.5 74.6) rotate(-18.0) scale(0.55)'><g class='w-bud' style='--t:0.43s'><path d='M0 0C5-3.6 12.5-3.8 19 0C12.5 3.4 5 3.2 0 0Z' fill='#88c345' fill-opacity='.9'/><path d='M1.5 0Q9 -.6 17 0' fill='none' stroke='rgba(8,20,10,.35)' stroke-width='.6'/></g></g><g transform='translate(87.1 65.0) rotate(-102.0) scale(0.55)'><g class='w-bud' style='--t:0.51s'><path d='M0 0C5-3.6 12.5-3.8 19 0C12.5 3.4 5 3.2 0 0Z' fill='#88c345' fill-opacity='.9'/><path d='M1.5 0Q9 -.6 17 0' fill='none' stroke='rgba(8,20,10,.35)' stroke-width='.6'/></g></g><g transform='translate(87.1 65.0) rotate(-34.0) scale(0.55)'><g class='w-bud' style='--t:0.56s'><path d='M0 0C5-3.6 12.5-3.8 19 0C12.5 3.4 5 3.2 0 0Z' fill='#AFE1AF' fill-opacity='.9'/><path d='M1.5 0Q9 -.6 17 0' fill='none' stroke='rgba(8,20,10,.35)' stroke-width='.6'/></g></g><g transform='translate(89.8 54.2) rotate(-118.0) scale(0.55)'><g class='w-bud' style='--t:0.65s'><path d='M0 0C5-3.6 12.5-3.8 19 0C12.5 3.4 5 3.2 0 0Z' fill='#AFE1AF' fill-opacity='.9'/><path d='M1.5 0Q9 -.6 17 0' fill='none' stroke='rgba(8,20,10,.35)' stroke-width='.6'/></g></g><g transform='translate(89.8 54.2) rotate(-50.0) scale(0.55)'><g class='w-bud' style='--t:0.70s'><path d='M0 0C5-3.6 12.5-3.8 19 0C12.5 3.4 5 3.2 0 0Z' fill='#88c345' fill-opacity='.9'/><path d='M1.5 0Q9 -.6 17 0' fill='none' stroke='rgba(8,20,10,.35)' stroke-width='.6'/></g></g><g transform='translate(89.4 43.1) rotate(-134.0) scale(0.55)'><g class='w-bud' style='--t:0.79s'><path d='M0 0C5-3.6 12.5-3.8 19 0C12.5 3.4 5 3.2 0 0Z' fill='#88c345' fill-opacity='.9'/><path d='M1.5 0Q9 -.6 17 0' fill='none' stroke='rgba(8,20,10,.35)' stroke-width='.6'/></g></g><g transform='translate(89.4 43.1) rotate(-66.0) scale(0.55)'><g class='w-bud' style='--t:0.84s'><path d='M0 0C5-3.6 12.5-3.8 19 0C12.5 3.4 5 3.2 0 0Z' fill='#AFE1AF' fill-opacity='.9'/><path d='M1.5 0Q9 -.6 17 0' fill='none' stroke='rgba(8,20,10,.35)' stroke-width='.6'/></g></g><g transform='translate(86.0 32.5) rotate(-150.0) scale(0.55)'><g class='w-bud' style='--t:0.93s'><path d='M0 0C5-3.6 12.5-3.8 19 0C12.5 3.4 5 3.2 0 0Z' fill='#AFE1AF' fill-opacity='.9'/><path d='M1.5 0Q9 -.6 17 0' fill='none' stroke='rgba(8,20,10,.35)' stroke-width='.6'/></g></g><g transform='translate(86.0 32.5) rotate(-82.0) scale(0.55)'><g class='w-bud' style='--t:0.98s'><path d='M0 0C5-3.6 12.5-3.8 19 0C12.5 3.4 5 3.2 0 0Z' fill='#88c345' fill-opacity='.9'/><path d='M1.5 0Q9 -.6 17 0' fill='none' stroke='rgba(8,20,10,.35)' stroke-width='.6'/></g></g><g transform='translate(79.7 23.2) rotate(-166.0) scale(0.55)'><g class='w-bud' style='--t:1.06s'><path d='M0 0C5-3.6 12.5-3.8 19 0C12.5 3.4 5 3.2 0 0Z' fill='#88c345' fill-opacity='.9'/><path d='M1.5 0Q9 -.6 17 0' fill='none' stroke='rgba(8,20,10,.35)' stroke-width='.6'/></g></g><g transform='translate(79.7 23.2) rotate(-98.0) scale(0.55)'><g class='w-bud' style='--t:1.11s'><path d='M0 0C5-3.6 12.5-3.8 19 0C12.5 3.4 5 3.2 0 0Z' fill='#AFE1AF' fill-opacity='.9'/><path d='M1.5 0Q9 -.6 17 0' fill='none' stroke='rgba(8,20,10,.35)' stroke-width='.6'/></g></g><g transform='translate(70.0 15.4) rotate(-125.0) scale(0.6)'><g class='w-bud' style='--t:1.20s'><path d='M0 0C5-3.6 12.5-3.8 19 0C12.5 3.4 5 3.2 0 0Z' fill='#88c345' fill-opacity='.9'/><path d='M1.5 0Q9 -.6 17 0' fill='none' stroke='rgba(8,20,10,.35)' stroke-width='.6'/></g></g></svg>";
  function initWreaths() {
    document.querySelectorAll(".home-partner .contact-reach-icon, .home-commitment-number, .map-address-icon").forEach((el) => {
      el.insertAdjacentHTML("afterbegin", OW_WREATH);
      el.classList.add("has-wreath");
    });
  }

  function initScrollReveal() {
    const targets = document.querySelectorAll(
      ".why-choose .why-card-grid, " +
      ".home-partner .contact-reach, .home-commitments li, .journey-steps, .about-closing-card, " +
      ".contact-command-heading, .team-showcase-heading, .about-story, .contact-signal, .contact-team-card, .team-alt-row, .team-plain-row, .contact-map-frame, .about-story-name"
    );
    if (!targets.length) return;
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      targets.forEach((el) => el.classList.add("in-view"));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          observer.unobserve(entry.target);
        }
      });
    // Start once the element is ~30% up the screen, not as it peeks in.
    }, { threshold: 0.2, rootMargin: "0px 0px -30% 0px" });
    targets.forEach((el) => observer.observe(el));
  }

  function setupAutoHideChrome() {
    const header = document.querySelector(".site-header");
    const floating = document.body.dataset.page === "contact" ? null : document.querySelector(".floating-social");
    if (!header && !floating) return;

    const IDLE_DELAY = 8000;
    let idleTimer = null;

    function isMenuOpen() {
      return document.querySelector(".primary-nav")?.classList.contains("open");
    }

    function show() {
      header?.classList.remove("is-chrome-hidden");
      floating?.classList.add("-visible");
    }

    function hide() {
      if (isMenuOpen()) return;
      header?.classList.add("is-chrome-hidden");
      floating?.classList.remove("-visible");
    }

    function scheduleHide() {
      window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(hide, IDLE_DELAY);
    }

    function handleActivity() {
      show();
      scheduleHide();
    }

    handleActivity();

    window.addEventListener("mousemove", handleActivity, { passive: true });
    window.addEventListener("touchstart", handleActivity, { passive: true });
    window.addEventListener("pointerdown", handleActivity, { passive: true });
    window.addEventListener("scroll", handleActivity, { passive: true });
    header?.addEventListener("focusin", handleActivity);
    floating?.addEventListener("focusin", handleActivity);
  }

  function categoryLabel(category) {
    const categoryData = window.productCategories?.find((item) => item.id === category);
    return categoryData?.name?.[state.lang] || category;
  }

  function renderHomeProductTabs() {
    const list = document.getElementById("home-product-tab-list");
    const panel = document.getElementById("home-product-panel");
    if (!list || !panel || !window.productCategories?.length) return;
    const categories = window.productCategories;
    state.homeProductCategory = state.homeProductCategory || categories[0].id;
    const activeCategory = categories.find((category) => category.id === state.homeProductCategory) || categories[0];

    list.innerHTML = "";
    categories.forEach((category) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "product-tab";
      button.id = `home-tab-${category.id}`;
      button.setAttribute("role", "tab");
      button.setAttribute("aria-selected", String(category.id === activeCategory.id));
      button.setAttribute("aria-controls", "home-product-panel");
      button.classList.toggle("active", category.id === activeCategory.id);
      const icon = category.iconImage
        ? `<img src="${category.iconImage}" alt="" loading="lazy">`
        : category.icon;
      button.innerHTML = `<span class="product-tab-icon" aria-hidden="true">${icon}</span><span>${category.name[state.lang]}</span>`;
      button.addEventListener("click", () => {
        state.homeProductCategory = category.id;
        renderHomeProductTabs();
      });
      list.appendChild(button);
    });

    panel.classList.remove("is-swapping");
    void panel.offsetWidth;
    panel.classList.add("is-swapping");
    document.getElementById("home-product-image").src = activeCategory.image;
    document.getElementById("home-product-image").alt = activeCategory.alt[state.lang];
    document.getElementById("home-product-title").textContent = activeCategory.name[state.lang];
    document.getElementById("home-product-description").textContent = activeCategory.description[state.lang];
    panel.setAttribute("aria-labelledby", `home-tab-${activeCategory.id}`);
  }

  // Gold line icons for the product filter pills.
  const FILTER_ICONS = Object.fromEntries(Object.entries({
    all: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
    cheese: '<path d="M3 15l11-9 7 6v6H3z"/><path d="M3 15h18"/><circle cx="9" cy="17.5" r="1"/><circle cx="15.5" cy="12" r="1"/>',
    dairy: '<path d="M9 3h6v3l2 3v11a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V9l2-3z"/><path d="M7 13h10"/>',
    meat: '<path d="M15 5a5 5 0 0 1 2.5 9.3L11 18l-2 2-3-3 2-2 3.7-6.5A5 5 0 0 1 15 5z"/><path d="M6 17l-2.5 2.5"/>',
    vegetables: '<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z"/><path d="M5 19l8-8"/>'
  }).map(([k, d]) => [k, `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${d}</svg>`]));

  function renderProducts(active = document.querySelector(".filter-bar button.active")?.dataset.filter || "all") {
    const grid = document.getElementById("product-grid");
    const bar = document.getElementById("filter-bar");
    if (!grid || !bar || !window.products) return;

    const categoryOrder = window.productCategories ? window.productCategories.map((c) => c.id) : [];
    const availableCategories = [...new Set(window.products.map((product) => product.category))];
    const orderedCategories = [
      ...categoryOrder.filter((id) => availableCategories.includes(id)),
      ...availableCategories.filter((id) => !categoryOrder.includes(id))
    ];
    const categories = ["all", ...orderedCategories];

    bar.innerHTML = "";
    categories.forEach((category) => {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.filter = category;
      const label = document.createElement("span");
      label.textContent = category === "all" ? t("products.filter.all") : categoryLabel(category);
      button.innerHTML = FILTER_ICONS[category] || FILTER_ICONS.vegetables;
      button.appendChild(label);
      button.classList.toggle("active", category === active);
      button.addEventListener("click", () => renderProducts(category));
      bar.appendChild(button);
    });
    grid.innerHTML = "";
    window.products
      .filter((product) => active === "all" || product.category === active)
      .forEach((product) => {
        const specText = (typeof product.spec === "object" ? product.spec[state.lang] : product.spec) || "";
        const card = document.createElement("article");
        card.className = `product-card product-${product.id} product-category-${product.category}`;
        const weightBadge = product.category === "vegetables" ? `<span class="product-card-weight">${productWeight(product)}</span>` : "";
        card.innerHTML = `
          ${weightBadge}
          <div class="card-img">
            <img src="${product.image}" alt="${product.alt?.[state.lang] || ''}" loading="lazy">
          </div>
          <div class="card-content">
            <h3 class="card-title">${product.name[state.lang]}</h3>
            <p class="card-subtitle">${categoryLabel(product.category)}</p>
            ${specText ? `<p class="card-spec">${specText}</p>` : ""}
            <h4 class="bg-title">${product.name[state.lang]}</h4>
            <button class="btn-action" type="button">${t("products.card.details")}</button>
          </div>`;
        card.querySelector("button").addEventListener("click", (event) => {
          event.stopPropagation();
          openModal(product);
        });
        card.addEventListener("click", () => openModal(product));
        grid.appendChild(card);
      });
  }

  function openModal(product) {
    const modal = document.getElementById("product-modal");
    if (!modal) return;
    state.lastFocus = document.activeElement;
    modal.hidden = false;
    document.body.classList.add("modal-open");
    document.getElementById("modal-image").src = product.image;
    document.getElementById("modal-image").alt = product.alt?.[state.lang] || "";
    document.getElementById("modal-title").textContent = product.name[state.lang];
    document.getElementById("modal-description").textContent = product.description[state.lang];

    const packagingText = typeof product.packaging === "object" ? product.packaging[state.lang] : product.packaging;
    const storageText = typeof product.storage === "object" ? product.storage[state.lang] : product.storage;
    const originText = typeof product.origin === "object" ? product.origin[state.lang] : product.origin;

    document.getElementById("modal-packaging").textContent = packagingText || "-";
    document.getElementById("modal-storage").textContent = storageText || "-";
    document.getElementById("modal-origin").textContent = originText || "-";
    modal.querySelector(".modal-close").focus();
  }

  function closeModal() {
    const modal = document.getElementById("product-modal");
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove("modal-open");
    state.lastFocus?.focus();
  }

  function setupModal() {
    const modal = document.getElementById("product-modal");
    if (!modal) return;
    modal.addEventListener("click", (event) => {
      if (event.target.matches("[data-close-modal]")) closeModal();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeModal();
      if (event.key !== "Tab" || modal.hidden) return;
      const focusable = [...modal.querySelectorAll("button, [href], input, textarea, select, [tabindex]:not([tabindex='-1'])")];
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
  }

  function setupContactForm() {
    const form = document.getElementById("contact-form");
    if (!form) return;
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const status = document.getElementById("form-status");
      if (!form.checkValidity()) {
        status.textContent = t("contact.form.required");
        form.reportValidity();
        return;
      }
      const data = new FormData(form);
      const subject = encodeURIComponent(`Orient Welt inquiry from ${data.get("name")}`);
      const body = encodeURIComponent(`Name: ${data.get("name")}\nCompany: ${data.get("company")}\nEmail: ${data.get("email")}\nPhone: ${data.get("phone")}\n\n${data.get("message")}`);
      // Placeholder form handling: replace mailto with a real backend endpoint later.
      window.location.href = `mailto:info@orientwelt.com?subject=${subject}&body=${body}`;
      status.textContent = t("contact.form.success");
    });
  }

  function initGlobalTradeGlobe() {
    const chartElement = document.getElementById("trade-flow-globe");
    if (!chartElement) return;
    if (!window.am5 || !window.am5map || !window.am5geodata_worldLow) {
      chartElement.className = "trade-flow-fallback";
      chartElement.textContent = t("home.trade.fallback");
      return;
    }

    am5.ready(function () {
      am5.array.each(am5.registry.rootElements, function (rootElement) {
        if (rootElement.dom.id === "trade-flow-globe") {
          rootElement.dispose();
        }
      });

      const styles = getComputedStyle(document.documentElement);
      const colorBlue = styles.getPropertyValue("--color-blue").trim() || "#177bb2";
      const colorGold = styles.getPropertyValue("--color-gold").trim() || "#f7be49";
      const colorOrange = styles.getPropertyValue("--color-orange").trim() || "#e38626";
      const pageBackground = styles.getPropertyValue("--color-white").trim() || "#ffffff";
      const baseCountry = "#AFE1AF";
      const tradeCountryIds = [
        "IQ", "SY", "SA", "KW", "BH", "QA", "YE", "OM", "JO", "LB", "PS",
        "EG", "TR", "IR", "BG", "MY", "AE", "MA", "DE"
      ];
      const germanyDestination = { longitude: 10.45, latitude: 51.16 };

      const root = am5.Root.new("trade-flow-globe");
      if (root._logo) {
        root._logo.dispose();
      }
      if (window.am5themes_Animated) {
        root.setThemes([am5themes_Animated.new(root)]);
      }

      const chart = root.container.children.push(am5map.MapChart.new(root, {
        projection: am5map.geoOrthographic(),
        panX: "rotateX",
        panY: "rotateY",
        wheelY: "none",
        rotationX: -42,
        rotationY: -32,
        maxZoomLevel: 1.6,
        minZoomLevel: 1
      }));

      const backgroundSeries = chart.series.unshift(am5map.MapPolygonSeries.new(root, {}));
      backgroundSeries.mapPolygons.template.setAll({
        fill: am5.color(pageBackground),
        fillOpacity: 1,
        strokeOpacity: 0
      });
      backgroundSeries.data.push({
        geometry: am5map.getGeoRectangle(90, 180, -90, -180)
      });

      const polygonSeries = chart.series.push(am5map.MapPolygonSeries.new(root, {
        geoJSON: am5geodata_worldLow
      }));
      polygonSeries.mapPolygons.template.setAll({
        fill: am5.color(baseCountry),
        fillOpacity: 0.9,
        stroke: am5.color("#ffffff"),
        strokeWidth: 0.45,
        strokeOpacity: 0.72,
        interactive: true
      });
      polygonSeries.mapPolygons.template.states.create("hover", {
        fill: am5.color(baseCountry)
      });
      polygonSeries.events.on("datavalidated", function () {
        am5.array.each(polygonSeries.dataItems, function (dataItem) {
          const id = dataItem.get("id");
          const polygon = dataItem.get("mapPolygon");
          if (!polygon) return;
          if (tradeCountryIds.includes(id)) {
            polygon.setAll({
              fill: am5.color(colorBlue),
              fillOpacity: 0.86,
              cursorOverStyle: "pointer"
            });
            polygon.events.on("pointerover", function () {
              polygon.setAll({
                fill: am5.color(colorBlue),
                fillOpacity: 1,
                stroke: am5.color(colorGold),
                strokeWidth: 0.9
              });
            });
            polygon.events.on("pointerout", function () {
              polygon.setAll({
                fill: am5.color(colorBlue),
                fillOpacity: 0.86,
                stroke: am5.color("#ffffff"),
                strokeWidth: 0.45
              });
            });
          }
        });
      });

      const sankeySeries = chart.series.push(am5map.MapSankeySeries.new(root, {
        polygonSeries: polygonSeries,
        maxWidth: 0.6,
        minWidth: 0.14,
        controlPointDistance: 0.18,
        resolution: 64,
        nodeType: "circle",
        nodePadding: 0.04
      }));

      sankeySeries.mapPolygons.template.setAll({
        fill: am5.color(colorGold),
        fillOpacity: 0.58,
        stroke: am5.color(colorGold),
        strokeOpacity: 0.62,
        strokeWidth: 0.14,
        interactive: false
      });
      sankeySeries.mapPolygons.template.states.create("hover", {
        fillOpacity: 0.82
      });
      // Hide MapSankey's proportional endpoint nodes; a fixed-size point layer below keeps every country marker the same size.
      sankeySeries.nodes.mapPolygons.template.setAll({
        fillOpacity: 0,
        strokeOpacity: 0
      });
      sankeySeries.bullets.push(function () {
        return am5.Bullet.new(root, {
          locationX: 0,
          autoRotate: true,
          sprite: am5.Circle.new(root, {
            radius: 2.4,
            fill: am5.color("#9b5b00"),
            stroke: am5.color("#ffffff"),
            strokeWidth: 1.5
          })
        });
      });

      const northSeaHamburg = [
        { longitude: -5.35, latitude: 36.05 },
        { longitude: -9.4, latitude: 43.8 },
        { longitude: -4.8, latitude: 49.2 },
        { longitude: 2.2, latitude: 51.6 },
        { longitude: 6.3, latitude: 54.3 }
      ];
      const medToHamburg = [
        { longitude: 26.2, latitude: 34.7 },
        { longitude: 16.5, latitude: 36.1 },
        { longitude: 4.8, latitude: 36.4 },
        ...northSeaHamburg
      ];
      const suezToHamburg = [
        { longitude: 32.55, latitude: 29.97 },
        { longitude: 32.31, latitude: 31.27 },
        ...medToHamburg
      ];
      const gulfToHamburg = [
        { longitude: 56.5, latitude: 26.3 },
        { longitude: 58.7, latitude: 22.5 },
        { longitude: 56.7, latitude: 17.0 },
        { longitude: 45.2, latitude: 12.6 },
        { longitude: 40.0, latitude: 14.5 },
        { longitude: 35.0, latitude: 22.0 },
        ...suezToHamburg
      ];
      const westMedToHamburg = [
        { longitude: 4.8, latitude: 36.4 },
        ...northSeaHamburg
      ];
      const atlanticToHamburg = [
        { longitude: -9.4, latitude: 43.8 },
        { longitude: -4.8, latitude: 49.2 },
        { longitude: 2.2, latitude: 51.6 },
        { longitude: 6.3, latitude: 54.3 }
      ];
      const tradeFlows = [
        ["Iraq → Germany", 650, 43.68, 33.22, [{ longitude: 48.55, latitude: 29.96 }, ...gulfToHamburg]],
        ["Syria → Germany", 280, 38.99, 34.8, [{ longitude: 35.78, latitude: 35.52 }, ...medToHamburg]],
        ["Saudi Arabia → Germany", 720, 45.08, 23.89, [{ longitude: 39.15, latitude: 21.48 }, { longitude: 38.7, latitude: 22.0 }, { longitude: 37.2, latitude: 24.5 }, ...suezToHamburg]],
        ["Kuwait → Germany", 360, 47.48, 29.31, [{ longitude: 48.0, latitude: 29.38 }, ...gulfToHamburg]],
        ["Bahrain → Germany", 210, 50.56, 26.07, [{ longitude: 50.62, latitude: 26.25 }, ...gulfToHamburg]],
        ["Qatar → Germany", 240, 51.18, 25.35, [{ longitude: 51.58, latitude: 25.28 }, ...gulfToHamburg]],
        ["Yemen → Germany", 310, 47.5, 15.55, [{ longitude: 45.02, latitude: 12.78 }, { longitude: 42.8, latitude: 12.7 }, { longitude: 40.0, latitude: 14.5 }, { longitude: 35.0, latitude: 22.0 }, ...suezToHamburg]],
        ["Oman → Germany", 290, 57.0, 21.0, [{ longitude: 58.56, latitude: 23.62 }, { longitude: 58.7, latitude: 22.5 }, { longitude: 56.7, latitude: 17.0 }, { longitude: 45.2, latitude: 12.6 }, { longitude: 40.0, latitude: 14.5 }, { longitude: 35.0, latitude: 22.0 }, ...suezToHamburg]],
        ["Jordan → Germany", 390, 36.24, 30.59, [{ longitude: 35.0, latitude: 29.53 }, { longitude: 34.8, latitude: 28.0 }, { longitude: 34.3, latitude: 24.0 }, ...suezToHamburg]],
        ["Lebanon → Germany", 260, 35.86, 33.85, [{ longitude: 35.49, latitude: 33.9 }, ...medToHamburg]],
        ["Palestine → Germany", 180, 35.23, 31.95, [{ longitude: 34.45, latitude: 31.5 }, ...medToHamburg]],
        ["Egypt → Germany", 850, 30.8, 26.82, [{ longitude: 32.31, latitude: 31.27 }, ...suezToHamburg]],
        ["Turkey → Germany", 620, 35.24, 38.96, [{ longitude: 29.0, latitude: 40.2 }, { longitude: 25.5, latitude: 42.7 }, { longitude: 20.5, latitude: 44.8 }, { longitude: 16.4, latitude: 48.2 }, { longitude: 12.5, latitude: 49.7 }]],
        ["Iran → Germany", 540, 53.69, 32.43, [{ longitude: 51.65, latitude: 27.18 }, ...gulfToHamburg]],
        ["Bulgaria → Germany", 220, 25.49, 42.73, [{ longitude: 22.9, latitude: 44.0 }, { longitude: 19.0, latitude: 45.8 }, { longitude: 16.4, latitude: 48.2 }, { longitude: 12.5, latitude: 49.7 }]],
        ["Malaysia → Germany", 430, 102.0, 4.21, [{ longitude: 103.8, latitude: 1.25 }, { longitude: 95.8, latitude: 5.9 }, { longitude: 78.0, latitude: 7.5 }, { longitude: 58.7, latitude: 12.0 }, { longitude: 45.2, latitude: 12.6 }, { longitude: 40.0, latitude: 14.5 }, { longitude: 35.0, latitude: 22.0 }, ...suezToHamburg]],
        ["UAE → Germany", 520, 53.85, 23.42, [{ longitude: 55.27, latitude: 25.2 }, ...gulfToHamburg]],
        ["Morocco → Germany", 470, -7.09, 31.79, [{ longitude: -7.62, latitude: 33.6 }, { longitude: -9.8, latitude: 35.6 }, ...atlanticToHamburg]]
      ];

      // Placeholder route/volume data. Replace values and waypoints with verified logistics data when available.
      sankeySeries.data.setAll(tradeFlows.map(function (flow) {
        return {
          route: flow[0],
          name: flow[0],
          sourceLongitude: flow[2],
          sourceLatitude: flow[3],
          targetLongitude: germanyDestination.longitude,
          targetLatitude: germanyDestination.latitude,
          value: flow[1],
          waypoints: flow[4]
        };
      }));

      const markerSeries = chart.series.push(am5map.MapPointSeries.new(root, {}));
      markerSeries.bullets.push(function (root, series, dataItem) {
        return am5.Bullet.new(root, {
          sprite: am5.Circle.new(root, {
            radius: 3,
            fill: am5.color(colorBlue),
            fillOpacity: 0.95,
            stroke: am5.color("#ffffff"),
            strokeWidth: 1.2
          })
        });
      });
      markerSeries.data.setAll([
        ...tradeFlows.map(function (flow) {
          return {
            name: flow[0].replace(" → Germany", ": placeholder exporter"),
            geometry: { type: "Point", coordinates: [flow[2], flow[3]] }
          };
        }),
        {
          name: "Germany: destination market",
          geometry: { type: "Point", coordinates: [germanyDestination.longitude, germanyDestination.latitude] }
        }
      ]);

      const bulletTimers = [];
      sankeySeries.events.on("datavalidated", function () {
        am5.array.each(sankeySeries.dataItems, function (dataItem, dataIndex) {
          if (!dataItem.bullets) return;
          am5.array.each(dataItem.bullets, function (bullet, bulletIndex) {
            const delay = ((dataIndex * 1733) + (bulletIndex * 719) + Math.floor(Math.random() * 2800)) % 18000;
            const duration = 24000 + ((dataIndex * 631) % 7000);
            bullet.set("locationX", 0);
            bulletTimers.push(window.setTimeout(function () {
              bullet.animate({
                key: "locationX",
                from: 0,
                to: 1,
                duration: duration,
                easing: am5.ease.linear,
                loops: Infinity
              });
            }, delay));
          });
        });
      });

      root.events.on("disposed", function () {
        bulletTimers.forEach(function (timer) {
          window.clearTimeout(timer);
        });
      });

      chart.appear(1000, 100);
    });
  }

  function initRotatingText() {
    const container = document.querySelector(".rotating-text");
    if (!container) return;
    const words = [...container.querySelectorAll(".word")];
    if (!words.length) return;

    if (state.rotatingTimer) {
      clearInterval(state.rotatingTimer);
      state.rotatingTimer = null;
    }

    const wordArray = [];
    let currentWord = 0;
    // Arabic (and other cursive/joining scripts) render as isolated, disconnected
    // glyphs if split into one span per character, so animate those as a single
    // unit instead of letter-by-letter.
    const isJoiningScript = getComputedStyle(container).direction === "rtl";

    function splitLetters(word) {
      const content = word.getAttribute("data-word-text") || word.textContent.trim();
      word.setAttribute("data-word-text", content);
      word.innerHTML = "";
      const letters = [];
      if (isJoiningScript) {
        const unit = document.createElement("span");
        unit.className = "letter";
        unit.textContent = content;
        word.appendChild(unit);
        letters.push(unit);
      } else {
        for (let i = 0; i < content.length; i++) {
          const letter = document.createElement("span");
          letter.className = "letter";
          letter.innerHTML = content.charAt(i) === " " ? "&nbsp;" : content.charAt(i);
          word.appendChild(letter);
          letters.push(letter);
        }
      }
      wordArray.push(letters);
    }

    words.forEach((word, index) => {
      word.style.opacity = index === 0 ? "1" : "0";
      splitLetters(word);
    });

    if (wordArray[0]) {
      wordArray[0].forEach((letter) => {
        letter.className = "letter in";
      });
    }

    function animateLetterOut(cw, i) {
      setTimeout(function () {
        if (cw && cw[i]) {
          cw[i].className = "letter out";
        }
      }, i * 80);
    }

    function animateLetterIn(nw, i) {
      setTimeout(function () {
        if (nw && nw[i]) {
          nw[i].className = "letter in";
        }
      }, 340 + (i * 80));
    }

    function changeWord() {
      if (!wordArray.length) return;
      const cw = wordArray[currentWord];
      const nextIndex = currentWord === wordArray.length - 1 ? 0 : currentWord + 1;
      const nw = wordArray[nextIndex];

      if (cw) {
        for (let i = 0; i < cw.length; i++) {
          animateLetterOut(cw, i);
        }
      }

      if (nw && nw.length) {
        for (let i = 0; i < nw.length; i++) {
          nw[i].className = "letter behind";
          if (nw[0]?.parentElement) {
            nw[0].parentElement.style.opacity = "1";
          }
          animateLetterIn(nw, i);
        }
      }

      currentWord = nextIndex;
    }

    state.rotatingTimer = setInterval(changeWord, 4000);
  }

  function initNameLetterGlow() {
    const el = document.querySelector(".about-story-name");
    if (!el || el.dataset.glowReady) return;
    const text = el.textContent;
    el.setAttribute("aria-label", text);
    el.textContent = "";
    const wrap = document.createElement("span");
    wrap.setAttribute("aria-hidden", "true");
    const chars = Array.from(text);
    const visibleCount = chars.filter((ch) => !/\s/.test(ch)).length;
    const revealStep = 0.05;
    const revealDuration = 0.7;
    const totalRevealTime = (visibleCount - 1) * revealStep + revealDuration;
    const sweepDuration = 5;
    const sweepStep = sweepDuration / visibleCount;
    let visibleIndex = 0;
    chars.forEach((ch) => {
      const span = document.createElement("span");
      span.className = "glow-letter";
      const i = /\s/.test(ch) ? Math.max(visibleIndex - 1, 0) : visibleIndex;
      const revealDelay = (i * revealStep).toFixed(2);
      const sweepDelay = (totalRevealTime + i * sweepStep).toFixed(2);
      span.style.animationDelay = revealDelay + "s, " + sweepDelay + "s";
      span.textContent = ch;
      wrap.appendChild(span);
      if (!/\s/.test(ch)) visibleIndex++;
    });
    el.appendChild(wrap);
    el.dataset.glowReady = "true";
  }

  function initMulticolorText() {
    const diacriticsG = /[ؐ-ًؚ-ٰٟۖ-ۭ]/g;
    const diacritic1 = /[ؐ-ًؚ-ٰٟۖ-ۭ]/;

    function renderSimple(el, full) {
      const base = full.replace(diacriticsG, "");
      el.textContent = "";
      el.classList.add("multicolor-text-overlay");
      const fullLayer = document.createElement("span");
      fullLayer.className = "tashkeel-full";
      fullLayer.setAttribute("aria-hidden", "true");
      fullLayer.textContent = full;
      const baseLayer = document.createElement("span");
      baseLayer.className = "tashkeel-base";
      baseLayer.setAttribute("aria-hidden", "true");
      baseLayer.textContent = base;
      el.append(fullLayer, baseLayer);
    }

    function splitLines(el, full) {
      el.textContent = full;
      const textNode = el.firstChild;
      if (!textNode) return [full];
      const range = document.createRange();
      const lines = [];
      let lineStart = 0;
      let lastTop = null;
      for (let i = 0; i < full.length; i++) {
        range.setStart(textNode, i);
        range.setEnd(textNode, i + 1);
        const rect = range.getClientRects()[0];
        if (!rect) continue;
        if (lastTop === null) {
          lastTop = rect.top;
        } else if (Math.abs(rect.top - lastTop) > 1) {
          lines.push(full.slice(lineStart, i));
          lineStart = i;
          lastTop = rect.top;
        }
      }
      lines.push(full.slice(lineStart));
      return lines;
    }

    function maskDiacritics(dup) {
      const lineText = dup.textContent;
      if (!diacritic1.test(lineText)) return;
      const textNode = dup.firstChild;
      const dupRect = dup.getBoundingClientRect();
      if (!dupRect.width || !dupRect.height) return;
      const range = document.createRange();
      const holes = [];
      for (let i = 0; i < lineText.length; i++) {
        if (!diacritic1.test(lineText[i])) continue;
        range.setStart(textNode, i);
        range.setEnd(textNode, i + 1);
        const rect = range.getClientRects()[0];
        if (!rect) continue;
        holes.push({
          left: rect.left - dupRect.left,
          top: rect.top - dupRect.top,
          width: rect.width,
          height: rect.height,
        });
      }
      if (!holes.length) return;
      const pad = 2;
      const rects = holes
        .map(
          (h) =>
            `<rect x="${(h.left - pad).toFixed(1)}" y="${(h.top - pad).toFixed(1)}" width="${(h.width + pad * 2).toFixed(1)}" height="${(h.height + pad * 2).toFixed(1)}" fill="black"/>`
        )
        .join("");
      const w = Math.ceil(dupRect.width);
      const hgt = Math.ceil(dupRect.height);
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${hgt}"><rect width="100%" height="100%" fill="white"/>${rects}</svg>`;
      const url = `url("data:image/svg+xml;base64,${btoa(svg)}")`;
      dup.style.maskImage = url;
      dup.style.webkitMaskImage = url;
      dup.style.maskSize = w + "px " + hgt + "px";
      dup.style.webkitMaskSize = w + "px " + hgt + "px";
      dup.style.maskRepeat = "no-repeat";
      dup.style.webkitMaskRepeat = "no-repeat";
    }

    function renderMasked(el, full) {
      const lines = splitLines(el, full);
      el.textContent = "";
      lines.forEach((lineText) => {
        const lineEl = document.createElement("span");
        lineEl.className = "tashkeel-mline";

        const fullLayer = document.createElement("span");
        fullLayer.className = "tashkeel-full";
        fullLayer.setAttribute("aria-hidden", "true");
        fullLayer.textContent = lineText;
        lineEl.append(fullLayer);

        const dup = document.createElement("span");
        dup.className = "tashkeel-mline-dup";
        dup.setAttribute("aria-hidden", "true");
        dup.textContent = lineText;
        lineEl.append(dup);

        el.append(lineEl);
        maskDiacritics(dup);
      });
    }

    const targets = [];
    document.querySelectorAll(".multicolor-text").forEach((el) => {
      if (el.dataset.multicolorReady) return;
      el.dataset.multicolorFull = el.textContent;
      el.setAttribute("aria-label", el.textContent);
      el.dataset.multicolorReady = "true";
      targets.push(el);
    });
    if (!targets.length) return;

    function renderAll() {
      targets.forEach((el) => {
        const full = el.dataset.multicolorFull;
        const usesAmiri = /amiri/i.test(getComputedStyle(el).fontFamily);
        if (usesAmiri) {
          renderMasked(el, full);
        } else {
          renderSimple(el, full);
        }
      });
    }
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(renderAll);
    } else {
      renderAll();
    }
    let resizeTimer;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(renderAll, 150);
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    if (document.body.dataset.lang) {
      state.lang = document.body.dataset.lang;
    }
    setupNavigation();
    setupCarousel();
    setupHomeHeroScrollEffect();
    setupStoryParallax();
    initHandwrittenHeading();
    setupProductsStageCarousel();
    setupProductsStageSnap();
    initNameLetterGlow();
    initWreaths();
    initScrollReveal();
    setupAutoHideChrome();
    setupModal();
    setupContactForm();
    initGlobalTradeGlobe();
    applyTranslations();
    initRotatingText();
    initMulticolorText();
  });
})();
