/* Helikopteri: modeli. Nos gleda u +x, dno je na z=0. */
'use strict';
const M_={staklo:mat('#223a48',.9),guma:mat('#1c1e20',.1),celik:mat('#6b7178',.5),tamno:mat('#2a2e32',.25),bijelo:mat('#e6e2d6',.1),beton:mat('#a9a79c'),drvo:mat('#7c5c3c'),deblo:mat('#5d4630'),zuto:mat('#e0ac2c',.2),crveno:mat('#b8382a',.2)};
const sum3=(x,y,z)=>{const s=sin(x*12.9898+y*78.233+z*37.719)*43758.5453;return s-floor(s)};
const mrlja=(x,y,z)=>sin(x*5.1+1.7*sin(y*4.3+z*2))+sin(y*6.3+1.9*sin(x*3.1-z*3))+.6*sin(z*8+x*3);

/* ---------- helikopteri ---------- */
/* laki izviđač Vjetruša */
function vjetrusa(){const M=new Mreza(),T=[92,110,122],S=[128,146,154],D=[62,76,88];
 const lim=(x,y,z)=>{const k=mrlja(x*1.25,y*1.25,z*1.25),c=k>.75?S:k<-.85?D:T;BO[0]=c[0];BO[1]=c[1];BO[2]=c[2]};
 const spoj=(v,a)=>abs(v-a)<.008;
 const trup=mat(T,.32,(x,y,z)=>{lim(x,y,z);const Y=abs(y);
  /* vjetrobran, krovna okna i vrata */
  const prednje=x>.44+.0*z&&z>.42-.25*(x-.6)&&x<1,bocno=x>.06&&x<=.44&&z>.45&&z<.70&&Y>.2;
  if(prednje||bocno){const okvir=(prednje&&(Y<.016||(abs(x-.50)<.02)))||(bocno&&(x<.085||x>.415||z<.47||z>.68||abs(x-.245)<.016));if(okvir)boja(38,46,52,.3);else{const o=.5+.5*sin((x+z*1.4)*7);boja(24+34*o,46+44*o,58+48*o,1.1)}return}
  if(spoj(x,.05)||spoj(x,-.28)||(Y>.2&&x<.44&&x>.05&&spoj(z,.24))||spoj(x,-.5))puta(.66);
  if(z<.18)puta(.84)});
 M.trup([[1.07,.33,.001,.001,.001],[1.05,.33,.07,.06,.05],[.98,.34,.145,.125,.10],[.86,.35,.215,.22,.145],[.70,.36,.27,.315,.175],[.5,.37,.31,.385,.20],[.25,.375,.325,.415,.215],[0,.38,.32,.41,.215],[-.25,.40,.285,.37,.20],[-.47,.44,.21,.28,.16],[-.68,.48,.13,.16,.11],[-.8,.50,.1,.115,.09]],trup,28,.86);
 const rep=mat(T,.3,(x,y,z)=>{lim(x,y,z);if(x<-1.28&&x>-1.37)boja(226,172,44,.3);else if(spoj(x,-1.0)||spoj(x,-1.28)||spoj(x,-1.37))puta(.62)});
 M.trup([[-.66,.49,.125,.14,.105],[-.95,.515,.088,.095,.08],[-1.3,.54,.066,.07,.062],[-1.66,.565,.048,.052,.046],[-1.72,.57,.001,.001,.001]],rep,14);
 /* motor, usisnici, ispuh */
 const mot=mat(T,.3,(x,y,z)=>{lim(x,y,z);if(x>.17)boja(20,23,26,.1);else if(x<-.18&&x>-.42&&abs(y)>.09&&floor(x*46)%2===0)puta(.5);else if(spoj(x,-.12))puta(.6)});
 M.trup([[.235,.80,.12,.07,.08],[.2,.805,.17,.095,.1],[.05,.81,.195,.12,.12],[-.25,.80,.185,.115,.12],[-.45,.755,.13,.085,.12],[-.64,.68,.05,.04,.1]],mot,18,.8);
 for(const q of[-1,1])M.cijev([-.34,q*.13,.80],[-.56,q*.20,.83],.058,M_.celik,10,.064,false).cijev([-.50,q*.184,.822],[-.555,q*.2,.83],.05,M_.guma,10,.05);
 /* jarbol i glava rotora */
 M.tokar(0,0,[[.085,.90],[.06,.97],[.036,.98],[.036,1.10]],M_.tamno,12).tokar(0,0,[[.001,1.17],[.07,1.15],[.09,1.11],[.06,1.07]],M_.celik,12);
 /* krilca s oružjem */
 const krilo=mat(T,.25,(x,y,z)=>{lim(x,y,z);if(abs(x)>.115)puta(.7)});
 M.trup([[.16,.42,.001,.001,.001],[.14,.42,.60,.022,.018],[.02,.425,.60,.036,.022],[-.15,.42,.60,.006,.006]],krilo,16,.35);
 const lans=mat('#59656b',.3,(x,y,z)=>{if(x>.325){const Y=abs(y)-.52,Zz=z-.285,r=hypot(Y,Zz),a=atan2(Zz,Y);if(r<.022||(r>.036&&r<.07&&cos(a*6)>-.25))boja(18,18,20,0)}else if(abs(x-.2)<.014||abs(x+.16)<.014)puta(.6);else if(x>.27)boja(214,160,46,.2)});
 for(const q of[-1,1]){const y=q*.52;M.trup([[.335,.285,.001,.001,.001,y],[.334,.285,.082,.082,.082,y],[-.2,.285,.088,.088,.088,y],[-.3,.285,.05,.05,.05,y],[-.3,.285,.001,.001,.001,y]],lans,14).kvadar(0,y,.36,.2,.035,.06,M_.tamno)}
 /* kamera i top pod nosom */
 M.gruda(.86,0,.20,.082,.075,M_.staklo,0,1,12).tokar(.86,0,[[.05,.19],[.06,.25]],M_.tamno,10);
 M.kvadar(.56,0,.10,.17,.1,.09,M_.tamno).cijev([.6,0,.135],[.98,0,.11],.018,M_.celik,8).cijev([.9,0,.114],[.99,0,.11],.027,M_.tamno,8);
 /* skije */
 for(const q of[-1,1]){const y=q*.36;M.cijev([-.55,y,.025],[.66,y,.025],.022,M_.tamno,8).cijev([.66,y,.025],[.78,y,.09],.022,M_.tamno,8);for(const x of[.42,-.28])M.cijev([x,y,.03],[x,q*.17,.22],.019,M_.tamno,8)}
 /* rep: okomica, vodoravni stabilizator */
 const per=mat(D,.25,(x,y,z)=>{lim(x,y,z);if(z>.94)boja(226,172,44,.3);else if(abs(z-.70)<.008)puta(.6)});
 const pero=(a,b,h,y)=>{const t=.022;M.plocica([a[0],y+t,a[1]],[a[2],y+t,a[1]],[b[2],y+t,b[1]],[b[0],y+t,b[1]],per).plocica([a[0],y-t,a[1]],[a[2],y-t,a[1]],[b[2],y-t,b[1]],[b[0],y-t,b[1]],per).plocica([b[0],y-t,b[1]],[b[2],y-t,b[1]],[b[2],y+t,b[1]],[b[0],y+t,b[1]],per).plocica([a[2],y-t,a[1]],[a[2],y+t,a[1]],[b[2],y+t,b[1]],[b[2],y-t,b[1]],per).plocica([a[0],y-t,a[1]],[a[0],y+t,a[1]],[b[0],y+t,b[1]],[b[0],y-t,b[1]],per)};
 pero([-1.74,.56,-1.46],[-1.90,1.02,-1.74],0,0);pero([-1.74,.56,-1.5],[-1.84,.28,-1.70],0,0);
 M.kvadar(-1.22,0,.545,.19,.72,.022,per);for(const q of[-1,1])M.kvadar(-1.24,q*.36,.48,.24,.02,.17,per);
 M.cijev([-1.7,0,.70],[-1.7,.1,.70],.03,M_.celik,8);
 M.zavrsi();M.glava=[0,0,1.13];M.krak=1.32;M.lopatica=4;M.repni=[-1.7,.115,.70];M.repR=.27;return M}

