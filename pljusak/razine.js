'use strict';
// Polje je 10 × 12, pod je na y = 12. Zapis razine: naziv | dijelovi odvojeni razmakom.
// Voće: vrsta, veličina, :x,y i smjer. L obično, G grozd (lebdi), K kokos (dva pogotka), F feferon (brz), B veliki plod (broj je izdržljivost).
// Zapreke: =x,y,š polica   #x,y gajba   ~x,y,š,hod pomična polica   |x,y,v viseća pregrada
// Ostalo: v vjetar, t traka na podu, i led, o osa svakih toliko sekundi
const MJESTA=[
 {n:'Tržnica',o:'Voće je pobjeglo s klupa. Luce ima ražnjić i nema strpljenja.'},
 {n:'Vinograd',o:'Grozdovi ne skaču nego lebde, i to ukoso.'},
 {n:'Riva',o:'Vjetar s mora nosi voće čas lijevo, čas desno.'},
 {n:'Tvornica soka',o:'Pokretna traka vuče noge, a kokos traži dva pogotka.'},
 {n:'Ledana',o:'Pod je sklizak. Feferoni su brzi, ali se ne cijepaju.'},
 {n:'Noćni sajam',o:'Sve odjednom, uz lampione i ose.'}];
const RAZINE=`
Prva jabuka|L2:3,6>
Par jabuka|L2:2.5,5> L2:7.5,5<
Naranča|L3:3,4>
Nadstrešnica|L3:2,3> =3.5,6.5,3
Gajbe|L2:2,4> L2:8,4< #3,6 #4.5,6 #6,6
Lubenica|L4:3,3>
Šljive na hrpi|L1:1,6> L1:2.5,5> L1:4,6> L1:6,6< L1:7.5,5< L1:9,6<
Dvije klupe|L3:5,2> L2:2,8> =0,5.5,3 =7,5.5,3
Subotnja gužva|L3:2,3> L3:8,3< #2,6.5 #4.5,5.5 #7,6.5
Velika lubenica|B6:3,4>
Prvi grozd|G2:3,4> L2:7,5<
Lebdeći par|G2:2,3> G2:8,6<
Red loze|G3:5,3> =1,7,2.5 =6.5,7,2.5
Berba|L3:2,3> G2:8,3<
Pod pergolom|G2:2,2> G2:8,2< L2:5,8> =2.5,5,5
Bačve|L4:3,2> #1,6 #4.5,7 #8,6
Zrnje|G1:1,2> G1:3,4> G1:5,2< G1:7,4< G1:9,2< G1:5,6>
Uski red|L3:2,3> G2:7.7,3< |5,2,6
Kasna berba|G3:2,3> L3:8,3< =3.5,6,3
Bijesna bundeva|B7:7,4< G1:2,3>
Povjetarac|L3:3,3> v.8
Sidrište|L2:2,4> L2:5,3> L2:8,4< v.9
Mol|L4:5,2> =0,7,2.5 =7.5,7,2.5 v.7
Galebov let|G3:3,3> L2:8,5< v1
Barke|L3:2,3> L2:8,3< ~3,6.5,2.5,1.5 v.7
Maestral|L3:2,3> L3:8,3< v1.3
Vezovi|L2:1.2,3> L2:5,3> L2:8.8,3< |3.3,3,5 |6.7,3,5 v.6
Plima|G2:2,2> G2:8,2< L3:5,4> v.9
Dva mosta|L4:2,2> L2:8,3< ~2,5,2,1.5 ~6,7.5,2,1.5 v.8
Morska dinja|B8:5,4> v1 #1,6 #8,6
Prva traka|L3:3,3> t.9
Tvrd orah|K2:3,4> L2:8,4<
Pakirnica|L2:2,3> L2:4,5> L2:8,3< #1,6.5 #3,6.5 #6,6.5 #8,6.5 t-1
Kokosi|K2:2,3> K2:8,3< t.8
Preša|L4:5,2> ~3.5,6,3,2.5 t1
Cijevi|G3:2,2> K2:8,3< =2.5,5,2 =5.5,7,2
Dvostruka smjena|L3:2,3> L3:8,3< L1:5,6> t-1.1
Veliki kokos|K3:3,3> #4.5,6 t.9
Kontrola|G2:2,2> K2:8,3< L3:3.5,4> |5,1,3 t-1
Crvena rajčica|B9:3,4> t1 ~3.8,6.5,2.4,2
Prvi led|L3:3,3> i
Ljuti feferon|F1:2,5> F1:8,4< L2:5,5> i
Ledenice|L2:1.5,3> L2:5,3> L2:8.5,3< |3.3,1,5 |6.7,1,5 i
Smrznuti kokos|K3:7,3< F1:2,5> i
Klizalište|L4:3,2> F1:8,5< i
Hladni grozdovi|G3:2,3> G2:8,3< =3.5,7,3 i
Ljuta trojka|F1:1.5,4> F1:5,3> F1:8.5,4< L3:5,2> i
Santa|L4:2,2> K2:8,3< ~3.5,6,3,2 i
Mećava|L3:2,3> L3:8,3< F1:5,4> v1.1 i
Ledeni ananas|B10:5,4> F1:1.5,4> i
Ulaz na sajam|L3:3,3> L2:8,4< o9
Lampioni|G3:2,2> L3:8,3< =1,6,2 =7,6,2 o10
Vrtuljak|L4:5,2> G2:2,5> ~1,7,2.2,2 ~6.5,5,2.2,1.5
Streljana|L1:1,3> L1:3,4> L1:5,3> L1:7,4< L1:9,3< F1:2.5,5> F1:8.5,4.5< #1,6 #3,6 #5,6 #7,6 o8
Kokosi na meti|K3:2,3> L3:8,3< o11 t.8
Kuća strave|L3:2,3> G3:8,3< F1:4,5< |5,2,5 o12
Dvije lubenice|L4:2,2> L4:8,2< o13
Vlak smrti|L3:2,3> K2:8,3< G2:5,3> ~3.5,6,3,3 t-1
Vatromet|L4:5,2> F1:2,5> F1:8,5< G2:2,2> #2,6 #7,6 v.8 o12
Zlatna lubenica|B13:3,4> G1:8,2< F1:7,5< o12 #1.5,6 #7.5,6
`.trim().split('\n').map(red=>{const[n,d]=red.split('|',1).concat(red.slice(red.indexOf('|')+1)),L={n,f:[],z:[],v:0,t:0,i:0,o:0};
 for(const s of d.split(' ')){const k=s[0],b=s.slice(1).split(',').map(Number);
  if('LGKFB'.includes(k)){const m=s.match(/^.(\d+):([\d.]+),([\d.]+)(.)$/);L.f.push([k,+m[1],+m[2],+m[3],m[4]=='>'?1:-1])}
  else if(k=='=')L.z.push({k,x:b[0],y:b[1],w:b[2],h:.45});
  else if(k=='~')L.z.push({k,x:b[0],y:b[1],w:b[2],h:.45,a:b[3]});
  else if(k=='#')L.z.push({k,x:b[0],y:b[1],w:1,h:.8});
  else if(k=='|')L.z.push({k,x:b[0]-.2,y:b[1],w:.4,h:b[2]});
  else if(k=='i')L.i=1;else L[k]=b[0]}
 L.hitaca=L.f.reduce((a,[k,s])=>a+hitaca(k,s),0);
 L.vr=Math.ceil((45+L.hitaca*3)/5)*5;L.brzo=Math.round(14+L.hitaca*1.5);return L});
// najmanji broj pogodaka da ploda nestane
function hitaca(k,s){if(k=='F')return 1;if(k=='B')return s*2+6;return k=='K'?2+2*hitaca('L',s-1):2**s-1}
const BESKRAJ={n:'Pljusak bez kraja',f:[['L',2,3,4,1]],z:[],v:0,t:0,i:0,o:0,vr:0,brzo:0,hitaca:1,bez:1};
