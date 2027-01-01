/* Helikopteri: gamepad. Lijeva palica leti, desna nišani; u izbornicima križić ili palica biraju, A potvrđuje. */
'use strict';
/* da = zadnji je korišten gamepad; ax, ay je položaj nišana oko helikoptera */
const gp={da:false,x:0,y:0,top:false,rak:false,ax:0,ay:-.6,b:[],n:0,pon:0};
/* natpisi tipki prate ono što igrač upravo koristi */
const tipka=k=>gp.da?{E:'A',Q:'B',top:'RT',rak:'LT',vod:'RB',mam:'B'}[k]:{E:'E',Q:'Q',top:'lijevi gumb',rak:'desni gumb',vod:'razmaknica',mam:'Q'}[k];
const mrtvaZona=(x,y,z=.2)=>{const l=hypot(x,y);if(l<z)return[0,0];const k=min(1,(l-z)/(.95-z))/l;return[x*k,y*k]};
function gpTrzaj(j,ms){if(!gp.da||!gp.p)return;try{gp.p.vibrationActuator?.playEffect('dual-rumble',{duration:ms,strongMagnitude:j,weakMagnitude:j*.6})?.catch?.(()=>{})}catch{}}
function gpKorak(dt){const p=[...navigator.getGamepads?.()||[]].find(p=>p&&p.connected&&p.buttons.length>9);if(!p){if(gp.p){gp.p=null;gp.b=[];gp.x=gp.y=0;gp.top=gp.rak=false;if(gp.da){gp.da=false;pauza()}}return}
 gp.p=p;const B_=p.buttons.map(b=>b.pressed||b.value>.4),nov=i=>B_[i]&&!gp.b[i],[lx,ly]=mrtvaZona(p.axes[0]||0,p.axes[1]||0),[rx,ry]=mrtvaZona(p.axes[2]||0,p.axes[3]||0);if(lx||ly||rx||ry||B_.some(Boolean)){if(!gp.da){gp.da=true;mirno=0}}
 if(!gp.da){gp.b=B_;return}
 if(stanje==='let'){gp.x=lx;gp.y=ly;gp.top=!!B_[7];gp.rak=!!B_[6];if(nov(0))slijetanje();if(B){if(nov(5))vodena();if(nov(1)||nov(4))pustiMamce()}if(nov(9))pauza();if(B_[12]||B_[13])zapis.zum=clamp(zapis.zum*(1+(B_[12]?.8:-.8)*dt),.75,1.4);if(!(B_[12]||B_[13])&&(gp.b[12]||gp.b[13]))spremi();
  /* desna palica pomiče nišan; kad miruje, nišan ostaje u istom smjeru */
  if(rx||ry){const k=1-exp(-dt*9);gp.ax+=(rx-gp.ax)*k;gp.ay+=(ry-gp.ay)*k}const l=hypot(gp.ax,gp.ay)||1,q=max(.28,l)/l;const[x,y]=naEkranu(heli.x,heli.y,heli.z);mis.x=clamp(x+gp.ax*q*470,20,W-20);mis.y=clamp(y+gp.ay*q*330,20,Hh-20);mis.ima=true}
 else{gp.x=gp.y=0;gp.top=gp.rak=false;if(!document.activeElement?.matches?.('.ploca *')||document.activeElement.closest('[hidden]'))document.querySelector('.ploca:not([hidden]) .go')?.focus();
  const sx=(B_[15]||lx>.6)-(B_[14]||lx<-.6),sy=(B_[13]||ly>.6)-(B_[12]||ly<-.6);gp.pon-=dt;if(!sx&&!sy){gp.pon=0;gp.drzi=false}else if(gp.pon<=0){gpFokus(sx,sy);gp.pon=gp.drzi?.13:.38;gp.drzi=true}
  if(nov(0)){const e=document.activeElement;if(e?.matches?.('button'))e.click()}else if(nov(1)||nov(9)&&stanje==='pauza'){if(stanje==='pauza')nastavi();else natragEsc()}}
 gp.b=B_}
/* najbliži gumb u traženom smjeru; klizač i popis mijenjaju vrijednost lijevo i desno */
function gpFokus(sx,sy){const P=document.querySelector('.ploca:not([hidden])'),e=document.activeElement;if(!P)return;if(sx&&!sy&&e?.matches?.('input,select')){if(e.matches('input')){e.value=+e.value+sx*5;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}else{e.selectedIndex=clamp(e.selectedIndex+sx,0,e.options.length-1);e.dispatchEvent(new Event('change',{bubbles:true}))}return}
 const sr=q=>{const r=q.getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]},[x,y]=e&&P.contains(e)?sr(e):[0,0];let naj=null,m=1e9;for(const q of P.querySelectorAll('button:not(:disabled),input,select')){if(q===e||!q.offsetParent)continue;const[a,b]=sr(q),dx=a-x,dy=b-y,u=sy?dy*sy:dx*sx,v=sy?abs(dx):abs(dy);if(u<6||!sy&&v>u*1.2)continue;const d=u+v*(sy?.35:2.5);if(d<m){m=d;naj=q}}if(naj){naj.focus();naj.scrollIntoView({block:'nearest'})}}
