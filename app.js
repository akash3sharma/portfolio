const navLinks = [...document.querySelectorAll(".nav-link")];
const sections = navLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

const scrollProgress = document.getElementById("scrollProgress");
const topBtn = document.getElementById("scrollTopBtn");
const contactForm = document.getElementById("contactForm");
const toast = document.getElementById("toast");
const root = document.documentElement;
const homeSection = document.getElementById("home");

const revealItems = [...document.querySelectorAll(".reveal")];
const counterItems = [...document.querySelectorAll("[data-count]")];
const tiltCards = [...document.querySelectorAll(".tilt-card")];
const magneticButtons = [...document.querySelectorAll(".magnetic")];
const floatingChips = [...document.querySelectorAll(".floating-chip")];

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function setActiveLink(id) {
  navLinks.forEach((link) => {
    const isActive = link.getAttribute("href") === `#${id}`;
    link.classList.toggle("active", isActive);
  });
}

function updateScrollUi() {
  const marker = window.scrollY + 180;
  let currentId = sections[0]?.id || "home";

  sections.forEach((section) => {
    if (marker >= section.offsetTop) {
      currentId = section.id;
    }
  });

  setActiveLink(currentId);
  topBtn.classList.toggle("show", window.scrollY > 420);

  const scrollable = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
  const progress = (window.scrollY / scrollable) * 100;
  scrollProgress.style.width = `${progress.toFixed(2)}%`;

  // Slight cinematic darkening as we leave the hero.
  const heroHeight = homeSection ? homeSection.offsetHeight : window.innerHeight;
  const darkRange = Math.max(heroHeight * 1.2, 1);
  const darkProgress = Math.min(window.scrollY / darkRange, 1);
  root.style.setProperty("--scroll-darkness", (darkProgress * 0.36).toFixed(3));
}

window.addEventListener("scroll", updateScrollUi, { passive: true });
window.addEventListener("load", updateScrollUi);

topBtn.addEventListener("click", () => {
  window.scrollTo({
    top: 0,
    behavior: reduceMotion ? "auto" : "smooth",
  });
});

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2200);
}

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  showToast("Form submitted (demo)");
  contactForm.reset();
});

function startCounter(el) {
  if (el.dataset.ran === "yes") return;
  el.dataset.ran = "yes";

  const target = Number(el.dataset.count) || 0;
  const duration = 1100;
  const start = performance.now();

  function frame(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - (1 - progress) ** 3;
    el.textContent = `${Math.round(target * eased)}`;
    if (progress < 1) requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}

const revealObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("in-view");
      observer.unobserve(entry.target);
    });
  },
  { threshold: 0.16, rootMargin: "0px 0px -8% 0px" }
);

revealItems.forEach((item) => revealObserver.observe(item));

const counterObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      startCounter(entry.target);
      observer.unobserve(entry.target);
    });
  },
  { threshold: 0.55 }
);

counterItems.forEach((item) => counterObserver.observe(item));

