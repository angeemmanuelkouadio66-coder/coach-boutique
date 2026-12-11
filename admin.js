const SUPABASE_URL="https://mgenihlkowqejdjhougk.supabase.co";
const SUPABASE_KEY="sb_publishable_MmKacjnZONNJ6Nub0Fjmnw_MYH_qzG3";
const PAGE_ADMIN="https://angeemmanuelkouadio66-coder.github.io/coach-boutique/admin.html";
const sb=supabase.createClient(SUPABASE_URL,SUPABASE_KEY);
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const msg=(el,t,ok)=>{el.textContent=t;el.className="msg "+(ok?"ok":"err")};
const fmt=n=>Number(n).toLocaleString("fr-FR")+" FCFA";
let LISTE=[],editId=null,photoActuelle="";

/* ---- Connexion par lien envoyé par email ---- */
async function demarrer(){
  const {data}=await sb.auth.getSession();
  if(!data.session){$("#login").hidden=false;$("#app").hidden=true;$("#out").hidden=true;return}
  const {data:ok}=await sb.rpc("is_admin");
  if(!ok){await sb.auth.signOut();msg($("#ml"),"Ce compte n’est pas administrateur.");$("#login").hidden=false;return}
  $("#login").hidden=true;$("#app").hidden=false;$("#out").hidden=false;
  chargerListe();
}
$("#fl").addEventListener("submit",async e=>{
  e.preventDefault();
  const em=$("#em").value.trim();
  msg($("#ml"),"Envoi du lien…",true);
  const {error}=await sb.auth.signInWithOtp({email:em,options:{emailRedirectTo:PAGE_ADMIN}});
  if(error){msg($("#ml"),"Erreur : "+error.message);return}
  msg($("#ml"),"Un lien de connexion vient d’être envoyé à "+em+". Ouvrez-le sur ce téléphone (vérifiez les spams).",true);
});
$("#out").addEventListener("click",async()=>{await sb.auth.signOut();demarrer()});

/* ---- Photos ---- */
function compress(file){return new Promise((ok,ko)=>{
  const img=new Image(),u=URL.createObjectURL(file);
  img.onload=()=>{const r=Math.min(1,1000/Math.max(img.width,img.height)),c=document.createElement("canvas");
    c.width=Math.round(img.width*r);c.height=Math.round(img.height*r);
    c.getContext("2d").drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(u);
    c.toBlob(b=>b?ok(b):ko(new Error("Compression impossible")),"image/jpeg",.8)};
  img.onerror=()=>ko(new Error("Image illisible"));img.src=u})}
const chemin=u=>{const i=String(u).indexOf("/photos/");return i<0?null:decodeURIComponent(u.slice(i+8))};
const retirer=u=>{const c=chemin(u);return c?sb.storage.from("photos").remove([c]):null};
$("#photo").addEventListener("change",()=>{
  const f=$("#photo").files[0];
  if(f){$("#prev").src=URL.createObjectURL(f);$("#prev").hidden=false}
});

/* ---- Articles ---- */
async function chargerListe(){
  const {data,error}=await sb.from("produits").select("*").order("created_at",{ascending:false});
  if(error){$("#liste").textContent="Erreur : "+error.message;return}
  LISTE=data;$("#nb").textContent=data.length;
  $("#liste").innerHTML=data.length?data.map(p=>`<div class="item"><img src="${esc(p.photo)}" alt=""><div><b>${esc(p.nom)}</b><br>${fmt(p.prix)} · ${esc(p.categorie)}${p.epuise?" · <b>Épuisé</b>":""}${p.populaire?" · ★":""}<div class="acts"><button class="sec" data-e="${p.id}">Modifier</button><button class="sec" data-s="${p.id}">${p.epuise?"Remettre en stock":"Marquer épuisé"}</button><button class="del" data-d="${p.id}">Supprimer</button></div></div></div>`).join(""):"<p>Aucun article pour l’instant.</p>";
}
function remplir(p){
  editId=p?p.id:null;photoActuelle=p?p.photo||"":"";
  $("#nom").value=p?p.nom:"";$("#prix").value=p?p.prix:"";
  $("#cat").value=p?p.categorie:"sacs";$("#couleurs").value=p?p.couleurs||"":"";
  $("#desc").value=p?p.description||"":"";
  $("#pop").checked=!!(p&&p.populaire);$("#epuise").checked=!!(p&&p.epuise);
  $("#photo").value="";$("#prev").src=photoActuelle;$("#prev").hidden=!photoActuelle;
  $("#titreForm").textContent=p?"Modifier l’article":"Ajouter un article";
  $("#bsave").textContent=p?"Enregistrer les modifications":"Publier";$("#cancel").hidden=!p;
}
$("#cancel").addEventListener("click",()=>{remplir(null);msg($("#mp"),"",true)});

$("#fp").addEventListener("submit",async e=>{
  e.preventDefault();const b=$("#bsave");b.disabled=true;msg($("#mp"),"Envoi en cours…",true);
  let nouvelle="";
  try{
    let url=photoActuelle;const f=$("#photo").files[0],ancienne=photoActuelle;
    if(f){
      const blob=await compress(f),nom=Date.now()+"-"+Math.random().toString(36).slice(2,8)+".jpg";
      const {error}=await sb.storage.from("photos").upload(nom,blob,{contentType:"image/jpeg"});
      if(error)throw error;
      url=sb.storage.from("photos").getPublicUrl(nom).data.publicUrl;nouvelle=url;
    }
    if(!url)throw new Error("Choisis une photo.");
    const row={nom:$("#nom").value.trim(),prix:parseInt($("#prix").value)||0,categorie:$("#cat").value,
      photo:url,couleurs:$("#couleurs").value.trim(),description:$("#desc").value.trim(),
      populaire:$("#pop").checked,epuise:$("#epuise").checked};
    const q=editId?sb.from("produits").update(row).eq("id",editId):sb.from("produits").insert(row);
    const {error}=await q;if(error)throw error;
    if(f&&editId&&ancienne)await retirer(ancienne);
    remplir(null);msg($("#mp"),"Article enregistré ✓",true);chargerListe();
  }catch(err){
    if(nouvelle)await retirer(nouvelle);
    msg($("#mp"),"Erreur : "+(err.message||err));
  }
  b.disabled=false;
});
$("#liste").addEventListener("click",async e=>{
  const b=e.target.closest("button");if(!b)return;
  if(b.dataset.e){remplir(LISTE.find(p=>p.id===b.dataset.e));scrollTo({top:0,behavior:"smooth"})}
  else if(b.dataset.s){const p=LISTE.find(x=>x.id===b.dataset.s);
    const {error}=await sb.from("produits").update({epuise:!p.epuise}).eq("id",p.id);
    if(error)alert("Erreur : "+error.message);chargerListe()}
  else if(b.dataset.d){const p=LISTE.find(x=>x.id===b.dataset.d);
    if(!confirm("Supprimer « "+p.nom+" » ? Cette action est définitive."))return;
    const {error}=await sb.from("produits").delete().eq("id",p.id);
    if(error){alert("Erreur : "+error.message);return}
    await retirer(p.photo);chargerListe()}
});

demarrer();
