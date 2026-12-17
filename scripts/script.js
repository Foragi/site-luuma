const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

gsap.registerPlugin(ScrollTrigger);

let lenis;
if (!reducedMotion.matches) {
  lenis = new Lenis({
    lerp: 0.12,
    anchors: { offset: -88 },
  });

  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

document.querySelectorAll("[data-squeeze-carousel]").forEach((carousel) => {
  const panels = [...carousel.querySelectorAll("[role='tab']")];
  const detail = carousel.querySelector("[role='tabpanel']");
  const title = carousel.querySelector("[data-squeeze-title]");
  const description = carousel.querySelector("[data-squeeze-description]");
  const cta = carousel.querySelector("[data-squeeze-cta]");
  let activeIndex = 0;
  let pendingPanel = null;

  const updateDetail = (panel) => {
    title.textContent = panel.dataset.title;
    description.textContent = panel.dataset.description;
    detail.setAttribute("aria-labelledby", panel.id);
    if (cta) {
      const ctaHref = panel.dataset.ctaHref;
      cta.hidden = !ctaHref;
      if (ctaHref) cta.href = ctaHref;
    }
  };

  detail.addEventListener("transitionend", (event) => {
    if (event.target !== detail || event.propertyName !== "opacity" || !detail.classList.contains("is-dimming")) return;
    if (pendingPanel) updateDetail(pendingPanel);
    pendingPanel = null;
    detail.classList.remove("is-dimming");
  });

  const selectPanel = (index, focus = false) => {
    const nextIndex = (index + panels.length) % panels.length;
    if (nextIndex === activeIndex) {
      if (focus) panels[nextIndex].focus();
      return;
    }
    activeIndex = nextIndex;

    panels.forEach((panel, panelIndex) => {
      const selected = panelIndex === activeIndex;
      panel.classList.toggle("is-active", selected);
      panel.setAttribute("aria-selected", String(selected));
      panel.tabIndex = selected ? 0 : -1;
    });

    const activePanel = panels[activeIndex];
    if (reducedMotion.matches) {
      pendingPanel = null;
      updateDetail(activePanel);
      detail.classList.remove("is-dimming");
    } else {
      pendingPanel = activePanel;
      detail.classList.add("is-dimming");
    }
    if (focus) activePanel.focus();
  };

  carousel.querySelector("[data-squeeze-prev]").addEventListener("click", () => {
    selectPanel(activeIndex - 1);
  });
  carousel.querySelector("[data-squeeze-next]").addEventListener("click", () => {
    selectPanel(activeIndex + 1);
  });

  panels.forEach((panel, index) => {
    panel.addEventListener("click", () => selectPanel(index));
    panel.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        selectPanel(activeIndex - 1, true);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        selectPanel(activeIndex + 1, true);
      }
    });
  });
});

if (!reducedMotion.matches) {
  gsap.fromTo(
    ".hero-content > *",
    { y: 22, autoAlpha: 0 },
    { y: 0, autoAlpha: 1, duration: 0.85, stagger: 0.1, ease: "power3.out", delay: 0.12 },
  );

  const revealGroups = [
    [".intro-copy", ".intro-image"],
    [".menu-photo", ".menu-copy"],
    [".full-image-copy"],
    [".highlights-heading", ".squeeze-carousel"],
    [".events-heading", ".events-feature"],
    [".story-note", ".story-photo"],
    [".visit-heading", ".visit-details", ".visit-image"],
  ];

  revealGroups.flat().forEach((selector) => {
    gsap.fromTo(
      selector,
      { y: 26, autoAlpha: 0 },
      {
        y: 0,
        autoAlpha: 1,
        duration: 0.45,
        ease: "power3.out",
        scrollTrigger: { trigger: selector, start: "top 86%", once: true },
      },
    );
  });

  const parallaxImages = [
    ".intro-image img",
    ".full-image img",
    ".story-photo img",
    ".visit-image img",
  ];

  parallaxImages.forEach((selector) => {
    const image = document.querySelector(selector);
    const container = image?.parentElement;
    if (!image || !container) return;

    gsap.fromTo(
      image,
      { yPercent: -5, scale: 1.08 },
      {
        yPercent: 5,
        scale: 1.08,
        ease: "none",
        scrollTrigger: {
          trigger: container,
          start: "top bottom",
          end: "bottom top",
          scrub: 0.6,
        },
      },
    );
  });
}
