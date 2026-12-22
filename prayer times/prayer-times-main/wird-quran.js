/* WIRD Quran reader — Quran text and recitation via AlQuran Cloud API. */
(()=>{'use strict';
const API='https://api.alquran.cloud/v1';
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const saved=()=>{try{return JSON.parse(localStorage.getItem('wird_quran_state')||'{}')}catch{return{}}};
const persist=x=>localStorage.setItem('wird_quran_state',JSON.stringify(x));
let surahs=[],current=1,currentAyahs=[],mushafPages=[],mushafPageIndex=0,currentAyahIndex=0,audioMode='surah',mushafZoom=1,mushafWide=false,surahAudioBitrates={},ayahAudioBitrates={},reciterCatalog=[],quranHistoryActive=false,currentAyahTimings=[],timedAudioCache={},ayahAudioCache={},audioLoadSequence=0;
const RECITER_CATALOG_DATA=[{"id":"ar.abdulazizazzahrani","name":"عبد العزيز الزهراني","ayahBitrate":0,"surahBitrate":128},{"id":"ar.abdulbariaththubaity","name":"عبد الباري الثبيتي","ayahBitrate":0,"surahBitrate":128},{"id":"ar.abdulbarimohammed","name":"عبد الباري محمد","ayahBitrate":0,"surahBitrate":128},{"id":"ar.abdulbasitmujawwad","name":"عبد الباسط عبد الصمد (مجوَّد)","ayahBitrate":0,"surahBitrate":128},{"id":"ar.abdulbasitmurattal","name":"عبد الباسط عبد الصمد المرتل","ayahBitrate":192,"surahBitrate":128},{"id":"ar.abdulkareemalhazmi","name":"عبد الكريم الحازمي","ayahBitrate":0,"surahBitrate":128���q�^