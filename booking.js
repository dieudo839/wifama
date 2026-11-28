(() => {
// ===== À REMPLACER avec les vraies données de l'hôtel =====
const WA = WF.wa; // numéro WhatsApp, format international sans +
let ROOMS = WF.rooms();
const DEPOSIT = 0.3; // acompte de 30 %
// ==========================================================

const $ = (s) => document.querySelector(s);
const fmt = (n) => n.toLocaleString("fr-FR") + " FCFA";
const iso = (d) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const today = new Date();
let stay = null, room = null, guest = {};

// Dates : arrivée dès demain, départ au moins un jour après
const arr = $("#arr"), dep = $("#dep");
arr.min = iso(addDays(today, 1)); arr.value = iso(addDays(today, 1)); dep.value = iso(addDays(today, 2));
const syncDep = () => {
  dep.min = iso(addDays(new Date(arr.value || today), 1));
  if (!dep.value || dep.value <= arr.value) dep.value = dep.min;
};
arr.addEventListener("change", syncDep); syncDep();

const nights = () => Math.round((new Date(dep.value) - new Date(arr.value)) / 864e5);
const guests = () => +$("#ad").value + +$("#ch").value;

// Liste des chambres (avec ou sans dates)
function renderRooms(withStay) {
  $("#rooms").innerHTML = ROOMS.map((r) => {
    const ok = !withStay || r.cap >= guests();
    const price = withStay ? `${fmt(r.price * stay.n)} pour ${stay.n} nuit${stay.n > 1 ? "s" : ""}` : `À partir de ${fmt(r.price)} la nuit`;
    return `<article class="room ${ok ? "" : "off"}"><img src="${WF.esc(r.img)}" alt="${WF.esc(r.name)}" loading="lazy"><div class="b">
      <h3>${WF.esc(r.name)}</h3><p>${WF.esc(r.desc)}</p><p class="note">Jusqu'à ${r.cap} personnes</p><p class="price">${price}</p>
      ${ok ? `<button class="btn" type="button" data-id="${r.id}">Réserver cette chambre</button>` : `<p class="note">Trop petite pour ${guests()} personnes.</p>`}
    </div></article>`;
  }).join("");
}
renderRooms(false);

$("#search").addEventListener("submit", (e) => {
  e.preventDefault();
  const msg = $("#msg");
  syncDep();
  if (!arr.value || !dep.value || nights() < 1) { msg.textContent = "Choisissez une date de départ après la date d'arrivée."; return; }
  if (arr.value < arr.min) { msg.textContent = "La date d'arrivée doit être au moins demain."; arr.focus(); return; }
  stay = { n: nights(), from: arr.value, to: dep.value, g: guests() };
  msg.textContent = `${stay.n} nuit${stay.n > 1 ? "s" : ""} pour ${stay.g} personne${stay.g > 1 ? "s" : ""}. Chambres adaptées ci-dessous.`;
  renderRooms(true);
  $("#chambres").scrollIntoView();
});

$("#rooms").addEventListener("click", (e) => {
  const b = e.target.closest("button[data-id]"); if (!b) return;
  if (!stay) { $("#reserver").scrollIntoView(); $("#msg").textContent = "Choisissez d'abord vos dates, puis cliquez sur « Voir les chambres libres »."; return; }
  room = ROOMS.find((r) => r.id === +b.dataset.id);
  stepInfo();
  $("#book").showModal();
});

// ---- Réservation en 3 étapes (simulation, aucun paiement réel) ----
const dlg = $("#book"), body = $("#bbody");
const total = () => room.price * stay.n;
const recap = () => `<div class="recap"><div><span>${WF.esc(room.name)}</span><span>${stay.n} nuit${stay.n > 1 ? "s" : ""}</span></div>
  <div><span>${stay.from} au ${stay.to}</span><span>${fmt(total())}</span></div>
  <div><strong>Acompte à payer</strong><strong>${fmt(Math.round(total() * DEPOSIT))}</strong></div></div>`;
const close = `<button class="btn ghost" type="button" data-act="close">Fermer</button>`;

function stepInfo() {
  body.innerHTML = `<form class="dlg" id="f1" novalidate><h2 id="bt">Vos informations</h2>${recap()}
    <div class="grid2"><div><label for="n">Nom et prénom</label><input id="n" required autocomplete="name"></div>
    <div><label for="t">Téléphone</label><input id="t" type="tel" required autocomplete="tel"></div>
    <div><label for="e">E-mail</label><input id="e" type="email" required autocomplete="email"></div>
    <div><label for="h">Heure d'arrivée</label><input id="h" type="time"></div></div>
    <label style="display:flex;gap:10px;align-items:center"><input id="nv" type="checkbox" style="width:20px;min-height:20px">Je souhaite une navette depuis l'aéroport</label>
    <p class="err" id="e1" role="alert"></p><div class="row"><button class="btn" type="submit">Continuer vers le paiement</button>${close}</div></form>`;
  $("#f1").addEventListener("submit", (ev) => {
    ev.preventDefault();
    const f = ev.target;
    if (!f.checkValidity()) { $("#e1").textContent = "Complétez votre nom, téléphone et e-mail."; f.reportValidity(); return; }
    guest = { n: $("#n").value.trim(), t: $("#t").value.trim(), e: $("#e").value.trim(), nv: $("#nv").checked };
    stepPay();
  });
}
function stepPay() {
  body.innerHTML = `<form class="dlg" id="f2"><h2 id="bt">Paiement de l'acompte</h2>${recap()}
    ${["Orange Money", "Moov Money", "Carte bancaire", "Payer à l'hôtel (à confirmer par la réception)"].map((m, i) =>
      `<div class="pay"><input type="radio" name="m" id="m${i}" value="${m}" ${i ? "" : "checked"}><label for="m${i}">${m}</label></div>`).join("")}
    <p class="note">Simulation : aucun paiement réel n'est effectué dans cette maquette.</p>
    <div class="row"><button class="btn" type="submit">Confirmer la réservation</button><button class="btn ghost" type="button" data-act="back">Retour</button></div></form>`;
  $("#f2").addEventListener("submit", (ev) => { ev.preventDefault(); stepDone(new FormData(ev.target).get("m")); });
}
function stepDone(mode) {
  const ref = "WF-" + Math.floor(1000 + Math.random() * 9000);
  const bk = WF.get("wf_bookings", []); bk.unshift({ ref, room: room.name, from: stay.from, to: stay.to, n: stay.n, g: stay.g, total: total(), deposit: Math.round(total() * DEPOSIT), name: guest.n, phone: guest.t, email: guest.e, mode, nv: guest.nv, status: "En attente", at: Date.now() }); WF.set("wf_bookings", bk);
  const text = `Bonjour, réservation ${ref} : ${room.name}, du ${stay.from} au ${stay.to}, ${stay.g} pers. Nom : ${guest.n}. Tél : ${guest.t}. Paiement : ${mode}.${guest.nv ? " Navette aéroport demandée." : ""}`;
  body.innerHTML = `<div class="dlg"><h2 id="bt">Réservation enregistrée</h2><p class="recap" style="margin-top:16px">Numéro <strong id="ref"></strong>. Vos coordonnées : <span id="mail"></span>.</p>
    <p class="note">Envoyez ce message à la réception pour accélérer la confirmation.</p>
    <div class="row"><a class="btn" target="_blank" rel="noopener" href="https://wa.me/${WA}?text=${encodeURIComponent(text)}">Confirmer sur WhatsApp</a>${close}</div></div>`;
  $("#ref").textContent = ref; $("#mail").textContent = guest.e; // textContent : pas d'injection HTML
}
dlg.addEventListener("click", (e) => {
  const a = e.target.dataset.act;
  if (a === "close" || e.target === dlg) dlg.close();
  if (a === "back") stepInfo();
});
$("#wa").href = `https://wa.me/${WA}?text=${encodeURIComponent("Bonjour, je souhaite des informations sur Wifama Hôtel Holiday.")}`;
})();
