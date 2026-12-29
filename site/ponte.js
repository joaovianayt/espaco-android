// Liga a página ao app do iPhone ou do Android. No site, só registra o modo offline.
{
const ios=window.webkit?.messageHandlers?.app,android=window.EAApp,raiz=document.documentElement;
if(android){window.EA_PAUTAS=android.pautas();window.EA_ESTUDIO=android.estudio()}
const envia=m=>{try{if(ios)ios.postMessage(m);else if(android)m.tipo=='toque'?android.toque():android.salvar(m.dados)}catch{}};
if(ios||android||navigator.standalone||matchMedia('(display-mode:standalone)').matches)raiz.classList.add('no-app');
if(/iPhone|iPad/.test(navigator.userAgent))raiz.classList.add('ios');
let pautas={};try{pautas=JSON.parse(window.EA_PAUTAS||'{}')}catch{}
let ouvinte;
const avisa=()=>ouvinte?.({docs:Object.entries(pautas).map(([id,d])=>({id,data:()=>({...d})}))});
const salva=()=>{envia({tipo:'pautas',dados:JSON.stringify(pautas)});avisa()};
const colecao={doc:id=>({
  set:async d=>{pautas[id]={...d};salva()},
  update:async d=>{pautas[id]={...pautas[id],...d};salva()},
  delete:async()=>{delete pautas[id];salva()}}),
  onSnapshot:f=>{ouvinte=f;avisa()}};
window.claude={use:async n=>n=='user'?{isOwner:async()=>!!window.EA_ESTUDIO,id:async()=>'aparelho'}:n=='db'?{collection:()=>colecao}:null};
document.addEventListener('click',e=>{if(e.target.closest('.tabs a,.fav,.chips button'))envia({tipo:'toque'})});
if(!ios&&!android&&'serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
}
