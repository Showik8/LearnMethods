'use strict';
const D = window.METHOD;
const $ = (s, root = document) => root.querySelector(s);
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid = () => globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
const clone = v => JSON.parse(JSON.stringify(v));
const icons = {
 model:'<rect x="3" y="3" width="6" height="6" rx="1"/><rect x="15" y="15" width="6" height="6" rx="1"/><rect x="3" y="15" width="6" height="6" rx="1"/><path d="M6 9v6m3-9h9v9M9 18h6"/>',
 planner:'<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M8 3v4m8-4v4M4 11h16m-11 4h2m3 0h2m-7 3h2"/>',
 pitch:'<rect x="2" y="5" width="20" height="14" rx="1"/><path d="M12 5v14M2 9h4v6H2m20-6h-4v6h4"/><circle cx="12" cy="12" r="3"/>',
 book:'<path d="M12 5c-3-2-7-2-10-1v15c4-1 7 0 10 2 3-2 6-3 10-2V4c-3-1-7-1-10 1v16"/>',
 check:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="m8 11 3 3 5-5M8 18h8"/>',
 folder:'<path d="M3 7V5a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z"/>',
 ball:'<circle cx="12" cy="12" r="9"/><path d="m12 8 4 3-2 5h-4l-2-5 4-3Zm0 0V3m4 8 4-2m-6 7 3 4m-7-5-3 4m1-9L4 8"/>',
 shield:'<path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6l8-3Z"/><path d="m8 12 3 3 5-6"/>',
 transition:'<path d="M4 8h16m-4-4 4 4-4 4M20 16H4m4-4-4 4 4 4"/>',
 search:'<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/>',
 bulb:'<path d="M9 18h6m-5 3h4M8 14a6 6 0 1 1 8 0c-1 1-1 2-1 2H9s0-1-1-2Z"/>',
 plus:'<path d="M12 4v16M4 12h16"/>', close:'<path d="m6 6 12 12M6 18 18 6"/>',
 edit:'<path d="m4 16-1 5 5-1L20 8l-4-4L4 16Zm9-9 4 4"/>',
 trash:'<path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7"/>',
 up:'<path d="m6 14 6-6 6 6"/>',down:'<path d="m6 10 6 6 6-6"/>',
 move:'<path d="M12 3v18M3 12h18m-6-6-3-3-3 3m6 12-3 3-3-3M6 9l-3 3 3 3m12-6 3 3-3 3"/>',
 line:'<path d="m3 20 17-16m-7 0h7v7"/>',undo:'<path d="M4 10h10a6 6 0 0 1 0 12M4 10l5-5M4 10l5 5"/>',print:'<path d="M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6z"/>',
 sheet:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 4v6M15 4v6M8 14h8M8 17h5"/>',
 image:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="m21 15-5-5-8 8"/>',
 eye:'<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.5"/>'
};
const icon = name => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${icons[name] || icons.model}</svg>`;
const navs = [['sheet','სავარჯიშო კონსპექტი','sheet'],['model','სათამაშო მოდელი','model'],['planner','სესიის დამგეგმავი','planner'],['board','ტაქტიკური დაფა','pitch'],['method','მეთოდოლოგია','book'],['review','სესიის შეფასება','check'],['library','ჩემი სესიები','folder']];
const KEY = 'metodi.workspace.v1';
const EQUIPMENT_PRESETS = ['კარები','ნიშნულები','გადასაცმელები','ბურთები','მანეკენები','დგარები','ბარიერები'];
const DEFAULT_BLOCK_DESC = 'ახსნა:\nწესები:\n• \nსივრცე:\nდრო:';
const blankModel = () => ({phase:'attack',principle:null,subs:[],micros:[],links:{}});
const exampleModel = () => ({phase:'attack',principle:'p1',subs:['attack-s1','attack-s3'],micros:['attack-m2','attack-m3','attack-m7'],links:{'attack-m2':'attack-s1','attack-m3':'attack-s1','attack-m7':'attack-s3'}});
function blankSheet(example=false) {
 return {
  logo:'',
  coach:example?'მთავარი მწვრთნელი, ასისტენტი':'',
  players:example?'2 GK + 20':'',
  location:example?'სავარჯიშო ბაზა':'',
  equipment:example?'კარები, ნიშნულები, გადასაცმელები, ბურთები, მანეკენები':'',
  goal:example?'მაღალი პრესინგი (1-4-4-2) v შეტევის აგება (1-4-3-3)':'',
  phase:'attack',
  principle:example?'p1':'',
  subs:example?['attack-s1','attack-s3']:[],
  micros:example?['attack-m2','attack-m3','attack-m7']:[],
  highlightMicro:example?'attack-m2':'',
  tactics:example?'რონდო 4v2 | პოზ. თამაში 4v4+3 | სიტ. თამაში მეკ.+7v6 | ორმხრივი თამაში 10v10':'',
  fitness:example?'დინამიური მოთელვა, კოორდინაცია + 1v1':'',
  who:example?'ბურთიანი გუნდი':'',
  what:example?'კონსტრუქციის ზონის კონტროლი — თამაშის საიმედო აგება':'',
  where:example?'A და B ზონა':'',
  when:example?'შეტევის დაწყება მეკარიდან':'',
  how:example?'მიღება-გასწორება, კორპუსის პოზიცია, გახსნა':'',
  blocks:example?[
   {id:uid(),title:"რონდო 4v2 → 4v2 2x3'",desc:'ახსნა: ბურთის ფლობა და გადაცემის ხაზების შექმნა\nწესები:\n• I სერია - თავისუფალი შეხება\n• II სერია - 2 შეხება\n• 10 პასი = 1 ქულა\nსივრცე: 14 × 14 მ\nდრო: 2 × 3 წთ',image:'',boardExerciseId:''},
   {id:uid(),title:"პოზიციური თამაში 4v4+3 2x8'",desc:'ახსნა: მოთამაშეები 2 გუნდად + 3 ნეიტრალური\nწესები:\n• I სერია - თავისუფალი შეხება\n• II სერია - 2 შეხება\n• ზედიზედ 5 ერთი შეხება = 1 ქულა\nსივრცე: 30 × 25 მ\nდრო: 2 × 8 წთ',image:'',boardExerciseId:''},
   {id:uid(),title:"სათამაშო ფორმა 1 · მეკ.+7v6 2x10'",desc:'ახსნა: შეტევის დაწყება მეკარიდან მაღალი პრესინგის წინააღმდეგ\nწესები:\n• თამაშგარე მოქმედებს\n• სწრაფი გადართვა დაკარგვის შემდეგ\nსივრცე: 50 × 40 მ\nდრო: 2 × 10 წთ',image:'',boardExerciseId:''},
   {id:uid(),title:"სათამაშო ფორმა 2 · 10v10 2x8'",desc:'ახსნა: ორმხრივი თამაში თამაშის წესებით\nწესები:\n• ყურადღება გახსნის ხაზებზე\n• რიტმის ცვლა შეტევისას\nსივრცე: სრული მოედანი\nდრო: 2 × 8 წთ',image:'',boardExerciseId:''}
  ]:Array.from({length:4},()=>({id:uid(),title:'',desc:DEFAULT_BLOCK_DESC,image:'',boardExerciseId:''}))
 };
}
function presetBoard(kind='build') {
 const positions = kind==='rondo' ? [['home',270,170],['home',700,170],['home',270,460],['home',700,460],['away',440,290],['away',560,350]] : [['home',100,310],['home',240,180],['home',240,440],['home',360,90],['home',360,530],['home',430,310],['home',600,190],['home',600,440],['away',370,215],['away',370,400],['away',520,310],['away',670,100],['away',670,520],['away',750,310]];
 let counts={home:0,away:0};
 return {pieces:[...positions.map(([type,x,y])=>({id:uid(),type,x,y,label:String(++counts[type])})),{id:uid(),type:'ball',x:145,y:320,label:''}],lines:[],zones:true,lanes:false};
}
function newExercise(title='ახალი სავარჯიშო',extra={}) {
 return {id:uid(),title,stage:'main',minutes:15,format:'სიტუაციური თამაში',game:false,players:14,width:50,length:40,resistance:2,sets:3,work:4,rest:1,model:blankModel(),questions:{who:'',what:'',where:'',when:'',how:'',why:''},primary:'',secondary:'',opponent:'',opponentSecondary:'',simplify:'',progress:'',notes:'',board:{pieces:[],lines:[],zones:true,lanes:false},...extra};
}
function newSession(example=false) {
 const s={id:uid(),title:example?'შეტევის აგება და პროგრესია':'ახალი სავარჯიშო სესია',team:'U17',date:new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Tbilisi'}),target:90,exercises:[],ratings:{},checks:{},reflection:{positive:'',negative:'',next:''},sheet:blankSheet(example),created:new Date().toISOString()};
 if(example){
 const common={model:exampleModel(),questions:{who:'მეკარე, მცველები და ნახევარმცველები',what:'თამაშის საიმედო აგება და გადაცემის ხაზების შექმნა',where:'A და B ზონა',when:'შეტევის დაწყება მეკარიდან',how:'გახსნა, ღია კორპუსით მიღება და გადაცემის ხაზის შეთავაზება',why:'პირველი პრესინგის ხაზის გადალახვა ბურთის შენარჩუნებით'},primary:'თამაშის საიმედო აგება',opponent:'შეტევის მიმართულების მიცემა და პრესინგი',simplify:'გაზარდე სივრცე ან შეამცირე წინააღმდეგობა.',progress:'შეამცირე დრო ან დაამატე აქტიური მოწინააღმდეგე.',notes:'საწყისი, რედაქტირებადი მაგალითი. ხანგრძლივობა და პირობები მწვრთნელმა უნდა მოარგოს გუნდს.'};
 s.exercises=[
 newExercise('ბურთით აქტივაცია',{...clone(common),stage:'warm',minutes:15,format:'ბურთით სავარჯიშო',players:16,resistance:0,board:presetBoard('rondo')}),
 newExercise('რონდო · 4 v 2',{...clone(common),stage:'intro',minutes:8,sets:2,work:3,rest:1,format:'რონდო',players:6,width:14,length:14,resistance:2,board:presetBoard('rondo')}),
 newExercise('პოზიციური თამაში · 4 v 4 + 3',{...clone(common),minutes:22,format:'პოზიციური თამაში',players:11,width:30,length:25,resistance:3,board:{pieces:[...Array.from({length:4},(_,i)=>({id:uid(),type:'home',x:250+i*150,y:i%2?470:150,label:String(i+1)})),...Array.from({length:4},(_,i)=>({id:uid(),type:'away',x:300+i*130,y:i%2?370:250,label:String(i+1)})),...Array.from({length:3},(_,i)=>({id:uid(),type:'neutral',x:180+i*310,y:310,label:String(i+1)})),{id:uid(),type:'ball',x:280,y:180,label:''}],lines:[],zones:true,lanes:false}}),
 newExercise('შეტევის დაწყება · მეკ.+7 v 6',{...clone(common),minutes:37,game:true,players:14,resistance:3,board:presetBoard(),notes:'შეტევის დაწყების მაგალითზე ადაპტაცია (PDF, გვ. 36). აქ მეკარე ცალკე ითვლება: სულ 14 მოთამაშე. სათამაშო ფორმისთვის გამოიყენე დიდი კარი, მეკარე და თამაშის წესები.'}),
 newExercise('აღდგენა და შეჯამება',{...clone(common),stage:'cool',minutes:8,sets:1,work:8,rest:0,format:'აღდგენა',players:16,resistance:0,notes:'ძუნძული, მოდუნება და სესიის განხილვა.',board:{pieces:[],lines:[],zones:true,lanes:false}})
 ];
 s.sheet.blocks[0].boardExerciseId=s.exercises[1].id;
 s.sheet.blocks[1].boardExerciseId=s.exercises[2].id;
 s.sheet.blocks[2].boardExerciseId=s.exercises[3].id;
 s.sheet.blocks[3].boardExerciseId=s.exercises[0].id;
 }
 return s;
}
function validModel(m) {
 const p=D.phases.find(p=>p.id===m?.phase);
 return !!p && (m.principle===null || p.principles.some(v=>v.id===m.principle)) && Array.isArray(m.subs) && m.subs.length<=3 && new Set(m.subs).size===m.subs.length && m.subs.every(id=>p.subs.some(v=>v.id===id)) && Array.isArray(m.micros) && m.micros.length<=4 && new Set(m.micros).size===m.micros.length && m.micros.every(id=>p.micros.some(v=>v.id===id)) && m.links && typeof m.links==='object' && !Array.isArray(m.links) && Object.entries(m.links).every(([k,v])=>m.micros.includes(k) && (v===''||m.subs.includes(v))) && (m.principle!==null || (!m.subs.length&&!m.micros.length));
}
const bounded=(v,min,max)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
const str=v=>typeof v==='string'&&v.length<=12000;
const safeId=v=>typeof v==='string'&&/^[A-Za-z0-9_-]{1,100}$/.test(v);
function validBoard(b) {
 return b && typeof b.zones==='boolean'&&typeof b.lanes==='boolean'&&Array.isArray(b.pieces)&&b.pieces.length<=100&&new Set(b.pieces.map(p=>p?.id)).size===b.pieces.length&&b.pieces.every(p=>p&&safeId(p.id)&&['home','away','neutral','ball','cone'].includes(p.type)&&bounded(p.x,20,980)&&bounded(p.y,20,600)&&str(p.label))&&Array.isArray(b.lines)&&b.lines.length<=100&&b.lines.every(l=>l&&safeId(l.id)&&['x1','x2'].every(k=>bounded(l[k],20,980))&&['y1','y2'].every(k=>bounded(l[k],20,600)));
}
const safeImage=v=>v===''||(typeof v==='string'&&v.length<=650000&&/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(v));
function validSheet(sh) {
 if(!sh||typeof sh!=='object'||Array.isArray(sh))return false;
 const p=D.phases.find(v=>v.id===sh.phase);
 if(!p)return false;
 const textKeys=['coach','players','location','equipment','goal','tactics','fitness','who','what','where','when','how'];
 return safeImage(sh.logo)&&textKeys.every(k=>str(sh[k]))&&(sh.principle===''||p.principles.some(v=>v.id===sh.principle))&&Array.isArray(sh.subs)&&sh.subs.length<=10&&new Set(sh.subs).size===sh.subs.length&&sh.subs.every(id=>p.subs.some(v=>v.id===id))&&Array.isArray(sh.micros)&&sh.micros.length<=10&&new Set(sh.micros).size===sh.micros.length&&sh.micros.every(id=>p.micros.some(v=>v.id===id))&&(sh.highlightMicro===''||sh.micros.includes(sh.highlightMicro))&&Array.isArray(sh.blocks)&&sh.blocks.length>=1&&sh.blocks.length<=6&&new Set(sh.blocks.map(b=>b?.id)).size===sh.blocks.length&&sh.blocks.every(b=>b&&safeId(b.id)&&str(b.title)&&str(b.desc)&&safeImage(b.image)&&(b.boardExerciseId===''||safeId(b.boardExerciseId)));
}
function validSavedSheet(rec) {
 return rec && safeId(rec.id) && str(rec.name) && str(rec.date) && str(rec.updated) && validSheet(rec.data);
}
function validSession(s) {
 return s && safeId(s.id)&&str(s.title)&&str(s.team)&&str(s.date)&&bounded(s.target,1,600)&&Array.isArray(s.exercises)&&s.exercises.length<=50&&new Set(s.exercises.map(e=>e?.id)).size===s.exercises.length&&s.exercises.every(e=>e&&safeId(e.id)&&str(e.title)&&D.stages.some(v=>v.id===e.stage)&&D.formats.includes(e.format)&&bounded(e.minutes,1,180)&&bounded(e.players,1,50)&&bounded(e.width,5,120)&&bounded(e.length,5,120)&&bounded(e.resistance,0,3)&&Number.isInteger(e.resistance)&&bounded(e.sets,1,30)&&bounded(e.work,1,60)&&bounded(e.rest,0,30)&&typeof e.game==='boolean'&&validModel(e.model)&&validBoard(e.board)&&e.questions&&D.questions.every(([k])=>str(e.questions[k]))&&['primary','secondary','opponent','opponentSecondary','simplify','progress','notes'].every(k=>str(e[k])))&&s.ratings&&typeof s.ratings==='object'&&Object.entries(s.ratings).every(([k,v])=>/^[0-5]$/.test(k)&&bounded(v,1,5))&&s.checks&&typeof s.checks==='object'&&Object.entries(s.checks).every(([k,v])=>/^\d+-\d+$/.test(k)&&typeof v==='boolean')&&s.reflection&&['positive','negative','next'].every(k=>str(s.reflection[k]))&&(s.sheet===undefined||validSheet(s.sheet));
}
let store, storageError='';
try { const raw=localStorage.getItem(KEY); if(raw){const candidate=JSON.parse(raw); if(!candidate||candidate.version!==1||!validSession(candidate.session)||!Array.isArray(candidate.saved)||!candidate.saved.every(validSession)||(candidate.sheets!==undefined&&(!Array.isArray(candidate.sheets)||candidate.sheets.length>100||!candidate.sheets.every(validSavedSheet))))throw Error('Invalid data');store=candidate;} } catch(e){storageError='შენახული მონაცემები ვერ ჩაიტვირთა. ავტომატური შენახვა შეჩერებულია; არსებული ჩანაწერი ხელუხლებელია.';}
store ||= {version:1,session:newSession(true),saved:[],sheets:[]};
store.sheets ||= [];
let state={view:'model',sheetMode:'edit',editingSheetId:null,sheetQuery:'',uploadTarget:null,active:store.session.exercises[2]?.id||store.session.exercises[0]?.id||null,phase:(store.session.exercises[2]||store.session.exercises[0])?.model.phase||'attack',query:'',tool:'move',piece:null,lineStart:null,undo:[],presentation:null};
function currentSheet(){if(!store.session.sheet)store.session.sheet=blankSheet(false);return store.session.sheet;}
function savedSheets(){if(!Array.isArray(store.sheets))store.sheets=[];return store.sheets;}
function sheetTitleOf(sh){return sh.goal.trim()||sh.tactics.trim()||sh.coach.trim()||'სავარჯიშო კონსპექტი';}
function saveCurrentSheet(asNew=false){
 const sh=currentSheet(),list=savedSheets();
 const existing=!asNew&&state.editingSheetId?list.find(x=>x.id===state.editingSheetId):null;
 if(existing){
  existing.name=sheetTitleOf(sh);existing.date=store.session.date;existing.updated=new Date().toISOString();existing.data=clone(sh);
  save();render();toast('კონსპექტი განახლებულია ბიბლიოთეკაში.');return;
 }
 if(list.length>=100){toast('ბიბლიოთეკაში მაქსიმუმ 100 შენახული კონსპექტია.');return;}
 const copy=clone(sh);copy.blocks.forEach(b=>{b.id=uid();});
 const rec={id:uid(),name:sheetTitleOf(sh),date:store.session.date,updated:new Date().toISOString(),data:copy};
 list.unshift(rec);state.editingSheetId=rec.id;save();render();toast('კონსპექტი შენახულია ბიბლიოთეკაში.');
}
function openSavedSheet(id,mode='edit'){
 const rec=savedSheets().find(x=>x.id===id);if(!rec)return;
 store.session.sheet=clone(rec.data);
 if(rec.date)store.session.date=rec.date;
 state.editingSheetId=rec.id;state.sheetMode=mode;save();render();
}
let toastTimer;
function toast(message) { $('#toast').textContent=message;$('#toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),3800); }
function save() {
 if(storageError){$('#save-status').textContent='არ არის შენახული — გამოიყენე ექსპორტი';return;}
 try{localStorage.setItem(KEY,JSON.stringify(store));$('#save-status').textContent='შენახულია ამ ბრაუზერში';}catch(e){$('#save-status').textContent='შენახვა ვერ მოხერხდა';toast('ბრაუზერში შენახვა ვერ მოხერხდა. გამოიყენე ექსპორტი.');}
}
function exercise(){return store.session.exercises.find(e=>e.id===state.active)||null;}
function phaseOf(m){return D.phases.find(p=>p.id===m.phase);}
function principleOf(m){return phaseOf(m)?.principles.find(p=>p.id===m.principle);}
function modelReady(m){return !!m.principle&&m.subs.length>=2&&m.subs.length<=3&&m.micros.length>=3&&m.micros.length<=4&&m.micros.every(id=>m.subs.includes(m.links[id]));}
function currentModel(){return exercise()?.model||blankModel();}
function setActive(id){state.active=id;state.phase=exercise()?.model.phase||'attack';state.query='';state.piece=null;state.lineStart=null;state.undo=[];}
function goto(view){location.hash=view; if(state.view===view)render();}
function heading(title,desc,actions=''){return `<div class="page-heading"><div><h1>${title}</h1><p>${desc}</p></div>${actions?`<div class="heading-actions">${actions}</div>`:''}</div>`;}
function activeSelect(){return `<div class="active-exercise"><span>სავარჯიშო</span><select data-change="active" aria-label="აქტიური სავარჯიშო">${store.session.exercises.map(e=>`<option value="${esc(e.id)}" ${e.id===state.active?'selected':''}>${esc(e.title)}</option>`).join('')}</select></div>`;}
function emptyPrompt(){return `<div class="card empty-state">${icon('planner')}<h2>ჯერ დაამატე სავარჯიშო</h2><p>შემდეგ აირჩევ პრინციპებს და ააწყობ მოედანს.</p><button class="button dark" data-action="add-exercise">სავარჯიშოს დამატება</button></div>`;}
function render(){
 const hash=location.hash.slice(1);state.view=navs.some(n=>n[0]===hash)?hash:'model';
 $('#navigation').innerHTML=navs.map(([id,title,i])=>`<a href="#${id}" class="${state.view===id?'active':''}" ${state.view===id?'aria-current="page"':''} aria-label="${title}" title="${title}">${icon(i)}<span class="nav-label">${title}</span>${id==='library'?`<span class="nav-count">${store.saved.length+1}</span>`:id==='sheet'&&savedSheets().length?`<span class="nav-count">${savedSheets().length}</span>`:''}</a>`).join('');
 $('#current-page').textContent=navs.find(n=>n[0]===state.view)[1];
 const views={sheet:renderSheet,model:renderModel,planner:renderPlanner,board:renderBoard,method:renderMethod,review:renderReview,library:renderLibrary};
 $('#main').innerHTML=(storageError?`<div class="notice amber">${esc(storageError)} <button class="text-button" data-action="export">სესიის ექსპორტი</button></div>`:'')+views[state.view]();
 if(storageError)$('#save-status').textContent='ავტომატური შენახვა შეჩერებულია';
}
function formatSheetDate(iso){if(!iso)return '';const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);return m?`${m[3]}.${m[2]}.${m[1]}`:iso;}
function parseBlockDesc(text){
 const out={explain:[],rules:[],space:[],time:[]};
 let sec='explain';
 for(const raw of String(text||'').split('\n')){
  const line=raw.trim();
  const kv=/^(ახსნა|წესები|სივრცე|დრო):(.*)$/.exec(line);
  if(kv){
   const k=kv[1],v=kv[2].trim();
   sec=k==='ახსნა'?'explain':k==='წესები'?'rules':k==='სივრცე'?'space':'time';
   if(v){
    if(sec==='rules')out.rules.push(...v.split(/\s*;\s*/).map(x=>x.replace(/^[-•*]\s*/,'').trim()).filter(Boolean));
    else out[sec].push(v);
   }
   continue;
  }
  if(!line)continue;
  if(sec==='rules'){
   const clean=line.replace(/^[-•*]\s*/,'').trim();
   if(clean)out.rules.push(clean);
  }else out[sec].push(line);
 }
 return {
  explain:out.explain.join('\n'),
  rules:out.rules.length?out.rules.map(r=>`• ${r}`).join('\n'):'• ',
  space:out.space.join(' '),
  time:out.time.join(' ')
 };
}
function composeBlockDesc(p){
 const ruleLines=String(p.rules||'').split('\n').map(l=>l.trim()).filter(l=>l&&!/^[-•*]\s*$/.test(l)).map(l=>`• ${l.replace(/^[-•*]\s*/,'').trim()}`);
 return `ახსნა:${p.explain.trim()?` ${p.explain.trim()}`:''}\nწესები:\n${ruleLines.length?ruleLines.join('\n'):'• '}\nსივრცე:${p.space.trim()?` ${p.space.trim()}`:''}\nდრო:${p.time.trim()?` ${p.time.trim()}`:''}`;
}
function renderBlockDesc(text){
 const lines=String(text||'').split('\n').map(l=>l.trim()).filter(Boolean);
 if(!lines.length)return '';
 let out='',inList=false,inRules=false;
 const closeList=()=>{if(inList){out+='</ul>';inList=false;}};
 for(const line of lines){
  const kv=/^(ახსნა|წესები|სივრცე|დრო):(.*)$/.exec(line);
  if(kv){
   closeList();
   const key=kv[1],val=kv[2].trim();
   if(key==='წესები'){
    inRules=true;
    out+='<div class="sheet-desc-line"><strong class="sheet-desc-key">წესები:</strong></div>';
    if(val){
     const items=val.split(/\s*;\s*/).map(v=>v.replace(/^[-•*]\s*/,'').trim()).filter(Boolean);
     if(items.length){out+='<ul class="sheet-rules-list">'+items.map(v=>`<li>${esc(v)}</li>`).join('');inList=true;}
    }
   }else{
    inRules=false;
    out+=`<div class="sheet-desc-line"><strong class="sheet-desc-key">${esc(key)}:</strong>${val?` <span class="sheet-desc-val">${esc(val)}</span>`:''}</div>`;
   }
   continue;
  }
  const isBullet=/^[-•*]\s*/.test(line);
  const clean=line.replace(/^[-•*]\s*/,'').trim();
  if(!clean)continue;
  if(inRules||isBullet){
   if(!inList){out+='<ul class="sheet-rules-list">';inList=true;}
   out+=`<li>${esc(clean)}</li>`;
  }else{
   closeList();
   out+=`<div class="sheet-desc-line"><span class="sheet-desc-val">${esc(clean)}</span></div>`;
  }
 }
 closeList();
 return out;
}
function renderSheetPaper(sh,dateIso=store.session.date,forPrint=false){
 const p=D.phases.find(v=>v.id===sh.phase)||D.phases[0];
 const principle=p.principles.find(v=>v.id===sh.principle);
 const subTitles=sh.subs.map(id=>p.subs.find(v=>v.id===id)?.title).filter(Boolean);
 const microItems=sh.micros.map(id=>p.micros.find(v=>v.id===id)).filter(Boolean);
 const cols=forPrint?Math.max(1,sh.blocks.length):Math.min(4,Math.max(1,sh.blocks.length));
 const logoCell=sh.logo?`<img src="${sh.logo}" alt="კლუბის ლოგო" class="sheet-logo-img">`:`<div class="sheet-logo-fallback">მ</div>`;
 return `<div class="sheet-paper">
  <div class="sheet-top">
   <div class="sheet-logo-col">${logoCell}</div>
   <table class="sheet-table">
    <tbody>
     <tr>
      <th>მწვრთნელი</th>
      <td colspan="3">${esc(sh.coach||'—')}</td>
      <th>თარიღი</th>
      <td class="sheet-center">${esc(formatSheetDate(dateIso)||'—')}</td>
     </tr>
     <tr>
      <th>ფეხბურთელი</th>
      <td class="sheet-center sheet-nowrap">${esc(sh.players||'—')}</td>
      <th>ინვენტარი</th>
      <td>${esc(sh.equipment||'—')}</td>
      <th>ადგილი</th>
      <td class="sheet-center">${esc(sh.location||'—')}</td>
     </tr>
     <tr>
      <th>მიზანი</th>
      <td colspan="5"><strong>${esc(sh.goal||'—')}</strong></td>
     </tr>
     <tr>
      <th>ტექნიკა</th>
      <td colspan="5" class="sheet-tech-cell">
       <div><strong>პრინციპი:</strong> ${esc(principle?.title||'—')}</div>
       <div><strong>ქვე პრინციპი:</strong> ${esc(subTitles.join(', ')||'—')}</div>
       <div><strong>ქვე-ქვე პრინციპი:</strong> ${microItems.length?microItems.map(item=>item.id===sh.highlightMicro?`<span class="sheet-highlight">${esc(item.title)}</span>`:esc(item.title)).join(', '):'—'}</div>
      </td>
     </tr>
     <tr>
      <th>ტაქტიკა</th>
      <td colspan="5"><strong>${esc(sh.tactics||'—')}</strong></td>
     </tr>
     <tr>
      <th>ფიტნესი</th>
      <td colspan="5">${esc(sh.fitness||'—')}</td>
     </tr>
     <tr>
      <td colspan="6" class="sheet-questions-cell">
       <div class="sheet-q-grid">
        <span class="sheet-q-label">ვინ?</span><span>${esc(sh.who||'—')}</span>
        <span class="sheet-q-label">რა?</span><span>${esc(sh.what||'—')}</span>
        <span class="sheet-q-label">სად?</span><span>${esc(sh.where||'—')}</span>
        <span class="sheet-q-label">როდის?</span><span>${esc(sh.when||'—')}</span>
        <span class="sheet-q-label">როგორ?</span><span>${esc(sh.how||'—')}</span>
       </div>
      </td>
     </tr>
    </tbody>
   </table>
  </div>
  <div class="sheet-blocks-preview" style="--sheet-cols:${cols}">
   ${sh.blocks.map((b,idx)=>{
    const linkedEx=b.boardExerciseId?store.session.exercises.find(e=>e.id===b.boardExerciseId):null;
    const visual=b.image?`<img src="${b.image}" alt="${esc(b.title||`სქემა ${idx+1}`)}" class="sheet-block-photo">`:linkedEx?`<div class="sheet-block-svg">${pitchSVG(linkedEx.board,false)}</div>`:`<div class="sheet-block-empty">სქემა არ არის ატვირთული</div>`;
    return `<div class="sheet-block-col">
     <div class="sheet-block-title">${esc(b.title||`სავარჯიშო ${idx+1}`)}</div>
     <div class="sheet-block-desc">${renderBlockDesc(b.desc)}</div>
     <div class="sheet-block-visual">${visual}</div>
    </div>`;
   }).join('')}
  </div>
 </div>`;
}
function renderSheetLibrary(){
 const list=savedSheets(),q=state.sheetQuery.trim().toLocaleLowerCase('ka');
 const filtered=list.filter(rec=>{
  if(!q)return true;
  const hay=[rec.name,rec.date,rec.data.coach,rec.data.location,rec.data.goal,rec.data.tactics,rec.data.fitness].join(' ').toLocaleLowerCase('ka');
  return hay.includes(q);
 });
 return `<div class="sheet-lib-toolbar">
  <div class="search">${icon('search')}<input id="sheet-search" type="search" placeholder="ძიება შენახულ კონსპექტებში..." aria-label="ძიება შენახულ კონსპექტებში" value="${esc(state.sheetQuery)}"></div>
  <div class="sheet-lib-toolbar-actions">
   <button class="button subtle small" data-action="sheet-save-new">${icon('check')} მიმდინარის შენახვა</button>
   <button class="button dark small" data-action="sheet-new">${icon('plus')} ახალი კონსპექტი</button>
  </div>
 </div>
 ${!list.length?`<div class="card empty-state">${icon('sheet')}<h2>შენახული კონსპექტები ჯერ არ არის</h2><p>შეავსე კონსპექტი და დააჭირე „შენახვას“ — ყველა შენახული ფურცელი აქ მოიყრის თავს.</p><div class="empty-actions"><button class="button dark" data-action="sheet-save">მიმდინარე კონსპექტის შენახვა</button><button class="button" data-action="sheet-mode" data-id="edit">რედაქტირებაზე დაბრუნება</button></div></div>`
 :!filtered.length?`<div class="card empty-state">${icon('search')}<h2>შედეგი ვერ მოიძებნა</h2><p>სცადე სხვა საძიებო სიტყვა.</p></div>`
 :`<div class="sheet-lib-grid">${filtered.map(rec=>{
  const ph=D.phases.find(v=>v.id===rec.data.phase);
  const pr=ph?.principles.find(v=>v.id===rec.data.principle);
  const isOpen=state.editingSheetId===rec.id;
  const meta=[rec.data.coach,rec.data.location,rec.data.players].filter(Boolean).join(' · ');
  const imgCount=rec.data.blocks.filter(b=>b.image||b.boardExerciseId).length;
  return `<article class="card sheet-lib-card ${isOpen?'is-active':''}">
   <div class="sheet-lib-tags">
    <span class="tag">${esc(formatSheetDate(rec.date)||'უცნობი თარიღი')}</span>
    ${ph?`<span class="tag outline">${esc(ph.short)}</span>`:''}
    <span class="tag outline">${rec.data.blocks.length} ბლოკი${imgCount?` · ${imgCount} სქემა`:''}</span>
    ${isOpen?'<span class="tag game">გახსნილია</span>':''}
   </div>
   <h3>${esc(rec.name)}</h3>
   ${meta?`<p class="sheet-lib-meta">${esc(meta)}</p>`:''}
   ${pr?`<div class="sheet-lib-principle">${esc(pr.title)}</div>`:''}
   <div class="sheet-lib-actions">
    <button class="button dark small" data-action="sheet-open" data-id="${esc(rec.id)}">გახსნა</button>
    <button class="button subtle small" data-action="sheet-preview-saved" data-id="${esc(rec.id)}">ნახვა</button>
    <button class="button ghost small" data-action="sheet-duplicate-saved" data-id="${esc(rec.id)}">ასლი</button>
    <button class="icon-button" data-action="sheet-print-saved" data-id="${esc(rec.id)}" aria-label="${esc(rec.name)} — ბეჭდვა">${icon('print')}</button>
    <button class="icon-button danger" data-action="sheet-delete-saved" data-id="${esc(rec.id)}" aria-label="${esc(rec.name)} — წაშლა">${icon('trash')}</button>
   </div>
  </article>`;
 }).join('')}</div>`}`;
}
function renderSheet(){
 const sh=currentSheet(),p=D.phases.find(v=>v.id===sh.phase)||D.phases[0],list=savedSheets();
 const editingRec=state.editingSheetId?list.find(x=>x.id===state.editingSheetId):null;
 const availSubs=p.subs.filter(s=>!sh.subs.includes(s.id));
 const availMicros=p.micros.filter(m=>!sh.micros.includes(m.id));
 const equipList=sh.equipment.split(',').map(v=>v.trim()).filter(Boolean);
 const modeSwitch=`<div class="segmented" role="tablist" aria-label="კონსპექტის რეჟიმი"><button class="seg-btn ${state.sheetMode==='edit'?'active':''}" data-action="sheet-mode" data-id="edit" aria-selected="${state.sheetMode==='edit'}">${icon('edit')} რედაქტირება</button><button class="seg-btn ${state.sheetMode==='preview'?'active':''}" data-action="sheet-mode" data-id="preview" aria-selected="${state.sheetMode==='preview'}">${icon('eye')} ფურცლის ნახვა</button><button class="seg-btn ${state.sheetMode==='library'?'active':''}" data-action="sheet-mode" data-id="library" aria-selected="${state.sheetMode==='library'}">${icon('folder')} ბიბლიოთეკა${list.length?` <span class="seg-count">${list.length}</span>`:''}</button></div>${state.sheetMode!=='library'?`<button class="button small" data-action="sheet-save">${icon('check')} ${editingRec?'განახლება':'შენახვა'}</button><button class="button dark small" data-action="print-sheet">${icon('print')} ბეჭდვა / PDF</button>`:''}`;
 if(state.sheetMode==='library'){
  return heading('სავარჯიშო კონსპექტი','შენახული კონსპექტების ბიბლიოთეკა — გახსენი, დააკოპირე ან დაბეჭდე ნებისმიერი ვარჯიშის ფურცელი.',modeSwitch)+renderSheetLibrary();
 }
 if(state.sheetMode==='preview'){
  return heading('სავარჯიშო კონსპექტი','ერთგვერდიანი A4 ჰორიზონტალური ფურცელი — მზადაა დასაბეჭდად ან PDF-ად შესანახად.',modeSwitch)+
  `<div class="sheet-preview-stage">${renderSheetPaper(sh)}</div>`;
 }
 return heading('სავარჯიშო კონსპექტი','ააწყვე სავარჯიშო გეგმის ფურცელი — აირჩიე პრინციპები, შეიყვანე დეტალები და ატვირთე სქემები.',modeSwitch)+
 `<div class="sheet-status-bar">
  <span class="sheet-status-text">${editingRec?`რედაქტირებ შენახულ კონსპექტს: <strong>${esc(editingRec.name)}</strong>`:'ახალი კონსპექტი · ჯერ არ არის დამატებული ბიბლიოთეკაში'}</span>
  <div class="sheet-status-actions">
   ${editingRec?'<button class="text-button" data-action="sheet-save-new">ახალ ასლად შენახვა</button>':''}
   <button class="text-button" data-action="sheet-new">+ ახალი ცარიელი</button>
  </div>
 </div>`+
 `<div class="sheet-editor">
  <section class="card">
   <div class="sheet-card-head">
    <h2>ზოგადი ინფორმაცია</h2>
    <div class="logo-upload-bar">
     ${sh.logo?`<img src="${sh.logo}" alt="ლოგო" class="logo-thumb"><button class="button ghost small" data-action="sheet-clear-logo">ლოგოს წაშლა</button>`:''}
     <button class="button subtle small" data-action="sheet-upload-logo">${icon('image')} ${sh.logo?'ლოგოს შეცვლა':'ლოგოს ატვირთვა'}</button>
    </div>
   </div>
   <div class="form-grid three">
    <label class="field">მწვრთნელი<input data-sheet="coach" maxlength="300" placeholder="სახელი, გვარი..." value="${esc(sh.coach)}"></label>
    <label class="field">თარიღი<input type="date" data-session="date" value="${esc(store.session.date)}"></label>
    <label class="field">ადგილი<input data-sheet="location" maxlength="200" placeholder="მაგ: სავარჯიშო ბაზა" value="${esc(sh.location)}"></label>
    <label class="field">ფეხბურთელი<input data-sheet="players" maxlength="120" placeholder="მაგ: 2 GK + 20" value="${esc(sh.players)}"></label>
    <label class="field sheet-span-2">მიზანი<input data-sheet="goal" maxlength="300" placeholder="მაგ: მაღალი პრესინგი (1-4-4-2) v შეტევის აგება (1-4-3-3)" value="${esc(sh.goal)}"></label>
    <div class="field full">
     <label class="field">ინვენტარი<input data-sheet="equipment" maxlength="400" placeholder="კარები, ნიშნულები, ბურთები..." value="${esc(sh.equipment)}"></label>
     <div class="chip-bar">${EQUIPMENT_PRESETS.map(item=>`<button type="button" class="quick-chip ${equipList.includes(item)?'active':''}" data-action="sheet-equip" data-id="${esc(item)}">${equipList.includes(item)?'✓ ':'+ '}${esc(item)}</button>`).join('')}</div>
    </div>
   </div>
  </section>
  <section class="card">
   <div class="sheet-card-head">
    <h2>ტექნიკა, ტაქტიკა და ფიტნესი</h2>
    <button class="text-button" data-action="sheet-from-model">სათამაშო მოდელიდან გადმოტანა</button>
   </div>
   <div class="form-grid">
    <label class="field">თამაშის ფაზა<select data-sheet-select="phase">${D.phases.map(ph=>`<option value="${ph.id}" ${ph.id===sh.phase?'selected':''}>${esc(ph.title)} — ${esc(ph.caption)}</option>`).join('')}</select></label>
    <label class="field">პრინციპი<select data-sheet-select="principle"><option value="">აირჩიე პრინციპი...</option>${p.principles.map(pr=>`<option value="${pr.id}" ${pr.id===sh.principle?'selected':''}>${esc(pr.title)}</option>`).join('')}</select></label>
    <div class="field">
     <span>ქვეპრინციპები</span>
     <select data-sheet-add="sub" aria-label="ქვეპრინციპის დამატება"><option value="">+ დაამატე ქვეპრინციპი...</option>${availSubs.map(s=>`<option value="${s.id}">${s.n}. ${esc(s.title)}</option>`).join('')}</select>
     <div class="selected-chips">${sh.subs.length?sh.subs.map(id=>{const item=p.subs.find(s=>s.id===id);return item?`<span class="pill-chip"><span>${esc(item.title)}</span><button type="button" data-action="sheet-remove-sub" data-id="${esc(id)}" aria-label="${esc(item.title)} — წაშლა">×</button></span>`:'';}).join(''):'<span class="chip-empty">ჯერ არ არის არჩეული</span>'}</div>
    </div>
    <div class="field">
     <span>ქვე-ქვე პრინციპები <small class="muted">(დააწკაპუნე მთავარი აქცენტის გამოსაყოფად)</small></span>
     <select data-sheet-add="micro" aria-label="ქვე-ქვე პრინციპის დამატება"><option value="">+ დაამატე ქვე-ქვე პრინციპი...</option>${availMicros.map(m=>`<option value="${m.id}">${esc(m.title)}</option>`).join('')}</select>
     <div class="selected-chips">${sh.micros.length?sh.micros.map(id=>{const item=p.micros.find(m=>m.id===id);const hi=sh.highlightMicro===id;return item?`<span class="pill-chip ${hi?'accent':''}"><button type="button" class="pill-label" data-action="sheet-highlight-micro" data-id="${esc(id)}" title="მთავარ აქცენტად მონიშვნა">${hi?'★ ':''}${esc(item.title)}</button><button type="button" data-action="sheet-remove-micro" data-id="${esc(id)}" aria-label="${esc(item.title)} — წაშლა">×</button></span>`:'';}).join(''):'<span class="chip-empty">ჯერ არ არის არჩეული</span>'}</div>
    </div>
    <div class="field full">
     <div class="field-head"><span>ტაქტიკა</span><button type="button" class="text-button" data-action="sheet-tactics-from-blocks">ბლოკებიდან შევსება</button></div>
     <input data-sheet="tactics" maxlength="500" placeholder="მაგ: რონდო 5v3 → 5v3 | პოზ. თამაში GK+3v3 → 2v2+1 | სიტ. თამაში GK+6v6" value="${esc(sh.tactics)}">
    </div>
    <label class="field full">ფიტნესი<input data-sheet="fitness" maxlength="400" placeholder="მაგ: დინამიური მოთელვა, კოორდინაცია + 1v1" value="${esc(sh.fitness)}"></label>
   </div>
  </section>
  <section class="card">
   <div class="sheet-card-head">
    <h2>5 მთავარი კითხვა</h2>
    <button class="text-button" data-action="sheet-fill-5w">პრინციპებიდან შევსება</button>
   </div>
   <div class="form-grid">
    <label class="field">ვინ?<input data-sheet="who" list="sheet-who-list" maxlength="250" placeholder="მაგ: უბურთო გუნდი" value="${esc(sh.who)}"></label>
    <label class="field">სად?<input data-sheet="where" list="sheet-where-list" maxlength="250" placeholder="მაგ: III ზონა - თავდაცვა" value="${esc(sh.where)}"></label>
    <label class="field full">რა?<input data-sheet="what" maxlength="400" placeholder="მაგ: მოწინააღმდეგის შეტევის აგების კონტროლი" value="${esc(sh.what)}"></label>
    <label class="field">როდის?<input data-sheet="when" maxlength="300" placeholder="მაგ: როცა მოწინააღმდეგე ბურთს ფლანგზე გაიტანს" value="${esc(sh.when)}"></label>
    <label class="field">როგორ?<input data-sheet="how" maxlength="400" placeholder="კონკრეტული მოქმედებები..." value="${esc(sh.how)}"></label>
   </div>
   <datalist id="sheet-who-list"><option value="ბურთიანი გუნდი"><option value="უბურთო გუნდი"><option value="მთელი გუნდი"><option value="მეკარე და მცველები"><option value="ნახევარმცველები და შემტევები"></datalist>
   <datalist id="sheet-where-list"><option value="A ზონა (I ზონა)"><option value="B ზონა (II ზონა)"><option value="C ზონა (III ზონა)"><option value="A და B ზონა"><option value="ნახევარი მოედანი"><option value="მთელი მოედანი"></datalist>
  </section>
  <section class="card">
   <div class="sheet-card-head">
    <div><h2>ვარჯიშის ბლოკები და სქემები</h2><p class="muted" style="margin:2px 0 0;font-size:12.5px">აირჩიე ფოტო მოწყობილობიდან ან მიაბი ტაქტიკური დაფა.</p></div>
    <button class="button subtle small" data-action="sheet-add-block" ${sh.blocks.length>=6?'disabled':''}>${icon('plus')} ბლოკის დამატება (${sh.blocks.length}/6)</button>
   </div>
   <div class="sheet-blocks-grid">
    ${sh.blocks.map((b,i)=>{
     const linkedEx=b.boardExerciseId?store.session.exercises.find(e=>e.id===b.boardExerciseId):null;
     const parts=parseBlockDesc(b.desc);
     return `<article class="sheet-block-editor">
      <div class="sheet-block-head">
       <span class="step-badge">${i+1}</span>
       <input data-block-field="title" data-id="${esc(b.id)}" maxlength="160" placeholder="სათაური და დრო (მაგ: რონდო 5v3 · 2x3')" aria-label="ბლოკი ${i+1} — სათაური" value="${esc(b.title)}">
       <button class="icon-button danger" data-action="sheet-delete-block" data-id="${esc(b.id)}" ${sh.blocks.length<=1?'disabled':''} aria-label="ბლოკი ${i+1} — წაშლა">${icon('trash')}</button>
      </div>
      <div class="block-desc-box" data-block-box="${esc(b.id)}">
       <label class="block-kv-row"><span class="block-kv-key">ახსნა:</span><input class="block-kv-input" data-block-part="explain" data-id="${esc(b.id)}" maxlength="600" placeholder="მოკლე აღწერა..." value="${esc(parts.explain)}"></label>
       <label class="block-kv-col"><span class="block-kv-key">წესები:</span><textarea class="block-kv-rules" data-block-part="rules" data-id="${esc(b.id)}" maxlength="1000" placeholder="• წესი 1" aria-label="ბლოკი ${i+1} — წესები">${esc(parts.rules)}</textarea></label>
       <div class="block-kv-inline">
        <label class="block-kv-row"><span class="block-kv-key">სივრცე:</span><input class="block-kv-input" data-block-part="space" data-id="${esc(b.id)}" maxlength="120" placeholder="მაგ: 30 × 25 მ" value="${esc(parts.space)}"></label>
        <label class="block-kv-row"><span class="block-kv-key">დრო:</span><input class="block-kv-input" data-block-part="time" data-id="${esc(b.id)}" maxlength="120" placeholder="მაგ: 2 × 8 წთ" value="${esc(parts.time)}"></label>
       </div>
      </div>
      <div class="sheet-media-box">
       ${b.image?`<div class="sheet-media-preview"><img src="${b.image}" alt="ატვირთული სქემა"></div>`:linkedEx?`<div class="sheet-media-preview">${pitchSVG(linkedEx.board,false)}</div>`:`<div class="sheet-media-placeholder">${icon('image')}<span>ატვირთე სქემის ფოტო ან აირჩიე დაფა</span></div>`}
       <div class="sheet-media-controls">
        <button type="button" class="button subtle small" data-action="sheet-upload-block" data-id="${esc(b.id)}">${icon('image')} ${b.image?'ფოტოს შეცვლა':'ფოტოს ატვირთვა'}</button>
        ${b.image?`<button type="button" class="button ghost small" data-action="sheet-clear-image" data-id="${esc(b.id)}">წაშლა</button>`:''}
        <select class="board-link-select" data-block-board="${esc(b.id)}" aria-label="ბლოკი ${i+1} — ტაქტიკური დაფა">
         <option value="">დაფის მიბმა...</option>
         ${store.session.exercises.map(ex=>`<option value="${esc(ex.id)}" ${b.boardExerciseId===ex.id&&!b.image?'selected':''}>${esc(ex.title)}</option>`).join('')}
        </select>
       </div>
      </div>
     </article>`;
    }).join('')}
   </div>
  </section>
 </div>`;
}
function renderModel(){
 const p=D.phases.find(p=>p.id===state.phase),m=currentModel(),same=p.id===m.phase,principle=same?m.principle:null,subs=same?m.subs:[],micros=same?m.micros:[];
 const count=(n,min,max)=>`<span class="counter ${n>=min&&n<=max?'ready':''}">${n} / ${min===max?max:`${min}–${max}`}</span>`;
 const search=state.query.trim().toLocaleLowerCase('ka');
 let previousGroup='';
 const subRows=p.subs.filter(s=>!search||s.title.toLocaleLowerCase('ka').includes(search)).map(s=>`${s.group&&s.group!==previousGroup?`<div class="group-label">${esc(previousGroup=s.group)}</div>`:''}<label class="choice-row ${subs.includes(s.id)?'checked':''}"><input type="checkbox" data-model="sub" value="${esc(s.id)}" ${subs.includes(s.id)?'checked':''} ${!principle?'disabled':''}><span><span class="source-n">${s.n}.</span>${esc(s.title)}</span></label>`).join('');
 previousGroup='';
 const microRows=p.micros.filter(s=>!search||s.title.toLocaleLowerCase('ka').includes(search)).map(s=>`${s.group!==previousGroup?`<div class="group-label">${esc(previousGroup=s.group)}</div>`:''}<div class="micro-item"><label class="choice-row ${micros.includes(s.id)?'checked':''}"><input type="checkbox" data-model="micro" value="${esc(s.id)}" ${micros.includes(s.id)?'checked':''} ${!principle?'disabled':''}><span>${esc(s.title)}</span></label>${micros.includes(s.id)?`<label class="micro-link"><span>↳</span><select data-link="${esc(s.id)}" aria-label="${esc(s.title)} — მშობელი ქვეპრინციპი"><option value="">დააკავშირე ქვეპრინციპს...</option>${p.subs.filter(sub=>subs.includes(sub.id)).map(sub=>`<option value="${sub.id}" ${m.links[s.id]===sub.id?'selected':''}>${esc(sub.title)}</option>`).join('')}</select></label>`:''}</div>`).join('');
 return heading('სათამაშო მოდელი','აირჩიე ფაზა და დაუკავშირე გუნდური პრინციპი კონკრეტულ მოქმედებებს.',`<button class="button small" data-action="source" data-page="15">${icon('book')} მეთოდური წესი</button>`)+
 `<div class="rule-strip"><span class="rule-strip-title">ერთი ვარჯიშის ფორმულა</span><div class="rule-strip-pills"><span class="rule-pill"><strong>1</strong> პრინციპი</span><span class="rule-pill"><strong>2–3</strong> ქვეპრინციპი</span><span class="rule-pill"><strong>3–4</strong> ქვე-ქვე პრინციპი</span></div></div>`+
 `<div class="phase-grid">${D.phases.map(ph=>`<button class="phase-card ${ph.id===p.id?'selected':''}" data-action="phase" data-id="${ph.id}" aria-pressed="${ph.id===p.id}"><span class="phase-icon">${icon(ph.icon)}</span><span><strong>${ph.title}</strong><small>${ph.caption}</small></span></button>`).join('')}</div>`+
 (!exercise()?emptyPrompt():`<div class="builder-toolbar">${activeSelect()}<div class="search">${icon('search')}<input id="model-search" type="search" placeholder="ძიება პრინციპებში..." aria-label="მოძებნე არჩეული ფაზის პრინციპებში" value="${esc(state.query)}"></div></div>
 <div class="builder-grid"><section class="panel"><div class="panel-head"><span class="step-badge">1</span><div><h3>მთავარი პრინციპი</h3><p>გუნდური მიზანი</p></div>${count(principle?1:0,1,1)}</div><div class="principle-list">${p.principles.map(v=>`<button class="principle-option ${principle===v.id?'selected':''}" data-action="principle" data-id="${v.id}" aria-pressed="${principle===v.id}"><span class="radio"></span><span><small>პრინციპი ${String(v.n).padStart(2,'0')}</small><strong>${esc(v.title)}</strong></span></button>`).join('')}</div><div class="panel-foot"><span>${p.subs.length} ქვე · ${p.micros.length} ქვე-ქვე</span><button class="text-button" data-action="source" data-page="${p.pages[0]}">წყარო · გვ. ${p.pages.join('–')}</button></div></section>
 <section class="panel"><div class="panel-head"><span class="step-badge">2</span><div><h3>ქვეპრინციპები</h3><p>ჯგუფური მიმართულება</p></div>${count(subs.length,2,3)}</div><div class="option-list" id="sub-options">${subRows||'<div class="empty-state">შედეგი ვერ მოიძებნა</div>'}</div></section>
 <section class="panel"><div class="panel-head"><span class="step-badge">3</span><div><h3>ქვე-ქვე პრინციპები</h3><p>კონკრეტული მოქმედებები</p></div>${count(micros.length,3,4)}</div><div class="option-list" id="micro-options">${microRows||'<div class="empty-state">შედეგი ვერ მოიძებნა</div>'}</div>${p.id==='loss'?'<div class="panel-foot"><span>ამ ფაზაში PDF მხოლოდ 2 მოქმედებას ასახელებს.</span></div>':''}</section></div>
 <div class="selection-summary ${modelReady(m)?'is-ready':''}"><div><div class="summary-title">${modelReady(m)?'✓ ვარჯიშის ფოკუსი განსაზღვრულია':'ვარჯიშის ფოკუსი'}</div><div class="summary-detail">${m.principle?esc(principleOf(m).title):'ჯერ აირჩიე მთავარი პრინციპი'} · <span class="${modelReady(m)?'ok':'warn'}">${m.subs.length} ქვე / ${m.micros.length} ქვე-ქვე${m.micros.some(id=>!m.links[id])?' · მიუთითე კავშირები':''}</span></div></div><button class="button dark" data-action="go-planner">${icon('planner')} სესიის დაგეგმვა</button></div>`)+
 `<details class="source-note"><summary>წყაროს სიზუსტე და კავშირების ლოგიკა</summary><p>PDF-ის გვ. 8-ზე მითითებულია 44 ქვეპრინციპი და 36 ქვე-ქვე პრინციპი, მაგრამ გვ. 9–14-ის სიებში მოცემულია 43 და 33. შეტევის სიაში №11 გამოტოვებულია. ქვედონეები ფაზის საერთო სიებია; კონკრეტული მშობელი–შვილის კავშირები წყაროში არ არის განსაზღვრული. აქ შექმნილი კავშირები შენი სავარჯიშო გადაწყვეტილებაა. სხვა ფაზის პრინციპის არჩევა ამ სავარჯიშოს წინა არჩევანს შეცვლის.</p></details>`;
}
function stats(){const es=store.session.exercises,total=es.reduce((a,e)=>a+e.minutes,0),parts=Object.fromEntries(D.stages.map(s=>[s.id,es.filter(e=>e.stage===s.id).reduce((a,e)=>a+e.minutes,0)])),game=es.filter(e=>e.stage==='main'&&e.game).reduce((a,e)=>a+e.minutes,0);return{total,parts,game,gamePercent:parts.main?Math.round(game/parts.main*100):0};}
function validations(){const t=stats(),pct=id=>t.total?t.parts[id]/t.total*100:0;return[
 [t.total===store.session.target,`დაგეგმილია ${t.total} / ${store.session.target} წუთი`],
 ...D.stages.map(s=>[t.total>0&&(s.id==='main'?pct(s.id)>50:pct(s.id)>=s.range[0]&&pct(s.id)<=s.range[1]),`${s.title}: ${Math.round(pct(s.id))}% · რეკ. ${s.id==='main'?'>50%':s.range.join('–')+'%'}`]),
 [t.parts.main>0&&t.game/t.parts.main>=.5,`სათამაშო ფორმა: ძირითადი ნაწილის ${t.gamePercent}% · მინ. 50%`],
 [store.session.exercises.length>0&&store.session.exercises.every(e=>modelReady(e.model)),`შევსებული ფოკუსი: ${store.session.exercises.filter(e=>modelReady(e.model)).length} / ${store.session.exercises.length} სავარჯიშო`]
 ];}
function renderPlanner(){const s=store.session,t=stats();return heading('სესიის დამგეგმავი','ააწყვე ვარჯიშის თანმიმდევრობა, დრო და თითოეული ნაწილის მიზანი.',`<button class="button small" data-action="print">${icon('print')} ბეჭდვა</button><button class="button dark small" data-action="add-exercise">${icon('plus')} სავარჯიშო</button>`)+
 `<section class="card"><div class="session-meta"><label class="field">სესიის დასახელება<input data-session="title" maxlength="120" value="${esc(s.title)}"></label><label class="field">გუნდი / ასაკი<input data-session="team" maxlength="80" value="${esc(s.team)}"></label><label class="field">თარიღი<input type="date" data-session="date" value="${esc(s.date)}"></label><label class="field">მიზნობრივი დრო (წუთი)<input type="number" min="1" max="600" required data-session="target" value="${s.target}"></label></div><div class="timeline" aria-label="სესიის დროის განაწილება">${D.stages.map(p=>`<div class="timeline-segment" title="${p.title}: ${t.parts[p.id]} წუთი" style="width:${t.total?t.parts[p.id]/t.total*100:0}%;background:${p.color}"></div>`).join('')}</div><div class="timeline-legend">${D.stages.map(p=>`<span><i style="background:${p.color}"></i>${p.title} · ${t.parts[p.id]} წთ</span>`).join('')}</div></section>
 <div class="planner-layout"><div class="exercise-list">${s.exercises.length?s.exercises.map((e,i)=>`<article class="exercise-card"><div class="exercise-minute" data-stage="${esc(e.stage)}">${e.minutes}<small>წთ</small></div><div><div class="exercise-title-row"><div><div class="exercise-tags"><span class="tag">${D.stages.find(p=>p.id===e.stage).title}</span><span class="tag outline">${esc(e.format)}</span>${e.game?'<span class="tag game">სათამაშო ფორმა</span>':''}</div><h3>${esc(e.title)}</h3></div><button class="icon-button" data-action="edit-exercise" data-id="${esc(e.id)}" aria-label="${esc(e.title)} — რედაქტირება">${icon('edit')}</button></div><p class="exercise-description">${e.players} მოთამაშე · ${e.width} × ${e.length} მ · ${D.resistance[e.resistance]}</p><div class="exercise-model"><span class="model-status">${modelReady(e.model)?'✓':'○'}</span><span>${esc(principleOf(e.model)?.title||'პრინციპი ჯერ არ არის არჩეული')}</span><span class="muted">· ${e.model.subs.length} ქვე / ${e.model.micros.length} ქვე-ქვე</span></div><div class="exercise-actions"><button class="button subtle" data-action="edit-model" data-id="${esc(e.id)}">პრინციპები</button><button class="button subtle" data-action="edit-board" data-id="${esc(e.id)}">ტაქტიკური დაფა</button><button class="button ghost" data-action="duplicate-exercise" data-id="${esc(e.id)}">ასლი</button><span style="flex:1"></span><button class="icon-button" data-action="move-up" data-id="${esc(e.id)}" ${i===0?'disabled':''} aria-label="სავარჯიშოს ზემოთ აწევა">${icon('up')}</button><button class="icon-button" data-action="move-down" data-id="${esc(e.id)}" ${i===s.exercises.length-1?'disabled':''} aria-label="სავარჯიშოს ქვემოთ ჩამოწევა">${icon('down')}</button><button class="icon-button danger" data-action="delete-exercise" data-id="${esc(e.id)}" aria-label="${esc(e.title)} — წაშლა">${icon('trash')}</button></div></div></article>`).join(''):emptyPrompt()}<button class="button dashed" data-action="add-exercise">${icon('plus')} დაამატე შემდეგი სავარჯიშო</button></div><aside class="card validation-card"><span class="eyebrow">სესიის ბალანსი</span><div class="big-number">${t.total} <small>/ ${s.target} წთ</small></div><ul class="check-list">${validations().map(([ok,text])=>`<li><span class="check-dot ${ok?'':'warn'}">${ok?'✓':'!'}</span><span>${text}</span></li>`).join('')}</ul><div class="validation-note">სათამაშო ფორმა გულისხმობს კარებს, მეკარეს და თამაშის წესებს. დროები და პირობები მოარგე შენს გუნდს.<br><button class="text-button" data-action="source" data-page="26">მეთოდოლოგია · გვ. 26</button></div><button class="button dark" style="width:100%" data-action="archive">შეინახე სესიის ასლი</button></aside></div>`;}
let svgSeq=0;
function pitchSVG(board,editable=false){const colors={home:'#dff0b4',away:'#ea8a71',neutral:'#f2d176',ball:'#fff',cone:'#f6a951'};const prefix=editable?'edit':`d${++svgSeq}`;return `<svg class="board-svg" ${editable?'id="pitch" tabindex="0"':''} viewBox="0 0 1000 620" role="img" aria-label="ტაქტიკური მოედანი${editable?' — აირჩიე ხელსაწყო და დააწკაპუნე მოედანზე':''}"><defs><marker id="${prefix}-arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6" fill="none" stroke="#f5efb4" stroke-width="1.5"/></marker><filter id="${prefix}-shadow" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="2" stdDeviation="2.5" flood-color="#0a2419" flood-opacity=".35"/></filter></defs><rect width="1000" height="620" fill="#1f543e"/>${[0,2,4,6,8].map(i=>`<rect x="${i*100}" y="0" width="100" height="620" fill="#ffffff09"/>`).join('')}<g fill="none" stroke="#d4ead8" stroke-opacity=".62" stroke-width="2"><rect x="35" y="35" width="930" height="550" rx="2"/><path d="M500 35v550"/><circle cx="500" cy="310" r="78"/><circle cx="500" cy="310" r="3.5" fill="#d4ead8"/><path d="M35 155h145v310H35m930-310H820v310h145M35 240h55v140H35m930-140h-55v140h55M35 275H17v70h18m930-70h18v70h-18"/><circle cx="135" cy="310" r="3.5" fill="#d4ead8"/><circle cx="865" cy="310" r="3.5" fill="#d4ead8"/></g>${board.zones?'<g stroke="#e0f2be" stroke-opacity=".34" stroke-dasharray="7 7"><path d="M345 35v550M655 35v550"/></g><g fill="#e0f2be" opacity=".38" font-size="22" font-weight="600" font-family="Arial,sans-serif"><text x="180" y="72">A</text><text x="492" y="72">B</text><text x="802" y="72">C</text></g>':''}${board.lanes?'<g stroke="#e6e9b9" stroke-opacity=".3" stroke-dasharray="6 7"><path d="M35 145h930M35 255h930M35 365h930M35 475h930"/></g>':''}<g>${board.lines.map(l=>`<line x1="${l.x1}" y1="${l.y1}" x2="${l.x2}" y2="${l.y2}" stroke="#f5efb4" stroke-width="3" stroke-linecap="round" stroke-dasharray="9 6" marker-end="url(#${prefix}-arrow)"/>`).join('')}</g>${board.pieces.map(p=>`<g transform="translate(${p.x} ${p.y})" filter="url(#${prefix}-shadow)" ${editable?`data-piece="${esc(p.id)}" tabindex="0" role="button" aria-label="${p.type==='home'?'ჩვენი':p.type==='away'?'მოწინააღმდეგე':p.type==='neutral'?'ნეიტრალური':p.type==='ball'?'ბურთი':'კონუსი'} ${esc(p.label)}"`:''}>${editable&&state.piece===p.id?'<circle r="25" fill="none" stroke="#ffffff" stroke-width="2" stroke-dasharray="4 4"/>':''}${p.type==='cone'?`<path d="M0-15 15 13H-15Z" fill="${colors[p.type]}" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>`:`<circle r="${p.type==='ball'?10:18}" fill="${colors[p.type]}" stroke="#fff" stroke-width="2"/>`}${p.type==='ball'?'<path d="m0-5 5 3-2 6h-6l-2-6z" fill="#1b3529"/>':`<text text-anchor="middle" dy="5" font-size="14" font-weight="700" font-family="Arial,sans-serif" fill="#173228">${esc(p.label)}</text>`}</g>`).join('')}${editable&&state.lineStart?`<circle cx="${state.lineStart.x}" cy="${state.lineStart.y}" r="8" fill="#f5efb4"/>`:''}</svg>`;}
function renderBoard(){const e=exercise();if(!e)return heading('ტაქტიკური დაფა','გადაიტანე შენი ჩანაფიქრი მოედანზე.')+emptyPrompt();return heading('ტაქტიკური დაფა','დააწკაპუნე მოედანზე ობიექტის დასამატებლად ან გადაათრიე მოსარგებად.',`<button class="button small" data-action="board-svg">ნახაზის ჩამოტვირთვა</button>`)+`<div class="builder-toolbar">${activeSelect()}<span class="tag">${esc(principleOf(e.model)?.title||'ფოკუსი არ არის არჩეული')}</span></div><div class="board-layout"><section class="board-wrap"><div class="board-toolbar">${[['move','გადაადგილება'],['home','ჩვენი'],['away','მეტოქე'],['neutral','ნეიტრალური'],['ball','ბურთი'],['cone','კონუსი'],['line','მოძრაობა']].map(([id,label])=>`<button class="board-tool ${state.tool===id?'active':''}" data-action="tool" data-id="${id}" aria-pressed="${state.tool===id}">${id==='move'||id==='line'?icon(id):`<span class="swatch" style="background:${({home:'#dff0b4',away:'#ea8a71',neutral:'#f2d176',ball:'#fff',cone:'#f6a951'})[id]}"></span>`}${label}</button>`).join('')}</div>${pitchSVG(e.board,true)}<div class="board-footer"><span class="board-caption">${state.tool==='line'?(state.lineStart?'ახლა მიუთითე მოძრაობის ბოლო წერტილი.':'მიუთითე საწყისი და ბოლო წერტილი.'):`${e.board.pieces.filter(p=>!['ball','cone'].includes(p.type)).length} მოთამაშე · ისრებით გადაადგილება · Delete წაშლა`}</span><div class="board-footer-actions"><button class="button subtle small" data-action="undo-board" ${state.undo.length?'':'disabled'}>${icon('undo')} უკან</button><button class="button subtle small" data-action="delete-piece" ${state.piece?'':'disabled'}>მონიშნულის წაშლა</button><button class="button ghost small" data-action="clear-board">დაფის გასუფთავება</button></div></div></section><aside class="card board-inspector"><div class="inspector-section"><h3>მოედნის სივრცე</h3><label class="inline-check"><input type="checkbox" data-board="zones" ${e.board.zones?'checked':''}>A / B / C ზონები</label><label class="inline-check"><input type="checkbox" data-board="lanes" ${e.board.lanes?'checked':''}>5 ვერტიკალური დერეფანი</label><div class="legend-zone"><b>A</b><span>შეტევის დაწყება</span></div><div class="legend-zone"><b>B</b><span>შეტევის განვითარება</span></div><div class="legend-zone"><b>C</b><span>შეტევის დასრულება</span></div><button class="text-button" data-action="source" data-page="17">წყარო · გვ. 17–19</button></div><div class="inspector-section"><h3>საწყისი განლაგებები</h3><p>რედაქტირებადი სქემები („უკან“ ღილაკით შეგიძლია გააუქმო).</p><div class="preset-buttons"><button class="button subtle small" data-action="preset" data-id="rondo">რონდო · 4 v 2</button><button class="button subtle small" data-action="preset" data-id="build">მეკ.+7 v 6</button></div></div><div class="inspector-section"><label class="field">მონიშნულის ნომერი<input id="piece-label" aria-label="მონიშნულის ნომერი" maxlength="3" placeholder="მაგ: 10" value="${esc(e.board.pieces.find(p=>p.id===state.piece)?.label||'')}" ${state.piece?'':'disabled'}></label></div></aside></div>`;}
function renderMethod(){return heading('მეთოდოლოგიის ბიბლიოთეკა','10 თემა და 52 ორიგინალი გვერდი — სწრაფი გზამკვლევი ვარჯიშის დაგეგმვისთვის.',`<button class="button dark small" data-action="source" data-page="1">${icon('book')} სრული პრეზენტაცია</button>`)+`<div class="lesson-grid">${D.lessons.map((l,i)=>`<article class="lesson-card"><div class="lesson-card-head"><span class="tag">${l.tag}</span><span class="lesson-index">${String(i+1).padStart(2,'0')}</span></div><h3>${l.title}</h3><p>${l.intro}</p><div class="lesson-footer"><span>გვ. ${l.pages[0]}${l.pages.length>1?'–'+l.pages.at(-1):''}</span><button class="button subtle small" data-action="lesson" data-id="${i}">თემის გახსნა</button></div></article>`).join('')}</div>`;}
function renderReview(){const s=store.session,ratings=Object.values(s.ratings),checks=Object.values(s.checks).filter(Boolean).length,total=D.review.reduce((n,r)=>n+r.items.length,0);return heading('სესიის შეფასება','შეაფასე სესია მეთოდოლოგიის კრიტერიუმებით და ჩაინიშნე შემდეგი ნაბიჯები.',`<button class="button small" data-action="print">${icon('print')} ბეჭდვა</button>`)+`<section class="card review-summary"><div class="review-summary-left"><div class="step-badge">${icon('check')}</div><div><strong>${ratings.length?(ratings.reduce((a,b)=>a+b,0)/ratings.length).toFixed(1):'—'}</strong> <span>/ 5 · ${ratings.length} შეფასებული კრიტერიუმი</span></div></div><span class="tag outline">${checks} / ${total} პუნქტი</span></section><div class="review-grid">${D.review.map((r,i)=>`<article class="card review-card"><div class="review-card-head"><h3>${r.title}</h3><button class="text-button" data-action="source" data-page="${r.page}">გვ. ${r.page}</button></div><div class="rating" aria-label="${r.title} — შეფასება">${[1,2,3,4,5].map(n=>`<button class="${s.ratings[i]===n?'active':''}" data-action="rate" data-id="${i}" data-value="${n}" aria-pressed="${s.ratings[i]===n}" aria-label="${r.title}: ${n} ქულა">${n}</button>`).join('')}</div>${r.items.map((item,j)=>`<label class="choice-row"><input type="checkbox" data-review="${i}-${j}" ${s.checks[`${i}-${j}`]?'checked':''}><span>${item}</span></label>`).join('')}</article>`).join('')}</div><section class="card reflection-card"><h2>რეფლექსია</h2><p>წყარო · გვ. 40 · ჩანაწერები ინახება მიმდინარე სესიასთან ერთად.</p><div class="form-grid three">${[['positive','რა იყო დადებითი?'],['negative','რა იყო უარყოფითი?'],['next','რას გააუმჯობესებ შემდეგზე?']].map(([id,title])=>`<label class="field">${title}<textarea data-reflection="${id}" maxlength="8000" placeholder="შენი დაკვირვება...">${esc(s.reflection[id])}</textarea></label>`).join('')}</div></section>`;}
function renderLibrary(){return heading('ჩემი სესიები','მიმდინარე სამუშაო ავტომატურად ინახება ამ ბრაუზერში.',`<button class="button small" data-action="import">იმპორტი</button><button class="button dark small" data-action="new-session">${icon('plus')} ახალი სესია</button>`)+`<div class="library-grid"><article class="card library-card"><span class="tag">მიმდინარე სამუშაო</span><h3>${esc(store.session.title)}</h3><p>${esc(store.session.team)} · ${esc(store.session.date)} · ${store.session.exercises.length} სავარჯიშო</p><div class="library-actions"><button class="button dark small" data-action="go-planner">გაგრძელება</button><button class="button subtle small" data-action="archive">ასლის შენახვა</button><button class="button ghost small" data-action="export">ექსპორტი</button></div></article>${store.saved.map(s=>`<article class="card library-card"><span class="tag outline">შენახული სესია</span><h3>${esc(s.title)}</h3><p>${esc(s.team)} · ${esc(s.date)} · ${s.exercises.length} სავარჯიშო · ${s.exercises.reduce((n,e)=>n+e.minutes,0)} წთ</p><div class="library-actions"><button class="button subtle small" data-action="load-session" data-id="${esc(s.id)}">გახსნა</button><button class="button ghost small" data-action="export-saved" data-id="${esc(s.id)}">ექსპორტი</button><button class="icon-button danger" data-action="delete-session" data-id="${esc(s.id)}" aria-label="${esc(s.title)} — შენახული სესიის წაშლა">${icon('trash')}</button></div></article>`).join('')}</div><p class="library-hint">სხვა მოწყობილობაზე გადასატანად გამოიყენე JSON ექსპორტი. ბრაუზერის მონაცემების გასუფთავებისას ადგილობრივი სესიები წაიშლება.</p>`;}
function openModal(html,cls='') { const d=$('#modal');d.className=cls;d.innerHTML=html;if(!d.open)d.showModal(); }
function closeModal(){state.presentation=null;$('#modal').close();}
const modalHead=(title,desc='')=>`<div class="modal-header"><div><h2>${title}</h2>${desc?`<p>${desc}</p>`:''}</div><button class="icon-button" data-action="close" aria-label="დახურვა">${icon('close')}</button></div>`;
function confirmAction(title,desc,callback){openModal(modalHead(title)+`<div class="modal-body"><p>${desc}</p></div><div class="modal-footer"><button class="button" data-action="close">გაუქმება</button><button class="button dark" id="confirm-action">დადასტურება</button></div>`);$('#confirm-action').addEventListener('click',()=>{closeModal();callback();},{once:true});}
function addExerciseDialog(){openModal(modalHead('დაამატე სავარჯიშო','აირჩიე ფორმა ან დაიწყე ცარიელი სავარჯიშოთი. მაგალითები რედაქტირებადია.')+`<div class="modal-body"><div class="template-grid">${[['blank','ცარიელი სავარჯიშო','ყველა პარამეტრს თავად განსაზღვრავ'],['warm','ბურთით აქტივაცია','მოთელვა · 15 წუთი'],['rondo','რონდო · 4 v 2','მიმყვანი · 8 წუთი'],['position','პოზიციური თამაში','ძირითადი · 20 წუთი'],['game','შეტევის დაწყება','ძირითადი · მეკ.+7 v 6'],['cool','აღდგენა','განტვირთვა · 8 წუთი']].map(([id,title,desc])=>`<button class="template-card" data-action="create-exercise" data-id="${id}">${icon(id==='blank'?'plus':'pitch')}<strong>${title}</strong><span>${desc}</span></button>`).join('')}</div></div>`);}
function createExercise(kind){if(store.session.exercises.length>=50){toast('ერთ სესიაში მაქსიმუმ 50 სავარჯიშოა.');return;}const sample=newSession(true).exercises;let e=kind==='blank'?newExercise():clone(sample[({warm:0,rondo:1,position:2,game:3,cool:4})[kind]]);e.id=uid();store.session.exercises.push(e);setActive(e.id);save();closeModal();goto('planner');render();editExercise(e.id);}
function editExercise(id){const e=store.session.exercises.find(e=>e.id===id);if(!e)return;const input=(name,label,type='text',attrs='')=>`<label class="field">${label}<input name="${name}" type="${type}" value="${esc(e[name])}" ${attrs}></label>`;const area=(name,label,value=e[name])=>`<label class="field">${label}<textarea name="${name}" maxlength="8000">${esc(value)}</textarea></label>`;
 openModal(modalHead('სავარჯიშოს რედაქტირება','მკაფიო მიზანი, რეალური სათამაშო სიტუაცია და შესაბამისი დატვირთვა.')+`<form id="exercise-form" data-id="${id}"><div class="modal-body"><div class="form-grid"><label class="field full">სავარჯიშოს დასახელება<input name="title" required maxlength="120" value="${esc(e.title)}"></label><label class="field">სესიის ნაწილი<select name="stage">${D.stages.map(s=>`<option value="${esc(s.id)}" ${e.stage===s.id?'selected':''}>${s.title}</option>`).join('')}</select></label>${input('minutes','ხანგრძლივობა (წუთი)','number','min="1" max="180" required')}<label class="field">ფორმა<select name="format">${D.formats.map(f=>`<option ${f===e.format?'selected':''}>${f}</option>`).join('')}</select></label>${input('players','მოთამაშეთა რაოდენობა','number','min="1" max="50" required')}${input('width','სიგანე (მეტრი)','number','min="5" max="120" required')}${input('length','სიგრძე (მეტრი)','number','min="5" max="120" required')}<label class="field full">წინააღმდეგობა<select name="resistance">${D.resistance.map((r,i)=>`<option value="${i}" ${i===e.resistance?'selected':''}>${r}</option>`).join('')}</select></label></div><label class="inline-check"><input type="checkbox" name="game" ${e.game?'checked':''}><span>სათამაშო ფორმაა<small style="display:block;color:var(--muted)">კარები კარის ხაზზე, მინიმუმ ერთი მეკარე დიდ კარში და თამაშის წესები (PDF, გვ. 25).</small></span></label><div class="section-heading"><h2>გამეორებები და დატვირთვა</h2></div><div class="form-grid three">${input('sets','სერიები','number','min="1" max="30" required')}${input('work','მუშაობა / სერია (წთ)','number','min="1" max="60" required')}${input('rest','დასვენება სერიებს შორის (წთ)','number','min="0" max="30" required')}</div><div id="load-hint" class="notice"></div><div class="section-heading"><h2>ექვსი მთავარი კითხვა</h2><button type="button" class="text-button" data-action="fill-questions" data-id="${id}">ფოკუსიდან შევსება</button></div><div class="form-grid">${D.questions.map(([key,title,hint])=>area('q-'+key,`${title} — ${hint}`,e.questions[key])).join('')}</div><details class="form-details"><summary>დამატებითი ქოუჩინგის დეტალები (ორი გუნდი, პროგრესია, შენიშვნები)</summary><div class="form-details-body"><div class="section-heading" style="margin-top:0"><h2>ორი გუნდის ამოცანები</h2></div><div class="form-grid">${area('primary','ძირითადი თემა')}${area('secondary','მეორადი თემა · გეგმა B')}${area('opponent','მოწინააღმდეგის თემა')}${area('opponentSecondary','მოწინააღმდეგის მეორადი თემა')}</div><div class="section-heading"><h2>მარტივიდან რთულისკენ</h2></div><div class="form-grid">${area('simplify','როგორ გავამარტივოთ?')}${area('progress','როგორ გავართულოთ?')}<label class="field full">შენიშვნები / ქოუჩინგი<textarea name="notes" maxlength="8000">${esc(e.notes)}</textarea></label></div></div></details></div><div class="modal-footer"><button type="button" class="button" data-action="close">გაუქმება</button><button type="submit" class="button dark">ცვლილებების შენახვა</button></div></form>`);updateLoadHint();
}
function updateLoadHint(){const f=$('#exercise-form');if(!f)return;const data=new FormData(f),n=Number(data.get('sets')),work=Number(data.get('work')),rest=Number(data.get('rest')),total=n*work+Math.max(0,n-1)*rest,minutes=Number(data.get('minutes'));$('#load-hint').textContent=`${n} × ${work} წთ + ${Math.max(0,n-1)} × ${rest} წთ დასვენება = ${total} წთ. ${total>minutes?'ეს აღემატება სავარჯიშოს ხანგრძლივობას — გადაამოწმე დატვირთვა.':`დარჩენილი ${minutes-total} წთ შეგიძლია ახსნასა და ორგანიზებას დაუთმო.`}`;$('#load-hint').className=`notice ${total>minutes?'amber':''}`;}
function lessonDialog(i){const l=D.lessons[i];openModal(modalHead(l.title,l.tag)+`<div class="modal-body"><p>${l.intro}</p><ul class="lesson-points">${l.points.map(p=>`<li>${esc(p)}</li>`).join('')}</ul><div class="section-heading"><h2>ორიგინალი გვერდები</h2></div><div class="source-links">${l.pages.map(p=>`<button class="button" data-action="source" data-page="${p}">გვ. ${p}</button>`).join('')}</div></div><div class="modal-footer"><button class="button dark" data-action="close">დასრულება</button></div>`);}
function treeHTML(m){const p=phaseOf(m);if(!m.principle)return '<p class="muted">პრინციპი ჯერ არ არის არჩეული.</p>';return `<h3>${esc(principleOf(m).title)}</h3><div class="link-tree">${m.subs.map(id=>{const sub=p.subs.find(s=>s.id===id),children=m.micros.filter(mid=>m.links[mid]===id);return `<h4>${esc(sub.title)}</h4>${children.length?`<ul>${children.map(mid=>`<li>${esc(p.micros.find(v=>v.id===mid).title)}</li>`).join('')}</ul>`:'<p class="muted">მოქმედება ჯერ არ არის მიბმული.</p>'}`;}).join('')}</div>${m.micros.some(id=>!m.links[id])?`<p class="muted">კავშირის გარეშე: ${m.micros.filter(id=>!m.links[id]).map(id=>esc(p.micros.find(v=>v.id===id).title)).join(' · ')}</p>`:''}`;}
function sourcePresentation(page=1){state.presentation={kind:'source',index:Math.max(0,Math.min(51,page-1))};renderPresentation();}
function sessionPresentation(){state.presentation={kind:'session',index:0};renderPresentation();}
function sessionSlide(index){const s=store.session,t=stats();if(index===0)return `<div class="slide-kicker">სავარჯიშო სესია · ${esc(s.team)} · ${esc(s.date)}</div><h1>${esc(s.title)}</h1><div class="slide-meta"><span class="tag">${t.total} წუთი</span><span class="tag">${s.exercises.length} სავარჯიშო</span><span class="tag">${t.gamePercent}% სათამაშო ფორმა ძირითად ნაწილში</span></div><div class="slide-body"><div><h3>სესიის მიმდინარეობა</h3><ul class="lesson-points">${s.exercises.map(e=>`<li>${esc(e.title)} <span class="muted">· ${e.minutes} წთ</span></li>`).join('')||'<li>სავარჯიშოები ჯერ არ არის დამატებული.</li>'}</ul></div><div>${s.exercises.length?pitchSVG(s.exercises.find(e=>e.board.pieces.length)?.board||s.exercises[0].board):''}<ul class="check-list">${validations().map(([ok,t])=>`<li><span class="check-dot ${ok?'':'warn'}">${ok?'✓':'!'}</span>${t}</li>`).join('')}</ul></div></div>`;
 if(index===s.exercises.length+1)return `<div class="slide-kicker">რეფლექსია და შემდეგი ნაბიჯები</div><h1>რას ვიღებთ ამ სესიიდან?</h1><div class="slide-body"><div>${[['positive','რა იყო დადებითი?'],['negative','რა იყო უარყოფითი?'],['next','რას ვაუმჯობესებთ შემდეგზე?']].map(([k,title])=>`<h3>${title}</h3><p>${esc(s.reflection[k]||'შეფასება ჯერ არ არის შევსებული.')}</p>`).join('')}</div><div><h3>სესიის შეფასება</h3><ul class="lesson-points">${D.review.map((r,i)=>`<li>${r.title}: ${s.ratings[i]||'—'} / 5</li>`).join('')}</ul></div></div>`;
 const e=s.exercises[index-1];return `<div class="slide-kicker">${D.stages.find(p=>p.id===e.stage).title} · ${esc(e.format)} · ${e.minutes} წუთი</div><h1>${esc(e.title)}</h1><div class="slide-meta"><span class="tag">${e.players} მოთამაშე</span><span class="tag">${e.width} × ${e.length} მ</span><span class="tag">${D.resistance[e.resistance]}</span><span class="tag">${e.sets} × ${e.work} წთ · დასვენება ${e.rest} წთ</span></div><div class="slide-body"><div>${treeHTML(e.model)}<h3>ქოუჩინგი</h3><p>${esc(e.questions.how||e.notes||'მოქმედებები ჯერ არ არის აღწერილი.')}</p></div><div>${pitchSVG(e.board)}<p style="font-size:13px;margin-top:15px"><b>მიზანი:</b> ${esc(e.questions.why||e.primary||'—')}<br><b>გართულება:</b> ${esc(e.progress||'—')}</p></div></div>`;
}
function renderPresentation(){const p=state.presentation;if(!p)return;const source=p.kind==='source',total=source?52:store.session.exercises.length+2;openModal(modalHead(source?'სავარჯიშო მეთოდოლოგია · ორიგინალი PDF':esc(store.session.title))+`<div class="${source?'source-stage':'presentation-stage'}">${source?`<img src="assets/slides/page-${String(p.index+1).padStart(2,'0')}.jpg" alt="სავარჯიშო მეთოდოლოგიის ორიგინალი PDF, გვერდი ${p.index+1}">`:sessionSlide(p.index)}</div><div class="presentation-controls"><button class="button" data-action="previous-slide" ${p.index===0?'disabled':''}>წინა</button><div class="controls-middle">${source?`<select class="source-page-select" data-change="source-page" aria-label="PDF-ის გვერდი">${Array.from({length:52},(_,i)=>`<option value="${i}" ${i===p.index?'selected':''}>გვ. ${i+1}</option>`).join('')}</select>`:`<span>${p.index+1} / ${total}</span>`}<span class="slide-help">${source?'/ 52 · ':''}კლავიატურის ისრები · Esc დახურვა</span>${source?`<a class="text-button" href="${encodeURI('A სავარჯიშო მეთოდოლოგია.pdf')}#page=${p.index+1}" target="_blank" rel="noopener">PDF</a>`:''}</div><button class="button dark" data-action="next-slide" ${p.index===total-1?'disabled':''}>შემდეგი</button></div>`,'presentation-dialog');}
function slide(delta){if(!state.presentation)return;const p=state.presentation,total=p.kind==='source'?52:store.session.exercises.length+2;p.index=Math.min(total-1,Math.max(0,p.index+delta));renderPresentation();}
function download(filename,content,type){const a=document.createElement('a'),url=URL.createObjectURL(new Blob([content],{type}));a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);}
function exportSession(s=store.session){download(`metodi-${s.date||'session'}.json`,JSON.stringify({app:'metodi',version:1,session:s},null,2),'application/json');toast('სესიის ფაილი ჩამოიტვირთა.');}
function archive(){const copy=clone(store.session);copy.id=uid();copy.created=new Date().toISOString();store.saved.unshift(copy);save();toast('სესიის ასლი შენახულია ბიბლიოთეკაში.');if(state.view==='library')render();}
function loadSession(s){archive();store.session=clone(s);store.session.id=uid();setActive(store.session.exercises[0]?.id||null);save();goto('planner');render();}
function fitPrintToOnePage(){
 const root=$('#print-root'),inner=root.querySelector('.print-fit-inner');
 if(!inner)return;
 const targetW=1076,targetH=716;
 root.classList.add('measuring');
 inner.style.zoom='';
 inner.style.transform='';
 inner.style.width=`${targetW}px`;
 let scale=1;
 if(inner.scrollHeight>targetH){
  for(let s=0.96;s>=0.42;s-=0.02){
   inner.style.width=`${Math.round(targetW/s)}px`;
   if(inner.scrollHeight*s<=targetH){scale=s;break;}
   scale=s;
  }
 }
 root.classList.remove('measuring');
 if(scale<1){
  inner.style.width=`${(100/scale).toFixed(3)}%`;
  inner.style.zoom=String(scale.toFixed(4));
 }else{
  inner.style.width='100%';
  inner.style.zoom='';
 }
}
function printSession(){
 document.body.classList.add('print-sheet-mode');
 const s=store.session,t=stats(),exCount=Math.max(1,s.exercises.length);
 const cols=exCount<=6?exCount:Math.ceil(exCount/2);
 const ratings=D.review.map((r,i)=>`${r.title}: ${s.ratings[i]||'—'}/5`).join(' · ');
 const refl=[['დადებითი',s.reflection.positive],['უარყოფითი',s.reflection.negative],['შემდეგზე',s.reflection.next]].filter(([,v])=>v.trim()).map(([k,v])=>`<b>${k}:</b> ${esc(v)}`).join(' · ');
 $('#print-root').innerHTML=`<div class="print-one-page"><div class="print-fit-inner print-session-layout">
  <div class="ps-header">
   <div><h1>${esc(s.title)}</h1><p>${esc(s.team)} · ${esc(formatSheetDate(s.date))} · ${t.total} / ${s.target} წთ · სათამაშო ფორმა ${t.gamePercent}%</p></div>
   <div class="ps-checks">${validations().slice(1,6).map(([ok,text])=>`<span class="ps-badge ${ok?'ok':'warn'}">${ok?'✓':'!'} ${esc(text)}</span>`).join('')}</div>
  </div>
  <div class="ps-exercises" style="--ps-cols:${cols}">
   ${s.exercises.length?s.exercises.map((e,idx)=>{
    const st=D.stages.find(p=>p.id===e.stage),pr=principleOf(e.model),ph=phaseOf(e.model);
    const subs=e.model.subs.map(id=>ph?.subs.find(v=>v.id===id)?.title).filter(Boolean);
    const micros=e.model.micros.map(id=>ph?.micros.find(v=>v.id===id)?.title).filter(Boolean);
    const coachLines=[e.questions.what&&`<b>რა:</b> ${esc(e.questions.what)}`,e.questions.how&&`<b>როგორ:</b> ${esc(e.questions.how)}`,e.questions.why&&`<b>რატომ:</b> ${esc(e.questions.why)}`,e.progress&&`<b>გართულება:</b> ${esc(e.progress)}`].filter(Boolean);
    return `<article class="ps-card">
     <div class="ps-card-top"><span class="ps-stage" style="background:${st.color}">${esc(st.title)}</span><span class="ps-min">${e.minutes} წთ</span></div>
     <h2 class="ps-title">${idx+1}. ${esc(e.title)}</h2>
     <div class="ps-meta">${esc(e.format)} · ${e.players} მოთ. · ${e.width}×${e.length}მ · ${e.sets}×${e.work}წთ (${e.rest}წთ)</div>
     <div class="ps-model">${pr?`<div><b>პრინციპი:</b> ${esc(pr.title)}</div>`:''}${subs.length?`<div><b>ქვე:</b> ${esc(subs.join(', '))}</div>`:''}${micros.length?`<div><b>ქვე-ქვე:</b> ${esc(micros.join(', '))}</div>`:''}</div>
     ${coachLines.length?`<div class="ps-notes">${coachLines.map(l=>`<div>${l}</div>`).join('')}</div>`:''}
     <div class="ps-board">${pitchSVG(e.board,false)}</div>
    </article>`;
   }).join(''):'<p class="muted">სავარჯიშოები არ არის დამატებული.</p>'}
  </div>
  <div class="ps-review"><strong>სესიის შეფასება:</strong> ${esc(ratings)}${refl?`<div class="ps-refl">${refl}</div>`:''}</div>
 </div></div>`;
 fitPrintToOnePage();
 window.print();
}
function printSheet(sh=currentSheet(),dateIso=store.session.date){
 document.body.classList.add('print-sheet-mode');
 $('#print-root').innerHTML=`<div class="print-one-page"><div class="print-fit-inner">${renderSheetPaper(sh,dateIso,true)}</div></div>`;
 fitPrintToOnePage();
 window.print();
}
window.addEventListener('afterprint',()=>document.body.classList.remove('print-sheet-mode'));
function compressImageFile(file,maxDim=860,keepAlpha=false){
 return new Promise((resolve,reject)=>{
  const url=URL.createObjectURL(file);
  const img=new Image();
  img.onload=()=>{
   URL.revokeObjectURL(url);
   const scale=Math.min(1,maxDim/Math.max(img.width||1,img.height||1));
   const w=Math.max(1,Math.round(img.width*scale)),h=Math.max(1,Math.round(img.height*scale));
   const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
   const ctx=canvas.getContext('2d');
   if(!keepAlpha){ctx.fillStyle='#ffffff';ctx.fillRect(0,0,w,h);}
   ctx.drawImage(img,0,0,w,h);
   let out=keepAlpha?canvas.toDataURL('image/png'):canvas.toDataURL('image/jpeg',0.78);
   if(!safeImage(out))out=canvas.toDataURL('image/jpeg',0.58);
   if(!safeImage(out))reject(Error('too-large'));else resolve(out);
  };
  img.onerror=()=>{URL.revokeObjectURL(url);reject(Error('decode'));};
  img.src=url;
 });
}
function boardSnapshot(){if(exercise()){state.undo.push(clone(exercise().board));if(state.undo.length>30)state.undo.shift();}}
function boardChanged(){save();render();}
function changePrinciple(id){const m=currentModel(),p=D.phases.find(p=>p.id===state.phase);if(!exercise())return;if(m.principle===id)return;const apply=()=>{exercise().model={phase:p.id,principle:id,subs:[],micros:[],links:{}};save();render();};if(m.principle&&(m.subs.length||m.micros.length))confirmAction('შევცვალოთ მთავარი პრინციპი?','ამ სავარჯიშოს არსებული ქვე და ქვე-ქვე პრინციპები გასუფთავდება. ახალი კავშირების არჩევას თავიდან დაიწყებ.',apply);else apply();}
function modelToggle(kind,id,checked){const m=currentModel();if(!exercise()||!m.principle||m.phase!==state.phase)return;const list=kind==='sub'?m.subs:m.micros,max=kind==='sub'?3:4;if(checked&&list.length>=max){toast(`ამ ვარჯიშში მაქსიმუმ ${max} ${kind==='sub'?'ქვეპრინციპი':'ქვე-ქვე პრინციპი'} აირჩიე.`);return false;}if(checked){list.push(id);if(kind==='micro')m.links[id]='';}else{list.splice(list.indexOf(id),1);if(kind==='sub')Object.keys(m.links).forEach(key=>{if(m.links[key]===id)m.links[key]='';});else delete m.links[id];}save();return true;}
const actions={
 'close':closeModal,'phase':b=>{state.phase=b.dataset.id;state.query='';render();},'principle':b=>changePrinciple(b.dataset.id),
 'go-planner':()=>goto('planner'),'source':b=>sourcePresentation(Number(b.dataset.page)||1),'lesson':b=>lessonDialog(Number(b.dataset.id)),
 'add-exercise':addExerciseDialog,'create-exercise':b=>createExercise(b.dataset.id),'edit-exercise':b=>editExercise(b.dataset.id),
 'edit-model':b=>{setActive(b.dataset.id);goto('model');},'edit-board':b=>{setActive(b.dataset.id);goto('board');},
 'duplicate-exercise':b=>{if(store.session.exercises.length>=50){toast('მაქსიმუმ 50 სავარჯიშო.');return;}const i=store.session.exercises.findIndex(e=>e.id===b.dataset.id),copy=clone(store.session.exercises[i]);copy.id=uid();copy.title+=' · ასლი';store.session.exercises.splice(i+1,0,copy);save();render();toast('სავარჯიშოს ასლი დამატებულია.');},
 'delete-exercise':b=>confirmAction('წავშალოთ სავარჯიშო?','ამ სესიიდან წაიშლება სავარჯიშო, მისი პრინციპების კავშირები და ტაქტიკური დაფა.',()=>{store.session.exercises=store.session.exercises.filter(e=>e.id!==b.dataset.id);if(state.active===b.dataset.id)setActive(store.session.exercises[0]?.id||null);save();render();}),
 'move-up':b=>moveExercise(b.dataset.id,-1),'move-down':b=>moveExercise(b.dataset.id,1),
 'archive':archive,'export':()=>exportSession(),'export-saved':b=>exportSession(store.saved.find(s=>s.id===b.dataset.id)),
 'import':()=>$('#import-file').click(),'new-session':()=>confirmAction('დავიწყოთ ახალი სესია?','მიმდინარე სამუშაოს ასლი ავტომატურად შეინახება ბიბლიოთეკაში.',()=>{archive();store.session=newSession();setActive(null);save();goto('planner');render();}),
 'load-session':b=>loadSession(store.saved.find(s=>s.id===b.dataset.id)),
 'delete-session':b=>confirmAction('წავშალოთ შენახული ასლი?','მიმდინარე სამუშაო სესია არ შეიცვლება.',()=>{store.saved=store.saved.filter(s=>s.id!==b.dataset.id);save();render();}),
 'present':sessionPresentation,'previous-slide':()=>slide(-1),'next-slide':()=>slide(1),'print':printSession,
 'rate':b=>{const key=b.dataset.id,n=Number(b.dataset.value);if(store.session.ratings[key]===n)delete store.session.ratings[key];else store.session.ratings[key]=n;save();render();},
 'tool':b=>{state.tool=b.dataset.id;state.lineStart=null;render();},
 'undo-board':()=>{if(state.undo.length){exercise().board=state.undo.pop();state.piece=null;state.lineStart=null;boardChanged();}},
 'clear-board':()=>{boardSnapshot();exercise().board.pieces=[];exercise().board.lines=[];state.piece=null;state.lineStart=null;boardChanged();},
 'preset':b=>{boardSnapshot();exercise().board=presetBoard(b.dataset.id);state.piece=null;state.lineStart=null;boardChanged();},
 'delete-piece':()=>{if(state.piece){boardSnapshot();exercise().board.pieces=exercise().board.pieces.filter(p=>p.id!==state.piece);state.piece=null;boardChanged();}},
 'board-svg':()=>{const svg=pitchSVG(exercise().board).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ');download('metodi-tactical-board.svg',svg,'image/svg+xml');toast('ტაქტიკური დაფა ჩამოიტვირთა.');},
 'fill-questions':b=>{const e=store.session.exercises.find(e=>e.id===b.dataset.id),f=$('#exercise-form'),p=phaseOf(e.model);f.elements['q-what'].value=principleOf(e.model)?.title||'';f.elements['q-how'].value=e.model.micros.map(id=>p.micros.find(v=>v.id===id).title).join('; ');f.elements['q-when'].value=p.title;toast('რა, როგორ და როდის შევსებულია არჩეული ფოკუსიდან.');},
 'sheet-mode':b=>{state.sheetMode=['edit','preview','library'].includes(b.dataset.id)?b.dataset.id:'edit';render();},
 'sheet-save':()=>saveCurrentSheet(false),
 'sheet-save-new':()=>saveCurrentSheet(true),
 'sheet-new':()=>{store.session.sheet=blankSheet(false);state.editingSheetId=null;state.sheetMode='edit';save();render();toast('დაწყებულია ახალი ცარიელი კონსპექტი.');},
 'sheet-open':b=>openSavedSheet(b.dataset.id,'edit'),
 'sheet-preview-saved':b=>openSavedSheet(b.dataset.id,'preview'),
 'sheet-duplicate-saved':b=>{const list=savedSheets(),orig=list.find(x=>x.id===b.dataset.id);if(!orig)return;if(list.length>=100){toast('ბიბლიოთეკაში მაქსიმუმ 100 კონსპექტია.');return;}const copy=clone(orig);copy.id=uid();copy.name+=' · ასლი';copy.updated=new Date().toISOString();copy.data.blocks.forEach(bl=>{bl.id=uid();});list.unshift(copy);save();render();toast('კონსპექტის ასლი შენახულია.');},
 'sheet-print-saved':b=>{const rec=savedSheets().find(x=>x.id===b.dataset.id);if(rec)printSheet(rec.data,rec.date);},
 'sheet-delete-saved':b=>confirmAction('წავშალოთ შენახული კონსპექტი?','კონსპექტი წაიშლება ბიბლიოთეკიდან.',()=>{store.sheets=savedSheets().filter(x=>x.id!==b.dataset.id);if(state.editingSheetId===b.dataset.id)state.editingSheetId=null;save();render();toast('კონსპექტი წაშლილია.');}),
 'print-sheet':()=>printSheet(),
 'sheet-upload-logo':()=>{state.uploadTarget={kind:'logo'};$('#sheet-image-file').click();},
 'sheet-clear-logo':()=>{currentSheet().logo='';save();render();toast('ლოგო წაშლილია.');},
 'sheet-equip':b=>{const sh=currentSheet(),item=b.dataset.id,parts=sh.equipment.split(',').map(v=>v.trim()).filter(Boolean),idx=parts.indexOf(item);if(idx>=0)parts.splice(idx,1);else parts.push(item);sh.equipment=parts.join(', ');save();render();},
 'sheet-from-model':()=>{const m=currentModel(),sh=currentSheet(),p=phaseOf(m);if(!m.principle){toast('სათამაშო მოდელში ჯერ პრინციპი არ არის არჩეული.');return;}sh.phase=m.phase;sh.principle=m.principle;sh.subs=[...m.subs];sh.micros=[...m.micros];sh.highlightMicro=m.micros[0]||'';if(!sh.what)sh.what=principleOf(m)?.title||'';if(!sh.how)sh.how=m.micros.map(id=>p.micros.find(v=>v.id===id)?.title).filter(Boolean).join(', ');save();render();toast('პრინციპები გადმოტანილია სათამაშო მოდელიდან.');},
 'sheet-remove-sub':b=>{const sh=currentSheet();sh.subs=sh.subs.filter(id=>id!==b.dataset.id);save();render();},
 'sheet-remove-micro':b=>{const sh=currentSheet();sh.micros=sh.micros.filter(id=>id!==b.dataset.id);if(sh.highlightMicro===b.dataset.id)sh.highlightMicro='';save();render();},
 'sheet-highlight-micro':b=>{const sh=currentSheet();sh.highlightMicro=sh.highlightMicro===b.dataset.id?'':b.dataset.id;save();render();},
 'sheet-tactics-from-blocks':()=>{const sh=currentSheet(),titles=sh.blocks.map(bl=>bl.title.trim()).filter(Boolean);if(!titles.length){toast('ჯერ შეავსე ქვედა ბლოკების სათაურები.');return;}sh.tactics=titles.join(' | ');save();render();toast('ტაქტიკა შევსებულია ბლოკების სათაურებიდან.');},
 'sheet-fill-5w':()=>{const sh=currentSheet(),p=D.phases.find(v=>v.id===sh.phase);if(!p)return;const pr=p.principles.find(v=>v.id===sh.principle);sh.what=pr?.title||sh.what;const micros=sh.micros.map(id=>p.micros.find(v=>v.id===id)?.title).filter(Boolean);if(micros.length)sh.how=micros.join(', ');if(!sh.who)sh.who=p.id==='defend'||p.id==='loss'?'უბურთო გუნდი':'ბურთიანი გუნდი';save();render();toast('კითხვები შევსებულია არჩეული პრინციპებიდან.');},
 'sheet-add-block':()=>{const sh=currentSheet();if(sh.blocks.length>=6)return;sh.blocks.push({id:uid(),title:'',desc:DEFAULT_BLOCK_DESC,image:'',boardExerciseId:''});save();render();},
 'sheet-delete-block':b=>{const sh=currentSheet();if(sh.blocks.length<=1)return;sh.blocks=sh.blocks.filter(bl=>bl.id!==b.dataset.id);save();render();},
 'sheet-upload-block':b=>{state.uploadTarget={kind:'block',id:b.dataset.id};$('#sheet-image-file').click();},
 'sheet-clear-image':b=>{const bl=currentSheet().blocks.find(x=>x.id===b.dataset.id);if(bl){bl.image='';save();render();}}
};
function moveExercise(id,d){const es=store.session.exercises,i=es.findIndex(e=>e.id===id);if(i+d<0||i+d>=es.length)return;[es[i],es[i+d]]=[es[i+d],es[i]];save();render();}
document.addEventListener('click',event=>{const button=event.target.closest('[data-action]');if(button&&!button.disabled)actions[button.dataset.action]?.(button);});
document.addEventListener('change',event=>{
 const el=event.target;
 if(el.dataset.change==='active'){setActive(el.value);render();}
 if(el.dataset.change==='source-page'){state.presentation.index=Number(el.value);renderPresentation();}
 if(el.dataset.model){const scrollA=$('#sub-options')?.scrollTop,scrollB=$('#micro-options')?.scrollTop;modelToggle(el.dataset.model,el.value,el.checked);const selector=`input[data-model="${el.dataset.model}"][value="${el.value}"]`;render();if($('#sub-options'))$('#sub-options').scrollTop=scrollA;if($('#micro-options'))$('#micro-options').scrollTop=scrollB;$(selector)?.focus({preventScroll:true});}
 if(el.dataset.link){currentModel().links[el.dataset.link]=el.value;save();const scroll=$('#micro-options').scrollTop;render();$('#micro-options').scrollTop=scroll;$(`[data-link="${el.dataset.link}"]`)?.focus({preventScroll:true});}
 if(el.dataset.session){if(el.dataset.session==='target'){if(!el.checkValidity()||!bounded(Number(el.value),1,600)){el.reportValidity();el.value=store.session.target;return;}store.session.target=Number(el.value);}else store.session[el.dataset.session]=el.value;save();render();}
 if(el.dataset.board){boardSnapshot();exercise().board[el.dataset.board]=el.checked;boardChanged();}
 if(el.dataset.review){store.session.checks[el.dataset.review]=el.checked;save();const y=window.scrollY;render();window.scrollTo(0,y);$(`[data-review="${el.dataset.review}"]`)?.focus({preventScroll:true});}
 if(el.id==='piece-label'){const piece=exercise()?.board.pieces.find(p=>p.id===state.piece);if(piece){boardSnapshot();piece.label=el.value;boardChanged();}}
 if(el.dataset.sheetSelect==='phase'){const sh=currentSheet();sh.phase=el.value;sh.principle='';sh.subs=[];sh.micros=[];sh.highlightMicro='';save();render();}
 if(el.dataset.sheetSelect==='principle'){currentSheet().principle=el.value;save();render();}
 if(el.dataset.sheetAdd==='sub'&&el.value){const sh=currentSheet();if(sh.subs.length<10&&!sh.subs.includes(el.value)){sh.subs.push(el.value);save();render();}}
 if(el.dataset.sheetAdd==='micro'&&el.value){const sh=currentSheet();if(sh.micros.length<10&&!sh.micros.includes(el.value)){sh.micros.push(el.value);save();render();}}
 if(el.dataset.blockBoard){const bl=currentSheet().blocks.find(x=>x.id===el.dataset.blockBoard);if(bl){bl.boardExerciseId=el.value;if(el.value)bl.image='';save();render();}}
});
function syncBlockParts(box){
 if(!box)return;
 const bl=currentSheet().blocks.find(x=>x.id===box.dataset.blockBox);
 if(!bl)return;
 const get=k=>box.querySelector(`[data-block-part="${k}"]`)?.value||'';
 bl.desc=composeBlockDesc({explain:get('explain'),rules:get('rules'),space:get('space'),time:get('time')});
 save();
}
document.addEventListener('input',event=>{const el=event.target;if(el.id==='model-search'){state.query=el.value;const pos=el.selectionStart;render();const search=$('#model-search');search.focus({preventScroll:true});search.setSelectionRange(pos,pos);}if(el.id==='sheet-search'){state.sheetQuery=el.value;const pos=el.selectionStart;render();const search=$('#sheet-search');search.focus({preventScroll:true});search.setSelectionRange(pos,pos);}if(el.dataset.reflection){store.session.reflection[el.dataset.reflection]=el.value;save();}if(el.dataset.sheet){currentSheet()[el.dataset.sheet]=el.value;save();}if(el.dataset.blockPart){syncBlockParts(el.closest('[data-block-box]'));}if(el.dataset.blockField){const bl=currentSheet().blocks.find(x=>x.id===el.dataset.id);if(bl){bl[el.dataset.blockField]=el.value;save();}}if(el.closest('#exercise-form'))updateLoadHint();});
$('#sheet-image-file').addEventListener('change',async event=>{
 const file=event.target.files[0],target=state.uploadTarget;
 event.target.value='';
 if(!file||!target)return;
 try{
  const isLogo=target.kind==='logo';
  const dataUrl=await compressImageFile(file,isLogo?240:860,isLogo);
  if(isLogo){currentSheet().logo=dataUrl;toast('ლოგო ატვირთულია.');}
  else{const bl=currentSheet().blocks.find(x=>x.id===target.id);if(bl){bl.image=dataUrl;bl.boardExerciseId='';toast('სქემის ფოტო ატვირთულია.');}}
  save();render();
 }catch(e){toast('ფოტო ვერ ჩაიტვირთა. აირჩიე PNG, JPG ან WebP სურათი.');}
});
document.addEventListener('submit',event=>{if(event.target.id!=='exercise-form')return;event.preventDefault();const form=event.target,data=new FormData(form),e=store.session.exercises.find(e=>e.id===form.dataset.id);if(!form.checkValidity()){form.reportValidity();return;}for(const key of ['title','stage','format','primary','secondary','opponent','opponentSecondary','simplify','progress','notes'])e[key]=String(data.get(key));for(const key of ['minutes','players','width','length','resistance','sets','work','rest'])e[key]=Number(data.get(key));e.game=data.has('game');D.questions.forEach(([key])=>{e.questions[key]=String(data.get('q-'+key));});save();closeModal();render();toast('სავარჯიშო შენახულია.');});
$('#import-file').addEventListener('change',async event=>{const file=event.target.files[0];if(!file)return;try{if(file.size>2*1024*1024)throw Error('size');const parsed=JSON.parse(await file.text());if(parsed.app!=='metodi'||parsed.version!==1||!validSession(parsed.session))throw Error('schema');const imported=clone(parsed.session);imported.id=uid();store.saved.unshift(imported);save();goto('library');render();toast('სესია დაემატა ბიბლიოთეკას. მიმდინარე სამუშაო შენარჩუნებულია.');}catch(e){toast('ფაილი ვერ შემოვიტანე. აირჩიე მეთოდიდან ექსპორტირებული JSON (მაქს. 2 MB).');}finally{event.target.value='';}});
let drag=null;
function pitchPoint(event,svg){const p=new DOMPoint(event.clientX,event.clientY).matrixTransform(svg.getScreenCTM().inverse());return {x:Math.round(Math.max(20,Math.min(980,p.x))),y:Math.round(Math.max(20,Math.min(600,p.y)))};}
document.addEventListener('pointerdown',event=>{const svg=event.target.closest('#pitch');if(!svg||event.button!==0)return;const b=exercise().board,point=pitchPoint(event,svg),node=event.target.closest('[data-piece]');
 if(state.tool==='move'&&node){event.preventDefault();state.piece=node.dataset.piece;const piece=b.pieces.find(p=>p.id===state.piece);drag={id:piece.id,node,svg,start:point,x:piece.x,y:piece.y,before:clone(b),moved:false};svg.setPointerCapture(event.pointerId);return;}
 if(state.tool==='move'){if(state.piece){const piece=b.pieces.find(p=>p.id===state.piece);if(piece){boardSnapshot();piece.x=point.x;piece.y=point.y;boardChanged();}}return;}
 if(state.tool==='line'){if(!state.lineStart){state.lineStart=point;render();}else if(b.lines.length<100){boardSnapshot();b.lines.push({id:uid(),x1:state.lineStart.x,y1:state.lineStart.y,x2:point.x,y2:point.y});state.lineStart=null;boardChanged();}else toast('დაფაზე მაქსიმუმ 100 მოძრაობის ხაზია.');return;}
 if(b.pieces.length>=100){toast('დაფაზე მაქსიმუმ 100 ობიექტია.');return;}boardSnapshot();b.pieces.push({id:uid(),type:state.tool,...point,label:['ball','cone'].includes(state.tool)?'':String(b.pieces.filter(p=>p.type===state.tool).length+1)});boardChanged();
});
document.addEventListener('pointermove',event=>{if(!drag)return;const point=pitchPoint(event,drag.svg);if(Math.abs(point.x-drag.start.x)+Math.abs(point.y-drag.start.y)>3)drag.moved=true;if(drag.moved){const p=exercise().board.pieces.find(p=>p.id===drag.id);p.x=Math.max(20,Math.min(980,drag.x+point.x-drag.start.x));p.y=Math.max(20,Math.min(600,drag.y+point.y-drag.start.y));drag.node.setAttribute('transform',`translate(${p.x} ${p.y})`);}});
document.addEventListener('pointerup',()=>{if(!drag)return;if(drag.moved){state.undo.push(drag.before);if(state.undo.length>30)state.undo.shift();save();}const id=drag.id;drag=null;render();$(`[data-piece="${id}"]`)?.focus({preventScroll:true});});
document.addEventListener('pointercancel',()=>{if(drag){exercise().board=drag.before;drag=null;render();}});
document.addEventListener('keydown',event=>{
 const el=event.target;
 if(el.matches?.('textarea[data-block-part="rules"]')&&event.key==='Enter'&&!event.shiftKey){
  const start=el.selectionStart,end=el.selectionEnd,val=el.value;
  const lineStart=val.lastIndexOf('\n',start-1)+1;
  const lineText=val.slice(lineStart,start);
  event.preventDefault();
  if(/^\s*•\s*$/.test(lineText)){
   el.value=val.slice(0,lineStart)+val.slice(end);
   el.setSelectionRange(lineStart,lineStart);
  }else{
   const insert='\n• ';
   el.value=val.slice(0,start)+insert+val.slice(end);
   const pos=start+insert.length;
   el.setSelectionRange(pos,pos);
  }
  syncBlockParts(el.closest('[data-block-box]'));
  return;
 }
 const input=event.target.closest('input,textarea,select');if(state.presentation&&!input){if(['ArrowRight','ArrowLeft'].includes(event.key)){event.preventDefault();slide(event.key==='ArrowRight'?1:-1);}return;}if(input||$('#modal').open)return;
 if(state.view==='board'&&state.piece&&['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Delete','Backspace'].includes(event.key)){event.preventDefault();if(['Delete','Backspace'].includes(event.key)){actions['delete-piece']();return;}const p=exercise().board.pieces.find(p=>p.id===state.piece);if(!p)return;boardSnapshot();const amount=event.shiftKey?20:5;p.x=Math.max(20,Math.min(980,p.x+(event.key==='ArrowRight'?amount:event.key==='ArrowLeft'?-amount:0)));p.y=Math.max(20,Math.min(600,p.y+(event.key==='ArrowDown'?amount:event.key==='ArrowUp'?-amount:0)));boardChanged();$(`[data-piece="${esc(p.id)}"]`)?.focus({preventScroll:true});}
 if(state.view==='board'&&event.key==='Enter'&&event.target.dataset.piece){state.piece=event.target.dataset.piece;state.tool='move';render();$(`[data-piece="${state.piece}"]`)?.focus({preventScroll:true});}
});
$('#modal').addEventListener('close',()=>{state.presentation=null;});
window.addEventListener('hashchange',()=>{if($('#modal').open)closeModal();render();window.scrollTo(0,0);});
window.addEventListener('storage',event=>{if(event.key===KEY){storageError='სხვა ჩანართმა შეცვალა სამუშაო სივრცე. შენი მიმდინარე ცვლილებები ექსპორტით შეინახე, შემდეგ განაახლე გვერდი.';render();}});
render();
if(!storageError)save();
