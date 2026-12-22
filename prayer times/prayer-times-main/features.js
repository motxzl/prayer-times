/* PrayerTimes companion tools — polished, private, local-first. */
(() => {
  'use strict';
  const LOG_KEY='pt_salah_log_v2', TASBIH_KEY='pt_tasbih_v2';
  const $=id=>document.getElementById(id);
  const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
  const write=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value))}catch{}};
  const dateKey=(date=new Date())=>[date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
  const prayers=[['Fajr','الفجر','sunrise'],['Dhuhr','الظهر','sun'],['Asr','العصر','cloud-sun'],['Maghrib','المغرب','sunset'],['Isha','العشاء','moon']];
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const dayLabel=d=>d.toLocaleDateString(undefined,{weekday:'short'});
  function celebrate(kind){
    if(localStorage.getItem('pt_completion-celebration')==='false')return;
    const el=document.createElement('div');
    el.className='pt-celebration pt-celebration-'+kind;
    el.setAttribute('aria-hidden','true');
    el.innerHTML='<span>✦</span><i>✧</i><b>✦</b>';
    document.body.appendChild(el);
    window.setTimeout(()=>el.remove(),760);
  }
  function tracker(){
    const root=$('tracker-tools');if(!root||root.dataset.ready)return;root.dataset.ready='1';
    let log=read(LOG_KEY,read('pt_salah_log_v1',{}));const today=dateKey();log[t���q�^