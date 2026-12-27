'use strict';
// Karta 360 x 490: kopno se dijeli po najbližem središtu, a međe se zatim nazube tako da ih oba susjeda dijele.
const POKR=[{n:'Istra i Kvarner',b:2,x:62,y:98},{n:'Sjever',b:4,x:276,y:32},{n:'Slavonija',b:3,x:292,y:236},{n:'Lika i Kotari',b:3,x:252,y:284},{n:'Dalmacija',b:4,x:302,y:338}];
// ime, pokrajina, središte x y, (otok: obris)
const KRAJ=[
['Istra',0,42,160],['Gorski kotar',0,100,152],
['Cres',0,36,254,[[28,226],[44,220],[53,236],[50,260],[55,282],[40,289],[26,274],[18,250]]],
['Krk',0,86,222,[[76,196],[94,200],[108,218],[106,240],[88,248],[70,238],[66,214]]],
['Međimurje',1,188,38],['Zagorje',1,146,76],['Zagreb',1,158,124],['Bilogora',1,214,88],['Moslavina',1,216,144],['Pokuplje',1,162,178],
['Podravina',2,272,104],['Baranja',2,328,98],['Požega',2,258,160],['Posavina',2,300,192],['Srijem',2,334,148],
['Senj',3,138,226],['Lika',3,168,268],['Kotari',3,126,316],
['Pag',3,80,290,[[76,260],[93,267],[100,288],[95,312],[82,318],[70,306],[64,280]]],
['Šibenik',4,172,358],['Zagora',4,216,326],['Split',4,244,382],['Dubrovnik',4,310,434],
['Brač',4,166,428,[[138,414],[160,404],[186,410],[196,428],[180,446],[152,446],[134,434]]],
['Korčula',4,238,456,[[208,452],[226,438],[256,440],[272,456],[258,474],[228,476],[210,468]]]
].map(([n,p,x,y,o],i)=>({i,n,p,x,y,o}));
const KOPNO=[[14,130],[50,116],[84,122],[108,116],[116,94],[106,72],[136,46],[152,18],[188,6],[218,18],[236,48],[266,66],[298,74],[326,56],[350,70],[352,112],[358,150],[350,206],[322,222],[290,226],[256,213],[224,194],[200,202],[196,228],[208,262],[204,286],[232,294],[256,322],[284,354],[312,386],[340,414],[356,452],[346,472],[318,464],[288,442],[254,420],[214,406],[176,396],[142,372],[114,348],[102,328],[112,302],[122,276],[118,244],[122,218],[104,190],[86,172],[72,164],[64,182],[52,204],[34,206],[20,178]];
const BROD=[['Istra','Cres'],['Cres','Krk'],['Krk','Gorski kotar'],['Krk','Senj'],['Krk','Pag'],['Cres','Pag'],['Pag','Kotari'],['Pag','Senj'],['Cres','Brač'],['Brač','Šibenik'],['Brač','Split'],['Brač','Korčula'],['Korčula','Dubrovnik'],['Korčula','Split']].map(v=>v.map(n=>KRAJ.findIndex(k=>k.n==n)));
const SUS=KRAJ.map(()=>[]),MEDJE=[]; // MEDJE: [put, vrsta] 0 obala, 1 unutar pokrajine, 2 između pokrajina
{
const T0=[],isto=p=>{let q=T0.find(q=>Math.hypot(p[0]-q[0],p[1]-q[1])<.6);if(!q)T0.push(q=p);return q};
const kl=p=>p[0].toFixed(1)+','+p[1].toFixed(1);
const sum=(a,b,s)=>{const v=Math.sin(a*12.9898+b*78.233+s*37.7)*43758.5453;return v-Math.floor(v)-.5};
const zub=(a,b,d)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<9||!d)return[];const r=sum(a[0]+b[0],a[1]+b[1],d)*L*.3,m=[(a[0]+b[0])/2-(b[1]-a[1])/L*r,(a[1]+b[1])/2+(b[0]-a[0])/L*r];return[...zub(a,m,d-1),m,...zub(m,b,d-1)]};
const rub=(a,b)=>{const o=kl(a)>kl(b),z=o?zub(b,a,3).reverse():zub(a,b,3);return z};
const rez=(P,s,t)=>{const mx=(s.x+t.x)/2,my=(s.y+t.y)/2,dx=t.x-s.x,dy=t.y-s.y,f=p=>(p[0]-mx)*dx+(p[1]-my)*dy,R=[];P.forEach((a,i)=>{const b=P[(i+1)%P.length],u=f(a),v=f(b);if(u<=0)R.push(a);if((u<0&&v>0)||(u>0&&v<0)){const k=u/(u-v);R.push([a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k])}});return R};
const E={},str=P=>P.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L');
for(const k of KRAJ){let P=k.o||KOPNO;if(!k.o)for(const t of KRAJ)if(t!=k&&!t.o)P=rez(P,k,t);
 P=P.map(isto).filter((p,i)=>kl(p)!=kl(P[(i+1)%P.length]));
 // izreži povratne šiljke koji nastanu gdje je obala udubljena
 for(let i=0,b=0;b<P.length&&P.length>3;i++){const L=P.length,a=P[(i+L-1)%L],q=P[i%L],c=P[(i+1)%L],u=[a[0]-q[0],a[1]-q[1]],w=[c[0]-q[0],c[1]-q[1]],m=Math.hypot(...u)*Math.hypot(...w);if(!m||(u[0]*w[0]+u[1]*w[1]>.98*m)){P.splice(i%L,1);b=0}else b++}
 const T=[];
 P.forEach((a,i)=>{const b=P[(i+1)%P.length],z=[a,...rub(a,b),b],q=[kl(a),kl(b)].sort().join('|');T.push(...z.slice(0,-1));(E[q]??={z,v:[]}).v.push(k.i)});k.d='M'+str(T)+'Z'}
for(const q in E){const{z,v}=E[q];if(v.length>1){const[a,b]=v,L=z.length;SUS[a].push(b);SUS[b].push(a);MEDJE.push(['M'+str(z),KRAJ[a].p==KRAJ[b].p?1:2])}else MEDJE.push(['M'+str(z),0])}
for(const[a,b]of BROD){SUS[a].push(b);SUS[b].push(a)}
}
