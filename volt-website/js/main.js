/* ==========================================================================
   Volt Linux — main.js
   ========================================================================== */

/*
 * MEGA DOWNLOAD LINK
 * Paste the exact MEGA.NZ download URL between the quotes below.
 * While this stays empty, the Download ISO button is disabled.
 */
const MEGA_DOWNLOAD_URL = "";

document.addEventListener("DOMContentLoaded", () => {
  const body = document.body;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;

  /* Mobile navigation ------------------------------------------------------ */
  const toggle = document.querySelector(".nav-toggle");
  if (toggle) {
    toggle.addEventListener("click", () => {
      const isOpen = body.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", String(isOpen));
    });
    document.querySelectorAll(".nav-links a").forEach((link) => {
      link.addEventListener("click", () => {
        body.classList.remove("nav-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* Download ISO button ---------------------------------------------------- */
  const downloadButton = document.getElementById("download-iso");
  const downloadNote = document.getElementById("download-note");
  if (downloadButton) {
    if (MEGA_DOWNLOAD_URL) {
      downloadButton.href = MEGA_DOWNLOAD_URL;
      downloadButton.target = "_blank";
      downloadButton.rel = "noopener noreferrer";
      downloadButton.removeAttribute("aria-disabled");
      downloadButton.removeAttribute("tabindex");
      if (downloadNote) downloadNote.textContent = "";
    } else {
      downloadButton.setAttribute("aria-disabled", "true");
      downloadButton.setAttribute("tabindex", "-1");
      if (downloadNote) downloadNote.textContent = "The download link will be available soon.";
    }
    downloadButton.addEventListener("click", (event) => {
      if (!MEGA_DOWNLOAD_URL) event.preventDefault();
    });
  }

  /* Scroll reveal ---------------------------------------------------------- */
  const revealTargets = document.querySelectorAll(
    ".section-head, .feature, .about-grid > *, .cta-band, .download-grid > *, .install-grid > *"
  );
  revealTargets.forEach((el) => el.classList.add("reveal"));
  body.classList.add("reveal-ready");

  if ("IntersectionObserver" in window && !reduceMotion) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );
    revealTargets.forEach((el) => observer.observe(el));
  } else {
    revealTargets.forEach((el) => el.classList.add("is-in"));
  }

  if (reduceMotion || !finePointer) return;

  /* Cursor light ----------------------------------------------------------- */
  const glow = document.createElement("div");
  glow.className = "pointer-glow";
  glow.setAttribute("aria-hidden", "true");
  body.appendChild(glow);

  let glowX = window.innerWidth / 2;
  let glowY = window.innerHeight / 2;
  let glowTargetX = glowX;
  let glowTargetY = glowY;
  let glowFrame = null;

  const runGlow = () => {
    glowX += (glowTargetX - glowX) * 0.08;
    glowY += (glowTargetY - glowY) * 0.08;
    glow.style.transform = `translate3d(${glowX - 300}px, ${glowY - 300}px, 0)`;
    glowFrame = Math.abs(glowTargetX - glowX) + Math.abs(glowTargetY - glowY) > 0.3
      ? requestAnimationFrame(runGlow)
      : null;
  };

  window.addEventListener(
    "pointermove",
    (event) => {
      glowTargetX = event.clientX;
      glowTargetY = event.clientY;
      if (!glowFrame) glowFrame = requestAnimationFrame(runGlow);
    },
    { passive: true }
  );

  /* Eased wheel scrolling -------------------------------------------------- */
  const root = document.documentElement;
  root.classList.add("smooth-scroll");

  let current = window.scrollY;
  let target = window.scrollY;
  let scrollFrame = null;

  const maxScroll = () => root.scrollHeight - window.innerHeight;
  const clamp = (value) => Math.max(0, Math.min(value, maxScroll()));

  const runScroll = () => {
    current += (target - current) * 0.075;
    if (Math.abs(target - current) < 0.5) {
      current = target;
      window.scrollTo({ top: current, behavior: "instant" });
      scrollFrame = null;
      return;
    }
    window.scrollTo({ top: current, behavior: "instant" });
    scrollFrame = requestAnimationFrame(runScroll);
  };

  const kickScroll = () => {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(runScroll);
  };

  window.addEventListener(
    "wheel",
    (event) => {
      if (event.ctrlKey) return;
      event.preventDefault();
      target = clamp(target + event.deltaY * 0.85);
      kickScroll();
    },
    { passive: false }
  );

  window.addEventListener(
    "scroll",
    () => {
      if (!scrollFrame) {
        current = window.scrollY;
        target = window.scrollY;
      }
    },
    { passive: true }
  );

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      const id = link.getAttribute("href");
      const section = id.length > 1 ? document.querySelector(id) : null;
      if (!section) return;
      event.preventDefault();
      target = clamp(section.getBoundingClientRect().top + window.scrollY - 80);
      kickScroll();
    });
  });

  /* Large screenshots: tilt + glare (transform-only, no repaints) ---------- */
  document.querySelectorAll(".gallery .shot").forEach((shot) => {
    const glare = document.createElement("span");
    glare.className = "glare";
    glare.setAttribute("aria-hidden", "true");
    shot.appendChild(glare);

    const s = {
      rx: 0, ry: 0, lift: 0, gx: 0, gy: 0,
      trx: 0, try: 0, tlift: 0, tgx: 0, tgy: 0,
      rect: null, frame: null,
    };

    const render = () => {
      s.rx += (s.trx - s.rx) * 0.1;
      s.ry += (s.try - s.ry) * 0.1;
      s.lift += (s.tlift - s.lift) * 0.1;
      s.gx += (s.tgx - s.gx) * 0.18;
      s.gy += (s.tgy - s.gy) * 0.18;

      shot.style.transform =
        `perspective(1400px) rotateX(${s.rx}deg) rotateY(${s.ry}deg) translate3d(0, ${s.lift}px, 0)`;
      glare.style.transform = `translate3d(${s.gx}px, ${s.gy}px, 0)`;

      const settled =
        Math.abs(s.trx - s.rx) < 0.01 &&
        Math.abs(s.try - s.ry) < 0.01 &&
        Math.abs(s.tlift - s.lift) < 0.05 &&
        Math.abs(s.tgx - s.gx) < 0.5 &&
        Math.abs(s.tgy - s.gy) < 0.5;

      s.frame = settled ? null : requestAnimationFrame(render);
    };

    const kick = () => {
      if (!s.frame) s.frame = requestAnimationFrame(render);
    };

    shot.addEventListener("pointerenter", () => {
      s.rect = shot.getBoundingClientRect();
      shot.classList.add("is-hover");
    });

    shot.addEventListener("pointermove", (event) => {
      if (!s.rect) s.rect = shot.getBoundingClientRect();
      const { left, top, width, height } = s.rect;
      const px = (event.clientX - left) / width;
      const py = (event.clientY - top) / height;

      s.try = (px - 0.5) * 10;
      s.trx = (0.5 - py) * 8;
      s.tlift = -8;
      s.tgx = px * width - width * 0.35;
      s.tgy = py * height - height * 0.35;
      kick();
    });

    shot.addEventListener("pointerleave", () => {
      s.rect = null;
      s.trx = 0;
      s.try = 0;
      s.tlift = 0;
      shot.classList.remove("is-hover");
      kick();
    });
  });

  /* Feature cards: spotlight, throttled to one update per frame ------------ */
  document.querySelectorAll(".feature").forEach((card) => {
    let pending = null;
    let frame = null;

    card.addEventListener("pointermove", (event) => {
      pending = event;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--fx", `${pending.clientX - rect.left}px`);
        card.style.setProperty("--fy", `${pending.clientY - rect.top}px`);
        frame = null;
      });
    });
  });
});

