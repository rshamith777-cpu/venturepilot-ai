/**
 * VENTUREPILOT AI — EXECUTIVE LANDING PAGE INTERACTION ENGINE
 * Pure Vanilla JavaScript — Zero Dependencies
 */

document.addEventListener("DOMContentLoaded", () => {
  const isReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1. POINTER PARALLAX ON BACKGROUND VIDEO
  const video = document.querySelector(".bg-video");
  const pageContainer = document.getElementById("page-container");

  if (video && pageContainer && !isReducedMotion) {
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;

    window.addEventListener("mousemove", (e) => {
      // Normalize mouse coordinates (-1 to 1)
      mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    });

    function animateParallax() {
      // Smooth lerp (maximum 8px video offset)
      targetX += (mouseX * 8 - targetX) * 0.05;
      targetY += (mouseY * 8 - targetY) * 0.05;

      video.style.transform = `scale(1.04) translate3d(${-targetX}px, ${-targetY}px, 0)`;
      requestAnimationFrame(animateParallax);
    }
    requestAnimationFrame(animateParallax);
  }

  // 2. MAGNETIC PRIMARY CTA BUTTON
  const primaryBtn = document.getElementById("cta-primary-btn");
  if (primaryBtn && !isReducedMotion) {
    primaryBtn.addEventListener("mousemove", (e) => {
      const rect = primaryBtn.getBoundingClientRect();
      const btnCenterX = rect.left + rect.width / 2;
      const btnCenterY = rect.top + rect.height / 2;

      // Distance from button center (max movement 3px)
      const deltaX = Math.min(Math.max((e.clientX - btnCenterX) * 0.15, -3), 3);
      const deltaY = Math.min(Math.max((e.clientY - btnCenterY) * 0.15, -3), 3);

      primaryBtn.style.transform = `translate3d(${deltaX}px, ${deltaY - 2}px, 0) scale(1.02)`;
    });

    primaryBtn.addEventListener("mouseleave", () => {
      primaryBtn.style.transform = `translate3d(0, 0, 0) scale(1)`;
    });
  }

  // 3. STATS COUNT-UP ANIMATION (easeOutCubic, 1500ms, 480ms start offset)
  const statCols = document.querySelectorAll(".stat-col");

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function startCountUp(element) {
    const targetValStr = element.getAttribute("data-target");
    const prefix = element.getAttribute("data-prefix") || "";
    const suffix = element.getAttribute("data-suffix") || "";
    const valueDisplay = element.querySelector(".stat-value");

    if (!valueDisplay || !targetValStr) return;

    if (isReducedMotion) {
      valueDisplay.textContent = `${prefix}${targetValStr}${suffix}`;
      return;
    }

    const targetVal = parseFloat(targetValStr);
    const isFloat = targetValStr.includes(".");
    const duration = 1500;
    const startDelay = 480;

    setTimeout(() => {
      let startTime = null;

      function step(timestamp) {
        if (!startTime) startTime = timestamp;
        const elapsed = timestamp - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easedProgress = easeOutCubic(progress);

        const currentVal = easedProgress * targetVal;

        if (isFloat) {
          valueDisplay.textContent = `${prefix}${currentVal.toFixed(2)}${suffix}`;
        } else {
          valueDisplay.textContent = `${prefix}${Math.floor(currentVal)}${suffix}`;
        }

        if (progress < 1) {
          requestAnimationFrame(step);
        } else {
          valueDisplay.textContent = `${prefix}${targetValStr}${suffix}`;
        }
      }

      requestAnimationFrame(step);
    }, startDelay);
  }

  // IntersectionObserver to trigger count animation once
  if (statCols.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            startCountUp(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2 }
    );

    statCols.forEach((col) => observer.observe(col));
  }

  // 4. MOBILE HAMBURGER MENU OVERLAY
  const burgerBtn = document.getElementById("burger-btn");
  const mobileOverlay = document.getElementById("mobile-overlay");

  function toggleMobileMenu(show) {
    const isOpen = show !== undefined ? show : !burgerBtn.classList.contains("open");

    if (isOpen) {
      burgerBtn.classList.add("open");
      mobileOverlay.classList.add("open");
      burgerBtn.setAttribute("aria-expanded", "true");
      mobileOverlay.setAttribute("aria-hidden", "false");
    } else {
      burgerBtn.classList.remove("open");
      mobileOverlay.classList.remove("open");
      burgerBtn.setAttribute("aria-expanded", "false");
      mobileOverlay.setAttribute("aria-hidden", "true");
    }
  }

  if (burgerBtn && mobileOverlay) {
    burgerBtn.addEventListener("click", () => toggleMobileMenu());

    // Close menu when clicking outside sheet
    mobileOverlay.addEventListener("click", (e) => {
      if (e.target === mobileOverlay) {
        toggleMobileMenu(false);
      }
    });

    // Close menu on Escape key press
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && mobileOverlay.classList.contains("open")) {
        toggleMobileMenu(false);
      }
    });

    // Close menu when viewport resized above 720px
    window.addEventListener("resize", () => {
      if (window.innerWidth > 720 && mobileOverlay.classList.contains("open")) {
        toggleMobileMenu(false);
      }
    });
  }
});
