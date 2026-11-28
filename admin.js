(() => {
// DÉMO : identifiants en clair et données dans le navigateur. La vraie version utilise un serveur et une base de données.
const $ = (s) => document.querySelector(s), fm = (n) => (+n).toLocaleString("fr-FR") + " FCFA";
const ST = ["En attente", "Confirmée", "Terminée", "Annulée"];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
let tab = "dash";
const show = () => { const on = sessionStorage.getItem("wf_admin") === "1"; $("#login").hidden = on; $("#app").hidden = !on; if (on) render(); };
$("#lf").addEventListener("submit", (e) => { e.preventDefault(); if ($("#u").value === "admin" && $("#p").value === "wifama2026") { sessionStorage.setItem("wf_admin", "1"); show(); } else $("#le").textContent = "Identifiant ou mot de passe incorrect."; });
$("#out").onclick = () => { sessionStorage.removeItem("wf_admin"); show(); };
document.querySelectorAll("[data-tab]").forEach((b) => b.onclick = () => { tab = b.dataset.tab; render(); });
function render() {
  document.querySelectorAll("[data-tab]").forEach((b) => b.setAttribute("aria-current", b.dataset.tab === tab));
  const bk = WF.get("wf_bookings", []), ms = WF.get("wf_msgs", []), v = $("#view");
  if (tab === "dash") {
    const ok = bk.filter((b) => b.status === "Confirmée");
    v.innerHTML = `<h1>Tableau de bord</h1><div class="kpis">${[["Réservations", bk.length], ["À confirmer", bk.filter((b) => b.status === "En attente").length], ["Chiffre confirmé", fm(ok.reduce((s, b) => s + b.total, 0))], ["Messages reçus", ms.length]].map((k) => `<div class="kpi"><p>${k[0]}</p><strong>${k[1]}</strong></div>`).join("")}</div>
    <div class="row"><button class="btn" id="seed" type="button">Ajouter des réservations de démonstration</button><button class="btn ghost" id="reset" type="button">Effacer les données</button></div>
    <p class="note">Faites une réservation sur le site : elle apparaît ici tout de suite.</p>`;
    $("#seed").onclick = () => { const d = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10); WF.set("wf_bookings", [
      { ref: "WF-1001", room: "Chambre Confort", from: d(3), to: d(5), n: 2, total: 60000, deposit: 18000, name: "Client démo A", phone: "[tél]", email: "a@exemple.com", mode: "Orange Money", status: "Confirmée" },
      { ref: "WF-1002", room: "Suite avec salon", from: d(6), to: d(9), n: 3, total: 135000, deposit: 40500, name: "Client démo B", phone: "[tél]", email: "b@exemple.com", mode: "Moov Money", status: "En attente" }, ...bk]); render(); };
    $("#reset").onclick = () => { if (confirm("Effacer toutes les données de démonstration ?")) { ["wf_bookings", "wf_msgs", "wf_rooms"].forEach((k) => localStorage.removeItem(k)); render(); } };
  } else if (tab === "res") {
    v.innerHTML = `<h1>Réservations</h1><div class="row"><button class="btn ghost" id="csv" type="button">Exporter en CSV</button></div><div class="tw"><table><caption class="sr" style="position:absolute;left:-999px">Réservations</caption><thead><tr><th scope="col">N°</th><th scope="col">Client</th><th scope="col">Chambre</th><th scope="col">Séjour</th><th scope="col">Total</th><th scope="col">Statut</th></tr></thead><tbody>${bk.map((b, i) => `<tr><td>${esc(b.ref)}</td><td>${esc(b.name)}<br><small>${esc(b.phone)}</small></td><td>${esc(b.room)}</td><td>${esc(b.from)} au ${esc(b.to)}</td><td>${fm(b.total)}</td><td><select data-i="${i}" aria-label="Statut ${esc(b.ref)}">${ST.map((s) => `<option ${s === b.status ? "selected" : ""}>${s}</option>`).join("")}</select></td></tr>`).join("") || `<tr><td colspan="6">Aucune réservation pour le moment.</td></tr>`}</tbody></table></div>`;
    v.querySelectorAll("select").forEach((s) => s.onchange = () => { bk[s.dataset.i].status = s.value; WF.set("wf_bookings", bk); });
    $("#csv").onclick = () => { const l = [["Ref", "Client", "Tel", "Chambre", "Du", "Au", "Total", "Statut"], ...bk.map((b) => [b.ref, b.name, b.phone, b.room, b.from, b.to, b.total, b.status])].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(";")).join("\n"); const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\ufeff" + l], { type: "text/csv" })); a.download = "reservations.csv"; a.click(); };
  } else if (tab === "rooms") {
    const rs = WF.rooms();
    v.innerHTML = `<h1>Chambres et tarifs</h1><p class="note">Changez un prix : il est mis à jour sur le site.</p><div class="form">${rs.map((r, i) => `<div><label for="r${i}">${esc(r.name)} (FCFA par nuit)</label><input id="r${i}" type="number" min="0" step="500" value="${r.price}"></div>`).join("")}<button class="btn" id="sv" type="button">Enregistrer les tarifs</button><p class="ok" role="status" id="okr"></p></div>`;
    $("#sv").onclick = () => { rs.forEach((r, i) => r.price = Math.max(0, +$("#r" + i).value || 0)); WF.set("wf_rooms", rs); $("#okr").textContent = "Tarifs enregistrés."; };
  } else {
    v.innerHTML = `<h1>Messages et devis</h1><div class="tw"><table><thead><tr><th scope="col">Type</th><th scope="col">De</th><th scope="col">Message</th></tr></thead><tbody>${ms.map((m) => `<tr><td>${esc(m.type)}</td><td>${esc(m.nom)}<br><small>${esc(m.tel)}</small></td><td style="white-space:normal">${esc([m.evenement, m.date, m.invites && m.invites + " invités", m.message].filter(Boolean).join(" · "))}</td></tr>`).join("") || `<tr><td colspan="3">Aucun message pour le moment.</td></tr>`}</tbody></table></div>`;
  }
}
show();
})();
