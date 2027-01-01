/* ---------- saved progress ---------- */
const $=i=>document.getElementById(i),rnd=n=>Math.floor(Math.random()*n),S=208,N=52,KEY='tenkovi-1',LAST=30;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let st={un:1,s:[],hi:0,snd:true,v:0,up:{},ab:'avion',op:0};
try{Object.assign(st,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch{}
/* the old campaign had 40 levels: marks move to the level at the same point of the new one */
if(st.v!==2){const s=[];let k=1;for(let n=1;n<=LAST;n++){const o=Math.round((n-1)*39/29);if(st.s[o])s[n]=st.s[o];if(o<st.un)k=n}while(s[k]&&k<LAST)k++;st.s=s;st.un=k;st.v=2;delete st.pal}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch{}};
const open=n=>n<=st.un||!!st.s[n];

/* ---------- maps: left half and middle column, mirrored; # brick, t/b its top/bottom half, S steel, W water, B bush, I ice ---------- */
const MAPS=[
'....... .##.#.. .#..#.B ....#.B ###...# ..B.#.. S.B.#.# ..B.... ##..##. .....#. .##..b. .#..... .#.....',
'...#... .S.#.#. .#...#. .#.###. .#..... ...SS.B BB....B BB.##.# ...#... .#.#.## .#...t. .##.... .......',
'....... .#.WW.. .#.W..# .#...## .##.#.. ....#.S WWW.#.. ....b.# .##...# .#..B.. .#.BB.. ...B... .#.....',
'.B..... BB.##.# B..#... ..##.S. .#...#. .#.B.#. ...BB.. S#.BB.# .....## .#.#... .#.#.t. .#..... .......',
'...S... .#...#. .#.#.#. .#.#.#S .t.#... S....## ..##... .#.S.B. .#...BB ...#..B .###.t. .#..... .......',
'..II... #.II.#. #.II.#. ..##... .#..SII .#..#II ...##II WW..#.. WW..... ...#.## .#.#.b. .#..... .......',
'...#.#. .#.#.#. .#..... .###.## ...#... .#.S.#B .#...#B .###..B ...#.#. S#...#. ...#... .#.#... .#.....',
'....... .##.##. .#...#. .#.B.#. ...B... WW.BWWW WW.B.WW ...B... .##.#.# .#..#.. ...S.t. .#..... .#.....',
'.B.S... .B.#.#. .#.#.#. .#...S. .##.##. .B..... SB.WW.# .B.W..# .#...## .#.#... ...#.b. .#..... .......',
'....... .S#.#S. .#..#.. ...S..# ##..#.# ..B.#.. .SB...S ..B##.. #...#.# #.S.... ....#t. .#..... .#.....',
'.I..... .I#.#.# .I#.#.# .IS.S.. .I...BB .##.#BB ..#.#.. WW..#.W ...#... .#.#.## .#...t. .##.... .......',
'..S.... #.#.##. #....#. ..SS.#S .#..... .#.##.# ...B#.. S#.B..W ...B#.W .#..#.. .#S..t. .#..... .......',
/* 12 gunboat, 13 ice arena, 14 star fortress, 15 and 16 river crossings */
'....... WWWWWWW WWWWWWW ....... .##..#. .#..... ..S.##. #...#.. ..#...S .##.#.. ....#.. .#..... .......',
'III.... I.....I ..S..II ..S.... .....#. #.....# ...S... .#....I .#..I.. ....I.S ..#.... .##..I. .......',
'....... .##.... .#..... ....... S...... .#..... .##.... ....#.# ..S...# #...#.. .#.##.. .#..... .......',
'....... .##.#.. .#..... ...B.## WW.WWW. WW.WWW. ...B... .#...#. ##.S.#. ..WWW.W ..WWW.W ....... .......',
'....... .#.##.. ...B..# WWWW.WW ....... .##.S.. .#..#.# ..B.... W.WWWWW ......B .#.#... .#..... .......'];
const SHAPES=[[1,2],[1,3],[1,4],[2,1],[2,2],[3,1],[1,1],[1,2,1,1],[2,1,0,1],[1,3,1,1]];
function build(i,seed){let a=seed*7919+i*104729+1;const R=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},q=i/6|0,b=i%6===5;
 const M=Array.from({length:13},()=>Array(7).fill('.')),no=(x,y)=>x<0||y<0||x>6||y>12||y===0&&(x<2||x>4)||y>10&&x>4||y===12&&x>2,
 put=([w,h,ex,ey],k,gap)=>{const x=Math.floor(R()*7),y=Math.floor(R()*13),c=[];for(let j=0;j<h;j++)for(let n=0;n<w;n++)c.push([x+n,y+j]);if(ex!==undefined)c.push([x+(ex?w:-1),y+(ey?h-1:0)]);
  if(c.some(([x,y])=>no(x,y)||M[y][x]!=='.'))return;if(gap)for(const[x,y]of c)for(let j=-1;j<2;j++)for(let n=-1;n<2;n++){const v=M[y+j]?.[x+n];if(v&&v!=='.')return}for(const[x,y]of c)M[y][x]=k};
 if(q===2&&!b)for(let n=0;n<4;n++)put([2+Math.floor(R()*2),1+Math.floor(R()*2)],'W',1);
 for(let n=0;n<160;n++){const sh=SHAPES[Math.floor(R()*SHAPES.length)],z=R();put(sh,b?'#':q===4?(z<.36?'S':'#'):z<.1?'S':z<.2?'b':z<.28?'t':'#',1)}
 for(let n=0;n<(q===1?22:q===3?16:5);n++)put([1+Math.floor(R()*2),1+Math.floor(R()*3)],q===3?'I':'B',0);return M.map(r=>r.join(''))}
