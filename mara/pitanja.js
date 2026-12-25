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
`;
