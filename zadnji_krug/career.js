// Dopune karijere: postignuća, statistika, rekordi i popunjavanje starih spremljenih igara.
const REC_KEY='zadnji-krug-rekordi';
const Records={
 all(){try{return JSON.parse(localStorage.getItem(REC_KEY))||{}}catch(e){return{}}},
 get(tr,car){const r=this.all()[tr+'-'+car];return r&&r.t>0&&Array.isArray(r.g)?r:null},
 put(tr,car,t,g){const a=this.all();a[tr+'-'+car]={t,g};try{localStorage.setItem(REC_KEY,JSON.stringify(a))}catch(e){}}};
// x: {me,pos,dead,o,win} iz završene utrke; S: karijera nakon obračuna; R: mjesto na ljestvici
const ACH=[
 ['prva','Prva pobjeda','Pobijedi u bilo kojoj utrci karijere',x=>x.win],
 ['deset','Deset pobjeda','Skupi deset pobjeda',(x,S)=>S.wins>=10],
 ['tri','Čistač','Uništi tri protivnika u jednoj utrci',x=>x.me.kills>=3],
 ['mir','Miroljubiv','Pobijedi bez metka i posebnog oružja',x=>x.win&&x.o.type==='utrka'&&!x.me.shots&&!x.me.spUsed&&!x.me.kills],
 ['cist','Bez ogrebotine','Pobijedi s barem 95 % oklopa',x=>x.win&&x.me.hp/x.me.max>=.95],
 ['jedva','Na rezervi','Pobijedi s manje od 15 % oklopa',x=>x.win&&x.me.hp/x.me.max<.15],
 ['elim','Zadnji koji ostaje','Pobijedi u eliminaciji',x=>x.win&&x.o.type==='elim'],
 ['arena','Kralj Jame','Pobijedi u areni',x=>x.win&&x.o.type==='arena'],
 ['bijeg','Neuhvatljiv','Pobjegni policiji',x=>x.win&&x.o.type==='bijeg'],
 ['osveta','Dug je vraćen','Uništi svog osobnog neprijatelja',(x,S)=>S.st.rev>0],
 ['precac','Poznavatelj','Pobijedi uz barem dva prečaca u utrci',x=>x.win&&x.me.scN>=2],
 ['zrak','U zraku','Skoči pet puta u jednoj utrci',x=>x.me.airN>=5],
 ['vlak','Tvrda glava','Preživi sudar s vlakom i završi utrku',x=>x.me.trN>0&&!x.dead],
 ['zajam','Uredan platiša','Vrati zajam na vrijeme',(x,S)=>S.st.loan>0],
 ['munja','Najbrži novac','Posjeduj Munju R',(x,S)=>S.car===5],
 ['max','Sve do kraja','Nadogradi auto do najviše razine',(x,S)=>S.up.e+S.up.t+S.up.a===9],
 ['top10','Među deset','Uđi u prvih deset na ljestvici',(x,S,R)=>R<=10],
 ['prvak','Prvak','Pobijedi Gospodina Nitka',(x,S)=>S.champ]];
const ST0={earn:0,deaths:0,air:0,sc:0,esc:0,rev:0,loan:0};
function fillSave(S){if(!S)return S;if(!Array.isArray(S.wep)||S.wep.length!==2||S.wep.some(k=>!WEAPONS[k]))S.wep=['rak','ulje'];S.look={p:0,c2:'#f3f3f0',num:0,dec:0,...S.look};S.ach=S.ach||{};S.st={...ST0,...S.st};if(S.nem===undefined)S.nem=null;for(const o of S.offers||[])if(!TYPES[o.type])o.type='utrka';return S}