/* every entrance must reach the flag; bricks can be shot away */
function sound(m){const at=(x,y)=>m[y]?.[x>6?12-x:x],ok=(x,y)=>{const k=at(x,y);return k&&k!=='S'&&k!=='W'},v=new Set(['4,12']),q=[[4,12]];while(q.length){const[x,y]=q.pop();for(const[a,b]of[[x+1,y],[x-1,y],[x,y+1],[x,y-1]])if(!v.has(a+','+b)&&ok(a,b)){v.add(a+','+b);q.push([a,b])}}
 return['0,0','6,0','12,0','6,10'].every(k=>v.has(k))&&m.join('').replace(/[.BI]/g,'').length>27&&m.slice(2,10).filter(r=>'#S'.includes(r[6])).length>1}
const cache={};

/* ---------- enemies ---------- */
/* sp speed, b shell speed, hp, s points, from: mission that introduces it */
const TY=[null,{sp:.5,b:2,hp:1,s:100,n:'Obični tenk'},{sp:.95,b:2.5,hp:1,s:200,n:'Brzi tenk'},{sp:.55,b:4,hp:1,s:300,n:'Lovac tenkova'},{sp:.5,b:2.5,hp:4,s:400,n:'Teški tenk'},{sp:.34,b:3,hp:0,s:2000,n:'Šef'},
 {sp:.3,b:0,hp:2,s:400,n:'Haubica',d:'gađa preko zidova. Makni se s crvenog kruga.'},{sp:.6,b:2.2,hp:2,s:300,n:'Minopolagač',d:'ostavlja mine. Možeš ih upucati iz daljine.'},{sp:.88,b:0,hp:1,s:300,n:'Jurišnik',d:'ne puca, nego juri prema tebi ili zastavi i eksplodira.'},
 {sp:.45,b:2.5,hp:2,s:400,n:'Štitonoša',d:'sprijeda ga ne možeš probiti. Gađaj ga sa strane ili s leđa.'},{sp:0,b:2.6,hp:3,s:300,n:'Kula',d:'ne miče se, ali gađa čim te ugleda.'},{sp:.72,b:3,hp:8,s:1000,n:'General'},{sp:0,b:2.2,hp:3,s:500,n:'Topnička kupola'}];

