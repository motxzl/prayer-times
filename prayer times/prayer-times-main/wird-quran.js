/* WIRD Quran reader — Quran text and recitation via AlQuran Cloud API. */
(()=>{'use strict';
const API='https://api.alquran.cloud/v1';
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const saved=()=>{try{return JSON.parse(localStorage.getItem('wird_quran_state')||'{}')}catch{return{}}};
const persist=x=>localStorage.setItem('wird_quran_state',JSON.stringify(x));
let surahs=[],current=1,audio=null;
function mount(){
 if($('wird-quran-page'))return;
 const main=$('main-content');if(!main)return;
 const page=document.createElement('section');page.id='wird-quran-page';page.className='app-page wird-quran-page';page.hidden=true;page.innerHTML=`
 <header class="wird-quran-head"><div><span class="wird-kicker">THE HOLY QURAN</span><h1>القرآن الكريم</h1><p>Read, listen, and continue your daily wird.</p></div><button type="button" id="wird-quran-back" class="wird-back">Back to Home</button></header>
 <div class="wird-quran-tools"><input id="wird-surah-search" type="search" placeholder="Search surah name or number…" aria-label="Search surahs"><select id="wird-reciter" aria-label="Reciter"><option value="ar.alafasy">Mishary Rashid Alafasy</option><option value="ar.abdurrahmaansudais">Abdurrahman Al-Sudais</option><option value="ar.husary">Mahmoud Khalil Al-Husary</option><option value="ar.minshawi">Mohamed Siddiq Al-Minshawi</option></select></div>
 <div class="wird-quran-layout"><aside class="wird-surah-list" id="wird-surah-list"><div class="wird-loading">Loading Surahs…</div></aside><article class="wird-reader"><div class="wird-reader-top"><div><span class="wird-kicker">NOW READING</span><h2 id="wird-current-title">Select a Surah</h2><p id="wird-current-meta">114 Surahs · Complete Quran</p></div><button type="button" id="wird-bookmark" class="wird-bookmark">☆ Save place</button></div><div id="wird-verses" class="wird-verses"><p class="wird-empty">Choose a Surah to begin reading.</p></div></article></div>
 <div class="wird-audio-bar"><div><span class="wird-kicker">RECITATION</span><strong id="wird-audio-title">Choose a Surah to listen</strong></div><audio id="wird-audio" controls preload="none"></audio></div>
 <p class="wird-source-note">Quran text and recitation are loaded from AlQuran Cloud. Internet is required for first load; offline availability is not claimed in this web preview.</p>`;
 main.appendChild(page);
 const shell=$('bottom-nav-shell');
 if(shell&&!$('wird-quran-tab')){const b=document.createElement('button');b.id='wird-quran-tab';b.type='button';b.className='nav-tab group relative flex h-12 min-w-0 flex-1 items-center justify-center rounded-2xl px-1 text-slate-400';b.innerHTML='<span class="flex flex-col items-center gap-0.5"><span aria-hidden="true">۞</span><span class="text-[11px]">Quran</span></span>';b.addEventListener('click',()=>showQuran());shell.appendChild(b)}
 $('wird-quran-back').addEventListener('click',()=>showHome());
 $('wird-surah-search').addEventListener('input',renderList);
 $('wird-surah-list').addEventListener('click',e=>{const b=e.target.closest('[data-surah]');if(b)loadSurah(Number(b.dataset.surah))});
 $('wird-bookmark').addEventListener('click',()=>{const s=saved();s.surah=current;s.ayah=1;persist(s);$('wird-bookmark').textContent='★ Saved';});
 $('wird-audio').addEventListener('error',()=>{$('wird-audio-title').textContent='Audio could not be loaded. Try another reciter.'});
 const s=saved();if(s.surah)current=s.surah;
 fetchSurahs();
}
function showQuran(){document.querySelectorAll('.app-page').forEach(p=>{p.hidden=p.id!=='wird-quran-page';p.setAttribute('aria-hidden',p.hidden?'true':'false')});document.querySelectorAll('.nav-tab').forEach(b=>b.classList.toggle('text-emerald-300',b.id==='wird-quran-tab'));window.scrollTo({top:0,behavior:'smooth'});}
function showHome(){const home=$('app-page-home');document.querySelectorAll('.app-page').forEach(p=>{p.hidden=p!==home;p.setAttribute('aria-hidden',p===home?'false':'true')});document.querySelectorAll('.nav-tab').forEach(b=>b.classList.toggle('text-emerald-300',b.dataset.page==='home'));window.scrollTo({top:0,behavior:'smooth'});}
async function fetchSurahs(){try{const r=await fetch(API+'/surah');if(!r.ok)throw Error('network');const j=await r.json();if(j.code!==200)throw Error('api');surahs=j.data;renderList();const s=saved();await loadSurah(s.surah||current,false);}catch{$('wird-surah-list').innerHTML='<p class="wird-empty">Could not load the Quran index. Check your connection and try again.</p>'}}
function renderList(){const q=$('wird-surah-search').value.trim().toLowerCase();const items=surahs.filter(s=>String(s.number).includes(q)||s.name.toLowerCase().includes(q)||s.englishName.toLowerCase().includes(q)||s.englishNameTranslation.toLowerCase().includes(q));$('wird-surah-list').innerHTML=items.map(s=>`<button type="button" class="wird-surah-item ${s.number===current?'active':''}" data-surah="${s.number}"><span class="wird-surah-number">${s.number}</span><span><b>${esc(s.englishName)}</b><small>${esc(s.englishNameTranslation)} · ${s.numberOfAyahs} Ayahs</small></span><strong lang="ar" dir="rtl">${esc(s.name)}</strong></button>`).join('')||'<p class="wird-empty">No Surah found.</p>'}
async function loadSurah(n,play=false){current=n;renderList();$('wird-current-title').textContent='Loading…';$('wird-verses').innerHTML='<p class="wird-loading">Loading Quran text…</p>';try{const r=await fetch(API+'/surah/'+n+'/quran-uthmani');if(!r.ok)throw Error('network');const j=await r.json();if(j.code!==200)throw Error('api');const s=j.data;$('wird-current-title').textContent=s.name+' · '+s.englishName;$('wird-current-meta').textContent=s.englishNameTranslation+' · '+s.numberOfAyahs+' Ayahs';$('wird-verses').innerHTML=s.ayahs.map(a=>`<p class="wird-ayah" id="wird-ayah-${a.numberInSurah}"><span class="wird-ayah-text" lang="ar" dir="rtl">${esc(a.text)}</span><span class="wird-ayah-num">${a.numberInSurah}</span></p>`).join('');const state=saved();state.surah=n;persist(state);if(play)playSurah();}catch{$('wird-verses').innerHTML='<p class="wird-empty">Unable to load this Surah. Please retry when online.</p>'}}
function playSurah(){const reciter=$('wird-reciter').value;const name=surahs.find(s=>s.number===current)?.englishName||'Surah';$('wird-audio-title').textContent=name+' · '+$('wird-reciter').selectedOptions[0].textContent;$('wird-audio').src='https://cdn.islamic.network/quran/audio-surah/128/'+encodeURIComponent(reciter)+'/'+current+'.mp3';$('wird-audio').play().catch(()=>{$('wird-audio-title').textContent='Tap play to start recitation'});}
document.addEventListener('prayer-times-pages-built',mount);if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
})();