/* ===== RÉGLAGES : à modifier ici ===== */
const BRAND = "Coach";
const WHATSAPP = "225XXXXXXXXXX"; // numéro avec indicatif, sans + ni espaces
const PRODUITS = [
  {id:"sac-1", nom:"Sac cabas cuir", prix:85000, cat:"sacs", photo:"https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600", couleurs:"Noir, Brun"},
  {id:"sac-2", nom:"Petit sac bandoulière", prix:55000, cat:"sacs", photo:"https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=600", couleurs:"Beige, Noir"},
  {id:"acc-1", nom:"Ceinture cuir", prix:25000, cat:"accessoires", photo:"https://images.unsplash.com/photo-1624222247344-550fb60583dc?w=600", couleurs:"Noir, Marron"},
  {id:"acc-2", nom:"Porte-cartes", prix:15000, cat:"accessoires", photo:"https://images.unsplash.com/photo-1627123424574-724758594e93?w=600", couleurs:"Noir, Brun"}
];
/* ==================================== */

const $ = s => document.querySelector(s);
const money = n => n.toLocaleString("fr-FR") + " FCFA";
const esc = s => String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let cat = "tous", cart = {};
try { cart = JSON.parse(localStorage.getItem("cart_" + BRAND) || "{}"); } catch(e) {}
const save = () => { try { localStorage.setItem("cart_" + BRAND, JSON.stringify(cart)); } catch(e) {} };
const lignes = () => Object.keys(cart).map(id => ({p: PRODUITS.find(x => x.id === id), q: cart[id]})).filter(l => l.p);
const total = () => lignes().reduce((s, l) => s + l.p.prix * l.q, 0);
const wa = txt => "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(txt);

function carte(p){
  return `<article class="card"><div class="pic"><img src="${esc(p.photo)}" alt="${esc(p.nom)}" loading="lazy"></div>`
   + `<h3>${esc(p.nom)}</h3><div class="price">${money(p.prix)}</div>`
   + `<div class="meta">Couleurs : ${esc(p.couleurs)}</div>`
   + `<button class="add" data-id="${esc(p.id)}">Ajouter au panier</button></article>`;
}
function rendreGrille(){
  const L = PRODUITS.filter(p => cat === "tous" || p.cat === cat);
  $("#grid").innerHTML = L.map(carte).join("");
}
function rendrePanier(){
  const L = lignes();
  $("#cartList").innerHTML = L.length
    ? L.map(l => `<div class="line"><div><b>${esc(l.p.nom)}</b><br>${money(l.p.prix)}</div>`
      + `<div class="qty"><button data-d="-1" data-id="${esc(l.p.id)}">−</button><span>${l.q}</span><button data-d="1" data-id="${esc(l.p.id)}">+</button></div></div>`).join("")
    : '<p class="empty">Votre panier est vide.</p>';
  $("#total").textContent = "Total : " + money(total());
  $("#orderBtn").disabled = !L.length;
}
function maj(){
  const n = lignes().reduce((s, l) => s + l.q, 0);
  $("#count").textContent = n;
  rendrePanier();
}
function toast(t){
  const e = $("#toast"); e.textContent = t; e.classList.add("show");
  clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove("show"), 1500);
}

document.addEventListener("click", e => {
  const t = e.target;
  const add = t.closest(".add[data-id]");
  if (add) { cart[add.dataset.id] = (cart[add.dataset.id] || 0) + 1; save(); maj(); toast("Ajouté au panier ✓"); return; }
  const d = t.closest("[data-d]");
  if (d) { const id = d.dataset.id; cart[id] = (cart[id] || 0) + Number(d.dataset.d); if (cart[id] <= 0) delete cart[id]; save(); maj(); return; }
  const c = t.closest(".cat");
  if (c) { cat = c.dataset.cat; document.querySelectorAll(".cat").forEach(x => x.classList.toggle("on", x === c)); rendreGrille(); return; }
  const m = t.closest("#menu a");
  if (m) { if (m.dataset.cat) { cat = m.dataset.cat; document.querySelectorAll(".cat").forEach(x => x.classList.toggle("on", x.dataset.cat === cat)); rendreGrille(); } document.body.classList.remove("menu"); return; }
  if (t.closest("#menuBtn")) { document.body.classList.add("menu"); return; }
  if (t.closest("#cartBtn")) { document.body.classList.add("cart"); rendrePanier(); return; }
  if (t.closest("#closeCart") || t.id === "over") { document.body.classList.remove("cart", "menu"); return; }
  if (t.id === "orderBtn" && lignes().length) {
    let m2 = "Bonjour " + BRAND + ", je souhaite commander :\n\n";
    lignes().forEach((l, i) => { m2 += (i+1) + ") " + l.p.nom + " × " + l.q + " — " + money(l.p.prix * l.q) + "\n"; });
    m2 += "\nTotal : " + money(total()) + "\n\nMerci de me confirmer la livraison (commune et adresse).";
    window.open(wa(m2), "_blank");
  }
});
document.addEventListener("keydown", e => { if (e.key === "Escape") document.body.classList.remove("cart", "menu"); });

/* Démarrage */
document.title = BRAND + " — Sacs et accessoires";
document.querySelector(".logo").textContent = BRAND;
$("#wa").href = wa("Bonjour " + BRAND + ", j'ai une question.");
rendreGrille(); maj();