/* ---------- missions ---------- */
/* t: obrana, kamion, spas, napad, lov, izdrzi, sef; q: tanks to destroy; ty: kinds and how often; cap: at once on the field;
   m: hand-made map, otherwise one grown from a seed; bar barrels, sol soldiers, dep depots, tur towers, por portals, gen generals, sec time limit */
const AREA=['Selo','Šuma','Rijeka','Ledena ravnica','Tvrđava'];
const MIS=[null,
 {t:'obrana',n:'Prvi dan',q:10,cap:3,ty:{1:1},m:0},
 {t:'obrana',n:'Brza četa',q:14,cap:3,ty:{1:3,2:2},m:3},
 {t:'obrana',n:'Gorivo',q:11,cap:3,ty:{1:3,2:1},m:1,bar:7},
 {t:'kamion',n:'Kamion s kruhom',cap:3,ty:{1:3,2:1},m:8},
 {t:'spas',n:'Ljudi u ruševinama',cap:3,ty:{1:3,2:2},sol:6,bar:4},
 {t:'sef',n:'Buldožer',boss:1,q:6,cap:3,ty:{1:2,2:1},bar:4},
 {t:'obrana',n:'Zasjeda',q:13,cap:4,ty:{1:3,2:1,8:2},nw:8},
 {t:'obrana',n:'Noćna straža',q:11,cap:3,ty:{1:2,2:2,3:1},night:1,m:6},
 {t:'napad',n:'Skladišta u šumi',cap:3,ty:{1:2,2:1,3:1},dep:4,tur:2,nw:10},
 {t:'lov',n:'Lov na generala',cap:3,ty:{1:2,2:2,3:1},gen:1,sec:110},
 {t:'kamion',n:'Noćni konvoj',cap:3,ty:{1:2,2:1,8:1},night:1,bar:0},
 {t:'sef',n:'Sjena',boss:2,q:7,cap:3,ty:{1:1,2:2}},
 {t:'obrana',n:'Na obali',q:12,cap:3,ty:{1:2,2:1,3:1,6:2},nw:6,m:15},
 {t:'spas',n:'Preko rijeke',cap:3,ty:{1:2,2:2,6:1},sol:6,m:16,boat:1},
 {t:'izdrzi',n:'Do pojačanja',cap:4,ty:{1:3,2:2,3:1,8:1},sec:90,bar:6},
 {t:'obrana',n:'Minsko polje',q:14,cap:4,ty:{1:1,2:1,3:1,7:2},nw:7,m:7},
 {t:'napad',n:'Riječna baza',cap:4,ty:{1:1,2:2,3:1,6:1},dep:4,tur:3,m:2},
 {t:'sef',n:'Topovnjača',boss:3,q:7,cap:2,ty:{1:1,2:1,7:1},m:12,sp:[[0,4],[12,4]]},
 {t:'obrana',n:'Klizavo',q:13,cap:4,ty:{1:1,2:2,9:2},nw:9,m:5},
 {t:'obrana',n:'Mećava',q:14,cap:4,ty:{2:2,3:1,4:1,8:1},storm:1,m:10},
 {t:'spas',n:'Izgubljena patrola',cap:3,ty:{2:2,3:1,9:1,6:1},sol:6},
 {t:'lov',n:'Bijeli generali',cap:4,ty:{2:2,3:1,4:1},gen:2,sec:130},
 {t:'kamion',n:'Preko jezera',cap:3,ty:{1:1,2:2,3:1,7:1}},
 {t:'sef',n:'Ledolomac',boss:4,q:6,cap:2,ty:{2:2,3:1},m:13,noflag:1},
 {t:'obrana',n:'Portali',q:14,cap:4,ty:{2:2,3:2,4:1,9:1},por:2,m:9},
 {t:'napad',n:'Kule',cap:3,ty:{2:1,3:2,4:1,6:1},dep:4,tur:4},
 {t:'izdrzi',n:'Posljednja crta',cap:4,ty:{2:2,3:2,4:1,8:2,6:1},sec:90,bar:7,m:4},
 {t:'spas',n:'Zarobljenici',cap:2,ty:{2:2,3:1,9:1,7:1},sol:6,night:1,por:2},
 {t:'obrana',n:'Sve što imaju',q:18,cap:4,ty:{2:2,3:2,4:2,6:1,7:1,8:2,9:2},bar:5,m:11},
 {t:'sef',n:'Čelična zvijezda',boss:5,q:0,cap:1,ty:{2:1,3:1},m:14,noflag:1}];
