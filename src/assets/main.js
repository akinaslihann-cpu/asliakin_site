import { hover } from "./hover.js";
import { sky, lacy } from "./notations.js";

const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const root = document.documentElement;

// Telefon menüsü
const btn = document.querySelector(".menu-btn");
const menu = (open) => { root.classList.toggle("open", open); btn.setAttribute("aria-expanded", open); btn.textContent = open ? "Close" : "Menu"; };
btn.addEventListener("click", () => menu(!root.classList.contains("open")));
addEventListener("keydown", (e) => { if (e.key === "Escape") menu(false); });

// Çizimler ekrana gelince bir kez oynar; üzerine tıklayınca tekrar oynar.
const live = { sky, lacy };
for (const el of document.querySelectorAll(".dg")) {
  if (calm) break;
  const custom = live[el.dataset.dg]?.(el);
  const play = () => {
    if (custom) return custom();
    el.classList.remove("on"); void el.getBoundingClientRect(); el.classList.add("on");
  };
  new IntersectionObserver((e, io) => { if (e.some((x) => x.isIntersecting)) { io.disconnect(); play(); } }, { threshold: 0.35 }).observe(el);
  el.addEventListener("click", play);
}

// Videolar yalnızca tıklanınca yüklenir.
for (const b of document.querySelectorAll("[data-embed]")) {
  b.addEventListener("click", () => {
    const box = document.createElement("div");
    box.className = "media";
    box.style.aspectRatio = "16 / 9";
    const f = document.createElement("iframe");
    Object.assign(f, { src: b.dataset.embed, title: b.getAttribute("aria-label"), allow: "autoplay; fullscreen; encrypted-media; picture-in-picture", allowFullscreen: true, referrerPolicy: "strict-origin-when-cross-origin" });
    box.append(f);
    b.replaceWith(box);
  });
}

// Görsel büyütme
const zoom = document.querySelector(".zoom");
for (const b of document.querySelectorAll("[data-zoom]")) {
  b.addEventListener("click", () => {
    const i = b.querySelector("img"), z = zoom.querySelector("img");
    z.srcset = i.closest("picture")?.querySelector("source")?.srcset || ""; z.sizes = "94vw"; z.src = i.currentSrc || i.src; z.alt = i.alt;
    zoom.showModal();
  });
}
zoom.addEventListener("click", () => zoom.close());

// Fareyle üzerine gelince su dalgası. Dokunmatik ekranda ve azaltılmış harekette kapalı.
if (!calm && matchMedia("(hover: hover) and (pointer: fine)").matches) hover(document.querySelectorAll("img[data-fx]"));
