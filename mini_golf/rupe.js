'use strict';
/* Every hole lives in a 360 x 600 space, tee at the bottom. All shapes are polygons.
   out: edge of the course, blocks: solid walls, zones: ground types, slope g is acceleration,
   wells: geysers that push the ball away, movers: blocks on a sine path, mills: turning arms, bumps: round bumpers, pipes: one-way tunnels,
   roofs: cover over a passage, flaps: switch arms at x,y whose tip is at a or b and swaps after each pass,
   doors: wall p that opens for good once the ball rolls over the button at k. */
const R=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
const O=(x,y,a,b=a,n=26)=>[...Array(n).keys()].map(i=>[x+a*Math.cos(i/n*6.28319),y+b*Math.sin(i/n*6.28319)]);
/* rectangle with cut corners */
const C=(x,y,w,h,c)=>[[x+c,y],[x+w-c,y],[x+w,y+c],[x+w,y+h-c],[x+w-c,y+h],[x+c,y+h],[x,y+h-c],[x,y+c]];
const sand=p=>({t:'sand',p}),water=p=>({t:'water',p}),ice=p=>({t:'ice',p}),slope=(p,x,y)=>({t:'slope',p,g:[x,y]});
/* piece of a ring between two angles */
const L=(x,y,r,q,a,b,n=16)=>[...Array(n+1).keys()].map(i=>[x+q*Math.cos(a+(b-a)*i/n),y+q*Math.sin(a+(b-a)*i/n)]).concat([...Array(n+1).keys()].map(i=>[x+r*Math.cos(b-(b-a)*i/n),y+r*Math.sin(b-(b-a)*i/n)]));
const PI=Math.PI;
const STAZE=[{ime:'Šetnica',opis:'Pijesak, mostić i prva vjetrenjača'},{ime:'Luka',opis:'Pomični sanduci, tuneli i kosine'},{ime:'Noćni sajam',opis:'Led, ubrzivači i rotirajuće prepreke'},{ime:'Stari grad',opis:'Kule, vrata i tajni prolazi'},{ime:'Planina',opis:'Snijeg, zaleđeno jezero i strme padine'},{ime:'Vulkan',opis:'Lava i gejziri koji odguruju lopticu'},{ime:'Rudnik',opis:'Mračni tuneli, skretnice i vrata na tipku'},{ime:'Tvornica igračaka',opis:'Uski prolazi, lijevci i zamršene cijevi'}];
const RUPE=[
/* Šetnica */
{ime:'Ravno do cilja',par:2,out:C(110,40,140,520,20),tee:[180,510],cup:[180,110]},
{ime:'Prvi zavoj',par:2,out:[[30,570],[30,110],[110,30],[330,30],[330,170],[170,170],[170,570]],tee:[100,520],cup:[280,100]},
{ime:'Mala plaža',par:2,out:C(50,30,260,540,30),tee:[180,520],cup:[180,90],blocks:[R(130,270,100,36)],zones:[sand(O(105,185,42,34)),sand(O(265,350,34,40))]},
{ime:'Mostić',par:2,out:C(40,30,280,540,24),tee:[110,520],cup:[250,95],zones:[water(R(40,260,100,80)),water(R(220,260,100,80))]},
{ime:'Vijuga',par:3,out:C(40,30,280,540,30),tee:[90,515],cup:[270,95],blocks:[R(40,385,180,24),R(140,205,180,24)]},
{ime:'Vjetrenjača',par:3,out:C(40,30,280,540,30),tee:[180,520],cup:[180,90],blocks:[R(40,265,78,60),R(242,265,78,60)],mills:[{x:180,y:295,r:50,n:4,w:1.1}],zones:[sand(O(80,120,30,40))]},
/* Luka */
{ime:'Sanduci na valu',par:2,out:C(50,30,260,540,26),tee:[180,520],cup:[180,85],movers:[{x:180,y:340,w:90,h:28,ax:66,ay:0,T:4},{x:180,y:205,w:90,h:28,ax:-66,ay:0,T:3.2}]},
{ime:'Dva tunela',par:2,out:C(40,30,280,540,26),tee:[180,520],cup:[260,85],blocks:[R(40,290,280,34),R(168,120,18,170)],pipes:[{a:[95,365],b:[250,262],d:-1.5708,c:0},{a:[265,365],b:[100,262],d:-1.5708,c:1}],zones:[sand(O(105,170,40,36))]},
{ime:'Uzbrdo',par:2,out:C(60,30,240,540,26),tee:[180,520],cup:[230,85],zones:[slope(R(60,220,240,150),0,190)],blocks:[R(150,130,60,24)]},
{ime:'Bove',par:3,out:C(40,30,280,540,40),tee:[180,520],cup:[180,80],bumps:[[180,370,20],[105,290,20],[255,290,20],[180,215,20],[110,150,15],[250,150,15]]},
{ime:'Uski mol',par:4,out:C(30,30,300,540,20),tee:[95,520],cup:[265,80],zones:[water(R(30,345,32,90)),water(R(134,345,196,90)),water(R(30,150,190,90)),water(R(296,150,34,90))]},
{ime:'Lučka rampa',par:3,out:C(40,30,280,540,30),tee:[180,520],cup:[180,80],blocks:[R(130,125,100,20)],mills:[{x:112,y:310,r:54,n:2,w:1.3},{x:248,y:310,r:54,n:2,w:-1.3}],zones:[sand(O(70,190,24,40)),sand(O(290,190,24,40))]},
/* Noćni sajam */
{ime:'Klizalište',par:3,out:C(40,30,280,540,40),tee:[180,525],cup:[180,85],zones:[ice(R(40,170,280,290))],blocks:[[[180,340],[215,375],[180,410],[145,375]],[[105,220],[135,250],[105,280],[75,250]],[[255,220],[285,250],[255,280],[225,250]]]},
{ime:'Brza cesta',par:3,out:[[30,570],[30,110],[110,30],[250,30],[330,110],[330,570],[210,570],[210,170],[150,170],[150,570]],tee:[90,525],cup:[270,510],zones:[slope(R(30,300,120,120),0,-420),slope(R(210,220,120,90),0,260)]},
{ime:'Čuvar mosta',par:3,out:C(40,30,280,540,26),tee:[180,525],cup:[90,85],zones:[water(R(40,250,95,130)),water(R(225,250,95,130))],movers:[{x:180,y:315,w:44,h:22,ax:34,ay:0,T:2.4}],blocks:[R(40,150,150,20)]},
{ime:'Puž',par:5,out:[[30,30+44],[74,30],[286,30],[330,74],[330,526],[286,570],[30,570]],tee:[65,530],cup:[187,180],blocks:[[[30,430],[80,480],[250,480],[250,124],[124,124],[124,390],[110,390],[110,110],[264,110],[264,494],[30,494]]]},
{ime:'Bočni vjetar',par:3,out:C(40,30,280,540,26),tee:[180,525],cup:[180,85],zones:[water(R(40,150,34,300)),water(R(286,150,34,300)),slope(R(74,330,212,90),150,0),slope(R(74,190,212,90),-150,0)],bumps:[[180,305,14]]},
{ime:'Veliko finale',par:4,out:C(30,30,300,540,36),tee:[180,530],cup:[180,80],blocks:[R(30,390,95,26),R(235,390,95,26),R(30,215,110,24),R(220,215,110,24)],mills:[{x:180,y:403,r:48,n:4,w:-1.2}],movers:[{x:180,y:300,w:80,h:24,ax:90,ay:0,T:3.4}],bumps:[[105,150,15],[255,150,15]],zones:[slope(R(140,150,80,65),0,150)],pipes:[{a:[62,440],b:[70,185],d:-.9,c:0}]},
/* Stari grad */
{ime:'Gradska vrata',par:2,out:C(40,30,280,540,24),tee:[180,520],cup:[180,90],blocks:[R(40,290,100,30),R(220,290,100,30)],movers:[{x:180,y:305,w:70,h:18,ax:70,ay:0,T:4}]},
{ime:'Pet kula',par:3,out:C(40,30,280,540,30),tee:[180,520],cup:[180,85],blocks:[O(110,385,27),O(250,385,27),O(180,275,30),O(100,165,24),O(260,165,24)]},
{ime:'Stepenice',par:2,out:C(90,30,180,540,20),tee:[180,520],cup:[225,80],zones:[slope(R(90,380,180,45),0,210),slope(R(90,270,180,45),0,210),slope(R(90,160,180,45),0,210)],blocks:[R(90,330,60,18),R(210,220,60,18)]},
{ime:'Dvorište',par:3,out:C(40,30,280,540,40),tee:[180,520],cup:[180,245],blocks:[[[100,150],[120,150],[120,290],[240,290],[240,150],[260,150],[260,310],[100,310]]]},
{ime:'Tajni prolaz',par:3,out:C(40,30,280,540,26),tee:[180,525],cup:[180,95],blocks:[R(40,290,280,30),R(120,135,120,20)],pipes:[{a:[80,360],b:[280,262],d:-1.5708,c:0},{a:[280,360],b:[80,262],d:-1.5708,c:1},{a:[180,350],b:[180,55],d:1.5708,c:2}],movers:[{x:180,y:390,w:60,h:22,ax:50,ay:0,T:3}]},
{ime:'Pokretni most',par:4,out:C(40,30,280,540,26),tee:[90,525],cup:[180,80],zones:[water(R(40,345,110,65)),water(R(210,345,110,65))],blocks:[R(40,200,100,24),R(220,200,100,24)],mills:[{x:180,y:212,r:34,n:2,w:1.4}]},
/* Planina */
{ime:'Prvi snijeg',par:2,out:[[330,570],[330,110],[250,30],[30,30],[30,170],[190,170],[190,570]],tee:[260,525],cup:[80,100],zones:[ice(R(190,190,140,230))]},
{ime:'Slalom',par:4,out:C(40,30,280,540,30),tee:[90,525],cup:[90,90],blocks:[R(40,430,150,18),R(170,320,150,18),R(40,210,150,18)]},
{ime:'Zaleđeno jezero',par:2,out:C(40,30,280,540,50),tee:[180,525],cup:[180,85],zones:[ice(O(180,300,122,150))],bumps:[[180,300,26]]},
{ime:'Žičara',par:3,out:C(40,30,280,540,26),tee:[150,525],cup:[90,90],zones:[slope(R(40,180,218,220),0,260),slope(R(270,180,50,220),0,-420)],blocks:[R(258,180,12,220)]},
{ime:'Dolina',par:2,out:C(40,30,280,540,26),tee:[100,525],cup:[180,85],zones:[slope(R(40,160,90,280),150,0),slope(R(230,160,90,280),-150,0)],blocks:[[[180,285],[204,310],[180,335],[156,310]]]},
{ime:'Na vrhu',par:3,out:C(40,30,280,540,40),tee:[180,525],cup:[180,210],zones:[slope([[90,120],[270,120],[212,178],[148,178]],0,-190),slope([[270,120],[270,300],[212,242],[212,178]],190,0),slope([[270,300],[90,300],[148,242],[212,242]],0,190),slope([[90,300],[90,120],[148,178],[148,242]],-190,0)]},
/* Vulkan */
{ime:'Dva gejzira',par:2,out:C(50,30,260,540,30),tee:[180,520],cup:[180,85],wells:[{x:125,y:345,r:62,g:750},{x:235,y:220,r:62,g:750}]},
{ime:'Rijeka lave',par:3,out:C(40,30,280,540,26),tee:[250,520],cup:[90,90],zones:[water([[40,330],[148,290],[148,350],[40,390]]),water([[218,264],[320,226],[320,286],[218,324]])]},
{ime:'Tri jezera',par:3,out:C(40,30,280,540,40),tee:[180,525],cup:[180,105],zones:[water(O(100,370,46,60)),water(O(260,370,46,60)),water(O(180,220,62,46))]},
{ime:'Kameni malj',par:3,out:C(40,30,280,540,26),tee:[180,525],cup:[180,85],zones:[water(R(40,170,30,250)),water(R(290,170,30,250))],mills:[{x:180,y:370,r:62,n:2,w:1.5},{x:180,y:220,r:62,n:2,w:-1.5}]},
{ime:'Krater',par:3,out:C(40,30,280,540,50),tee:[180,525],cup:[180,230],zones:[water(L(180,230,58,96,.5,2.6416)),water(L(180,230,58,96,3.6416,5.7832))]},
{ime:'Srce vulkana',par:4,out:C(30,30,300,540,36),tee:[180,530],cup:[180,80],zones:[water(R(30,385,80,55)),water(R(250,385,80,55))],wells:[{x:180,y:410,r:46,g:600}],blocks:[R(30,245,110,22),R(220,245,110,22)],movers:[{x:180,y:300,w:70,h:22,ax:80,ay:0,T:3.2}],mills:[{x:180,y:160,r:42,n:4,w:1.2}]},
/* Rudnik */
{ime:'Kroz tunel',par:2,out:C(40,30,280,540,26),tee:[180,520],cup:[180,90],blocks:[R(40,230,122,150),R(198,230,122,150)],roofs:[R(158,238,44,134)]},
{ime:'Podzemni zavoj',par:3,out:C(40,150,280,420,30),tee:[100,525],cup:[250,490],blocks:[[[40,300],...L(180,300,98,98,PI,2*PI,24).slice(0,25),[320,300],[320,150],[40,150]],[...L(180,300,62,62,PI,2*PI,24).slice(0,25),[190,300],[190,570],[170,570],[170,300]]],roofs:[L(180,300,58,102,PI+.08,2*PI-.08,24)]},
{ime:'Skretnica',par:3,out:C(40,30,280,540,26),tee:[180,525],cup:[260,120],blocks:[R(40,250,100,140),R(220,250,100,140),R(173,110,14,140)],flaps:[{x:180,y:250,a:[140,312],b:[220,312]}],zones:[sand(O(105,170,40,34))]},
{ime:'Vrata na tipku',par:3,out:C(40,30,280,540,26),tee:[180,525],cup:[180,90],blocks:[R(40,270,110,26),R(210,270,110,26)],doors:[{k:[270,375],p:R(150,275,60,16)}]},
{ime:'Drugi put pravo',par:4,out:C(40,30,280,540,26),tee:[180,525],cup:[250,90],blocks:[R(40,250,100,140),R(220,250,100,140),R(173,30,14,220)],flaps:[{x:180,y:250,a:[220,312],b:[140,312]}],pipes:[{a:[105,110],b:[80,440],d:.9,c:0}],zones:[slope(R(40,130,133,110),0,-200)]},
{ime:'Duboko okno',par:5,out:C(40,30,280,540,26),tee:[250,525],cup:[90,90],blocks:[R(40,390,42,76),R(118,390,202,76),R(40,190,180,40),R(290,190,30,40)],roofs:[R(78,396,44,64)],doors:[{k:[80,290],p:R(220,202,70,16)}],movers:[{x:180,y:330,w:64,h:22,ax:80,ay:0,T:3.6}]},
/* Tvornica igračaka */
{ime:'Uski prolazi',par:3,out:C(40,30,280,540,30),tee:[180,525],cup:[250,90],blocks:[R(40,390,122,20),R(198,390,122,20),R(40,240,62,20),R(138,240,182,20)]},
{ime:'Lijevak',par:3,out:C(40,30,280,540,26),tee:[110,525],cup:[180,85],blocks:[[[40,420],[163,300],[163,220],[40,220]],[[320,420],[197,300],[197,220],[320,220]]],zones:[sand(O(95,140,34,40)),sand(O(265,140,34,40))]},
{ime:'Dvije cijevi',par:4,out:C(40,30,280,540,26),tee:[180,525],cup:[100,85],blocks:[R(40,330,100,110),R(220,330,100,110),R(165,180,30,150),R(40,180,42,100),R(120,180,45,100),R(195,180,45,100),R(278,180,42,100)],flaps:[{x:180,y:330,a:[140,392],b:[220,392]}],roofs:[R(78,186,46,88),R(236,186,46,88)],zones:[water(R(265,60,55,70))]},
{ime:'Dvije tipke',par:4,out:C(40,30,280,540,26),tee:[180,525],cup:[180,85],blocks:[R(40,370,60,22),R(160,370,160,22),R(40,210,160,22),R(260,210,60,22)],doors:[{k:[275,450],p:R(100,373,60,16)},{k:[80,290],p:R(200,213,60,16)}]},
{ime:'Vijugava cijev',par:3,out:C(40,30,280,540,26),tee:[180,525],cup:[90,95],blocks:[[[40,400],...L(180,400,98,98,PI,1.5*PI).slice(0,17),...L(180,240,62,62,.5*PI,0).slice(0,17),[40,240]],[[118,400],...L(180,400,62,62,PI,1.5*PI).slice(0,17),...L(180,240,98,98,.5*PI,0).slice(0,17),[320,240],[320,400]]],roofs:[[...L(180,400,102,102,PI+.08,1.5*PI).slice(0,17),...L(180,240,58,58,.5*PI,.08).slice(0,17),...L(180,240,102,102,.08,.5*PI).slice(0,17),...L(180,400,58,58,1.5*PI,PI+.08).slice(0,17)]]},
{ime:'Velika tvornica',par:5,out:C(30,30,300,540,36),tee:[180,532],cup:[80,85],blocks:[R(30,420,130,22),R(200,420,130,22),R(30,170,110,120),R(220,170,110,120),R(173,100,14,70)],bumps:[[285,355,16]],doors:[{k:[75,355],p:R(140,272,80,14)}],flaps:[{x:180,y:170,a:[220,232],b:[140,232]}]}
];
