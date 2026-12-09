// Local stand-in for Supabase. Sample data in memory only; nothing leaves this computer.
(()=>{
window.CONFIG={url:"mock",key:"mock"};
const me={id:"u1",email:"demo@example.com"};
let session=localStorage.getItem("mockSignedIn")?{user:me}:null;
const al=(id,user_id,album,artist,impact,streak,vibe,song,goose)=>({id,user_id,album,artist,impact,streak,vibe,song,goose,classic:true,best:"Sample track",worst:"",note:"Sample note",cover:""});
const db={
 profiles:[{id:"u1",name:"Demo User"},{id:"u2",name:"Sample Friend"}],
 albums:[al("a1","u1","Sample Album One","Sample Artist",9,12,8,9,4),al("a2","u1","Sample Album Two","Another Artist",7,6,9,7,3),al("a3","u2","Sample Album Three","Third Artist",8,10,8,8,5)],
 comments:[{id:"c1",list_owner:"u1",author:"u2",body:"Sample comment",created_at:"2026-01-02T00:00:00Z"}],
 admins:[]};
function from(t){
 let op="select",val,filters=[];
 const q={
  select(){return q},
  insert(v){op="insert";val=v;return q},
  update(v){op="update";val=v;return q},
  upsert(v){op="upsert";val=v;return q},
  delete(){op="delete";return q},
  eq(k,v){filters.push([k,v]);return q},
  then(ok,bad){
   const hit=r=>filters.every(([k,v])=>r[k]===v);let data;
   const make=v=>({id:crypto.randomUUID(),created_at:new Date().toISOString(),...v});
   if(op==="insert"){data=[].concat(val).map(make);db[t].push(...data)}
   else if(op==="upsert"){const o=db[t].find(r=>r.id===val.id);o?Object.assign(o,val):db[t].push(val);data=[val]}
   else if(op==="update"){data=db[t].filter(hit);data.forEach(r=>Object.assign(r,val))}
   else if(op==="delete"){data=db[t].filter(hit);db[t]=db[t].filter(r=>!hit(r))}
   else data=db[t].filter(hit);
   return Promise.resolve({data:structuredClone(data),error:null}).then(ok,bad)}};
 return q}
const signIn=async()=>{session={user:me};localStorage.setItem("mockSignedIn","1");return{data:{session},error:null}};
window.supabase={createClient:()=>({from,auth:{
 getSession:async()=>({data:{session}}),signUp:signIn,signInWithPassword:signIn,
 signOut:async()=>{session=null;localStorage.removeItem("mockSignedIn");return{error:null}}}})};
})();
