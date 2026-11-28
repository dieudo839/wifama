(() => {
  const catalog = document.querySelector("#room-catalog");
  if (!catalog || !window.WF) return;
  catalog.innerHTML = WF.rooms().map((room) => `
    <article class="room">
      <img src="${WF.esc(room.img)}" alt="${WF.esc(room.name)}" loading="lazy">
      <div class="b">
        <h3>${WF.esc(room.name)}</h3>
        <p>${WF.esc(room.desc)}</p>
        <p class="note">Jusqu'à ${Number(room.cap)} personnes</p>
        <p class="price">À partir de ${Number(room.price).toLocaleString("fr-FR")} FCFA la nuit</p>
        <a class="btn" href="index.html#reserver">Vérifier les disponibilités</a>
      </div>
    </article>`).join("");
})();
