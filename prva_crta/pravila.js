'use strict';
/* Pravila bez slike: isti kod vrti igru i mjerenje težine. Igra.fx skuplja događaje koje crta slika.js. */
class Igra{
  constructor(karta,bitka='dunkirk',lako=0){const B=this.b=BITKE[bitka];this.lako=lako?.75:1;this.magla=karta.M.magla||B.noc;this.odmor=0;this.sef=null;this.ime=bitka;this.k=karta;this.novac=B.novac;this.vojnici=B.vojnici;this.zaliha={...B.zaliha};this.val=0;this.stanje='mir';this.nep=[];this.kule=[];this.prep=[];this.hici=[];this.avioni=[];this.bombe=[];this.vatre=[];this.red=[];this.fx=[];this.t=0;this.id=1;this.ubijeno=0;this.oluja=0;this.led=karta.led.map(l=>({...l,hp:LED.hp,rupa:0,mir:0}));this.zgrade=karta.zgrade.map(z=>({...z,zgrada:1,pad:0,pala:false}));this.most=karta.most?{...karta.most,most:1,c:karta.most.x,r:karta.most.y,stanje:'cijel',t:0}:null;this.cuvan=B.most?{hp:B.most,max:B.most}:null}
  /* što je dopušteno u ovoj razini: otključano i nije zabranjeno */
  dostupno(v){const B=this.b;return!(B.br&&OTKLJUCA[v]>B.br)&&!(B.samo&&KULE[v]&&!B.samo.includes(v))&&!B.bez?.includes(v)}
  /* nagrada za uništenog; u opsadi je nema */
  zaradi(d){const n=this.b.opsada?0:d.nagrada;this.novac+=n;return n}
  get sljedeci(){return this.b.valovi[this.val]}
  posalji(){if(this.stanje!='mir')return false;this.red=[];for(const[v,n,raz,od,st]of this.b.valovi[this.val])for(let i=0;i<n;i++)this.red.push({v,t:od+i*raz,st:st??(i+this.val)%this.k.staze.length});this.red.sort((a,b)=>a.t-b.t);this.tv=0;this.val++;this.stanje='val';for(const k of this.kule)k.nova=false;return true}
  /* vraća tekst razloga ako se ne može, inače prazno */
  zasto(vrsta,c,r){const kl=kljuc(c,r);if(!this.dostupno(vrsta))return'To u ovoj razini nemaš.';
    if(KULE[vrsta]){if(this.k.put.has(kl))return'Oružje ide pokraj ceste.';if(!this.k.polja.has(kl))return'Ovdje nema mjesta.';if(this.kule.some(k=>k.c==c&&k.r==r))return'Ovdje već stoji oružje.';if(this.prep.some(p=>p.c==c&&p.r==r))return'Ovdje je rov.';if(this.novac<KULE[vrsta].cijena)return'Nemaš dovoljno novca.';return''}
    const p=this.k.put.get(kl),zauz=this.prep.some(q=>q.c==c&&q.r==r);
    if(!p){if(vrsta!='rov')return'Prepreka ide na cestu.';if(!this.k.polja.has(kl)||zauz||this.kule.some(k=>k.c==c&&k.r==r))return'Ovdje nema mjesta.';return this.zaliha.rov?'':'Nemaš više ove prepreke.'}
    if(this.k.rijeka(c,r))return this.most?'Na mostu se ne može graditi.':'Na ledu se ne može graditi.';if(!uMapi(c,r)||p.s>this.k.staze[p.st].duz-2)return'Predaleko, izaberi drugo mjesto na cesti.';if(!this.zaliha[vrsta])return'Nemaš više ove prepreke.';if(zauz)return'Ovdje već stoji prepreka.';
    if(this.prep.some(q=>q.v==vrsta&&!q.uz&&q.ss.some((s,i)=>p.ss[i]!=null&&Math.abs(s-p.ss[i])<1.9)))return'Iste prepreke ne mogu stajati jedna do druge.';if(this.nep.some(n=>p.ss[n.st]!=null&&Math.abs(n.s-p.ss[n.st])<.9))return'Neprijatelj je na tom mjestu.';return''}
  stavi(vrsta,c,r){if(this.zasto(vrsta,c,r))return null;
    if(KULE[vrsta]){const k={v:vrsta,c,r,raz:1,hp:KULE[vrsta].hp,cek:.3,kut:-Math.PI/4,trz:0,ulog:KULE[vrsta].cijena,nova:true};this.novac-=k.ulog;this.kule.push(k);return k}
    const P=PREPREKE[vrsta],m=this.k.put.get(kljuc(c,r)),p={v:vrsta,c,r,ss:m?m.ss:[],uz:!m,smjer:this.smjer(c,r),hp:P.hp||0,max:P.hp||0,udar:0,cek:0,kut:0};if(P.naboji){p.naboji=P.naboji;p.pro=new Set()}this.zaliha[vrsta]--;this.prep.push(p);return p}
  /* smjer najbližeg dijela ceste, za okretanje prepreke */
  smjer(c,r){let n=1e9,m;for(const S of this.k.staze)for(let s=0;s<=S.duz;s+=.25){const p=naStazi(S,s),d=(p.x-c)**2+(p.y-r)**2;if(d<n)n=d,m=p}return m}
  uRusevini(k){return this.k.rus.has(kljuc(k.c,k.r))}
  zaklonjen(k){return this.prep.some(p=>p.uz&&Math.max(Math.abs(p.c-k.c),Math.abs(p.r-k.r))==1)}
  brojke(k){const d=KULE[k.v],f=k.raz-1,G=k.raz>2?d.grane[k.gr]:{},vid=(1-this.oluja*(d.cilj=='skupina'?.2:.42))*(this.uRusevini(k)?1.15:1);return{domet:(d.domet+f*.3+(G.d||0))*vid,steta:d.steta*(1+f*.5)*(G.s||1),paljba:d.paljba*(1+f*.12)*(G.p||1),krug:(d.krug||0)*(G.k||1),nebo:d.nebo?d.nebo+f*.4:d.zrak?d.domet+f*.3+(G.d||0)+DOMET_AVIONA:0,probija:G.probija||0,usporava:G.usporava,vatra:G.vatra}}
  maxHp(k){return Math.round(KULE[k.v].hp*(1+(k.raz-1)*.3))}
  cijenaPop(k){return k.van?Math.round(k.ulog*.06)*5:0}
  popravi(k){const c=this.cijenaPop(k);if(!k.van||this.novac<c)return false;this.novac-=c;k.van=false;k.hp=this.maxHp(k);return true}
  /* pogodak u naše oružje: razbijeno stoji dok se ne popravi */
  pogodi(k,s){if(k.van)return;k.hp-=s*(this.zaklonjen(k)?.5:1)*(this.uRusevini(k)?.65:1);k.udar=.2;if(k.hp<=0){k.hp=0;k.van=true;this.fx.push({t:'razbijeno',x:k.c,y:k.r})}}
  cijenaNad(k){return k.raz>2?0:Math.round(KULE[k.v].cijena*(k.raz==1?.8:1.4)/5)*5}
  nadogradi(k,gr=0){const c=this.cijenaNad(k);if(!c||k.van||this.novac<c)return false;this.novac-=c;k.ulog+=c;const d=this.maxHp(k);k.raz++;if(k.raz>2)k.gr=gr;k.hp+=this.maxHp(k)-d;return true}
  vrijedi(k){return k.van?Math.round(k.ulog*.35):k.nova&&this.stanje=='mir'?k.ulog:Math.round(k.ulog*.7)}
  ukloni(o){let i=this.kule.indexOf(o);if(i>=0){this.novac+=this.vrijedi(o);this.kule.splice(i,1);return}i=this.prep.indexOf(o);if(i>=0){if(PREPREKE[o.v]&&(o.naboji==null?!o.max||o.hp>=o.max:o.naboji==PREPREKE[o.v].naboji))this.zaliha[o.v]++;this.prep.splice(i,1)}}
  polozaj(n,s=n.s){const p=naStazi(this.k.staze[n.st],s);return{x:p.x-p.dy*n.tr,y:p.y+p.dx*n.tr,dx:p.dx,dy:p.dy}}
  dodaj(v,s=0,tr,st=0){if(NEP[v].zrak){this.noviAvion(v);return}const d=NEP[v],n={id:this.id++,v,d,s,st,hp:d.hp*this.lako*(d.sef?1:1+this.b.jacanje*(this.val-1)),tr:d.vozilo?0:(this.id%3-1)*.27,stoji:0,f:this.id*.7,putnici:d.putnici||0};if(tr!=null)n.tr=tr;
    if(d.vozilo)for(const o of this.nep)if(o.d.vozilo&&o.st==st)n.s=Math.min(n.s,o.s-(o.d.sir+d.sir)/2-.06);n.max=n.hp;n.os=this.k.staze[st].duz-n.s;Object.assign(n,this.polozaj(n));this.nep.push(n);if(d.sef){this.sef=n;this.fx.push({t:'sef',v,x:n.x,y:n.y})}}
  /* dvokrilac leti preko najgušće skupine oružja i baci tri bombe, a Štuka se obruši na najvrednije */
  noviAvion(v='avion'){const D=NEP[v],Z=this.kule.filter(k=>!k.van),L=Z.length?Z:this.prep;let m={c:5,r:8},naj=-1;for(const k of L){const g=(D.bombe>1?L.filter(o=>Math.hypot(o.c-k.c,o.r-k.r)<2.2).length:(k.ulog||0)/60)+((this.id*7+k.c*3+k.r*5)%4)*.6;if(g>naj)naj=g,m=k}
    const naMost=this.cuvan&&!D.izvid&&(D.mlaz||this.id%2);if(naMost){const q=this.k.M.metaMosta;m={c:q[0],r:q[1]}}
    const a=Math.PI*(.62+((this.id*37)%10)*.025),d=16;this.avioni.push({id:this.id++,v,d:D,hp:D.hp,max:D.hp,a,x:m.c-Math.cos(a)*d,y:m.r-Math.sin(a)*d,mx:m.c,my:m.r,put:0,cilj:d,bomba:0,z:1,ronj:0});this.fx.push({t:'uzbuna',v,most:naMost?1:0})}
  /* helikopter izviđač ne puca: lebdi kraj položaja i navodi topništvo; ode nakon nekoliko salvi ako ga ne srušiš */
  izvidnik(a,dt){const ide=(x,y,v)=>{const q=Math.hypot(x-a.x,y-a.y);if(q<.15)return true;const k=Math.min(1,v*dt/q);a.x+=(x-a.x)*k;a.y+=(y-a.y)*k;const r=Math.atan2(y-a.y,x-a.x)-a.a;a.a+=Math.atan2(Math.sin(r),Math.cos(r))*Math.min(1,dt*2.5);return false};
    a.z+=(.72+Math.sin(this.t*1.7+a.id)*.03-a.z)*Math.min(1,dt*1.5);a.salva??=0;a.sat??=2.2;
    if(a.salva>=a.d.izvid){a.put+=a.d.brz*dt;a.x+=a.d.brz*dt;a.y-=a.d.brz*dt*.8;const r=Math.atan2(-.8,1)-a.a;a.a+=Math.atan2(Math.sin(r),Math.cos(r))*Math.min(1,dt*2.5);if(a.put>22)a.gotov=1;return}
    if(!ide(a.mx+1.9,a.my-1.6,a.d.brz))return;const Z=this.kule.filter(k=>!k.van);if(!Z.length){a.salva=9;return}
    a.sat-=dt;if(a.sat>0)return;a.sat=5.2;a.salva++;const m=Z.reduce((p,k)=>{const o=k=>k.ulog/80-Math.hypot(k.c-a.x,k.r-a.y)+((k.c*7+k.r*3+a.salva*5)%5)*.5;return o(k)>o(p)?k:p});a.mx=m.c;a.my=m.r;
    for(let i=0;i<4;i++){const u=i*2.4+a.salva,q=i?.55+.3*(i%2):.1;this.bombe.push({x0:m.c+7,y0:m.r-6,x:m.c+Math.cos(u)*q,y:m.r+Math.sin(u)*q,t:0,T:2+i*.28,d:a.d.bomba,z:2.4,top:1})}this.fx.push({t:'navodi',x:m.c,y:m.r})}
  letovi(dt){
    for(const a of this.avioni){if(a.d.izvid&&!a.pada&&a.hp>0){this.izvidnik(a,dt);continue}const v=a.d.brz*(a.pada?.8:1);if(a.d.bombe==1&&!a.pada){const q=a.cilj-a.put;a.ronj=q<6&&q>1.4?1:0;a.z+=Math.max(-.9*dt,Math.min(.5*dt,(q<6&&q>1.4?.35:1.15)-a.z))}a.x+=Math.cos(a.a)*v*dt;a.y+=Math.sin(a.a)*v*dt;a.put+=v*dt;
      if(a.pada){a.z-=dt*.8;if(a.z<=0){a.gotov=1;this.fx.push({t:'eksplozija',x:a.x,y:a.y,v:1})}continue}
      if(a.hp<=0){a.pada=1;this.ubijeno++;this.fx.push({t:'avionpad',x:a.x,y:a.y,n:this.zaradi(a.d)});continue}
      const nb=a.d.bombe,sr=(nb-1)/2;while(a.bomba<nb&&a.put>=a.cilj+(a.bomba-sr)*1.15-2){const p=a.cilj+(a.bomba-sr)*1.15-a.put;this.bombe.push({x0:a.x,y0:a.y,x:a.x+Math.cos(a.a)*p,y:a.y+Math.sin(a.a)*p,t:0,T:nb>1?.75:.5,d:a.d.bomba,z:a.z});a.bomba++}
      if(a.put>34)a.gotov=1}
    this.avioni=this.avioni.filter(a=>!a.gotov);
    for(const b of this.bombe){b.t+=dt;if(b.t<b.T)continue;b.gotov=1;this.fx.push({t:'eksplozija',x:b.x,y:b.y,v:b.d.krug>1.3?2:1});this.ledUdar(b.x,b.y,b.d.steta);const u=(c,r)=>{const d=Math.hypot(c-b.x,r-b.y);return d<b.d.krug?b.d.steta*(1-.5*d/b.d.krug):0};for(const k of this.kule){const s=u(k.c,k.r);if(s)this.pogodi(k,s)}for(const p of this.prep)if(p.max){const s=u(p.c,p.r);if(s){p.hp-=s;p.udar=.2}}
      if(this.cuvan){const[x0,x1,y]=this.k.M.rasponMosta,d=Math.hypot(Math.max(x0-b.x,0,b.x-x1),b.y-y);if(d<b.d.krug+.5){this.cuvan.hp=Math.max(0,this.cuvan.hp-b.d.steta*(1-.35*d/(b.d.krug+.5)));this.fx.push({t:'pogodak',x:b.x,y:b.y})}}}
    this.bombe=this.bombe.filter(b=>!b.gotov)}
  /* tenk u koloni gađa zapreku koja je zaustavila kolonu; inače najbliže oružje, a ako ga nema, zapreku pred sobom */
  tenk(n,dt){const d=n.d.top,dm=d.domet*(1-this.oluja*.42)*(this.magla?.8:1);n.trz=Math.max(0,(n.trz||0)-dt*3);n.cekTop=(n.cekTop??1+(n.id%5)*.4)-dt;const smjer=Math.atan2(n.dy,n.dx);let m=this.dosegne(n,dm),naj=dm;
    if(!m)for(const k of this.kule){if(k.van)continue;const q=Math.hypot(k.c-n.x,k.r-n.y);if(d.naprijed&&(k.c-n.x)*n.dx+(k.r-n.y)*n.dy<q*.9)continue;if(q<naj)naj=q,m=k}
    if(!m)for(const p of this.prep)if(p.max&&p.v!='zica'&&p.ss[n.st]>n.s){const q=Math.hypot(p.c-n.x,p.r-n.y);if(q<naj)naj=q,m=p}
    const z=m?Math.atan2(m.r-n.y,m.c-n.x):smjer;n.kup??=smjer;const r=Math.atan2(Math.sin(z-n.kup),Math.cos(z-n.kup));n.kup+=Math.max(-2.2*dt,Math.min(2.2*dt,r));
    if(!m||n.cekTop>0||Math.abs(r)>.2||n.s<1)return;n.cekTop=d.puni;n.trz=1;n.odao=MAGLA.bljesak;this.fx.push({t:d.brzi?'metak':'granata',x:n.x,y:n.y,x1:m.c,y1:m.r,kut:n.kup,o:1,jak:1});if(!d.brzi)this.fx.push({t:'prasina',x:m.c,y:m.r});
    if(m.max){m.hp-=d.steta*1.5;m.udar=.2}else this.pogodi(m,d.steta)}
  dosegne(n,domet){const p=n.kolona;return p&&p.hp>0&&Math.hypot(p.c-n.x,p.r-n.y)<domet?p:null}
  /* strijelac iz prikolice motocikla isto puca na zapreku pred kolonom */
  /* inženjerac stane pred svaku prepreku i ukloni je: žicu reže, mine vadi, rov zatrpa; blato ne može */
  inzenjer(n,p,dt){const ps=p.ss[n.st],q=ps-.38-n.s;if(q>.02||n.s>ps+.2)return false;if(p.max&&p.hp<=0||p.naboji!=null&&p.naboji<=0||p.zasut>=1)return false;n.meta=p;p.udar=.1;n.radi=.2;
    if(p.max)p.hp-=n.d.rusi*(p.v=='zica'?.8:1)*dt;else if(p.naboji!=null){n.vadi=(n.vadi||0)+dt;if(n.vadi>1.5){n.vadi=0;p.naboji--;this.fx.push({t:'prasina',x:p.c,y:p.r})}}else p.zasut=(p.zasut||0)+dt/6;return true}
  /* pješaci iskaču straga */
  iskrcaj(n,k){for(let i=0;i<k;i++)this.dodaj('pjesak',Math.max(0,n.s-.5-(i/3|0)*.34),(i%3-1)*.27,n.st);n.putnici=0;this.fx.push({t:'prasina',x:n.x,y:n.y})}
  prikolica(n,dt){const d=n.d.mitr,p=this.dosegne(n,d.domet);n.cekTop=(n.cekTop||0)-dt;n.mkut=p?Math.atan2(p.r-n.y,p.c-n.x):null;if(!p||n.cekTop>0)return;n.cekTop=1/d.paljba;p.hp-=d.steta;p.udar=.1;this.fx.push({t:'metak',x:n.x,y:n.y,x1:p.c,y1:p.r,kut:Math.atan2(p.r-n.y,p.c-n.x),o:1})}
  /* pješčana oluja: u svakom valu od trećeg puhne jednom i skrati domet svima */
  mjeriOluju(){const o=this.k.M.oluja;if(!o||this.val<(this.b.oluja?1:3))return 0;const t=this.tv-o[0]-(this.val*7)%9,q=Math.max(0,Math.min(1,t/3,(o[1]-t)/3));if(q>0&&!this.oluja)this.fx.push({t:'vrijeme',s:'Pješčana oluja! Svima je skraćen domet, najmanje minobacaču i haubici.'});return q}
  /* eksplozije lome led; kad pukne, vozila na njemu potonu, a rupa se zaledi */
  ledUdar(x,y,steta){for(const l of this.led){if(l.rupa>0||l.mir>0||Math.abs((x-l.x)*l.dx+(y-l.y)*l.dy)>(l.s1-l.s0)/2+.4||Math.abs((x-l.x)*l.dy-(y-l.y)*l.dx)>1.5)continue;l.hp-=steta;this.fx.push({t:'ledpuca',x,y});if(l.hp>0)continue;
    l.rupa=LED.rupa;this.fx.push({t:'led',x:l.x,y:l.y});for(const n of this.nep)if(n.st==l.st&&n.hp>0&&n.s>l.s0-.25&&n.s<l.s1+.25){if(n.d.vozilo){n.hp=-1;n.putnici=0;this.ubijeno++;this.fx.push({t:'potop',x:n.x,y:n.y,n:this.zaradi(n.d)})}else this.rani(n,LED.pjesak,'mina',null,1)}}}
  ledKorak(dt){for(const l of this.led)if(l.rupa>0){l.rupa-=dt;if(l.rupa<=0){l.hp=LED.hp;l.mir=LED.mir}}else l.mir=Math.max(0,l.mir-dt)}
  /* zgrada se sruši na cestu: udari sve ispod i ostavi zapreku */
  srusi(z){if(z.pala||z.pad||this.novac<ZGRADA.cijena)return false;this.novac-=ZGRADA.cijena;z.pad=.001;this.fx.push({t:'rusi',x:z.c,y:z.r});return true}
  zgradeKorak(dt){for(const z of this.zgrade)if(z.pad&&!z.pala){z.pad+=dt/.9;if(z.pad<1)continue;z.pad=1;z.pala=true;this.fx.push({t:'zgrada',x:z.x,y:z.y});for(const n of this.nep.slice())if(Math.hypot(n.x-z.x,n.y-z.y)<ZGRADA.krug)this.rani(n,n.d.vozilo?ZGRADA.vozilo:ZGRADA.pjesak,'mina',null,1);
    const st=this.prep.find(p=>p.c==z.x&&p.r==z.y);if(st)this.ukloni(st);const m=this.k.put.get(kljuc(z.x,z.y));this.prep.push({v:'rusevina',c:z.x,r:z.y,ss:m.ss,smjer:this.smjer(z.x,z.y),hp:ZGRADA.hp,max:ZGRADA.hp,udar:0,cek:0,kut:0})}}
  /* most se može dignuti jednom u bitci; neprijatelj pred rupom gradi ponton */
  digni(){const m=this.most;if(!m||m.stanje!='cijel')return false;m.stanje='srusen';m.t=MOST.ponton;this.fx.push({t:'most',x:m.x,y:m.y});for(const n of this.nep)if(n.st==m.st&&n.hp>0&&n.s>m.s0-.2&&n.s<m.s1+.2){n.hp=-1;n.putnici=0;this.ubijeno++;this.fx.push({t:'potop',x:n.x,y:n.y,n:this.zaradi(n.d)})}return true}
  /* magla: neprijatelja vidi samo onaj tko je blizu, ali svi smiju gađati ono što netko vidi */
  vidici(){const L=[{x:this.k.cilj[0],y:this.k.cilj[1],r:MAGLA.vid}];const vi=this.b.noc?NOC_VID:MAGLA.vid;for(const k of this.kule)if(!k.van)L.push({x:k.c,y:k.r,r:k.v=='snajper'?MAGLA.snajper:vi});for(const p of this.prep)if(p.v=='rov'&&p.uz)L.push({x:p.c,y:p.r,r:MAGLA.vid});return L}
  /* posebne moći šefova */
  sefRadi(n,dt){const moc=n.d.moc;if(!moc||n.s<1.5)return;n.moc=(n.moc??3)-dt;const blizu=(d)=>this.kule.filter(k=>!k.van&&Math.hypot(k.c-n.x,k.r-n.y)<d).sort((a,b)=>Math.hypot(a.c-n.x,a.r-n.y)-Math.hypot(b.c-n.x,b.r-n.y));
    const granata=(x,y,d)=>this.bombe.push({x0:n.x,y0:n.y,x,y,t:0,T:1.7,d,z:1.6,top:1});
    if(moc=='plamen'){n.gori=0;for(const k of blizu(2.15)){n.gori=.2;n.plx=k.c;n.ply=k.r;this.pogodi(k,15*dt)}for(const p of this.prep)if(p.max&&Math.hypot(p.c-n.x,p.r-n.y)<1.9){p.hp-=40*dt;n.gori=.2;n.plx=p.c;n.ply=p.r}if(n.gori&&n.moc<=0){n.moc=.09;this.fx.push({t:'plamen',x:n.x,y:n.y,x1:n.plx,y1:n.ply})}return}
    if(moc=='dim'){if(n.dim>0)n.dim-=dt;if(n.moc<=0){n.moc=14;n.dim=4.5;this.fx.push({t:'zavjesa',x:n.x,y:n.y})}return}
    if(n.moc>0)return;
    if(moc=='tri'){const L=blizu(4.2).slice(1,3);if(!L.length){n.moc=.5;return}n.moc=3.4;for(const k of L){this.fx.push({t:'granata',x:n.x,y:n.y,x1:k.c,y1:k.r,kut:Math.atan2(k.r-n.y,k.c-n.x),o:1});this.pogodi(k,13)}}
    else if(moc=='haubica'){const L=blizu(6.5);if(!L.length){n.moc=.5;return}n.moc=6.5;const o=k=>L.filter(q=>Math.hypot(q.c-k.c,q.r-k.r)<1.6).length,m=L.reduce((a,k)=>o(k)>o(a)?k:a);n.trz=1;granata(m.c,m.r,{steta:62,krug:1.6})}
    else if(moc=='most'&&this.cuvan){n.moc=9;const q=this.k.M.metaMosta;n.trz=1;granata(q[0],q[1],{steta:38,krug:1.1})}}
  /* trzaj i podrhtavanje moraju se smiriti i kad borba stane */
  smiri(dt){for(const p of this.prep)p.udar=Math.max(0,p.udar-dt);for(const k of this.kule){k.udar=Math.max(0,(k.udar||0)-dt);k.trz=Math.max(0,k.trz-dt*5)}}
  korak(dt){
    this.t+=dt;if(this.stanje!='val'){if(this.stanje=='mir'&&this.b.juris&&this.val&&(this.odmor-=dt)<=0){this.posalji();return}this.oluja=Math.max(0,this.oluja-dt/3);this.ledKorak(dt);this.zgradeKorak(dt);this.smiri(dt);return}this.tv+=dt;
    while(this.red.length&&this.red[0].t<=this.tv){const q=this.red.shift();this.dodaj(q.v,0,null,q.st)};
    this.letovi(dt);for(const k of this.kule)k.udar=Math.max(0,(k.udar||0)-dt);
    this.oluja=this.mjeriOluju();this.ledKorak(dt);this.zgradeKorak(dt);for(const n of this.nep)n.os=this.k.staze[n.st].duz-n.s;
    this.nep.sort((a,b)=>a.os-b.os);const zadnji={},novi=[];
    for(const n of this.nep){
      let v=n.d.brz*(n.usp>0?.6:1),stoji=0;n.meta=n.kolona=null;n.usp=(n.usp||0)-dt;const nos=n.d.sir/2;
      for(const p of this.prep){
        const ps=p.ss[n.st];if(p.uz||ps==null)continue;const blizu=Math.abs(n.s-ps);
        if(n.d.inz&&p.v!='blato'){if(this.inzenjer(n,p,dt))stoji=1;continue}
        if(p.v=='blato'){if(blizu<.62)v*=n.d.blato;continue}
        if(p.v=='rov'){if(blizu<.55&&n.d.vozilo)v*=.4;continue}
        if(p.v=='zica'){if(blizu<.5&&p.hp>0){if(n.d.gusj){p.hp-=70*dt;p.udar=.15}else v*=n.d.vozilo?.6:.3}continue}
        if(p.v=='mine'){if(blizu<.2&&p.naboji>0&&!p.pro.has(n.id)){p.pro.add(n.id);p.naboji--;this.fx.push({t:'eksplozija',x:n.x,y:n.y});for(const o of this.nep)if(o==n||!o.d.vozilo&&Math.hypot(o.x-n.x,o.y-n.y)<MINA.krug)this.rani(o,o.d.vozilo?MINA.vozilo:MINA.pjesak,'mina',null,1)}continue}
        if(p.v=='jez'&&!n.d.vozilo||p.hp<=0)continue;
        const do_=ps-.3-nos-n.s;if(do_<=.02&&n.s<ps+.1){stoji=1;n.meta=p;p.hp-=n.d.rusi*dt;p.udar=.15;
          if(n.d.vozilo&&(n.puc=(n.puc||0)-dt)<=0){n.puc=1.1;this.fx.push({t:'top',x:n.x,y:n.y,dx:n.dx,dy:n.dy});this.fx.push({t:'prasina',x:p.c,y:p.r})}}
      }
      for(const l of this.led)if(l.rupa>0&&l.st==n.st){if(!n.d.vozilo){if(n.s>l.s0&&n.s<l.s1)v*=.45}else if(l.s0-nos-n.s<=.02&&n.s<l.s0+.3)stoji=1}
      const mo=this.most;if(mo&&mo.stanje!='cijel'&&mo.st==n.st){if(mo.stanje=='ponton'){if(n.s>mo.s0&&n.s<mo.s1)v*=.75}else if(mo.s0-nos-n.s<=.02&&n.s<mo.s0+.3){stoji=1;mo.grade=.2}}
      /* iza zaustavljenog se čeka u redu; na zajedničkom dijelu cesta, i malo prije spoja, red je jedan */
      const tr=(n.d.vozilo?'v':n.tr.toFixed(1)),T=this.k.trup&&this.k.trup+1.4,a=zadnji[tr+n.st],b=T?zadnji[tr+'T']:null,z=!a?b:!b||b.os<a.os?a:b,raz=z?n.os-z.os:9;
      if(n.d.vozilo&&!stoji&&z&&z.stoji)n.kolona=z.meta||z.kolona;
      if(!stoji&&z&&z.stoji&&raz<(z.d.sir+n.d.sir)/2+.06)stoji=1;
      n.stoji=stoji;zadnji[tr+n.st]=n;if(T&&n.os<=T)zadnji[tr+'T']=n;n.radi=(n.radi||0)-dt;
      if(!stoji){let ds=v*dt;if(n.d.vozilo&&z)ds=Math.max(0,Math.min(ds,raz-(z.d.sir+n.d.sir)/2-.05));n.s+=ds;n.os-=ds;n.brzina=dt?ds/dt:0}else n.brzina=0;      // brži ne može kroz sporijeg
      if(n.putnici){n.ceka=stoji?(n.ceka||0)+dt:0;if(n.ceka>1.2||n.s>this.k.staze[n.st].duz*ISKRCAJ)novi.push(n)}
      Object.assign(n,this.polozaj(n));
      if(n.d.sef)this.sefRadi(n,dt);if(n.d.top)this.tenk(n,dt);else if(n.d.mitr)this.prikolica(n,dt);
      if(n.s>=this.k.staze[n.st].duz-.3){n.gone=1;this.vojnici=Math.max(0,this.vojnici-n.d.odnosi);this.fx.push({t:'proboj',x:n.x,y:n.y})}
    }
    {const m=this.most;if(m&&m.grade>0){m.grade-=dt;m.t-=dt;if(m.t<=0){m.stanje='ponton';m.grade=0;this.fx.push({t:'vrijeme',s:'Neprijatelj je sagradio pontonski most.'})}}}
    if(!this.magla){if(this.sef)this.sef.skriven=this.sef.dim>0}else{const L=this.vidici();for(const n of this.nep){n.odao=(n.odao||0)-dt;n.skriven=n.dim>0||n.odao<=0&&!L.some(o=>Math.hypot(o.x-n.x,o.y-n.y)<=o.r)}}
    for(const n of novi)this.iskrcaj(n,n.putnici);
    for(const p of this.prep){p.udar=Math.max(0,p.udar-dt);if(p.max&&p.hp<=0){this.fx.push({t:'rusenje',x:p.c,y:p.r,v:p.v})}}
    this.prep=this.prep.filter(p=>!(p.zasut>=1)&&(p.naboji==null?!p.max||p.hp>0:p.naboji>0));for(const p of this.prep)if(p.uz)this.strijelci(p,dt);
    for(const f of this.vatre){f.t+=dt;for(const n of this.nep)if(Math.hypot(n.x-f.x,n.y-f.y)<VATRA.krug)this.rani(n,VATRA.steta*dt*(n.d.vozilo?.35:1),'mina',f.k,1)}this.vatre=this.vatre.filter(f=>f.t<VATRA.traje);
    for(const k of this.kule)this.kula(k,dt);
    for(const h of this.hici){h.t+=dt;if(h.t>=h.T){h.gotov=1;this.fx.push({t:'eksplozija',x:h.x1,y:h.y1,v:h.tes?1:0});this.ledUdar(h.x1,h.y1,h.steta);if(h.vatra)this.vatre.push({x:h.x1,y:h.y1,t:0,k:h.k});for(const n of this.nep){const d=Math.hypot(n.x-h.x1,n.y-h.y1);if(d<h.krug)this.rani(n,h.steta*(1-.5*d/h.krug),'mina',h.k)}}}
    this.hici=this.hici.filter(h=>!h.gotov);
    for(const n of this.nep.slice())if(n.hp<=0&&!n.gone&&n.putnici)this.iskrcaj(n,3);          // polovica preživi pogodak
    this.nep=this.nep.filter(n=>!n.gone&&n.hp>0);
    if(this.vojnici<=0||this.cuvan&&this.cuvan.hp<=0){this.stanje='poraz';this.smiri(9);return}
    if(!this.red.length&&!this.nep.length&&!this.avioni.length&&!this.bombe.length){this.hici=[];this.vatre=[];
      if(this.val>=this.b.valovi.length){this.stanje='pobjeda';this.smiri(9);return}
      this.stanje='mir';this.sef=null;if(this.cuvan)this.cuvan.hp=Math.min(this.cuvan.max,this.cuvan.hp+this.cuvan.max*.2);this.odmor=JURIS_PAUZA;this.dobitak=this.b.opsada?0:30+this.val*5;this.novac+=this.dobitak;for(const p of this.prep)p.hp=p.max;for(const k of this.kule)if(!k.van)k.hp=this.maxHp(k);
      if(this.val%2==0){this.zaliha.jez++;this.zaliha.zid++;this.zaliha.zica++}if(this.val%3==0){this.zaliha.mine++;this.zaliha.rov++}if(this.val%4==0)this.zaliha.blato++}
  }
  rani(n,s,vrsta,k,probija=0){if(n.hp<=0)return;if(n.d.celo&&k&&vrsta!='mina'&&(k.c-n.x)*n.dx+(k.r-n.y)*n.dy>.6*Math.hypot(k.c-n.x,k.r-n.y))s*=n.d.celo==1?.5:n.d.celo;n.hp-=s*Math.max(n.d.prolaz[vrsta],probija);n.pog=.1;if(n.hp<=0){this.ubijeno++;if(k)k.ubio=(k.ubio||0)+1;this.fx.push({t:'pad',x:n.x,y:n.y,v:n.v,dx:n.dx,dy:n.dy,n:this.zaradi(n.d)})}}
  kula(k,dt){
    k.trz=Math.max(0,k.trz-dt*5);if(k.van)return;const d=KULE[k.v],b=this.brojke(k);k.cek-=dt;
    if(d.zrak){let m=null,naj=b.nebo;for(const a of this.avioni){if(a.pada)continue;const q=Math.hypot(a.x-k.c,a.y-k.r);if(q<naj)naj=q,m=a}
      if(m){k.kut=Math.atan2(m.y-k.r,m.x-k.c);k.gore=1;if(k.cek<=0){k.cek=1/b.paljba;k.trz=1;m.hp-=b.steta*d.zrak;if(m.hp<=0)k.ubio=(k.ubio||0)+1;this.fx.push({t:k.v=='patop'?'flak':'metak',x:k.c,y:k.r,x1:m.x,y1:m.y,kut:k.kut,o:1,zrak:1})}return}k.gore=0}
    const u=this.nep.filter(n=>{const q=Math.hypot(n.x-k.c,n.y-k.r);return n.hp>0&&!n.skriven&&q<=b.domet&&q>=(d.min||0)});if(!u.length)return;
    let m;if(d.cilj=='skupina'){if(k.cek>0)return;let naj=-1;for(const n of u){let z=n.stoji*.5-n.os*.01;for(const o of u)if(Math.hypot(o.x-n.x,o.y-n.y)<b.krug)z+=o.d.vozilo?2.5:1;if(z>naj)naj=z,m=n}}
    else{const r=n=>-n.os+(d.cilj=='pjesaci'?(n.d.inz?32:n.d.prolaz.metak<.25?b.probija?0:-50:n.d.vozilo?0:20):n.d.vozilo?0:-50);m=u.reduce((a,n)=>r(n)>r(a)?n:a)}
    const kut=Math.atan2(m.y-k.r,m.x-k.c),raz=Math.atan2(Math.sin(kut-k.kut),Math.cos(kut-k.kut));k.kut+=Math.max(-7*dt,Math.min(7*dt,raz));
    if(k.cek>0||d.cilj!='skupina'&&Math.abs(raz)>.35)return;k.cek=1/b.paljba;k.trz=1;
    if(d.cilj=='skupina'){const Tt=d.let,p=this.polozaj(m,m.s+m.brzina*Tt);k.kut=Math.atan2(p.y-k.r,p.x-k.c);this.hici.push({x0:k.c,y0:k.r,x1:p.x,y1:p.y,t:0,T:Tt,k,steta:b.steta,krug:b.krug,vatra:b.vatra,tes:k.v=='haubica'});this.fx.push({t:'ispaljeno',x:k.c,y:k.r,kut:k.kut,tes:k.v=='haubica'})}
    else{this.rani(m,b.steta,d.vrsta,k,b.probija);if(b.usporava)m.usp=.5;this.fx.push({t:d.vrsta=='brza'||d.vrsta=='puska'?'metak':d.vrsta,x:k.c,y:k.r,x1:m.x,y1:m.y,kut:k.kut,o:m.d.vozilo?1:0,jak:k.v=='snajper'||k.v=='patop'})}
  }
  strijelci(p,dt){p.cek-=dt;p.trz=Math.max(0,(p.trz||0)-dt*5);let m=null,naj=-1;for(const n of this.nep)if(n.hp>0&&!n.skriven&&Math.hypot(n.x-p.c,n.y-p.r)<=STRIJELCI.domet){const z=n.s+(n.v=='pjesak'?30:0);if(z>naj)naj=z,m=n}if(!m)return;p.kut=Math.atan2(m.y-p.r,m.x-p.c);if(p.cek>0)return;p.cek=1/STRIJELCI.paljba;p.trz=1;this.rani(m,STRIJELCI.steta,'puska');this.fx.push({t:'metak',x:p.c,y:p.r,x1:m.x,y1:m.y,kut:p.kut,o:0})}
}
