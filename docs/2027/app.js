(() => {
  const root = document.documentElement;
  const body = document.body;
  root.classList.add("has-js");

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const mobileMedia = window.matchMedia("(max-width: 820px)");

  const PAGE_LEAVE_MS = 150;
  const FESTIVAL_START_MS = new Date("2027-01-26T17:30:00+01:00").getTime();
  const FESTIVAL_END_MS = new Date("2027-02-07T03:00:00+01:00").getTime();

  const isReducedMotion = () => prefersReducedMotion.matches;

  /* -------------------------------------------------------------------------- */
  /* Toast Feedback                                                             */
  /* -------------------------------------------------------------------------- */
  let activeToastTimer = null;
  let activeToastEscHandler = null;

  function getToastRegion() {
    let region = document.querySelector("[data-toast-region]");
    if (!region) {
      region = document.getElementById("uka-toast-region");
    }
    if (!region) {
      region = document.createElement("div");
      region.id = "uka-toast-region";
      region.className = "uka-toast-region";
      region.setAttribute("aria-live", "polite");
      region.setAttribute("aria-atomic", "true");
      body.appendChild(region);
    }
    return region;
  }

  function applyFallbackToastStyles(region, toast) {
    // Only apply inline fallback positioning if CSS did not style the toast region.
    if (window.getComputedStyle(region).position === "static") {
      Object.assign(region.style, {
        position: "fixed",
        right: "20px",
        bottom: "20px",
        left: "20px",
        zIndex: "900",
        display: "flex",
        justifyContent: "flex-end",
        pointerEvents: "none",
      });
    }
    if (window.getComputedStyle(toast).backgroundColor === "rgba(0, 0, 0, 0)") {
      Object.assign(toast.style, {
        display: "flex",
        alignItems: "center",
        gap: "14px",
        maxWidth: "460px",
        padding: "14px 18px",
        background: "#171714",
        color: "#fff8dc",
        border: "2px solid #ffce00",
        boxShadow: "6px 6px 0 #f3272d",
        fontWeight: "700",
        fontSize: "0.9rem",
        pointerEvents: "auto",
      });
    }
  }

  function dismissToast(toast) {
    if (activeToastEscHandler) {
      document.removeEventListener("keydown", activeToastEscHandler);
      activeToastEscHandler = null;
    }
    if (!toast || !toast.isConnected) return;
    toast.classList.remove("is-visible");
    window.setTimeout(() => {
      if (toast.isConnected) toast.remove();
    }, 180);
  }

  function showToast(message) {
    if (!message) return;
    const region = getToastRegion();
    window.clearTimeout(activeToastTimer);
    if (activeToastEscHandler) {
      document.removeEventListener("keydown", activeToastEscHandler);
      activeToastEscHandler = null;
    }
    region.replaceChildren();

    const toast = document.createElement("div");
    toast.id = "uka-toast";
    toast.className = "uka-toast";
    toast.setAttribute("role", "status");

    const text = document.createElement("span");
    text.className = "uka-toast__msg";
    text.textContent = message;

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "uka-toast__close";
    closeBtn.setAttribute("aria-label", "Lukk melding");
    closeBtn.textContent = "Lukk";
    closeBtn.addEventListener("click", () => dismissToast(toast));

    toast.append(text, closeBtn);
    region.appendChild(toast);
    applyFallbackToastStyles(region, toast);

    activeToastEscHandler = (event) => {
      if (event.key === "Escape") {
        dismissToast(toast);
      }
    };
    document.addEventListener("keydown", activeToastEscHandler);

    window.requestAnimationFrame(() => {
      toast.classList.add("is-visible");
    });

    activeToastTimer = window.setTimeout(() => {
      dismissToast(toast);
    }, 4600);
  }

  /* -------------------------------------------------------------------------- */
  /* Hero Responsive Video Source                                               */
  /* -------------------------------------------------------------------------- */
  function initHeroVideo() {
    const heroVideo = document.getElementById("hero-video");
    if (!heroVideo) return;

    const button = document.querySelector(".pause");
    const sync = () => {
      const paused = heroVideo.paused;
      button.textContent = paused ? "▶ Spill av" : "Ⅱ Pause";
      body.classList.toggle("still", paused);
    };
    const update = () => {
      const path = mobileMedia.matches
        ? "/2026/assets/uka-banner-video-mobile-BI4durT-.mp4"
        : "/2026/assets/uka-banner-video-CZup1kec.mp4";
      if (heroVideo.getAttribute("src") !== path) heroVideo.src = path;
      if (isReducedMotion() || button.dataset.paused) heroVideo.pause();
      else heroVideo.play().catch(sync);
      sync();
    };
    button.onclick = () => {
      if (heroVideo.paused) {
        delete button.dataset.paused;
        heroVideo.play().catch(sync);
      } else {
        button.dataset.paused = "yes";
        heroVideo.pause();
      }
    };
    heroVideo.onplay = heroVideo.onpause = sync;
    mobileMedia.addEventListener("change", update);
    prefersReducedMotion.addEventListener("change", update);
    update();
  }

  /* -------------------------------------------------------------------------- */
  /* Navigation & Header Scroll                                                 */
  /* -------------------------------------------------------------------------- */
  let closeMobileMenu = () => {};

  function initNavigation() {
    const menuToggle = document.getElementById("menu-toggle");
    const mainNav = document.getElementById("main-nav");
    if (!menuToggle || !mainNav) return;

    const navLinks = Array.from(mainNav.querySelectorAll("a"));
    const compact = window.matchMedia("(max-width: 960px)");

    closeMobileMenu = () => {
      menuToggle.classList.remove("is-open");
      mainNav.classList.remove("is-open");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Åpne meny");
    };

    menuToggle.addEventListener("click", () => {
      const open = !mainNav.classList.contains("is-open");
      menuToggle.classList.toggle("is-open", open);
      mainNav.classList.toggle("is-open", open);
      menuToggle.setAttribute("aria-expanded", String(open));
      menuToggle.setAttribute("aria-label", open ? "Lukk meny" : "Åpne meny");
      if (open) navLinks[0]?.focus({ preventScroll: true });
    });

    compact.addEventListener("change", closeMobileMenu);
    window.addEventListener("pageshow", closeMobileMenu);
    document.addEventListener("focusin", (event) => {
      if (mainNav.classList.contains("is-open") &&
          !mainNav.contains(event.target) && !menuToggle.contains(event.target)) {
        closeMobileMenu();
      }
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", closeMobileMenu);
    });

    document.addEventListener("click", (event) => {
      if (!mainNav.classList.contains("is-open")) return;
      const target = event.target;
      if (target instanceof Node && !mainNav.contains(target) && !menuToggle.contains(target)) {
        closeMobileMenu();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (!mainNav.classList.contains("is-open")) return;
      if (event.key === "Escape") {
        closeMobileMenu();
        menuToggle.focus();
      } else if (event.key === "Tab" &&
          event.target === (event.shiftKey ? navLinks[0] : navLinks.at(-1))) {
        event.preventDefault();
        menuToggle.focus();
      }
    });
  }

  function initHeaderScroll() {
    const header = document.querySelector(".site-header");
    let ticking = false;

    const update = () => {
      ticking = false;
      const y = window.scrollY || window.pageYOffset || 0;
      if (header) {
        header.classList.toggle("is-scrolled", y > 24);
      }
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const progress = maxScroll > 0 ? Math.min(1, Math.max(0, y / maxScroll)) : 0;
      root.style.setProperty("--scroll-progress", progress.toFixed(4));
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
  }

  /* -------------------------------------------------------------------------- */
  /* Cross-Page Transitions                                                  */
  /* -------------------------------------------------------------------------- */
  function initPageTransitions() {
    // Clear transition state when returning via browser Back/Forward cache.
    window.addEventListener("pageshow", () => {
      body.classList.remove("is-page-leaving");
    });

    // Smooth exit transition for internal /2027/ page navigation.
    document.addEventListener("click", (event) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        isReducedMotion()
      ) {
        return;
      }

      const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (!link) return;
      if (
        link.target === "_blank" ||
        link.hasAttribute("download") ||
        link.getAttribute("aria-disabled") === "true"
      ) {
        return;
      }

      const rawHref = link.getAttribute("href") || "";
      if (!rawHref || rawHref.startsWith("#") || /^(mailto:|tel:|javascript:)/i.test(rawHref)) {
        return;
      }

      let dest;
      try {
        dest = new URL(link.href, window.location.href);
      } catch {
        return;
      }

      if (dest.origin !== window.location.origin || !dest.pathname.startsWith("/2027/")) {
        return;
      }

      // Allow native scrolling for same-page hash anchors.
      if (dest.pathname === window.location.pathname && dest.search === window.location.search) {
        return;
      }

      event.preventDefault();
      body.classList.add("is-page-leaving");
      window.setTimeout(() => {
        window.location.href = dest.href;
      }, PAGE_LEAVE_MS);
    });
  }

  /* -------------------------------------------------------------------------- */
  /* Pointer Spotlight, 3D Tilt & Magnetic Hover                                */
  /* -------------------------------------------------------------------------- */
  let refreshVisibleReveals = () => {};
  function initScrollReveals() {
    const items = Array.from(document.querySelectorAll("[data-reveal], .reveal-item"));
    if (!items.length) return;

    const siblingCounts = new WeakMap();
    items.forEach((el) => {
      const parent = el.parentElement || body;
      const idx = siblingCounts.get(parent) || 0;
      siblingCounts.set(parent, idx + 1);

      const explicitDelay = el.dataset.revealDelay;
      const delayMs = explicitDelay !== undefined ? Number(explicitDelay) : (idx % 8) * 60;
      if (!Number.isNaN(delayMs)) {
        el.style.setProperty("--reveal-delay", `${delayMs}ms`);
      }
    });

    const revealElement = (el) => {
      el.classList.add("is-visible");
      el.dataset.revealed = "true";
    };

    if (isReducedMotion() || !("IntersectionObserver" in window)) {
      items.forEach(revealElement);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            revealElement(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.06,
        rootMargin: "0px 0px -32px 0px",
      }
    );

    refreshVisibleReveals = () => {
      const viewportBottom = window.innerHeight * 0.98;
      items.forEach((el) => {
        if (el.classList.contains("is-visible") || el.classList.contains("is-hidden")) return;
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 && rect.height === 0) return;
        if (rect.top <= viewportBottom && rect.bottom >= 0) {
          revealElement(el);
          observer.unobserve(el);
        } else if (rect.bottom < 0) {
          // Elements already scrolled above viewport (e.g. anchor jumps) should never stay hidden.
          revealElement(el);
          observer.unobserve(el);
        }
      });
    };

    items.forEach((el) => observer.observe(el));
    window.requestAnimationFrame(refreshVisibleReveals);
    window.addEventListener("load", refreshVisibleReveals, { once: true });
  }

  /* -------------------------------------------------------------------------- */
  /* Festival Countdown                                                         */
  /* -------------------------------------------------------------------------- */
  function initCountdown() {
    const countdownEls = Array.from(document.querySelectorAll("[data-countdown]"));
    if (!countdownEls.length) return;

    const pad = (value) => String(value).padStart(2, "0");

    let waiting = Date.now() < FESTIVAL_START_MS;
    const updateAll = () => {
      const now = Date.now();
      const isBefore = now < FESTIVAL_START_MS;
      const isLive = now >= FESTIVAL_START_MS && now <= FESTIVAL_END_MS;

      if (waiting && isLive && !isReducedMotion()) {
        for (let i = 0; i < 42; i++) {
          const piece = document.createElement("i");
          piece.className = "confetti";
          piece.style.left = Math.random() * 100 + "vw";
          document.body.append(piece);
          piece.animate([{transform:"translateY(-10vh)"}, {transform:"translateY(110vh) rotate(600deg)"}],
            1600 + Math.random() * 1700).onfinish = () => piece.remove();
        }
      }
      waiting = isBefore;
      let days = 0;
      let hours = 0;
      let minutes = 0;
      let seconds = 0;

      if (isBefore) {
        const diffSec = Math.max(0, Math.floor((FESTIVAL_START_MS - now) / 1000));
        days = Math.floor(diffSec / 86400);
        hours = Math.floor((diffSec % 86400) / 3600);
        minutes = Math.floor((diffSec % 3600) / 60);
        seconds = diffSec % 60;
      }

      const statusText = isLive
        ? "Festivalen pågår nå!"
        : isBefore
          ? "Til festivalstart 26. jan"
          : "Takk for UKA på Blindern 2027!";

      countdownEls.forEach((el) => {
        const daysSlot = el.querySelector("[data-countdown-days]");
        const hoursSlot = el.querySelector("[data-countdown-hours]");
        const minutesSlot = el.querySelector("[data-countdown-minutes]");
        const secondsSlot = el.querySelector("[data-countdown-seconds]");
        const statusSlot = el.querySelector("[data-countdown-status]");

        if (daysSlot || hoursSlot || minutesSlot || secondsSlot) {
          if (daysSlot) daysSlot.textContent = String(days);
          if (hoursSlot) hoursSlot.textContent = pad(hours);
          if (minutesSlot) minutesSlot.textContent = pad(minutes);
          if (secondsSlot) secondsSlot.textContent = pad(seconds);
          if (statusSlot) statusSlot.textContent = statusText;
        } else if (isLive) {
          el.textContent = "UKA på Blindern 2027 pågår nå!";
        } else if (!isBefore) {
          el.textContent = "Takk for UKA på Blindern 2027!";
        } else {
          el.textContent = `${days} dager · ${pad(hours)} t · ${pad(minutes)} min · ${pad(seconds)} sek til UKA 2027`;
        }
      });
    };

    updateAll();
    window.setInterval(updateAll, 1000);
  }

  /* -------------------------------------------------------------------------- */
  /* Program Filtering, Search & Bar Highlighting                               */
  /* -------------------------------------------------------------------------- */
  function initProgramFilters() {
    const programCards = Array.from(document.querySelectorAll(".program-day-card"));
    if (!programCards.length) return;

    const weekButtons = Array.from(document.querySelectorAll(".filter-btn[data-filter]"));
    const typeButtons = Array.from(document.querySelectorAll("[data-type-filter]"));
    const barButtons = Array.from(document.querySelectorAll("[data-bar-filter]"));
    const searchInput = document.querySelector("[data-program-search]");
    const countEl = document.querySelector("[data-program-count]");
    const emptyEl = document.querySelector("[data-program-empty]");
    const resetButtons = Array.from(document.querySelectorAll("[data-program-reset]"));

    const state = {
      week: "all",
      type: "all",
      bar: "all",
      query: "",
    };

    const cardMeta = programCards.map((card) => {
      const eventsCol = card.querySelector(".day-events-col");
      const subtitle = card.querySelector(".day-subtitle");
      const eventsText = `${subtitle ? subtitle.textContent : ""} ${eventsCol ? eventsCol.textContent : ""}`.toLowerCase();
      const barItems = Array.from(card.querySelectorAll(".bar-list li"));
      const barEntries = barItems.map((li) => {
        const nameSpan = li.querySelector("span:first-child");
        const barName = (nameSpan ? nameSpan.textContent : li.textContent).trim().toLowerCase();
        li.dataset.barName = barName;
        return { li, barName };
      });

      return {
        card,
        week: (card.dataset.week || "").toLowerCase(),
        hasRevy: /revy/.test(eventsText),
        hasKonsert: /konsert|cir\.cuz|metropolen|hjorterud|avgvstvs|opera/.test(eventsText),
        hasCharity: /veldedighetskonsert/.test(eventsText),
        searchText: ((/revy/.test(eventsText) ? "Stigespillet " : "") + card.textContent).toLowerCase().replace(/\s+/g, " ").trim(),
        barList: card.querySelector(".bar-list"),
        barEntries,
      };
    });

    const dates = document.querySelector("#date-select");
    const filters = document.querySelector("#filters");
    const controls = document.querySelector("#controls");
    filters.onclick = () => {
      const open = controls.classList.toggle("expanded");
      filters.setAttribute("aria-expanded", String(open));
      filters.textContent = open ? "Lukk −" : "Filtrer +";
    };
    for (const meta of cardMeta) {
      const card = meta.card;
      dates.add(new Option(card.querySelector("h2").textContent, card.id));
      const bars = card.querySelector(".day-bars-col");
      const details = document.createElement("details");
      details.innerHTML = "<summary>Barenes åpningstider</summary>";
      details.open = true;
      details.append(meta.barList);
      bars.replaceChildren(details);
      meta.rows = Array.from(card.querySelectorAll(".event-list li"));
    }
    const osloDate = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Oslo" });
    function defaultDay(today, hash) {
      return programCards.find(card => "#" + card.id === hash)
        || programCards.find(card => card.dataset.date >= today)
        || programCards[programCards.length - 1];
    }
    let today = osloDate.format(new Date());
    let followDate = !location.hash;
    const dateNav = document.querySelector(".poster-dates");
    const allDays = document.querySelector("#all-days");
    if (dateNav) {
      for (const {card,rows} of cardMeta) {
        const date = card.querySelector("h2").textContent.trim();
        const [day,num,month] = date.split(" ");
        const button = document.createElement("button");
        button.setAttribute("aria-label",date);
        button.innerHTML = day.slice(0,3)+"<b>"+parseInt(num,10)+"</b>"+month.slice(0,3);
        button.onclick = () => { dates.value = card.id; dates.onchange(); };
        dateNav.append(button);
        for (const row of rows) {
          const title = row.querySelector("strong");
          if (title.textContent.trim() === "Revy") {
            row.dataset.revy = "true";
            title.innerHTML = '<a href="revyen.html">Stigespillet</a>';
          }
        }
        if (card.style.getPropertyValue("--photo").includes("promo-2023")) {
          const credit = document.createElement("small");
          credit.textContent = "Arkivfoto · UKA 2023";
          card.append(credit);
        }
      }
      allDays.onclick = () => { dates.value = ""; dates.onchange(); };
      dates.value = defaultDay(today, location.hash).id;
      markToday();
    }
    dates.onchange = () => {
      state.type = "all";
      state.query = "";
      if (searchInput) searchInput.value = "";
      followDate = false;
      state.week = "all";
      applyFilters();
    };

    const syncButtons = () => {
      weekButtons.forEach((btn) => {
        btn.setAttribute("aria-pressed", String((btn.dataset.filter || "all") === state.week));
      });
      typeButtons.forEach((btn) => {
        btn.setAttribute("aria-pressed", String((btn.dataset.typeFilter || "all") === state.type));
      });
      barButtons.forEach((btn) => {
        const targetBar = (btn.dataset.barFilter || "all").toLowerCase();
        btn.setAttribute("aria-pressed", String(targetBar === state.bar));
      });
    };

    const applyFilters = () => {
      let visibleCount = 0;

      cardMeta.forEach((meta) => {
        const matchesWeek = state.week === "all" || meta.week === state.week;
        const matchesType =
          state.type === "all" ||
          (state.type === "revy" && meta.hasRevy) ||
          (state.type === "konsert" && meta.hasKonsert) ||
          (state.type === "veldedighet" && meta.hasCharity);
        const matchesQuery = !state.query || meta.searchText.includes(state.query);
        const matchesBar =
          state.bar === "all" ||
          meta.barEntries.some((entry) => entry.barName === state.bar);

        let hasEvents = false;
        for (const row of meta.rows) {
          const title = row.dataset.revy ? "revy" : row.querySelector("strong").textContent.toLowerCase();
          const eventMatch = state.type === "all" ||
            (state.type === "revy" && title.includes("revy")) ||
            (state.type === "konsert" && !title.includes("revy")) ||
            (state.type === "veldedighet" && title.includes("veldedighet"));
          row.hidden = !eventMatch;
          if (!row.hidden) hasEvents = true;
        }
        const visible = matchesWeek && matchesType && matchesQuery && matchesBar &&
          hasEvents && (!dates.value || dates.value === meta.card.id);
        if (state.bar !== "all") meta.barList.parentElement.open = true;
        if (visible && meta.card.classList.contains("is-hidden") && !isReducedMotion()) {
          meta.card.animate([{opacity:0, translate:"0 8px"}, {opacity:1, translate:"0 0"}], 220);
        }
        meta.card.classList.toggle("is-hidden", !visible);
        if (visible) visibleCount += 1;

        const hasBarSelection = state.bar !== "all";
        if (meta.barList) {
          meta.barList.classList.toggle("has-bar-highlight", hasBarSelection);
        }
        meta.barEntries.forEach(({ li, barName }) => {
          const highlighted = hasBarSelection && barName === state.bar;
          li.classList.toggle("is-bar-highlighted", highlighted);
          li.setAttribute("aria-pressed", String(highlighted));
        });
      });

      if (dateNav) {
        allDays.setAttribute("aria-pressed", String(!dates.value && state.week === "all"));
        programCards.forEach((card,i)=>dateNav.children[i].setAttribute("aria-pressed",String(card.id===dates.value)));
      }
      filters.classList.toggle("filtered", !!state.query || state.type !== "all" || state.week !== "all" || state.bar !== "all");
      if (countEl) {
        countEl.textContent = `Viser ${visibleCount} av ${cardMeta.length} dager`;
      }
      if (emptyEl) {
        emptyEl.hidden = visibleCount > 0;
        emptyEl.classList.toggle("is-hidden", visibleCount > 0);
      }

      syncButtons();
      refreshVisibleReveals();
    };

    weekButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        followDate = false;
        dates.value = "";
        state.week = btn.dataset.filter || "all";
        applyFilters();
      });
    });

    typeButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextType = btn.dataset.typeFilter || "all";
        followDate = false;
        dates.value = "";
        state.type = state.type === nextType && nextType !== "all" ? "all" : nextType;
        applyFilters();
      });
    });

    barButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextBar = (btn.dataset.barFilter || "all").toLowerCase();
        state.bar = state.bar === nextBar && nextBar !== "all" ? "all" : nextBar;
        applyFilters();
      });
    });

    // Allow clicking or pressing Enter/Space on any bar item inside a day card to highlight it across all days.
    cardMeta.forEach((meta) => {
      meta.barEntries.forEach(({ li, barName }) => {
        li.style.cursor = "pointer";
        li.tabIndex = 0;
        li.setAttribute("role", "button");
        li.setAttribute("aria-pressed", "false");
        li.title = "Klikk for å utheve denne baren i hele programmet";
        const toggleBar = () => {
          state.bar = state.bar === barName ? "all" : barName;
          applyFilters();
        };
        li.addEventListener("click", toggleBar);
        li.addEventListener("keydown", (event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            toggleBar();
          }
        });
      });
    });

    if (searchInput) {
      const onSearch = () => {
        followDate = false;
        dates.value = "";
        state.query = searchInput.value.trim().toLowerCase().replace(/\s+/g, " ");
        applyFilters();
      };
      searchInput.addEventListener("input", onSearch);
      searchInput.addEventListener("search", onSearch);
    }

    resetButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        state.week = "all";
        state.type = "all";
        state.bar = "all";
        followDate = false;
        dates.value = "";
        state.query = "";
        if (searchInput) searchInput.value = "";
        applyFilters();
      });
    });

    function checkDate() {
      const next = osloDate.format(new Date());
      if (next === today) return;
      today = next;
      markToday();
      if (followDate && dateNav) {
        dates.value = defaultDay(today, location.hash).id;
        applyFilters();
      }
    }
    function markToday() {
      programCards.forEach((card,i) => {
        const current = card.dataset.date === today;
        card.classList.toggle("is-today", current);
        const badge = card.querySelector(".day-live-badge");
        if (badge) badge.hidden = !current;
        dateNav?.children[i]?.setAttribute("aria-current", current ? "date" : "false");
      });
    }
    window.setInterval(checkDate, 30000);
    document.addEventListener("visibilitychange", checkDate);
    window.addEventListener("pageshow", checkDate);
    applyFilters();
  }

  /* -------------------------------------------------------------------------- */
  /* Billetter Placeholder Feedback                                             */
  /* -------------------------------------------------------------------------- */
  function initTicketPlaceholders() {
    const placeholders = Array.from(
      document.querySelectorAll('.ticket-card a[href="#"], [data-ticket-placeholder]')
    );
    if (!placeholders.length) return;

    const feedbackEl = document.querySelector("[data-ticket-feedback]");

    placeholders.forEach((el) => {
      el.addEventListener("click", (event) => {
        event.preventDefault();
        const card = el.closest(".ticket-card");
        const ticketName =
          el.dataset.ticketName ||
          card?.querySelector("h2")?.textContent?.trim() ||
          "Billett";

        document.querySelectorAll(".ticket-card.is-selected").forEach((other) => {
          if (other !== card) other.classList.remove("is-selected");
        });
        if (card) {
          card.classList.add("is-selected");
        }

        const msg = `Billettsalget for ${ticketName} åpner snart! Følg @blindernuka eller send e-post til kontakt@blindernuka.no for spørsmål.`;
        if (feedbackEl) {
          feedbackEl.hidden = false;
          feedbackEl.textContent = msg;
        }
        showToast(msg);
      });
    });
  }

  /* -------------------------------------------------------------------------- */
  /* Artister Filter & Tap Preview                                              */
  /* -------------------------------------------------------------------------- */
  function initArtistsPage() {
    const cards = Array.from(document.querySelectorAll(".artist-card"));
    if (!cards.length) return;

    const filterBtns = Array.from(document.querySelectorAll("[data-artist-filter]"));
    if (filterBtns.length) {
      const getCardDay = (card) => {
        if (card.dataset.day) return card.dataset.day.toLowerCase();
        const meta = (card.querySelector(".artist-meta")?.textContent || "").toLowerCase();
        if (meta.includes("fredag")) return "fredag";
        if (meta.includes("lørdag") || meta.includes("lordag")) return "lordag";
        return "";
      };

      filterBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          const day = (btn.dataset.artistFilter || "all").toLowerCase();
          filterBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
          cards.forEach((card) => {
            const match = day === "all" || getCardDay(card) === day;
            card.classList.toggle("is-hidden", !match);
          });
          refreshVisibleReveals();
        });
      });
    }

    const showArtist = () => {
      const slug = location.hash.slice(1);
      const dialog = document.getElementById("info-" + slug);
      if (dialog && document.getElementById(slug)?.classList.contains("is-hidden")) {
        document.querySelector('[data-artist-filter="all"]').click();
      }
      document.querySelectorAll("dialog[open]").forEach(item => item.close());
      if (dialog instanceof HTMLDialogElement) dialog.showModal();
    };
    document.querySelectorAll("dialog").forEach(dialog => {
      dialog.onclose = () => {
        if (dialog.id === "info-" + location.hash.slice(1)) history.replaceState(null, "", location.pathname);
      };
    });
    window.addEventListener("hashchange", showArtist);
    showArtist();
  }

  function initContactCopy() {
    const copyButtons = Array.from(document.querySelectorAll("[data-copy-email]"));
    if (!copyButtons.length) return;

    const copyText = async (text) => {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        await navigator.clipboard.writeText(text);
        return;
      }
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      textarea.remove();
    };

    copyButtons.forEach((btn) => {
      btn.dataset.originalLabel = btn.textContent || "Kopier e-post";
      btn.addEventListener("click", async () => {
        const email = btn.dataset.copyEmail || "kontakt@blindernuka.no";
        try {
          await copyText(email);
          btn.textContent = "Kopiert!";
          btn.classList.add("is-copied");
          showToast(`Kopierte ${email} til utklippstavlen.`);
          window.setTimeout(() => {
            btn.textContent = btn.dataset.originalLabel || "Kopier e-post";
            btn.classList.remove("is-copied");
          }, 2200);
        } catch {
          showToast(`Send e-post til ${email}`);
        }
      });
    });
  }

  /* -------------------------------------------------------------------------- */
  /* Boot                                                                       */
  /* -------------------------------------------------------------------------- */
  const nav = document.querySelector(".main-nav");
  const marker = document.createElement("span");
  marker.className = "nav-marker";
  nav.append(marker);
  function mark(link) {
    marker.style.width = (link?.offsetWidth || 0) + "px";
    marker.style.translate = (link?.offsetLeft || 0) + "px";
  }
  const resetMarker = () => mark(nav.querySelector("[aria-current]"));
  nav.querySelectorAll("a").forEach(link => {
    link.onmouseenter = link.onfocus = () => mark(link);
  });
  nav.onmouseleave = nav.onfocusout = resetMarker;
  window.addEventListener("resize", resetMarker);
  document.fonts.ready.then(resetMarker);
  initHeroVideo();
  initNavigation();
  initHeaderScroll();
  initPageTransitions();

  initScrollReveals();
  initCountdown();
  initProgramFilters();
  initTicketPlaceholders();
  initArtistsPage();
  initContactCopy();
})();