const TASK={obrana:['Obrana','Uništi sve tenkove i ne daj im da sruše zastavu.'],kamion:['Pratnja','Kamion mora stići do izlaza gore desno. Čisti mu put i štiti ga.'],spas:['Spašavanje','Pokupi ljude i odvezi ih u logor na dnu. U tenk stanu troje.'],
 napad:['Napad','Sruši sva skladišta. Dok stoje, tenkovi neprestano dolaze.'],lov:['Lov','Uništi generala prije nego što pobjegne. Zlatni je i bježi od tebe.'],izdrzi:['Izdrži','Čuvaj zastavu dok ne stigne pojačanje.'],sef:['Šef','']};
const BOSSD=[,'Gura se ravno kroz cigle i gađa iz dva topa.','Nestaje iz vida, a kad se pojavi, puca u lepezi. Prati tragove gusjenica.','Plovi rijekom i gađa minobacačem preko zidova. Makni se s crvenih krugova.','Zalijeće se u tebe. Oklop mu popusti samo dok je ošamućen nakon udarca u zid.','Štit je pada tek kad uništiš sve četiri kupole. Onda gađaj sredinu.'];
const NEWS={bar:['Bačve goriva','eksplodiraju kad ih pogodiš i raznesu sve oko sebe, pa i tebe.'],night:['Noć','Vidiš samo ono što osvijetle farovi.'],storm:['Mećava','Daleko se ne vidi. Slušaj motore i gledaj bljeskove.'],por:['Portali','Tenk i granata uđu na jedan, a izađu na drugi.'],boat:['Čamac','Ovdje krećeš s čamcem, pa možeš voziti preko vode.']};

/* ---------- help on call: kills charge it ---------- */
const ABIL={avion:['Zračni napad','Avion bombardira red ili stupac s najviše neprijatelja.',4],saveznik:['Saveznik','Dolazi tenk koji se 25 sekundi bori uz tebe.',10],ometanje:['Ometanje','Svi neprijatelji stanu na 7 sekundi.',16]};
/* ---------- workshop: costs exactly the 90 stars of the campaign ---------- */
const SHOP={motor:['Motor','Tenk vozi brže.',[3,5,7]],punj:['Punjač','Topu treba manje vremena između hitaca.',[4,7]],top:['Top','U svaku misiju krećeš s jačim topom.',[5,9]],oklop:['Oklop','Na početku misije izdržiš pogodak više.',[6,10]],zivot:['Rezervni tenk','Jedan život više po misiji.',[5,9]],utvrda:['Utvrda','Zastava izdrži pogodak više, a kamion dva.',[5,9]],veza:['Radioveza','Pomoć stiže dva uništena tenka ranije.',[6]]};
const starsAll=()=>st.s.reduce((a,z)=>a+(z||0),0),starsFree=()=>starsAll()-Object.keys(SHOP).reduce((a,k)=>a+SHOP[k][2].slice(0,st.up[k]||0).reduce((x,y)=>x+y,0),0),up=k=>st.up[k]||0;

