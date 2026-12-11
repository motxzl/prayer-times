/* PrayerTimes feature pack — local-first tools, no account or tracking. */
(() => {
  'use strict';
  const KEY_LOG='pt_salah_log_v1', KEY_TASBIH='pt_tasbih_v1';
  const $=id=>document.getElementById(id);
  const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
  const write=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value))}catch{}};
  const todayKey=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
  const prayers=[['Fajr','الفجر'],['Dhuhr','الظهر'],['Asr','العصر'],['Maghrib','المغرب'],['Isha','العشاء']];
  const escapeHtml=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function tracker(){
    const root=$('tracker-tools');if(!root)return;
    let log=read(KEY_LOG,{});
    const day=todayKey();log[day] ||= {};
    const completed=()=>prayers.filter(([k])=>log[day][k]).length;
    const streak=()=>{let n=0,d=new Date();for(let i=0;i<370;i++){const k=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');if(prayers.every(([p])=>log[k]?.[p]))n++;else if(i===0)break;else break;d.setDate(d.getDate()-1)}return n};
    const render=()=>{
      root.innerHTML=`<div class="feature-stats"><div><span>Today</span><strong>${completed()} <small>/ 5</small></strong></div><div><span>Full-day streak</span><strong>${streak()} <small>days</small></strong></div><div><span>Date</span><strong>${new Date().toLocaleDateString(undefined,{day:'numeric',month:'short'})}</strong></div></div>
      <div class="feature-prayer-list">${prayers.map(([k,a])=>`<button type="button" class="feature-prayer-row ${log[day][k]?'is-done':''}" data-prayer="${k}" aria-pressed="${!!log[day][k]}"><span class="feature-prayer-mark">${log[day][k]?'✓':'○'}</span><span><b>${k}</b><small>${a}</small></span><em>${log[day][k]?'Completed':'Mark complete'}</em></button>`).join('')}</div><p class="feature-note">Your log stays on this device. You can change an entry any time; this is a personal reminder, not a judgement.</p>`;
    };
    root.addEventListener('click',e=>{const b=e.target.closest('[data-prayer]');if(!b)return;const k=b.dataset.prayer;log[day][k]=!log[day][k];write(KEY_LOG,log);render()});
    render();
  }
  function tasbih(){
    const root=$('tasbih-tools');if(!root)return;
    let state=read(KEY_TASBIH,{count:0,goal:33,label:'سبحان الله'});
    const render=()=>{root.innerHTML=`<div class="tasbih-counter"><p class="tasbih-label">${escapeHtml(state.label)}</p><strong id="tasbih-count">${state.count}</strong><p>Target: ${state.goal}</p><div class="tasbih-progress"><span style="width:${Math.min(100,state.count/state.goal*100)}%"></span></div><button class="tasbih-main-button" id="tasbih-add" type="button" aria-label="Add one count">TAP TO COUNT</button><div class="tasbih-actions"><button type="button" data-goal="33">33</button><button type="button" data-goal="100">100</button><button type="button" id="tasbih-reset">Reset</button></div></div><div class="tasbih-presets"><button type="button" data-label="سبحان الله">سبحان الله</button><button type="button" data-label="الحمد لله">الحمد لله</button><button type="button" data-label="الله أكبر">الله أكبر</button><button type="button" data-label="أستغفر الله">أستغفر الله</button></div><p class="feature-note">Counter and preferences are saved locally on this device.</p>`;};
    root.addEventListener('click',e=>{if(e.target.closest('#tasbih-add'))state.count++;else if(e.target.closest('#tasbih-reset'))state.count=0;else if(e.target.closest('[data-goal]'))state.goal=Number(e.target.closest('[data-goal]').dataset.goal);else if(e.target.closest('[data-label]')){state.label=e.target.closest('[data-label]').dataset.label;state.count=0;}else return;write(KEY_TASBIH,state);render()});
    render();
  }
  function qibla(){
    const root=$('qibla-tools');if(!root)return;
    let bearing=0,heading=null,listening=false;
    const app=()=>window.prayerTimesApp;
    const direction=b=>{const dirs=['N','NE','E','SE','S','SW','W','NW'];return dirs[Math.round(((b%360)+360)%360/45)%8]};
    const render=()=>{const a=app();bearing=Number(a?.qibla)||bearing;const loc=a?.loc;const d=$('qibla-degree'),di=$('qibla-direction'),city=$('qibla-location'),needle=$('qibla-needle'),status=$('qibla-sensor-status');if(d)d.textContent=Math.round(bearing)+'°';if(di)di.textContent=direction(bearing)+' · اتجاه القبلة';if(city)city.textContent=loc?loc.city+', '+loc.country:'Set your location on Home';if(needle)needle.style.transform='rotate('+(bearing-(heading||0))+'deg)';if(status)status.textContent=listening?'Compass sensor active': 'Bearing calculated from your location';};
    const onOrientation=e=>{let h=typeof e.webkitCompassHeading==='number'?e.webkitCompassHeading:(typeof e.alpha==='number'?(360-e.alpha+360)%360:null);if(h===null)return;heading=h;listening=true;render()};
    const start=async()=>{try{if(typeof DeviceOrientationEvent!=='undefined'&&typeof DeviceOrientationEvent.requestPermission==='function'){const p=await DeviceOrientationEvent.requestPermission();if(p!=='granted')throw Error('permission');}window.addEventListener('deviceorientation',onOrientation,{passive:true});window.addEventListener('deviceorientationabsolute',onOrientation,{passive:true});listening=true;render()}catch{const s=$('qibla-sensor-status');if(s)s.textContent='Compass access unavailable. Use the displayed bearing and a compass.'}};
    $('qibla-enable')?.addEventListener('click',start);
    window.addEventListener('prayer-times-location-updated',render);
    render();setInterval(render,5000);
  }
  function refreshOnPage(){
    document.querySelectorAll('[data-menu-page]').forEach(b=>b.addEventListener('click',()=>{if(b.dataset.menuPage==='tracker')tracker();if(b.dataset.menuPage==='qibla')qibla()}));
  }
  function init(){tracker();tasbih();qibla();refreshOnPage()}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();