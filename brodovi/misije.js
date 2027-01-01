/* ---------- campaign missions ---------- */
/* t: task (none = sink everything), isl: island squares, min: mines, dec: decoys, fog: side of the fog bank, mov: ships sail away,
   deep: submarine under water, f: enemy fleet if it differs (6 cargo ship, 9 8 7 boss), lim: turns, ammo: shots, gun: boss weapon */
const MIS=[null,{},{},{isl:3},{t:'ammo',ammo:24,isl:2},{t:'convoy',f:[6,6,4],lim:5,isl:4},{t:'boss',f:[9,8,7,4],gun:'red'},
 {min:3},{t:'admiral',min:3},{min:4,isl:4},{t:'protect',isl:4},{t:'convoy',f:[6,6,3,4],lim:6,min:4},{t:'boss',f:[9,8,7,2,4],min:3,gun:'dij'},
 {fog:3},{mov:1},{t:'ammo',ammo:40,f:[1,2,3,4],fog:4},{deep:1},{t:'convoy',f:[6,6,6,3],lim:7,deep:1,isl:4},{t:'boss',f:[9,8,7,2,4],fog:4,isl:4,gun:'tor'},
 {dec:3,isl:5},{t:'admiral',dec:3,mov:1},{mov:1,min:5},{t:'protect',deep:1,dec:3},{t:'ammo',ammo:44,isl:7,dec:2,min:3},{t:'boss',f:[9,8,7,2,3,4],dec:3,deep:1,gun:'cik'},
 {isl:7,mov:1,f:[0,1,2,3,4]},{t:'convoy',f:[6,6,6,4],lim:7,fog:4},{deep:1,min:5,isl:4,f:[0,1,2,3,4,4]},{t:'admiral',fog:4,dec:3,mov:1},{t:'protect',mov:1,min:4,isl:5},{t:'boss',f:[9,8,7,1,3,4],fog:4,deep:1,isl:5,gun:'tes'}];
const BOSS=['Gvozdena kula','Crveni mjesec','Kraken','Tajfun','Ledeni div'];
const TASK={fleet:['Potopi flotu','Potopi sve protivničke brodove.'],convoy:['Konvoj','Potopi sve teretnjake prije nego što pobjegnu.'],ammo:['Tihi napad','Protivnik spava i ne uzvraća, ali streljivo je ograničeno.'],
 admiral:['Admiralov brod','Jedan protivnički brod nosi admirala. Potopi njega i bitka je gotova.'],protect:['Obrana nosača','Potopi flotu, ali čuvaj svoj nosač. Ako potone, izgubio si.'],boss:['Šef mora','']};
const NEWS={isl:'Otoci: tu nema brodova, a zaustavljaju i torpedo.',min:'Mine: pogođena mina raznese svih osam polja oko sebe. Svoje brodove drži podalje.',dec:'Mamci: na radaru i sonaru izgledaju kao brod, a zapravo su plutače.',
 fog:'Magla: radar ne vidi kroz nju, a svaki se potez pomakne.',mov:'Brodovi u pokretu: neoštećen brod može isploviti. Tada ostavi pjenušav trag.',deep:'Podmornica je zaronila. Radar je ne vidi, a pogađaju je samo dubinska bomba i torpedo. Nakon prvog pogotka izroni.'};
const isPart=s=>s.i>6,cut=s=>s.h>=s.n;
/* islands come first because nothing else may stand on them; mines lie on the same squares of both seas */
function prepare(L){Z=L?L.z:10;isle=new Set();mines0=new Set();if(!L)return;const free=()=>{const a=ALL().filter(c=>!isle.has(c)&&!mines0.has(c));return a[rnd(a.length)]};
 while(isle.size<(L.isl||0)){let c=free();for(let i=1+rnd(3);i>0&&isle.size<L.isl;i--){isle.add(c);const a=near(c).filter(q=>!isle.has(q));if(!a.length)break;c=a[rnd(a.length)]}}
 for(let t=0;mines0.size<(L.min||0);t++){const c=free();if(t>80||near(c,1).every(q=>!mines0.has(q)))mines0.add(c)}}
function foeBoard(L){const b=board(L.f,{...L.e});if(L.deep)for(const s of b.ships)if(s.i===3)s.deep=true;if(L.t==='admiral'){const a=b.ships.filter(s=>s.n>1);a[rnd(a.length)].adm=true}
 for(let i=0;i<(L.dec||0);i++){const a=ALL().filter(c=>!b.shot[c]&&!at(b,c)&&!b.mines.has(c)&&!b.dec.has(c));b.dec.add(a[rnd(a.length)])}if(L.fog)b.fog={x:rnd(Z-L.fog+1),y:rnd(Z-L.fog+1),n:L.fog};return b}
