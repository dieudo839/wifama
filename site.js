(() => {
window.WF = (() => {
  const get = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch (e) { return d; } };
  const set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  // ===== À REMPLACER : chambres et tarifs de démonstration (modifiables depuis l'admin) =====
  const DEF = [
    { id: 1, name: "Chambre Standard", cap: 2, price: 20000, desc: "Lit double, armoire, bureau. [À confirmer]", img: "img/chambre1.jpg" },
    { id: 2, name: "Chambre Confort", cap: 3, price: 30000, desc: "Lit double, climatisation, téléphone. [À confirmer]", img: "img/chambre2.jpg" },
    { id: 3, name: "Suite avec salon", cap: 4, price: 45000, desc: "Chambre et salon climatisé. [À confirmer]", img: "img/salon.jpg" },
  ];
  return { get, set, esc, DEF, wa: "22620980127", rooms: () => get("wf_rooms", DEF) };
})();
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
document.querySelectorAll("[data-wa]").forEach((a) => a.href = `https://wa.me/${WF.wa}?text=${encodeURIComponent("Bonjour, je souhaite des informations sur Wifama Hôtel Holiday.")}`);

// Menu mobile et en-tête
const burger = document.querySelector(".burger"), nav = document.querySelector("#nav");
burger?.addEventListener("click", () => { const o = nav.classList.toggle("open"); burger.setAttribute("aria-expanded", o); burger.setAttribute("aria-label", o ? "Fermer le menu" : "Ouvrir le menu"); });
nav?.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => { nav.classList.remove("open"); burger?.setAttribute("aria-expanded", "false"); burger?.setAttribute("aria-label", "Ouvrir le menu"); }));
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && nav?.classList.contains("open")) { nav.classList.remove("open"); burger?.setAttribute("aria-expanded", "false"); burger?.setAttribute("aria-label", "Ouvrir le menu"); burger?.focus(); } });
const header = document.querySelector(".top");
addEventListener("scroll", () => header?.classList.toggle("sc", scrollY > 10), { passive: true });

// Apparition au défilement (contenu visible si JS absent)
const els = document.querySelectorAll("[data-r]");
if ("IntersectionObserver" in window && !reduce) {
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .15 });
  els.forEach((e, i) => { e.style.setProperty("--d", (i % 4) * .08 + "s"); io.observe(e); });
} else els.forEach((e) => e.classList.add("in"));

// Diaporama de l'accueil (zoom lent, fondu) et léger parallaxe
const slides = [...document.querySelectorAll(".slide")];
if (slides.length) {
  let i = 0; slides[0].classList.add("on");
  if (!reduce) setInterval(() => { slides[i].classList.remove("on"); i = (i + 1) % slides.length; slides[i].classList.add("on"); }, 6500);
  const txt = document.querySelector(".hero-text");
  if (!reduce && txt) addEventListener("scroll", () => requestAnimationFrame(() => txt.style.transform = `translateY(${Math.min(scrollY, 500) * .15}px)`), { passive: true });
}

// Galerie avec visionneuse (clavier : flèches et Échap)
const links = [...document.querySelectorAll(".gal a")];
if (links.length) {
  const d = document.createElement("dialog"); d.className = "lb"; d.setAttribute("aria-label", "Photo agrandie");
  d.innerHTML = `<img alt=""><div class="row"><button class="btn ghost" data-n="-1" type="button" style="background:#fff">Précédente</button><button class="btn ghost" data-n="1" type="button" style="background:#fff">Suivante</button><button class="btn" data-n="0" type="button">Fermer</button></div>`;
  document.body.append(d); let k = 0;
  const open = (n) => { k = (n + links.length) % links.length; const im = d.querySelector("img"); im.src = links[k].href; im.alt = links[k].querySelector("img").alt; if (!d.open) d.showModal(); };
  links.forEach((a, n) => a.addEventListener("click", (e) => { e.preventDefault(); open(n); }));
  d.addEventListener("click", (e) => { const n = e.target.dataset.n; if (n === "0" || e.target === d) d.close(); else if (n) open(k + +n); });
  d.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") open(k + 1); if (e.key === "ArrowLeft") open(k - 1); });
}

// Formulaires de contact et de devis : enregistrés pour l'admin (démo, stockage du navigateur)
document.querySelectorAll("form[data-msg]").forEach((f) => f.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!f.checkValidity()) { f.reportValidity(); return; }
  const m = WF.get("wf_msgs", []); m.unshift({ ...Object.fromEntries(new FormData(f)), type: f.dataset.msg, at: Date.now() });
  WF.set("wf_msgs", m); f.reset(); f.querySelector(".ok").textContent = "Message envoyé. La réception vous répond rapidement.";
}));
})();