/* ---------- raslinje i stijene ---------- */
const lisce=(c,g=.34)=>mat(c,0,(x,y,z)=>{const k=sum3(floor(x*17),floor(y*17),floor(z*17)),q=sum3(floor(x*34),floor(y*34),floor(z*34));puta(1-g+g*(k*1.1+q*.6));if(z<.5)puta(.8+.4*z)});
function bor(s){const q=slucaj(s*31+7),M=new Mreza(),h=.95+q()*.45,l=lisce([[72,98,48],[62,90,50],[84,106,52]][s%3]);let x=0,y=0;const nx=(q()-.5)*.25,ny=(q()-.5)*.25;M.cijev([0,0,-.1],[nx,ny,h],.055,M_.deblo,7,.03);
 for(let i=0;i<6;i++){const a=i*2.4+q(),r=i?.24+q()*.14:0;x=nx+cos(a)*r;y=ny+sin(a)*r;M.gruda(x,y,h+.06+q()*.16,.26+q()*.1,.16+q()*.06,l,.35,s*9+i,12)}return M.zavrsi()}
function hrast(s){const q=slucaj(s*53+3),M=new Mreza(),h=.42+q()*.15,l=lisce([[86,108,46],[70,98,44],[98,114,54]][s%3]);M.cijev([0,0,-.1],[0,0,h],.06,M_.deblo,7,.04);
 for(let i=0;i<7;i++){const a=i*2.1+q(),r=i<2?0:.2+q()*.1;M.gruda(cos(a)*r,sin(a)*r,h+.16+(i<2?i*.26:q()*.2),.25+q()*.09,.24+q()*.07,l,.35,s*7+i,12)}return M.zavrsi()}
