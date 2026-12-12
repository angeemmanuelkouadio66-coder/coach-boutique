
/* ===== RÉGLAGES ===== */
const BRAND = "Coach Boutique";
const ADRESSE = "Yopougon, Rue Princesse Sinecool, Abidjan";
const WHATSAPP = "2250554704771"; // numéro avec indicatif, sans + ni espaces
const SUPABASE_URL = "https://mgenihlkowqejdjhougk.supabase.co";
const SUPABASE_KEY = "sb_publishable_MmKacjnZONNJ6Nub0Fjmnw_MYH_qzG3";

const SLIDES_SECOURS = [
  {kick:"Nouvelle collection", titre:"Élégance au quotidien", texte:"Des sacs et accessoires choisis avec soin.", btn:"Découvrir", lien:"#collection", photo:"https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=1600"},
  {kick:"Livraison", titre:"Commande simple", texte:"Livraison à Abidjan, commande sur WhatsApp.", btn:"Comment commander", lien:"#contact", photo:"https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=1600"}
];
/* ==================== */

/* ---- Styles ajoutés ---- */
(function(){
  const st = document.createElement("style");
  st.textContent =
    "#loader{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:#F7F4EF;z-index:60;transition:opacity .4s}" +
    "[data-theme='dark'] #loader{background:#0E0E0E}" +
    "#loader.off{opacity:0;pointer-events:none}" +
    "#loader:after{content:'';width:44px;height:44px;border:3px solid rgba(17,17,17,.15);border-top-color:#111;border-radius:50%;animation:spin .8s linear infinite}" +
    "[data-theme='dark'] #loader:after{border-color:rgba(255,255,255,.15);border-top-color:#F7F4EF}" +
    "@keyframes spin{to{transform:rotate(360deg)}}" +
    "#sbar{padding:12px 16px 4px;max-width:1100px;margin:0 auto}" +
    "#sbar .search{margin-bottom:0}" +
    /* Supprime la sélection bleue au toucher */
    "button,a,.chip,.add,.iconbtn,.cartbtn,.card,.hero{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}" +
    "::selection{background:transparent}" +
    /* Confettis de fête */
    ".confetti{position:fixed;top:-20px;z-index:80;pointer-events:none;animation:tombe linear forwards}" +
    "@keyframes tombe{to{transform:translateY(110vh) rotate(720deg);opacity:0}}";
  document.head.appendChild(st);
})();

const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);
const money = n => Number(n).toLocaleString("fr-FR") + " FCFA";
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const wa = txt => "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(txt);

/* ---- Vibration ---- */
function vibrer(motif){
  if (navigator.vibrate) navigator.vibrate(motif);
}

/* ---- Fête : confettis et message ---- */
function fete(){
  const couleurs = ["#B8893B","#F4D27A","#111111","#D4A855","#FFFFFF"];
  for (let i = 0; i < 70; i++){
    const c = document.createElement("div");
    c.className = "confetti";
    c.style.left = Math.random() * 100 + "vw";
    c.style.width = (6 + Math.random() * 8) + "px";
    c.style.height = (10 + Math.random() * 10) + "px";
    c.style.background = couleurs[i % couleurs.length];
    c.style.borderRadius = Math.random() > .5 ? "50%" : "2px";
    c.style.animationDuration = (1.8 + Math.random() * 1.8) + "s";
    c.style.animationDelay = (Math.random() * .5) + "s";
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 4200);
  }
  toast("Commande lancée 🎉");
}

let PRODUITS = [], SLIDES = SLIDES_SECOURS, cat = "tous", cart = {}, slide = 0, timer, x0 = null;
try { cart = JSON.parse(localStorage.getItem("cart_coach") || "{}"); } catch(e) {}
const save = () => { try { localStorage.setItem("cart_coach", JSON.stringify(cart)); } catch(e) {} };
const lignes = () => Object.keys(cart).map(id => ({p: PRODUITS.find(x => x.id === id), q: cart[id]})).filter(l => l.p);
const total = () => lignes().reduce((s, l) => s + l.p.prix * l.q, 0);

