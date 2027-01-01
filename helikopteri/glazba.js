/* Helikopteri: glazba. Sedam skladbi svira se uživo iz nota i šuma; napetost borbe dodaje slojeve. */
'use strict';
const PJESME={akcija:'Akcijska',orkestar:'Orkestralna vojna',elektro:'Elektronička',rock:'Rock',mirna:'Mirna ambijentalna',jazz:'Lagani jazz',priroda:'Zvukovi prirode',nema:'Bez glazbe'};if(!PJESME[zapis.pjesma])zapis.pjesma='akcija';
/* napetost postavlja borba, nap je njezina zaglađena vrijednost; sab je kanal skladbe koja upravo svira */
let napetost=0,nap=0,gKor=0,gT=0,gSvira='',sab=null,jz=null;
const hz=n=>440*2**((n-69)/12);
function noviKanal(){const t=ac.currentTime,s=sab;if(s){for(const g of[s.g,s.j]){g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(0,t,.12)}setTimeout(()=>{s.g.disconnect();s.j.disconnect()},1500)}sab={g:ac.createGain(),j:ac.createGain()};sab.g.gain.value=sab.j.gain.value=JAKO[gSvira]||1;sab.g.connect(grG);sab.j.connect(jeka)}
/* izobličenje za električnu gitaru: svi tonovi akorda idu kroz isto pojačalo */
function pojacalo(){if(sab.p)return sab.p;const u=ac.createGain(),w=ac.createWaveShaper(),k=new Float32Array(1025),n=ac.createBiquadFilter(),v=ac.createBiquadFilter(),g=ac.createGain(),e=ac.createGain();for(let i=0;i<1025;i++){const x=i/512-1;k[i]=Math.tanh(x*7)*.8+x*.1}w.curve=k;w.oversample='2x';n.type='lowpass';n.frequency.value=3300;n.Q.value=.9;v.type='highpass';v.frequency.value=95;g.gain.value=.20;e.gain.value=.10;u.connect(w);w.connect(n);n.connect(v);v.connect(g);g.connect(sab.g);v.connect(e);e.connect(sab.j);return sab.p=u}

/* ---------- glazbala ---------- */
/* ton s filtrom: a nalet, lp otvor filtra, j udio jeke, vib vibrato, pr pomak lijevo-desno */
function nota(v,n,t,d,g,{a=.01,lp=2000,j=0,raz=0,vib=0,pr=0,zat=.45,na=null}={}){const o=ac.createOscillator(),b=ac.createBiquadFilter(),k=ac.createGain();o.type=v;o.frequency.value=hz(n);o.detune.value=raz;if(vib){const l=ac.createOscillator(),q=ac.createGain();l.frequency.value=5.4;q.gain.setValueAtTime(0,t);q.gain.linearRampToValueAtTime(vib,t+min(.45,d*.6));l.connect(q);q.connect(o.detune);l.start(t);l.stop(t+d+.03)}
 b.type='lowpass';b.frequency.setValueAtTime(lp,t);b.frequency.exponentialRampToValueAtTime(max(80,lp*zat),t+d);k.gain.setValueAtTime(0,t);k.gain.linearRampToValueAtTime(g,t+min(a,d*.5));k.gain.setValueAtTime(g,max(t+min(a,d*.5),t+d*.6));k.gain.linearRampToValueAtTime(.0001,t+d);o.connect(b);b.connect(k);let iz=k;if(pr){iz=ac.createStereoPanner();iz.pan.value=pr;k.connect(iz)}iz.connect(na||sab.g);if(j&&!na){const e=ac.createGain();e.gain.value=j;iz.connect(e);e.connect(sab.j)}o.start(t);o.stop(t+d+.03)}