function cempres(s){const q=slucaj(s*17+1),M=new Mreza(),h=1.35+q()*.5,l=lisce([48,78,46],.4);M.cijev([0,0,-.1],[0,0,.2],.05,M_.deblo,6);M.gruda(0,0,.1+h/2,.17+q()*.04,h/2,l,.25,s,14);return M.zavrsi()}
function grm(s){const q=slucaj(s*71+5),M=new Mreza(),l=lisce([[106,112,56],[88,102,50],[122,116,66]][s%3]);for(let i=0;i<3;i++)M.gruda((q()-.5)*.3,(q()-.5)*.3,.08,.15+q()*.07,.14+q()*.06,l,.35,s*5+i,10);return M.zavrsi()}
function stijena(s){const q=slucaj(s*13+9),M=new Mreza(),k=mat([150,144,130],0,(x,y,z)=>puta(.78+.3*sum3(floor(x*9+z*4),floor(y*9),floor(z*13))));for(let i=0;i<3;i++)M.gruda((q()-.5)*.5,(q()-.5)*.5,.06,.18+q()*.2,.16+q()*.22,k,.6,s*3+i,9);return M.zavrsi()}

/* ---------- zgrade ---------- */
const crijep=c=>mat(c,0,(x,y,z)=>{const r=sum3(floor(x*9),floor(abs(y)*11),3);puta((.80+.16*abs(sin(x*36)))*(.9+.2*r));if((abs(y)*11)%1<.16)puta(.82)});
const zbuka=c=>mat(c,0,(x,y,z)=>{puta(.95+.07*sum3(floor(x*14),floor(y*14),floor(z*14)));if(z<.1)puta(.78)});
function prozori(M,w,d,h,kat,grilje,q){const st=M_.staklo;for(let k=0;k<kat;k++){const z=.22+k*.52;for(let i=0;i<round(w/.5);i++){const x=-w/2+.28+i*(w-.56)/max(1,round(w/.5)-1);for(const s of[-1,1]){if(k===0&&i===1)M.kvadar(x,s*d/2,0,.2,.03,.4,grilje);else{M.kvadar(x,s*d/2,z,.15,.025,.24,st);for(const e of[-1,1])M.kvadar(x+e*.115,s*d/2,z-.01,.075,.045,.26,grilje)}}}
  for(const s of[-1,1])for(let i=0;i<max(1,round(d/.6)-1);i++){const n=max(1,round(d/.6)-1),y=n===1?0:-d/2+.35+i*(d-.7)/(n-1);M.kvadar(s*w/2,y,z,.025,.15,.24,st);for(const e of[-1,1])M.kvadar(s*w/2,y+e*.115,z-.01,.045,.075,.26,grilje)}}}
