document.addEventListener("DOMContentLoaded", () => {
  // 1. Top Scroll Progress Bar
  const scrollProgress = document.getElementById("scrollProgress");
  window.addEventListener("scroll", () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const percent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    if (scrollProgress) scrollProgress.style.width = `${percent}%`;
  });

  // 2. Graceful Placeholder Fallback if Local Photos Not Yet Added
  function createStudioFallback(labelText) {
    const canvas = document.createElement("canvas");
    canvas.width = 960;
    canvas.height = 540;
    const ctx = canvas.getContext("2d");
    if (!ctx) return "";

    const grad = ctx.createLinearGradient(0, 0, 960, 540);
    grad.addColorStop(0, "#0f172a");
    grad.addColorStop(1, "#1e1b4b");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 960, 540);

    // Subtle broadcast grid
    ctx.strokeStyle = "rgba(0, 229, 255, 0.12)";
    ctx.lineWidth = 1;
    for (let x = 0; x < 960; x += 60) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 540);
      ctx.stroke();
    }

    ctx.fillStyle = "#00e5ff";
    ctx.font = "bold 22px monospace";
    ctx.textAlign = "center";
    ctx.fillText("MULTIMEDIA PRODUCTION DOCUMENTATION", 480, 245);

    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 26px sans-serif";
    ctx.fillText(labelText || "YORIEL NATHANAEL PORTFOLIO", 480, 290);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "16px monospace";
    ctx.fillText("Letakkan foto Anda di folder assets/img/ sesuai nama file", 480, 330);

    return canvas.toDataURL("image/png");
  }

  function applyImageFallback(img) {
    if (img.dataset.fallbackApplied) return;
    img.dataset.fallbackApplied = "true";
    const fallback = createStudioFallback(img.dataset.fallback);
    if (fallback) img.src = fallback;
  }

  document.querySelectorAll("img[data-fallback]").forEach((img) => {
    img.addEventListener("error", () => applyImageFallback(img));
    if (img.complete && img.naturalWidth === 0) applyImageFallback(img);
  });

  // 3. Hero Documentation Slideshow
  const monitorImage = document.getElementById("monitorImage");
  const monitorSlides = [
    {
      src: "assets/asset 1.jpeg",
      fallback: "DOKUMENTASI GALA DINNER",
      alt: "Dokumentasi produksi gala dinner",
    },
    {
      src: "assets/asset 2.jpeg",
      fallback: "GALA DINNER — CONTROL DESK",
      alt: "Meja kontrol produksi gala dinner",
    },
    {
      src: "assets/asset 3.jpeg",
      fallback: "LIVE MULTIMEDIA — CONTROL DESK",
      alt: "Setup produksi dan monitor live acara",
    },
    {
      src: "assets/asset 4.jpeg",
      fallback: "CAMCORDER — MULTIMEDIA GEREJA",
      alt: "Operator camcorder dan tripod",
    },
  ];
  const slideIndicators = document.querySelectorAll("[data-slide-index]");
  let activeSlideIndex = 0;

  function showMonitorSlide(index) {
    activeSlideIndex = (index + monitorSlides.length) % monitorSlides.length;
    const slide = monitorSlides[activeSlideIndex];

    monitorImage.style.opacity = "0.25";
    setTimeout(() => {
      delete monitorImage.dataset.fallbackApplied;
      monitorImage.dataset.fallback = slide.fallback;
      monitorImage.alt = slide.alt;
      monitorImage.src = slide.src;
      monitorImage.style.opacity = "1";
    }, 150);

    slideIndicators.forEach((indicator, indicatorIndex) => {
      const isActive = indicatorIndex === activeSlideIndex;
      indicator.classList.toggle("active", isActive);
      indicator.setAttribute("aria-pressed", String(isActive));
    });
  }

  document.querySelectorAll("[data-slide-direction]").forEach((button) => {
    button.addEventListener("click", () => {
      showMonitorSlide(activeSlideIndex + Number(button.dataset.slideDirection));
    });
  });

  slideIndicators.forEach((indicator) => {
    indicator.addEventListener("click", () => {
      showMonitorSlide(Number(indicator.dataset.slideIndex));
    });
  });

  // 4. Interactive Portfolio Category Filter
  const filterButtons = document.querySelectorAll(".filter-btn");
  const portfolioItems = document.querySelectorAll(".portfolio-item");

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      const filter = btn.dataset.filter;
      portfolioItems.forEach((item) => {
        const match = filter === "all" || item.dataset.category === filter;
        item.classList.toggle("d-none", !match);
      });
    });
  });

  // 5. Project Detail Modal (Bootstrap Modal)
  const projectModalEl = document.getElementById("projectModal");
  const projectModal =
    projectModalEl && window.bootstrap
      ? new bootstrap.Modal(projectModalEl)
      : null;

  document.querySelectorAll(".open-modal-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!projectModal) return;

      document.getElementById("projectModalLabel").textContent = btn.dataset.title;
      document.getElementById("modalPeriod").textContent = btn.dataset.period;
      document.getElementById("modalRole").textContent = btn.dataset.role;
      document.getElementById("modalTools").textContent = btn.dataset.tools;

      const modalImg = document.getElementById("modalImg");
      const modalPreview = document.getElementById("modalPreview");
      const previewUrl = btn.dataset.previewUrl;
      modalPreview.hidden = !previewUrl;
      modalPreview.src = previewUrl || "about:blank";
      modalImg.hidden = Boolean(previewUrl);
      delete modalImg.dataset.fallbackApplied;
      modalImg.dataset.fallback = btn.dataset.title.toUpperCase();
      modalImg.src = btn.dataset.img;

      const pointsList = document.getElementById("modalPoints");
      pointsList.innerHTML = "";
      btn.dataset.points.split("|").forEach((point) => {
        const li = document.createElement("li");
        li.textContent = point.trim();
        pointsList.appendChild(li);
      });

      if (projectModal) {
        projectModal.show();
      } else {
        projectModalEl.classList.add("show");
        projectModalEl.style.display = "block";
        projectModalEl.removeAttribute("aria-hidden");
        projectModalEl.setAttribute("aria-modal", "true");
      }
    });
  });

  if (projectModalEl) {
    projectModalEl.querySelectorAll('[data-bs-dismiss="modal"]').forEach((btn) => {
      btn.addEventListener("click", () => {
        if (projectModal) return;
        projectModalEl.classList.remove("show");
        projectModalEl.style.display = "none";
        projectModalEl.setAttribute("aria-hidden", "true");
        projectModalEl.removeAttribute("aria-modal");
      });
    });
  }

  if (projectModalEl) {
    projectModalEl.addEventListener("hidden.bs.modal", () => {
      const modalPreview = document.getElementById("modalPreview");
      modalPreview.src = "about:blank";
      modalPreview.hidden = true;
      document.getElementById("modalImg").hidden = false;
    });
  }

  // 6. Copy Email Button + Bootstrap Toast
  const copyEmailBtn = document.getElementById("copyEmailBtn");
  const copyToastEl = document.getElementById("copyToast");
  const copyToast =
    copyToastEl && window.bootstrap
      ? new bootstrap.Toast(copyToastEl)
      : null;

  if (copyEmailBtn) {
    copyEmailBtn.addEventListener("click", async () => {
      const email = copyEmailBtn.dataset.email;
      try {
        await navigator.clipboard.writeText(email);
        if (copyToast) copyToast.show();
      } catch {
        window.location.href = `mailto:${email}`;
      }
    });
  }

  // 7. Scroll Reveal Animation
  const revealElements = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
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
    revealElements.forEach((el) => observer.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add("visible"));
  }
});