/* ---------- building a mission ---------- */
const seeded=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
function rows(n,m){const key=n+'/'+m;if(cache[key])return cache[key];if(m!==undefined)return cache[key]=MAPS[m].split(' ');let k=0,r;do r=build(n-1,k++);while(!sound(r)&&k<9000);return cache[key]=r}
/* tile at x,y of the whole 13 x 13 field */
const tileOf=(r,x,y)=>r[y]?.[x>6?12-x:x];
/* squares reachable from the start; bricks count because they can be shot away */
function reach(r,wet){const v=new Map([[4+12*13,0]]),q=[[4,12]];while(q.length){const[x,y]=q.shift(),d=v.get(x+y*13);for(const[a,b]of[[x+1,y],[x-1,y],[x,y+1],[x,y-1]]){const k=tileOf(r,a,b);if(k&&k!=='S'&&(wet||k!=='W')&&!v.has(a+b*13)){v.set(a+b*13,d+1);q.push([a,b])}}}return v}
/* things on the field are placed by a generator with a fixed seed, so a mission always looks the same */
function extras(L,r){const R=seeded(L.num*977+5),v=reach(r,L.boat),sp=L.sp||[[0,0],[6,0],[12,0]],used=[];
 const pickT=(ok,gap)=>{const a=[];for(const q of v.keys()){const x=q%13,y=q/13|0;if('.BI'.includes(tileOf(r,x,y))&&!(y>9&&x>2&&x<10)&&!sp.some(([a,b])=>Math.abs(a-x)+Math.abs(b-y)<2)&&!(x<1&&y>10)&&ok(x,y)&&used.every(([a,b])=>Math.abs(a-x)+Math.abs(b-y)>=gap))a.push([x,y])}if(!a.length)return gap>1?pickT(ok,gap-1):null;const t=a[Math.floor(R()*a.length)];used.push(t);return t};
 const o={dep:[],tur:[],sol:[],bar:[],por:[]};for(let i=0;i<(L.dep||0);i++)o.dep.push(pickT((x,y)=>y<6&&(i%2?x>6:x<7),4));for(let i=0;i<(L.tur||0);i++){const d=o.dep[i%o.dep.length];o.tur.push(pickT((x,y)=>Math.abs(x-d[0])+Math.abs(y-d[1])<4&&y<8,1))}
 for(let i=0;i<(L.sol||0);i++)o.sol.push(pickT((x,y)=>y<8&&(i%2?x>6:x<7),3));for(let i=0;i<(L.por||0);i++)o.por.push(pickT((x,y)=>i?x>6&&y<5:x<4&&y<5,2),pickT((x,y)=>i?x<5&&y>6:x>8&&y>6,2));for(let i=0;i<(L.bar||0);i++)o.bar.push(pickT((x,y)=>y>1&&y<11,2));for(const k in o)o[k]=o[k].filter(Boolean);return o}
/* cheapest way for the truck from bottom left to top right; bricks cost more */
function route(r){const D=Array(169).fill(1e9),P=[],q=new Set([156]);D[156]=0;while(q.size){let c=-1;for(const k of q)if(c<0||D[k]<D[c])c=k;q.delete(c);if(c===12)break;const x=c%13,y=c/13|0;for(const[a,b]of[[x+1,y],[x-1,y],[x,y+1],[x,y-1]]){const k=tileOf(r,a,b);if(!k||k==='S'||k==='W')continue;const n=a+b*13,d=D[c]+('#tb'.includes(k)?4:1);if(d<D[n]){D[n]=d;P[n]=c;q.add(n)}}}const w=[];for(let c=12;c!==undefined;c=P[c])w.unshift([c%13,c/13|0]);return w}
function mission(n){const L={num:n,area:(n-1)/6|0,hard:(n-1)*.17,...MIS[n]};L.flag=!L.noflag&&(L.t==='obrana'||L.t==='izdrzi'||L.t==='sef');L.rows=rows(n,L.m);return L}
/* endless siege: every wave is a little longer and brings new kinds */
function wave(w){const ty={1:Math.max(1,6-w)};[[2,2,3],[3,3,2],[8,4,2],[4,5,2],[9,6,2],[6,7,1],[7,8,1]].forEach(([k,from,c])=>{if(w>=from)ty[k]=c});return{q:5+Math.min(16,w*2),ty,cap:Math.min(6,3+(w>>2)),hard:Math.min(8,w*.45),boss:w%5===0?(w%10?1:2):0}}
