// Nagemaakte Firebase (compat-API) in het geheugen, alleen voor lokaal testen.
window.RTB_FIREBASE_CONFIG={apiKey:"test"};
(function(){
  const store={}, subs=[];
  const isDocIn=(col,k)=>k.startsWith(col+"/")&&k.slice(col.length+1).indexOf("/")<0;
  const snapOf=col=>({metadata:{fromCache:false},empty:false,docs:Object.keys(store).filter(k=>isDocIn(col,k)).map(k=>({id:k.split("/").pop(),data:()=>JSON.parse(JSON.stringify(store[k]))}))});
  const fire=()=>subs.forEach(s=>s.cb(snapOf(s.col)));
  const fs={settings(){},collection:col=>({onSnapshot(cb){const s={col,cb};subs.push(s);setTimeout(()=>cb(snapOf(col)),10);return()=>subs.splice(subs.indexOf(s),1);},
      limit:()=>({get:async()=>{const s=snapOf(col);s.empty=!s.docs.length;return s;}})}),
    doc:p=>({set:async d=>{store[p]=d;setTimeout(fire,5);},delete:async()=>{delete store[p];setTimeout(fire,5);}})};
  let user=null, cbs=[];
  const auth={get currentUser(){return user},onAuthStateChanged(cb){cbs.push(cb);setTimeout(()=>cb(user),20);},
    signInWithPopup:async()=>{user={uid:"fbUser1",displayName:"Sion Test"};cbs.forEach(c=>c(user));},signOut:async()=>{user=null;}};
  window.firebase={initializeApp(){},auth:Object.assign(()=>auth,{GoogleAuthProvider:function(){}}),firestore:()=>fs};
  window.__store=store;
})();