function kuca(s){const q=slucaj(s*101+11),M=new Mreza(),w=1.5+q()*.8,d=1.15+q()*.35,kat=1+floor(q()*2),h=.2+kat*.52,zid=zbuka([[232,222,200],[226,206,172],[216,212,204],[236,214,186],[204,190,166]][floor(q()*5)]),kr=crijep([[188,92,58],[176,82,54],[198,108,70],[164,84,62]][floor(q()*4)]),gr=mat([[62,92,76],[70,92,118],[110,74,50],[92,98,100]][floor(q()*4)]);
 M.kvadar(0,0,-.3,w,d,h+.3,zid).krov(0,0,h,w,d,.34+q()*.12,kr,zid);prozori(M,w,d,h,kat,gr,q);const cx=(q()-.5)*w*.6;M.kvadar(cx,.18,h,.15,.15,.52,zid,M_.tamno).kvadar(cx,.18,h+.5,.2,.2,.04,M_.beton);
 if(q()<.6){const u=.6+q()*.3;M.kvadar(w/2+u/2,-.08,-.3,u,d*.7,.78,zid).plocica([w/2,-.08-d*.38,.66],[w/2,-.08+d*.38,.66],[w/2+u+.06,-.08+d*.38,.46],[w/2+u+.06,-.08-d*.38,.46],crijep([178,90,60]))}
 return M.zavrsi()}
function crkva(){const M=new Mreza(),k=mat([222,212,190],0,(x,y,z)=>{const r=floor(z*9);puta(.9+.14*sum3(floor((x+y)*6+r*.5),r,1));if((z*9)%1<.09)puta(.86)}),c=crijep([180,88,58]);
 M.kvadar(.3,0,-.3,2.6,1.3,1.55,k).krov(.3,0,1.25,2.6,1.3,.6,c,k);for(const x of[-.4,.3,1])for(const s of[-1,1])M.kvadar(x,s*.65,.45,.14,.03,.5,M_.staklo);
 M.kvadar(-1.35,0,-.3,.8,.8,3.0,k);for(const z of[1.0,2.05])for(const[x,y,a,b]of[[0,.4,.24,.03],[0,-.4,.24,.03],[.4,0,.03,.24],[-.4,0,.03,.24]])M.kvadar(-1.35+x,y,z,a,b,.42,M_.tamno);M.kvadar(-1.35,0,2.66,.92,.92,.07,M_.beton).tokar(-1.35,0,[[.62,2.72],[.001,3.5]],c,4).kvadar(-1.35,0,3.46,.03,.03,.34,M_.tamno).kvadar(-1.35,0,3.65,.03,.18,.03,M_.tamno);M.kvadar(-1.75,0,0,.03,.3,.5,M_.drvo);return M.zavrsi()}
function svjetionik(){const M=new Mreza(),b=mat([236,232,222],.1,(x,y,z)=>{if((z>.9&&z<1.45)||(z>2&&z<2.5))boja(184,56,42,.1)});M.tokar(0,0,[[.75,-.3],[.75,.12]],M_.beton,20).tokar(0,0,[[.75,.12],[.001,.13]],M_.beton,20).tokar(0,0,[[.44,.12],[.27,3.0]],b,20).tokar(0,0,[[.27,2.98],[.42,3.02],[.42,3.09],[.001,3.1]],M_.beton,20);
 for(let i=0;i<10;i++){const a=i/10*2*PI;M.cijev([.4*cos(a),.4*sin(a),3.08],[.4*cos(a),.4*sin(a),3.28],.012,M_.tamno,4)}M.tokar(0,0,[[.22,3.08],[.22,3.5]],mat('#f4d878',1),14).tokar(0,0,[[.28,3.48],[.24,3.58],[.001,3.8]],M_.crveno,14);M.kvadar(1.35,0,-.3,1.1,.9,.85,zbuka([230,222,204])).krov(1.35,0,.55,1.1,.9,.32,crijep([182,88,58]),zbuka([230,222,204]));return M.zavrsi()}