if (!reduceMotion) {
  magneticButtons.forEach((button) => {
    button.addEventListener("mousemove", (event) => {
      const rect = button.getBoundingClientRect();
      const x = event.clientX - rect.left - rect.width / 2;
      const y = event.clientY - rect.top - rect.height / 2;
      button.style.transform = `translate(${x * 0.16}px, ${y * 0.16}px)`;
    });

    button.addEventListener("mouseleave", () => {
      button.style.transform = "translate(0, 0)";
    });

    button.addEventListener("click", (event) => {
      const rect = button.getBoundingClientRect();
      const clickX = event.clientX || rect.left + rect.width / 2;
      const clickY = event.clientY || rect.top + rect.height / 2;
      const size = Math.max(rect.width, rect.height) * 0.95;

      const ripple = document.createElement("span");
      ripple.className = "ripple";
      ripple.style.width = `${size}px`;
      ripple.style.height = `${size}px`;
      ripple.style.left = `${clickX - rect.left - size / 2}px`;
      ripple.style.top = `${clickY - rect.top - size / 2}px`;

      button.appendChild(ripple);
      setTimeout(() => ripple.remove(), 650);
    });
  });

  tiltCards.forEach((card) => {
    card.addEventListener("mousemove", (event) => {
      const rect = card.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width;
      const py = (event.clientY - rect.top) / rect.height;

      const ry = (px - 0.5) * 9;
      const rx = (0.5 - py) * 8;
      card.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
      card.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
    });

    card.addEventListener("mouseleave", () => {
      card.style.setProperty("--rx", "0deg");
      card.style.setProperty("--ry", "0deg");
    });
  });

  const aura = document.getElementById("cursorAura");
  const canvas = document.getElementById("star-canvas");
  const ctx = canvas.getContext("2d", { alpha: true });

  const pointer = {
    x: window.innerWidth / 2,
    y: window.innerHeight / 2,
  };

  const auraPos = { x: pointer.x, y: pointer.y };
  let auraScale = 1;
  const particles = [];
  const pool = [];
  const maxParticles = 90;

  let width = window.innerWidth;
  let height = window.innerHeight;
  let lastSpawnX = pointer.x;
  let lastSpawnY = pointer.y;
  let lastSpawnTime = 0;

  function resizeCanvas() {
    width = window.innerWidth;
    height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function rand(min, max) {
    return Math.random() * (max - min) + min;
  }

  function newParticle(x, y) {
    const item = pool.pop() || {};
    item.x = x + rand(-4, 4);
    item.y = y + rand(-4, 4);
    item.vx = rand(-0.5, 0.5);
    item.vy = rand(-0.7, 0.24);
    item.size = rand(1.2, 3.2);
    item.life = 1;
    item.shrink = rand(0.95, 0.98);
    item.fade = rand(0.015, 0.03);
    item.color = Math.random() > 0.5 ? "255,228,182" : "245,210,146";
    return item;
  }

  function addParticle(x, y) {
    if (particles.length >= maxParticles) {
      const old = particles.shift();
      pool.push(old);
    }
    particles.push(newParticle(x, y));
  }

  function removeParticle(index) {
    const dead = particles[index];
    const last = particles[particles.length - 1];
    particles[index] = last;
    particles.pop();
    pool.push(dead);
  }

  function spawnOnMove(x, y) {
    const now = performance.now();
    const dx = x - lastSpawnX;
    const dy = y - lastSpawnY;
    const distance = Math.hypot(dx, dy);

    if (distance < 8 || now - lastSpawnTime < 14) return;

    const amount = distance > 28 ? 2 : 1;
    for (let i = 0; i < amount; i += 1) addParticle(x, y);

    lastSpawnX = x;
    lastSpawnY = y;
    lastSpawnTime = now;
  }

  function animate() {
    auraPos.x += (pointer.x - auraPos.x) * 0.18;
    auraPos.y += (pointer.y - auraPos.y) * 0.18;
    auraScale += (1 - auraScale) * 0.12;
    aura.style.transform = `translate3d(${auraPos.x}px, ${auraPos.y}px, 0) translate(-50%, -50%) scale(${auraScale})`;

    floatingChips.forEach((chip) => {
      const depth = Number(chip.dataset.depth) || 0.06;
      const offsetX = (pointer.x - window.innerWidth / 2) * depth;
      const offsetY = (pointer.y - window.innerHeight / 2) * depth;
      chip.style.setProperty("--px", `${offsetX.toFixed(2)}px`);
      chip.style.setProperty("--py", `${offsetY.toFixed(2)}px`);
    });

    ctx.clearRect(0, 0, width, height);

    for (let i = particles.length - 1; i >= 0; i -= 1) {
      const particle = particles[i];
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.size *= particle.shrink;
      particle.life -= particle.fade;

      if (particle.life <= 0 || particle.size <= 0.25) {
        removeParticle(i);
        continue;
      }

      ctx.fillStyle = `rgba(${particle.color}, ${particle.life})`;
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      ctx.fill();
    }

    requestAnimationFrame(animate);
  }

  window.addEventListener("resize", resizeCanvas);

  window.addEventListener("mousemove", (event) => {
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    aura.classList.add("visible");
    spawnOnMove(pointer.x, pointer.y);
  });

  window.addEventListener("mouseleave", () => {
    aura.classList.remove("visible");
  });

  window.addEventListener("click", () => {
    auraScale = 1.35;
  });

  resizeCanvas();
  animate();
}
