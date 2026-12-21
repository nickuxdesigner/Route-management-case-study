(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const revealItems = document.querySelectorAll(".reveal");

  if (!reduceMotion && "IntersectionObserver" in window) {
    document.documentElement.classList.add("js-motion");
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -24px 0px" });
    revealItems.forEach((item) => revealObserver.observe(item));
  }

  const navLinks = [...document.querySelectorAll(".section-nav a[data-nav]")];
  const navTargets = navLinks
    .map((link) => document.getElementById(link.dataset.nav))
    .filter(Boolean);

  if ("IntersectionObserver" in window) {
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => {
          if (link.dataset.nav === entry.target.id) {
            link.setAttribute("aria-current", "location");
          } else {
            link.removeAttribute("aria-current");
          }
        });
      });
    }, { rootMargin: "-132px 0px -68% 0px", threshold: 0 });
    navTargets.forEach((target) => navObserver.observe(target));
  }

  const backToTop = document.querySelector(".back-to-top");
  const footer = document.querySelector(".site-footer");
  let footerInView = false;

  const updateBackToTop = () => {
    if (window.scrollY > 600) backToTop.classList.add("is-visible");
    else backToTop.classList.remove("is-visible");

    if (footerInView) {
      const footerTop = footer.getBoundingClientRect().top;
      const edge = Math.max(24, window.innerHeight - footerTop + 16);
      document.documentElement.style.setProperty("--footer-edge", edge + "px");
      backToTop.classList.add("is-near-footer");
    } else {
      backToTop.classList.remove("is-near-footer");
      document.documentElement.style.removeProperty("--footer-edge");
    }
  };

  if ("IntersectionObserver" in window) {
    const footerObserver = new IntersectionObserver((entries) => {
      footerInView = entries.some((entry) => entry.isIntersecting);
      updateBackToTop();
    }, { threshold: 0 });
    footerObserver.observe(footer);
  }
  window.addEventListener("scroll", updateBackToTop, { passive: true });
  window.addEventListener("resize", updateBackToTop);
  updateBackToTop();

  const emailButton = document.querySelector("[data-copy-email]");
  const copyState = emailButton.querySelector(".copy-state");
  const copyIconMarkup = copyState.innerHTML;
  let copyReset;
  emailButton.addEventListener("click", async () => {
    const email = emailButton.dataset.copyEmail;
    try {
      await navigator.clipboard.writeText(email);
      copyState.textContent = "Copied!";
      copyState.classList.add("is-copied");
      window.clearTimeout(copyReset);
      copyReset = window.setTimeout(() => {
        copyState.innerHTML = copyIconMarkup;
        copyState.classList.remove("is-copied");
      }, 2000);
    } catch (error) {
      copyState.textContent = email;
      copyState.classList.add("is-copied");
      window.clearTimeout(copyReset);
      copyReset = window.setTimeout(() => {
        copyState.innerHTML = copyIconMarkup;
        copyState.classList.remove("is-copied");
      }, 2000);
    }
  });
})();
