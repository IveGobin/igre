'use strict';
/* Kampanja: 40 razina, po pet na svakoj mapi. Peta je velika bitka iz podaci.js, a u zadnjem valu dolazi šef. */
/* kad se što otključa (redni broj razine) */
const OTKLJUCA={mitraljez:1,ptop:1,blato:1,jez:1,zid:1,minobacac:2,zica:2,snajper:3,rov:3,patop:4,mine:4,haubica:6};
const JURIS_PAUZA=15,NOC_VID=3.2;
/* uvjeti koje igrač vidi uz opis razine */
const UVJETI={noc:'Noć: vidiš samo ono što je blizu tvojih položaja.',juris:`Juriš: novi val kreće sam, ${JURIS_PAUZA} sekundi nakon prošlog.`,opsada:'Opsada: dobiješ sav novac odjednom, za uništene neprijatelje nema nagrade.',malo:'Mala posada: svaki proboj puno košta.',oluja:'Pješčana oluja puše od prvog vala.'};
/* šefovi: ne jačaju s valovima, a tko pusti šefa do cilja gubi bitku. moc opisuje što rade (sef u pravila.js) */
const sef_=(ime,hp,o)=>({jedan:ime,par:ime,ime,hp,brz:.34,nagrada:150,odnosi:20,rusi:70,sir:1.6,vozilo:1,gusj:1,sef:1,prolaz:{metak:.03,granata:.8,mina:.4,puska:.02,brza:.08},blato:.45,...o});
Object.assign(NEP,{
trokupolac:sef_('trokupolni tenk',3800,{slab:'Tri kupole gađaju tri mete odjednom',moc:'tri',top:{domet:4,steta:16,puni:4.2}}),
flak88:sef_('top 88 na poluguseničaru',4200,{slab:'Gađa vrlo daleko, ali oklop mu je tanak',brz:.4,prolaz:{metak:.1,granata:1,mina:.6,puska:.08,brza:.3},top:{domet:6.4,steta:46,puni:4.6}}),
kv1:sef_('zarobljeni KV-1',5200,{slab:'Zapreke slama u prolazu. Oslabi ga minama i blatom',rusi:190,prolaz:{metak:.02,granata:.68,mina:.5,puska:.02,brza:.05},top:{domet:3.9,steta:28,puni:4.6}}),
sig33:sef_('jurišna haubica sIG 33',4200,{slab:'Granate mu pogađaju više oružja odjednom',moc:'haubica',celo:1,top:{domet:4,steta:22,puni:6}}),
plamen:sef_('plameni tenk B2',4200,{slab:'Spaljuje sve što mu je blizu. Gađaj ga izdaleka',moc:'plamen',brz:.4,top:{domet:3.2,steta:16,puni:4.4}}),
ferdinand:sef_('Ferdinand',4800,{slab:'Sprijeda je gotovo neprobojan. Gađaj ga sa strane',celo:.3,top:{domet:6,steta:44,puni:5,naprijed:1}}),
kraljevski:sef_('Kraljevski tigar',5600,{slab:'Skriva se iza dimne zavjese. Čekaj da se dim raziđe',moc:'dim',top:{domet:5,steta:40,puni:5}}),
jagdtigar:sef_('Jagdtigar',5600,{slab:'Gađa most iz daljine. Uništi ga što prije',moc:'most',celo:.5,top:{domet:5.4,steta:50,puni:6.4,naprijed:1}})
});
/* šef, sekunda dolaska i vrste kojih u zadnjem valu dolazi upola manje jer je on tu */
const SEF={dunkirk:['trokupolac',14,''],tobruk:['flak88',20,''],moskva:['kv1',18,''],staljingrad:['sig33',18,'jurisni srednji'],neretva:['plamen',20,''],kursk:['ferdinand',16,'teski srednji'],ardeni:['kraljevski',20,'teski'],remagen:['jagdtigar',18,'teski arado']};
/* val kao tekst: vrsta, broj, /razmak, @početak; p12/.5@4 je dvanaest pješaka svakih pola sekunde, od četvrte sekunde */
const ZNAK={p:['pjesak',.55],i:['inzenjer',1.6],m:['motor',1.1],o:['oklopni',2],t:['transporter',3.5],l:['laki',2.6],s:['srednji',3.6],j:['jurisni',3.6],T:['teski',7],a:['avion',6],S:['stuka',7],K:['kolibri',9],A:['arado',7]};
const citajVal=t=>t.split(' ').map(q=>{const[,z,n,,r,,o]=q.match(/^(\w)(\d+)(\/([\d.]+))?(@([\d.]+))?$/),[v,d]=ZNAK[z];return[v,+n,+(r||d),+(o||0)]});
const PLAN={
dunkirk:[
{ime:'Prva straža',uvod:'Prvi napad na prilaze plaži. Nauči gdje stati s oružjem i kamo s preprekama.',novac:260,jacanje:.08,zaliha:{blato:2,jez:2,zid:1},valovi:['p6/1','p10','p8 m2@5','p12 m3@4','l2 p12@4']},
{ime:'Motociklisti',uvod:'Brzi motocikli pokušavaju projuriti prije nego što ih pogodiš. Uspori ih blatom i žicom.',novac:260,jacanje:.1,zaliha:{blato:3,zica:2,jez:2,zid:1},valovi:['m3','p14','m5 p10@5','o2 p12@4','m6/.8 l2@8','l3 o2@8 p16@4']},
{ime:'Noćna straža',uvod:'Napadaju pod okriljem mraka. Snajperist vidi najdalje.',noc:1,novac:300,jacanje:.1,zaliha:{blato:2,zica:2,rov:2,jez:2,zid:2},valovi:['p10','p16','m4 p10@4','p20 i1@6','l3 p14@3','l4 o2@10 p18@4 i2@8']},
{ime:'Zračni napad',uvod:'Stigao je protuavionski top, baš na vrijeme. Dvokrilci i Štuke gađaju tvoja oružja.',novac:320,jacanje:.12,zaliha:{blato:3,zica:2,mine:1,rov:2,jez:2,zid:2},valovi:['p14 a1@5','l2 p12@3 a1@8','o3 S1@6','p20 a2@4','l4 m4@8 S1@10','s1 p16@3 a2@6','s2 l3@8 p18@4 a1@6 S1@12']}],
tobruk:[
{ime:'Pustinjska straža',uvod:'Ceste iz dva smjera spajaju se pred utvrdom. Stigla je i prva haubica.',novac:340,jacanje:.1,valovi:['p14','m5 p10@4','l3 p12@4','o4 p14@4','s1 l3@5 p16@3','s2 l3@8 p18@4']},
{ime:'Brza kolona',uvod:'Izviđači i laki oklop žure prema luci i ne staju.',juris:1,novac:400,jacanje:.1,valovi:['m5','p18','o4','l4 p12@3','m8/.8 i2@4','o4 l4@8 p14@3','s2 l4@7 p18@4']},
{ime:'Oluja',uvod:'Vjetar diže pijesak i skriva kolone. Svima je skraćen domet.',oluja:1,novac:360,jacanje:.11,valovi:['p18','l3 p12@3','m6 o3@6','p24 i3@5','s2 p16@4','s3 l3@10 p20@4']},
{ime:'Opsada luke',uvod:'Brodovi više ne stižu. Rasporedi ono što imaš.',opsada:1,novac:1700,jacanje:.1,valovi:['p18','l3 p12@3','o4 m4@6','s2 p18@3','l5 i3@4','s3 S1@9 p18@4','s4 l3@12 p24@4 S1@10']}],
moskva:[
{ime:'Prvi snijeg',uvod:'Prethodnica izlazi na zaleđenu rijeku. Eksplozije lome led pod njom.',novac:340,jacanje:.12,valovi:['p18','m5 p12@4','l4 p12@4','t2 l2@7','s2 p18@3','s3 l3@10 p18@4']},
{ime:'Tanki led',uvod:'Protutenkovski topovi zapeli su u snijegu. Potopi tenkove minobacačima i haubicom.',bez:['ptop'],novac:480,jacanje:.08,zaliha:{blato:3,zica:2,mine:4,rov:2,jez:4,zid:4},valovi:['p16','l3','l4 p14@4','s2 p14@4','s3 i2@4','s3/5 l3@16 p18@4']},
{ime:'Bijela noć',uvod:'Mećava i mrak. Kolone se čuju prije nego što se vide.',noc:1,novac:420,jacanje:.11,valovi:['p18','l3 p14@3','m6 o3@6','t3 i2@4','s2 l3@8 p18@3','s3 j1@11 p20@4']},
{ime:'Drugi ešalon',uvod:'Iza prve kolone odmah ide druga. Nema vremena za predah.',juris:1,novac:460,jacanje:.12,valovi:['p20','l4','t3 p12@4','s2 i2@4 p14@3','o4 l4@8','s3 S1@8 p18@4','s4 j1@15 p22@4']}],
staljingrad:[
{ime:'Prilaz tvornici',uvod:'Prvi napadi na tvorničku četvrt. Ruševine su najbolji zaklon.',novac:360,jacanje:.13,valovi:['p20','p22 i2@4','l4 p14@4','t3 p14@4','s2 j1@8 p20@3','s3 t2@10 p22@4']},
{ime:'Rat snajperista',uvod:'Borba od kuće do kuće protiv pješaka i inženjeraca. Topovi ne mogu proći kroz ruševine.',samo:['snajper','mitraljez','minobacac'],novac:380,jacanje:.13,valovi:['p24','p28/.45 i2@4','p30/.4 i3@4','t3 p20@4','p40/.35 i4@4','t4/3 p36/.35@4 i4@5']},
{ime:'Okruženje',uvod:'Opskrba je presječena. Streljiva ima, ali novih pošiljki neće biti.',opsada:1,novac:1900,jacanje:.11,valovi:['p22','l4 p14@3','t3 i3@4','j2 p22@3','s3 S1@8 p18@4','t4/3 i4@4 p22@8','s4 j2@14 p28/.45@4 S1@10']},
{ime:'Noć u ruševinama',uvod:'Napadaju noću, kroz dim i plamen. Zapali im put zgradama.',noc:1,novac:440,jacanje:.13,valovi:['p24','t3 p16@4','l4 i3@4','j2 p24/.45@3','s3 p20@4','t4/3 i4@5 S1@9','s4 j2@13 p32/.4@4']}],
neretva:[
{ime:'Izvidnica u kanjonu',uvod:'Izvidnica traži put prema zbjegu. Most možeš dignuti, ali samo jednom.',novac:360,jacanje:.13,valovi:['p18','m6 p12@4','o4 p14@4','l4 i2@4','s2 p20@3','s3 o3@10 p20@4']},
{ime:'Bolnica',uvod:'U bolnici je ostalo šest teških ranjenika.',malo:1,vojnici:6,novac:420,jacanje:.11,valovi:['p18','l3 p14@3','t3 p12@4','s2 i3@4 p16@3','j2 l3@7','s3 t2@11 p22@4']},
{ime:'Štuke nad kanjonom',uvod:'Zrakoplovi traže tvoje položaje među stijenama.',novac:440,jacanje:.13,valovi:['p18 a1@5','l4 S1@6','o4 a2@4 p14@4','t3 S2@6','s3 a2@5 p18@4','j2 l4@8 S2@7','s4 a2@5 S2@11 p24@4']},
{ime:'Juriš preko mosta',uvod:'Neprijatelj želi prijeći rijeku prije mraka, pod svaku cijenu.',juris:1,novac:480,jacanje:.12,valovi:['p20','l4 p12@3','o5','t4/3 i3@4','s3 p18@4','j3 m6@7','s4 l4@14 p24@4 S1@9']}],
kursk:[
{ime:'Predstraža',uvod:'Oklop izlazi iz žita na tri ceste. Raskrižje je ključ obrane.',novac:440,jacanje:.08,valovi:['l3 p8@3','m6 p10@4','l4 o2@8','s2 p15@3','l5 i3@4 p12@4','s4 l3@12 p15@4']},
{ime:'Minska polja',uvod:'Malo novca, ali puno mina i ježeva. Zakrči im put.',novac:260,jacanje:.06,zaliha:{blato:5,zica:3,mine:12,rov:5,jez:9,zid:5},valovi:['l3','m6 p12@4','l5','s3 p12@4','o5 l3@9','s4 i3@4 p15@4']},
{ime:'Tigrovi',uvod:'Prvi teški tenkovi dolaze na front. Zaustavi ih pred nišanima svih topova.',novac:520,jacanje:.07,valovi:['l4 p10@3','s2 p12@3','T1 l3@4','j2 t2@6','T1 s1@7 p15@4','T2 s2@6 i3@4 p15@4']},
{ime:'Tri kolone',uvod:'Sve tri kolone kreću istodobno i ne čekaju jedna drugu.',juris:1,novac:600,jacanje:.07,valovi:['l4','m8/.8 p12@4','s2 p12@3','o6/1.5 l3@9','j2 i3@4','T1 s2@6 p15@4','s5 j2@14 l4@20 p18@4']}],
ardeni:[
{ime:'U magli',uvod:'Šumom se čuju motori, ali ne vidi se ništa. Postavi izvidnicu.',novac:420,jacanje:.1,valovi:['p20','m6 p12@4','l4 p14@3','t3 i2@4','s3 p18@4','s3 j1@11 p22@4']},
{ime:'Kolibri nad šumom',uvod:'Mali helikopteri navode topništvo na svako oružje koje otkriju.',novac:480,jacanje:.1,valovi:['p18 K1@4','l4 p14@3','o4 K1@4','s2 t2@7 p16@3','j2 K1@4 p18@4','s4 K2@5 p22@4']},
{ime:'Opkoljeni grad',uvod:'Kolone opskrbe ne mogu do tebe. Drži raskrižje onim što imaš.',opsada:1,novac:2100,jacanje:.09,valovi:['p22','l4 p14@3','t3 i3@4','s3 p18@4','j3 K1@5','T1 l4@5 p22@4','s4 j2@14 T1@20 p26@4']},
{ime:'Zadnja straža',uvod:'Šestorica drže šumsku cestu. Nitko drugi neće doći.',malo:1,vojnici:6,novac:520,jacanje:.1,valovi:['p22','m6 l3@6','t3 p16@4','s3 i3@4','j2 p20@4','T1 s2@8 p18@4','T1 s3@6 t2@18 p24@4']}],
remagen:[
{ime:'Mostobran',uvod:'Most je zauzet neoštećen. Čuvaj ga od prvih bombardera.',novac:460,jacanje:.1,valovi:['p20','l4 p14@3 a1@6','o4 S1@6','t3 p18@4','s3 A1@8 p18@4','s3 j1@11 S1@8 p22@4']},
{ime:'Noćne bombe',uvod:'Bombarderi dolaze u mraku, a kolona im se pridružuje cestom.',noc:1,novac:520,jacanje:.1,valovi:['p20 a1@5','l4 S1@6','t3 A1@6 p14@4','s3 p18@4','j2 a2@5 o3@8','s4 A1@7 S1@12 p22@4']},
{ime:'Juriš na mostobran',uvod:'Zapovijed glasi: most mora pasti danas.',juris:1,novac:580,jacanje:.1,valovi:['p22','l5 p14@3','t4/3 a1@6','s3 i3@4 p18@4','j3 S1@6','T1 o4@5 p20@4','s5/3 A1@9 t2@16 p24@4']},
{ime:'Nebo u plamenu',uvod:'Sve što još leti šalju na most.',novac:640,jacanje:.1,valovi:['p18 a2@4','l4 S2@5','A1@3 o4 p14@4','s3 a3/4@4 p16@4','S3/5@4 t3','j3 A2@5 K1@4','s4 A2@6 S2@9 T1@5 p22@4']}]
};
/* ugađanje težine nakon mjerenja botovima: koliko se pojača prve četiri razine i koliko ublaži peta */
const TEZE=[.06,.1,.11,.14],VELIKA={dunkirk:.85,tobruk:.5,moskva:.6,staljingrad:.45,neretva:.45,kursk:.2,ardeni:.35,remagen:.4};
const RAZINE=[];
for(const m of Object.keys(PLAN)){const B=BITKE[m],[sef,od,pola]=SEF[m],i0=RAZINE.length;
  const dodaj=(o,i)=>{const id=`${m}-${i+1}`;BITKE[id]={...B,...o,br:i0+i+1,mjesto:i,id};RAZINE.push(id)};
  PLAN[m].forEach((o,i)=>dodaj({savjet:B.savjet,...o,jacanje:o.jacanje+(m=='dunkirk'?0:TEZE[i]),valovi:o.valovi.map(citajVal)},i));
  dodaj({ime:'Velika bitka',sef,...(B.most&&{most:1400}),novac:B.novac+(m=='dunkirk'?0:100),jacanje:+(B.jacanje*VELIKA[m]).toFixed(3),valovi:[...B.valovi.slice(0,-1),[...B.valovi.at(-1).map(q=>pola.includes(q[0])?[q[0],Math.ceil(q[1]/2),...q.slice(2)]:q),[sef,1,1,od]]]},4)}
