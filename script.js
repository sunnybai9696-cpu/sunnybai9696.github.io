const translations = {
  zh: {
    brand: "電子名片",
    eyebrow: "Personal Digital Card",
    heroTitleA: "你好，我是",
    name: "白",
    heroText: "來自高雄，正在走向生醫工程的學習旅程。",
    cardLabel: "Student Profile",
    major: "臺北醫學大學生物醫學工程學系",
    cityValue: "高雄",
    cityLabel: "家鄉",
    hobbyCount: "興趣",
    pathValue: "繁星",
    pathLabel: "入學管道",
    aboutKicker: "About",
    aboutTitle: "關於我",
    aboutBody: "我是高雄人，高中就讀私立高中，目前利用繁星推薦入取台北醫學大學生物醫學工程學系。",
    hobbyKicker: "Interests",
    hobbyTitle: "興趣",
    hobbyDrama: "追劇",
    hobbyManga: "看漫畫",
    hobbySport: "運動",
    contactKicker: "Contact",
    contactTitle: "聯絡方式",
    contactValue: "不跟你說",
    langButton: "EN"
  },
  en: {
    brand: "Digital Card",
    eyebrow: "Personal Digital Card",
    heroTitleA: "Hi, I am",
    name: "Bai",
    heroText: "From Kaohsiung, currently beginning a learning path in biomedical engineering.",
    cardLabel: "Student Profile",
    major: "Department of Biomedical Engineering, Taipei Medical University",
    cityValue: "Kaohsiung",
    cityLabel: "Hometown",
    hobbyCount: "Interests",
    pathValue: "Star Plan",
    pathLabel: "Admission",
    aboutKicker: "About",
    aboutTitle: "About Me",
    aboutBody: "I am from Kaohsiung and studied at a private high school. I was admitted to the Department of Biomedical Engineering at Taipei Medical University through the Star Recommendation program.",
    hobbyKicker: "Interests",
    hobbyTitle: "Interests",
    hobbyDrama: "Drama series",
    hobbyManga: "Manga",
    hobbySport: "Sports",
    contactKicker: "Contact",
    contactTitle: "Contact",
    contactValue: "Not telling you",
    langButton: "中"
  }
};

const root = document.documentElement;
const languageButton = document.querySelector("#language-toggle");
const languageLabel = document.querySelector("#language-label");
const themeButton = document.querySelector("#theme-toggle");
const contactButton = document.querySelector("#contact-button");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let currentLanguage = localStorage.getItem("language") || "zh";
let currentTheme = localStorage.getItem("theme") || "dark";

function applyLanguage(language) {
  currentLanguage = language;
  root.lang = language === "zh" ? "zh-Hant" : "en";
  document.querySelectorAll("[data-i18n]").forEach((element) => {
    const key = element.dataset.i18n;
    element.textContent = translations[language][key];
  });
  languageLabel.textContent = translations[language].langButton;
  localStorage.setItem("language", language);
  document.title = language === "zh" ? "白 | 個人電子名片" : "Bai | Personal Card";

  if (window.gsap && !reduceMotion) {
    gsap.fromTo("[data-i18n]", { y: 8, opacity: 0.35 }, {
      y: 0,
      opacity: 1,
      duration: 0.36,
      stagger: 0.012,
      ease: "power2.out"
    });
  }
}

function applyTheme(theme) {
  currentTheme = theme;
  root.dataset.theme = theme;
  localStorage.setItem("theme", theme);
  themeButton.setAttribute("aria-label", theme === "dark" ? "Switch to light theme" : "Switch to dark theme");
}

languageButton.addEventListener("click", () => {
  applyLanguage(currentLanguage === "zh" ? "en" : "zh");
});

themeButton.addEventListener("click", () => {
  applyTheme(currentTheme === "dark" ? "light" : "dark");
});

contactButton.addEventListener("click", () => {
  if (!window.gsap || reduceMotion) {
    contactButton.animate(
      [{ transform: "translateX(0)" }, { transform: "translateX(6px)" }, { transform: "translateX(0)" }],
      { duration: 220, easing: "ease-out" }
    );
    return;
  }

  gsap.fromTo(contactButton, { x: 0 }, { x: 7, duration: 0.08, yoyo: true, repeat: 5, ease: "power1.inOut" });
});

function introAnimation() {
  if (!window.gsap || reduceMotion) {
    return;
  }

  const timeline = gsap.timeline({ defaults: { ease: "power3.out" } });
  timeline
    .from(".site-header", { y: -24, opacity: 0, duration: 0.55 })
    .from(".eyebrow, h1, .hero-text", { y: 34, opacity: 0, duration: 0.8, stagger: 0.08 }, "-=0.2")
    .from(".profile-card", { y: 44, opacity: 0, rotateX: 8, duration: 0.8 }, "-=0.55")
    .from(".info-panel", { y: 34, opacity: 0, duration: 0.65, stagger: 0.08 }, "-=0.25");
}

function setupCardTilt() {
  const shell = document.querySelector(".profile-shell");
  const card = document.querySelector(".profile-card");

  if (!shell || !card || reduceMotion) {
    return;
  }

  shell.addEventListener("pointermove", (event) => {
    const rect = shell.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`;
  });

  shell.addEventListener("pointerleave", () => {
    card.style.transform = "rotateY(0deg) rotateX(0deg)";
  });
}

function setupAmbientCanvas() {
  const canvas = document.querySelector("#ambient-canvas");
  const context = canvas.getContext("2d");
  let width = 0;
  let height = 0;
  let points = [];
  let frameId;

  if (reduceMotion) {
    return;
  }

  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * ratio);
    canvas.height = Math.floor(height * ratio);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);

    const total = Math.max(32, Math.floor((width * height) / 36000));
    points = Array.from({ length: total }, (_, index) => ({
      x: (index / total) * width + Math.random() * 80,
      y: Math.random() * height,
      radius: 1 + Math.random() * 2.4,
      speed: 0.18 + Math.random() * 0.45,
      wave: Math.random() * Math.PI * 2
    }));
  }

  function draw() {
    context.clearRect(0, 0, width, height);
    const isLight = root.dataset.theme === "light";
    context.fillStyle = isLight ? "rgba(0, 113, 227, 0.16)" : "rgba(102, 217, 255, 0.18)";
    context.strokeStyle = isLight ? "rgba(50, 168, 82, 0.10)" : "rgba(185, 242, 124, 0.10)";
    context.lineWidth = 1;

    points.forEach((point, index) => {
      point.y -= point.speed;
      point.x += Math.sin(point.wave) * 0.18;
      point.wave += 0.015;

      if (point.y < -20) {
        point.y = height + 20;
        point.x = Math.random() * width;
      }

      context.beginPath();
      context.arc(point.x, point.y, point.radius, 0, Math.PI * 2);
      context.fill();

      for (let next = index + 1; next < points.length; next += 1) {
        const other = points[next];
        const distance = Math.hypot(point.x - other.x, point.y - other.y);
        if (distance < 118) {
          context.globalAlpha = 1 - distance / 118;
          context.beginPath();
          context.moveTo(point.x, point.y);
          context.lineTo(other.x, other.y);
          context.stroke();
          context.globalAlpha = 1;
        }
      }
    });

    frameId = requestAnimationFrame(draw);
  }

  window.addEventListener("resize", resize);
  resize();
  draw();

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      cancelAnimationFrame(frameId);
    } else {
      draw();
    }
  });
}

applyTheme(currentTheme);
applyLanguage(currentLanguage);
setupCardTilt();
setupAmbientCanvas();

window.addEventListener("load", introAnimation);