/* udarena žica ili pločica: brz nalet i prirodno gašenje */
function zvono(n,t,d,g,{h=[[1,1],[2,.25]],j=0,pr=0,v='sine'}={}){const k=ac.createGain(),p=ac.createStereoPanner();p.pan.value=pr;k.gain.setValueAtTime(0,t);k.gain.linearRampToValueAtTime(g,t+.006);k.gain.exponentialRampToValueAtTime(.0005,t+d);k.connect(p);p.connect(sab.g);if(j){const e=ac.createGain();e.gain.value=j;p.connect(e);e.connect(sab.j)}for(const[m,q]of h){const o=ac.createOscillator(),u=ac.createGain();o.type=v;o.frequency.value=hz(n)*m;u.gain.value=q;o.connect(u);u.connect(k);o.start(t);o.stop(t+d+.02)}}
const sumi=(t,d,g,f0,f1,v='lowpass',q=.7)=>prasak(t,d,g,f0,f1,v,q,sab.g);
function bas_(t,g,f=130,d=.2){const o=ac.createOscillator(),k=ac.createGain();o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(42,t+d*.55);k.gain.setValueAtTime(g,t);k.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(k);k.connect(sab.g);o.start(t);o.stop(t+d+.02)}
const dobos=(t,g)=>{sumi(t,.15,g,3200,1100,'bandpass',.5);zvono(54,t,.09,g*.5,{h:[[1,1],[1.6,.5]]})},cinela=(t,g,d=1.3)=>sumi(t,d,g,7200,4800,'highpass',.4);
function timpan(n,t,g,d=1.1){zvono(n,t,d,g,{h:[[1,1],[1.5,.35],[2,.18]],j:.25});sumi(t,.06,g*.35,700,120)}
function gitara(ns,t,d,g,{pri=false,vib=0}={}){const u=pojacalo();for(const n of ns)for(const r of[-6,6])nota('sawtooth',n,t,d,g,{a:.004,lp:pri?750:2600,zat:pri?.35:.8,raz:r,vib,na:u})}
const limeno=(n,t,d,g,lp=1500)=>{for(const r of[-5,5])nota('sawtooth',n,t,d,g,{a:.045,lp,zat:.7,j:.45,raz:r,vib:d>.5?9:0})},gudaci=(n,t,d,g,lp=1300,a=.25)=>{for(const r of[-8,7])nota('sawtooth',n,t,d,g,{a,lp,zat:.8,j:.5,raz:r,pr:r>0?.35:-.35})};

/* ---------- note ---------- */
/* teme: po taktu [korak od 16, nota, trajanje u koracima] */
const TEMA=[[[0,62,6],[6,65,2],[8,69,8]],[[0,70,6],[6,69,2],[8,65,8]],[[0,65,6],[6,67,2],[8,69,4],[12,72,4]],[[0,67,10],[12,64,4]],[[0,62,6],[6,65,2],[8,74,8]],[[0,72,4],[4,70,4],[8,69,8]],[[0,69,6],[6,67,2],[8,65,8]],[[0,64,8],[8,61,8]]];
const AKORDI=[[38,[50,57,62,65]],[34,[50,53,58,62]],[41,[53,57,60,65]],[36,[52,55,60,64]],[38,[50,57,62,65]],[34,[53,58,62,65]],[31,[50,55,58,62]],[33,[49,52,57,64]]];
const MIRNI=[[33,[57,60,64,71]],[41,[57,60,65,67]],[36,[55,60,62,64]],[40,[55,59,62,66]]];
/* koračnica: A u d-molu, B u F-duru */
const ORK=[{ak:[[38,[50,57,62,65]],[34,[50,58,62,65]],[36,[52,55,60,64]],[41,[53,57,60,65]],[38,[50,57,62,65]],[31,[50,55,58,62]],[33,[49,52,57,64]],[38,[50,57,62,65]]],
 te:[[[0,62,4],[4,65,2],[6,67,2],[8,69,8]],[[0,70,4],[4,69,2],[6,67,2],[8,65,8]],[[0,64,4],[4,65,2],[6,67,2],[8,72,8]],[[0,69,12]],[[0,74,6],[6,72,2],[8,69,8]],[[0,70,6],[6,69,2],[8,67,8]],[[0,69,4],[4,67,4],[8,64,4],[12,61,4]],[[0,62,12]]]},
 {ak:[[41,[53,57,60,65]],[36,[52,55,60,64]],[34,[50,53,58,62]],[41,[53,57,60,65]],[31,[50,55,58,62]],[38,[50,53,57,62]],[33,[49,52,57,64]],[33,[49,55,57,64]]],
 te:[[[0,69,4],[4,72,4],[8,77,8]],[[0,76,6],[6,74,2],[8,72,8]],[[0,74,4],[4,72,4],[8,70,8]],[[0,69,6],[6,70,2],[8,72,8]],[[0,70,4],[4,74,4],[8,79,8]],[[0,77,6],[6,76,2],[8,74,8]],[[0,73,4],[4,76,4],[8,69,8]],[[0,69,4],[4,71,4],[8,73,8]]]}];
