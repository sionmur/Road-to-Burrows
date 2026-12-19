// Nep-claude.use("db"/"user") voor lokaal testen
(function(){
  const store = {}; const listeners = [];
  const seed = JSON.parse(localStorage.getItem('mockdb')||'null') || {
    "templates/dag1":{name:"Dag 1 · Alles",order:1,exercises:[{name:"Bench Press"},{name:"Incline Dumbell Press"},{name:"Pull Ups"},{name:"Benen",slot:"Benen"}]},
    "templates/dag2":{name:"Dag 2 · Chest focused",order:2,exercises:[{name:"Cable Fly"},{name:"Dips"}]},
    "sessions/me/items/a":{date:"2026-12-14",templateId:"dag1",templateName:"Dag 1 · Alles",createdAt:1,exercises:[{name:"Bench Press",sets:[{w:80,r:10},{w:80,r:7}]},{name:"Pull Ups",sets:[{w:-7,r:10},{w:-7,r:7}]}]},
    "sessions/me/items/b":{date:"2026-11-19",templateId:"dag1",templateName:"Dag 1 · Alles",createdAt:0,exercises:[{name:"Bench Press",sets:[{w:75,r:9},{w:75,r:8}]}]},
    "profiles/friend":{name:"Mats",seen:0},
    "sessions/friend/items/c":{date:"2026-12-17",templateId:"dag2",templateName:"Dag 2 · Chest focused",createdAt:2,exercises:[{name:"Bench Press",sets:[{w:70,r:8},{w:70,r:8}]}]},
    "settings/hero":{quote:"Testquote die je zelf invult",by:"Lincoln Burrows"},
    "comments/x1":{from:"friend",to:"me",text:"Lekker bezig man",ts:Date.now()-3600e3,about:null}
  };
  Object.assign(store, seed);
  const persist=()=>localStorage.setItem('mockdb',JSON.stringify(store));
  const snapOf = (path)=>{ const segs=path.split('/').length; const docs=Object.keys(store).filter(k=>k.startsWith(path+'/')&&k.split('/').length===segs+1).map(k=>({id:k.split('/').pop(),data:()=>store[k],exists:true})); return {docs,metadata:{fromCache:false}}; };
  const notify=()=>listeners.forEach(l=>l.cb(snapOf(l.path)));
  const db={ collection:(p)=>({ onSnapshot:(cb)=>{ listeners.push({path:p,cb}); setTimeout(()=>cb(snapOf(p)),50); return ()=>{}; } }),
    doc:(p)=>({ set:async(d)=>{ store[p]=JSON.parse(JSON.stringify(d)); persist(); setTimeout(notify,10); }, delete:async()=>{ delete store[p]; persist(); setTimeout(notify,10);} }) };
  const user={ id:async()=>"me", me:async()=>({name:"Sion"}) };
  window.claude={ use:async(n)=>{ await new Promise(r=>setTimeout(r,100)); return n==="db"?db:n==="user"?user:n==="assets"?{upload:async()=>({id:"x"})}:null; } };
})();