/* Glow outline: match each rect's corner radius to its element ------------- */
(function setGlowEffectRx() {
  const glowEffects = document.querySelectorAll(".glow");

  glowEffects.forEach((element) => {
    const rx = getComputedStyle(element).borderRadius;
    element.querySelectorAll("rect").forEach((rect) => {
      rect.setAttribute("rx", rx);
    });
  });
})();

/* Screenshot outlines: slow orbit that runs only while the pointer is over the image */
(function orbitScreenshotGlow() {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion) return;

  const PERIOD_MS = 16000; // one full lap around the outline
  const PATH_LENGTH = 100; // matches pathLength="100" on the rects

  document.querySelectorAll(".shot.glow, .device.glow").forEach((element) => {
    const rects = element.querySelectorAll("rect");
    let frame = null;
    let startTime = 0;

    const tick = (now) => {
      if (!startTime) startTime = now;
      const progress = ((now - startTime) % PERIOD_MS) / PERIOD_MS;
      const offset = -(progress * PATH_LENGTH);
      rects.forEach((rect) => {
        rect.style.strokeDashoffset = `${offset}px`;
      });
      frame = requestAnimationFrame(tick);
    };

    element.addEventListener("pointerenter", () => {
      if (frame) return;
      startTime = 0;
      frame = requestAnimationFrame(tick);
    });

    element.addEventListener("pointerleave", () => {
      cancelAnimationFrame(frame);
      frame = null;
    });
  });
})();
