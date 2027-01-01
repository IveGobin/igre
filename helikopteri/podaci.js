/* Helikopteri: podaci. Krajolici misija; zasad prva, otočje. */
'use strict';
const MISIJE=[
{ime:'Otočje',sjeme:12,
 otoci:[[74,70,41],[28,110,19],[119,30,21],[22,40,12],[62,131,10],[127,88,11],[100,122,8]],
 brda:[[72,68,19,4.6],[62,56,12,2.6],[86,74,11,2.2],[119,27,12,3.2],[27,111,11,1.9],[22,39,8,1.6]],
 baza:[92,92],
 sela:[{x:66,y:95,r:8,crkva:1},{x:47,y:73,r:7},{x:90,y:45,r:7,crkva:1},{x:118,y:36,r:5}],
 ceste:[{t:[[88,92],[78,97],[66,95],[54,88],[47,73],[50,58],[62,45],[76,42],[90,45],[101,56],[104,70],[100,84],[92,90]],s:.42},
  {t:[[66,95],[67,102],[64,108]],s:.3,zem:1},{t:[[47,73],[40,72],[33,71]],s:.34},{t:[[110,36],[118,36],[125,32]],s:.3,zem:1},{t:[[28,118],[30,110],[26,104]],s:.26,zem:1},{t:[[90,45],[92,38],[90,31]],s:.3,zem:1}],
 polja:[[78,89,5,3.4,.15,0],[72,86,4.5,3.2,.1,1],[80,102.5,5,3,-.2,2],[97,48,4,3,.8,1],[96,41.5,4.6,3,.6,0],[83,49.5,4,2.8,.2,2],[55,80,4,2.8,1.1,1],[58,95,3.6,2.6,.5,0],[113,41,3.4,2.4,.2,2]],
 molovi:[[33.5,71,-1,.0],[66,95,.0,1],[125,32,1,.0]],
 posebno:[['svjetionik',30,112],['skladiste',44,67,.4,1],['skladiste',41,69.5,.4,0]],
 oznake:[[60,104,'Južna uvala'],[28,111,'Svjetionik'],[40,72,'Luka'],[67,63,'Vrh otoka'],[118,33,'Istočni otok'],[101,58,'Obalna cesta']],
 /* gola, utabana mjesta u šumi: x, y, polumjer */
 polozaji:[[60,105,3.2],[41.5,76.5,3],[67,63,3.4],[93,50,2.8],[115,30,3.2],[32,107,2.8],[106,76,3],[53,52,2.8],[78,52,2.6],[72,110,2.2],[124,91,2.6]],
 /* vrsta, x, y; patrole: vrsta, 'c'+cesta, početni udio puta, dosega udjela */
 neprijatelji:[['radar',66,61.6],['raketni',68.4,64],['raketni',114.2,29],['radar',116.4,31.2],['pz',60,106],['pz',31.5,106.6],['pz',93.6,50.6],['pz',52.6,52.4],['tenk',42,77],['tenk','c0',.70,.05],['tenk',105.6,76.4],['raketni',124,91],
  ['pz',65.2,64.6],['tenk','c0',.36,.05],['dzip',116.5,27.8],['dzip',121,36],['dzip',95,52],['dzip','c0',.25,.12],['dzip','c0',.55,.10],['dzip','c0',.86,.07],['dzip',61.8,103.6],['vojnici',58.5,104],['vojnici',40.6,75],['vojnici',92,48.8],['vojnici',33,108.4],['vojnici',107,74.6],['vojnici',117.5,37.6],['vojnici',78,52]],
 zalihe:[['G',72,110],['G',79.3,52.4],['G',121,35.5],['G',25.5,113.5],['S',54.3,51],['S',106.8,77.8],['S',122.8,92.4],['O',40.4,77.8],['O',113.4,31.4],['O',76.6,51.4]]}
];
const TEZINE=[{ime:'Lako',steta:.6,zivot:.85,tempo:1.35,gorivo:.75,helija:4,cilj:.6},{ime:'Srednje',steta:1,zivot:1,tempo:1,gorivo:1,helija:3,cilj:.85},{ime:'Teško',steta:1.4,zivot:1.2,tempo:.8,gorivo:1.15,helija:2,cilj:1}];
/* ž život, r polumjer, d domet, tempo između paljbi, n metaka u rafalu, š šteta, v brzina metka; top = koliko mu šteti obični top */
const VRSTE={vojnici:{ime:'Pješaci',z:10,r:.5,d:7.5,t:2,n:3,s:2,v:15,top:1,bod:50},dzip:{ime:'Džip',z:44,r:.7,d:9,t:1.8,n:5,s:3,v:17,top:1,bod:100,kup:1},tenk:{ime:'Tenk',z:260,r:.95,d:9.5,t:2.6,n:1,s:16,v:16,top:.35,bod:300,kup:1,cilj:1},
 pz:{ime:'Protuzračni top',z:130,r:.9,d:11.5,t:2.1,n:6,s:5,v:20,top:.8,bod:250,kup:1,cilj:1},raketni:{ime:'Raketni položaj',z:170,r:1,d:10,dR:16,t:6,n:1,s:30,v:9.4,top:.7,bod:400,kup:1,cilj:1},radar:{ime:'Radar',z:150,r:.95,d:0,t:9,n:0,s:0,v:0,top:.8,bod:400,kup:1,cilj:1}};
/* oprema izviđača Vjetruše */
const HELI={ime:'Vjetruša',oklop:100,gorivo:100,top:400,rakete:24,vodene:6,mamci:8};
