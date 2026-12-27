'use strict';
// Ploča je 13 x 14 polja. s: položaj svjetionika, p: morski putovi kojima dolaze nemani (zadnja točka je luka).
// foes: koje nemani dolaze, prva je osnovna. novi: nova neman, u, m: novo oruđe ili moć. h: otpornost nemani. lit: broj litica.
const POGLAVLJA=[
 {n:'Topla uvala',t:0,o:'Ljetna noć i mirno more. Nauči voditi snop.'},
 {n:'Visoke litice',t:1,o:'Litice bacaju sjenu, pa snop ne dopire svuda.'},
 {n:'Gusta magla',t:2,o:'Snop je kraći, a svjetiljke vrijede više.'},
 {n:'Ledeno more',t:3,o:'Munje na trenutak osvijetle sve, pa opet padne mrak.'}];
const RAZINE=[
 {n:'Mirna uvala',s:[6.5,11.5],p:[[[-1,3],[4,2.2],[9.5,3],[10.3,6],[6.5,7],[3,8],[3.6,10.8],[5.4,11.5]]],foes:['jegulja'],N:7,h:1.1,novi:['jegulja'],u:['lampa','harpun']},
 {n:'Oko otoka',s:[6.5,7],p:[[[6.5,-1],[6.5,1.5],[2.5,3],[2,7],[3.5,11],[8,11.8],[11,9.5],[10,6.5],[7.6,6.8]]],foes:['jegulja','igla'],N:8,h:1.3,novi:['igla'],u:['top']},
 {n:'Stari mol',s:[10.5,7],p:[[[-1,2],[4,2],[6.5,4.5],[4,7],[5.5,9],[9,9.3],[10.3,8.1]],[[-1,12],[4,12],[7.5,11.8],[10.5,10.5],[10.5,8.1]]],foes:['jegulja','igla','girica'],N:10,h:1.2,novi:['girica'],u:['mreza'],m:['raketa']},
 {n:'Dva kanala',s:[6.5,7],p:[[[2,-1],[2.5,2.2],[7,2],[10.8,3],[10.8,6.3],[7.7,6.8]],[[11,15],[10.5,11.8],[6,12],[2.2,11],[2.2,7.7],[5.3,7.2]]],foes:['jegulja','girica','meduza','igla'],N:10,h:1.15,novi:['meduza']},
 {n:'Kliještar',s:[6.5,12],p:[[[6.5,-1],[6.5,1.5],[2.5,2.5],[2.5,5],[6.5,5.5],[10.5,6],[10.5,8.8],[6.5,9],[6.5,10.9]]],foes:['jegulja','igla','girica','meduza'],N:10,h:1.4,boss:'klijestar'},
 {n:'Orlova stijena',s:[2.5,7],p:[[[14,2],[9,2],[5,2.5],[6.5,5.5],[10.5,6.5],[10.5,10],[6.5,11.5],[3,10.5],[2.5,8.1]]],foes:['jegulja','rak','girica'],N:11,h:1.6,lit:3,novi:['rak'],u:['zvono']},
 {n:'Zrcalni zaljev',s:[6.5,7],p:[[[-1,1.5],[6,1.5],[11.3,2.5],[11.3,11],[6.5,12.4],[2,11],[2,5],[5.5,4],[6.4,5.9]]],foes:['jegulja','rak','igla','meduza'],N:11,h:1.8,lit:3,u:['zrcalo'],m:['bljesak']},
 {n:'Špilja moljaca',s:[6.5,12],p:[[[-1,6],[3,6],[5,3],[8.5,3.3],[9.5,7],[7,8.5],[6.5,10.9]],[[14,4],[11.6,6],[11.5,9.5],[9.5,11.7],[7.6,12]]],foes:['jegulja','moljac','rak','girica'],N:12,h:1.1,lit:3,novi:['moljac']},
 {n:'Tjesnac',s:[6.5,7],p:[[[-1,3],[3,2.5],[6.5,3.8],[10,2.5],[11.2,5.5],[9.5,7.2],[7.7,7]],[[14,11.5],[10,11.7],[6.5,10.3],[3,11.7],[1.8,8.7],[3.3,7],[5.3,7]]],foes:['jegulja','igla','rak','moljac','meduza'],N:12,h:1.4,lit:4},
 {n:'Kraken',s:[10.5,11.5],p:[[[-1,1.8],[5,1.8],[10.5,2.2],[11,5],[7,5.5],[2.5,6],[2.2,9.5],[5.2,11.6],[7.6,9.8],[9.5,11.1]]],foes:['jegulja','rak','girica','moljac','igla'],N:12,h:1.3,lit:4,boss:'kraken'},
 {n:'Sivi greben',s:[6.5,2.5],p:[[[6.5,15],[6.5,12.5],[2.3,11.5],[2.3,8.5],[6.5,8],[10.7,7.5],[10.7,4.3],[7.7,2.9]]],foes:['jegulja','utvara','rak','igla'],N:12,h:1.9,lit:1,novi:['utvara']},
 {n:'Crnilo',s:[6.5,7],p:[[[-1,7],[2,7],[2.5,3],[7,2],[10.5,3.5],[10.3,6.6],[7.7,6.9]],[[14,10],[10.5,10],[8.5,12],[4,12],[3.5,9.5],[6.3,8.2]]],foes:['jegulja','hobotnica','girica','utvara','meduza'],N:13,h:1.9,lit:1,novi:['hobotnica'],m:['oluja']},
 {n:'Olupina',s:[2.3,11.8],p:[[[14,12],[10,12],[6.7,10.2],[9,7.5],[11,5],[8,2.5],[4,2.5],[2.2,5.5],[4.6,7.7],[2.5,10.7]]],foes:['jegulja','rak','moljac','hobotnica','utvara'],N:13,h:2.2,lit:2},
 {n:'Tri rukavca',s:[6.5,7],p:[[[6.5,-1],[6.5,1.5],[3,2],[1.8,5.5],[3.5,7.2],[5.3,7]],[[14,3],[10.5,3],[9.5,5.5],[11.3,8],[9,9],[7.4,7.7]],[[2,15],[2.5,10.5],[6.3,12.3],[8.3,10.7],[6.4,8.2]]],foes:['jegulja','igla','girica','utvara','meduza','rak'],N:13,h:1.6,lit:1},
 {n:'Kraljica meduza',s:[6.5,7],p:[[[-1,1.2],[6,1.3],[11.5,3],[11.5,8.5],[8.5,10],[6.6,8.2]],[[14,12.8],[7,12.7],[1.5,11],[1.5,5.5],[4.5,4],[6.4,5.9]]],foes:['jegulja','meduza','hobotnica','moljac','rak','utvara'],N:14,h:1,lit:2,boss:'kraljica'},
 {n:'Sante',s:[6.5,12],p:[[[1.5,-1],[1.8,3.5],[5,4.5],[5.2,8],[2,8.7],[2.2,11.7],[5.3,12]],[[11.5,-1],[11.2,3.5],[8,4.5],[7.8,8],[11,8.7],[10.8,11.7],[7.7,12]]],foes:['jegulja','rak','igla','moljac','girica'],N:14,h:1.8,lit:3},
 {n:'Polarna svjetlost',s:[10.7,2.3],p:[[[-1,1.8],[5,1.8],[7.5,4],[4,5.5],[1.8,8],[4,11.5],[9,12],[11.3,9],[8.2,7.3],[10.6,3.5]]],foes:['jegulja','utvara','meduza','hobotnica','rak'],N:14,h:2.6,lit:3},
 {n:'Sjeverni prolaz',s:[6.5,7],p:[[[-1,4],[3,4],[4.5,1.6],[8.5,1.6],[9.8,4.5],[7.3,6.1]],[[14,10],[10,10],[8.5,12.4],[4.5,12.4],[3.2,9.5],[5.7,7.9]]],foes:['jegulja','moljac','rak','hobotnica','utvara','igla'],N:15,h:1.8,lit:3},
 {n:'Pred zoru',s:[6.5,9.5],p:[[[-1,2],[3,2.5],[3.5,6],[1.6,8.5],[2.5,11.5],[5.4,9.9]],[[6.5,-1],[7.5,2],[5.8,4],[7.5,6],[6.5,8.4]],[[14,3],[10.5,3],[10,6.5],[11.5,9],[10,12],[7.6,9.9]]],foes:['jegulja','girica','igla','rak','utvara','moljac','hobotnica'],N:15,h:1.7,lit:2},
 {n:'Mrak',s:[6.5,7],p:[[[6.5,-1],[6.5,1],[11.4,1.8],[11.8,7],[11.3,12],[6.5,12.8],[1.6,12],[1.2,7],[1.8,3.2],[6,3],[9.3,4.5],[9.3,9],[6.5,10.2],[3.8,8.5],[5.3,7.1]]],foes:['jegulja','rak','utvara','moljac','hobotnica','meduza','igla'],N:16,h:2.6,lit:2,boss:'mrak'}];
