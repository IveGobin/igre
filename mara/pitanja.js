/* Redak: pitanje|točan odgovor|netočan|netočan|netočan|sličica|zanimljivost
   Naslov "# područje težina": područja 0-7 idu redom kao u mara.js, težina 1 lagano, 2 srednje, 3 teško.
   Na laganoj težini nude se samo prva tri odgovora. Velika slova dodaje igra. */
const MARA_PITANJA=String.raw`
# 0 1
Koja je najveća životinja na kopnu?|Slon|Nosorog|Konj|Medvjed|🐘|Afrički slon može težiti više od šest tona.
Kako se zove mladunče krave?|Tele|Janje|Ždrijebe|Jare|🐄|Tele stane na noge već nekoliko sati nakon rođenja.
Koja životinja ima najduži vrat?|Žirafa|Deva|Konj|Koza|🦒|Mladunče žirafe već je pri rođenju više od odrasla čovjeka.
Što velika panda najviše jede?|Bambus|Ribu|Banane|Med|🐼|Panda jede bambus i više od deset sati na dan.
Koja životinja ima crno-bijele pruge?|Zebra|Lav|Klokan|Slon|🦓|Svaka zebra ima svoj raspored pruga, kao što mi imamo otiske prstiju.
Gdje klokanica nosi mladunče?|U tobolcu|Na leđima|U ustima|Na repu|🦘|Tek rođeni klokan malen je kao zrno graha.
Tko gradi brane na rijekama?|Dabar|Miš|Medvjed|Zec|🦫|Dabar obara drveće snažnim narančastim zubima.
Koja životinja zimu prespava u gnijezdu od lišća?|Jež|Mačka|Konj|Ovca|🦔|Jež na leđima ima nekoliko tisuća bodlji.
Kako se zove mladunče psa?|Štene|Mače|Janje|Pile|🐕|Štenci se rađaju zatvorenih očiju, a otvore ih nakon otprilike dva tjedna.
Od koje životinje dobivamo vunu?|Od ovce|Od svinje|Od konja|Od krave|🐑|Ovci vuna stalno raste, pa je treba šišati.
Koju životinju zovemo kraljem životinja?|Lava|Vuka|Slona|Tigra|🦁|Lavlja rika čuje se i osam kilometara daleko.
Čime slon uzima hranu?|Surlom|Repom|Nogom|Ušima|🐘|Surlom slon može podići deblo, ali i jednu jedinu travku.
Tko skače po granama i sprema lješnjake za zimu?|Vjeverica|Krtica|Jež|Ovca|🐿️|Iz plodova koje vjeverica zaboravi izraste novo drveće.
Koja bijela životinja živi na dalekom sjeveru?|Polarni medvjed|Koala|Deva|Tigar|🐻‍❄️|Polarni medvjed odličan je plivač.
Koja životinja s grbom živi u pustinji?|Deva|Svinja|Magarac|Krava|🐫|U grbi deva čuva mast, a ne vodu.
Što zec rado jede?|Travu i djetelinu|Ribu|Meso|Crve|🐰|Zecu zubi rastu cijeli život, a troši ih žvakanjem.
Što krava jede na livadi?|Travu|Ribu|Kukce|Jaja|🐄|Krava u jednom danu može popiti više od pedeset litara vode.
Što lav jede?|Meso|Travu|Voće|Sjemenke|🦁|Nakon obroka lavovi se dugo odmaraju, katkad i dvadeset sati na dan.
Što medvjed rado jede u šumi?|Med i bobice|Snijeg|Kamenčiće|Pijesak|🐻|Medvjed jede i korijenje, kukce i ribu.
Što majmuni rado jedu?|Voće|Kamenje|Snijeg|Pijesak|🐒|Mnogi majmuni jedu i lišće, orahe i kukce.
Kako se glasa mačka?|Mijauče|Laje|Muče|Rže|🐈|Odrasle mačke mijauču uglavnom ljudima, a rijetko drugim mačkama.
Kako se glasa konj?|Rže|Muče|Grokće|Bleji|🐴|Konji raspoloženje pokazuju i položajem ušiju.
Kako se glasa svinja?|Grokće|Mijauče|Rže|Laje|🐖|Svinje su vrlo pametne i mogu naučiti svoje ime.
Kako se zove mladunče mačke?|Mače|Štene|Tele|Prase|🐈|Sva se mačad rađa s plavim očima, a boja se poslije može promijeniti.
Kako se zove mladunče svinje?|Prase|Janje|Ždrijebe|Mače|🐖|Krmača odjednom može imati i više od deset prasića.
Kako se zove mladunče ovce?|Janje|Prase|Štene|Mače|🐑|Ovca svoje janje prepozna po mirisu i glasu.
Gdje na selu spavaju konji?|U staji|U košnici|U kokošinjcu|U akvariju|🐴|Konj može drijemati i stojeći.
Što mačka često radi kad je zadovoljna?|Prede|Laje|Kukuriče|Rže|🐈|Mačka katkad prede i kad se želi umiriti.
Gdje lisica odgaja svoje mlade?|U jazbini|U gnijezdu na grani|U košnici|U moru|🦊|Mladi lisičići imaju tamno krzno, a poslije postanu crvenkasti.
Tko se rado valja u blatu da se rashladi?|Svinja|Mačka|Zec|Vjeverica|🐖|Blato joj štiti kožu od sunca i dosadnih kukaca.
# 0 2
Koji sisavac može pravo letjeti?|Šišmiš|Vjeverica|Lemur|Vidra|🦇|Leteće vjeverice samo jedre s drveta na drvo, a šišmiš zaista maše krilima.
Koja je najbrža životinja na kopnu?|Gepard|Lav|Konj|Zec|🐆|Gepard nakratko može trčati oko 100 kilometara na sat.
Kojoj skupini pripada dupin?|Sisavcima|Ribama|Gmazovima|Vodozemcima|🐬|Dupin diše plućima i mladunče hrani mlijekom.
Kako se zove skupina vukova?|Čopor|Jato|Roj|Stado|🐺|Vukovi zavijanjem javljaju jedni drugima gdje su.
Koja životinja jede lišće eukaliptusa?|Koala|Panda|Ljenjivac|Klokan|🐨|Koala može spavati i dvadeset sati na dan.
Koji sisavac kopa tunele i jako slabo vidi?|Krtica|Vjeverica|Kuna|Zec|🐾|Krtica ima široke prednje šape kao lopatice.
Koja je najveća mačka na svijetu?|Tigar|Lav|Leopard|Ris|🐅|Tigar voli vodu i odlično pliva.
Koji sisavac ima rog na nosu?|Nosorog|Vodenkonj|Slon|Bizon|🦏|Rog je građen od iste tvari kao i naši nokti.
Koja divlja mačka iz hrvatskih šuma ima čuperke na ušima?|Ris|Gepard|Puma|Jaguar|🐾|Ris je najveća divlja mačka u Hrvatskoj.
Koliko dijelova ima želudac krave?|Četiri|Jedan|Dva|Deset|🐄|Krava hranu iz želuca vraća u usta i ponovno je žvače.
Kakvi se rađaju štenci dalmatinca?|Bijeli, bez pjega|S crnim pjegama|Potpuno crni|Prugasti|🐕|Pjege im se počnu pojavljivati nakon otprilike dva tjedna.
Koja mala životinja uspravno stoji i čuva stražu?|Merkat|Jazavac|Krtica|Dabar|🐾|Merkati se na straži izmjenjuju, a glasom javljaju opasnost.
Kako se zove mladunče konja?|Ždrijebe|Tele|Jare|Lane|🐴|Ždrijebe može trčati uz majku već prvog dana života.
Koji je najveći čovjekoliki majmun?|Gorila|Čimpanza|Orangutan|Bonobo|🦍|Iako izgleda strašno, gorila jede uglavnom biljke.
Koji lav ima grivu?|Odrasli mužjak|Ženka|Mladunče|Svaki lav|🦁|Lavice love češće nego mužjaci, i to zajedno.
Što jede veliki mravojed?|Mrave i termite|Lišće|Ribu|Voće|🐜|Nema zube, ali ima jezik dug oko pola metra.
Kako zovemo životinje koje jedu samo biljke?|Biljojedi|Mesojedi|Svejedi|Kukcojedi|🌿|Biljojedi su na primjer krava, zec i žirafa.
Kako zovemo životinje koje jedu i biljke i meso?|Svejedi|Biljojedi|Mesojedi|Kukcojedi|🐗|Divlja svinja jede žir, korijenje, gliste i još mnogo toga.
Čime se hrani smeđi medvjed?|Biljkama i mesom|Samo medom|Samo ribom|Samo lišćem|🐻|Smeđi medvjedi žive i u Hrvatskoj, u Gorskom kotaru i Lici.
Što naš jež najviše jede?|Kukce i gliste|Jabuke|Travu|Med|🦔|Jež ne nosi jabuke na bodljama, to je samo priča iz slikovnica.
Što jede dabar?|Koru i biljke|Ribu|Žabe|Rakove|🦫|Dabar za zimu spremi grane pod vodu.
Što vuk najčešće lovi u našim šumama?|Srne, jelene i divlje svinje|Ribe|Ptice u letu|Žabe|🐺|Vuk može dugo trčati za plijenom, a lovi zajedno s čoporom.
Što vidra najviše jede?|Ribu|Travu|Orahe|Lišće|🦦|Vidra pod vodom može zatvoriti uši i nosnice.
Kako se zove mladunče srne?|Lane|Janje|Tele|Jare|🦌|Ako nađeš lane u travi, ne diraj ga. Majka je u blizini.
Kako se zove mladunče koze?|Jare|Janje|Tele|Lane|🐐|Jarići skakuću već nekoliko dana nakon rođenja.
Kako se zove mužjak konja?|Pastuh|Ovan|Jarac|Vepar|🐴|Ženka se zove kobila.
Kojoj životinji svake godine otpadnu rogovi pa narastu novi?|Jelenu|Kravi|Kozi|Ovnu|🦌|Jelenji rogovi rastu brže od gotovo svega drugog u životinjskom svijetu.
Gdje živi ljenjivac?|Na drveću u prašumi|U pustinji|Na ledu|U moru|🌿|Kreće se vrlo sporo, a na krznu mu rastu sitne alge.
Što je mazga?|Mladunče magarca i kobile|Mladi konj|Mali magarac|Divlja koza|🐴|Mazga je snažna i sigurno hoda po strmim stazama.
Bez čega deva može izdržati dulje od tjedna?|Bez vode|Bez zraka|Bez krvi|Bez srca|🐫|Kad dođe do vode, može popiti oko stotinu litara odjednom.
Tko zimu provodi u brlogu?|Medvjed|Srna|Vuk|Konj|🐻|Medvjedići se rađaju u brlogu, usred zime.
# 0 3
Koja je najveća životinja na svijetu?|Plavetni kit|Afrički slon|Kitopsina|Orka|🐋|Teži je i od svih poznatih dinosaura.
Koji sisavac nese jaja?|Kljunaš|Klokan|Koala|Šišmiš|🥚|Mužjak kljunaša ima i otrovnu ostrugu na stražnjim nogama.
Koja nam je od ovih životinja najbliži srodnik?|Čimpanza|Gorila|Pavijan|Lemur|🐒|Jednako su nam bliski i bonobi.
Koliko vratnih kralježaka ima žirafa?|Sedam|Dvadeset|Dvanaest|Pedeset|🦒|Toliko ih ima i čovjek, samo što su žirafini mnogo duži.
Kako se zove mužjak ovce?|Ovan|Jarac|Bik|Vepar|🐏|Ovnovi se sudaraju rogovima kad odmjeravaju snage.
Koji sisavac ima najgušće krzno?|Morska vidra|Polarni medvjed|Ovca|Vuk|🦦|Morske vidre katkad se u snu drže za šape da ne otplutaju.
Čijim se krznom u srednjem vijeku u Slavoniji plaćao porez?|Kuninim|Vučjim|Medvjeđim|Zečjim|🐾|Zato se hrvatski novac prije eura zvao kuna.
Kako šišmiši pronalaze plijen u mraku?|Slušaju jeku svojega glasa|Svijetle očima|Prate otiske|Pipaju krilima|🦇|To se zove eholokacija. Služe se njome i dupini.
Koje je boje koža polarnoga medvjeda?|Crna|Bijela|Ružičasta|Plava|🐻‍❄️|Dlake su mu prozirne, a nama izgledaju bijelo.
Koja životinja ima otiske prstiju slične ljudskima?|Koala|Vuk|Slon|Zec|🐨|Otisci joj pomažu da se dobro uhvati za grane.
Koji je najveći glodavac na svijetu?|Kapibara|Dabar|Svizac|Vjeverica|🐾|Kapibara može ostati pod vodom nekoliko minuta.
Koji je sisavac prekriven ljuskama?|Ljuskavac|Jazavac|Mravojed|Krtica|🐾|Kad se uplaši, ljuskavac se smota u čvrstu kuglu.
Što je sredozemna medvjedica?|Tuljan|Medvjed|Riba|Kornjača|🦭|To je jedan od najrjeđih tuljana na svijetu.
Koja životinja najdulje nosi mladunče u trbuhu?|Slonica|Kobila|Krava|Mačka|🐘|Slonica nosi mladunče gotovo dvije godine.
Čime se hrane šišmiši vampiri?|Krvlju|Voćem|Ribom|Nektarom|🦇|Maleni su, a žive u Srednjoj i Južnoj Americi.
Što jedu veliki šišmiši zvani leteće lisice?|Voće i nektar|Krv|Ptice|Miševe|🦇|Raspon krila najvećih veći je od metra i pol.
Zašto malo koja životinja jede eukaliptus?|Lišće mu je otrovno|Lišće mu je slano|Lišće mu je vruće|Nema lišća|🐨|Koala ima posebno dugo slijepo crijevo koje joj pomaže probaviti lišće.
Koliko sati na dan slon provede jedući?|Oko šesnaest|Oko jedan|Oko dva|Oko tri|🐘|Za to vrijeme pojede više od sto kilograma biljaka.
Čime se hrani kljunaš?|Ličinkama i račićima|Eukaliptusom|Voćem|Travom|🥚|Kljunom osjeća slabu struju koju stvara plijen.
Kakav je žirafin jezik?|Dug i taman|Kratak i bijel|Rascijepljen|Prekriven dlakom|🦒|Dug je oko pola metra, pa njime obuhvati grančicu.
Koja životinja ima izmet u obliku kocke?|Vombat|Klokan|Koala|Zec|🐾|Vombat kockicama označava svoje područje.
Koji od ovih sisavaca najmanje spava?|Slon|Lav|Ljenjivac|Mačka|🐘|Slonovi u divljini spavaju samo oko dva sata na dan.
Koji glodavac naših šuma prespava više od pola godine?|Puh|Dabar|Štakor|Vjeverica|🐭|Puh se prije zimskog sna udeblja jedući bukvicu i žir.
Koji je najmanji medvjed na svijetu?|Malajski medvjed|Smeđi medvjed|Polarni medvjed|Crni medvjed|🐻|Dugim jezikom vadi med i kukce iz drveća.
Koji je najlakši sisavac od ovih?|Etruščanska rovka|Kućni miš|Hrčak|Krtica|🐭|Teška je samo oko dva grama, a živi i u Hrvatskoj.
Koji su zubi slonove kljove?|Sjekutići|Očnjaci|Kutnjaci|Mliječni zubi|🐘|Kljovama slon kopa, guli koru i brani se.
Zašto kunići pojedu svoje mekane brabonjke?|Da iskoriste sve hranjive tvari|Da sakriju trag|Zbog dosade|Da naoštre zube|🐰|Hrana tako kroz tijelo prođe dvaput.
Kako zovemo sisavce poput klokana i koale?|Tobolčari|Glodavci|Preživači|Zvijeri|🦘|Većina tobolčara živi u Australiji i okolici.
Što rade preživači?|Hranu žvaču dvaput|Jedu samo noću|Hranu gutaju s kamenjem|Jedu jednom na godinu|🐐|Preživači su krava, ovca, koza, jelen i žirafa.
Kojim su životinjama hijene bliže u srodstvu?|Mačkama|Psima|Medvjedima|Konjima|🐾|Iako izgledaju poput pasa, bliže su mačkama i mungosima.
# 1 1
Koja ptica huče noću?|Sova|Kokoš|Labud|Guska|🦉|Sova može okrenuti glavu toliko da gleda iza svojih leđa.
Koja ptica ne leti, ali odlično pliva?|Pingvin|Vrabac|Golub|Orao|🐧|Pingvin pod vodom maše krilima kao da leti.
Što ptice imaju na tijelu?|Perje|Dlaku|Bodlje|Oklop|🕊️|Perje pticu grije, štiti od kiše i pomaže joj letjeti.
Gdje ptice najčešće polažu jaja?|U gnijezdo|U oblak|U školjku|U mravinjak|🥚|Neke ptice gnijezdo spletu od grančica, a neke od blata.
Kako se zove mladunče kokoši?|Pile|Mače|Janje|Tele|🐥|Pile razbije ljusku malom izraslinom na kljunu, zvanom jajni zub.
Koja ptica kukuriče?|Pijetao|Patka|Sova|Golub|🐓|Kukurikanjem pijetao javlja i čije je to dvorište.
Koja ptica može naučiti ponavljati ljudske riječi?|Papiga|Labud|Noj|Roda|🦜|Papige glasove uče slušajući svoje jato, a kod kuće slušaju nas.
Koja ptica širi rep poput šarene lepeze?|Paun|Vrana|Guska|Pingvin|🦚|Šareni rep ima samo mužjak, a ženka je smeđa.
Koja ptica ima duge crvene noge i gnijezdo na dimnjaku?|Roda|Vrabac|Sova|Kokoš|🐦|Hrvatsko selo Čigoć poznato je po mnogo rodinih gnijezda.
Što patka ima između prstiju?|Kožicu za plivanje|Perje|Dlake|Zube|🦆|Zato joj noge u vodi rade kao vesla.
Koliko krila ima ptica?|Dva|Četiri|Šest|Osam|🕊️|Krila imaju i ptice koje ne lete, na primjer noj.
Koja je ptica ružičasta i često stoji na jednoj nozi?|Plamenac|Golub|Vrana|Patka|🦩|Mladi plamenci su sivi i tek poslije postanu ružičasti.
Koja velika bijela ptica ima dug savijen vrat i pliva jezerom?|Labud|Vrana|Sova|Papiga|🦢|Mladi labudovi su sivkasti, kao u priči o ružnom pačetu.
Čime ptica uzima hranu?|Kljunom|Zubima|Repom|Ušima|🐦|Današnje ptice nemaju zube.
Što kokoš zoblje po dvorištu?|Zrnje|Sladoled|Lopte|Cipele|🐓|Kokoš pojede i gliste, kukce i travu.
Što roda voli jesti?|Žabe i kukce|Sladoled|Sir|Banane|🐸|Rode hranu traže hodajući po vlažnim livadama.
Što jede pingvin?|Ribu|Travu|Voće|Sjemenke|🐧|Pingvinov jezik ima bodljice, pa mu skliska riba ne pobjegne.
Što sova najčešće jede?|Miševe|Travu|Med|Lišće|🦉|Jedna obitelj sova u godini dana ulovi mnogo stotina miševa.
Što zimi stavljamo u kućicu za ptice?|Sjemenke|Čokoladu|Sol|Bombone|🌻|Sjenice obožavaju suncokretove sjemenke.
Kako se glasa patka?|Kvače|Laje|Muče|Kukuriče|🦆|Kod divljih pataka najglasnije kvaču ženke.
Kako se glasa golub?|Guče|Kukuriče|Mijauče|Krekeće|🕊️|Golub pismonoša zna se vratiti kući iz velike daljine.
Kako se glasa vrana?|Grakće|Guče|Mijauče|Muče|🐦|Vrane su vrlo pametne i mogu zapamtiti ljudsko lice.
Kako se zove mladunče patke?|Pače|Pile|Janje|Mače|🦆|Pačići u redu slijede mamu do vode.
Koja ptica nese jaja koja najčešće jedemo?|Kokoš|Roda|Sova|Papiga|🥚|Dobra nesilica u godini snese oko tristo jaja.
Koja mala smeđa ptica skakuće po gradskim ulicama?|Vrabac|Labud|Roda|Noj|🐦|Vrapci se rado kupaju u prašini.
Gdje spavaju kokoši?|U kokošinjcu|U košnici|U akvariju|U jazbini|🐓|Kokoši vole spavati na prečki, visoko od tla.
Kada većina sova lovi?|Noću|U podne|Samo kad pada snijeg|Nikad|🦉|Sova plijen u mraku pronalazi i sluhom.
Koje je boje većina pingvina?|Crno-bijele|Zelene|Ružičaste|Ljubičaste|🐧|Zbog tih boja pingvina je teže primijetiti u moru.
Čime ptica maše dok leti?|Krilima|Ušima|Kljunom|Jezikom|🐦|Repom ptica u letu skreće i koči.
# 1 2
Koja je najveća ptica na svijetu?|Noj|Orao|Pingvin|Labud|🐦|Noj ne leti, ali može trčati oko 70 kilometara na sat.
Koja je najmanja ptica na svijetu?|Kolibrić|Vrabac|Lastavica|Zeba|🐦|Kolibrić može letjeti i unatrag.
Koja ptica kljunom buši koru drveta?|Djetlić|Golub|Čaplja|Kos|🐦|Djetlić ima vrlo dug jezik kojim iz rupe vadi kukce.
Što jede bjeloglavi sup?|Uginule životinje|Travu|Sjemenke|Voće|🦅|Bjeloglavi supovi gnijezde se na liticama otoka Cresa.
Koja ptica svoja jaja podmeće u tuđa gnijezda?|Kukavica|Roda|Lastavica|Sova|🥚|Mala kukavica često je veća od ptice koja je hrani.
Kamo naše lastavice odlaze na zimu?|U Afriku|Na Sjeverni pol|U Ameriku|Pod zemlju|🐦|U proljeće se često vrate u isto gnijezdo.
Gdje živi carski pingvin?|Na Antarktici|Na Arktiku|U Africi|U Europi|🐧|Pingvini se zbog hladnoće stisnu u veliku skupinu i izmjenjuju se u sredini.
Koje je osjetilo orlu najbolje razvijeno?|Vid|Njuh|Okus|Dodir|🦅|Orao iz velike visine može vidjeti zeca na livadi.
Koja ptica leti gotovo bez zvuka?|Sova|Golub|Patka|Fazan|🦉|Rubovi sovina perja mekani su poput resa.
Koja ptica s Novog Zelanda ne leti i ima ime kao voće?|Kivi|Ara|Emu|Noj|🥝|Kivi ima nosnice na samom vrhu kljuna.
Kako zovemo ptice koje zimi lete u toplije krajeve?|Selice|Stanarice|Grabljivice|Pjevice|🐦|Neke selice lete noću i snalaze se po zvijezdama.
Koja crna ptica sa žutim kljunom pjeva u našim vrtovima?|Kos|Vrana|Čavka|Gavran|🐦|Crn je mužjak, a ženka je smeđa.
Zašto se patkino perje ne smoči?|Patka ga maže masnoćom|Nosi ogrtač|Stalno se trese|Voda je se boji|🦆|Masnoću kljunom uzima iz žlijezde blizu repa.
Kojoj skupini pripadaju orao, sokol i jastreb?|Grabljivicama|Pjevicama|Kokošima|Patkama|🦅|Grabljivice love snažnim nogama i oštrim pandžama.
Čime se najviše hrani kolibrić?|Nektarom|Miševima|Ribom|Žirom|🌺|Mora jesti gotovo cijeli dan jer troši jako mnogo snage.
Što jedu lastavice?|Kukce|Zrnje|Ribu|Voće|🦟|Lastavice hvataju kukce u letu.
Što papiga ara može zdrobiti kljunom?|Tvrde orahe|Čelik|Dijamant|Cijelu stijenu|🦜|Ara hranu pridržava nogom kao rukom.
Što siva čaplja vreba stojeći mirno u vodi?|Ribe i žabe|Pčele|Lopoče|Golubove|🐟|Čaplja vrat ispruži munjevito, poput strijele.
Što najviše lovi orao štekavac?|Ribe i vodene ptice|Srne|Gliste|Komarce|🦅|Štekavci se gnijezde i u Kopačkom ritu.
Čime pelikan zagrabi ribu?|Velikom vrećom na kljunu|Nogama|Krilima|Repom|🐟|Prije gutanja pelikan iz vreće iscijedi vodu.
Od čega lastavica gradi gnijezdo?|Od blata|Od leda|Od meda|Od papira|🐦|Za jedno gnijezdo donese više od tisuću grudica blata.
Koliko dugo kokoš grije jaja dok se ne izlegu pilići?|Oko tri tjedna|Dva dana|Pola godine|Godinu dana|🐥|Pilići pijuču još u jajetu.
Kako zovemo mužjaka patke?|Patak|Gusan|Puran|Pijetao|🦆|Patak divlje patke ima sjajnu zelenu glavu.
Koja šarena šumska ptica zakopava žir i tako sadi hrastove?|Šojka|Lastavica|Roda|Labud|🌳|Šojka u jesen spremi i tisuće žireva.
Koja je mala ptica slavna po lijepoj pjesmi noću?|Slavuj|Svraka|Fazan|Vrana|🎵|Slavuj zna mnogo različitih melodija.
Zašto guske lete u obliku slova V?|Tako se manje umaraju|Da pišu po nebu|Da se ne smoče|Da plaše oblake|🦢|Na čelu jata guske se izmjenjuju.
Koju pticu u pričama optužuju da krade nakit?|Svraku|Rodu|Patku|Sovu|💍|Istraživanja kažu da svrake zapravo ne privlače sjajne stvari.
Zašto sova okreće cijelu glavu?|Ne može micati očima|Boli je vrat|Tako leti|Tako se glasa|🦉|Sovine oči nisu okrugle kao kugla, nego duge poput cijevi.
Gdje živi noj?|U Africi|Na Antarktici|U Hrvatskoj|U Kanadi|🌍|Noj ne zabija glavu u pijesak, to je samo priča.
# 1 3
Koja je najbrža životinja na svijetu?|Sivi sokol|Gepard|Kolibrić|Lastavica|🦅|Kad se obrušava na plijen, leti brže od 300 kilometara na sat.
Koja ptica ima najveći raspon krila?|Albatros|Noj|Orao|Labud|🐦|Raširena krila albatrosa mogu biti šira od tri metra.
Zašto su plamenci ružičasti?|Zbog hrane koju jedu|Zbog sunca|Zbog hladnoće|Zbog slane vode|🦩|Boju dobivaju od račića i algi.
Koja ptica svake godine leti od Arktika do Antarktike i natrag?|Arktička čigra|Bijela roda|Lastavica|Kos|🐦|Zato vidi više dnevnog svjetla od ijedne druge životinje.
Koja je izumrla ptica živjela na otoku Mauricijusu?|Dodo|Kivi|Emu|Noj|🦤|Dodo je bio velik srodnik golubova i nije mogao letjeti.
Tko kod carskih pingvina grije jaje?|Otac|Majka|Djed|Nitko|🐧|Jaje drži na stopalima oko dva mjeseca i za to vrijeme ništa ne jede.
Kakve su kosti većine ptica?|Šuplje i lagane|Pune i teške|Od hrskavice|Od perja|🐦|Lagane kosti olakšavaju let.
Koja ptica hoda po dnu potoka i traži hranu?|Vodenkos|Vrabac|Zeba|Slavuj|🐦|Živi i uz bistre hrvatske rijeke i potoke.
Koliko prstiju ima noj na svakoj nozi?|Dva|Tri|Četiri|Pet|🐦|Noj je jedina ptica sa samo dva prsta na nozi.
Koja afrička ptica zmije svladava udarcima nogu?|Tajnica|Roda|Ždral|Plamenac|🐍|Tajnica iza glave ima duga pera, nalik na pera za pisanje.
Kako se zove znanost o pticama?|Ornitologija|Entomologija|Geologija|Botanika|🐦|Ptice se prate i s pomoću malih prstenova na nozi.
Koja ptica može mjesecima letjeti bez slijetanja?|Čiopa|Golub|Labud|Fazan|🐦|Čiopa u zraku jede, pije, pa čak i spava.
Zašto kokoši gutaju kamenčiće?|Da u želucu samelju hranu|Da bolje plivaju|Zbog slatkog okusa|Da glasnije kokodaču|🐓|Kamenčići im služe umjesto zuba.
Čime se najviše hrani bradati sup?|Kostima|Voćem|Ribom|Nektarom|🦴|Velike kosti baca s visine na stijene da se razbiju.
Što su gvalice?|Neprobavljeni ostaci koje sova izbaci|Mlade sove|Sovina pera|Sovina gnijezda|🦉|U gvalici se mogu naći cijele mišje kosti.
Čime plamenac procjeđuje hranu iz vode?|Kljunom|Perjem|Nogama|Repom|🦩|Pritom mu je glava okrenuta naopako.
Čime golubovi hrane tek izlegle ptiće?|Kašicom iz guše|Ribom|Medom|Miševima|🕊️|Zove se golublje mlijeko, a stvaraju ga i mama i tata.
Koja ptica od ovih nese najveće jaje u odnosu na svoje tijelo?|Kivi|Noj|Kokoš|Labud|🥝|Jaje može težiti i petinu ženkine težine.
Koliko vratnih kralježaka ima sova?|Četrnaest|Sedam|Tri|Trideset|🦉|To je dvostruko više nego što ih imamo mi.
Koja ptica od grančica izrađuje kuke za vađenje kukaca?|Novokaledonska vrana|Kućni vrabac|Bijela roda|Fazan|🐦|Alat zna i sačuvati za poslije.
Koja papiga ne može letjeti?|Kakapo|Ara|Tigrica|Kakadu|🦜|Kakapo živi na Novom Zelandu i aktivan je noću.
Koja ptica ima otrovnu kožu i perje?|Pitohui|Kos|Kolibrić|Slavuj|☠️|Živi na Novoj Gvineji, a otrov dobiva od kukaca koje jede.
Koliko puta u sekundi krilima zamahne mali kolibrić?|Oko pedeset|Oko dva|Oko pet|Oko tisuću|🌺|Zato njegova krila zuje.
Koja je ptica zabilježena na visini većoj od 11 kilometara?|Rüppellov sup|Kućni vrabac|Kokoš|Kolibrić|🦅|Na toj visini lete putnički avioni.
Što pticama selicama pomaže naći put uz sunce i zvijezde?|Zemljino magnetsko polje|Miris snijega|Boja oblaka|Zvuk grmljavine|🧭|Kao da u tijelu imaju ugrađen kompas.
Koja je od ovih ptica među najtežima koje lete?|Velika droplja|Kos|Čiopa|Kukavica|🐦|Veliki mužjak može težiti više od petnaest kilograma.
Koja je ptica bila na kovanici od jedne kune?|Slavuj|Roda|Orao|Sova|🪙|Na dvije kune bila je tuna, a na pet kuna medvjed.
# 2 1
Koja životinja na leđima nosi oklop?|Kornjača|Zmija|Gušter|Miš|🐢|Oklop je srastao s njezinim kostima, pa iz njega ne može izaći.
Koji gmaz nema noge?|Zmija|Kornjača|Krokodil|Iguana|🐍|Zmija se kreće s pomoću mišića i ljusaka na trbuhu.
Čime je prekriveno tijelo zmije?|Ljuskama|Dlakom|Perjem|Vunom|🐍|Zmija na dodir nije sluzava, nego suha i glatka.
Koji je gmaz poznat po tome što mijenja boju?|Kameleon|Krokodil|Kornjača|Kobra|🦎|Kameleon bojom pokazuje i kako se osjeća.
Koji veliki gmaz ima snažne čeljusti i vreba u rijeci?|Krokodil|Gušter|Kornjača|Kameleon|🐊|Krokodilu novi zubi rastu cijeli život.
Kojoj skupini pripada krokodil?|Gmazovima|Ribama|Sisavcima|Pticama|🐊|Najbliži živi srodnici krokodila zapravo su ptice.
Čime zmija skuplja mirise iz zraka?|Jezikom|Repom|Ušima|Trbuhom|🐍|Zato zmija stalno palaca jezikom.
Zašto se gušter sunča?|Da se ugrije|Da pocrni|Da se osuši|Da naraste|🦎|Gmazovi toplinu za kretanje dobivaju od sunca i toplih stijena.
Iz čega se izlegne većina gmazova?|Iz jaja|Iz cvijeta|Iz školjke|Iz mravinjaka|🥚|Jaja mnogih gmazova imaju mekanu, kožastu ljusku.
Što gušterici može otpasti kad bježi od neprijatelja?|Rep|Glava|Oko|Jezik|🦎|Rep poslije ponovno naraste.
Što kornjača nema?|Zube|Oči|Noge|Rep|🐢|Umjesto zuba kornjača ima tvrd kljun.
Kako se glasa zmija?|Sikće|Laje|Kukuriče|Mijauče|🐍|Sikanjem poručuje da je ostavimo na miru.
Kako se kopnena kornjača brani?|Uvuče se u oklop|Odleti|Zalaje|Popne se na drvo|🐢|Morske kornjače ne mogu uvući glavu u oklop.
Što ima krokodil?|Dug snažan rep|Krila|Rogove|Surlu|🐊|Repom se odguruje kad pliva.
Što jede kopnena kornjača?|Travu i lišće|Miševe|Ribu|Ptice|🐢|Kornjača rado pojede i maslačak.
Što jede krokodil?|Ribu i meso|Travu|Med|Sjemenke|🐊|Krokodil ne može žvakati, pa hranu guta u velikim komadima.
Što jedu mali gušteri?|Kukce|Sir|Kruh|Kamenčiće|🦎|Zato su gušteri korisni u vrtu.
Što jedu zmije?|Druge životinje|Travu|Voće|Sjemenke|🐍|Nijedna poznata zmija ne živi od biljaka.
Gdje naše zmije provode zimu?|Pod zemljom|Na krovu|Na snijegu|Na vrhu drveta|🐍|Zimi zmije miruju i ništa ne jedu.
Kakve su noge morske kornjače?|Nalik na peraje|Duge kao štule|S kopitima|S kotačima|🐢|Njima u vodi pliva kao da leti.
Koliko nogu ima većina guštera?|Četiri|Šest|Osam|Deset|🦎|Na svakoj nozi obično ima pet prstića.
Koje je boje gušter zelembać?|Zelene|Crvene|Ružičaste|Bijele|🦎|Mužjaku u proljeće grlo postane plavo.
Kako se kopnena kornjača kreće?|Polako|Skače kao klokan|Leti|Brže od konja|🐢|Zato u basni kornjača pobjeđuje zeca strpljenjem.
Što izađe iz kornjačina jajeta?|Mala kornjača|Punoglavac|Pile|Gusjenica|🥚|Mala kornjača odmah ima svoj oklop.
Što ćeš učiniti kad u prirodi vidiš zmiju?|Mirno se odmaknuti|Uhvatiti je|Dirati je štapom|Gurnuti je nogom|🐍|Zmija se boji nas i najradije pobjegne.
Koja od ovih životinja nije gmaz?|Žaba|Zmija|Kornjača|Gušter|🐸|Žaba je vodozemac.
Gdje žive krokodili?|U toplim krajevima|Na Sjevernom polu|Na snježnim planinama|Na Mjesecu|🐊|Krokodili postoje još od doba dinosaura.
Koji mali gušter na moru noću trči po zidovima?|Macaklin|Komodski varan|Iguana|Kameleon|🦎|Često čeka kukce pokraj upaljene svjetiljke.
Što zmije piju?|Vodu|Mlijeko|Sok|Kakao|💧|Priča da zmije piju kravlje mlijeko nije istinita.
Kako se zmija najčešće kreće?|Vijuga po tlu|Skače na repu|Kotrlja se|Hoda|🐍|Ljuskama na trbuhu odupire se o tlo.
Što mnoge zmije dobro rade u vodi?|Plivaju|Grade brane|Pletu mreže|Pjevaju|🌊|Zmija u vodi vijuga jednako kao na kopnu.
Što zmija ne može?|Skakati kao žaba|Puzati|Plivati|Jesti|🐸|Zmija nema noge kojima bi se odrazila.
Gdje se zmije najčešće skrivaju?|Među kamenjem i grmljem|Na oblaku|U hladnjaku|Na snijegu|🪨|Zato u prirodi ne guramo ruke u rupe i pod kamenje.
Kada zmija može ugristi čovjeka?|Kad se brani|Kad joj je dosadno|Kad želi razgovarati|Kad pada kiša|🐍|Zmija najčešće pobjegne čim osjeti naše korake.
Kojoj skupini pripada zmija?|Gmazovima|Vodozemcima|Sisavcima|Ribama|🐍|Gmazovi su i gušteri, kornjače i krokodili.
Gdje živi većina pitona?|U toplim krajevima|Na Sjevernom polu|Na ledenjaku|Na Mjesecu|🌴|U prirodi žive u Africi, Aziji i Australiji.
Kamo se mnoge zmije vješto penju?|Na drveće|Na oblake|Na dugu|Na zvijezde|🌳|Kod nas se po drveću odlično penje neotrovna bjelica.
# 2 2
Koja hrvatska zmija otrovnica ima mali rog na njušci?|Poskok|Bjelouška|Kravosas|Crvenkrpica|🐍|Poskok bježi od ljudi, a ugrize samo kad se osjeti ugroženo.
Koji je najveći gušter na svijetu?|Komodski varan|Zelembać|Iguana|Macaklin|🦎|Može narasti do tri metra, a živi na otocima Indonezije.
Kako macaklin hoda po stropu?|Pomažu mu sitne dlačice na prstima|Prsti su mu ljepljivi od meda|Ima magnete|Drži se repom|🦎|Dlačice na njegovim prstima tanje su od ljudske vlasi.
Što zmija radi dok raste?|Skida staru kožu|Mijenja oči|Gubi rep|Dobiva noge|🐍|Odbačena koža zove se svlak.
Kako zmija jede plijen?|Proguta ga cijelog|Sažvače ga|Nareže ga|Pije ga kroz slamku|🐍|Čeljusti joj se mogu jako rastegnuti.
Koja neotrovna zmija živi uz vodu i ima svijetle mrlje iza glave?|Bjelouška|Poskok|Riđovka|Kobra|🐍|Kad se jako uplaši, bjelouška se pravi mrtva.
Koja zmija raširi kožu na vratu poput kapuljače?|Kobra|Boa|Piton|Bjelouška|🐍|Tako izgleda veća i opasnija.
Koja zmija zvecka vrhom repa?|Čegrtuša|Kobra|Piton|Boa|🐍|Zveckanjem upozorava velike životinje da je ne zgaze.
Čime kameleon hvata kukce?|Dugim ljepljivim jezikom|Repom|Mrežom|Prednjim nogama|🦎|Jezik mu može biti duži od tijela.
Gdje morska kornjača polaže jaja?|U pijesak na plaži|U koralje|Na dno mora|U svoj oklop|🐢|Kad se izlegu, male kornjače žure ravno prema moru.
Koja morska kornjača često živi u Jadranu?|Glavata želva|Barska kornjača|Čančara|Slonovska kornjača|🐢|Na Lošinju liječe ozlijeđene morske kornjače.
Kako piton svladava plijen?|Stisne ga tijelom|Otruje ga|Ubode ga repom|Zapjeva mu|🐍|Pitoni nemaju otrov.
Kako krokodilica prenosi svoje mlade?|U ustima|U tobolcu|Na repu|Pod oklopom|🐊|Iako ima strašne zube, mlade nosi vrlo nježno.
Što je sljepić?|Gušter bez nogu|Zmija|Glista|Riba|🦎|Za razliku od zmije, sljepić može treptati.
Što poskok najčešće jede?|Miševe|Travu|Ribe|Voće|🐭|Bez zmija bi u prirodi bilo previše miševa.
Čime se hrani zelena iguana?|Lišćem|Miševima|Ribom|Zmijama|🌿|Iguana može narasti do dva metra, a najveći dio čini rep.
Što bjelouška najradije lovi?|Žabe|Ptice u letu|Zečeve|Pčele|🐸|Bjelouška izvrsno pliva i roni.
Što glavata želva drobi jakim čeljustima?|Rakove i školjke|Drvo|Led|Kokosove orahe|🦀|Upravo zbog jakih čeljusti ima tako veliku glavu.
Što zmija nema?|Vanjske uši|Jezik|Zube|Oči|🐍|Titranje tla osjeti čeljustima.
Zašto krokodil može vrebati gotovo sasvim pod vodom?|Oči i nosnice su mu na vrhu glave|Diše kroz rep|Ima škrge|Diše kroz ljuske|🐊|Iz vode mu vire samo oči i nosnice.
Što je kornjačin oklop?|Dio njezina kostura|Kućica koju pronađe|Stara koža|Velika školjka|🐢|Kornjača kroz oklop osjeća dodir.
Koja kornjača kod nas živi na kopnu?|Čančara|Glavata želva|Usminjača|Zelena želva|🐢|Čančara je zaštićena i ne smijemo je nositi kući.
Koja velika zmija iz Hrvatske nije otrovna?|Četveroprugi kravosas|Poskok|Riđovka|Planinski žutokrug|🐍|Unatoč imenu, kravosas ne siše kravlje mlijeko.
Kako gušter leteći zmaj putuje s drveta na drvo?|Jedri na raširenoj koži|Maše perjem|Njiše se na repu|Vozi se na ptici|🐉|Živi u šumama jugoistočne Azije, a jede mrave.
Zašto je plastična vrećica opasna morskoj kornjači?|Nalik je na meduzu, pa je pojede|Previše šuška|Zagrije more|Privlači pse|🐢|Zato smeće s plaže uvijek nosimo u koš.
Koliko često jede velika zmija?|Jednom u nekoliko tjedana|Svaki sat|Triput na dan|Nikad|🐍|Velik obrok probavlja danima.
Kako mnogi macaklini čiste oči?|Jezikom|Repom|Stražnjom nogom|Pijeskom|🦎|Većina ih nema pomične kapke, pa ne mogu treptati.
Čime zmija otrovnica ubrizga otrov?|Zubima|Jezikom|Repom|Ljuskama|🐍|Zubi su joj šuplji ili imaju žlijeb, slično igli.
Na kojem kontinentu nema zmija?|Na Antarktici|U Europi|U Africi|U Aziji|🌍|Ondje je zmijama prehladno.
Kako na svijet dolaze mladi poskoci?|Majka ih rodi žive|Iz tvrdih jaja|Iz ličinki|Iz pupoljaka|🐍|Većina zmija polaže jaja, ali poskok i riđovka rađaju žive mlade.
Koja od ovih zmija nije otrovnica?|Smukulja|Poskok|Riđovka|Kobra|🐍|Smukulju ljudi često zamijene s otrovnicom.
Koliko je vrsta zmija opasno za ljude?|Samo manji dio|Baš sve|Gotovo sve|Nijedna|🐍|Većina zmija uopće nije otrovnica.
Koji dio plijena zmija obično proguta prvi?|Glavu|Rep|Noge|Leđa|🐭|Tako se noge i dlaka plijena lakše priljube uz tijelo.
Kako zmije pomažu ljudima?|Love miševe i štakore|Čuvaju ovce|Oprašuju voćke|Prave med|🌾|Tako čuvaju i žito na poljima.
Gdje žive prave morske zmije?|U toplim morima|U Jadranu|U ledenom moru|U hrvatskim rijekama|🌊|Rep im je spljošten poput vesla, a po zrak moraju izroniti.
Tko se brine o većini tek izleglih zmija?|Nitko, odmah su samostalne|Majka|Otac|Cijelo jato|🥚|Mala zmija od prvog dana sama traži hranu.
Što je o zmijama samo izmišljena priča?|Da hipnotiziraju pogledom|Da mijenjaju kožu|Da mogu plivati|Da nemaju noge|👀|Pogled im je ukočen jer ne mogu treptati.
Što treba učiniti ako nekoga ugrize zmija?|Mirovati i nazvati 112|Isisati otrov|Čvrsto podvezati ruku|Brzo trčati|🚑|Isisavanje i podvezivanje mogu pogoršati ozljedu.
Što mnogi gušteri mogu, a većina zmija ne može?|Odbaciti rep|Skinuti staru kožu|Sunčati se|Jesti kukce|🦎|Odbačeni se rep još miče i zbuni neprijatelja.
# 2 3
Koja je najveća kornjača na svijetu?|Sedmopruga usminjača|Glavata želva|Čančara|Barska kornjača|🐢|Može težiti više od 500 kilograma, a voli jesti meduze.
Koja je najduža zmija na svijetu?|Mrežasti piton|Kraljevska kobra|Poskok|Čegrtuša|🐍|Može biti duži od šest metara. Anakonda je kraća, ali teža.
O čemu ovisi hoće li se iz jaja morske kornjače izleći mužjak ili ženka?|O toplini pijeska|O boji jaja|O mjesečini|O dubini mora|🐢|Iz toplijeg pijeska izlazi više ženki.
Koji gmaz s Novog Zelanda nije gušter, iako tako izgleda?|Tuatara|Iguana|Varan|Gekon|🦎|Njegovi srodnici živjeli su još u doba dinosaura.
Koji je najveći gmaz na svijetu?|Morski krokodil|Komodski varan|Anakonda|Usminjača|🐊|Najveći mužjaci dugi su i oko šest metara.
Koji gušter može trčati po površini vode?|Bazilisk|Kameleon|Zelembać|Varan|🦎|Trči na stražnjim nogama tako brzo da ne stigne potonuti.
Po čemu ćeš razlikovati aligatora od krokodila?|Po široj i zaobljenoj njušci|Po broju nogu|Po dlaci|Po boji jezika|🐊|Krokodilu i kad zatvori usta vire donji zubi.
Koji gušter roni u moru i jede alge?|Morska iguana|Kameleon|Gekon|Zelembać|🦎|Živi na otočju Galápagos, a višak soli izbacuje kihanjem.
Koja zmija gradi gnijezdo za svoja jaja?|Kraljevska kobra|Bjelouška|Anakonda|Poskok|🐍|Gnijezdo skupi od lišća i čuva ga.
Koliko dugo mogu živjeti divovske kornjače?|Više od sto godina|Do pet godina|Oko dvadeset godina|Tisuću godina|🐢|Kornjača Jonathan izlegla se oko 1832. godine.
Kako čegrtuša pronalazi miša u potpunom mraku?|Osjeti njegovu toplinu|Svijetli očima|Pipa brkovima|Zove ga|🐍|Između oka i nosnice ima jamice koje osjećaju toplinu.
Koja druga otrovnica, uz poskoka, živi u Hrvatskoj?|Riđovka|Kobra|Mamba|Čegrtuša|🐍|Na leđima najčešće ima tamnu cik-cak prugu.
Što mogu kameleonove oči?|Gledati svaka na svoju stranu|Svijetliti|Vidjeti kroz zid|Čuti|🦎|Tako odjednom traži hranu i pazi na opasnost.
Što najčešće jede kraljevska kobra?|Druge zmije|Voće|Ribe|Kukce|🐍|To je najdulja zmija otrovnica na svijetu.
Čime se hrani gavijal, srodnik krokodila s vrlo uskom njuškom?|Ribom|Travom|Antilopama|Voćem|🐊|Usku njušku u vodi može brzo zamahnuti u stranu.
Što najviše jede odrasla zelena želva?|Morsku travu i alge|Meduze|Ribe|Rakove|🐢|Dok je mala, jede i sitne životinje.
Koliko dugo veliki piton može izdržati bez hrane?|Više mjeseci|Najviše jedan dan|Najviše tjedan dana|Dvadeset godina|🐍|Dok miruje, troši vrlo malo snage.
Koja je najteža zmija na svijetu?|Zelena anakonda|Mrežasti piton|Kraljevska kobra|Crna mamba|🐍|Živi u močvarama i rijekama Južne Amerike.
Koja je zmija dobila ime po crnoj unutrašnjosti usta?|Crna mamba|Crnokrpica|Kobra|Anakonda|🐍|Živi u Africi i jedna je od najbržih zmija.
Kako australski bodljikavi gušter moloh skuplja vodu?|Kožom|Repom|Kopa bunare|Pije more|💧|Voda žljebićima između ljuski otječe sve do usta.
Čime se rogati gušter katkad brani od kojota?|Štrca krv iz očiju|Štrca crnilo|Glasno pjeva|Baca bodlje|🦎|Kojotima je okus te krvi jako neugodan.
Što komodski varan ima u ustima osim oštrih zuba?|Žlijezde s otrovom|Mrežu|Crnilo|Kljun|🦎|Otrov sprječava zgrušavanje krvi plijena.
Koliko glavnih dijelova ima krokodilovo srce?|Četiri|Dva|Jedan|Šest|🐊|Većina drugih gmazova ima srce od tri dijela.
Čemu zmiji služi Jacobsonov organ?|Prepoznavanju mirisa|Stvaranju otrova|Grijanju tijela|Plivanju|🐍|Nalazi se na nepcu, a mirise mu donosi jezik.
Kako ženka pitona grije svoja jaja?|Drhti mišićima|Donosi vruće kamenje|Puše u njih|Pokrije ih snijegom|🥚|Omota se oko jaja i čuva ih oko dva mjeseca.
Što vodi morske kornjače natrag prema plaži na kojoj su se izlegle?|Zemljino magnetsko polje|Svjetla brodova|Glasanje galebova|Zvuk zvona|🧭|Vrate se nakon dvadesetak i više godina.
Po kojim je životinjama otočje Galápagos dobilo ime?|Po kornjačama|Po iguanama|Po pingvinima|Po tuljanima|🏝️|Ondje žive divovske kornjače teške više od dvjesto kilograma.
Kakve su zjenice bjelouške?|Okrugle|Uspravne poput proreza|Četvrtaste|Zvjezdaste|👀|Poskok i riđovka imaju uspravne zjenice.
Što zmijama štiti oči umjesto pomičnih kapaka?|Prozirna ljuska|Guste trepavice|Sloj sluzi|Koštana ploča|👀|Zmija je odbaci zajedno sa starom kožom.
Koliko kralježaka može imati zmija?|Više od dvjesto|Nijedan|Sedam|Dvadesetak|🦴|Zato je zmijsko tijelo tako savitljivo. Mi ih imamo tridesetak.
Kako takozvane leteće zmije putuju s drveta na drvo?|Spljošte tijelo i jedre|Mašu krilima|Napušu se zrakom|Nose ih ptice|🌴|U zraku vijugaju kao da plivaju, a žive u Aziji.
Kako se zove zimsko mirovanje gmazova?|Brumacija|Metamorfoza|Linjanje|Mrijest|❄️|Za toplijih zimskih dana gmaz se može probuditi i popiti vode.
Čime mala zmija razreže ljusku jajeta?|Jajnim zubom|Repom|Jezikom|Otrovom|🥚|Taj zubić otpadne ubrzo nakon izlijeganja.
Što se događa u zmijskim jajima kad im je ugodno toplo?|Mladi se brže razvijaju|Ljuska pocrveni|Mladima narastu noge|Ništa|🌡️|Prevelika vrućina ipak im može naškoditi.
Kojem redu gmazova pripadaju zmije i gušteri?|Ljuskašima|Kornjačama|Krokodilima|Premosnicima|🦎|Ljuskaši su najbrojniji red gmazova.
Zašto se zmiji prije presvlačenja zamute oči?|Ispod stare ljuske nastaje nova|Oslijepi od sunca|Uđe joj voda u oči|Počinje zimski san|🐍|Tada slabije vidi, pa se radije skriva.
# 3 1
Što se izlegne iz žabljeg jajašca?|Punoglavac|Ribica|Pile|Gusjenica|🐸|Punoglavcu prvo narastu stražnje noge, a zatim prednje.
Kako se glasa žaba?|Krekeće|Laje|Muče|Mijauče|🐸|Najglasnije krekeću mužjaci kad zovu ženke.
Kako se žaba najčešće kreće po kopnu?|Skače|Leti|Kotrlja se|Puže na leđima|🐸|Neke žabe mogu skočiti mnogo dalje od duljine svojega tijela.
Kakva je koža većine žaba?|Vlažna i glatka|Prekrivena perjem|Prekrivena vunom|Puna bodlji|🐸|Žaba kroz kožu upija vodu, pa ne mora piti ustima.
Čime žaba hvata muhe?|Jezikom|Repom|Ušima|Stopalima|🐸|Žabin jezik pričvršćen je naprijed u ustima i izleti kao praćka.
Koje su noge žabi duže?|Stražnje|Prednje|Lijeve|Desne|🐸|Duge stražnje noge služe joj za skakanje i plivanje.
Gdje većina žaba polaže jaja?|U vodu|U snijeg|U krzno medvjeda|U dimnjak|🐸|Jaja su povezana u velike želatinaste nakupine.
Koja se crna životinja sa žutim pjegama vidi u šumi nakon kiše?|Daždevnjak|Pingvin|Miš|Krokodil|🌧️|Ime je dobio po staroj riječi dažd, što znači kiša.
Što odrasla žaba najviše jede?|Kukce i gliste|Travu|Sir|Jabuke|🐸|Žaba lovi samo plijen koji se miče.
Što punoglavac ima, a odrasla žaba nema?|Rep|Oči|Usta|Kožu|🐸|Rep se smanjuje dok punoglavac postaje žaba.
Kojoj skupini pripada žaba?|Vodozemcima|Ribama|Sisavcima|Pticama|🐸|Vodozemci dio života provode u vodi, a dio na kopnu.
Koje je boje najčešće naša gatalinka?|Zelene|Plave|Ružičaste|Ljubičaste|🐸|Gatalinka može malo promijeniti boju, pa bude i smeđa ili siva.
Tko se od ovih životinja penje po lišću i na prstima ima ljepljive jastučiće?|Gatalinka|Kornjača|Zec|Jež|🐸|Gatalinka je manja od tvojega dlana.
Kakva mjesta vole vodozemci?|Vlažna|Suha i vruća|Ledena|Prašnjava|🌧️|Na suncu bi im se koža brzo osušila.
Što jedu mali punoglavci?|Alge|Sir|Miševe|Orahe|🌿|Alge stružu s kamenja i vodenih biljaka.
Što jede daždevnjak?|Gliste i puževe|Travu|Jabuke|Sir|🪱|U lov kreće noću ili kad pada kiša.
Gdje žaba rado živi?|U bari|U pustinji|U dimnjaku|U košnici|🐸|U bari ima vode, skrovišta i mnogo kukaca.
Koliko nogu ima odrasla žaba?|Četiri|Dvije|Šest|Osam|🐸|Na prednjim nogama ima po četiri prsta, a na stražnjim po pet.
Kakve su žabine oči?|Velike i izbočene|Skrivene na trbuhu|Četvrtaste|Prekrivene perjem|🐸|Žaba dobro vidi i u sumrak.
Što zelena žaba ima između prstiju stražnjih nogu?|Plivaću kožicu|Perje|Dlake|Ljuske|🐸|Kožica joj pomaže kao ronilačke peraje.
Gdje žive punoglavci?|U vodi|Na drvetu|U pijesku|U ptičjem gnijezdu|💧|Često ih se u bari vidi mnogo zajedno.
Kada kod nas najviše slušamo žabe?|U proljeće|Usred zime|Kad pada snijeg|Nikad|🌼|Najglasnije su u toplim večerima uz vodu.
Što postane punoglavac kad odraste?|Žaba|Riba|Zmija|Patka|🐸|Za to mu treba nekoliko tjedana ili mjeseci.
Kako izgleda punoglavac?|Mala glava s repom|Loptica s krilima|Štapić s perjem|Kockica s ušima|💧|Zato se i zove punoglavac: vide se samo glava i rep.
Tko rado pojede žabu?|Roda|Zec|Ovca|Pčela|🐸|Zato se žaba brzo baci u vodu kad čuje korake.
Gdje se krastača skriva danju?|Pod kamenjem i lišćem|Na oblaku|Na vrhu tornja|U moru|🍂|Navečer izađe u lov na puževe i kukce.
Zašto žabe u proljeće prelaze cestu?|Idu do vode položiti jaja|Idu u školu|Traže snijeg|Vježbaju trčanje|🚸|Na nekim im mjestima ljudi grade tunele ispod ceste.
Zašto žabu ne držimo dugo u rukama?|Može joj se osušiti koža|Naraste joj rep|Postane riba|Odleti|🐸|Ako diraš žabu, prije toga smoči ruke, a poslije ih operi.
# 3 2
Gdje živi čovječja ribica?|U podzemnim špiljama|U moru|Na drveću|U pustinji|🌧️|Živi u vodama krškog podzemlja, i u Hrvatskoj.
Zašto čovječjoj ribici ne trebaju oči?|Živi u potpunom mraku|Stalno spava|Živi na suncu|Ima naočale|🌧️|Kad se izlegne, ima male oči, a poslije ih prekrije koža.
Čime žabe dišu osim plućima?|Kožom|Ušima|Jezikom|Prstima|🐸|Zato im koža mora biti vlažna.
Kako se zove preobrazba punoglavca u žabu?|Metamorfoza|Fotosinteza|Selidba|Zimski san|🐸|Metamorfozu prolaze i leptiri.
Što poručuju jarke boje malih tropskih žaba?|Otrovna sam|Gladna sam|Želim spavati|Dođi bliže|🐸|Te žabe otrov dobivaju od kukaca koje jedu.
Kakva je koža krastače?|Suha i kvrgava|Prekrivena perjem|Dlakava|Glatka kao staklo|🐸|Od krastače se ne mogu dobiti bradavice, to je samo priča.
Kojoj skupini pripada daždevnjak?|Vodozemcima|Gmazovima|Ribama|Kukcima|🌧️|Izgleda kao gušter, ali nema ljuske.
Što se dogodi vodenjaku ako izgubi nogu?|Naraste mu nova|Pretvori se u ribu|Dobije krilo|Izgubi i druge|🌧️|Vodenjaku može ponovno narasti čak i dio oka.
Što naše žabe rade zimi?|Miruju skrivene|Lete u Afriku|Skaču po snijegu|Pletu gnijezda|🐸|Skriju se u mulj, pod zemlju ili pod lišće.
Kako mužjak žabe pojačava svoj glas?|Napuše mjehur na grlu|Lupa nogama|Maše repom|Viče u školjku|🐸|Mjehur radi kao zvučnik.
Kako izgledaju žablja jaja?|Kao kuglice u želeu|Kao kokošja jaja|Kao kamenčići|Kao štapići|🐸|Crna točka u sredini budući je punoglavac.
Čime diše mladi punoglavac?|Škrgama|Krilima|Nosom|Repom|🐸|Pluća mu se razviju poslije.
Zašto su žabi oči na vrhu glave?|Da vidi dok je tijelo u vodi|Da bolje čuje|Da skače više|Da joj ne smeta kosa|🐸|Žaba vidi gotovo sve oko sebe, a da se ne okrene.
Koja od ovih životinja nije vodozemac?|Gušterica|Žaba|Daždevnjak|Vodenjak|🦎|Gušterica je gmaz i ima suhe ljuske.
Što jede čovječja ribica?|Sitne račiće i ličinke|Lišće|Šišmiše|Ptičja jaja|🦐|Hranu u mraku pronalazi njuhom i osjećajem za struju.
Kako žaba jede kukca?|Proguta ga cijelog|Dugo ga žvače|Nareže ga nogama|Siše ga rilom|🪰|Žabin jezik mekan je i vrlo ljepljiv.
Zašto su krastače korisne u vrtu?|Jedu puževe i kukce|Zalijevaju cvijeće|Kopaju krumpir|Tjeraju kišu|🐌|Jedna krastača u jednoj noći može pojesti mnogo kukaca.
Što odrasli vodenjak lovi u bari?|Ličinke i sitne račiće|Lopoče|Patke|Vrbine grane|🦐|Vodenjaci rado jedu i ličinke komaraca.
Po čemu se vodenjak razlikuje od guštera?|Nema ljuske|Ima dlaku|Ima šest nogu|Ima krila|🌧️|Vodenjak je vodozemac i koža mu je mekana.
Što mužjak velikog vodenjaka u proljeće ima na leđima?|Nazubljenu krijestu|Krila|Oklop|Rogove|🐉|Tada izgleda poput malenog zmaja.
Koja naša žaba živi u grmlju i krošnjama?|Gatalinka|Smeđa krastača|Mukač|Velika zelena žaba|🌳|Prijanjaljkama na prstima drži se i za staklo.
Što mukač pokaže kad se uplaši?|Šareni trbuh|Zube|Rep|Ušne resice|🐸|Žarka boja upozorava da je mukač neukusan i otrovan.
Čemu žabi služi prozirni treći kapak?|Štiti oko pod vodom|Pojačava glas|Hvata muhe|Pomaže joj skočiti|🐸|Radi kao ronilačke naočale.
Koliko jaja može snijeti ženka smeđe krastače?|Nekoliko tisuća|Samo jedno|Dva|Deset|🥚|Jaja su poredana u dugim nitima, kao ogrlica.
Gdje žive šarene otrovne žabe strijelke?|U prašumama Amerike|Na Antarktici|U Slavoniji|U Sahari|🌴|Neke punoglavce na leđima nose u vodu skupljenu u lišću.
Kako se krastača brani od zmije?|Napuše se i podigne na noge|Baca kamenje|Ugrize je za rep|Odleti|🐸|Tako izgleda prevelika da bi je zmija progutala.
Što jako ugrožava naše žabe?|Isušivanje bara|Previše kiše|Mjesečina|Ptičji pjev|💧|I mala bara u vrtu može pomoći žabama.
# 3 3
Koliko dugo može živjeti čovječja ribica?|Oko sto godina|Oko pet godina|Oko dvadeset godina|Tisuću godina|🌧️|Osim toga, bez hrane može izdržati godinama.
Koji je najveći vodozemac na svijetu?|Kineski divovski daždevnjak|Golijatska žaba|Čovječja ribica|Krastača|🌧️|Može narasti i do 1,8 metara, kao visok čovjek.
Koji vodozemac cijeli život zadrži vanjske škrge poput perjanica?|Aksolotl|Krastača|Gatalinka|Golijatska žaba|🌧️|U prirodi živi samo u Meksiku, u jezeru i kanalima Xochimilca.
Kako se zovu vodozemci koji nemaju noge?|Beznošci|Bezrepci|Repaši|Sljepići|🌧️|Izgledaju kao velike gliste, a žive u toplim krajevima.
Kojoj skupini vodozemaca pripadaju žabe?|Bezrepcima|Repašima|Beznošcima|Ljuskašima|🐸|Daždevnjaci i vodenjaci pripadaju repašima.
Kojoj se žabi kroz kožu trbuha vide organi?|Staklenoj žabi|Gatalinki|Krastači|Golijatskoj žabi|🐸|Može joj se vidjeti kako kuca srce.
Koja je najveća žaba na svijetu?|Golijatska žaba|Gatalinka|Zelena žaba|Staklena žaba|🐸|Živi u Africi i može težiti oko tri kilograma.
Čime neki narodi Kolumbije premazuju strelice za puhaljke?|Žabljim otrovom|Medom|Smolom bora|Blatom|🐸|Zlatna otrovnica jedna je od najotrovnijih životinja na svijetu.
Što zimi može preživjeti sjevernoamerička šumska žaba?|Da joj se dio tijela zaledi|Let preko oceana|Život bez zraka na Mjesecu|Kupanje u kipućoj vodi|🐸|U proljeće se odmrzne i nastavi skakati.
Kako se zove znanost o vodozemcima i gmazovima?|Herpetologija|Ornitologija|Ihtiologija|Botanika|🐸|Ime dolazi od grčke riječi za životinju koja puzi.
Od koliko se glavnih dijelova sastoji žablje srce?|Tri|Jednog|Šest|Deset|🐸|Naše srce ima četiri dijela.
Po čemu je šareni daždevnjak poseban među našim vodozemcima?|Rađa žive ličinke|Leti|Ima perje|Živi u moru|🌧️|Ženka ličinke ostavi u čistom potoku.
Čime si žaba pomaže pri gutanju?|Očima|Ušima|Prednjim nogama|Repom|🐸|Oči uvuče prema unutra i tako potisne hranu.
Što znači grčka riječ iz koje je nastao naziv amfibija?|Dvostruki život|Zelena koža|Dug skok|Mokra noga|📖|Vodozemci žive i u vodi i na kopnu.
Gdje većina žaba ima sitne zube?|U gornjoj čeljusti|Na jeziku|U grlu|Na prstima|🐸|Zubi im služe za držanje plijena, a ne za žvakanje.
Koliko dugo čovječja ribica može izdržati bez hrane?|Više godina|Najviše dva dana|Najviše tjedan dana|Najviše mjesec dana|🌧️|U špilji je hrane malo, pa čovječja ribica štedi snagu.
Što velika afrička žaba bik može pojesti osim kukaca?|Miševe i ptiće|Samo alge|Koru drveta|Kokosove orahe|🐸|Mužjak pazi na punoglavce i kopa im kanale do vode.
Što jedu mladi nekih beznožaca?|Majčinu kožu|Med|Lišće|Pijesak|🪱|Majci koža ponovno naraste, a mladima je vrlo hranjiva.
Gdje surinamska pipa nosi svoja jaja?|U koži na leđima|U ustima|Na jeziku|U gnijezdu od trave|🐸|Iz leđa joj izađu već gotove male žabe.
Gdje mužjak Darwinove žabe čuva punoglavce?|U glasnom mjehuru|Na repu|Pod kamenom|U puževoj kućici|🐸|Kad narastu, male žabe iskoče mu iz usta.
Koja žaba jedri s drveta na drvo?|Wallaceova leteća žaba|Smeđa krastača|Golijatska žaba|Mukač|🌴|Kožice između prstiju raširi poput padobrana.
U kojoj državi živi crna čovječja ribica?|U Sloveniji|U Norveškoj|U Egiptu|U Španjolskoj|🌧️|Za razliku od bijele, ima razvijenije oči.
Od kojih su se životinja razvili prvi vodozemci?|Od riba|Od ptica|Od sisavaca|Od kukaca|🦴|Dogodilo se to davno prije dinosaura.
Odakle šareni daždevnjak ispušta otrov?|Iz žlijezda u koži|Iz zuba|Iz bodlje na repu|Iz noktiju|☠️|Žute pjege upozoravaju da ga ne treba dirati.
Koliko je duga jedna od najmanjih žaba na svijetu?|Manje od centimetra|Deset centimetara|Kao olovka|Pola metra|🐸|Živi na Novoj Gvineji, a stane na nokat.
Što uzrokuje opasnu bolest žaba diljem svijeta?|Gljivica|Hladan vjetar|Mjesečina|Pelud|🍄|Bolest im oštećuje kožu, a koža im služi i za disanje.
Čime se hrani aksolotl?|Crvima i sitnim životinjama|Algama|Lišćem|Sjemenkama|🪱|Plijen usiše kad naglo otvori usta.
# 4 1
Čime ribe dišu?|Škrgama|Plućima|Ušima|Repom|🐟|Škrge iz vode uzimaju kisik.
Čime je prekrivena većina riba?|Ljuskama|Perjem|Dlakom|Vunom|🐟|Po ljusci se često može odrediti starost ribe, kao po godovima drveta.
Čime riba upravlja dok pliva?|Perajama|Krilima|Nogama|Pandžama|🐟|Rep je gura naprijed, a peraje je drže uspravno.
Koja velika riba ima mnogo oštrih zuba?|Morski pas|Srdela|Zlatna ribica|Morski konjic|🦈|Morskom psu stalno rastu novi zubi.
Koja narančasta riba s bijelim prugama živi među moruzgvama?|Riba klaun|Tuna|Šaran|Jegulja|🐠|Moruzgva štiti ribu klauna, a riba tjera uljeze.
Kojoj ribi glava izgleda kao u konja?|Morskom konjicu|Morskom psu|Tuni|Somu|🐠|Morski konjic repom se drži za morsku travu.
Što je morski pas?|Riba|Sisavac|Pravi pas|Gmaz|🦈|Morski psi postoje dulje od dinosaura.
Koja se riba napuše kao lopta?|Napuhača|Srdela|Pastrva|Tuna|🐡|Kad se napuše, neprijatelj je teško može progutati.
Koja mala srebrna riba pliva Jadranom u velikim jatima?|Srdela|Morski pas|Som|Šaran|🐟|U jatu se riba lakše zaštiti od grabežljivca.
Kako zovemo veliku skupinu riba?|Jato|Čopor|Stado|Obitelj medvjeda|🐟|Ribe u jatu okreću se gotovo u istom trenutku.
Iz čega se izlegne većina riba?|Iz jajašaca|Iz sjemenki|Iz čahure|Iz bisera|🐟|Riblja jajašca zovu se ikra.
Koja riba izgleda kao zmija?|Jegulja|Tuna|Skuša|Riba klaun|🐟|Jegulja po mokroj travi može kratko puzati i po kopnu.
Koja od ovih životinja nije riba?|Dupin|Tuna|Srdela|Pastrva|🐬|Dupin je sisavac i mora izroniti po zrak.
Gdje žive ribe?|U vodi|U krošnjama|U pustinji|Pod snijegom|🐠|Neke žive u slanom moru, a neke u slatkim rijekama i jezerima.
Što najčešće jedu morski psi?|Ribe|Travu|Med|Voće|🦈|Većina vrsta morskih pasa nije opasna za ljude.
Čime hranimo ribice u akvariju?|Hranom za ribe|Čokoladom|Sirom|Bombonima|🐠|Dajemo im malo hrane jer višak prlja vodu.
Gdje kod kuće žive ribice?|U akvariju|U kavezu|U košnici|U ladici|🐠|Ribicama trebaju čista voda, biljke i dovoljno mjesta.
Koja narančasta ribica često živi u akvariju?|Zlatna ribica|Tuna|Som|Morski pas|🐠|Zlatna ribica može živjeti i više od deset godina.
Tko lovi ribe na moru?|Ribar|Pčelar|Pastir|Vrtlar|🎣|Mnogi ribari isplove još dok je noć.
Čime ribari ulove mnogo riba odjednom?|Mrežom|Metlom|Kišobranom|Loptom|🎣|Male ribe trebaju kroz rupe pobjeći i narasti.
Što riba nema?|Noge|Oči|Usta|Rep|🐟|Umjesto nogu ima peraje.
Gdje se mala riba sakrije od velike?|Među stijene i travu|U oblak|Na drvo|U košnicu|🌊|Podmorske livade pune su skrovišta za male ribe.
Koja pjegava riba živi u hladnim potocima?|Pastrva|Tuna|Morski pas|Srdela|🐟|Pastrva voli bistru vodu punu kisika.
Kakva je voda u moru?|Slana|Slatka|Kisela|Ljuta|🌊|Većina riječnih riba ne bi mogla živjeti u moru.
Zašto riba stalno otvara usta?|Tako diše|Pjeva|Zijeva|Priča priče|🐟|Voda uđe na usta, a izađe kroz škrge.
Kakva je većina riba na dodir?|Skliska|Dlakava|Pernata|Vunasta|🐟|Sluz ribu štiti od bolesti i olakšava joj plivanje.
Kako izgleda raža?|Plosnato, s dugim repom|Kao lopta|Kao konj|Kao zvijezda|🌊|Raža se na dnu rado pokrije pijeskom.
Što viri iz vode kad morski pas pliva pri površini?|Leđna peraja|Uho|Rog|Surla|🦈|Leđna peraja pomaže mu da se ne prevrne.
# 4 2
Tko kod morskih konjica nosi mlade u trbuhu?|Tata|Mama|Baka|Nitko|🐠|Ženka jajašca stavi u torbicu na trbuhu mužjaka.
Koja je najveća riba na svijetu?|Kitopsina|Bijela psina|Tuna|Raža|🦈|Iako je golema, kitopsina jede vrlo sitna morska bića.
Od čega je kostur morskoga psa?|Od hrskavice|Od kosti|Od kamena|Od školjki|🦈|Od hrskavice su i naše uši.
Koja riba s oštrim zubima živi u rijekama Južne Amerike?|Pirana|Som|Šaran|Pastrva|🐟|Mnoge pirane jedu i voće i sjemenke.
Kamo se losos vraća položiti jajašca?|U rijeku u kojoj se izlegao|U duboki ocean|U bilo koju lokvu|Na ledenjak|🐟|Rijeku prepozna po mirisu, a preko brzaca skače.
Koja riba ima gornju čeljust dugu poput mača?|Sabljarka|Tuna|Orada|Skuša|🐟|Njezin mač može biti dug više od metra.
Koja plosnata riba leži na dnu i ima oba oka na istoj strani?|List|Skuša|Srdela|Jegulja|🐟|Dok je mala, oči su joj na suprotnim stranama, a onda se jedno preseli.
Koja riba može snažno udariti strujom?|Električna jegulja|Pastrva|Šaran|Srdela|🐟|Unatoč imenu, nije prava jegulja.
Zašto većina riba ne trepće?|Nemaju kapke|Boje se mraka|Nemaju oči|Stalno spavaju|🐠|Ribe spavaju otvorenih očiju.
Kako pliva velika manta?|Maše perajama kao krilima|Vrti se kao zvrk|Hoda po dnu|Skače na repu|🌊|Manta je vrsta raže, a može iskočiti i iz mora.
Što štiti ribu klauna od žarenja moruzgve?|Sluz na tijelu|Debelo krzno|Oklop|Naočale|🐠|Riba klaun rijetko se udaljava od svoje moruzgve.
Koja velika riječna riba ima brkove?|Som|Pastrva|Srdela|Štuka|🐟|Brkovima u mutnoj vodi pipa i kuša hranu.
Koja od ovih riba živi u moru?|Orada|Šaran|Som|Štuka|🐟|Orada zubima može zdrobiti školjke.
Kako leteće ribe lete iznad mora?|Jedre na velikim perajama|Mašu perjem|Nosi ih galeb|Napušu se zrakom|🌊|Tako bježe od većih riba.
Što jede golema kitopsina?|Plankton i sitne ribe|Tuljane|Kornjače|Galebove|🦈|Pliva otvorenih usta i procjeđuje more.
Što riba papigača struže zubima nalik na kljun?|Alge s koralja|Meso s kostiju|Led|Koru s drveta|🪸|Od samljevenih koralja nastaje bijeli pijesak.
Čime se hrani štuka?|Drugim ribama|Algama|Sjemenkama|Pijeskom|🐟|Štuka mirno čeka među biljkama, a zatim munjevito napadne.
Što šaran traži po dnu?|Ličinke i biljke|Bisere|Tuljane|Morske zvijezde|🐟|Šaran nema zube u ustima, nego duboko u ždrijelu.
Kako morski konjic jede?|Usiše plijen njuškom|Zgrabi ga nogama|Pase zubima|Ubode ga repom|🐠|Nema ni zube ni želudac, pa jede gotovo stalno.
Koja velika i brza riba živi u Jadranu?|Tuna|Štuka|Šaran|Pirana|🐟|Velika tuna može težiti više stotina kilograma.
Koja jadranska riba otrovnih bodlji leži zakopana u pijesku?|Pauk|Srdela|Cipal|Skuša|🏖️|Ako te ubode, odmah potraži pomoć odraslih.
Koja se crvenkasta bodljikava riba skriva među jadranskim stijenama?|Škrpina|Srdela|Tuna|Skuša|🌊|Toliko sliči stijeni da je ronioci često ne primijete.
Zašto male ribe plivaju u velikom jatu?|Tako su sigurnije|Tako im je toplije|Boje se vode|Igraju se škole|🐟|Grabežljivac teško odabere jednu ribu među mnogima.
Zašto mnoge ribe imaju tamna leđa i svijetao trbuh?|Teže ih je primijetiti|Tako bolje čuju|Sunce ih oboji|Tako su lakše|🐟|Odozgo se stapaju s dubinom, a odozdo sa svjetlom.
Koja se riba prisiše na morskog psa i vozi se s njim?|Ustavica|Skuša|Orada|Jegulja|🦈|Prijanjaljka joj se nalazi na vrhu glave.
Kako se zove vrijeme kad ribe polažu jajašca?|Mrijest|Žetva|Linjanje|Zimski san|🥚|Tada ribolov nekih vrsta nije dopušten.
Čega morski pas tijekom života promijeni na tisuće?|Zuba|Očiju|Peraja|Repova|🦷|Novi zubi stalno čekaju u redovima iza starih.
Koja je riba bila na kovanici od dvije kune?|Tuna|Šaran|Som|Štuka|🪙|Na kovanici od jedne kune bio je slavuj.
# 4 3
Čime dubokomorska udičarka mami plijen?|Svjetlom na glavi|Pjevanjem|Mirisom cvijeća|Plesom|🌊|Svjetlo stvaraju bakterije koje žive na njoj.
Što mnogim ribama pomaže da lebde u vodi?|Plivaći mjehur|Zračne kosti|Krila|Teški zubi|🐟|Mjehur je pun plina. Morski psi ga nemaju.
Što riba osjeća bočnom prugom?|Pokrete vode|Boje|Vrijeme na satu|Okus kopna|🐟|Zato riba osjeti i ono što ne vidi.
Kako se zove znanost o ribama?|Ihtiologija|Ornitologija|Entomologija|Geologija|🐟|Dosad je poznato više od 30 tisuća vrsta riba.
Za koju su ribu mislili da je izumrla, a pronađena je 1938. živa?|Za latimeriju|Za tunu|Za štuku|Za sabljarku|🐟|Zovu je i živim fosilom.
Koji morski pas može živjeti više od 250 godina?|Grenlandski|Tigrasti|Bijela psina|Čekićar|🦈|Pliva vrlo sporo u ledenom moru.
Koja riba kukce s grana ruši mlazom vode?|Riba strijelac|Riba klaun|Pastrva|Napuhača|🐠|Vodu izbaci iz usta i pogodi kukca iznad površine.
Koja riba može hodati i skakati po blatu?|Blatni skakač|Tuna|Orada|Srdela|🐟|Dok je na kopnu, u škržnoj šupljini nosi vodu.
Kako se zovu soljena jajašca jesetre?|Kavijar|Plankton|Biser|Sipovina|🥚|Jesetre su stara skupina riba i danas su ugrožene.
Što rade male ribe čistači?|Skidaju nametnike s većih riba|Peru morsko dno|Skupljaju školjke|Čiste bisere|🐠|Velike ribe mirno čekaju na red za čišćenje.
Što se dogodi kad u skupini riba klaunova nestane ženka?|Najveći mužjak postane ženka|Svi odu na kopno|Moruzgva odleti|Svi promijene boju u plavu|🐠|Sve ribe klauni izlegnu se kao mužjaci.
Gdje se mrijeste europske jegulje?|U Sargaškom moru|U Dunavu|U Jadranu|U Plitvičkim jezerima|🐟|Do ondje preplivaju tisuće kilometara.
Što morski pas osjeća sitnim jamicama na njušci?|Slabu struju drugih životinja|Boju mora|Mjesečinu|Glazbu|🦈|Svaka životinja dok miče mišiće stvara vrlo slabu struju.
Što jede psina golema, druga najveća riba na svijetu?|Plankton|Tuljane|Tune|Kornjače|🦈|Bezopasna je za ljude, a katkad zaluta i u Jadran.
Koji plijen veliki čekićar često traži u pijesku?|Raže|Galebove|Tuljane|Alge|🔨|Širokom glavom osjeća životinje zakopane na dnu.
Kako se hrani odrasla morska paklara?|Siše krv drugih riba|Pase alge|Lovi galebove|Jede lišće|🩸|Paklara nema čeljusti, nego okrugla usta puna zubića.
Koja riba istodobno gleda iznad i ispod vode?|Četverooka riba|Som|Jegulja|Bakalar|👀|Zapravo ima dva oka, ali je svako podijeljeno na dva dijela.
Koja riba cijelo tijelo održava toplijim od mora oko sebe?|Opah|Šaran|Srdela|Pastrva|🌡️|Toplinu stvara mašući prsnim perajama.
Koja riba sušu može preživjeti u blatu dišući plućima?|Dvodihalica|Štuka|Tuna|Orada|🐟|U osušenom blatu može mirovati mjesecima.
Kojim su životinjama raže najbliži rod?|Morskim psima|Jeguljama|Dupinima|Meduzama|🌊|I raže i morski psi imaju kostur od hrskavice.
Po čemu se još, osim po ljuskama, može saznati starost ribe?|Po kamenčićima u uhu|Po broju očiju|Po boji repa|Po glasu|👂|Zovu se otoliti i imaju prstenove kao drvo.
Koja golema riba izgleda kao plivajuća glava?|Bucanj|Tuna|Som|Jesetra|🌞|Bucanj se na površini rado sunča, a zalazi i u Jadran.
Kako neke antarktičke ribe prežive u ledenom moru?|Krv im sadrži tvar protiv smrzavanja|Imaju krzno|Žive na suncu|Piju toplu vodu|🧊|Zahvaljujući njoj u krvi im ne rastu kristali leda.
Koliko glavnih dijelova ima srce većine riba?|Dva|Pet|Šest|Osam|❤️|Žablje srce ima tri dijela, a naše četiri.
Koja rijetka pastrva živi u Neretvi?|Mekousna|Kalifornijska|Zlatna|Kamčatska|🐟|Ime je dobila po malim, mekanim ustima.
Kako zovu čahure s jajima nekih raža i morskih pasa?|Sirenine torbice|Zmajeva jaja|Vilinske kapice|Morski orasi|🧜|More prazne čahure katkad izbaci na plažu.
Kako mužjak jedne japanske napuhače privlači ženku?|Crta velike krugove u pijesku|Skače iz mora|Donosi joj bisere|Svijetli u mraku|🐡|Ribica duga desetak centimetara nacrta krug širok dva metra.
# 5 1
Koliko nogu imaju kukci?|Šest|Osam|Četiri|Deset|🐜|Po šest nogu lako prepoznaješ svakog odraslog kukca.
Koliko nogu ima pauk?|Osam|Šest|Četiri|Dvanaest|🕷️|Zato pauk nije kukac, nego paučnjak.
Koji kukac pravi med?|Pčela|Mrav|Muha|Komarac|🐝|Za jednu žlicu meda mnogo pčela mora posjetiti tisuće cvjetova.
Što nastane od gusjenice?|Leptir|Pauk|Glista|Puž|🦋|Gusjenica gotovo cijeli dan samo jede.
Koji je crveni kukac s crnim točkama?|Bubamara|Pčela|Mrav|Skakavac|🐞|Broj točaka ne govori koliko je bubamara stara.
Što pauk plete?|Mrežu|Šal|Košnicu|Gnijezdo od blata|🕸️|Mreža se čini slabom, a njezine su niti vrlo čvrste.
Gdje žive mravi?|U mravinjaku|U košnici|U moru|U gnijezdu lastavice|🐜|U jednom mravinjaku mogu živjeti tisuće mrava.
Gdje pčelar drži pčele?|U košnici|U kavezu|U akvariju|U štali|🐝|U jednoj košnici ljeti živi i pedesetak tisuća pčela.
Koji zeleni kukac daleko skače po travi?|Skakavac|Pčela|Bubamara|Muha|🦗|Skakavac ima duge i snažne stražnje noge.
Koji kukac svijetli u ljetnoj noći?|Krijesnica|Mrav|Komarac|Pčela|✨|Svjetlom krijesnice traže par.
Koji kukac zuji oko uha i siše krv?|Komarac|Leptir|Mrav|Bubamara|🦟|Krv sišu samo ženke, a mužjaci piju biljni sok.
Što pčele skupljaju s cvijeća?|Nektar i pelud|Kamenčiće|Kapljice kiše|Listiće|🐝|Usput oprašuju cvijeće, pa mogu nastati plodovi.
Što leptir ima na glavi?|Ticala|Rogove|Krunu|Surlu|🦋|Ticalima leptir njuši.
Kakva krila ima leptir?|Šarena, s ljuskicama|Od perja|Od vune|Od stakla|🦋|Ako ih dodirneš, ljuskice ostanu na prstima kao prah.
Što jede većina gusjenica?|Lišće|Meso|Kamenje|Ribu|🍃|Neke gusjenice jedu samo jednu vrstu biljke.
Što jede pauk?|Muhe i druge kukce|Travu|Bombone|Sir|🪰|Bez pauka bi kukaca bilo mnogo više.
Što leptir pije?|Nektar iz cvijeta|Mlijeko|Juhu|Kakao|🌸|Neki leptiri vole i sok zrelog voća.
Što mravi nose u mravinjak?|Mrvice i sjemenke|Cipele|Lopte|Knjige|🐜|Hranu dijele s cijelim mravinjakom.
Čime se hrani skakavac u travi?|Biljkama|Miševima|Ribama|Kamenčićima|🦗|Golema jata skakavaca mogu pojesti cijela polja.
Koje je boje osa?|Žuto-crne|Plavo-bijele|Zelene|Ružičaste|🐝|Žarke pruge upozoravaju: pazi, bodem!
Kako se glasa pčela?|Zuji|Laje|Grakće|Guče|🐝|Zujanje nastaje vrlo brzim micanjem krila.
Čime pčela ubode?|Žalcem|Ticalom|Krilom|Okom|🐝|Pčela bode samo kad se brani, zato ne mašemo rukama.
Što bubamara skriva pod crvenim pokrovima?|Tanka krila za let|Med|Jaja|Mali kišobran|🐞|Prije leta otvori pokrove i raširi krila.
Kada leti najviše leptira?|Kad je toplo i sunčano|Kad pada snijeg|Po jakoj kiši|Usred zime|☀️|Leptir se mora ugrijati prije nego što poleti.
Koji nam kukac često zuji po kuhinji i slijeće na hranu?|Muha|Bogomoljka|Jelenak|Vretence|🪰|Muha okus osjeća nogama.
Kako mravi često hodaju do hrane?|U koloni, jedan za drugim|Na dvije noge|Unatrag|Držeći se za ruke|🐜|Slijede miris koji su ostavili drugi mravi.
Što se izlegne iz leptirova jajašca?|Gusjenica|Mali leptir|Punoglavac|Pile|🐛|Gusjenica često prvo pojede ljusku svojega jajašca.
Zašto su pčele važne za voćke?|Oprašuju cvijeće|Beru plodove|Zalijevaju korijen|Griju grane|🍎|Bez oprašivanja bilo bi mnogo manje jabuka i trešanja.
Gdje pauk križar čeka plijen?|U mreži|U košnici|U moru|U mravinjaku|🕸️|Čim se mreža zatrese, pauk zna da se nešto ulovilo.
# 5 2
Koja pčela u košnici nese jaja?|Matica|Radilica|Trut|Sve pčele|🐝|Matica u jednom danu može snijeti i više od tisuću jaja.
Kako pčela drugima pokaže gdje ima cvijeća?|Plesom|Pjesmom|Slikom|Mahanjem ticalima u zrcalo|🐝|Smjer plesa pokazuje smjer leta prema suncu.
U što se gusjenica pretvori prije nego što postane leptir?|U kukuljicu|U punoglavca|U jaje|U glistu|🦋|U kukuljici se njezino tijelo potpuno preobrazi.
Po čemu znamo da pauk nije kukac?|Ima osam nogu|Živi u kući|Ne leti|Voli mrak|🕷️|Paučnjaci su i škorpioni i krpelji.
Koja životinja ima kliješta i žalac na kraju repa?|Škorpion|Pauk|Jelenak|Mrav|🦂|Majka škorpion mlade nosi na leđima.
Koliko krila ima leptir?|Četiri|Dva|Šest|Osam|🦋|Dva su prednja i dva stražnja.
Čime leptir pije nektar?|Rilom|Zubima|Nogama|Krilima|🦋|Kad ne pije, rilo smota kao puževu kućicu.
Koji kukac drži prednje noge kao da moli?|Bogomoljka|Skakavac|Vretence|Pčela|🦗|Tim nogama munjevito hvata plijen.
Što bubamara najradije jede?|Lisne uši|Lišće|Med|Drvo|🐞|Zato je vrtlari jako vole.
Kakav teret može nositi mrav?|Mnogo teži od sebe|Samo zrno prašine|Točno pola svoje težine|Nikakav|🐜|Kad je teret prevelik, mravi ga nose zajedno.
Kojem kukcu čeljusti izgledaju kao jelenji rogovi?|Jelenku|Bubamari|Mravu|Krijesnici|🪲|Jelenak je jedan od najvećih kukaca u Europi.
Koji kukac živi uz vodu, ima velike oči i može lebdjeti na mjestu?|Vretence|Mrav|Skakavac|Gusjenica|🌿|Dok je mlado, vretence živi pod vodom.
Od čega je paukova mreža?|Od svile|Od vune|Od trave|Od papira|🕸️|Pauk svilu izvlači iz bradavica na zatku.
Koja nam gusjenica daje svilu?|Dudov svilac|Kupusar|Monarh|Moljac|🦋|Jede samo lišće duda, a svilu isplete za svoju čahuru.
Što jede bogomoljka?|Druge kukce|Lišće|Nektar|Drvo|🦗|Bogomoljka može okrenuti glavu i pogledati preko ramena.
Što lovi vretence?|Komarce i muhe|Leptirova jaja|Mrave u mravinjaku|Ptice|🦟|Vretence je jedan od najuspješnijih lovaca među životinjama.
Čime se hrane mnogi termiti?|Drvom|Mesom|Medom|Krvlju|🪵|Neki termiti grade nastambe više od čovjeka.
Što jede balegar?|Izmet drugih životinja|Cvijeće|Med|Voće|🪲|Balegari čiste livade i gnoje tlo.
Čime se hrani krpelj?|Krvlju|Nektarom|Travom|Drvom|🩸|Nakon šetnje travom i šumom dobro pregledaj kožu.
Čime pčele hrane buduću maticu?|Matičnom mliječi|Kravljim mlijekom|Lišćem|Voskom|👑|Zbog posebne hrane ličinka naraste u maticu, a ne u radilicu.
Od čega pčele grade saće?|Od voska|Od blata|Od svile|Od papira|🍯|Vosak izlučuju iz žlijezda na zatku.
Od čega mnoge ose grade gnijezdo?|Od sažvakanog drva|Od leda|Od meda|Od perja|📄|Tako nastane tanak papir, izumljen davno prije našega.
Kojeg su oblika stanice u pčelinjem saću?|Šesterokuta|Trokuta|Zvijezde|Srca|🍯|Šesterokuti se slažu bez praznina i štede vosak.
Što mravi dobivaju od lisnih uši?|Sladak sok|Svilu|Vosak|Papir|🐜|Zauzvrat mravi lisne uši čuvaju od bubamara.
Na što nalikuje paličnjak?|Na grančicu|Na kamen|Na kap vode|Na puža|🌿|Kad puhne vjetar, njiše se kao prava grančica.
Čemu leptiru služe šare nalik na velike oči?|Plaše neprijatelje|Njima gleda|Privlače mrave|Griju ga|🦋|Takve šare ima i naše danje paunče.
Kojoj skupini pripadaju krpelji?|Paučnjacima|Kukcima|Gmazovima|Rakovima|🕷️|Odrasli krpelj ima osam nogu, baš kao i pauk.
Koji kukac kao odrastao često živi samo jedan dan?|Vodencvijet|Jelenak|Pčelinja matica|Mrav|⏳|Prije toga kao ličinka u vodi živi mjesecima ili godinama.
Što u ormaru jedu gusjenice odjevnog moljca?|Vunu|Drvo|Staklo|Plastiku|🧶|Odrasli moljac uopće ne jede.
# 5 3
Čime leptir može kušati hranu?|Nogama|Krilima|Očima|Leđima|🦋|Kad stane na list, odmah zna je li dobar za njegove gusjenice.
Koliko očiju ima većina pauka?|Osam|Dva|Četiri|Dvadeset|🕷️|Pauci skakači vide izvrsno, a mnogi drugi vrlo slabo.
Od koliko se glavnih dijelova sastoji tijelo kukca?|Tri|Dva|Pet|Osam|🐜|To su glava, prsa i zadak.
Koja skupina životinja ima najviše vrsta?|Kukci|Ribe|Ptice|Sisavci|🪲|Poznato je oko milijun vrsta kukaca.
Koliko krila ima muha?|Dva|Četiri|Šest|Osam|🪰|Umjesto drugog para ima male batiće koji je drže u ravnoteži.
Gdje cvrčak ima organ kojim stvara zvuk?|Na zatku|Na glavi|Na nogama|U ustima|🦗|Glasaju se samo mužjaci, najviše kad je vruće.
Kojeg su kukca stari Egipćani smatrali svetim?|Skarabeja|Komarca|Mrava|Skakavca|🪲|Skarabej kotrlja kuglice balege i snalazi se čak i po zvijezdama.
Koji leptir putuje iz Kanade sve do Meksika?|Monarh|Kupusar|Lastin rep|Moljac|🦋|Na proljetnom povratku izmijeni se nekoliko naraštaja.
Koji je najveći pauk na svijetu po težini?|Golijatski ptičar|Crna udovica|Križar|Kućni pauk|🕷️|S ispruženim nogama širok je kao tanjur.
Koji otrovni pauk s crvenim mrljama živi i u Hrvatskoj?|Crna udovica|Križar|Golijatski ptičar|Kosac|🕷️|Povlači se od ljudi i rijetko ugrize.
Gdje zrikavac ima uši?|Na prednjim nogama|Na glavi|Na krilima|Na ticalima|🦗|A glasa se tako da struže krilom o krilo.
Kako se zove znanost o kukcima?|Entomologija|Ornitologija|Ihtiologija|Astronomija|🪲|Znanstvenici svake godine otkriju tisuće novih vrsta kukaca.
Što se dogodi škorpionu pod ultraljubičastim svjetlom?|Zasvijetli|Zaspi|Promijeni oblik|Odleti|🦂|Svijetli zelenkasto-plavo, a još nije posve jasno zašto.
Kako mravi pronađu put do hrane?|Prate mirisni trag|Čitaju znakove|Slušaju jeku|Prate ptice|🐜|Trag ostavi mrav koji je hranu našao prvi.
Što jedu mravi koji režu lišće?|Gljivu koju uzgajaju|Samo med|Drvo|Druge mrave|🍄|Na izrezanom lišću uzgajaju svoj vrt gljiva.
Kako većina pauka jede plijen?|Otopi ga i posiše|Sažvače ga zubima|Proguta ga cijelog|Osuši ga i melje|🕷️|U plijen ispusti sokove koji ga pretvore u kašu.
Zašto ženki komarca treba krv?|Za razvoj jaja|Za rast krila|Za bolji vid|Za zujanje|🦟|Za letenje joj je dovoljan sladak biljni sok.
Što jede odrasli vodencvijet?|Ništa|Lišće|Ribe|Krv|⏳|Živi tako kratko da mu usta više i ne služe.
Tko termitima pomaže probaviti drvo?|Mikrobi u crijevima|Mravi čuvari|Gliste u tlu|Lisne uši|🪵|Bez tih sitnih pomagača umrli bi od gladi uz pun tanjur.
Koliko meda u životu napravi jedna pčela radilica?|Manje od žličice|Punu staklenku|Punu kantu|Cijelu bačvu|🍯|Zato je svaka žlica meda velik zajednički posao.
Kako se pčele zimi griju?|Stisnu se i trepere mišićima|Zapale vosak|Zakopaju se u snijeg|Odlete u Afriku|🐝|Usred klupka toplo je i kad je vani led.
Čime se brani kornjaš bombardir?|Vrućim mlazom tekućine|Bacanjem kamenja|Mrežom|Glasnim pjevanjem|💥|Tekućina je vruća gotovo kao kipuća voda.
Po čemu se dvojenoga razlikuje od strige?|Na većini kolutića ima četiri noge|Ima krila|Nema glavu|Ima kosti|🐛|Striga na svakom kolutiću ima samo dvije noge.
Koliko dugo mladi nekih američkih cvrčaka žive pod zemljom?|Sedamnaest godina|Sedamnaest dana|Jednu noć|Sto godina|🌳|Zatim gotovo svi izađu u isto vrijeme.
Od koliko je sitnih dijelova sastavljeno oko velikog vretenca?|Od gotovo trideset tisuća|Od dva|Od deset|Od stotinu|👀|Zato vretence vidi gotovo na sve strane.
Kako kukci dišu?|Kroz otvore na tijelu|Plućima|Škrgama na glavi|Jezikom|🪲|Zrak do svih dijelova tijela putuje tankim cjevčicama.
Od čega je čvrsti vanjski pokrov kukaca?|Od hitina|Od kosti|Od stakla|Od hrskavice|🪲|Od hitina su i oklopi rakova.
Kako pauk vodenjak diše pod vodom?|Ima mjehur zraka|Ima škrge|Diše kroz slamku|Uopće ne diše|💧|Zrak sprema u podvodno zvono ispleteno od svile.
Koliko daleko buha može skočiti?|Više od sto duljina svojega tijela|Dvije duljine svojega tijela|Pet duljina svojega tijela|Ne može skočiti|🐾|Kao da ti preskočiš cijelo nogometno igralište.
# 6 1
Koliko krakova ima hobotnica?|Osam|Šest|Četiri|Dvanaest|🐙|Na krakovima ima mnogo prijanjaljki, kojima i kuša.
Koliko krakova najčešće ima morska zvijezda?|Pet|Tri|Dva|Osam|⭐|Neke vrste imaju i više od dvadeset krakova.
Koja životinja izgleda kao prozirni kišobran i može opeći?|Meduza|Rak|Školjka|Ježinac|🌊|Tijelo meduze gotovo je cijelo od vode.
Koja životinja ima kliješta i često hoda postrance?|Rak|Meduza|Lignja|Puž|🦀|Rak kliještima jede, brani se i maše drugim rakovima.
Što se ponekad nađe u školjki?|Biser|Zlatnik|Bombon|Gumb|🦪|Biser nastane kad školjka obavija sitnicu koja joj smeta.
Gdje živi rak samac?|U praznoj puževoj kućici|U mravinjaku|U gnijezdu|U košnici|🐚|Kad naraste, traži veću kućicu.
Koja bodljikava životinja živi na stijenama u Jadranu?|Morski ježinac|Hobotnica|Dupin|Lignja|🌊|Ježinci vole čisto more.
Što hobotnica ispusti kad se uplaši?|Crnilo|Mlijeko|Pjenu|Med|🐙|U oblaku crnila lakše pobjegne.
Koja je od ovih životinja školjka?|Dagnja|Lignja|Rak|Meduza|🦪|Dagnja jede tako da procjeđuje more.
Koliko kostiju ima meduza?|Nijednu|Deset|Sto|Dvije|🌊|Meduza nema ni srce.
Zašto kit izranja iz mora?|Da udahne zrak|Da se osuši|Da vidi more|Da pojede galeba|🐳|Kit izdahne kroz otvor na vrhu glave.
Koja pametna životinja skače iz mora u Jadranu?|Dupin|Rak|Jastog|Ježinac|🐬|U Jadranu živi dobri dupin.
Gdje morski puž nosi kućicu?|Na leđima|Na repu|U ustima|Pod trbuhom|🐚|Kućica raste zajedno s pužem.
Koliko očiju ima hobotnica?|Dva|Osam|Nijedno|Šest|🐙|Hobotnica vidi jako dobro.
Što jede dupin?|Ribe|Travu|Sjemenke|Med|🐬|Dupini ribu često love zajedno.
Što hobotnica rado jede?|Rakove|Voće|Sir|Kruh|🐙|Pred njezinom rupom često leže prazne školjke i oklopi.
Što jede tuljan?|Ribu|Travu|Banane|Orahe|🦭|Brkovima osjeća kuda je riba plivala.
Čime se brani morski ježinac?|Bodljama|Rogovima|Repom|Krilima|🌊|Između bodlji ima i tanke nožice kojima se kreće.
Koja životinja s velikim kljovama živi uz sjeverni led?|Morž|Dupin|Hobotnica|Jastog|🧊|Kljovama se morž može izvući iz vode na led.
Kakvo je tijelo hobotnice?|Mekano|Dlakavo|Pernato|Tvrdo kao kamen|🐙|Zato se može provući kroz vrlo uske rupe.
Gdje žive kitovi?|U moru|U potoku|U šumi|U bunaru|🐋|Kit nije riba, nego sisavac.
Što rak ima na prednjim nogama?|Kliješta|Kopita|Perje|Čarape|🦀|Ako rak izgubi kliješta, mogu mu narasti nova.
Zašto je dobro nositi cipele za kupanje na stijenama?|Zbog ježinaca|Zbog dupina|Zbog galebova|Zbog kitova|🏖️|Bodlja ježinca lako se slomi u koži.
Kako meduza pliva?|Skuplja i širi klobuk|Trči po dnu|Maše nogama|Mlati repom|🌊|Najčešće je ipak nosi morska struja.
Koliko dijelova ima oklop školjke?|Dva|Pet|Deset|Dvadeset|🦪|Školjka se brzo zatvori kad osjeti opasnost.
Po čemu je morska zvijezda dobila ime?|Po obliku|Po sjaju|Po padu s neba|Po glasu|⭐|Na vrhu svakog kraka ima sitno jednostavno oko.
Što tuljan ima umjesto šapa?|Peraje|Krila|Kopita|Kliješta|🦭|Na kopnu je nespretan, a u vodi okretan plivač.
Što je jastog?|Rak|Riba|Školjka|Zmija|🦞|Jastog ima duga ticala i živi među stijenama.
Što čujemo kad puževu kućicu prislonimo na uho?|Šum zvukova oko nas|Pjesmu puža|Glas dupina|Zvono|🐚|Kućica pojačava zvukove, pa zvuči kao more.
# 6 2
Koliko srca ima hobotnica?|Tri|Jedno|Osam|Nijedno|🐙|Dva tjeraju krv kroz škrge, a treće kroz tijelo.
Što su koralji?|Životinje|Biljke|Kamenje|Školjke|🪸|Koraljni greben grade milijuni sitnih životinja, polipa.
Što se dogodi kad morska zvijezda izgubi krak?|Naraste joj novi|Potone|Postane rak|Izgubi i ostale|⭐|Za to joj ponekad treba i više od godinu dana.
Što je morska spužva?|Životinja|Biljka|Kamen|Riba|🌊|Spužva nema usta, nego hranu procjeđuje iz vode.
Kako se hobotnica skriva na dnu?|Promijeni boju i oblik kože|Ugasi svjetlo|Zatvori školjku|Ukopa rep|🐙|To može učiniti u manje od sekunde.
Koliko krakova i lovki zajedno ima lignja?|Deset|Osam|Šest|Četiri|🦑|Osam je krakova i dvije dulje lovke za hvatanje plijena.
Koliko nogu ima rak kad ubrojiš i kliješta?|Deset|Šest|Osam|Četiri|🦀|Zato se ta skupina zove deseteronošci.
Što jede plavetni kit?|Sitne račiće|Morske pse|Tuljane|Alge s dna|🐋|Ti račići zovu se kril, a kit ih pojede nekoliko tona na dan.
Koja je najveća školjka u Jadranu?|Plemenita periska|Dagnja|Kamenica|Jakovljeva kapica|🐚|Strogo je zaštićena jer ih je ostalo vrlo malo.
Kako se dupini dozivaju?|Zviždanjem|Lupanjem po stijenama|Crnilom|Mirisom|🐬|Svaki dupin ima svoj zvižduk, kao ime.
Zašto rak odbacuje oklop?|Oklop mu postane pretijesan|Vruće mu je|Želi lakše letjeti|Zamijeni ga s puževim|🦀|Dok novi oklop ne očvrsne, rak se skriva.
Koji kit ima dug zavijen zub nalik na rog?|Narval|Orka|Grbavi kit|Plavetni kit|🐋|Zovu ga i jednorogom mora.
Što najradije jede velika morska zvijezda?|Školjke|Morske pse|Galebove|Kamenje|⭐|Školjku otvori krakovima, a zatim u nju ugura svoj želudac.
Kako se lignja brzo kreće?|Izbacuje mlaz vode|Maše krilima|Trči po dnu|Kotrlja se|🦑|To je pogon sličan mlaznom avionu.
Što jede morski ježinac?|Alge|Tuljane|Dupine|Galebove|🌿|Zubi mu rastu cijeli život.
Što jedu orke?|Ribe i tuljane|Alge|Morsku travu|Pijesak|🐬|Svaka obitelj orki ima svoje načine lova.
Što jede dugong, kojega zovu i morska krava?|Morsku travu|Ribe|Rakove|Meduze|🌿|Najbliži živi srodnici na kopnu su mu slonovi.
Čime meduza hvata plijen?|Lovkama koje žare|Zubima|Kliještima|Mrežom od svile|🌊|Lovke mogu opeći i kad meduza leži na plaži.
Čime morž na dnu pronalazi školjke?|Osjetljivim brkovima|Kljovama|Repom|Ušima|🧊|Morž u jednom obroku može pojesti tisuće školjki.
Tko koraljima pomaže stvarati hranu?|Sitne alge u njima|Galebovi|Kitovi|Ribari|🪸|Alge koraljima daju i boju.
Gdje morska zvijezda ima usta?|S donje strane tijela|Na leđima|Na vrhu kraka|Na repu|⭐|S donje strane ima i stotine malih nožica.
Čime ženka kita hrani mladunče?|Mlijekom|Ribom|Algama|Račićima|🐋|Mladunče plavetnog kita popije više od sto litara na dan.
Čija se bijela kost može naći na plaži?|Sipina|Meduzina|Lignjina|Puževa|🏖️|Zove se sipovina, a sipi pomaže plutati.
Po čemu ćeš razlikovati hlapa od jastoga?|Hlap ima velika kliješta|Hlap ima krila|Hlap nema noge|Hlap ima perje|🦞|Jastog umjesto velikih kliješta ima duga snažna ticala.
Kamo mnogi grbavi kitovi zimi odlaze roditi mlade?|U toplija mora|U rijeke|Na led|Na plažu|🐋|Putuju tisuće kilometara.
Koje je boje živi hlap?|Tamnoplave|Jarkocrvene|Ružičaste|Bijele|🦞|Crven postane tek kad se skuha.
Što je morski krastavac?|Životinja|Povrće|Alga|Kamen|🥒|Srodnik je morskih zvijezda i ježinaca.
Što dupina grije u hladnom moru?|Sloj masti pod kožom|Gusto krzno|Perje|Topla struja iz nosa|🐬|Koža mu je glatka, pa lako klizi kroz vodu.
# 6 3
Koje je boje krv hobotnice?|Plava|Crvena|Zelena|Žuta|🐙|U njoj je bakar, a u našoj krvi željezo.
Koja životinja ima najveće oči?|Divovska lignja|Slon|Plavetni kit|Noj|🦑|Oko joj može biti veliko gotovo kao nogometna lopta.
Čega meduza nema?|Mozga|Lovki|Usta|Tijela|🌊|Ima samo mrežu živaca.
Koja se životinja može vratiti u mlađi oblik i početi ispočetka?|Besmrtna meduza|Jastog|Hobotnica|Kit|🌊|Manja je od nokta, a živi i u Sredozemnom moru.
Uz obalu koje je države Veliki koraljni greben?|Australije|Hrvatske|Kanade|Brazila|🪸|Dugačak je više od dvije tisuće kilometara.
Koji kit roni duboko i lovi divovske lignje?|Ulješura|Narval|Grbavi kit|Plavetni kit|🐋|Ima najveći mozak od svih životinja.
Koji je kit poznat po dugim pjesmama?|Grbavi kit|Narval|Ulješura|Beluga|🐋|Pjevaju mužjaci, a pjesma se čuje jako daleko.
Koja životinja zadaje jedan od najbržih udaraca na svijetu?|Rak bogomoljka|Jastog|Morska zvijezda|Sipa|🦐|Udarcem može razbiti čvrstu ljušturu puža.
Kako spava dupin?|Pola mozga ostane budno|Na plaži|Visi s koralja|Uopće ne spava|🐬|Tako ne zaboravi izroniti po zrak.
Kojoj obitelji pripada orka?|Dupinima|Morskim psima|Tuljanima|Tunama|🐬|Orka je najveći dupin na svijetu.
Kojoj skupini pripada hobotnica?|Mekušcima|Rakovima|Ribama|Žarnjacima|🐙|Mekušci su i puževi i školjke.
Koji srodnik hobotnice živi u zavijenoj kućici?|Nautilus|Lignja|Sipa|Rak samac|🐚|Kućica ima komorice s plinom, pa nautilus lakše pluta.
Što je plankton?|Sitna bića koja plutaju u vodi|Vrsta kita|Morska pećina|Vrsta školjke|🌊|Planktonom se hrane i najveće životinje u moru.
Kako se zove ježinčevo žvakalo s pet zuba?|Aristotelova svjetiljka|Posejdonov trozubac|Neptunova kruna|Sirenin češalj|🌊|Opisao ga je grčki učenjak Aristotel.
Čime plavetni kit procjeđuje hranu iz mora?|Usima|Zubima|Škrgama|Perajama|🐋|Usi su rožnate ploče s resama, građene od iste tvari kao nokti.
Što jede dubokomorski crv osedaks?|Kosti uginulih kitova|Alge s površine|Žive kitove|Morsku travu|🦴|Nema usta, nego u kost pušta izdanke nalik na korijenje.
Koliko dugo ulješura može roniti bez udaha?|Oko sat vremena|Dvije minute|Pet minuta|Cijeli tjedan|🐋|Roni dublje od tisuću metara.
Gdje hobotnica ima najviše živčanih stanica?|U krakovima|U očima|U srcima|U kljunu|🧠|Zato krakovi mnogo toga rade gotovo samostalno.
Koji je dio hobotnice najtvrđi?|Kljun|Oko|Krak|Koža|🐙|Hobotnica prođe kroz svaku rupu kroz koju joj prođe kljun.
Što je portugalski ratnik koji pluta morem?|Zajednica sitnih životinja|Jedna velika riba|Vrsta alge|Vrsta raka|🌊|Izgleda kao meduza, a lovke mu vrlo jako žare.
Kojoj meduzi lovke mogu biti dulje od plavetnog kita?|Lavljoj grivi|Uhatoj meduzi|Besmrtnoj meduzi|Morskom klobuku|🌊|Živi u hladnim sjevernim morima.
Zašto more ljeti katkad noću zasvijetli kad zamahnemo rukom?|Svijetle sitni planktonski organizmi|Svijetli sol|Gore alge|Ribe pale svjetla|✨|Može se vidjeti i u Jadranu, najbolje daleko od gradskih svjetala.
Kojoj skupini pripadaju morske zvijezde i ježinci?|Bodljikašima|Mekušcima|Rakovima|Ribama|⭐|Većina odraslih ima tijelo građeno od pet jednakih dijelova.
Koji rak ima najveći raspon nogu?|Japanski divovski rak|Kozica|Rak samac|Hlap|🦀|Raširenih nogu može biti širok gotovo četiri metra.
Tko hrani divovske crve uz vruće izvore na dnu mora?|Bakterije u njihovu tijelu|Dupini|Sunčeva svjetlost|Galebovi|🌋|Odrasli crvi nemaju ni usta ni crijeva.
Kako se zovu stanice kojima hobotnica mijenja boju?|Kromatofori|Neuroni|Otoliti|Polipi|🎨|To su vrećice boje koje mišići šire i skupljaju.
Koliko je godina živjela najstarija poznata školjka?|Više od petsto|Oko deset|Oko pedeset|Oko dvije|🦪|Nazvali su je Ming, a starost su odredili po prstenovima.
# 7 1
Koji je dinosaur bio opasan lovac s malim rukama?|Tiranosaur|Triceratops|Stegosaur|Brahiosaur|🦖|Zubi su mu bili dugi gotovo kao tvoja podlaktica.
Koji je dinosaur imao tri roga?|Triceratops|Tiranosaur|Brahiosaur|Velociraptor|🦕|Njegovo ime i znači lice s tri roga.
Koji je dinosaur imao jako dug vrat?|Brahiosaur|Triceratops|Tiranosaur|Ankilosaur|🦕|Bio je viši od kuće na tri kata.
Koji je dinosaur na leđima imao velike ploče?|Stegosaur|Tiranosaur|Brahiosaur|Triceratops|🦕|Na repu je imao oštre bodlje za obranu.
Iz čega su se izlegli dinosauri?|Iz jaja|Iz školjki|Iz cvjetova|Iz čahura|🥚|Pronađena su i cijela okamenjena gnijezda.
Što su fosili?|Okamenjeni ostaci starih bića|Nove igračke|Vrste cvijeća|Morski valovi|🦴|Fosil može biti kost, ali i otisak lista ili stopala.
Gdje danas možeš vidjeti kosture dinosaura?|U muzeju|U staji|U akvariju|U košnici|🦴|Kosture znanstvenici slažu kao velike slagalice.
Čime je mamut bio pokriven?|Dugom dlakom|Perjem|Ljuskama|Oklopom|🦣|Krzno ga je grijalo u ledenom dobu.
Kojoj današnjoj životinji sliči mamut?|Slonu|Konju|Psu|Žirafi|🦣|Mamutove kljove bile su jako zavijene.
Što je jeo triceratops?|Biljke|Ribe|Druge dinosaure|Med|🦕|Kljunom je kidao tvrde biljke.
Koji je od ovih drevnih gmazova letio?|Pteranodon|Triceratops|Stegosaur|Tiranosaur|🦖|Raspon krila bio mu je veći od šest metara.
Na koliko je nogu hodao tiranosaur?|Na dvije|Na četiri|Na šest|Na jednoj|🦖|Dugim repom držao je ravnotežu.
Jesu li ljudi živjeli u isto vrijeme kad i tiranosaur?|Ne, došli su mnogo poslije|Da, jahali su ga|Da, u istim špiljama|Da, ali samo zimi|🦖|Između njih i nas prošlo je više od 60 milijuna godina.
Kakve je zube imao tiranosaur?|Velike i oštre|Male i ravne|Mliječne|Nije imao zube|🦖|Ugriz mu je bio toliko jak da je lomio kosti.
Što je jeo tiranosaur?|Meso|Travu|Voće|Med|🦖|Imao je odličan njuh i lako je pronalazio hranu.
Što je jeo brahiosaur?|Lišće s drveća|Ribe|Meso|Kukce|🌳|Trebao je golemu količinu biljaka svaki dan.
Kako zovemo dinosaure koji su jeli biljke?|Biljojedi|Mesojedi|Ribari|Kuhari|🌿|Biljojeda je bilo mnogo više nego mesojeda.
Što je jeo stegosaur?|Biljke|Ribe|Kosti|Jaja|🌿|Pasao je nisko bilje jer mu je glava bila blizu tla.
Čime se hranio mamut?|Travom i biljem|Mesom|Ribom|Medom|🦣|Kutnjaci su mu bili veliki i naborani za mljevenje trave.
Gdje danas žive tiranosauri?|Nigdje, izumrli su|U Africi|U zoološkom vrtu|Na Sjevernom polu|🦖|O njima znamo samo po fosilima.
Koliko je velik bio brahiosaur?|Teži od nekoliko slonova|Kao mačka|Kao pas|Kao miš|🦕|Prednje noge bile su mu dulje od stražnjih.
Čime znanstvenici pažljivo čiste kosti dinosaura?|Kistom|Metlom|Usisavačem|Bagerom|🖌️|Čišćenje jednog kostura može trajati godinama.
Što je ostalo kad je dinosaur hodao po mekom blatu?|Otisak stopala|Cipela|Kišobran|Pero za pisanje|👣|Blato se s vremenom pretvorilo u kamen, pa otiske vidimo i danas.
Koliko je rogova imao triceratops?|Tri|Jedan|Pet|Deset|🦕|Dva duga bila su iznad očiju, a treći kraći na nosu.
Što je mamut imao uz surlu?|Duge kljove|Krila|Rog na nosu|Oklop|🦣|Kljovama je možda razgrtao snijeg i tražio travu.
Koji je dinosaur imao velik koštani ovratnik iza glave?|Triceratops|Tiranosaur|Brahiosaur|Stegosaur|🦕|Lubanja mu je bila dulja od odrasla čovjeka.
Je li mamut bio dinosaur?|Ne, bio je sisavac|Da, najveći|Da, morski|Da, leteći|🦣|Mamuti su živjeli milijunima godina poslije velikih dinosaura.
Kako zovemo vrste životinja kojih više nema?|Izumrle|Domaće|Pospane|Divlje|🦤|Zato danas čuvamo ugrožene životinje.
Na koliko je nogu hodao triceratops?|Na četiri|Na dvije|Na šest|Na osam|🦕|Noge su mu bile jake jer je bio teži od slona.
# 7 2
Kako se zove znanstvenik koji proučava fosile?|Paleontolog|Astronaut|Veterinar|Kipar|🦴|Kosti čisti malim četkicama da ih ne ošteti.
Što je najvjerojatnije uzrokovalo izumiranje velikih dinosaura?|Udar golemog asteroida|Velika poplava potoka|Lovci|Previše snijega u jednom danu|☄️|Krater od tog udara nalazi se u Meksiku.
Koje su današnje životinje potomci dinosaura?|Ptice|Slonovi|Žabe|Mačke|🐓|Dakle, i kokoš je rođakinja tiranosaura!
Koji je dinosaur imao oklop i batinu na repu?|Ankilosaur|Velociraptor|Brahiosaur|Tiranosaur|🦕|Čak su mu i kapci bili ojačani kostima.
Koji je mali brzi lovac imao srpastu kandžu na nozi?|Velociraptor|Stegosaur|Triceratops|Brahiosaur|🦖|Bio je velik otprilike kao puran i imao je perje.
Što je bio pteranodon?|Leteći gmaz|Ptica|Dinosaur s krilima|Šišmiš|🦖|Leteći gmazovi bili su srodnici dinosaura, ali ne i dinosauri.
Koji je morski gmaz imao dug vrat i četiri peraje?|Pleziosaur|Tiranosaur|Megalodon|Mamut|🌊|I on je morao izranjati po zrak.
Kako se zvao divovski izumrli morski pas?|Megalodon|Pleziosaur|Mamut|Raptor|🦈|Zub mu je bio veći od ljudskog dlana.
Koja je izumrla životinja imala duge očnjake kao sablje?|Smilodon|Mamut|Triceratops|Dodo|🐅|Zovemo ga i sabljozubom mačkom, ali nije bio tigar.
Koji je dinosaur imao visoko jedro na leđima i volio ribu?|Spinosaur|Stegosaur|Ankilosaur|Triceratops|🦖|Bio je dulji od tiranosaura.
Gdje su u Hrvatskoj pronađeni otisci stopala dinosaura?|U Istri|U Slavoniji|U Zagorju|Na Sljemenu|🐾|Mogu se vidjeti i na Brijunima.
Zašto je brahiosauru koristio dug vrat?|Dosezao je visoko lišće|Lovio je ribe|Kopao je tunele|Plašio je mamute|🦕|Morao je jesti gotovo cijeli dan.
Čime se stegosaur branio?|Bodljama na repu|Ugrizom|Letenjem|Crnilom|🦕|Mozak mu je bio jako malen za tako veliko tijelo.
Kada su živjeli mamuti?|U ledenom dobu|Prije dinosaura|U srednjem vijeku|Na početku svijeta|🦣|Zadnji mamuti živjeli su još dok su Egipćani gradili piramide.
Po čemu znamo što je neki dinosaur jeo?|Po zubima|Po imenu|Po boji očiju|Po starim knjigama|🦷|Oštri zubi režu meso, a ravni melju biljke.
Kako su brahiosaur i njegovi srodnici jeli lišće?|Gutali su ga bez žvakanja|Dugo su ga žvakali|Prvo su ga sušili|Pili su ga|🌳|Mala glava i brzo gutanje štedjeli su vrijeme.
Koga je lovio velociraptor?|Manje životinje|Odrasle brahiosaure|Kitove|Mamute|🦖|Poznat je fosil velociraptora u borbi s protoceratopsom.
Što je jeo megalodon?|Kitove|Alge|Dinosaure|Morsku travu|🦈|Na kostima drevnih kitova nađeni su tragovi njegovih zuba.
Što je najčešće jeo pteranodon?|Ribe|Travu|Orahe|Dinosaure|🐟|Kljun mu je bio dug i bez zuba.
Što je koprolit?|Okamenjeni izmet|Dinosaurov zub|Okamenjeno jaje|Vrsta dinosaura|💩|Iz njega znanstvenici saznaju što je životinja jela.
Koji je brzi dinosaur sličio noju?|Galimim|Ankilosaur|Stegosaur|Triceratops|🦖|Imao je duge noge i kljun bez zuba.
Što su na tijelu imali mnogi manji dinosauri grabežljivci?|Perje|Vunu|Školjke|Koru|🪶|Perje ih je vjerojatno grijalo i ukrašavalo.
Čemu su triceratopsu služili rogovi?|Obrani i nadmetanju|Kopanju bunara|Letenju|Disanju|🦕|Na nekim lubanjama vide se ožiljci od borbi.
Koja je izumrla zvijer u ledenom dobu živjela u hrvatskim špiljama?|Špiljski medvjed|Polarni medvjed|Velika panda|Koala|🐻|Bio je vrlo velik, a jeo je uglavnom biljke.
Koji je od ovih dinosaura bio najteži?|Argentinosaur|Velociraptor|Stegosaur|Triceratops|🦕|Težio je kao više od deset slonova.
Kako je oviraptor čuvao svoja jaja?|Sjedio je na gnijezdu|Nosio ih je u tobolcu|Bacao ih je u more|Skrivao ih je u snijeg|🥚|Pronađen je fosil roditelja koji i danas leži na jajima.
Na koju je današnju životinju nalikovao ihtiosaur?|Na dupina|Na slona|Na žabu|Na žirafu|🌊|Bio je gmaz, a mlade je rađao žive u moru.
Kako su kontinenti izgledali u vrijeme prvih dinosaura?|Bili su spojeni u jedan|Kao i danas|Bili su pod ledom|Nije ih bilo|🌍|Taj se golemi kontinent zove Pangea.
# 7 3
Prije koliko je godina izumro tiranosaur?|Prije oko 66 milijuna|Prije oko tisuću|Prije oko milijun|Prije oko dva milijuna|☄️|Dinosauri su prije toga živjeli više od 160 milijuna godina.
Što znači riječ dinosaur?|Strašni gušter|Velika ptica|Stari kamen|Kralj šume|🦕|Ime je 1842. smislio Richard Owen.
Kojim su redom išla razdoblja dinosaura?|Trijas, jura, kreda|Jura, kreda, trijas|Kreda, trijas, jura|Kreda, jura, trijas|🦴|Sva tri zajedno zovu se mezozoik.
U kojem je razdoblju živio tiranosaur?|U kredi|U trijasu|U juri|U ledenom dobu|🦖|Stegosaur je živio u juri, mnogo milijuna godina prije njega.
Kako se zove drevna praptica sa zubima?|Arheopteriks|Pteranodon|Dodo|Kecalkoatlus|🐦|Imala je perje kao ptica, a dug koščat rep kao dinosaur.
Što je jantar?|Okamenjena smola|Kost|Zub|Školjka|🦟|U jantaru se katkad nađu kukci stari milijune godina.
Kako se zvala jedna od najvećih letećih životinja svih vremena?|Kecalkoatlus|Arheopteriks|Pteranodon|Albatros|🦖|Raspon krila imao je kao mali avion, oko deset metara.
Koje su životinje postojale i prije dinosaura?|Morski psi|Slonovi|Mačke|Konji|🦈|Prvi morski psi stariji su i od prvoga drveća.
Gdje su nađena smrznuta tijela mamuta?|U Sibiru|U Sahari|U Australiji|U Dalmaciji|🦣|Led je sačuvao čak i njihovu dlaku.
Koja je slavna istraživačica još kao djevojčica pronalazila fosile?|Mary Anning|Marie Curie|Jane Goodall|Valentina Tereškova|🦴|S bratom je pronašla kostur ihtiosaura kad joj je bilo oko dvanaest godina.
Što su bili trilobiti?|Drevni morski člankonošci|Leteći gmazovi|Rani sisavci|Dinosauri biljojedi|🦐|Izumrli su i prije nego što su se pojavili dinosauri.
Kojim su današnjim životinjama srodni amoniti?|Lignjama i hobotnicama|Slonovima|Kornjačama|Pticama|🐚|Njihove zavijene kućice česti su fosili.
Koji je dinosaur imao debelu kupolu od kosti na glavi?|Pahicefalosaur|Brahiosaur|Spinosaur|Velociraptor|🦕|Kost je bila debela i više od dvadeset centimetara.
Čime se najvjerojatnije hranio terizinosaur, dinosaur s golemim kandžama?|Biljkama|Mesom|Ribom|Kostima|🌿|Kandže su mu bile dulje od pola metra.
Koji je dinosaur prvi dobio znanstveno ime?|Megalosaur|Tiranosaur|Velociraptor|Spinosaur|📖|Opisan je 1824. godine u Engleskoj.
U kojem su se razdoblju pojavili prvi dinosauri?|U trijasu|U juri|U kredi|U ledenom dobu|🦴|Prvi su bili maleni i hodali su na dvije noge.
Kako znanstvenici otkrivaju boju nekih dinosaura?|Po tragovima boje u perju|Po otiscima stopala|Po kostima repa|Po veličini jaja|🎨|Mali sinosauropteriks imao je riđe-bijeli prugasti rep.
Kako se zove slavni kostur tiranosaura u Chicagu?|Sue|Lucy|Dolly|Mara|🦖|Ime je dobio po Sue Hendrickson, koja ga je pronašla 1990. godine.
Iz koje su se skupine dinosaura razvile ptice?|Iz teropoda|Iz sauropoda|Iz stegosaura|Iz ankilosaura|🐦|Istoj skupini pripada i tiranosaur.
Koji je golemi gmaz lovio u moru potkraj krede?|Mosasaur|Diplodok|Smilodon|Ankilosaur|🌊|Bio je srodnik današnjih varana i zmija.
Kako je izgledala drevna meganeura?|Kao golemo vretence|Kao golemi pauk|Kao mali slon|Kao leteća riba|🌿|Raspon krila bio joj je oko sedamdeset centimetara.
Čega u vrijeme prvih dinosaura još nije bilo?|Trave|Paprati|Drveća|Kukaca|🌱|Prvi biljojedi jeli su paprati i četinjače.
Kako se zove krater asteroida povezan s izumiranjem dinosaura?|Chicxulub|Vezuv|Etna|Krakatau|☄️|Širok je oko 180 kilometara, a dobrim dijelom leži pod morem.
Koja životinja plave krvi izgleda gotovo isto kao prije dinosaura?|Potkovnjak|Dupin|Pingvin|Slon|🦀|Iako ga zovu i potkovasti rak, bliži je paucima.
Koji je dinosaur na glavi imao dugu šuplju krijestu?|Parasaurolof|Tiranosaur|Ankilosaur|Diplodok|🎺|Krijesta je vjerojatno pojačavala njegov glas poput trube.
Gdje je u Hrvatskoj slavno nalazište neandertalaca?|U Krapini|U Splitu|Na Visu|U Osijeku|🦴|Uz ljudske su nađene i kosti životinja, među njima i nosoroga.
Tko je mamutu najbliži živi srodnik?|Azijski slon|Afrički slon|Nosorog|Bizon|🐘|To su pokazala istraživanja nasljedne tvari iz smrznutih mamuta.
`;
