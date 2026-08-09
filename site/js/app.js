/* Shared chrome: sidebar nav, progress tracking (localStorage), prev/next, mark-complete. */
(function () {
  const STORAGE_KEY = "str-course-progress-v1";
  const root = document.body.getAttribute("data-root") || "";
  const currentId = document.body.getAttribute("data-page-id") || "home";

  function loadProgress() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
    } catch (e) {
      return {};
    }
  }
  function saveProgress(p) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
  }
  function isDone(id) {
    return !!loadProgress()[id];
  }
  function setDone(id, val) {
    const p = loadProgress();
    if (val) p[id] = true; else delete p[id];
    saveProgress(p);
  }

  function buildSidebar() {
    const nav = document.getElementById("course-nav");
    if (!nav) return;
    const progress = loadProgress();
    let html = `<div class="brand">
        <a href="${root}index.html" class="brand-link">
          <span class="brand-mark"><svg viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect width="512" height="512" fill="#b8863b"/><path d="M256,118 L412,258 L412,404 L100,404 L100,258 Z" fill="#23180a"/><circle cx="256" cy="336" r="60" fill="#b8863b"/></svg></span>
          <span class="brand-text">${STR_COURSE.title}</span>
        </a>
      </div>`;

    STR_COURSE.sections.forEach(section => {
      html += `<div class="nav-section"><div class="nav-section-label">${section.label}</div><ul class="nav-list">`;
      section.items.forEach(item => {
        const active = item.id === currentId ? " active" : "";
        const done = progress[item.id] ? " done" : "";
        const check = item.tool ? "" : `<span class="nav-check" aria-hidden="true">${progress[item.id] ? "✓" : ""}</span>`;
        html += `<li><a class="nav-link${active}${done}" href="${root}${item.file}">${check}<span>${item.title}</span></a></li>`;
      });
      html += `</ul></div>`;
    });
    nav.innerHTML = html;
  }

  function buildProgressBar() {
    const bar = document.getElementById("global-progress-fill");
    const label = document.getElementById("global-progress-label");
    if (!bar) return;
    const total = STR_COURSE.flatModules.length;
    const progress = loadProgress();
    const done = STR_COURSE.flatModules.filter(m => progress[m.id]).length;
    const pct = total ? Math.round((done / total) * 100) : 0;
    bar.style.width = pct + "%";
    if (label) label.textContent = `${done} / ${total} modules complete (${pct}%)`;
  }

  function wireMarkComplete() {
    const btn = document.getElementById("mark-complete-btn");
    if (!btn) return;
    const refresh = () => {
      const done = isDone(currentId);
      btn.textContent = done ? "✓ Marked complete" : "Mark this module complete";
      btn.classList.toggle("is-done", done);
    };
    btn.addEventListener("click", () => {
      setDone(currentId, !isDone(currentId));
      refresh();
      buildSidebar();
      buildProgressBar();
    });
    refresh();
  }

  function wirePrevNext() {
    const prevEl = document.getElementById("nav-prev");
    const nextEl = document.getElementById("nav-next");
    if (!prevEl && !nextEl) return;
    const idx = STR_COURSE.flatModules.findIndex(m => m.id === currentId);
    if (idx === -1) return;
    const prev = STR_COURSE.flatModules[idx - 1];
    const next = STR_COURSE.flatModules[idx + 1];
    if (prevEl) {
      if (prev) {
        prevEl.href = root + prev.file;
        prevEl.innerHTML = `← <span>${prev.title}</span>`;
        prevEl.classList.remove("disabled");
      } else {
        prevEl.href = root + "index.html";
        prevEl.innerHTML = `← <span>Course Overview</span>`;
      }
    }
    if (nextEl) {
      if (next) {
        nextEl.href = root + next.file;
        nextEl.innerHTML = `<span>${next.title}</span> →`;
        nextEl.classList.remove("disabled");
      } else {
        nextEl.innerHTML = `<span>🎉 You've finished the course</span>`;
        nextEl.classList.add("disabled");
        nextEl.removeAttribute("href");
      }
    }
  }

  function wireSidebarToggle() {
    const toggle = document.getElementById("sidebar-toggle");
    const sidebar = document.getElementById("sidebar");
    if (!toggle || !sidebar) return;

    const backdrop = document.createElement("div");
    backdrop.id = "sidebar-backdrop";
    document.body.appendChild(backdrop);

    function openSidebar() {
      sidebar.classList.add("open");
      document.body.classList.add("sidebar-open");
    }
    function closeSidebar() {
      sidebar.classList.remove("open");
      document.body.classList.remove("sidebar-open");
    }

    toggle.addEventListener("click", () => {
      if (sidebar.classList.contains("open")) closeSidebar(); else openSidebar();
    });
    backdrop.addEventListener("click", closeSidebar);
    document.addEventListener("click", (e) => {
      if (sidebar.classList.contains("open") && !sidebar.contains(e.target) && e.target !== toggle) {
        closeSidebar();
      }
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeSidebar();
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth > 900) closeSidebar();
    });
  }

  function buildOverviewGrid() {
    const grid = document.getElementById("module-grid");
    if (!grid) return;
    const progress = loadProgress();
    let html = "";
    STR_COURSE.sections.forEach(section => {
      if (section.items.every(i => i.id === "home")) return;
      html += `<h3 class="grid-section-title">${section.label}</h3><div class="card-grid">`;
      section.items.forEach(item => {
        if (item.id === "home") return;
        const done = progress[item.id];
        html += `<a class="module-card${done ? " done" : ""}${item.tool ? " tool" : ""}" href="${root}${item.file}">
            <span class="module-card-status">${item.tool ? "🧮" : done ? "✓" : "○"}</span>
            <span class="module-card-title">${item.title}</span>
            ${item.minutes ? `<span class="module-card-time">${item.minutes} min</span>` : ""}
          </a>`;
      });
      html += `</div>`;
    });
    grid.innerHTML = html;
  }

  /* Scroll-reveal for .reveal and .chart-row elements, plus count-up stats when they enter view. */
  function wireScrollReveal() {
    const revealTargets = document.querySelectorAll(".reveal, .chart-row");
    const countTargets = document.querySelectorAll("[data-countup]");

    if (!("IntersectionObserver" in window)) {
      revealTargets.forEach((el) => el.classList.add("in-view"));
      countTargets.forEach(runCountUp);
      return;
    }

    const io = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            if (entry.target.hasAttribute("data-countup")) runCountUp(entry.target);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.25, rootMargin: "0px 0px -40px 0px" }
    );
    revealTargets.forEach((el) => io.observe(el));
    countTargets.forEach((el) => io.observe(el));
  }

  function runCountUp(el) {
    const target = parseFloat(el.getAttribute("data-countup"));
    if (isNaN(target)) return;
    const prefix = el.getAttribute("data-prefix") || "";
    const suffix = el.getAttribute("data-suffix") || "";
    const decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
    const duration = 1100;
    const start = performance.now();
    const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduceMotion) {
      el.textContent = prefix + target.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix;
      return;
    }

    function frame(now) {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const value = target * eased;
      el.textContent = prefix + value.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix;
      if (t < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  document.addEventListener("DOMContentLoaded", () => {
    buildSidebar();
    buildProgressBar();
    wireMarkComplete();
    wirePrevNext();
    wireSidebarToggle();
    buildOverviewGrid();
    wireScrollReveal();
  });
})();
