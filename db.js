/* E-BEER: accesso con Google e salvataggio su Firebase (Firestore, Milano) */
const V='https://www.gstatic.com/firebasejs/13.5.1/firebase-';
const [A,U,F]=await Promise.all([import(V+'app.js'),import(V+'auth.js'),import(V+'firestore.js')]);
// questa chiave identifica solo il progetto ed è pubblica: i permessi stanno nelle regole (firestore.rules)
const app=A.initializeApp({apiKey:'AIzaSyCSo43lQalTdIYVYsC1JtrTB9Kj4lA8u2s',authDomain:'e-beer-85e71.firebaseapp.com',projectId:'e-beer-85e71',appId:'1:691357925920:web:ed7a111c8cf86b68a6b245'});
const auth=U.getAuth(app),db=F.getFirestore(app);
auth.languageCode=document.documentElement.lang||'it';
let room='v1';
const col=n=>F.collection(db,'rooms',room,n),ref=(n,id)=>F.doc(db,'rooms',room,n,id);
const norm=d=>{const x=d.data();return {id:d.id,pubkey:x.u,created_at:x.at?x.at.toMillis()/1000:0,k:x.k,op:x.op||null,by:x.by||'',n:x.n||'',...(x.k==='new'?{name:x.name||'',r:x.r||''}:{})}};
const fresh=async r=>norm(await F.getDocFromServer(r));
const uid=()=>auth.currentUser.uid;
export const setRoom=r=>{room=r};
export const onAuth=cb=>U.onAuthStateChanged(auth,u=>cb(u?{uid:u.uid,name:u.displayName||'',email:u.email||''}:null));
export function login(){const p=new U.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});return U.signInWithPopup(auth,p)}
export const logout=()=>U.signOut(auth);
/* tutte le mosse dopo l'istante "since" (secondi), poi quelle nuove in diretta */
export function listen(since,cb,err){
 return F.onSnapshot(F.query(col('events'),F.where('at','>',F.Timestamp.fromMillis(Math.floor(since*1000))),F.orderBy('at')),s=>{
  cb(s.docChanges().filter(c=>c.type!=='removed'&&!c.doc.metadata.hasPendingWrites).map(c=>norm(c.doc)),s.metadata.fromCache)},err)}
export function myInvites(cb){return F.onSnapshot(F.query(col('inv'),F.where('by','==',uid())),s=>cb(s.docs.map(d=>({code:d.id,used:!!d.data().used,at:d.data().at?d.data().at.toMillis():Date.now()}))),()=>cb([]))}
export async function getInvite(code){const d=await F.getDocFromServer(ref('inv',code));return d.exists()?{by:d.data().by,used:!!d.data().used}:null}
export async function invite(){
 const code=btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(15)))).replace(/\+/g,'-').replace(/\//g,'_');
 await F.setDoc(ref('inv',code),{by:uid(),at:F.serverTimestamp(),used:null});return code}
/* ingresso: scheda del socio + evento pubblico + invito consumato, tutto insieme o niente */
export async function join(name,code,by){
 const me=uid(),b=F.writeBatch(db),ev=ref('events','j_'+me),t0=F.Timestamp.fromMillis(0);
 b.set(ref('u',me),{at:F.serverTimestamp(),by,inv:code,a:t0,b:t0,c:t0,last:''});
 b.set(ev,{k:'join',u:me,at:F.serverTimestamp(),n:name,by});
 if(code)b.update(ref('inv',code),{used:me});
 await b.commit();return fresh(ev)}
/* modifica: a,b,c sono gli orari delle ultime tre, così il server fa rispettare il massimo giornaliero */
async function post(data,name){
 const me=uid(),ev=F.doc(col('events')),ur=ref('u',me);
 await F.runTransaction(db,async t=>{const x=(await t.get(ur)).data();
  t.update(ur,{a:x.b,b:x.c,c:F.serverTimestamp(),last:ev.id});
  t.set(ev,{...data,u:me,at:F.serverTimestamp(),n:name})});
 return fresh(ev)}
export const move=(op,name)=>post({k:'op',op},name);
/* birra nuova: conta anche lei nel massimo giornaliero */
export const create=(beer,r,name)=>post({k:'new',name:beer,r},name);
