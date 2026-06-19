const root = document.documentElement;
const loader = document.getElementById("loader");
const bootLines = document.getElementById("bootLines");
const loadBar = document.getElementById("loadBar");
const loadPercent = document.getElementById("loadPercent");
const cursorDot = document.getElementById("cursor-dot");
const cursorRing = document.getElementById("cursor-ring");
const menuBtn = document.getElementById("menuBtn");
const navLinks = document.getElementById("navLinks");
const preview = document.getElementById("projectPreview");
const previewCode = document.getElementById("previewCode");
const previewTitle = document.getElementById("previewTitle");

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function runLoader() {
  if (!loader || reduceMotion) {
    loader?.remove();
    document.body.classList.add("ready");
    return;
  }

  const lines = [
    "wake visual engine",
    "sync cursor telemetry",
    "compile motion tokens",
    "mount projects grid",
    "hydrate portfolio shell",
    "interface ready"
  ];

  lines.forEach((line, index) => {
    window.setTimeout(() => {
      const el = document.createElement("div");
      el.className = "boot-line";
      el.innerHTML = `<span>ok</span> ${line}`;
      bootLines.appendChild(el);
      requestAnimationFrame(() => el.classList.add("show"));
    }, 180 + index * 210);
  });

  let progress = 0;
  const timer = window.setInterval(() => {
    progress += Math.max(1, (100 - progress) * 0.065);
    const rounded = Math.min(100, Math.floor(progress));
    loadBar.style.width = `${rounded}%`;
    loadPercent.textContent = `${rounded}%`;

    if (rounded >= 100) {
      window.clearInterval(timer);
      window.setTimeout(() => {
        loader.classList.add("hide");
        document.body.classList.add("ready");
        scrambleHero();
        window.setTimeout(() => loader.remove(), 950);
      }, 360);
    }
  }, 42);
}

function setupCursor() {
  if (!cursorDot || !cursorRing || window.matchMedia("(pointer: coarse)").matches) return;

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let ringX = mouseX;
  let ringY = mouseY;

  window.addEventListener("mousemove", (event) => {
    mouseX = event.clientX;
    mouseY = event.clientY;
    cursorDot.style.left = `${mouseX}px`;
    cursorDot.style.top = `${mouseY}px`;
  });

  function animateRing() {
    ringX += (mouseX - ringX) * 0.18;
    ringY += (mouseY - ringY) * 0.18;
    cursorRing.style.left = `${ringX}px`;
    cursorRing.style.top = `${ringY}px`;
    requestAnimationFrame(animateRing);
  }
  animateRing();

  document.querySelectorAll("a, button, .project, .lab-tile, .status-console, .contact-link").forEach((item) => {
    item.addEventListener("mouseenter", () => document.body.classList.add("cursor-hover"));
    item.addEventListener("mouseleave", () => document.body.classList.remove("cursor-hover"));
  });

  window.addEventListener("mousedown", () => document.body.classList.add("cursor-down"));
  window.addEventListener("mouseup", () => document.body.classList.remove("cursor-down"));
}

function setupMenu() {
  if (!menuBtn || !navLinks) return;

  menuBtn.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(isOpen));
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      menuBtn.setAttribute("aria-expanded", "false");
    });
  });
}

function setupReveals() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add("visible");
    });
  }, { threshold: 0.12 });

  document.querySelectorAll(".reveal").forEach((item) => observer.observe(item));
}

function setupCounters() {
  const counters = document.querySelectorAll("[data-count]");
  if (!counters.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting || entry.target.dataset.done) return;
      entry.target.dataset.done = "true";
      const target = Number(entry.target.dataset.count);
      const start = performance.now();
      const duration = 1100;

      function tick(now) {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        entry.target.textContent = Math.round(target * eased);
        if (progress < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  }, { threshold: 0.45 });

  counters.forEach((counter) => observer.observe(counter));
}

function scrambleHero() {
  const el = document.getElementById("scramble");
  if (!el || reduceMotion) return;

  const words = ["intelligent", "data-driven", "practical", "scalable"];
  const glyphs = "abcdefghijklmnopqrstuvwxyz";
  let wordIndex = 0;

  function scrambleTo(nextWord) {
    const from = el.textContent;
    const max = Math.max(from.length, nextWord.length);
    let frame = 0;
    const total = 26;

    const interval = window.setInterval(() => {
      let output = "";
      for (let i = 0; i < max; i += 1) {
        if (i < Math.floor((frame / total) * max)) {
          output += nextWord[i] || "";
        } else {
          output += glyphs[Math.floor(Math.random() * glyphs.length)];
        }
      }
      el.textContent = output;
      frame += 1;

      if (frame > total) {
        window.clearInterval(interval);
        el.textContent = nextWord;
      }
    }, 34);
  }

  window.setInterval(() => {
    wordIndex = (wordIndex + 1) % words.length;
    scrambleTo(words[wordIndex]);
  }, 2400);
}