const ELE=[[33,[57,60,64]],[29,[57,60,65]],[36,[55,60,64]],[31,[55,59,62]],[33,[57,60,64]],[29,[57,60,65]],[38,[57,62,65]],[28,[56,59,64]]];
const ELT=[[[0,76,6],[6,72,6],[12,74,4]],[[0,72,10]],[[0,67,6],[6,72,6],[12,76,4]],[[0,74,12]],[[0,76,6],[6,81,6],[12,79,4]],[[0,77,10]],[[0,74,6],[6,77,6],[12,76,4]],[[0,71,12]]];
/* rock: osnovni ton po taktu i rif u osminkama; x je prigušeno, broj je pomak akorda */
const RIF=[[40,'0x0xx3x5'],[40,'0x0xx7x5'],[43,'0x0x0x0x'],[45,'0xx0xx0x'],[40,'0x0xx3x5'],[40,'0x0xx7x5'],[36,'0xx0xx0x'],[38,'0x0x0x00']];
const RIB=[[36,'0---0-0-'],[38,'0---0-0-'],[40,'0---0-0-'],[40,'0---0-0-'],[36,'0---0-0-'],[38,'0---0-0-'],[43,'0---0-0-'],[47,'0---0-0-']];
const SOL=[[[0,76,6],[6,79,2],[8,76,4],[12,74,4]],[[0,74,6],[6,72,2],[8,69,8]],[[0,71,4],[4,74,4],[8,76,8]],[[0,79,2],[2,76,2],[4,74,2],[6,71,2],[8,76,8]],[[0,76,6],[6,79,2],[8,84,8]],[[0,81,6],[6,79,2],[8,78,8]],[[0,79,4],[4,76,4],[8,74,4],[12,71,4]],[[0,74,8],[8,78,6]]];
/* jazz: bas, glas klavira i ljestvica akorda; 16 taktova */
const JL=[0,2,4,5,7,9,11],JAZ=[['D',38,[53,57,60,64]],['G',31,[53,57,59,64]],['C',36,[52,55,59,62]],['A',33,[52,55,60,67]],['D',38,[53,57,60,64]],['G',31,[53,57,59,64]],['E',40,[55,59,62,66]],['A7',33,[55,58,61,65]],['F',41,[52,57,60,67]],['f',41,[51,56,60,67]],['E',40,[55,59,62,66]],['A7',33,[55,58,61,65]],['D',38,[53,57,60,64]],['G',31,[53,57,59,64]],['C',36,[52,57,62,64]],['G',31,[53,57,59,64]]];
const JLJ={f:[0,2,3,5,7,8,10],A7:[1,2,4,5,7,9,10],E:[0,2,4,6,7,9,11]};