/* ---- Thème ---- */
function appliquerTheme(t){
  if (t === "dark") document.documentElement.setAttribute("data-theme", "dark");
  else document.documentElement.removeAttribute("data-theme");
  $("#themeLabel").textContent = t === "dark" ? "Mode sombre : activé" : "Mode clair : activé";
  try { localStorage.setItem("theme_coach", t); } catch(e) {}
}

/* ---- Bannière ---- */
function slidesDesProduits(){
  return PRODUITS
    .filter(p => p.photo)
    .sort((a, b) => (b.populaire ? 1 : 0) - (a.populaire ? 1 : 0))
    .slice(0, 5)
    .map(p => ({
      kick: p.populaire ? "Meilleure vente" : "Nouveauté",
      titre: p.nom,
      texte: money(p.prix) + (p.couleurs ? " · " + p.couleurs : ""),
      btn: "Voir l'article",
      lien: "#collection",
      photo: p.photo
    }));
}
function construireBanniere(){
  $("#slides").innerHTML = SLIDES.map(s => `<div class="slide"><img src="${esc(s.photo)}" alt=""><div class="txt"><div class="kick">${esc(s.kick)}</div><h2>${esc(s.titre)}</h2><p>${esc(s.texte)}</p><a class="btn" href="${esc(s.lien)}">${esc(s.btn)}</a></div></div>`).join("");
  $("#dots").innerHTML = SLIDES.map((_, i) => `<button aria-label="Image ${i+1}"></button>`).join("");
  aller(0); demarrer();
}
function aller(i){
  slide = (i + SLIDES.length) % SLIDES.length;
  $("#slides").style.transform = "translateX(-" + (slide * 100) + "%)";
  $$("#dots button").forEach((b, j) => b.classList.toggle("on", j === slide));
}
function demarrer(){ clearInterval(timer); timer = setInterval(() => aller(slide + 1), 5000); }

/* ---- Produits depuis la base ---- */
async function chargerProduits(){
  $("#grid").innerHTML = "";
  try {
    const r = await fetch(SUPABASE_URL + "/rest/v1/produits?select=*&order=created_at.desc", {
      headers: {apikey: SUPABASE_KEY, Authorization: "Bearer " + SUPABASE_KEY}
    });
    if (!r.ok) throw new Error("base");
    PRODUITS = (await r.json()).map(o => ({
      id: o.id, nom: o.nom, prix: o.prix, cat: o.categorie, photo: o.photo || "",
      couleurs: o.couleurs || "", description: o.description || "",
      populaire: !!o.populaire, epuise: !!o.epuise
    }));
  } catch(e) {
    PRODUITS = [];
    toast("Connexion impossible, réessayez.");
  }
  const s = slidesDesProduits();
  SLIDES = s.length ? s : SLIDES_SECOURS;
  construireBanniere();
  rendreGrille(); maj();
  $("#loader").classList.add("off");
}

function carte(p){
  return `<article class="card"><div class="pic"><img src="${esc(p.photo)}" alt="${esc(p.nom)}" loading="lazy"></div>`
   + `<h3>${esc(p.nom)}</h3><div class="price">${money(p.prix)}</div>`
   + (p.couleurs ? `<div class="meta">Couleurs : ${esc(p.couleurs)}</div>` : "")
   + (p.epuise
      ? `<button class="add" disabled>Épuisé</button>`
      : `<button class="add" data-id="${esc(p.id)}">Ajouter au panier</button>`)
   + `</article>`;
}
function rendreGrille(){
  const q = $("#search").value.trim().toLowerCase();
  const L = PRODUITS.filter(p => (cat === "tous" || p.cat === cat) && p.nom.toLowerCase().includes(q));
  $("#grid").innerHTML = L.length ? L.map(carte).join("") : '<p class="empty">Aucun article pour le moment.</p>';
  const best = PRODUITS.filter(p => p.populaire);
  $("#bestBox").hidden = !(cat === "tous" && !q && best.length);
  $("#best").innerHTML = best.map(carte).join("");
}
function setCat(c){
  cat = c;
  $$(".chip").forEach(x => x.classList.toggle("on", x.dataset.cat === c));
  rendreGrille();
}