function setupProjectPreview() {
  if (!preview || window.matchMedia("(pointer: coarse)").matches) return;

  document.querySelectorAll(".project").forEach((project) => {
    project.addEventListener("mouseenter", () => {
      previewCode.textContent = project.dataset.code || "00";
      previewTitle.textContent = project.dataset.title || "Project";
      preview.classList.add("show");
    });

    project.addEventListener("mouseleave", () => {
      preview.classList.remove("show");
    });

    project.addEventListener("mousemove", (event) => {
      preview.style.left = `${event.clientX + 24}px`;
      preview.style.top = `${event.clientY - 64}px`;
    });
  });
}

function setupMagneticButtons() {
  if (window.matchMedia("(pointer: coarse)").matches || reduceMotion) return;

  document.querySelectorAll(".magnetic").forEach((item) => {
    item.addEventListener("mousemove", (event) => {
      const rect = item.getBoundingClientRect();
      const x = event.clientX - rect.left - rect.width / 2;
      const y = event.clientY - rect.top - rect.height / 2;
      item.style.transform = `translate(${x * 0.14}px, ${y * 0.22}px)`;
    });

    item.addEventListener("mouseleave", () => {
      item.style.transform = "";
    });
  });
}

function initCanvas() {
  const canvas = document.getElementById("scene");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2, active: false };
  let width = 0;
  let height = 0;
  let dpr = 1;
  let nodes = [];

  function resize() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    createNodes();
  }

  function createNodes() {
    const count = Math.min(86, Math.max(34, Math.floor((width * height) / 18000)));
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.34,
      vy: (Math.random() - 0.5) * 0.34,
      r: Math.random() * 1.6 + 0.6,
      hue: Math.random()
    }));
  }

  function drawGrid(time) {
    const grid = 58;
    ctx.save();
    ctx.globalAlpha = 0.12;
    ctx.strokeStyle = "#f3f1e8";
    ctx.lineWidth = 1;

    const offset = (time * 0.012) % grid;
    for (let x = -grid + offset; x < width + grid; x += grid) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = -grid + offset; y < height + grid; y += grid) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  function draw(time) {
    ctx.clearRect(0, 0, width, height);
    drawGrid(time);

    nodes.forEach((node, index) => {
      node.x += node.vx;
      node.y += node.vy;
      if (node.x < 0 || node.x > width) node.vx *= -1;
      if (node.y < 0 || node.y > height) node.vy *= -1;

      for (let j = index + 1; j < nodes.length; j += 1) {
        const other = nodes[j];
        const dx = node.x - other.x;
        const dy = node.y - other.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 128) {
          ctx.globalAlpha = (1 - dist / 128) * 0.2;
          ctx.strokeStyle = index % 3 === 0 ? "#ffb84d" : index % 3 === 1 ? "#6be7dd" : "#a7ff83";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(node.x, node.y);
          ctx.lineTo(other.x, other.y);
          ctx.stroke();
        }
      }

      if (pointer.active) {
        const dx = node.x - pointer.x;
        const dy = node.y - pointer.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 180) {
          ctx.globalAlpha = (1 - dist / 180) * 0.38;
          ctx.strokeStyle = "#ff6f9f";
          ctx.beginPath();
          ctx.moveTo(node.x, node.y);
          ctx.lineTo(pointer.x, pointer.y);
          ctx.stroke();
        }
      }

      ctx.globalAlpha = 0.72;
      ctx.fillStyle = node.hue > 0.66 ? "#ffb84d" : node.hue > 0.33 ? "#6be7dd" : "#a7ff83";
      ctx.beginPath();
      ctx.arc(node.x, node.y, node.r, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.globalAlpha = 0.12;
    ctx.fillStyle = "#ffb84d";
    ctx.fillRect(0, (time * 0.05) % height, width, 1);
    ctx.globalAlpha = 1;

    requestAnimationFrame(draw);
  }

  window.addEventListener("resize", resize);
  window.addEventListener("mousemove", (event) => {
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.active = true;
  });
  window.addEventListener("mouseleave", () => {
    pointer.active = false;
  });

  resize();
  requestAnimationFrame(draw);
}

runLoader();
setupCursor();
setupMenu();
setupReveals();
setupCounters();
setupProjectPreview();
setupMagneticButtons();
initCanvas();