function hangar(){const M=new Mreza(),w=3.4,d=2.5,l=mat([128,138,130],.2,(x,y,z)=>{puta(.84+.16*abs(sin(x*20)));if(abs(abs(x)-.85)<.03)puta(.7)}),red=[];for(const x of[-w/2,w/2])red.push(Array.from({length:17},(_,i)=>{const a=i/16*PI;return[x,cos(a)*d/2,.35+sin(a)*1.0]}));M.ploha(red,l,false);for(const s of[-1,1])M.kvadar(0,s*d/2,-.3,w,.06,.66,l);
 const celo=mat([106,116,110],.1,(x,y,z)=>{if(abs(y)<.8&&z<.95){boja(66,74,76,.1);if((abs(y)*5)%1<.09)puta(.6)}});for(const x of[-w/2+.03,w/2-.03])M.ploha([Array.from({length:17},(_,i)=>{const a=i/16*PI;return[x,cos(a)*d/2,.35+sin(a)*1.0]}),Array.from({length:17},(_,i)=>[x,cos(i/16*PI)*d/2,-.3])],celo,false);return M.zavrsi()}
function toranj(){const M=new Mreza(),z=zbuka([196,196,184]);M.kvadar(0,0,-.3,.8,.8,2.1,z).kvadar(.95,0,-.3,1.3,1.1,.95,z,M_.beton);for(let i=0;i<3;i++)M.kvadar(.5+i*.42,.55,.25,.2,.03,.22,M_.staklo);M.tokar(0,0,[[.62,1.78],[.78,2.2]],mat('#31515f',1),8).tokar(0,0,[[.84,2.2],[.84,2.28],[.001,2.34]],M_.beton,8).tokar(0,0,[[.6,1.74],[.66,1.8]],M_.beton,8).cijev([0,0,2.3],[0,0,3.1],.014,M_.crveno,5).cijev([.3,.2,2.3],[.3,.2,2.7],.012,M_.tamno,5);return M.zavrsi()}
function cisterna(){const M=new Mreza(),b=mat([206,206,196],.35,(x,y,z)=>{if(abs(z-.62)<.06)boja(190,70,44,.3);else if((z*5)%1<.05)puta(.85)});for(const x of[-.72,.72])M.tokar(x,0,[[.56,-.2],[.56,.85]],b,20).tokar(x,0,[[.56,.85],[.3,.95],[.001,.98]],b,20,false).cijev([x,.5,.06],[x,.85,.06],.03,M_.celik,6);M.cijev([-1,.85,.06],[1,.85,.06],.035,M_.celik,6);return M.zavrsi()}
function skladiste(s){const M=new Mreza(),z=mat([[150,158,160],[164,132,104],[132,146,128]][s%3],.1,(x,y,z)=>puta(.88+.12*abs(sin((x+y)*26))));M.kvadar(0,0,-.3,2.6,1.6,1.15,z).krov(0,0,.85,2.6,1.6,.32,mat([118,120,118],.2,(x)=>puta(.84+.16*abs(sin(x*24)))),z,.06);for(const x of[-.7,.5])for(const q of[-1,1])M.kvadar(x,q*.8,0,.62,.03,.62,M_.tamno);return M.zavrsi()}
function mol(l=6){const M=new Mreza(),b=mat([172,166,150],0,(x,y,z)=>{puta(.92+.1*sum3(floor(x*3),floor(y*6),1));if((abs(x)*1.25)%1<.03)puta(.8)});M.kvadar(l/2,0,-.6,l,1,.78,b).kvadar(l-.4,0,-.6,1.4,1.7,.785,b);for(let x=.6;x<l;x+=1.1)for(const q of[-1,1])M.tokar(x,q*.42,[[.04,.18],[.055,.26],[.001,.27]],M_.tamno,8);M.kvadar(l-.5,-.3,.18,.3,.3,.24,M_.drvo).kvadar(l-.2,-.36,.18,.26,.26,.2,M_.zuto).cijev([l,.5,.18],[l,.5,.9],.02,M_.tamno,6).gruda(l,.5,.93,.05,.05,M_.crveno,0,1,8);return M.zavrsi()}
function brodica(s){const M=new Mreza(),b=mat([[232,228,216],[60,96,128],[176,62,46]][s%3],.2,(x,y,z)=>{if(z<.05)boja(122,48,40,.1)}),p=mat([156,118,78],0,(x,y)=>{if((abs(y)*16)%1<.12)puta(.8)});M.trup([[.95,.2,.002,.05,.1],[.8,.16,.10,.06,.18],[.5,.13,.22,.05,.2],[0,.1,.28,.05,.2],[-.6,.1,.25,.05,.18],[-.72,.1,.2,.05,.16],[-.73,.1,.001,.001,.001]],b,16,.7);M.kvadar(-.15,0,.12,1.1,.34,.03,p).kvadar(-.25,0,.14,.4,.28,.3,M_.bijelo).kvadar(-.25,0,.25,.42,.3,.1,M_.staklo).kvadar(-.25,0,.43,.48,.34,.03,M_.bijelo).cijev([.2,0,.14],[.2,0,.85],.014,M_.drvo,5);return M.zavrsi()}
function ograda(){const M=new Mreza();for(let i=0;i<=4;i++)M.cijev([-1+i*.5,0,-.1],[-1+i*.5,0,.36],.014,M_.tamno,4);for(const z of[.1,.22,.34])M.cijev([-1,0,z],[1,0,z],.007,M_.celik,3);return M.zavrsi()}
function sanduci(s){const q=slucaj(s+5),M=new Mreza(),m=mat([104,108,72],0,(x,y,z)=>{if((z*10)%1<.12)puta(.75)});for(let i=0;i<5;i++)M.kvadar(-.4+(i%3)*.36,i<3?0:.3,0,.3,.24,.2+q()*.12,i%2?m:M_.drvo);return M.zavrsi()}
const MODELI={bor,hrast,cempres,grm,stijena,kuca,crkva,svjetionik,hangar,toranj,cisterna,skladiste,mol,brodica,ograda,sanduci};

