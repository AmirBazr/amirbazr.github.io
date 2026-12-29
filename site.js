// Local copies need the file name when the Persian home page is opened from disk.
if (location.protocol === "file:") {
  for (const a of document.querySelectorAll('a[href^="./"]')) a.href = "index.html" + a.hash;
}
const nav = document.querySelector("#nav"),
  burger = document.querySelector(".burger");
function toggle(show) {
  nav.classList.toggle("open", show);
  burger.setAttribute("aria-expanded", String(show));
}
burger.addEventListener("click", () => toggle(!nav.classList.contains("open")));
document.addEventListener("click", (event) => {
  if (!burger.contains(event.target)) toggle(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && nav.classList.contains("open")) {
    toggle(false);
    burger.focus();
  }
});
// A project has the same fragment in both languages.
const stories = [...document.querySelectorAll("dialog[data-slug]")];
const projectFromLocation = () => stories.find((d) => "#" + d.dataset.slug === location.hash);
function updateStory() {
  const match = projectFromLocation();
  for (const modal of stories) {
    if (modal !== match && modal.open) modal.close();
  }
  if (match && !match.open) {
    match.showModal();
    match.scrollTop = 0;
  }
}
for (const modal of stories) {
  const button = document.querySelector('[data-story="' + modal.id + '"]');
  button.addEventListener("click", () => {
    if (window.self === window.top) {
      try {
        history.pushState({ fromCard: true }, "", "#" + modal.dataset.slug);
      } catch {
        /* The offline preview may have an opaque origin. */
      }
    }
    modal.showModal();
    modal.scrollTop = 0;
  });
  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.close();
  });
  modal.addEventListener("close", () => {
    if (projectFromLocation() === modal && !modal.open) {
      if (history.state?.fromCard) history.back();
      else {
        history.replaceState(null, "", "#work");
        document.getElementById("work").scrollIntoView({ behavior: "instant" });
      }
    }
  });
}
addEventListener("hashchange", updateStory);
addEventListener("popstate", updateStory);
updateStory();

const navLinks = [...nav.querySelectorAll("a")];
const items = [
  document.querySelector(".hero"),
  ...navLinks.slice(1).map((a) => document.querySelector(a.hash)),
];
function navState() {
  const index = items.reduce((n, s, i) => (s.getBoundingClientRect().top <= innerHeight * 0.36 ? i : n), 0);
  const selected =
    window.scrollY + innerHeight >= document.documentElement.scrollHeight - 4 ? items.length - 1 : index;
  navLinks.forEach((link, i) => {
    if (selected === i) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}
let pending = false;
addEventListener(
  "scroll",
  () => {
    if (!pending) {
      pending = true;
      requestAnimationFrame(() => {
        pending = false;
        navState();
      });
    }
  },
  { passive: true },
);
navState();
const lang = document.querySelector(".language");
lang.addEventListener("click", () => {
  const key = navLinks.find((a) => a.hasAttribute("aria-current"));
  lang.hash = key?.hash || "";
});

// Project a moving family of curves onto the portrait. Pause off-screen.
const canvas = document.querySelector("#wave");
const c = canvas.getContext("2d");
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const hero = document.querySelector(".hero");
let w = 0,
  h = 0,
  ratio = 1,
  active = false,
  raf,
  last = 0,
  pointer = 0,
  tilt = 0;
let lineColor;
function size() {
  const box = canvas.getBoundingClientRect();
  ratio = Math.min(devicePixelRatio || 1, 1.7);
  w = box.width;
  h = box.height;
  canvas.width = Math.round(w * ratio);
  canvas.height = Math.round(h * ratio);
  c.setTransform(ratio, 0, 0, ratio, 0, 0);
  lineColor = c.createLinearGradient(0, 0, w, 0);
  [
    [0, "#4272ff00"],
    [0.13, "#404fea88"],
    [0.28, "#538effee"],
    [0.44, "#a1d9ff"],
    [0.58, "#488aff"],
    [0.75, "#5470fdcd"],
    [0.93, "#4771e835"],
    [1, "#3043c900"],
  ].forEach(([p, v]) => lineColor.addColorStop(p, v));
  draw(0);
}
function draw(t) {
  c.clearRect(0, 0, w, h);
  c.strokeStyle = lineColor;
  const step = w < 600 ? 32 : 50;
  const angle = 0.032 * Math.sin(t * 0.75) + tilt * 0.055;
  for (let i = 0; i < step; i++) {
    const u = i / (step - 1),
      k = u - 0.5;
    c.globalAlpha = 0.38 + 0.43 * Math.pow(Math.cos(k * Math.PI), 2);
    c.lineWidth = w > 700 ? 0.83 : 0.64;
    c.beginPath();
    c.moveTo(0, h * (0.41 - 0.22 * k + angle));
    c.bezierCurveTo(
      w * 0.2,
      h * (0.24 + 0.17 * k),
      w * 0.21,
      h * (0.79 + 0.13 * k + angle),
      w * 0.445,
      h * (0.77 - 0.103 * k + angle * 0.28),
    );
    c.bezierCurveTo(
      w * 0.68,
      h * (0.75 - 0.115 * k - angle),
      w * 0.75,
      h * (0.4 + 0.3 * k + angle),
      w,
      h * (0.54 + 0.35 * k),
    );
    c.stroke();
  }
  c.globalAlpha = 1;
}
function frame(ms) {
  if (ms - last > 33) {
    tilt += (pointer - tilt) * 0.055;
    draw(ms * 0.00066);
    last = ms;
  }
  raf = requestAnimationFrame(frame);
}
function play() {
  cancelAnimationFrame(raf);
  if (active && !document.hidden && !motion.matches) raf = requestAnimationFrame(frame);
  else draw(0);
}
hero.addEventListener(
  "pointermove",
  (e) => {
    pointer = e.clientX / innerWidth - 0.5;
  },
  { passive: true },
);
hero.addEventListener("pointerleave", () => {
  pointer = 0;
});
new ResizeObserver(size).observe(canvas);
new IntersectionObserver(([item]) => {
  active = item.isIntersecting;
  play();
}).observe(hero);
motion.addEventListener("change", play);
document.addEventListener("visibilitychange", play);
size();