const inFog=(b,c)=>!!b.fog&&c%10>=b.fog.x&&c%10<b.fog.x+b.fog.n&&(c/10|0)>=b.fog.y&&(c/10|0)<b.fog.y+b.fog.n;
const part=(b,i)=>b.ships.find(s=>s.i===i&&!cut(s));
/* 1 won, 0 lost, null goes on. left: shots still to fire, turn: number of this turn, done: the turn is over */
function goal(me,fo,L,left,turn,done){const k=L?.t;if(!alive(me)||k==='protect'&&cut(me.ships[0]))return 0;
 if(k==='convoy'?fo.ships.every(s=>s.i!==6||cut(s)):k==='admiral'?cut(fo.ships.find(s=>s.adm)):k==='boss'?fo.ships.every(s=>!isPart(s)||cut(s)):!alive(fo))return 1;
 if(k==='ammo'&&left<=0||k==='convoy'&&done&&turn>=L.lim)return 0;return null}
/* what the sea does between turns; returns a sentence for the player */
function drift(b,L){const o=[];b.wake=null;if(b.fog){const f=b.fog;for(const a of['x','y'])f[a]=Math.max(0,Math.min(Z-f.n,f[a]+rnd(3)-1))}
 /* a submarine left alone has to come up, so that no battle can get stuck */
 const up=b.ships.filter(s=>!cut(s));if(up.length&&up.every(s=>s.deep)){for(const s of up)s.deep=false;o.push('Podmornica je izronila!')}
 if(L.mov&&Math.random()<(L.mov>1?1:.7)){const m=[];for(const s of b.ships)if(!s.h&&!s.deep&&!isPart(s))for(const d of[-1,1]){const q={...s,x:s.x+(s.v?0:d),y:s.y+(s.v?d:0)};if(fits(b.ships,q)){const a=cells(s),n=cells(q).find(c=>!a.includes(c));if(!b.shot[n]&&!b.dec.has(n))m.push([s,q,n,a.find(c=>!cells(q).includes(c))])}}
  if(m.length){const[s,q,n,old]=m[rnd(m.length)];for(const c of[n,old])b.seen[c]=0;s.x=q.x;s.y=q.y;b.wake={c:old,v:s.v,d:n>old?1:-1};o.push('Jedan je brod isplovio i ostavio trag.')}}
 return o.join(' ')}
/* engine room of the boss: mends one square of another part */
function mend(b){if(!part(b,9))return null;const a=b.ships.filter(s=>(s.i===7||s.i===8)&&s.h&&!cut(s));if(!a.length)return null;const s=a[rnd(a.length)],c=cells(s).find(c=>b.shot[c]===2);b.shot[c]=0;b.seen[c]=2;s.h--;return c}

/* ---------- shipyard: what the stars buy; all of it together costs exactly the 90 stars of the campaign ---------- */
const YARD={rad:['Jači radar','Brodovi na radaru ostaju vidljivi 0,3 s dulje.',[3,6,9]],pun:['Brži radar','Za punjenje radara treba jedan pogodak manje.',[5,10]],str:['Veće skladište','Po jedan komad više od svakog oružja.',[6,12]],okl:['Oklop','U svakoj bitci odbije još jedan protivnički pogodak.',[5,9,13]],pre:['Dodatni pretinac','U bitku nosiš jedno oružje više.',[12]]};
const starsAll=()=>st.cs.reduce((a,z)=>a+(z||0),0),starsFree=()=>starsAll()-Object.keys(YARD).reduce((a,k)=>a+YARD[k][2].slice(0,st.up[k]||0).reduce((x,y)=>x+y,0),0);

/* ---------- battle of the day ---------- */
const today=()=>{const d=new Date();return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5};
const RULES=[['Radarska tišina','Radar danas ne radi.',{norad:1}],['Puna skladišta','Svakog oružja imaš dvostruko više.',{rich:1}],['Samo topovi','Bez posebnih oružja, ali imaš dva hica više po potezu.',{bare:1,more:2}],['Minsko polje','More je puno mina.',{min:9,isl:0}],
 ['Gusta magla','Magla prekriva velik dio mora.',{fog:6,min:0}],['Bura','Neoštećeni brodovi stalno isplovljavaju.',{mov:2,isl:3}],['Tihi napad','Protivnik spava, ali streljivo je ograničeno.',{t:'ammo',ammo:42,f:[0,1,2,3,4]}],['Lov na šefa','Danas vreba jedan od pet šefova.',{t:'boss',f:[9,8,7,2,4]}],['Konvoj','Teretnjaci bježe prema luci.',{t:'convoy',f:[6,6,6,2],lim:6}]];
function daily(day){const R=RULES[rnd(RULES.length)],s=rnd(5),w={},o=R[2];if(!o.bare)for(const k of ORD)w[k]=(WEP[k].b+1)*(o.rich?2:1);const L={n:18,day,sea:s,rule:R,rad:radarOf(s*6+2),w,slots:4,arm:0,e:{red:1,tor:1},f:[0,1,2,3,4],t:'fleet',z:9,q:[0,1,.5],isl:rnd(5),min:rnd(4),...o};if(L.t==='boss')L.gun=['red','dij','tor','cik','tes'][s];if(rnd(3)===0&&!o.bare&&L.t!=='convoy'&&L.f.includes(3)){L.deep=1;w.dub=WEP.dub.b}return L}