/* ---- Panier ---- */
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
  $("#count").textContent = lignes().reduce((s, l) => s + l.q, 0);
  rendrePanier();
}
function toast(t){
  const e = $("#toast"); e.textContent = t; e.classList.add("show");
  clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove("show"), 1800);
}

/* ---- Événements ---- */
document.addEventListener("click", e => {
  const t = e.target;
  const add = t.closest(".add[data-id]");
  if (add) {
    vibrer(30);
    cart[add.dataset.id] = (cart[add.dataset.id] || 0) + 1; save(); maj(); toast("Ajouté au panier ✓");
    const b = $("#cartBtn"); b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump");
    return;
  }
  const d = t.closest("[data-d]");
  if (d) { vibrer(20); const id = d.dataset.id; cart[id] = (cart[id] || 0) + Number(d.dataset.d); if (cart[id] <= 0) delete cart[id]; save(); maj(); return; }
  const chip = t.closest(".chip");
  if (chip) { vibrer(15); setCat(chip.dataset.cat); return; }
  const dot = t.closest("#dots button");
  if (dot) { vibrer(10); aller([...$$("#dots button")].indexOf(dot)); demarrer(); return; }
  if (t.closest(".arrow.l")) { vibrer(10); aller(slide - 1); demarrer(); return; }
  if (t.closest(".arrow.r")) { vibrer(10); aller(slide + 1); demarrer(); return; }
  const lien = t.closest("#menu a");
  if (lien) {
    vibrer(15);
    document.body.classList.remove("menu-open");
    if (lien.dataset.cat) setCat(lien.dataset.cat);
    return;
  }
  if (t.closest("#menuBtn")) { vibrer(15); document.body.classList.add("menu-open"); return; }
  if (t.closest("#cartBtn")) { vibrer(15); document.body.classList.add("cart-open"); rendrePanier(); return; }
  if (t.closest("#closeCart") || t.closest("#closeMenu") || t.id === "veil") {
    document.body.classList.remove("cart-open", "menu-open"); return;
  }
  if (t.closest("#themeBtn")) { vibrer(15); appliquerTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark"); return; }
  if (t.id === "orderBtn" && lignes().length) {
    /* Vibration de 2 secondes et fête */
    vibrer(2000);
    fete();
    let m = "Bonjour " + BRAND + ", je souhaite commander :\n\n";
    lignes().forEach((l, i) => { m += (i+1) + ") " + l.p.nom + " × " + l.q + " — " + money(l.p.prix * l.q) + "\n"; });
    m += "\nTotal : " + money(total()) + "\n\nMerci de me confirmer la livraison (commune et adresse).";
    setTimeout(() => window.open(wa(m), "_blank"), 900);
  }
});
document.addEventListener("keydown", e => { if (e.key === "Escape") document.body.classList.remove("cart-open", "menu-open"); });
$("#search").addEventListener("input", rendreGrille);

const hero = $(".hero");
hero.addEventListener("touchstart", e => { x0 = e.touches[0].clientX; clearInterval(timer); }, {passive:true});
hero.addEventListener("touchend", e => {
  if (x0 === null) return;
  const d = e.changedTouches[0].clientX - x0;
  if (Math.abs(d) > 40) aller(slide + (d < 0 ? 1 : -1));
  x0 = null; demarrer();
});

/* ---- Démarrage ---- */
(function(){
  const ld = document.createElement("div");
  ld.id = "loader";
  document.body.appendChild(ld);
  const sbar = document.createElement("div");
  sbar.id = "sbar";
  sbar.appendChild($("#search"));
  $(".top").insertAdjacentElement("afterend", sbar);
})();

document.title = BRAND + " — Sacs et accessoires";
$(".logo").textContent = "COACH";
$$(".adresse-texte").forEach(el => el.textContent = ADRESSE);
$("#help").href = wa("Bonjour " + BRAND + ", j'ai une question.");
$("#contactWa").href = wa("Bonjour " + BRAND + ", j'ai une question.");
let theme = "light";
try { theme = localStorage.getItem("theme_coach") || "light"; } catch(e) {}
appliquerTheme(theme);
construireBanniere();
chargerProduits();
