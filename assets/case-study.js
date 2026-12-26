(() => {
  const root = document.documentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Subtle fade-in on scroll */
  const revealItems = document.querySelectorAll(".reveal");
  if (!reduceMotion && "IntersectionObserver" in window) {
    root.classList.add("js-motion");
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("is-visible"); obs.unobserve(e.target); }
      });
    }, { threshold: 0.06, rootMargin: "0px 0px -24px 0px" });
    revealItems.forEach((el) => io.observe(el));
  }

  /* Animate only the Overview diagram's dashed connectors while it is visible. */
  const flowGrid = document.querySelector(".flow-grid");
  if (flowGrid && !reduceMotion && "IntersectionObserver" in window) {
    const flowObserver = new IntersectionObserver(([entry]) => {
      flowGrid.classList.toggle("is-animating", entry.isIntersecting);
    }, { threshold: 0.15 });
    flowObserver.observe(flowGrid);
  }

  /* Top bar: highlight the section being read. The bar itself never moves. */
  const links = [...document.querySelectorAll(".topbar-nav a[data-nav]")];
  const sections = [...document.querySelectorAll("[data-group]")];
  const nav = document.querySelector(".topbar-nav");
  let activeGroup = null;

  const setActive = (group) => {
    if (group === activeGroup) return;
    activeGroup = group;
    links.forEach((a) => {
      if (a.dataset.nav === group) {
        a.setAttribute("aria-current", "location");
        // Keep the active link visible in the scrollable mobile bar
        if (nav && nav.scrollWidth > nav.clientWidth) {
          const target = a.offsetLeft - (nav.clientWidth - a.offsetWidth) / 2;
          nav.scrollTo({ left: target, behavior: reduceMotion ? "auto" : "smooth" });
        }
      } else {
        a.removeAttribute("aria-current");
      }
    });
  };

  const updateNav = () => {
    const barH = parseFloat(getComputedStyle(root).getPropertyValue("--bar-h")) || 64;
    const line = barH + Math.min(160, window.innerHeight * 0.25);
    let current = null;
    sections.forEach((s) => { if (s.getBoundingClientRect().top <= line) current = s.dataset.group; });
    if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) current = "reflection";
    setActive(current);
  };

  /* Back to top */
  const backToTop = document.querySelector(".back-to-top");
  const updateBackToTop = () => {
    backToTop.classList.toggle("is-visible", window.scrollY > 600);
  };

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(() => { updateNav(); updateBackToTop(); ticking = false; });
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  updateNav();
  updateBackToTop();

  /* Images: drop a file into /images with the expected name and it replaces the placeholder. */
  document.querySelectorAll("[data-image-slot]").forEach((slot) => {
    const src = slot.dataset.imageSlot;
    const probe = new Image();
    probe.onload = () => {
      const img = document.createElement("img");
      img.className = "slot-image";
      img.src = src;
      img.alt = slot.getAttribute("aria-label") || "";
      img.loading = "lazy";
      img.width = probe.naturalWidth;
      img.height = probe.naturalHeight;
      slot.replaceWith(img);
    };
    probe.src = src;
  });

  /* Copy email */
  const emailButton = document.querySelector("[data-copy-email]");
  if (emailButton) {
    const copyState = emailButton.querySelector(".copy-state");
    const iconMarkup = copyState.innerHTML;
    let reset;
    emailButton.addEventListener("click", async () => {
      const email = emailButton.dataset.copyEmail;
      let label = "Copied!";
      try { await navigator.clipboard.writeText(email); } catch (e) { label = "Copy failed"; }
      copyState.textContent = label;
      copyState.classList.add("is-copied");
      window.clearTimeout(reset);
      reset = window.setTimeout(() => {
        copyState.innerHTML = iconMarkup;
        copyState.classList.remove("is-copied");
      }, 2000);
    });
  }
})();
