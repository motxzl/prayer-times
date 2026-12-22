/* WIRD Quran reader — Quran text and recitation via AlQuran Cloud API. */
(()=>{'use strict';
const API='https://api.alquran.cloud/v1';
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const saved=()=>{try{return JSON.parse(localStorage.getItem('wird_quran_state')||'{}')}catch{return{}}};
const persist=x=>localStorage.setItem('wird_quran_state',JSON.stringify(x));
let surahs=[],current=1,currentAyahs=[],mushafPages=[],mushafPageIndex=0,currentAyahIndex=0,audioMode='surah',mushafZoom=1,mushafWide=false,surahAudioBitrates={},ayahAudioBitrates={},reciterCatalog=[],quranHistoryActive=false,currentAyahTimings=[],timedAudioCache={},ayahAudioCache={},audioLoadSequence=0;
const RECITER_CATALOG_DATA=[{"id":"ar.ibrahimakhbar","name":"إبراهيم الأخضر","ayahBitrate":32,"surahBitrate":0},{"id":"ar.ibrahimalakhdar","name":"إبراهيم الأخضر","ayahBitrate":0,"surahBitrate":128},{"id":"ar.ibrahimaljormy","name":"إبراهيم الجرمي","ayahBitrate":0,"surahBitrate":128},{"id":"ar.ibrahimaldossari","name":"إبراهيم الدوسري","ayahBitrate":0,"surahBitrate":128},{"id":"ar.abubakraldhabi","name":"أبو بكر الذهبي","ayahBitrate":0,"surahBitrate":128},{"id":"ar.shaatree","name":"أبو بكر الشاطري","ayahBitrate":128,"surahBitrate":0},{"id":"ar.abuabdullahmuniraltounsi","name":"أبو عبد الله منير التونسي","ayahBitrate":0,"surahBitrate":128},{"id":"ar.ahmedalhammad","name":"أحمد الحماد","ayahBitrate":0,"surahBitrate":128},{"id":"ar.ahmadalhawashy","name":"أحمد الحواشي","ayahBitrate":0,"surahBitrate":128},{"id":"ar.ahmedalajmi","name":"أحمد العجمي","ayahBitrate":0,"surahBitrate":128},{"id":"ar.ahmedalmisbahi","name":"أحمد المصباحي","ayahBitrate":0,"surahBitrate":128},{"id":"ar.ahmedajamy","name":"أحمد بن علي العجمي","ayahBitrate":128,"surahBitrate":0},{"id":"ar.ahmadkhaderaltarabulsi","name":"أحمد خضر الطرابلسي","ayahBitrate":0,"surahBitrate":128},{"id":"ar.ahmadsulaiman","name":"أحمد سليمان","ayahBitrate":0,"surahBitrate":128},{"id":"ar.ahmedsaber","name":"أحمد صابر","ayahBitrate":0,"surahBitrate":128},{"id":"ar.ahmedamir","name":"أحمد عامر","ayahBitrate":0,"surahBitrate":128},{"id":"ar.ahmedmohamedsalama","name":"أحمد محمد سلامة","ayahBitrate":0,"surahBitrate":128},{"id":"ar.osamabinalialghanim","name":"أسامة بن علي الغانم","ayahBitrate":0,"surahBitrate":128},{"id":"ar.alhusaynialazazi","name":"الحسيني العزازي","ayahBitrate":0,"surahBitrate":128},{"id":"ar.alhusaynialazazichildren","name":"الحسيني العزازي (مع الأطفال)","ayahBitrate":0,"surahBitrate":128},{"id":"ar.alzainmohamedahmed","name":"الزين محمد أحمد","ayahBitrate":0,"surahBitrate":128},{"id":"ar.sudaisshuraymnaeemsultan","name":"السديس والشريم (مع ترجمة نعيم سلطان)","ayahBitrate":0,"surahBitrate":128},{"id":"ar.obeikan","name":"العبيكان","ayahBitrate":0,"surahBitrate":128},{"id":"ar.alashryomran","name":"العشري عمران","ayahBitrate":0,"surahBitrate":128},{"id":"ar.laayounelkouchi","name":"العيون الكوشي","ayahBitrate":0,"surahBitrate":128},{"id":"ar.alfatehmuhammadzubair","name":"الفاتح محمد الزبير","ayahBitrate":0,"surahBitrate":128},{"id":"ar.lesaintcorantraduitenfrancais","name":"القرآن الكريم مترجمًا بالفرنسية","ayahBitrate":0,"surahBitrate":128},{"id":"ar.ilhantok","name":"إلهان توك","ayahBitrate":0,"surahBitrate":128},{"id":"ar.aymanswed","name":"أيمن سويد","ayahBitrate":0,"surahBitrate":128},{"id":"ar.aymanswoaid","name":"أيمن سويد","ayahBitrate":64,"surahBitrate":0},{"id":"ar.basselabdulrahmanraoui","name":"باسل عبد الرحمن الراوي","ayahBitrate":0,"surahBitrate":128},{"id":"ar.benkirane","name":"بنكيران","ayahBitrate":0,"surahBitrate":128},{"id":"ar.tamerislam","name":"تامر إسلام","ayahBitrate":0,"surahBitrate":128},{"id":"ar.turkiebeidalmarri","name":"تركي عبيد المري","ayahBitrate":0,"surahBitrate":128},{"id":"ar.tawfeeqassayegh","name":"توفيق الصايغ","ayahBitrate":0,"surahBitrate":128},{"id":"ar.jazzaalswaileh","name":"جزاع الصويلح","ayahBitrate":0,"surahBitrate":128},{"id":"ar.jamalshakerabdullah","name":"جمال شاكر عبد الله","ayahBitrate":0,"surahBitrate":128},{"id":"ar.jamaanalosaimi","name":"جمعان العصيمي","ayahBitrate":0,"surahBitrate":128},{"id":"ar.hatemfarid","name":"حاتم فريد","ayahBitrate":0,"surahBitrate":128},{"id":"ar.hassansaleh","name":"حسن صالح","ayahBitrate":0,"surahBitrate":128},{"id":"ar.hasanhashem","name":"حسن هاشم","ayahBitrate":0,"surahBitrate":128},{"id":"ar.hamadsinan","name":"حمد سنان","ayahBitrate":0,"surahBitrate":128},{"id":"ar.hamdyalsayedtolbasaad","name":"حمدي السيد طلبة سعد","ayahBitrate":0,"surahBitrate":128},{"id":"ar.khalidaljalil","name":"خالد الجليل","ayahBitrate":0,"surahBitrate":128},{"id":"ar.khaledalqahtani","name":"خالد القحطاني","ayahBitrate":0,"surahBitrate":128},{"id":"ar.khalidalmohanna","name":"خالد المهنا","ayahBitrate":0,"surahBitrate":128},{"id":"ar.khaledbarakat","name":"خالد بركات","ayahBitrate":0,"surahBitrate":128},{"id":"ar.khalidabdulkafi","name":"خالد عبد الكافي","ayahBitrate":0,"surahBitrate":128},{"id":"ar.khalifaaltunaiji","name":"خليفة الطنيجي","ayahBitrate":0,"surahBitrate":128},{"id":"ar.darwishfarajdarwishalattar","name":"درويش فرج درويش العطار","ayahBitrate":0,"surahBitrate":128},{"id":"ar.rachidbelalia","name":"رشيد بلعالية","ayahBitrate":0,"surahBitrate":128},{"id":"ar.saoodshuraym","name":"سعود الشريم","ayahBitrate":64,"surahBitrate":0},{"id":"ar.saudalshuraim","name":"سعود الشريم","ayahBitrate":0,"surahBitrate":128},{"id":"ar.saidalshaalan","name":"سعيد الشعلان","ayahBitrate":0,"surahBitrate":128},{"id":"ar.samirbelaachya","name":"سمير بلعشية","ayahBitrate":0,"surahBitrate":128},{"id":"ar.sahlyasin","name":"سهل ياسين","ayahBitrate":0,"surahBitrate":128},{"id":"ar.sayedramadan","name":"سيد رمضان","ayahBitrate":0,"surahBitrate":128},{"id":"ar.parhizgar","name":"شهریار پرهیزگار","ayahBitrate":48,"surahBitrate":0},{"id":"ar.shahriarparhizgar","name":"شهريار پرهيزگار","ayahBitrate":0,"surahBitrate":128},{"id":"ar.saberabdulhakam","name":"صابر عبد الحكم","ayahBitrate":0,"surahBitrate":128},{"id":"ar.sadaqatali","name":"صداقت علي","ayahBitrate":0,"surahBitrate":128},{"id":"ar.salahalbudair","name":"صلاح البدير","ayahBitrate":0,"surahBitrate":128},{"id":"ar.salahalhashem","name":"صلاح الهاشم","ayahBitrate":0,"surahBitrate":128},{"id":"ar.salahbaothman","name":"صلاح باعثمان","ayahBitrate":0,"surahBitrate":128},{"id":"ar.tareqabdulganidaawob","name":"طارق عبد الغني دعوب","ayahBitrate":0,"surahBitrate":128},{"id":"ar.adilkalbani","name":"عادل الكلباني","ayahBitrate":0,"surahBitrate":128},{"id":"ar.abdulbariaththubaity","name":"عبد الباري الثبيتي","ayahBitrate":0,"surahBitrate":128},{"id":"ar.abdulbarimohammed","name":"عبد الباري محمد","ayahBitrate":0,"surahBitrate":128},{"id":"ar.abdulbasitmujawwad","name":"عبد الباسط عبد الصمد (مجوَّد)","ayahBitrate":0,"surahBitrate":128},{"id":"ar.abdulbasitmurattal","name":"عبد الباسط عبد الصمد المرتل","ayahBitrate":192,"surahBitrate":128},{"id":"ar.abdurrasheedsufiabialhaarithanalkasaaee","name":"عبد الرشيد صوفي (أبو الحارث عن الكسائي)","ayahBitrate":0,"surahBitrate":128},{"id":"ar.abdurrasheedsufiaddoorianabiamr","name":"عبد الرشيد صوفي (الدوري عن أبي عمرو)","ayahBitrate":0,"surahBitrate":128},{"id":"ar.abdurrasheedsufisoosi","name":"عبد الرشيد صوفي (السوسي)","ayahBitrate":0,"surahBitrate":128},{"id":"ar.abdurrasheedsufishubahanasim","name":"عبد الرشيد صوفي (شعبة عن عاصم)","ayahBitrate":0,"surahBitrate":128},{"id":"ar.abdulazizazzahrani","name":"عبد العزيز الزهراني","ayahBitrate":0,"surahBitrate":128},{"id":"ar.abdulkareemalhazmi","name":"عبد الكريم الحازمي","ayahBitrate":0,"surahBitrate":128},{"id":"ar.abdullahkhulaifi","name":"عبد الله الخليفي","ayahBitrate":0,"surahBitrate":128},{"id":"ar.abdullahalmatrood","name":"عبد الله المطرود","ayahBitrate":0,"surahBitrate":128},{"id":"ar.abdullahbasfar","name":"عبد الله بصفر","ayahBitrate":192,"surahBitrate":128},{"id":"ar.abdullahkhayat","name":"عبد الله خياط","ayahBitrate":0,"surahBitrate":128},{"id":"ar.abdullahawadaljuhani","name":"عبد الله عواد الجهني","ayahBitrate":0,"surahBitrate":128},{"id":"ar.abdulmohsenalharthy","name":"عبد المحسن الحارثي","ayahBitrate":0,"surahBitrate":128},{"id":"ar.abdulmunimabdulmubdi","name":"عبد المنعم عبد المبدئ","ayahBitrate":0,"surahBitrate":128},{"id":"ar.abdulwadoodhaneef","name":"عبد الودود حنيف","ayahBitrate":0,"surahBitrate":128},{"id":"ar.abdulsamad","name":"عبدالباسط عبدالصمد","ayahBitrate":64,"surahBitrate":0},{"id":"ar.abdurrahmaansudais","name":"عبدالرحمن السديس","ayahBitrate":192,"surahBitrate":0},{"id":"ar.ezzatsabri","name":"عزت صبري","ayahBitrate":0,"surahBitrate":128},{"id":"ar.azizalili","name":"عزيز عليلي","ayahBitrate":0,"surahBitrate":128},{"id":"ar.hudhaify","name":"علي بن عبدالرحمن الحذيفي","ayahBitrate":128,"surahBitrate":0},{"id":"ar.hudhaify-2","name":"علي بن عبدالرحمن الحذيفي","ayahBitrate":128,"surahBitrate":0},{"id":"ar.alihajjajsouissi","name":"علي حجاج السويسي","ayahBitrate":0,"surahBitrate":128},{"id":"ar.aliabdurrahmanalhuthaify","name":"علي عبد الرحمن الحذيفي","ayahBitrate":0,"surahBitrate":128},{"id":"ar.aliabdurrahmanalhuthaifyqaloon","name":"علي عبد الرحمن الحذيفي (قالون)","ayahBitrate":0,"surahBitrate":128},{"id":"ar.emadalmansary","name":"عماد المنصري","ayahBitrate":0,"surahBitrate":128},{"id":"ar.imadzuhairhafez","name":"عماد زهير حافظ","ayahBitrate":0,"surahBitrate":128},{"id":"ar.omaralkazabri","name":"عمر القزابري","ayahBitrate":0,"surahBitrate":128},{"id":"ar.fouadalkhamiri","name":"فؤاد الخامري","ayahBitrate":0,"surahBitrate":128},{"id":"ar.faresabbad","name":"فارس عباد","ayahBitrate":0,"surahBitrate":128},{"id":"ar.kamel","name":"كامل","ayahBitrate":0,"surahBitrate":128},{"id":"ar.mahermuaiqly","name":"ماهر المعيقلي","ayahBitrate":128,"surahBitrate":0},{"id":"ar.mahermuaiqly-2","name":"ماهر المعيقلي","ayahBitrate":128,"surahBitrate":0},{"id":"ar.mahershakhashiro","name":"ماهر شخاشيرو","ayahBitrate":0,"surahBitrate":128},{"id":"ar.mohammadismaeelalmuqaddim","name":"محمد إسماعيل المقدم","ayahBitrate":0,"surahBitrate":128},{"id":"ar.mohamedaljaberyalheyani","name":"محمد الجابري الحياني","ayahBitrate":0,"surahBitrate":128},{"id":"ar.muhammadalsubayyil","name":"محمد السبيل","ayahBitrate":0,"surahBitrate":128},{"id":"ar.mohamedtablawi","name":"محمد الطبلاوي","ayahBitrate":0,"surahBitrate":128},{"id":"ar.muhammadalaalimaldokali","name":"محمد العالم الدوكالي","ayahBitrate":0,"surahBitrate":128},{"id":"ar.mohamedelkantaoui","name":"محمد القنطاوي","ayahBitrate":0,"surahBitrate":128},{"id":"ar.muhammadalluhaidan","name":"محمد اللحيدان","ayahBitrate":0,"surahBitrate":128},{"id":"ar.mohamedalmohisni","name":"محمد المحيسني","ayahBitrate":0,"surahBitrate":128},{"id":"ar.muhammadalmehysni","name":"محمد المحيسني","ayahBitrate":0,"surahBitrate":128},{"id":"ar.muhammadanwarshahat","name":"محمد أنور شحات","ayahBitrate":0,"surahBitrate":128},{"id":"ar.muhammadayyoub","name":"محمد أيوب","ayahBitrate":128,"surahBitrate":0},{"id":"ar.muhammadayyoub-2","name":"محمد أيوب","ayahBitrate":128,"surahBitrate":0},{"id":"ar.muhammadayyub","name":"محمد أيوب","ayahBitrate":0,"surahBitrate":128},{"id":"ar.mohammedbinsalehabuzaid","name":"محمد بن صالح أبو زيد","ayahBitrate":0,"surahBitrate":128},{"id":"ar.muhammadjibreel","name":"محمد جبريل","ayahBitrate":128,"surahBitrate":0},{"id":"ar.muhammadjibreel-2","name":"محمد جبريل","ayahBitrate":128,"surahBitrate":0},{"id":"ar.mohamedhassan","name":"محمد حسان","ayahBitrate":0,"surahBitrate":128},{"id":"ar.mohammadrachadalshareef","name":"محمد رشاد الشريف","ayahBitrate":0,"surahBitrate":128},{"id":"ar.muhammadsulaimanpatel","name":"محمد سليمان باتل","ayahBitrate":0,"surahBitrate":128},{"id":"ar.mohamedshaabanabuqarn","name":"محمد شعبان أبو قرن","ayahBitrate":0,"surahBitrate":128},{"id":"ar.muhammadsalehalimshah","name":"محمد صالح عالم شاه","ayahBitrate":0,"surahBitrate":128},{"id":"ar.minshawi","name":"محمد صديق المنشاوي","ayahBitrate":128,"surahBitrate":0},{"id":"ar.minshawi-2","name":"محمد صديق المنشاوي","ayahBitrate":128,"surahBitrate":0},{"id":"ar.minshawimujawwad","name":"محمد صديق المنشاوي (المجود)","ayahBitrate":64,"surahBitrate":0},{"id":"ar.muhammadsiddiqalminshawimujawwad","name":"محمد صديق المنشاوي (مجوَّد)","ayahBitrate":0,"surahBitrate":128},{"id":"ar.mohamedabdelhakimsaadalabdullah","name":"محمد عبد الحكيم سعد العبد الله","ayahBitrate":0,"surahBitrate":128},{"id":"ar.mohamedabdelaziz","name":"محمد عبد العزيز","ayahBitrate":0,"surahBitrate":128},{"id":"ar.muhammadabdulkareem","name":"محمد عبد الكريم","ayahBitrate":0,"surahBitrate":128},{"id":"ar.mohamedosmankhan","name":"محمد عثمان خان","ayahBitrate":0,"surahBitrate":128},{"id":"ar.mohamedmaabad","name":"محمد معبد","ayahBitrate":0,"surahBitrate":128},{"id":"ar.mahmoodalrifai","name":"محمود الرفاعي","ayahBitrate":0,"surahBitrate":128},{"id":"ar.mahmoudelsheimy","name":"محمود الشيمي","ayahBitrate":0,"surahBitrate":128},{"id":"ar.husary","name":"محمود خليل الحصري","ayahBitrate":128,"surahBitrate":0},{"id":"ar.husary-2","name":"محمود خليل الحصري","ayahBitrate":128,"surahBitrate":0},{"id":"ar.husarymujawwad","name":"محمود خليل الحصري (المجود)","ayahBitrate":128,"surahBitrate":0},{"id":"ar.husarymujawwad-2","name":"محمود خليل الحصري (المجود)","ayahBitrate":128,"surahBitrate":0},{"id":"ar.mahmoudsaaddarouich","name":"محمود سعد درويش","ayahBitrate":0,"surahBitrate":128},{"id":"ar.mahmoudsayedeltayeb","name":"محمود سيد الطيب","ayahBitrate":0,"surahBitrate":128},{"id":"ar.mahmoudalialbanna","name":"محمود علي البنا","ayahBitrate":0,"surahBitrate":128},{"id":"ar.alafasy","name":"مشاري العفاسي","ayahBitrate":128,"surahBitrate":128},{"id":"ar.alafasy-2","name":"مشاري العفاسي","ayahBitrate":128,"surahBitrate":0},{"id":"ar.misharyrashidalafasy","name":"مشاري راشد العفاسي","ayahBitrate":0,"surahBitrate":128},{"id":"ar.mustafaismail","name":"مصطفى إسماعيل","ayahBitrate":0,"surahBitrate":128},{"id":"ar.mustafaallahouni","name":"مصطفى اللاهوني","ayahBitrate":0,"surahBitrate":128},{"id":"ar.mustafaraadalazzawi","name":"مصطفى رعد العزاوي","ayahBitrate":0,"surahBitrate":128},{"id":"ar.mustaphagharbi","name":"مصطفى غربي","ayahBitrate":0,"surahBitrate":128},{"id":"ar.moeedhalharthi","name":"معيض الحارثي","ayahBitrate":0,"surahBitrate":128},{"id":"ar.muftahalsaltany","name":"مفتاح السلطني","ayahBitrate":0,"surahBitrate":128},{"id":"ar.musabilal","name":"موسى بلال","ayahBitrate":0,"surahBitrate":128},{"id":"ar.nasseralqatami","name":"ناصر القطامي","ayahBitrate":0,"surahBitrate":128},{"id":"ar.nabilarrifai","name":"نبيل الرفاعي","ayahBitrate":0,"surahBitrate":128},{"id":"ar.neamahalhassan","name":"نعمة الحسن","ayahBitrate":0,"surahBitrate":128},{"id":"ar.haniarrifai","name":"هاني الرفاعي","ayahBitrate":0,"surahBitrate":128},{"id":"ar.hanirifai","name":"هاني الرفاعي","ayahBitrate":192,"surahBitrate":0},{"id":"ar.waeldesouky","name":"وائل الدسوقي","ayahBitrate":0,"surahBitrate":128},{"id":"ar.waelradwanqureshi","name":"وائل رضوان قريشي","ayahBitrate":0,"surahBitrate":128},{"id":"ar.waleedidreesalmaneese","name":"وليد إدريس المنيسي","ayahBitrate":0,"surahBitrate":128},{"id":"ar.walidalshatti","name":"وليد الشطي","ayahBitrate":0,"surahBitrate":128},{"id":"ar.waleednaehi","name":"وليد الناهي","ayahBitrate":0,"surahBitrate":128},{"id":"ar.waleedsamiraliabdulmajidsorour","name":"وليد سمير علي عبد المجيد سرور","ayahBitrate":0,"surahBitrate":128},{"id":"ar.walidfathibashta","name":"وليد فتحي بشتة","ayahBitrate":0,"surahBitrate":128},{"id":"ar.yasseraldossari","name":"ياسر الدوسري","ayahBitrate":0,"surahBitrate":128},{"id":"ar.yasseralmazroyee","name":"ياسر المزروعي","ayahBitrate":0,"surahBitrate":128},{"id":"ar.yassersarhaneldeeb","name":"ياسر سرحان الديب","ayahBitrate":0,"surahBitrate":128},{"id":"ar.yassersalama","name":"ياسر سلامة","ayahBitrate":0,"surahBitrate":128},{"id":"ar.yasserqureshi","name":"ياسر قريشي","ayahBitrate":0,"surahBitrate":128},{"id":"ar.yassenaljazairi","name":"ياسين الجزائري","ayahBitrate":0,"surahBitrate":128},{"id":"ar.yahyahawwa","name":"يحيى حوى","ayahBitrate":0,"surahBitrate":128},{"id":"ar.yousufalshoaey","name":"يوسف الشويعي","ayahBitrate":0,"surahBitrate":128},{"id":"ar.yousufbinnoahahmad","name":"يوسف بن نوح أحمد","ayahBitrate":0,"surahBitrate":128},{"id":"ar.abdulmuhsinalqasim","name":"Abdulmuhsinalqasim","ayahBitrate":0,"surahBitrate":128},{"id":"ar.abdurrazaqbinabtanaldulaimi","name":"Abdurrazaqbinabtanaldulaimi","ayahBitrate":0,"surahBitrate":128},{"id":"ar.ahmadalnufais","name":"Ahmadalnufais","ayahBitrate":0,"surahBitrate":128},{"id":"ar.oimaoqataris","name":"ar.oimaoqataris","ayahBitrate":0,"surahBitrate":128},{"id":"ar.bandarbalila","name":"Bandarbalila","ayahBitrate":0,"surahBitrate":128},{"id":"ar.eidhassanabuaachra","name":"Eidhassanabuaachra","ayahBitrate":0,"surahBitrate":128},{"id":"ar.hudhaify.2","name":"Hudhaify 2","ayahBitrate":64,"surahBitrate":0},{"id":"ar.jaberabdulhameed","name":"Jaberabdulhameed","ayahBitrate":0,"surahBitrate":128},{"id":"ar.karimmansouri","name":"Karimmansouri","ayahBitrate":0,"surahBitrate":128}];
function mount(){
 if(!window.__wirdQuranPopstate){window.__wirdQuranPopstate=true;window.addEventListener('popstate',()=>{const page=$('wird-quran-page');if(page&&!page.hidden){showHome(true);}});}
 // Remove an accidental escaped newline text node that was visible above the reader.
 const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);const stray=[];while(walker.nextNode()){const value=walker.currentNode.nodeValue.trim();if(value==='\\n'||value==='\\\\n')stray.push(walker.currentNode)}stray.forEach(n=>n.remove());
 if($('wird-quran-page'))return;
 const main=$('main-content');if(!main)return;
 const page=document.createElement('section');page.id='wird-quran-page';page.className='app-page wird-quran-page';page.hidden=true;page.innerHTML=`
 <header class="wird-quran-head"><div><span class="wird-kicker">THE HOLY QURAN</span><h1>القرآن الكريم</h1><p>Read, listen, and continue your daily wird.</p></div><button type="button" id="wird-quran-back" class="wird-back">Back to Home</button></header>

 <div class="wird-quran-tools">
  <div class="wird-search-wrap"><input id="wird-surah-search" type="search" placeholder="Search surah name or number…" aria-label="Search surahs" autocomplete="off"><div id="wird-surah-suggestions" class="wird-surah-suggestions" hidden></div></div>
  <select id="wird-surah-select" aria-label="Choose Surah"><option value="">Choose Surah</option></select>
  <div class="wird-reciter-picker"><input id="wird-reciter-search" type="search" placeholder="ابحث عن قارئ…" aria-label="ابحث عن قارئ" autocomplete="off"><select id="wird-reciter" aria-label="اختيار القارئ"><option value="ar.alafasy">مشاري العفاسي</option></select><small id="wird-reciter-capability" class="wird-reciter-capability" aria-live="polite">تحميل قائمة القراء…</small></div>
 </div>
 <div class="wird-reader-toolbar"><span>مظهر المصحف</span><button type="button" id="wird-theme-toggle" aria-label="Change Mushaf background">تغيير الخلفية <b id="wird-theme-name">أسود</b></button></div>
 <section class="wird-mushaf" aria-label="Mushaf reading page"><div class="wird-mushaf-frame">
  <div class="wird-mushaf-top"><span>۞</span><span id="wird-mushaf-juz">القرآن الكريم</span><span>۞</span></div>
  <div class="wird-mushaf-zoom" aria-label="تكبير المصحف"><button type="button" id="wird-zoom-out" aria-label="تصغير">−</button><span id="wird-zoom-label">100%</span><button type="button" id="wird-zoom-in" aria-label="تكبير">+</button><button type="button" id="wird-mushaf-wide" aria-pressed="false" title="ملء الشاشة">⛶ تكبير</button><button type="button" id="wird-mushaf-exit" hidden aria-label="الخروج من ملء الشاشة">✕ خروج</button></div>
  <div class="wird-mushaf-surah" id="wird-current-title">اختر سورة</div>
  <p class="wird-mushaf-meta" id="wird-current-meta">المصحف الشريف</p>
  <div id="wird-verses" class="wird-verses"><p class="wird-empty">Choose a Surah to begin reading.</p></div>
  <div class="wird-mushaf-footer" dir="ltr"><button type="button" id="wird-page-next" aria-label="الصفحة التالية" title="الصفحة التالية" disabled>‹</button><span id="wird-page-number" dir="rtl">—</span><button type="button" id="wird-page-prev" aria-label="الصفحة السابقة" title="الصفحة السابقة" disabled>›</button></div>
 </div></section>
 <div class="wird-audio-bar" id="wird-audio-panel">
  <div class="wird-audio-head"><span class="wird-audio-icon">♫</span><div class="wird-audio-info"><span class="wird-kicker">NOW PLAYING</span><strong id="wird-audio-title">Choose a Surah to listen</strong><small id="wird-audio-status">اختر السورة والقارئ ثم ابدأ الاستماع</small></div></div>
  <div class="wird-player">
   <div class="wird-audio-modes" role="group" aria-label="Playback mode"><button type="button" id="wird-mode-ayah" aria-pressed="false">آية بآية</button><button type="button" id="wird-mode-surah" class="is-active" aria-pressed="true">السورة كاملة</button></div>
   <div class="wird-player-top"><button type="button" id="wird-audio-prev" aria-label="Previous Ayah" title="الآية السابقة">⏮</button><button type="button" id="wird-play-audio" class="wird-play-audio" aria-label="تشغيل"><span>▶</span></button><button type="button" id="wird-audio-next" aria-label="Next Ayah" title="الآية التالية">⏭</button><span class="wird-player-current" id="wird-audio-current">—</span></div>
   <div class="wird-player-seek"><span id="wird-audio-elapsed">0:00</span><input id="wird-audio-seek" type="range" min="0" max="1000" value="0" step="1" aria-label="Audio position"><span id="wird-audio-duration">0:00</span></div>
   <audio id="wird-audio" preload="none"></audio>
  </div>
 </div>
 <p class="wird-source-note">Quran text and recitation are loaded from AlQuran Cloud. Internet is required for first load; offline availability is not claimed in this web preview.</p>`;
 main.appendChild(page);
 const audioPanel=$('wird-audio-panel'),frame=page.querySelector('.wird-mushaf-frame');if(audioPanel&&frame)frame.parentNode.insertBefore(audioPanel,frame);
 const themeButton=$('wird-theme-toggle');if(themeButton){applyMushafTheme(saved().mushafTheme||'black');themeButton.addEventListener('click',cycleMushafTheme);}
 const home=document.querySelector('.app-page[data-app-page="home"]');
 if(home&&!$('wird-home-quran-link')){const entry=document.createElement('button');entry.id='wird-home-quran-link';entry.type='button';entry.className='wird-home-quran-link';entry.innerHTML='<span>۞</span><span><b>القرآن الكريم</b><small>Read and listen · افتح المصحف</small></span><span aria-hidden="true">→</span>';entry.addEventListener('click',()=>showQuran());home.insertBefore(entry,home.firstChild);}
 const menuLinks=document.querySelector('#side-menu .side-menu-links');
 if(menuLinks&&!$('wird-quran-menu-link')){const b=document.createElement('button');b.id='wird-quran-menu-link';b.type='button';b.className='side-menu-link';b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4.5c3-1.5 6-1 8 1 2-2 5-2.5 8-1v14c-3-1.5-6-1-8 1-2-2-5-2.5-8-1z"/><path d="M12 5.5v14"/></svg><span>القرآن الكريم</span>';b.addEventListener('click',()=>{showQuran();const menu=document.getElementById('side-menu');menu?.classList.remove('is-open');if(menu){menu.inert=true;menu.setAttribute('aria-hidden','true');}const backdrop=document.getElementById('side-menu-backdrop');backdrop?.classList.remove('is-visible');backdrop?.setAttribute('hidden','');document.getElementById('side-menu-open')?.setAttribute('aria-expanded','false');});menuLinks.appendChild(b);}
 $('wird-quran-back').addEventListener('click',()=>showHome());
 $('wird-surah-search').addEventListener('input',renderSuggestions);$('wird-surah-search').addEventListener('keydown',handleSearchKeys);document.addEventListener('click',e=>{if(!e.target.closest('.wird-search-wrap'))$('wird-surah-suggestions').hidden=true;});
 $('wird-surah-select').addEventListener('change',e=>{if(e.target.value)loadSurah(Number(e.target.value));});
 $('wird-page-prev').addEventListener('click',()=>{if(mushafPageIndex>0){mushafPageIndex--;renderMushafPage('prev');}});
 $('wird-page-next').addEventListener('click',()=>{if(mushafPageIndex<mushafPages.length-1){mushafPageIndex++;renderMushafPage('next');}});
 $('wird-play-audio').addEventListener('click',()=>{const a=$('wird-audio');if(!a.paused){a.pause();return;}if(a.src){a.play().catch(()=>audioError());}else if(audioMode==='surah')playWholeSurah();else playAyah(currentAyahIndex);});
 $('wird-audio-prev').addEventListener('click',()=>{if(audioMode==='surah'){switchSurah(-1);return;}playAyah(Math.max(0,currentAyahIndex-1));});
 $('wird-audio-next').addEventListener('click',()=>{if(audioMode==='surah'){switchSurah(1);return;}playAyah(Math.min(currentAyahs.length-1,currentAyahIndex+1));});
 $('wird-mode-ayah').addEventListener('click',()=>setAudioMode('ayah'));
 $('wird-mode-surah').addEventListener('click',()=>setAudioMode('surah'));
 $('wird-zoom-in').addEventListener('click',()=>setMushafZoom(Math.min(1.45,mushafZoom+.1)));
 $('wird-zoom-out').addEventListener('click',()=>setMushafZoom(Math.max(.8,mushafZoom-.1)));
 $('wird-mushaf-wide').addEventListener('click',toggleMushafFullscreen);$('wird-mushaf-exit').addEventListener('click',exitMushafFullscreen);document.addEventListener('fullscreenchange',syncMushafFullscreen);document.addEventListener('keydown',e=>{if(e.key==='Escape'&&mushafWide)exitMushafFullscreen();});
 $('wird-audio-seek').addEventListener('input',e=>{const a=$('wird-audio');if(Number.isFinite(a.duration)&&a.duration>0)a.currentTime=(Number(e.target.value)/1000)*a.duration;});
 $('wird-audio').addEventListener('timeupdate',updateAudioProgress);
 $('wird-audio').addEventListener('loadedmetadata',updateAudioProgress);
 $('wird-audio').addEventListener('ended',()=>{if(audioMode==='ayah'&&currentAyahIndex<currentAyahs.length-1){playAyah(currentAyahIndex+1,true);return;}setPlayButton(false);$('wird-audio-status').textContent=audioMode==='surah'?'اكتملت السورة':'اكتملت الآيات';if('mediaSession'in navigator)navigator.mediaSession.playbackState='none';});
 $('wird-reciter').addEventListener('change',()=>{audioLoadSequence++;const a=$('wird-audio');a.pause();a.removeAttribute('src');a.load();$('wird-audio-title').textContent='تم تغيير القارئ';$('wird-audio-status').textContent='اضغط تشغيل لاستكمال التلاوة بالقارئ الجديد';setPlayButton(false);});$('wird-reciter-search').addEventListener('input',filterReciters);loadReciterEditions();
 $('wird-audio').addEventListener('play',()=>{setPlayButton(true);$('wird-audio-status').textContent='التلاوة تعمل الآن';updateMediaSession();});
 $('wird-audio').addEventListener('pause',()=>{setPlayButton(false);if($('wird-audio').currentTime>0)$('wird-audio-status').textContent='متوقف مؤقتًا';if('mediaSession'in navigator)navigator.mediaSession.playbackState='paused';});
 $('wird-audio').addEventListener('error',audioError);

 const s=saved();if(s.surah)current=s.surah;
 fetchSurahs();
}
const mushafThemes=[{id:'black',label:'أسود'},{id:'midnight',label:'كحلي'},{id:'paper',label:'ورقي'}];
function applyMushafTheme(id){const theme=mushafThemes.find(t=>t.id===id)||mushafThemes[0];const page=$('wird-quran-page');if(page)page.dataset.mushafTheme=theme.id;const label=$('wird-theme-name');if(label)label.textContent=theme.label;const state=saved();state.mushafTheme=theme.id;persist(state);}
function cycleMushafTheme(){const currentId=$('wird-quran-page')?.dataset.mushafTheme||'black';const index=mushafThemes.findIndex(t=>t.id===currentId);applyMushafTheme(mushafThemes[(index+1)%mushafThemes.length].id);}
function showQuran(fromPop=false){document.title='Quran | WIRD';if(!fromPop&&!quranHistoryActive){history.pushState({wirdQuran:true},'','#quran');quranHistoryActive=true;}document.querySelectorAll('.app-page').forEach(p=>{p.hidden=p.id!=='wird-quran-page';p.setAttribute('aria-hidden',p.hidden?'true':'false')});document.querySelectorAll('.side-menu-link').forEach(b=>b.classList.toggle('is-active',b.id==='wird-quran-menu-link'));window.scrollTo({top:0,behavior:'auto'});}
function showHome(fromPop=false){document.title='WIRD — Your Daily Islamic Companion';const home=document.querySelector('.app-page[data-app-page="home"]');if(!home)return;if(mushafWide)exitMushafFullscreen();document.querySelectorAll('.app-page').forEach(p=>{p.hidden=p!==home;p.setAttribute('aria-hidden',p===home?'false':'true')});document.querySelectorAll('.side-menu-link').forEach(b=>b.classList.toggle('is-active',b.dataset.menuPage==='home'));quranHistoryActive=false;if(!fromPop&&location.hash==='#quran')history.back();window.scrollTo({top:0,behavior:'auto'});}
async function fetchSurahs(){
 const select=$('wird-surah-select');select.innerHTML='<option value="">Loading surahs…</option>';
 try{
  const r=await fetch(API+'/surah',{cache:'force-cache'});if(!r.ok)throw Error('HTTP '+r.status);
  const j=await r.json();if(j.code!==200||!Array.isArray(j.data))throw Error('Invalid API response');
  surahs=j.data;renderList();const s=saved();await loadSurah(s.surah||current,false);
 }catch(e){
  select.innerHTML='<option value="">Could not load surahs — retry</option>';
  $('wird-current-meta').textContent='Check your internet connection, then reopen the Quran.';
  console.error('WIRD Quran index:',e);
 }
}
function renderList(){
 const select=$('wird-surah-select'),previous=select.value;
 select.innerHTML='<option value="">Choose Surah</option>'+surahs.map(s=>'<option value="'+s.number+'">'+s.number+' · '+esc(s.englishName)+' — '+esc(s.name.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g,''))+'</option>').join('');
 select.value=surahs.some(s=>String(s.number)===previous)?previous:(surahs.some(s=>s.number===current)?String(current):'');
}
function normalizeSurahSearch(value){return String(value||'').toLocaleLowerCase('ar').normalize('NFD').replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g,'').replace(/[أإآٱ]/g,'ا').replace(/[ىي]/g,'ي').replace(/[^\p{L}\p{N}]+/gu,'');}
const surahSearchAliases={2:['baqarah','baqara','albaqarah','albaqara'],3:['imran','aalimran','alimran'],4:['nisa','annisa','an nisa'],5:['maidah','maida','almaidah'],6:['anam','alanam'],7:['araf','alaraf'],10:['yunus','younus'],11:['hud'],12:['yusuf','yousef'],18:['kahf','alkahf'],19:['maryam','mariam'],20:['taha','ta ha'],36:['yasin','yaseen'],55:['rahman','arrahman'],56:['waqiah','waqia'],67:['mulk','almulk'],78:['naba','annaba'],112:['ikhlas','ikhlas'],113:['falaq','alfalaq'],114:['nas','annas']};
function renderSuggestions(){
 const raw=$('wird-surah-search').value.trim(),q=normalizeSurahSearch(raw),box=$('wird-surah-suggestions');
 if(!q){box.hidden=true;box.innerHTML='';return;}
 const matches=surahs.filter(s=>{const fields=[s.englishName,s.englishNameTranslation,s.name,...(surahSearchAliases[s.number]||[])].map(normalizeSurahSearch);return String(s.number)===q||fields.some(value=>value.includes(q));}).slice(0,8);
 box.innerHTML=matches.length?matches.map(s=>'<button type="button" class="wird-suggestion" data-surah="'+s.number+'"><span class="wird-suggestion-num">'+s.number+'</span><span><b>'+esc(s.englishName)+'</b><small>'+esc(s.englishNameTranslation)+'</small></span><strong lang="ar" dir="rtl">'+esc(s.name.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g,''))+'</strong></button>').join(''):'<p class="wird-no-suggestions">No matching surah</p>';
 box.hidden=false;
 box.querySelectorAll('[data-surah]').forEach(b=>b.addEventListener('click',()=>{const n=Number(b.dataset.surah);$('wird-surah-search').value='';box.hidden=true;box.innerHTML='';loadSurah(n);}));
}
function handleSearchKeys(e){
 if(e.key==='Escape'){$('wird-surah-suggestions').hidden=true;return;}
 if(e.key==='Enter'){const first=$('wird-surah-suggestions').querySelector('[data-surah]');if(first){e.preventDefault();first.click();}}
}
async function loadSurah(n){
 audioLoadSequence++;current=n;$('wird-surah-select').value=String(n);$('wird-surah-search').value='';$('wird-surah-suggestions').hidden=true;
 $('wird-current-title').textContent='جارٍ التحميل…';$('wird-verses').innerHTML='<p class="wird-loading">Loading Mushaf page…</p>';
 try{
  const r=await fetch(API+'/surah/'+n+'/quran-uthmani');if(!r.ok)throw Error('network');
  const j=await r.json();if(j.code!==200)throw Error('api');const s=j.data;
  $('wird-current-title').textContent=s.name.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g,'');
  $('wird-current-meta').textContent=s.englishName+' · '+s.numberOfAyahs+' آية';
  currentAyahs=s.ayahs||[];const groups=new Map();
  currentAyahs.forEach(a=>{const p=a.page||1;if(!groups.has(p))groups.set(p,[]);groups.get(p).push(a);});
  mushafPages=[...groups.entries()].map(([page,ayahs])=>({page,ayahs}));mushafPageIndex=0;renderMushafPage();
  const state=saved();state.surah=n;persist(state);
  $('wird-audio-title').textContent=s.englishName+' · '+$('wird-reciter').selectedOptions[0].textContent;$('wird-audio-status').textContent='جاهز للتشغيل';
  currentAyahIndex=0;currentAyahTimings=[];setAudioMode('surah');const audio=$('wird-audio');audio.pause();audio.removeAttribute('src');audio.load();$('wird-play-audio').innerHTML='<span>▶</span>';$('wird-audio-current').textContent='اضغط على آية أو تشغيل';$('wird-audio-seek').value='0';$('wird-audio-elapsed').textContent='0:00';$('wird-audio-duration').textContent='0:00';
 }catch{$('wird-verses').innerHTML='<p class="wird-empty">Unable to load this Surah. Please retry when online.</p>'}
}
function getAyahBookmarks(){const state=saved();return new Set(Array.isArray(state.ayahBookmarks)?state.ayahBookmarks:[]);}
function toggleAyahBookmark(index){const ayah=currentAyahs[index];if(!ayah)return;const key=current+':'+ayah.numberInSurah,marks=getAyahBookmarks();if(marks.has(key))marks.delete(key);else marks.add(key);const state=saved();state.ayahBookmarks=[...marks];persist(state);renderMushafPage();}
function renderMushafPage(direction='none'){
 const frame=document.querySelector('#wird-quran-page .wird-mushaf-frame');if(frame&&direction!=='none'&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){frame.classList.remove('wird-page-turn-next','wird-page-turn-prev');void frame.offsetWidth;frame.classList.add(direction==='next'?'wird-page-turn-next':'wird-page-turn-prev');window.setTimeout(()=>frame.classList.remove('wird-page-turn-next','wird-page-turn-prev'),190);}
 const page=mushafPages[mushafPageIndex];if(!page)return;const marks=getAyahBookmarks();
 $('wird-verses').innerHTML=page.ayahs.map(a=>{const i=currentAyahs.indexOf(a),marked=marks.has(current+':'+a.numberInSurah);return '<span class="wird-ayah-wrap'+(marked?' is-bookmarked':'')+'"><span class="wird-ayah-text'+(i===currentAyahIndex?' is-playing':'')+'" data-ayah-index="'+i+'" role="button" tabindex="0" lang="ar" dir="rtl" aria-label="تشغيل الآية '+a.numberInSurah+'">'+esc(a.text)+' <span class="wird-ayah-num">'+a.numberInSurah+'</span></span><button type="button" class="wird-ayah-bookmark" data-bookmark-index="'+i+'" aria-label="'+(marked?'إزالة علامة الآية ':'حفظ علامة الآية ')+a.numberInSurah+'" aria-pressed="'+marked+'" title="'+(marked?'إزالة العلامة':'حفظ الآية')+'">'+(marked?'★':'☆')+'</button></span>';}).join('');
 $('wird-verses').querySelectorAll('[data-ayah-index]').forEach(b=>{b.addEventListener('click',()=>playAyah(Number(b.dataset.ayahIndex)));b.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();playAyah(Number(b.dataset.ayahIndex));}});});
 $('wird-verses').querySelectorAll('[data-bookmark-index]').forEach(b=>b.addEventListener('click',()=>toggleAyahBookmark(Number(b.dataset.bookmarkIndex))));
 $('wird-page-number').textContent='صفحة '+page.page+' · '+(mushafPageIndex+1)+' / '+mushafPages.length;$('wird-mushaf-juz').textContent='الجزء '+(page.ayahs[0]?.juz||'—');$('wird-page-prev').disabled=mushafPageIndex===0;$('wird-page-next').disabled=mushafPageIndex===mushafPages.length-1;if(mushafWide)requestAnimationFrame(fitMushafPage);
}
function setPlayButton(playing){const b=$('wird-play-audio');if(!b)return;b.innerHTML=playing?'<span class="pause-mark" aria-hidden="true"></span>':'<span class="play-mark" aria-hidden="true"></span>';b.classList.toggle('is-playing',playing);b.setAttribute('aria-label',playing?'إيقاف مؤقت':'تشغيل');b.title=playing?'إيقاف مؤقت':'تشغيل';}
function setAudioMode(mode){if(mode===audioMode)return;audioMode=mode;currentAyahTimings=[];audioLoadSequence++;const a=$('wird-audio');a.pause();a.removeAttribute('src');a.load();$('wird-mode-ayah').classList.toggle('is-active',mode==='ayah');$('wird-mode-surah').classList.toggle('is-active',mode==='surah');$('wird-mode-ayah').setAttribute('aria-pressed',String(mode==='ayah'));$('wird-mode-surah').setAttribute('aria-pressed',String(mode==='surah'));$('wird-audio-prev').title=mode==='surah'?'السورة السابقة':'الآية السابقة';$('wird-audio-next').title=mode==='surah'?'السورة التالية':'الآية التالية';$('wird-audio-current').textContent=mode==='surah'?'السورة كاملة':'الآية '+(currentAyahIndex+1)+' من '+currentAyahs.length;populateReciterOptions($('wird-reciter').value);setPlayButton(false);$('wird-audio-status').textContent=mode==='surah'?'اختار قارئًا لتشغيل السورة كاملة':'اختار قارئًا يدعم التلاوة آية بآية';}
function syncMushafFullscreen(){const page=$('wird-quran-page');if(!page)return;mushafWide=!!(document.fullscreenElement===page||page.classList.contains('wird-mushaf-wide')&&!document.fullscreenElement);page.classList.toggle('wird-mushaf-wide',mushafWide);const b=$('wird-mushaf-wide'),x=$('wird-mushaf-exit');if(b){b.setAttribute('aria-pressed',String(mushafWide));b.textContent=mushafWide?'⛶ عرض عادي':'⛶ تكبير';b.title=mushafWide?'عرض عادي':'ملء الشاشة';}if(x)x.hidden=!mushafWide;if(mushafWide)requestAnimationFrame(fitMushafPage);}
async function toggleMushafFullscreen(){const page=$('wird-quran-page');if(!page)return;if(mushafWide){exitMushafFullscreen();return;}mushafWide=true;page.classList.add('wird-mushaf-wide');syncMushafFullscreen();try{if(page.requestFullscreen)await page.requestFullscreen();}catch(e){/* fixed viewport fallback */}requestAnimationFrame(fitMushafPage);}
async function exitMushafFullscreen(){const page=$('wird-quran-page');if(document.fullscreenElement===page){try{await document.exitFullscreen();}catch(e){}}mushafWide=false;page?.classList.remove('wird-mushaf-wide');syncMushafFullscreen();}
function setMushafZoom(value){mushafZoom=value;const frame=document.querySelector('#wird-quran-page .wird-mushaf-frame');if(frame)frame.style.setProperty('--mushaf-zoom',String(value));$('wird-zoom-label').textContent=Math.round(value*100)+'%';if(mushafWide)fitMushafPage();}
function fitMushafPage(){const verses=$('wird-verses');if(!verses||!mushafWide)return;const baseSize=25*mushafZoom;verses.style.setProperty('--mushaf-font-size',baseSize+'px');verses.style.setProperty('--mushaf-line-height','1.8');let size=baseSize;for(let n=0;n<8&&verses.scrollHeight>verses.clientHeight+2;n++){size*=.94;verses.style.setProperty('--mushaf-font-size',size+'px');verses.style.setProperty('--mushaf-line-height','1.72');}}
async function resolveTimedChapter(){
 const key=$('wird-reciter').value+'|'+current;if(timedAudioCache[key])return timedAudioCache[key];
 const name=$('wird-reciter').selectedOptions[0]?.textContent||'';
 const find=await fetch('https://api.mp3quran.net/v4/reciters?q='+encodeURIComponent(name),{cache:'force-cache'});if(!find.ok)throw Error('reciter search');
 const found=(await find.json()).data||[];if(!found.length)throw Error('no timed reciter');
 const reciter=found[0].code;
 const list=await fetch('https://api.mp3quran.net/v4/recitations?reciter='+encodeURIComponent(reciter)+'&has=ayah_timings&surah='+current+'&limit=100',{cache:'force-cache'});if(!list.ok)throw Error('timed recitations');
 const recitations=(await list.json()).data||[];if(!recitations.length)throw Error('no timed recitation');
 const selected=recitations.find(x=>(x.riwayahs||[]).some(r=>r.code==='hafs_an_asim'))||recitations[0];
 const code=selected.code;if(!code)throw Error('missing recitation code');
 const [fileRes,timingRes]=await Promise.all([
  fetch('https://api.mp3quran.net/v4/recitations/'+code+'/surahs/'+current,{cache:'force-cache'}),
  fetch('https://api.mp3quran.net/v4/recitations/'+code+'/surahs/'+current+'/ayah-timings',{cache:'force-cache'})
 ]);
 if(!fileRes.ok||!timingRes.ok)throw Error('audio timing unavailable');
 const fileData=(await fileRes.json()).data,timingData=(await timingRes.json()).data;
 const audioUrl=fileData?.files?.original?.url,rows=(timingData?.ayahs||[]).filter(row=>Array.isArray(row)&&row.length>=3&&row[0]>0).sort((a,b)=>a[1]-b[1]);
 if(!audioUrl||!rows.length)throw Error('incomplete timings');
 const result={audioUrl,rows,reciterCode:reciter,recitationCode:code};timedAudioCache[key]=result;return result;
}
async function playWholeSurah(){
 if(!currentAyahs.length)return;const a=$('wird-audio'),surah=surahs.find(s=>s.number===current);currentAyahTimings=[];currentAyahIndex=0;
 $('wird-audio-title').textContent=(surah?.englishName||'Surah')+' · '+$('wird-reciter').selectedOptions[0].textContent;$('wird-audio-current').textContent='السورة كاملة';$('wird-audio-status').textContent='جارٍ تجهيز التلاوة المتزامنة…';setPlayButton(false);
 try{
  const timed=await resolveTimedChapter();currentAyahTimings=timed.rows;
  if(a.src!==timed.audioUrl){a.pause();a.src=timed.audioUrl;a.load();}
  await a.play();setPlayButton(true);$('wird-audio-status').textContent='تلاوة كاملة مع تمييز الآيات';updateMediaSession();syncTimedAyah();
 }catch(timingError){
  currentAyahTimings=[];
  const reciter=$('wird-reciter').value;
  const bitrate=surahAudioBitrates[reciter];if(!bitrate)throw Error('No verified full-surah audio for this reciter');const fallback='https://cdn.islamic.network/quran/audio-surah/'+bitrate+'/'+encodeURIComponent(reciter)+'/'+current+'.mp3';
  try{
   if(a.src!==fallback){a.pause();a.src=fallback;a.load();}
   await a.play();
   setPlayButton(true);
   $('wird-audio-status').textContent='السورة كاملة · لا تتوفر توقيتات موثقة لتمييز الآيات لهذا القارئ';
   updateMediaSession();
  }catch(audioFailure){
   setPlayButton(false);
   $('wird-audio-status').textContent='تعذر تشغيل السورة بهذا القارئ. جرّب قارئًا آخر.';
   console.warn('WIRD full-surah audio:',timingError,audioFailure);
  }
 }
}
async function switchSurah(delta){const wasPlaying=!$('wird-audio').paused;const target=Math.max(1,Math.min(114,current+delta));if(target===current)return;await loadSurah(target);if(current===target&&wasPlaying)playWholeSurah();}
function formatTime(value){if(!Number.isFinite(value)||value<0)return '0:00';const m=Math.floor(value/60),s=Math.floor(value%60);return m+':'+String(s).padStart(2,'0');}
function updateAudioProgress(){
 const a=$('wird-audio'),seek=$('wird-audio-seek');if(!a||!seek)return;
 const duration=Number.isFinite(a.duration)?a.duration:0;
 $('wird-audio-elapsed').textContent=formatTime(a.currentTime);
 $('wird-audio-duration').textContent=formatTime(duration);
 seek.value=duration?String(Math.round(a.currentTime/duration*1000)):'0';
 if(audioMode==='surah'&&currentAyahTimings.length)syncTimedAyah();
}
function syncTimedAyah(){
 const a=$('wird-audio'),time=a.currentTime*1000,rows=currentAyahTimings;let lo=0,hi=rows.length-1,found=-1;
 while(lo<=hi){const mid=(lo+hi)>>1,row=rows[mid];if(time<row[1])hi=mid-1;else if(time>=row[2])lo=mid+1;else{found=mid;break;}}
 if(found<0)return;const nextIndex=rows[found][0]-1;if(nextIndex<0||nextIndex>=currentAyahs.length||nextIndex===currentAyahIndex)return;
 currentAyahIndex=nextIndex;const pageIndex=mushafPages.findIndex(p=>p.ayahs.includes(currentAyahs[nextIndex]));
 if(pageIndex>=0&&pageIndex!==mushafPageIndex){mushafPageIndex=pageIndex;renderMushafPage();}
 else{const old=document.querySelector('.wird-ayah-text.is-playing');if(old)old.classList.remove('is-playing');const active=document.querySelector('.wird-ayah-text[data-ayah-index="'+nextIndex+'"]');if(active)active.classList.add('is-playing');}
 $('wird-audio-current').textContent='الآية '+currentAyahs[nextIndex].numberInSurah+' من '+currentAyahs.length;
}
function audioError(){
 $('wird-audio-title').textContent=audioMode==='surah'?'تعذر تحميل ملف السورة كاملة':'تعذر تحميل الآية الصوتية';
 $('wird-audio-status').textContent='جرّب قارئًا آخر أو تحقق من اتصال الإنترنت';
 setPlayButton(false);
}
async function getAyahAudioUrl(surahNumber,reciter,ayahNumber){
 const ayah=currentAyahs.find(item=>item.numberInSurah===ayahNumber),bitrate=ayahAudioBitrates[reciter];
 if(!ayah?.number||!bitrate)throw Error('This reciter has no verified ayah-by-ayah audio');
 return 'https://cdn.islamic.network/quran/audio/'+bitrate+'/'+encodeURIComponent(reciter)+'/'+ayah.number+'.mp3';
}
async function playAyah(index,keepMode=false){
 if(!currentAyahs.length)return;
 currentAyahTimings=[];
 if(!keepMode&&audioMode!=='ayah')setAudioMode('ayah');
 const requestId=++audioLoadSequence;
 currentAyahIndex=Math.max(0,Math.min(index,currentAyahs.length-1));
 const ayah=currentAyahs[currentAyahIndex],reciter=$('wird-reciter').value,a=$('wird-audio'),surahNumber=current;
 const pageIndex=mushafPages.findIndex(p=>p.ayahs.includes(ayah));if(pageIndex>=0&&pageIndex!==mushafPageIndex){mushafPageIndex=pageIndex;renderMushafPage();}
 const surah=surahs.find(s=>s.number===current);
 $('wird-audio-title').textContent=(surah?.englishName||'Surah')+' · '+$('wird-reciter').selectedOptions[0].textContent;
 $('wird-audio-current').textContent='الآية '+ayah.numberInSurah+' من '+currentAyahs.length;
 $('wird-audio-status').textContent='جارٍ تحميل التلاوة…';
 document.querySelectorAll('.wird-ayah-text.is-playing').forEach(el=>el.classList.remove('is-playing'));
 const active=document.querySelector('.wird-ayah-text[data-ayah-index="'+currentAyahIndex+'"]');if(active)active.classList.add('is-playing');
 try{
  const src=await getAyahAudioUrl(surahNumber,reciter,ayah.numberInSurah);
  if(requestId!==audioLoadSequence||current!==surahNumber||$('wird-reciter').value!==reciter)return;
  if(a.src!==src){a.pause();a.src=src;a.load();}
  await a.play();
  if(requestId===audioLoadSequence){setPlayButton(true);$('wird-audio-status').textContent='التلاوة تعمل الآن';updateMediaSession();}
 }catch(error){if(requestId===audioLoadSequence){console.warn('WIRD ayah audio:',error);audioError();}}
}
function populateReciterOptions(preferred){const select=$('wird-reciter');if(!select)return;const rows=reciterCatalog.filter(row=>audioMode==='ayah'?row.ayahBitrate:row.surahBitrate).sort((a,b)=>a.name.localeCompare(b.name,'ar'));select.innerHTML=rows.map(row=>'<option value="'+esc(row.id)+'">'+esc(row.name)+'</option>').join('');const target=rows.some(row=>row.id===preferred)?preferred:(rows.some(row=>row.id==='ar.alafasy')?'ar.alafasy':rows[0]?.id);if(target)select.value=target;ayahAudioBitrates=Object.fromEntries(rows.filter(row=>row.ayahBitrate).map(row=>[row.id,row.ayahBitrate]));surahAudioBitrates=Object.fromEntries(rows.filter(row=>row.surahBitrate).map(row=>[row.id,row.surahBitrate]));const note=$('wird-reciter-capability');if(note)note.textContent=rows.length+' قارئ متاح · '+(audioMode==='ayah'?'آية بآية':'السورة كاملة');filterReciters();}
async function loadReciterEditions(){const previous=$('wird-reciter')?.value;reciterCatalog=RECITER_CATALOG_DATA;populateReciterOptions(previous||'ar.alafasy');}
function filterReciters(){const q=($('wird-reciter-search')?.value||'').trim().toLocaleLowerCase('ar'),select=$('wird-reciter');if(!select)return;[...select.options].forEach(o=>{o.hidden=!!q&&!o.textContent.toLocaleLowerCase('ar').includes(q)&&!o.value.toLowerCase().includes(q);});if(select.selectedOptions[0]?.hidden){const first=[...select.options].find(o=>!o.hidden);if(first)select.value=first.value;}}

function updateMediaSession(){
 if(!('mediaSession'in navigator))return;
 const title=$('wird-current-title')?.textContent||'القرآن الكريم',reciter=$('wird-reciter')?.selectedOptions[0]?.textContent||'';
 try{navigator.mediaSession.metadata=new MediaMetadata({title,artist:reciter,album:'القرآن الكريم'});}catch(e){}
 navigator.mediaSession.playbackState='playing';
 try{
  navigator.mediaSession.setActionHandler('play',()=> $('wird-audio').play());
  navigator.mediaSession.setActionHandler('pause',()=> $('wird-audio').pause());
  navigator.mediaSession.setActionHandler('previoustrack',()=>{if(audioMode==='surah')switchSurah(-1);else playAyah(Math.max(0,currentAyahIndex-1));});
  navigator.mediaSession.setActionHandler('nexttrack',()=>{if(audioMode==='surah')switchSurah(1);else if(currentAyahIndex<currentAyahs.length-1)playAyah(currentAyahIndex+1);});
 }catch(e){}
}
document.addEventListener('prayer-times-pages-built',mount,{once:true});if(document.getElementById('main-content')?.dataset.pagesBuilt==='true')mount();
})();