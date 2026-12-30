'use strict';
/* Vježbe, povijesne bitke i slobodna bitka. Karte se čitaju kao u podaci.js, uz r (rov) i x (žica).
   cilj: zauzmi (sva mjesta do roka), drzi (mjesta koja moraju biti naša kad rok istekne) ili ništa (uništi vojsku);
   dolasci: pojačanja po potezima; imena: mjesta na karti; savjeti: prvi čiji uvjet vrijedi piše na karti */
const imaTko = (S, strana, vrsta) => S.jedinice.some(j => j.strana === strana && j.vrsta === vrsta);
const sviGotovi = S => !S.jedinice.some(j => j.strana === 'mi' && imaPosla(j));

const MISIJE = [
  { id: 'v1', skupina: 'vjezba', ime: 'Kretanje i napad', kratko: 'Prvi koraci s tenkom.',
    uvod: ['Vodiš jedan tenk. Svaki potez ima bodove kretanja (MP): cesta troši najmanje, a šuma najviše.', 'Jedinica se može pomaknuti i zatim jednom napasti. Napad završava njezino kretanje.'],
    zadatak: 'Uništi obje neprijateljske pješadije.', nakon: ['Prije napada uvijek pogledaj pregled: šteta i uzvrat točno su onakvi kakvi pišu, bez sreće.'],
    karta: ['..s.....', '........', 'ccccccc.', '......c.', '.ss...c.', '........'],
    jedinice: [['tenk', 'mi', 0, 2], ['pjesadija', 'oni', 5, 2, true, 7], ['pjesadija', 'oni', 6, 5, true, 12]],
    savjeti: [
      [(S, u) => u.meta && u.j && mozeNapasti(S, u.j, u.meta), 'Ovo je pregled napada. Dodirni istu metu još jednom za napad.'],
      [S => sviGotovi(S), 'Tenk je odigrao svoje. Pritisni Kraj poteza.'],
      [(S, u) => !u.j, 'Dodirni svoj tenk na plavom podlošku.'],
      [(S, u) => S.jedinice.some(m => mozeNapasti(S, u.j, m)), 'Neprijatelj je u dometu. Dodirni ga da vidiš koliku ćeš štetu napraviti.'],
      [(S, u) => u.plan && u.plan.cijena <= u.j.mp, 'Broj u krugu je cijena puta. Dodirni isto polje još jednom za polazak.'],
      [() => true, 'Svijetla polja su u dosegu. Kreni cestom prema neprijatelju i stani tik do njega.']] },

  { id: 'v2', skupina: 'vjezba', ime: 'Teren i topništvo', kratko: 'Tko je gdje jak i kako top gađa izdaleka.',
    uvod: ['Grad, šuma, brdo i rov štite pješadiju, a tenku su grad i šuma opasni.', 'Topništvo gađa na 2 i 3 polja i ne dobiva uzvrat od pješadije i tenkova. Metu mu mora vidjeti netko drugi, a u potezu u kojem se kreće ne može gađati.'],
    zadatak: 'Zauzmi grad pješadijom.', nakon: ['Top prvo oslabi branitelja, a pješadija dovrši posao. Tako se zauzima utvrđen grad.'],
    cilj: { zauzmi: [[5, 3]] }, vlasnik: { oni: [[5, 3]] },
    karta: ['...s....', '.....b..', '..s.....', 'cccccgcc', '...s....', '..b.....', '........'],
    jedinice: [['pjesadija', 'mi', 2, 3], ['pjesadija', 'mi', 1, 4], ['topnistvo', 'mi', 1, 3], ['tenk', 'mi', 0, 3], ['pjesadija', 'oni', 5, 3, true, 14], ['tenk', 'oni', 7, 2, true, 8]],
    savjeti: [
      [(S, u) => u.j && u.j.vrsta === 'topnistvo' && u.j.hodao, 'Top se kretao, pa gađa tek idući potez.'],
      [(S, u) => u.j && u.j.vrsta === 'topnistvo' && S.jedinice.some(m => mozeNapasti(S, u.j, m)), 'Meta je u dometu i netko je vidi. Gađaj je bez opasnosti.'],
      [S => sviGotovi(S), 'Svi su odigrali. Pritisni Kraj poteza.'],
      [(S, u) => u.j && u.j.vrsta === 'topnistvo', 'Dovedi top na 2 ili 3 polja od grada. Gađat će idući potez.'],
      [(S, u) => u.j && u.j.vrsta === 'tenk', 'Tenk čuvaj za protivnički tenk na otvorenom. Pješadiji u gradu radi malo štete.'],
      [S => !S.jedinice.some(j => j.strana === 'oni' && j.vrsta === 'pjesadija'), 'Grad je prazan. Uvedi pješadiju i zauzet je.'],
      [() => true, 'Pješadijom priđi i drži grad na oku, da top ima kamo gađati.']] },

  { id: 'v3', skupina: 'vjezba', ime: 'Novac i kupnja', kratko: 'Gradovi daju novac, a tvornica jedinice.',
    uvod: ['Svaki tvoj grad i tvornica donose 10 novca po potezu. Zauzima ih samo pješadija, čim stane na njih.', 'Kopnene jedinice kupuješ u svojoj tvornici, a avione na svom aerodromu. Kupljena jedinica igra od idućeg poteza.'],
    zadatak: 'Zauzmi neprijateljsku tvornicu na istoku.', nakon: ['Rano zauzeti gradovi isplate se cijelu bitku. Zgrada iz koje izlaze jedinice mora biti prazna.'],
    kupnja: true, novac: { mi: 100, oni: 0 }, cilj: { zauzmi: [[8, 3]] }, vlasnik: { mi: [[0, 3]], oni: [[8, 3]] },
    karta: ['.........', '...g..s..', '..s......', 'fcccccccf', '..s..s...', '.....g...', '.........'],
    jedinice: [['pjesadija', 'mi', 1, 2], ['pjesadija', 'mi', 1, 4], ['pjesadija', 'oni', 8, 3, true, 8]],
    savjeti: [
      [(S, u) => u.nudi && !u.roba, 'Dodirni tenk jednom za podatke, a drugi put za kupnju.'],
      [(S, u) => u.nudi, 'Dodirni istu jedinicu još jednom za kupnju.'],
      [S => S.novac.mi >= 100 && !imaTko(S, 'mi', 'tenk'), 'Imaš dovoljno za tenk. Pritisni Kupi.'],
      [S => sviGotovi(S), 'Pritisni Kraj poteza. Idući potez dobivaš prihod.'],
      [S => zgrade(S, 'mi').length < 3, 'Bijela zastavica je ničiji grad. Pošalji po jednu pješadiju u oba.'],
      [() => true, 'Tenkom razbij branitelja tvornice, pa u nju uvedi pješadiju.']] },

  { id: 'v4', skupina: 'vjezba', ime: 'Avioni i PZO', kratko: 'Bombarder, lovac i obrana od aviona.',
    uvod: ['Avion leti preko svega i daleko vidi, ali ima streljiva za samo nekoliko napada. Puni ga tako da na svom aerodromu dočeka novi potez.', 'PZO gađa samo avione. Uzvraća svakom avionu koji u njegovoj blizini napadne nekoga tvog.'],
    zadatak: 'Uništi neprijateljski tenk i top.', nakon: ['Bombarder je najjači protiv tenkova, ali uz neprijateljski PZO brzo strada. Lovac čisti nebo za njega.'],
    vlasnik: { mi: [[0, 3]] },
    karta: ['.........', '...s..s..', '..s...b..', 'ecccccccc', '...b..s..', '..s......', '.........'],
    jedinice: [['bombarder', 'mi', 0, 3], ['lovac', 'mi', 1, 4], ['protuzracna', 'mi', 1, 2], ['pjesadija', 'mi', 2, 3], ['tenk', 'oni', 7, 3, true, 14], ['topnistvo', 'oni', 8, 5, true, 6], ['bombarder', 'oni', 8, 1]],
    savjeti: [
      [(S, u) => u.j && u.j.zaliha === 0, 'Nema više streljiva. Vrati avion na aerodrom i završi potez.'],
      [S => sviGotovi(S), 'Pritisni Kraj poteza.'],
      [(S, u) => u.j && u.j.vrsta === 'bombarder' && !leti(S, u.j), 'Bombarder prvo mora uzletjeti. Odaberi polje uz neprijateljski tenk.'],
      [(S, u) => u.j && u.j.vrsta === 'bombarder', 'Napadni tenk. Bombarder ima dva napada, a zatim se vraća na aerodrom.'],
      [(S, u) => u.j && u.j.vrsta === 'lovac', 'Lovcem potraži neprijateljski bombarder i obori ga.'],
      [(S, u) => u.j && u.j.vrsta === 'protuzracna', 'PZO drži uz pješadiju. Štiti sve oko sebe kad je napadne avion.'],
      [() => true, 'Odaberi bombarder na aerodromu ili pritisni Sljedeća.']] },

  { id: 'cambrai', skupina: 'bitka', ime: 'Cambrai', kada: '20. studenoga 1917.', kratko: 'Prvi veliki masovni napad tenkovima.',
    uvod: ['Sjever Francuske, Prvi svjetski rat. Vojske već tri godine stoje u rovovima, iza bodljikave žice i strojnica. Napadi pješadije donose goleme gubitke i malo terena.',
      'Britanci zato prvi put šalju više od 400 tenkova Mark IV odjednom. Napad počinje bez uobičajenog dugog bombardiranja, da iznenađenje bude potpuno. Tenkovi gaze žicu, a pješadija ide za njima.'],
    zadatak: 'Vodiš Britance. Zauzmi Flesquières i Marcoing do kraja 10. poteza.',
    nakon: ['Prvoga dana Britanci su probili rovove i na nekim mjestima napredovali oko 8 km. U Britaniji su zazvonila crkvena zvona. Kod Flesquièresa su njemački topovi uništili mnogo tenkova.',
      'Nijemci su 30. studenoga krenuli u protunapad i vratili velik dio terena. Sam Cambrai tada nije pao, ali se vidjelo da tenkovi mogu probiti rovove.',
      'Zanimljivost: tenkovi su nosili velike snopove granja koje su bacali u rovove da preko njih prijeđu.'],
    cilj: { zauzmi: [[2, 5], [8, 4]], rok: 10 }, vlasnik: { mi: [[5, 12]], oni: [[2, 5], [8, 4], [5, 0]] },
    imena: { '2,5': 'Flesquières', '8,4': 'Marcoing', '5,0': 'Cambrai' },
    karta: ['..s..g...ss', '.....c...s.', '.s...cc....', '......c..s.', '..b...ccg..', '.bgb....c..', 'rrrrrrrrrrr', '.s.......s.', 'xxxxxxxxxxx', '...........', '..s..c..s..', '.....c.....', '..s..g...s.'],
    jedinice: [
      ['mark4', 'mi', 1, 10], ['mark4', 'mi', 3, 10], ['mark4', 'mi', 5, 10], ['mark4', 'mi', 7, 10], ['mark4', 'mi', 9, 10],
      ['pjesadija', 'mi', 2, 11], ['pjesadija', 'mi', 4, 11], ['pjesadija', 'mi', 6, 11], ['pjesadija', 'mi', 8, 11], ['topnistvo', 'mi', 4, 12], ['topnistvo', 'mi', 6, 12],
      ['pjesadija', 'oni', 1, 6, true], ['pjesadija', 'oni', 4, 6, true], ['pjesadija', 'oni', 7, 6, true], ['pjesadija', 'oni', 9, 6, true],
      ['pjesadija', 'oni', 2, 5, true], ['pjesadija', 'oni', 8, 4, true], ['topnistvo', 'oni', 2, 4, true], ['topnistvo', 'oni', 7, 3, true], ['pjesadija', 'oni', 5, 2], ['pjesadija', 'oni', 6, 2], ['pjesadija', 'oni', 5, 4], ['topnistvo', 'oni', 5, 3, true]] },

  { id: 'villers', skupina: 'bitka', ime: 'Villers-Bretonneux', kada: '24. travnja 1918.', kratko: 'Prvi sukob tenka protiv tenka.',
    uvod: ['Njemačka u proljeće 1918. napada svim snagama, prije nego što stigne većina američke vojske. Pred gradom Amiensom, važnim željezničkim čvorištem, stoji gradić Villers-Bretonneux.',
      'Nijemci u napad vode i svoj prvi tenk, teški A7V. Kod sela Cachy tri takva naići će na tri britanska Mark IV. To će biti prvi put u povijesti da se tenkovi bore jedni protiv drugih.'],
    zadatak: 'Vodiš Britance i Australce. Kad završi 10. potez, Villers-Bretonneux mora biti tvoj. U 5. potezu stižu Australci, pa grad smiješ i vratiti.',
    nakon: ['Nijemci su toga dana zauzeli grad. Australske i britanske brigade krenule su u noćni protunapad i 25. travnja ga vratile. Put prema Amiensu ostao je zatvoren.',
      'Dva britanska tenka imala su samo strojnice i povukla su se oštećena. Treći je imao topove i pogodio je njemački A7V.',
      'Zanimljivost: Nijemci su u cijelom ratu izradili samo dvadesetak tenkova A7V, a Britanci više od tisuću tenkova Mark IV.'],
    cilj: { drzi: [[3, 3]], rok: 10 }, vlasnik: { mi: [[3, 3], [3, 8]] }, imena: { '3,3': 'Villers-Bretonneux', '3,8': 'Cachy' },
    karta: ['..s......s..', '.s........s.', '......s.....', 'cccgcccccccc', '..s..s......', '.ss.......s.', '..s..b......', '........s...', 'cccgcccccccc', '.s...s......', 's......ss...'],
    jedinice: [
      ['pjesadija', 'mi', 3, 3], ['pjesadija', 'mi', 5, 4], ['pjesadija', 'mi', 5, 6], ['pjesadija', 'mi', 3, 8], ['mark4', 'mi', 2, 7], ['mark4', 'mi', 3, 6], ['mark4', 'mi', 1, 8], ['topnistvo', 'mi', 1, 3], ['topnistvo', 'mi', 1, 7],
      ['a7v', 'oni', 9, 3], ['a7v', 'oni', 10, 5], ['a7v', 'oni', 9, 8], ['pjesadija', 'oni', 9, 2], ['pjesadija', 'oni', 9, 4], ['pjesadija', 'oni', 10, 3], ['pjesadija', 'oni', 9, 6], ['pjesadija', 'oni', 10, 8], ['topnistvo', 'oni', 11, 4]],
    dolasci: [{ potez: 5, jedinice: [['pjesadija', 'mi', 0, 2], ['pjesadija', 'mi', 0, 3], ['pjesadija', 'mi', 0, 4]] }] },

  { id: 'slobodna', skupina: 'slobodna', ime: 'Slobodna bitka', kratko: 'Velika karta s kupnjom, tvornicama i avionima.',
    uvod: ['Dvije podjednake vojske, rijeka između njih i tri ničija grada. Tko bolje zarađuje, duže izdrži.'],
    zadatak: 'Uništi neprijateljsku vojsku i zauzmi joj tvornicu.', nakon: [], kupnja: true, ...BITKA },
];