/* ---------- neprijatelj ---------- */
const NB=mat([176,150,108],.12,(x,y,z)=>{const k=mrlja(x*1.5,y*1.5,z);if(k>.7)boja(120,98,70);else if(k<-1)boja(148,134,108);puta(.94+.08*sum3(floor(x*22),floor(y*22),floor(z*22)))}),GUS=mat('#2b2a28',.05,(x,y,z)=>{if((abs(x)*13)%1<.3)puta(1.5)}),VRECE=mat([170,154,116],0,(x,y,z)=>{const r=floor(z*8);puta(.84+.2*sum3(floor((x+r*.1)*7),floor(y*7),r));if((z*8)%1<.15)puta(.75)});
const kotac=(M,x,y,r=.13)=>M.cijev([x,y-.05,r],[x,y+.05,r],r,M_.guma,12).cijev([x,y-.056,r],[x,y+.056,r],r*.45,M_.celik,8);
function dzip(){const M=new Mreza();for(const x of[-.42,.44])for(const y of[-.27,.27])kotac(M,x,y,.15);M.kvadar(0,0,.16,1.24,.50,.16,NB).kvadar(.42,0,.32,.42,.46,.11,NB).kvadar(-.38,0,.32,.5,.5,.1,NB);M.plocica([.2,-.23,.34],[.2,.23,.34],[.12,.23,.60],[.12,-.23,.60],M_.staklo).kvadar(.15,0,.58,.03,.5,.03,M_.tamno);M.kvadar(-.02,-.12,.3,.16,.16,.22,M_.tamno).kvadar(-.02,.12,.3,.16,.16,.22,M_.tamno).kvadar(.63,0,.2,.03,.4,.09,M_.tamno).kvadar(-.66,0,.22,.1,.24,.24,M_.guma);return M.zavrsi()}
function dzipKupola(){const M=new Mreza();M.cijev([-.32,0,.42],[-.32,0,.66],.03,M_.tamno,8).kvadar(-.3,0,.64,.26,.09,.09,M_.tamno).cijev([-.2,0,.69],[.24,0,.80],.022,M_.celik,8);M.plocica([-.16,-.17,.6],[-.16,.17,.6],[-.2,.17,.86],[-.2,-.17,.86],NB);M.gruda(-.48,0,.72,.085,.1,NB,0,1,10).gruda(-.47,0,.88,.065,.07,mat([92,84,60]),0,1,10);return M.zavrsi()}
function tenk(){const M=new Mreza();for(const y of[-.42,.42]){M.trup([[.92,.24,.001,.001,.001,y],[.91,.24,.12,.10,.08,y],[.78,.20,.12,.15,.17,y],[-.78,.20,.12,.15,.17,y],[-.92,.24,.12,.10,.08,y],[-.93,.24,.001,.001,.001,y]],GUS,12,.5);M.kvadar(0,y,.33,1.7,.27,.045,NB);for(let i=0;i<5;i++)kotac(M,-.62+i*.31,y+(y>0?.1:-.1),.12)}
 M.trup([[.95,.30,.001,.001,.001],[.94,.30,.30,.03,.05],[.62,.32,.32,.15,.15],[-.72,.34,.32,.14,.17],[-.9,.34,.31,.08,.12],[-.91,.34,.001,.001,.001]],NB,16,.35);M.kvadar(-.62,0,.46,.4,.46,.03,M_.tamno);for(const q of[-.16,.16])M.cijev([-.9,q,.38],[-1.0,q,.38],.045,M_.tamno,8);return M.zavrsi()}
