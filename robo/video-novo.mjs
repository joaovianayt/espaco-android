// Lê o feed público do canal e coloca vídeos novos em site/conteudo.json.
import {readFileSync,writeFileSync} from 'node:fs';
const CANAL='UC9BMfT-NhMmPsPvCvkByp5w',DESDE='2026-12-28T00:00:00Z',ARQ='site/conteudo.json';
const txt=s=>s.replace(/<!\[CDATA\[|\]\]>/g,'').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/&amp;/g,'&');
const slug=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40).replace(/-$/,'');
const FORA=/youtube\.com|youtu\.be|aliexpress|amzn\.to|amazon\.|instagram\.com|facebook\.com|EAOfertas|espacoandroid\.netlify\.app|mercadolivre|shopee/i;

// Na descrição: uma linha "DOWNLOADS:" e, abaixo, "Nome do app: https://link"
export const downloads=d=>{const r=[];let dentro=false;for(const bruta of d.split('\n')){const l=bruta.trim();
if(/^\W*((área|area) de )?downloads?\W*$/i.test(l)){dentro=true;continue}
if(!dentro)continue;if(/^🔻|conecte-se|compartilhe|obrigado por/i.test(l))break;
const u=l.match(/https:\/\/[^\s)]+/)?.[0];if(!u||FORA.test(u))continue;
const nome=l.slice(0,l.indexOf(u)).replace(/[\s:：–—-]+$/,'').replace(/^[^\p{L}\p{N}]+/u,'').trim();r.push({nome:(nome||'App do vídeo').slice(0,60),nota:'',url:u});if(r.length==8)break}return r};
export const categoria=t=>/gcam|c[âa]mera|foto|xml/i.test(t)?'Câmera':/m[úu]sica|player|spotify/i.test(t)?'Música':/fone|microfone|\bmic\b|caixa de som|[áa]udio/i.test(t)?'Áudio':/wallpaper|toque|tema|launcher|[íi]cone|widget|personaliz/i.test(t)?'Personalização':'Análises';

export const atualiza=(xml,dados,html)=>{dados.videos??=[];const tem=new Set([...dados.videos.map(v=>v.id),...(dados.ignorar||[])]),chaves=new Set([...dados.videos.map(v=>v.chave),...[...html.matchAll(/':'([a-z0-9-]+)'/g)].map(m=>m[1])]);const novos=[];
for(const [,e] of xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)){const p=t=>txt(e.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`))?.[1]||'').trim();
const id=p('yt:videoId'),data=p('published');if(!/^[\w-]{11}$/.test(id)||tem.has(id)||html.includes("['"+id+"'")||e.includes('/shorts/')||new Date(data)<new Date(DESDE))continue;
const titulo=p('media:title')||p('title'),apps=downloads(p('media:description'));let chave='';
if(apps.length){const b=slug(apps[0].nome=='App do vídeo'?titulo:apps[0].nome)||'app';chave=b;for(let n=2;chaves.has(chave);n++)chave=b+'-'+n;chaves.add(chave)}
novos.push({id,titulo:titulo.slice(0,140),capa:(apps[0]&&apps[0].nome!='App do vídeo'?apps[0].nome:titulo).slice(0,28),cat:categoria(titulo),ano:new Date(data).getFullYear(),dur:'',desc:'',chave,apps})}
dados.videos.unshift(...novos);return novos};

if(process.argv[1]?.endsWith('video-novo.mjs')){const r=await fetch('https://www.youtube.com/feeds/videos.xml?channel_id='+CANAL);
if(!r.ok){console.log('O YouTube não respondeu agora:',r.status);process.exit(0)}
const dados=JSON.parse(readFileSync(ARQ,'utf8')),novos=atualiza(await r.text(),dados,readFileSync('site/index.html','utf8'));
console.log(novos.length?'Novos: '+novos.map(v=>v.titulo).join(' | '):'Nenhum vídeo novo.');if(novos.length)writeFileSync(ARQ,JSON.stringify(dados,null,1)+'\n')}
