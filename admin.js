(() => {
// DÉMO : identifiants en clair et données dans le navigateur. La vraie version utilise un serveur et une base de données.
const $ = (s) => document.querySelector(s), fm = (n) => (+n).toLocaleString("fr-FR") + " FCFA";
const ST = ["En attente", "Confirmée", "Terminée", "Annulée"];
const ROOM_PHOTOS = [["img/chambre1.jpg", "Chambre Standard"], ["img/chambre2.jpg", "Chambre Confort"], ["img/salon.jpg", "Suite avec salon"], ["img/bain.jpg", "Salle de bain"]];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
let tab = "dash";
const pageHeading = (label, title, copy) => `<header class="admin-heading"><div><span class="admin-kicker">${label}</span><h1>${title}</h1><p>${copy}</p></div><span class="admin-mode"><span></span>Mode démonstration</span></header>`;
const show = () => { const on = sessionStorage.getItem("wf_admin") === "1"; $("#login").hidden = on; $("#app").hidden = !on; if (on) render(); };
$("#lf").addEventListener("submit", (e) => { e.preventDefault(); const username = $("#u").value.trim(); const password = $("#p").value.trim(); if (username === "admin" && password === "password") { sessionStorage.setItem("wf_admin", "1"); show(); } else $("#le").textContent = "Identifiant ou mot de passe incorrect."; });
$("#out").onclick = () => { sessionStorage.removeItem("wf_admin"); show(); };
document.querySelectorAll("[data-tab]").forEach((b) => b.onclick = () => { tab = b.dataset.tab; render(); });
function render() {
  document.querySelectorAll("[data-tab]").forEach((b) => b.setAttribute("aria-current", b.dataset.tab === tab));
  const bk = WF.get("wf_bookings", []), ms = WF.get("wf_msgs", []), v = $("#view");
  if (tab === "dash") {
    const ok = bk.filter((b) => b.status === "Confirmée");
    v.innerHTML = `${pageHeading("Vue d’ensemble", "Tableau de bord", "Suivez les réservations, les demandes clients et les tarifs de l’établissement.")}<div class="kpis">${[["Réservations", bk.length], ["À confirmer", bk.filter((b) => b.status === "En attente").length], ["Chiffre confirmé", fm(ok.reduce((s, b) => s + b.total, 0))], ["Messages reçus", ms.length]].map((k) => `<div class="kpi"><p>${k[0]}</p><strong>${k[1]}</strong><span class="kpi-accent" aria-hidden="true"></span></div>`).join("")}</div>
    <section class="admin-panel dashboard-panel"><div><span class="panel-eyebrow">À savoir</span><h2>Votre activité, réunie au même endroit</h2><p>Les réservations et les messages envoyés depuis le site apparaissent dans cet espace de démonstration.</p></div><div class="row"><button class="btn" id="seed" type="button">Charger des réservations exemple</button><button class="btn ghost" id="reset" type="button">Réinitialiser les données</button></div></section>`;
    $("#seed").onclick = () => { const d = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10); WF.set("wf_bookings", [
      { ref: "WF-1001", room: "Chambre Confort", from: d(3), to: d(5), n: 2, total: 60000, deposit: 18000, name: "Client démo A", phone: "[tél]", email: "a@exemple.com", mode: "Orange Money", status: "Confirmée" },
      { ref: "WF-1002", room: "Suite avec salon", from: d(6), to: d(9), n: 3, total: 135000, deposit: 40500, name: "Client démo B", phone: "[tél]", email: "b@exemple.com", mode: "Moov Money", status: "En attente" }, ...bk]); render(); };
    $("#reset").onclick = () => { if (confirm("Effacer toutes les données de démonstration ?")) { ["wf_bookings", "wf_msgs", "wf_rooms"].forEach((k) => localStorage.removeItem(k)); render(); } };
  } else if (tab === "res") {
    v.innerHTML = `${pageHeading("Séjours", "Réservations", "Consultez les demandes de séjour et mettez à jour leur statut.")}<div class="admin-toolbar"><span class="result-count">${bk.length} réservation${bk.length === 1 ? "" : "s"}</span><button class="btn ghost" id="csv" type="button">Exporter en CSV <span aria-hidden="true">↓</span></button></div><div class="tw"><table><caption class="sr" style="position:absolute;left:-999px">Réservations</caption><thead><tr><th scope="col">N°</th><th scope="col">Client</th><th scope="col">Chambre</th><th scope="col">Séjour</th><th scope="col">Total</th><th scope="col">Statut</th></tr></thead><tbody>${bk.map((b, i) => `<tr><td><strong>${esc(b.ref)}</strong></td><td>${esc(b.name)}<br><small>${esc(b.phone)}</small></td><td>${esc(b.room)}</td><td>${esc(b.from)} au ${esc(b.to)}</td><td><strong>${fm(b.total)}</strong></td><td><select data-i="${i}" aria-label="Statut ${esc(b.ref)}">${ST.map((s) => `<option ${s === b.status ? "selected" : ""}>${s}</option>`).join("")}</select></td></tr>`).join("") || `<tr><td colspan="6" class="empty-row">Aucune réservation pour le moment.</td></tr>`}</tbody></table></div>`;
    v.querySelectorAll("select").forEach((s) => s.onchange = () => { bk[s.dataset.i].status = s.value; WF.set("wf_bookings", bk); });
    $("#csv").onclick = () => { const l = [["Ref", "Client", "Tel", "Chambre", "Du", "Au", "Total", "Statut"], ...bk.map((b) => [b.ref, b.name, b.phone, b.room, b.from, b.to, b.total, b.status])].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(";")).join("\n"); const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\ufeff" + l], { type: "text/csv" })); a.download = "reservations.csv"; a.click(); };
  } else if (tab === "rooms") {
    const rs = WF.rooms();
    v.innerHTML = `${pageHeading("Configuration", "Chambres et tarifs", "Gérez les chambres du catalogue et leurs tarifs.")}<div class="room-count">${rs.length} type${rs.length === 1 ? "" : "s"} de chambre au catalogue</div><div class="admin-panel rates-panel"><div class="rates-intro"><span class="panel-eyebrow">Tarifs par nuit</span><p>Les prix enregistrés sont visibles sur les pages Chambres et Accueil de ce navigateur.</p></div><div class="form rates-form">${rs.map((r, i) => `<div class="rate-field"><label for="r${i}">${esc(r.name)}<small>FCFA par nuit</small></label><input id="r${i}" type="number" min="0" step="500" value="${r.price}"></div>`).join("")}<button class="btn" id="sv" type="button">Enregistrer les tarifs <span aria-hidden="true">→</span></button><p class="ok" role="status" id="okr"></p></div></div>
    <section class="admin-panel add-room-panel"><div class="rates-intro"><span class="panel-eyebrow">Développer le catalogue</span><h2>Ajouter une chambre</h2><p>La nouvelle chambre sera ajoutée au catalogue et proposée dans la recherche sur l’accueil.</p></div><form class="form add-room-form" id="add-room-form"><div class="form-field"><label for="new-room-name">Nom de la chambre</label><input id="new-room-name" name="name" placeholder="Ex. Chambre familiale" required></div><div class="form-field"><label for="new-room-cap">Capacité maximale</label><input id="new-room-cap" name="cap" type="number" min="1" step="1" value="2" required></div><div class="form-field"><label for="new-room-price">Prix par nuit (FCFA)</label><input id="new-room-price" name="price" type="number" min="0" step="500" placeholder="Ex. 35000" required></div><div class="form-field"><label for="new-room-img">Photo</label><select id="new-room-img" name="img">${ROOM_PHOTOS.map(([src, label]) => `<option value="${src}">${label}</option>`).join("")}</select></div><div class="form-field add-room-description"><label for="new-room-desc">Description</label><textarea id="new-room-desc" name="desc" rows="3" placeholder="Décrivez les principaux équipements de la chambre." required></textarea></div><div class="add-room-actions"><button class="btn" type="submit">Ajouter au catalogue <span aria-hidden="true">+</span></button><p class="ok" id="room-status" role="status" aria-live="polite"></p></div></form></section>`;
    $("#sv").onclick = () => { rs.forEach((r, i) => r.price = Math.max(0, +$("#r" + i).value || 0)); WF.set("wf_rooms", rs); $("#okr").textContent = "Tarifs enregistrés."; };
    $("#add-room-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const form = e.currentTarget;
      if (!form.reportValidity()) return;
      const rooms = WF.rooms().map((room) => ({ ...room }));
      const nextId = rooms.reduce((max, room) => Math.max(max, Number(room.id) || 0), 0) + 1;
      const newRoom = { id: nextId, name: $("#new-room-name").value.trim(), cap: Number($("#new-room-cap").value), price: Number($("#new-room-price").value), desc: $("#new-room-desc").value.trim(), img: $("#new-room-img").value };
      if (!WF.set("wf_rooms", [...rooms, newRoom])) { $("#room-status").textContent = "Enregistrement impossible. L’espace de stockage du navigateur est peut-être plein."; return; }
      render();
      $("#room-status").textContent = `${newRoom.name} a été ajoutée au catalogue.`;
    });
  } else {
    v.innerHTML = `${pageHeading("Relation client", "Messages et devis", "Retrouvez les messages et demandes envoyés depuis le site.")}<div class="admin-toolbar"><span class="result-count">${ms.length} demande${ms.length === 1 ? "" : "s"}</span></div><div class="tw"><table><thead><tr><th scope="col">Type</th><th scope="col">De</th><th scope="col">Demande</th></tr></thead><tbody>${ms.map((m) => `<tr><td><span class="message-type">${esc(m.type)}</span></td><td><strong>${esc(m.nom)}</strong><br><small>${esc(m.tel)}</small></td><td class="message-cell">${esc([m.evenement, m.date, m.invites && m.invites + " invités", m.message].filter(Boolean).join(" · "))}</td></tr>`).join("") || `<tr><td colspan="3" class="empty-row">Aucun message pour le moment.</td></tr>`}</tbody></table></div>`;
  }
}
show();
})();