/* ---------- skladbe: [udaraca u minuti, koraka u dobi, funkcija jednog koraka] ---------- */
const SKLADBE={
akcija:[114,4,(g,t,k)=>{const s=g%16,b=floor(g/16)%8,dio=floor(g/128)%2,[r,A]=AKORDI[b],J=nap>.25,Jj=nap>.6;
 if(s===0)for(const n of A){nota('sawtooth',n,t,k*17,.045,{a:.35,lp:700+nap*900,j:.5,raz:-7});nota('sawtooth',n,t,k*17,.045,{a:.35,lp:700+nap*900,raz:7})}
 if(s%2===0)nota('sawtooth',r+(s===6||s===14?12:0),t,k*1.7,.20,{lp:280+nap*420});if(s===0||s===8)nota('sine',r,t,k*5,.28,{lp:400});
 if(s===0||s===8||(J&&s===10)||(Jj&&s===3))bas_(t,.55+nap*.3);
 if(J&&(s===4||s===12)){sumi(t,.17,.34+nap*.16,3600,900,'bandpass',.6);sumi(t,.1,.2,1400,300)}if(J?s%2===0:s%4===2)sumi(t,s%4===2?.07:.035,.10+nap*.06,8500,6500,'highpass');if(Jj&&b%4===3&&s>11)sumi(t,.11,.36,500+s*60,160,'lowpass',1);
 if(Jj&&s%2===1)nota('square',A[(s>>1)%4]+12,t,k*.9,.028,{lp:1800,j:.3});
 if(dio||nap>.4)for(const[q,n,d]of TEMA[b])if(q===s){nota('sawtooth',n,t,k*d,.085,{a:.04,lp:1500+nap*700,j:.5});nota('triangle',n-12,t,k*d,.10,{a:.03,lp:1200,j:.3})}}],
orkestar:[100,4,(g,t,k)=>{const s=g%16,bb=floor(g/16),b=bb%8,d=floor(bb/8)%4,{ak,te}=ORK[d===2?1:0],[r,A]=ak[b],J=nap>.3,Jj=nap>.65;
 /* dio 0: doboš i rogovi, 1: puni orkestar, 2: B-dio, 3: gudači sami pa povratak */
 if(s===0)A.forEach((n,i)=>gudaci(n,t,k*16.5,.020+(d===3?.008:0),1500+nap*1100+(d===1||d===2?600:0)));
 if(d!==3||J)if(s%2===0)for(const n of[r,r+12])nota('sawtooth',n,t,k*(s%4?1.0:1.5),s%4?.05:.085,{lp:620+nap*500,a:.012,j:.2});
 if(d===3&&!J&&s%4===0)nota('triangle',r+(s%8?7:0),t,k*3,.15,{lp:500,j:.2});
 const M=[1,0,0,.35,.6,0,.35,.35,.9,0,0,.35,.6,.35,.45,.55][s];if(M&&(d!==3||J))dobos(t,(.07+nap*.06+(d===1||d===2?.02:0))*M);if(Jj&&b%4===3&&s>7){dobos(t,.03+s*.004);dobos(t+k/2,.03+s*.004)}
 if(s===0||(s===8&&d!==3)||(Jj&&s===12))timpan(r+(s===8?-5+12:0)+(r<36?12:0),t,s?.20:.30);
 if(s===0&&b===0&&d!==3||Jj&&s===0&&b%4===0)cinela(t,.085,2);
 for(const[q,n,l]of te[b])if(q===s){if(d===3)gudaci(n,t,k*l,.042,2800,.09);else{limeno(n-(d===0?12:0),t,k*l*.96,.042,1900+nap*1200);if(d===1||d===2){limeno(n-12,t,k*l*.96,.028,1600);if(J)gudaci(n+12,t,k*l,.016,2600,.06)}}}}],
elektro:[122,4,(g,t,k)=>{const s=g%16,bb=floor(g/16),b=bb%8,d=floor(bb/8)%4,[r,A]=ELE[b],J=nap>.3,puno=d===1||d===3||J,sir=(1-cos(bb/16*PI))/2;
 if(puno&&s%4===0)bas_(t,.36,160,.2);if(puno&&(s===4||s===12)){sumi(t,.16,.22,2600,1400,'bandpass',.7);sumi(t+.012,.1,.12,2400,1500,'bandpass',.8)}
 if(s%4===2)sumi(t,puno?.09:.05,puno?.085:.05,9000,7600,'highpass');if(puno&&s%2)sumi(t,.03,.035,10000,8500,'highpass');
 if(s%4!==0)nota('sawtooth',r+12*(s%4===3),t,k*.95,puno?.13:.08,{lp:380+sir*500+nap*700,zat:.35});else if(!puno)nota('sine',r,t,k*3,.09,{lp:300});
 /* podloga diše u ritmu bubnja */
 if(s%4===0)for(const n of A)for(const q of[-9,9])nota('sawtooth',n,t+(puno?k*.7:0),k*(puno?3.3:4.2),.024,{a:k*(puno?1.5:.4),lp:900+sir*900,zat:1.1,raz:q,pr:q/22,j:.3});
 if(d||J){const n=A[[0,1,2,1,2,0,1,2][(s+bb)%8]]+12*(1+((s*5+b)%7<2));nota('square',n,t,k*.85,.042,{lp:1100+sir*2400+nap*900,zat:.5,j:.45,pr:s%2?.45:-.45})}
 if(d>1||nap>.55)for(const[q,n,l]of ELT[b])if(q===s)for(const w of[-6,6])nota('sawtooth',n,t,k*l*.95,.036,{a:.02,lp:2600+nap*900,j:.6,raz:w,vib:6});
 if(b===7&&s===8&&d%2===0)sumi(t,k*8,.10,900,7500,'bandpass',1.2)}],
rock:[130,4,(g,t,k)=>{const s=g%16,bb=floor(g/16),b=bb%8,d=floor(bb/8)%4,J=nap>.3,Jj=nap>.65,[r,w]=(d===2?RIB:RIF)[b];
 if(s%2===0){const c=w[s/2],g_=d===3&&!J?.16:.22;if(c==='x')gitara([r,r+7],t,k*1.1,g_*.85,{pri:true});else if(c!=='-'){let l=2;while(s/2+l/2<8&&w[s/2+l/2]==='-')l+=2;gitara([r+ +c,r+ +c+7,r+ +c+12],t,k*(l-.15),g_)}
  nota('sawtooth',r+(r>40?-12:0)+(s===14?7:0),t,k*1.8,.17,{lp:520,a:.006})}
 const tih=d===3&&!J;if(s===0||s===10||(s===6&&!tih)||(Jj&&(s===3||s===13)))bas_(t,.62,145,.19);if(s===4||s===12||(Jj&&s===15))dobos(t,tih?.15:.24);
 if(s%2===0)sumi(t,s%4?.04:.07,tih?.05:.075,8800,7200,'highpass');if(s===0&&(b===0||(Jj&&b===4)))cinela(t,.13,1.7);
 if(b===7&&s>9){bas_(t,.38,260-s*9,.16);sumi(t,.07,.10,900,300)}
 if(d===1||(Jj&&d!==2))for(const[q,n,l]of SOL[b])if(q===s)gitara([n-12],t,k*l*.97,.20,{vib:16})}],
mirna:[60,4,(g,t,k)=>{const s=g%32,b=floor(g/32)%4,[r,A]=MIRNI[b];if(s===0){nota('sine',r,t,k*33,.22,{a:1.6,lp:300});A.forEach((n,i)=>{nota('triangle',n,t+i*.25,k*33,.085,{a:2,lp:900,j:.8,raz:-5});nota('sine',n+12,t+i*.25,k*30,.03,{a:3,lp:2200,j:.8,raz:5})})}
 if(s%4===0&&random()<.42){const n=[69,71,72,74,76,79,81][floor(random()*7)];nota('sine',n,t,2.2,.085,{a:.01,lp:3500,j:1});nota('sine',n+12,t,1.2,.022,{a:.01,lp:5000,j:1})}if(s===16&&random()<.5)nota('triangle',A[1]-12,t,k*14,.09,{a:.8,lp:700,j:.6})}],
/* triole: 12 koraka u taktu */
jazz:[106,3,(g,t,k)=>{const s=g%12,bb=floor(g/12),b=bb%16,[z,r,A]=JAZ[b],[,r2]=JAZ[(b+1)%16],L=JLJ[z]||JL,dio=floor(bb/16)%3;if(!jz||g===0)jz={n:72,pau:0};
 /* bas hoda do osnovnog tona sljedećeg akorda */
 if(s%3===0){const q=s/3,mol=z==='D'||z==='E'||z==='A'||z==='f'?3:4,n=[r,r+mol,r+7,r2+(r2>r?-1:1)][q];nota('triangle',n,t,k*2.8,.115,{lp:900,a:.012,zat:.5});nota('sine',n,t,k*2.6,.04,{lp:500})}
 if([0,3,5,6,9,11].includes(s))sumi(t,s%3?.07:.16,s%3?.035:.06,9200,7600,'highpass');if(s===3||s===9)sumi(t,.13,.045,5200,2600,'bandpass',.4);if(s===0&&b%4===0)bas_(t,.16,90,.16);
 /* klavir ostavlja mjesta */
 const ud=[[3,11],[5],[0,8],[2,9]][(bb*7+floor(bb/4))%4];if(ud.includes(s))A.forEach((n,i)=>zvono(n,t+i*.006,s%3?.6:1.3,.085,{h:[[1,1],[2,.4],[3,.16],[4,.07]],j:.3,pr:-.25}));
 /* vibrafon improvizira: na dobu ton akorda, između susjedni tonovi ljestvice */
 if(dio<2||b>7)if(s%3===0||s%3===2){if(jz.pau>0)jz.pau--;else if(random()<(s%3?.42:.66)){const ton=n=>(n%12+12)%12,uz_=s%3===0&&random()<.7?A.map(ton):L;let n=jz.n+(random()<.5+(70-jz.n)*.05?1:-1)*(random()<.8?1:3);for(let i=0;i<12&&!uz_.includes(ton(n));i++)n+=n<jz.n?-1:1;jz.n=clamp(n,62,84);zvono(n,t,1.5,.15,{h:[[1,1],[4,.16]],j:.5,pr:.3});if(random()<.13)jz.pau=3+floor(random()*4)}}}],
priroda:[60,2,(g,t,k)=>{const v=svijet?.m.vrsta||'otok',nocu=svijet?.m.noc===1,more=['otok','obala','vulkan','tvrdava'].includes(v)||!svijet?.m.kopno,kisa=v==='prasuma',zima=v==='snijeg'||v==='planine',suho=v==='pustinja'||v==='nafta';
 const slika_=(q,f0,f1)=>{const o=ac.createOscillator(),a=ac.createGain(),p=ac.createStereoPanner();p.pan.value=q.pr;o.frequency.setValueAtTime(f0,q.t);o.frequency.exponentialRampToValueAtTime(f1,q.t+q.d);a.gain.setValueAtTime(0,q.t);a.gain.linearRampToValueAtTime(q.g,q.t+q.d*.25);a.gain.linearRampToValueAtTime(.0001,q.t+q.d);o.connect(a);a.connect(p);p.connect(sab.g);const e=ac.createGain();e.gain.value=.5;p.connect(e);e.connect(sab.j);o.start(q.t);o.stop(q.t+q.d+.02)};
 /* preklopljeni valovi šuma: vjetar, more, kiša */
 const val=(d,gl,f,tip,q,u=.5)=>{const n=ac.createBufferSource(),b=ac.createBiquadFilter(),a=ac.createGain(),p=ac.createStereoPanner();n.buffer=sumB;n.loop=true;b.type=tip;b.Q.value=q;b.frequency.setValueAtTime(f*.75,t);b.frequency.linearRampToValueAtTime(f*1.2,t+d*u);b.frequency.linearRampToValueAtTime(f*.7,t+d);p.pan.value=rnd(-.5,.5);a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(gl,t+d*u);a.gain.linearRampToValueAtTime(0,t+d);n.connect(b);b.connect(a);a.connect(p);p.connect(sab.g);n.start(t,random()*3);n.stop(t+d+.02)};
 if(g%6===0)val(6,(zima?.42:suho?.30:.17)*rnd(.75,1.2),zima?520:suho?380:300,'bandpass',zima?1.5:.8);if(more&&g%7===0)val(rnd(5,7),.30,620,'lowpass',.3,.35);if(kisa&&g%2===0)val(2,.10,4200,'bandpass',.3);if(kisa&&random()<.5)zvono(rnd(88,100),t+rnd(0,.5),.06,.03,{pr:rnd(-.8,.8)});
 if(nocu||v==='tvrdava'||suho){if(random()<(suho?.25:.5)){const pr=rnd(-.8,.8);for(let i=0;i<3;i++)slika_({t:t+i*.055,d:.04,g:.030,pr},4300,4200)}if(nocu&&random()<.03)for(const q of[0,.55])slika_({t:t+q,d:.4,g:.10,pr:-.5},430,370)}
 else if(!zima||random()<.3){const pr=rnd(-.9,.9),x=random();if(x<.10){const f=rnd(2300,3600),n=3+floor(random()*5);for(let i=0;i<n;i++)slika_({t:t+i*.13,d:.09,g:.055,pr},f*rnd(.95,1.05),f*rnd(1.1,1.35))}else if(x<.16){const f=rnd(1500,2100);for(const[q,a,b]of[[0,1.3,1.2],[.28,1,.95]])slika_({t:t+q,d:.24,g:.06,pr},f*a,f*b)}
  else if(x<.20&&more)for(let i=0;i<4;i++)slika_({t:t+i*.3,d:.24,g:.05,pr},1250-i*40,820-i*30);else if(x<.23&&kisa)for(let i=0;i<7;i++)slika_({t:t+i*.1,d:.07,g:.05,pr},700+i*60,1100+i*80)}
 if(kisa&&g%90===60)sumi(t,3.5,.35,220,50)}]};
/* izjednačena glasnoća skladbi */
const JAKO={akcija:1.35,orkestar:1.9,elektro:1.8,rock:.9,mirna:.85,jazz:2.1,priroda:2.5};
/* zakaži sve korake do vremena kraj */
function zakazi(kraj){const[bpm,po,f]=SKLADBE[gSvira],k=60/bpm/po;while(gT<kraj){f(gKor++,gT,k);gT+=k}}
function sviraj(){if(!ac||ac.state!=='running')return;const t0=ac.currentTime,p=zapis.glazba>0?zapis.pjesma:'nema';if(gSvira!==p){gSvira=p;gKor=0;gT=t0+.15;noviKanal()}if(p==='nema')return;if(gT<t0-.4)gT=t0+.05;nap+=(napetost-nap)*.03;zakazi(t0+.26)}