function tenkKupola(){const M=new Mreza();M.trup([[.46,.58,.001,.001,.001],[.45,.58,.14,.06,.06],[.28,.59,.29,.12,.11],[-.18,.60,.31,.13,.12],[-.42,.60,.22,.10,.10],[-.43,.6,.001,.001,.001]],NB,18,.6);M.cijev([.4,0,.60],[1.32,0,.70],.042,NB,10).cijev([1.2,0,.688],[1.36,0,.704],.062,M_.tamno,10).tokar(-.1,-.12,[[.1,.70],[.1,.76],[.001,.77]],M_.tamno,12).cijev([-.1,.12,.72],[.14,.12,.84],.018,M_.celik,6).cijev([-.34,.18,.68],[-.34,.18,1.25],.008,M_.tamno,4);return M.zavrsi()}
function pzBaza(){const M=new Mreza();for(let i=0;i<14;i++){const a=i/14*2*PI;if(i===10)continue;for(let k=0;k<2;k++)M.gruda(cos(a+k*.2)*.82,sin(a+k*.2)*.82,.09+k*.15,.18,.1,VRECE,.1,i+k,9)}M.tokar(0,0,[[.45,0],[.45,.09],[.001,.1]],M_.tamno,16);for(let i=0;i<3;i++){const a=i*2.1;M.cijev([0,0,.1],[cos(a)*.6,sin(a)*.6,.03],.035,M_.tamno,6)}return M.zavrsi()}
function pzKupola(){const M=new Mreza();M.tokar(0,0,[[.16,.08],[.12,.34]],NB,12);for(const y of[-.2,.2])M.kvadar(0,y,.3,.34,.05,.32,NB);M.kvadar(-.08,0,.42,.4,.3,.2,NB);for(const y of[-.09,.09])M.cijev([.05,y,.54],[.92,y,.98],.03,M_.celik,8).cijev([.78,y,.908],[.95,y,.995],.045,M_.tamno,8);M.plocica([.14,-.34,.32],[.14,.34,.32],[.06,.34,.78],[.06,-.34,.78],NB).plocica([.13,-.34,.32],[.13,.34,.32],[.05,.34,.78],[.05,-.34,.78],NB);M.gruda(-.3,0,.56,.09,.11,mat([120,108,76]),0,1,10).gruda(-.3,0,.74,.07,.07,mat([92,84,60]),0,1,10);return M.zavrsi()}
function raketniBaza(){const M=new Mreza();for(const x of[-.72,-.42,.5])for(const y of[-.3,.3])kotac(M,x,y,.15);M.kvadar(-.15,0,.2,1.7,.54,.14,NB).kvadar(.72,0,.2,.42,.56,.48,NB).kvadar(.84,0,.44,.2,.5,.18,M_.staklo).kvadar(-.95,0,.2,.1,.5,.24,M_.tamno);M.tokar(-.3,0,[[.24,.34],[.22,.44],[.001,.44]],M_.tamno,14);return M.zavrsi()}
function raketniKupola(){const M=new Mreza(),r=mat([226,222,208],.2,(x)=>{if(x>.52)boja(190,48,36,.2)});M.cijev([-.3,0,.42],[-.3,0,.62],.1,M_.tamno,10);for(const y of[-.2,0,.2]){M.cijev([-.78,y,.56],[.36,y,1.08],.03,M_.tamno,6).cijev([-.78,y,.66],[.44,y,1.216],.062,r,10).cijev([.44,y,1.216],[.62,y,1.298],.062,M_.crveno,10,.004);M.plocica([-.78,y-.15,.66],[-.78,y+.15,.66],[-.6,y+.05,.742],[-.6,y-.05,.742],M_.celik)}return M.zavrsi()}
function radarBaza(){const M=new Mreza();M.kvadar(0,0,-.1,1.1,.74,.72,NB,M_.beton).kvadar(.3,.37,0,.24,.03,.46,M_.tamno).kvadar(-.25,.37,.3,.26,.03,.16,M_.staklo).tokar(-.1,0,[[.13,.6],[.08,1.05]],M_.tamno,12).kvadar(.95,-.1,-.1,.5,.4,.44,M_.tamno).cijev([.5,-.1,.1],[.75,-.1,.1],.03,M_.guma,6);return M.zavrsi()}
function radarKupola(){const M=new Mreza(),t=mat([198,192,172],.2,(x,y,z)=>{if((abs(y)*11)%1<.16||(z*11)%1<.16)puta(.6)}),red=[];for(let i=0;i<=6;i++){const v=i/6*2-1;red.push(Array.from({length:13},(_,j)=>{const u=j/6-1;return[-.1+.34*(u*u*.8+v*v*.35),u*.72,1.42+v*.30]}))}M.ploha(red,t,false).cijev([-.1,0,1.02],[-.1,0,1.42],.05,M_.tamno,8).cijev([-.1,0,1.2],[.42,0,1.42],.016,M_.celik,5).gruda(.42,0,1.42,.05,.05,M_.crveno,0,1,8);return M.zavrsi()}
function vojnik(k=0){const M=new Mreza(),u=mat([128,112,78]),t=mat([74,66,48]),s=k?.11:-.11;M.cijev([0,-.06,.24],[s,-.06,.02],.042,t,6).cijev([0,.06,.24],[-s,.06,.02],.042,t,6).cijev([0,0,.22],[.02,0,.42],.085,u,9).gruda(.03,0,.50,.055,.06,mat([206,160,122]),0,1,9).gruda(.02,0,.53,.07,.055,t,0,1,9).cijev([.02,-.09,.38],[.16,.02,.34],.03,u,6).cijev([.02,.09,.38],[.22,.03,.38],.03,u,6).cijev([.04,.02,.33],[.38,.03,.42],.016,M_.tamno,5).kvadar(-.09,0,.27,.07,.13,.15,t);return M.zavrsi()}
/* zalihe: paleta s teretom */
function zaliha(v){const M=new Mreza(),d=mat([150,116,74],0,(x,y)=>{if((abs(y)*7)%1<.18)puta(.6)});M.kvadar(0,0,0,.84,.7,.08,d);
 if(v==='gorivo')for(const[x,y]of[[-.2,-.15],[.2,-.15],[0,.16]])M.tokar(x,y,[[.16,.08],[.16,.5]],mat([206,62,42],.3,(a,b,z)=>{if(abs(z-.22)<.015||abs(z-.37)<.015)puta(.65)}),14).tokar(x,y,[[.16,.5],[.001,.505]],mat([176,50,36],.3),14);
 else if(v==='streljivo'){const z=mat([92,106,66],.1,(x,y,z)=>{if(abs(z-.28)<.012)puta(.5);if(z>.13&&z<.21&&abs(x)<.16)boja(232,192,70)});M.kvadar(-.02,-.14,.08,.72,.3,.24,z).kvadar(.02,.18,.08,.72,.28,.24,z).kvadar(0,0,.32,.6,.3,.22,z)}
 else{const b=mat([232,230,220],.1,(x,y,z)=>{const a=abs(x),q=abs(z-.32);if((a<.05&&q<.15)||(a<.15&&q<.05))boja(44,142,84)});M.kvadar(0,0,.08,.66,.52,.46,b).kvadar(0,0,.54,.7,.56,.04,M_.celik)}return M.zavrsi()}
Object.assign(MODELI,{dzip,dzipKupola,tenk,tenkKupola,pzBaza,pzKupola,raketniBaza,raketniKupola,radarBaza,radarKupola,vojnik,zalihaG:()=>zaliha('gorivo'),zalihaS:()=>zaliha('streljivo'),zalihaO:()=>zaliha('oklop')});
