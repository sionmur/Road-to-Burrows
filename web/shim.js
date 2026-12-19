// Road to Burrows: Firebase-laag die dezelfde functies aanbiedt als de Claude-opslag
// (claude.use("db" | "user" | "assets")), zodat index.html ongewijzigd blijft.
(function(){
  const cfg = window.RTB_FIREBASE_CONFIG || {};
  const style = document.createElement("style");
  style.textContent = `
  #rtbLogin{position:fixed;inset:0;z-index:999;display:flex;align-items:center;justify-content:center;padding:24px;
    background:#151515 repeating-linear-gradient(90deg,transparent 0 54px,rgba(255,255,255,.06) 54px 62px);color:#f1efeb;font-family:Barlow,system-ui,sans-serif}
  #rtbLogin .box{max-width:360px;width:100%;text-align:center}
  #rtbLogin h1{font-family:'Stardos Stencil','Barlow Condensed',Impact,sans-serif;font-size:42px;margin:0 0 6px;line-height:1}
  #rtbLogin h1 span{color:#f26b1d}
  #rtbLogin p{color:#c9c5bf;margin:0 0 22px;line-height:1.45}
  #rtbLogin button{width:100%;min-height:52px;border:0;border-radius:12px;background:#f26b1d;color:#fff;font:700 18px/1 'Barlow Condensed',sans-serif;letter-spacing:.4px;cursor:pointer}
  #rtbLogin .err{color:#ff9b6b;margin-top:14px;font-size:14px;line-height:1.4}
  #rtbLogin .gbtn{display:flex;justify-content:center;min-height:44px;margin-bottom:12px}
  #rtbLogin .alt{background:none;border:1px solid rgba(255,255,255,.3);min-height:44px;font-size:15px;margin-top:4px}
  #rtbLogin .hint{font-size:13px;color:#a9a59f;margin-top:16px}
  #rtbLogin::before{content:"";position:absolute;left:0;right:0;top:0;height:8px;background:repeating-linear-gradient(135deg,#f26b1d 0 14px,#151515 14px 28px)}`;
  document.head.appendChild(style);

  function overlay(html){
    let el = document.getElementById("rtbLogin");
    if(!el){ el = document.createElement("div"); el.id = "rtbLogin"; document.body.appendChild(el); }
    el.innerHTML = `<div class="box"><h1>Road to <span>Burrows</span></h1>${html}</div>`;
    return el;
  }

  if(!cfg.apiKey || !window.firebase){
    const msg = !window.firebase ? "Firebase kon niet laden. Controleer je internetverbinding." :
      "Deze installatie is nog niet gekoppeld aan Firebase. Vul web/firebase-config.js in en bouw opnieuw.";
    window.claude = { use: async()=>null };
    document.addEventListener("DOMContentLoaded", ()=>overlay(`<p>${msg}</p>`));
    return;
  }

  firebase.initializeApp(cfg);
  const auth = firebase.auth();
  const fs = firebase.firestore();
  try{ fs.settings({ ignoreUndefinedProperties: true, merge: true }); }catch(e){}

  const signedIn = new Promise(resolve=>{
    auth.onAuthStateChanged(async u=>{
      if(u){ document.getElementById("rtbLogin")?.remove(); await seed(u); resolve(u); return; }
      const show = ()=>{
        const inApp = /FBAN|FBAV|Instagram|Line\/|Snapchat|TikTok|; wv\)/i.test(navigator.userAgent);
        const el = overlay(`<p>Log je workouts, volg de 8-rep max van je crew en stuur elkaar opmerkingen.</p>
          ${cfg.googleClientId ? `<div class="gbtn" id="rtbG"></div><button class="alt" id="rtbGo">Lukt het niet? Andere manier</button>` : `<button id="rtbGo">Inloggen met Google</button>`}
          <div class="err" id="rtbErr"></div>
          ${inApp ? `<div class="hint">Open deze link in Safari of Chrome; inloggen werkt niet in de browser van een app.</div>` : ""}`);
        const err = m => el.querySelector("#rtbErr").textContent = m;
        // 1) Google Identity Services: token komt direct in deze pagina, geen omweg via firebaseapp.com (werkt ook in Safari)
        if(cfg.googleClientId){
          const s = document.createElement("script"); s.src = "https://accounts.google.com/gsi/client"; s.async = true;
          s.onload = ()=>{
            google.accounts.id.initialize({ client_id: cfg.googleClientId, ux_mode: "popup", auto_select: false,
              callback: r => auth.signInWithCredential(firebase.auth.GoogleAuthProvider.credential(r.credential)).catch(e=>err("Inloggen mislukt: " + (e.message || e.code))) });
            google.accounts.id.renderButton(el.querySelector("#rtbG"), { theme:"filled_black", size:"large", shape:"pill", text:"signin_with", locale:"nl", width: 280 });
          };
          s.onerror = ()=>err("Google-knop kon niet laden. Probeer de andere manier.");
          document.head.appendChild(s);
        }
        // 2) Firebase-pop-up als reserve (geen redirect: die breekt in Safari door gescheiden opslag)
        el.querySelector("#rtbGo").onclick = async ()=>{
          try{ await auth.signInWithPopup(new firebase.auth.GoogleAuthProvider()); }
          catch(e){
            if(e.code === "auth/popup-closed-by-user" || e.code === "auth/cancelled-popup-request") return;
            err(e.code === "auth/popup-blocked" ? "Je browser blokkeert het inlogvenster. Sta pop-ups toe of gebruik de Google-knop." : "Inloggen mislukt: " + (e.message || e.code));
          }
        };
      };
      document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", show) : show();
    });
  });

  // Eerste keer: vaste workouts klaarzetten. Met #import-excel in de URL: de trainingen uit het Excel bij jezelf zetten.
  async function seed(u){
    const S = window.RTB_SEED; if(!S) return;
    try{
      const t = await fs.collection("templates").limit(1).get();
      if(t.empty) await Promise.all(Object.entries(S.templates).map(([id,d])=>fs.doc("templates/"+id).set(d)));
      if(location.hash === "#import-excel"){
        await Promise.all(Object.entries(S.sessions).map(([id,d])=>fs.doc(`sessions/${u.uid}/items/${id}`).set(d)));
        history.replaceState(null, "", location.pathname + "#train");
      }
    }catch(e){ console.error("seed", e); }
  }

  const wrapSnap = snap => ({ docs: snap.docs.map(d=>({ id:d.id, data:()=>d.data() })), metadata:{ fromCache: snap.metadata.fromCache } });
  const db = {
    collection: path => ({
      onSnapshot: (cb, err) => fs.collection(path).onSnapshot(s=>cb(wrapSnap(s)), err)
    }),
    doc: path => ({
      set: data => fs.doc(path).set(JSON.parse(JSON.stringify(data))),
      delete: () => fs.doc(path).delete()
    })
  };
  const user = {
    id: async()=> auth.currentUser.uid,
    me: async()=> ({ name: auth.currentUser.displayName || "" })
  };
  // Foto's gaan als verkleinde afbeelding in Firestore zelf (Firebase Storage vraagt een betaald plan).
  const assets = {
    upload: blob => new Promise((res, rej)=>{
      if(blob.size > 700000) return rej(new Error("Foto is te groot, kies een kleinere."));
      const r = new FileReader(); r.onload = ()=>res({ id:"inline", url:r.result, sizeBytes:blob.size, contentType:blob.type }); r.onerror = ()=>rej(r.error); r.readAsDataURL(blob);
    })
  };
  window.RTB_signOut = () => auth.signOut().then(()=>location.reload());
  window.claude = { use: async name => { await signedIn; return name==="db"?db : name==="user"?user : name==="assets"?assets : null; } };
})();
