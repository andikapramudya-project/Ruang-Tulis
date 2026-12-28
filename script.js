import { escapeHTML as esc, postSlug } from './lib/content.mjs';
const pages=[...document.querySelectorAll('.page')];
const menu=document.getElementById('navMenu');
const menuButton=document.getElementById('menuToggle');
const main=document.getElementById('main');
const siteHeader=document.querySelector('.site-header');
let posts=[],activeFilter='all',lastList='home',currentPost=null,visit=0,viaLink=false;
const listScroll=new Map();
const legacyFiles=['the-best-religion.md','investasi.md','kebiasaan-buruk.md','childfree.md','motion-action.md','memberi-pada-tempatnya.md','khutbah-jumat.md','toleransi.md','israel-palestina.md','sbmptn.md','pro-kontra-ciptaker'];
const date=(value,short=false)=>new Date(`${value}T00:00:00`).toLocaleDateString('id-ID',{day:'numeric',month:short?'short':'long',...(short?{}:{year:'numeric'})});
const category=post=>post.category.toLowerCase().includes('weekly')?'weekly':post.category.toLowerCase().includes('monthly')?'monthly':'personal';
const href=post=>`#artikel/${encodeURIComponent(postSlug(post))}`;
function closeMenu(){menu.classList.remove('open');menuButton.setAttribute('aria-expanded','false');menuButton.setAttribute('aria-label','Buka menu');menuButton.innerHTML=RuangUI.icon('menu');}
function setWriterLink(post){const link=document.querySelector('.site-footer a[href^="tulis.html"]');if(link)link.href=post&&post.file?`tulis.html?edit=${encodeURIComponent(post.file)}`:'tulis.html';}
// Transisi antarhalaman. Judul dan sampul tulisan yang sama bergerak dari daftar ke artikel;
// browser tanpa View Transitions dan pengguna yang mengurangi gerak langsung berpindah.
let marked=[],running=null;
function clearMarks(){marked.forEach(el=>{el.style.viewTransitionName='';});marked=[];}
function markShared(post){
 clearMarks();if(!post)return;
 const page=document.querySelector('.page.active');let title,image;
 if(page.id==='article'){title=page.querySelector('h1');image=post.cover&&[...page.querySelectorAll('img')].find(img=>img.src.endsWith(`/${post.cover}`));}
 else{const link=[...page.querySelectorAll('h3 a,.archive-group a')].find(a=>a.getAttribute('href')===href(post));title=link?.closest('h3')||link;image=link?.closest('.post-card')?.querySelector('.post-cover');}
 for(const [el,name] of [[title,'judul'],[image,'sampul']]){
  if(!el)continue;const box=el.getBoundingClientRect();
  if(box.height&&box.bottom>60&&box.top<innerHeight){el.style.viewTransitionName=name;marked.push(el);}
 }
}
function transition(update,post=null,animate=true){
 if(!animate||!document.startViewTransition||matchMedia('(prefers-reduced-motion: reduce)').matches){update();return;}
 markShared(post);document.documentElement.classList.add('page-moving');
 const current=running=document.startViewTransition(()=>{update();markShared(post);});
 current.ready.catch(()=>{});
 current.finished.catch(()=>{}).finally(()=>{if(running===current){running=null;clearMarks();document.documentElement.classList.remove('page-moving');}});
}
function showPage(id,focus=true,top=0){
 if(id!=='article')setWriterLink();
 const page=pages.find(p=>p.id===id)||pages[0];
 pages.forEach(p=>p.classList.toggle('active',p===page));
 document.querySelectorAll('.nav-menu a').forEach(a=>{const exact=a.dataset.page===page.id;const selected=exact||a.dataset.page==='archive'&&['weekly','monthly','article'].includes(page.id);a.classList.toggle('active',selected);if(selected)a.setAttribute('aria-current',exact?'page':'location');else a.removeAttribute('aria-current');});
 document.querySelectorAll('.section-nav a').forEach(a=>{const selected=a.dataset.page===page.id;a.classList.toggle('active',selected);if(selected)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
 closeMenu();
 setProgress(page.id==='article');
 window.scrollTo({top,behavior:'instant'});lastY=top;siteHeader.classList.remove('tucked');
 if(focus)(page.querySelector('h1')||main).focus({preventScroll:true});
 if(page.id!=='article')lastList=page.id;
 if(page.id!=='article')document.title=page.id==='home'?'Ruang Tulis':`${page.querySelector('h1')?.textContent||'Tulisan'} — Ruang Tulis`;
}
function empty(message,link=true){return `<div class="empty-state"><strong>Belum ada tulisan di sini.</strong>${esc(message)}${link?'<br><a class="text-link" href="#archive">Jelajahi tulisan lainnya '+RuangUI.icon('arrow')+'</a>':''}</div>`;}
const tag=post=>`<span class="tag">${esc(post.category)}</span>`;
const cover=post=>post.cover&&/^images\/[\w.\-]+$/.test(post.cover)?`<div class="post-cover"><img src="${esc(post.cover)}" alt="" loading="lazy" decoding="async"></div>`:'';
function card(post,featured=false){return `<article class="post-card${featured?' post-featured':''}${post.cover?' has-cover':''}">${cover(post)}<p class="post-meta"><time datetime="${esc(post.date)}">${esc(date(post.date))}</time>${tag(post)}</p><div class="post-copy"><h3><a href="${href(post)}">${esc(post.title)}</a></h3><p>${esc(post.excerpt)}</p></div><a class="read-more" href="${href(post)}" aria-label="Baca ${esc(post.title)}">${RuangUI.icon('arrow')}</a></article>`;}
function renderList(id,list,message,featured=false){const el=document.getElementById(id);el.innerHTML=list.length?list.map((p,i)=>card(p,featured&&i===0)).join(''):empty(message);el.setAttribute('aria-busy','false');}
function renderArchive(){
 const visible=posts.filter(p=>activeFilter==='all'||category(p)===activeFilter);
 const groups=new Map();visible.forEach(p=>{const month=new Date(`${p.date}T00:00:00`).toLocaleDateString('id-ID',{month:'long',year:'numeric'});if(!groups.has(month))groups.set(month,[]);groups.get(month).push(p);});
 document.getElementById('archiveList').innerHTML=visible.length?[...groups].map(([month,list])=>`<div class="archive-group"><h2>${esc(month)}</h2><ul>${list.map(p=>`<li><time datetime="${esc(p.date)}">${esc(date(p.date,true))}</time><a href="${href(p)}">${esc(p.title)}</a><small>${tag(p)}</small></li>`).join('')}</ul></div>`).join(''):empty('Coba kategori lain untuk menemukan tulisan.',false);
}
// Selama transisi browser tidak meneruskan ketukan ke header. Teruskan sendiri supaya tombolnya selalu merespons.
document.addEventListener('click',e=>{
 if(!running||e.target!==document.documentElement)return;
 const hit=[...siteHeader.querySelectorAll('a,button')].find(el=>{const r=el.getBoundingClientRect();return r.width&&e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;});
 if(hit){e.stopImmediatePropagation();running.skipTransition();hit.click();}
},true);
const progress=document.getElementById('readProgress');
function updateProgress(){if(!progress)return;const max=document.documentElement.scrollHeight-innerHeight;progress.style.transform=`scaleX(${max>0?Math.min(1,scrollY/max):0})`;}
function setProgress(on){if(!progress)return;progress.classList.toggle('on',on);if(on)updateProgress();}
// Di ponsel header menyingkir saat membaca ke bawah dan kembali begitu digulir ke atas (lihat style.css).
let lastY=0,scrollQueued=false;
function onScroll(){
 scrollQueued=false;if(progress?.classList.contains('on'))updateProgress();
 const y=Math.max(0,scrollY),reading=document.querySelector('.page.active')?.id==='article';
 if(!reading||y<120||menu.classList.contains('open'))siteHeader.classList.remove('tucked');
 else if(Math.abs(y-lastY)<8)return;
 else siteHeader.classList.toggle('tucked',y>lastY);
 lastY=y;
}
addEventListener('scroll',()=>{if(!scrollQueued){scrollQueued=true;requestAnimationFrame(onScroll);}},{passive:true});
const readingTime=md=>Math.max(1,Math.round(md.split(/\s+/).filter(Boolean).length/200));
function pager(post){const i=posts.indexOf(post);if(i<0)return '';const newer=posts[i-1],older=posts[i+1];const link=(p,cls,label)=>p?`<a class="pager-link ${cls}" href="${href(p)}"><small>${label}</small><span>${esc(p.title)}</span></a>`:'';const html=link(older,'pager-prev','← Tulisan sebelumnya')+link(newer,'pager-next','Tulisan berikutnya →');return html?`<nav class="pager" aria-label="Tulisan lainnya">${html}</nav>`:'';}
function backLink(){
 const id=['home','weekly','monthly','archive'].includes(lastList)?lastList:'home';
 const names={weekly:'Weekly Notes',monthly:'Monthly Essays',archive:'Tulisan'};
 const section=id==='home'?'':`<span aria-hidden="true">/</span><a class="back-link" href="#${id}">${names[id]}</a>`;
 return `<div class="crumb-row"><nav class="crumbs" aria-label="Jalur halaman"><a class="back-link" href="#home">Ruang Tulis</a>${section}</nav></div>`;
}
function enhanceArticle(el,post){
 const base=new URL(post.file,location.href);
 el.querySelectorAll('img').forEach((img,index)=>{
  const src=img.getAttribute('src');if(src&&!/^(?:[a-z][a-z\d+.-]*:|\/|#)/i.test(src))img.src=new URL(src,base).href;
  img.loading=index===0?'eager':'lazy';img.decoding='async';
  if(img.title){const figure=document.createElement('figure');const caption=document.createElement('figcaption');caption.textContent=img.title;img.replaceWith(figure);figure.append(img,caption);}
  img.addEventListener('error',()=>{const notice=document.createElement('p');notice.className='broken-image';notice.textContent=`Gambar belum tersedia${img.alt?`: ${img.alt}`:'.'}`;img.replaceWith(notice);},{once:true});
 });
 el.querySelectorAll('a:not(.back-link)').forEach(a=>{const value=a.getAttribute('href');if(value&&!/^(?:[a-z][a-z\d+.-]*:|\/|#)/i.test(value))a.href=new URL(value,base).href;});
 el.querySelectorAll('a').forEach(a=>{if(/^[⁰¹²³⁴-⁹]+$/.test(a.textContent.trim()))a.classList.add('note-ref');});
 const quotes=el.querySelectorAll('blockquote');const closing=quotes[quotes.length-1];if(closing){closing.classList.add('closing-quote');if(closing.nextElementSibling?.tagName==='HR')closing.nextElementSibling.classList.add('after-closing-quote');}
}
// Isi artikel disimpan selama kunjungan dan mulai diambil saat tautannya disentuh,
// supaya artikel biasanya sudah siap ketika halamannya berpindah.
const articleCache=new Map();
function getArticle(post){
 if(!articleCache.has(post.file)){
  const request=fetch(post.file).then(response=>{if(!response.ok)throw new Error('not-found');return response.text();});
  request.catch(()=>articleCache.delete(post.file));articleCache.set(post.file,request);
 }
 return articleCache.get(post.file);
}
function showSkeleton(el){el.setAttribute('aria-busy','true');el.innerHTML=backLink()+'<p class="loading-state" role="status"><span class="loading-dot"></span>Menyiapkan tulisan…</p><div class="skeleton" aria-hidden="true"><i></i><i></i><i></i></div>';}
async function loadArticle(post,focus,turn){
 const el=document.getElementById('articleContent');
 const morph=document.querySelector('.page.active')?.id==='article'?null:post;
 const show=(render,shared)=>transition(()=>{if(turn!==visit)return;showPage('article',false);setWriterLink(post);render();},shared,focus);
 const ready=post?getArticle(post):Promise.reject(new Error('not-found'));
 // Tahan halaman lama sebentar. Kerangka tunggu hanya muncul bila jaringan lambat.
 const quick=focus&&await Promise.race([ready.then(()=>true,()=>true),new Promise(done=>setTimeout(done,180,false))]);
 if(turn!==visit){ready.catch(()=>{});return;}
 if(!quick)show(()=>showSkeleton(el));
 try{
  const md=(await ready).replace(/^\uFEFF?(\s*\r?\n)*#\s+.+(?:\r?\n|$)/,'');
  if(turn!==visit)return;
  show(()=>{
   el.innerHTML=`${backLink()}<h1 tabindex="-1">${esc(post.title)}</h1><p class="article-meta"><time datetime="${esc(post.date)}">${esc(date(post.date))}</time> · ${readingTime(md)} menit baca</p>${RuangRenderer.render(md)}${pager(post)}`;
   el.setAttribute('aria-busy','false');enhanceArticle(el,post);updateProgress();currentPost=post;
   document.title=`${post.title} — Ruang Tulis`;if(focus)el.querySelector('h1').focus({preventScroll:true});
  },quick?morph:null);
 }catch{
  if(turn!==visit)return;
  show(()=>{el.innerHTML=`${backLink()}<h1 tabindex="-1">Tulisan belum bisa dibuka.</h1><div class="empty-state">Coba muat kembali, atau jelajahi tulisan lainnya.<br><button class="button" data-retry="article">Coba lagi</button></div>`;el.setAttribute('aria-busy','false');currentPost=null;if(focus)el.querySelector('h1').focus({preventScroll:true});});
 }
}
function handleHash(focus=true){
 const turn=++visit;const top=viaLink?0:listScroll.get(location.hash)||0;viaLink=false;
 let hash;try{hash=decodeURIComponent(location.hash.slice(1));}catch{hash='home';}
 if(hash.startsWith('artikel/')){loadArticle(posts.find(p=>postSlug(p)===hash.slice(8)),focus,turn);return;}
 if(/^article-\d+$/.test(hash)){const post=posts.find(p=>p.file===`posts/${legacyFiles[Number(hash.slice(8))]}`);if(post)history.replaceState(null,'',href(post));loadArticle(post,focus,turn);return;}
 const id=pages.some(p=>p.id===hash&&p.id!=='article')?hash:'home';
 const morph=document.querySelector('.page.active')?.id==='article'?currentPost:null;
 transition(()=>{if(turn===visit)showPage(id,focus,top);},morph,focus);
}
async function loadPosts(){
 try{const response=await fetch('posts.json',{cache:'no-cache'});if(!response.ok)throw new Error('network');posts=(await response.json()).map((p,i)=>({p,i})).sort((a,b)=>new Date(b.p.date)-new Date(a.p.date)||b.i-a.i).map(x=>x.p);
 renderList('latestPosts',posts.slice(0,3),'Tulisan baru akan hadir di sini.',true);
 renderList('weeklyPosts',posts.filter(p=>category(p)==='weekly'),'Catatan mingguan akan hadir di sini. Sementara itu, ada esai yang bisa dibaca.');
 renderList('monthlyPosts',posts.filter(p=>category(p)==='monthly'),'Esai berikutnya sedang menunggu waktunya.');renderArchive();handleHash(false);
 }catch{document.querySelectorAll('.post-list,#archiveList').forEach(el=>{el.setAttribute('aria-busy','false');el.innerHTML='<div class="empty-state" role="status"><strong>Daftar tulisan belum bisa dimuat.</strong>Periksa koneksi Anda, lalu coba kembali.<br><button class="button" data-retry="posts">Muat kembali</button></div>';});showPage('home',false);}
}
menuButton.addEventListener('click',()=>{const open=menuButton.getAttribute('aria-expanded')!=='true';menu.classList.toggle('open',open);menuButton.setAttribute('aria-expanded',String(open));menuButton.setAttribute('aria-label',open?'Tutup menu':'Buka menu');menuButton.innerHTML=RuangUI.icon(open?'close':'menu');});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('open')){closeMenu();menuButton.focus();}});
document.addEventListener('click',e=>{if(e.target.closest('.skip-link')){e.preventDefault();main.focus();return;}// Ikon di dalam tombol diganti saat diketuk, jadi pakai jalur ketukan, bukan posisi elemennya sekarang.
 if(!e.composedPath().includes(siteHeader))closeMenu();const retry=e.target.closest('[data-retry]');if(retry){if(retry.dataset.retry==='posts')loadPosts();else handleHash();}});
document.getElementById('archiveFilter').addEventListener('click',e=>{const button=e.target.closest('[data-filter]');if(!button)return;activeFilter=button.dataset.filter;document.querySelectorAll('.filter-btn').forEach(b=>{b.classList.toggle('active',b===button);b.setAttribute('aria-pressed',String(b===button));});transition(renderArchive);});
pages.forEach(p=>p.querySelector('h1')?.setAttribute('tabindex','-1'));
// Saat kembali ke daftar, pembaca mendarat di posisi yang tadi ditinggalkan.
history.scrollRestoration='manual';
document.addEventListener('click',e=>{const link=e.target.closest('a[href^="#"]');if(!link||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||link.hash===location.hash)return;listScroll.set(location.hash,scrollY);viaLink=true;});
for(const type of ['pointerover','focusin'])document.addEventListener(type,e=>{const link=e.target.closest?.('a[href^="#artikel/"]');const post=link&&posts.find(p=>href(p)===link.getAttribute('href'));if(post)getArticle(post).catch(()=>{});},{passive:true});
window.addEventListener('hashchange',()=>handleHash());loadPosts();
