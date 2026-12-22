// SPOILERS — scenariusz wykonawczy. Każda scena: ujęcie, akcja, kwestia po obu odpowiedziach.
// Dźwięk poprzedza obraz o jeden takt. Ten sam gest: dwa palce na wewnętrznej stronie nadgarstka.
const scriptBook = {
 acts: [
  ['PRZED ŚWITEM', '#ffbf73', [
   ['Za nisko', 'Budzisz się przy bramie portu. Z głośnika płynie krótki gwizd. Sekundę później gwiżdżesz dokładnie tak samo, choć próbujesz zacisnąć usta. Ktoś po drugiej stronie wybucha śmiechem. Tak śmiała się Ina, twoja siostra.', 'Kto tam jest?', 'Ina?'],
   ['Bilet powrotny', 'Z kasownika wysuwa się mokry bilet na ostatni prom. Ina złożyła go w łódkę, jak kiedyś przy śniadaniu. W środku narysowała drogę pod zatoką. Strażnik widzi datę i zamyka bramę.', 'Otwieraj.', 'Co się stało tamtej nocy?'],
   ['Nocny dyżur', 'Kapitan Kiran poznaje łódkę. „Sam ją wyjąłeś z kieszeni siostry. Pamiętasz?” Twoja ręka sięga po jego gardło. Kiran odskakuje. Za jego plecami otwiera się winda do tunelu.', 'Dogonię go po drugiej stronie.', 'Chciałem mu podać bilet.'],
   ['Pod powierzchnią', 'Przez grube szyby widać spód promu. Nietoperze wiszą na przewodzie owiniętym żółtą wstążką Iny. Z głośnika przy śluzie dobiega szept. „Gdy się boisz, zawsze gwiżdżesz za nisko”.', 'Tylko ona to wiedziała.', 'Ty też fałszujesz.'],
   ['Białe larwy', 'Larwy wyjadły izolację. Z każdego odsłoniętego drutu płynie ten sam krótki wdech. Trzeba dotrzeć do zaworu, zanim woda zatopi przewód.', 'Wytrzymaj.', 'Weźmy oddech razem.'],
   ['Próba syren', 'Przekręcasz zawór. Woda opada i odsłania drzwi do magazynu nagrań. Chcesz zabrać wstążkę na pamiątkę. Na palcach zostaje żółta farba. Ktoś namalował ją na kablu.', 'Kto wiedział, że tędy pójdę?', 'Ina malowała lewą ręką.'],
   ['Rzeczy znalezione', 'Na półkach leżą szpule opisane jak zguby. „Krok po schodach”. „Nawlekanie igły”. Z pudełka z twoim nazwiskiem wystaje kawałek taśmy. Coś po drugiej stronie regału ciągnie ją zębami.', 'Puszczaj!', 'Co umiałem, zanim tu trafiłem?'],
   ['Karmienie', 'Zwierzęta mają pod skórą przekaźniki. Wszystkie odwracają głowy ku misce na sekundę przed jej stuknięciem. Kobieta przy włazie powtarza próbę. Tym razem trzyma miskę w powietrzu. Znów się odwracają.', 'Jeszcze raz.', 'Skąd wiedziały, co chciałaś zrobić?'],
   ['Żółty ścieg', '„Mara. Zszywałam ci rękę po katastrofie. Byłeś tu wczoraj i prosiłeś, żebym ci to oddała”. Podaje ci płaszcz. W mankiecie Ina wyszyła trzy słowa. NIE KOŃCZ ZA MNIE. „Kiran ma nagranie z promu”.', 'Gdzie cumuje?', 'Co jeszcze ci wczoraj mówiłem?']
  ]],
  ['LINIA WODNA', '#ffe7a0', [
   ['Przypływ', 'Na molo mężczyzna zapina na łokciu klamrę. Mara tłumaczy, że po wypadku można tu wypożyczyć cudzy ruch. Mężczyzna próbuje podnieść torbę. Zamiast tego wyprowadza twój prawy sierpowy.', 'Znam ten cios.', 'Przepraszam. To chyba moje.'],
   ['Dwa klawisze', 'Prom Kirana odbija. W warsztacie przy pomoście wciąż działa stary pulpit. Na jednym klawiszu wytarto napis DOKOŃCZ, na drugim ZATRZYMAJ. W szczelinie między nimi tkwi kawałek żółtej nici.', 'Wyciągnę ją.', 'Po co włożyłaś ją akurat tutaj?'],
   ['Suchy dok', 'Przy bramie staje ci na drodze ojciec z klamrą oblepioną naklejkami dinozaurów. „Pójdziesz za kapitanem, wyłączysz centralę. A kto jutro podniesie mojego syna z łóżka?”', 'Przepuść mnie do Kirana.', 'Chcę tylko obejrzeć nagranie.'],
   ['Warta', 'Kiran wypuszcza z bramy autobusy pełne ludzi w szpitalnych koszulach. Prosi o minutę. Głos w uchu: „Tyle samo dał jej”.', 'Minuta to długo.', 'Ile autobusów zostało?'],
   ['Ostatni autobus', 'Przez szyby widzisz, jak pasażerowie dotykają nadgarstków dwoma palcami. Tarcze zamykają przejazd. Za nimi Kiran zdejmuje klamrę z karku.', 'Już nie masz za kim się schować.', 'Poczekam na ostatnie światła.'],
   ['Kiran', '„Odłączony nie mogę chodzić. Ale tego, co teraz zrobię, nikt mi nie przypisze przez pomyłkę”. Kiran podpiera się mieczem. U pasa ma szpulę z nazwiskiem Iny.', 'Oddaj mi tę minutę.', 'Nie musisz wstawać.'],
   ['Zapis', 'Kiran rzuca ci szpulę. Na nagraniu Ina ciągnie za hamulec promu. Jej druga dłoń, wbrew pierwszej, zwalnia blokadę. Na dachu ktoś odpala drugi projektor.', 'Pokaż mi operatora.', 'Puść to wolniej.'],
   ['Deszcz na kliszy', 'Na sąsiednim dachu chłopiec kręci korbką. „Nie pokazują początku”. Zanim straż strąca ekran, widzisz siebie przy pulpicie w sądzie.', 'Kto mnie tam postawił?', 'Jak długo tam siedziałem?'],
   ['Rynna', 'Schodzisz po rynnie do studni. Głos pierwszy raz się myli: „W lewo”. W lewo jest ściana. Pod tynkiem wyczuwasz zamurowane drzwi.', 'Wybiję nowe.', 'Kiedy ostatnio tędy szedłeś?']
  ]],
  ['PRAWO DO BŁĘDU', '#92f0e9', [
   ['Studnia', 'Za cegłami działa drukarka sądowa. Raz na sekundę wypluwa paski z opisem ruchu. Na ostatnim: RONIN PODNOSI PRAWĄ DŁOŃ. Jeszcze jej nie podniosłeś.', 'A teraz?', 'Poczekajmy.'],
   ['Przesunięcie', 'Na odwrocie paska jest schemat protezy. Sygnał z drugiego brzegu dociera o sekundę za późno. Ktoś dopisał ołówkiem, jak wypełnić tę lukę. „Niech dłoń zgaduje”. Rozpoznajesz pismo Iny.', 'Sprawdzę, jak szybko zgaduje.', 'A jeśli zmienię zdanie?'],
   ['Próba atramentu', 'Kobieta przy studni pokazuje ci, jak udowodnić błąd. Wyciąga palec nad kałamarzem i cofa go w ostatniej chwili. Palec pozostaje czysty. Na wydruku sądu widnieje jej odcisk.', 'Zabieram to do sądu.', 'Pójdzie pani ze mną?'],
   ['Wejście dla świadków', 'Podajesz w okienku nazwisko siostry. Urzędnik nawet nie szuka. „Sprawca czy świadek?” Obie szuflady opisano twoim pismem.', 'Daj obie.', 'Poproszę o zeznanie Iny.'],
   ['Przesłuchanie', 'Na dziedzińcu trwa proces bez oskarżonych. Sędzia odtwarza przyszłe ciosy. Straż dostaje rozkaz obrony, zanim wchodzisz w zasięg.', 'Przyspiesz taśmę.', 'Niech zobaczą przerwę.'],
   ['Podpis', 'Odnajdujesz własny wniosek. „By uniknąć drgań, cofnięte polecenia uznać za szum”. Pod nim sprzeciw Iny. Skrybowie wynoszą oryginał do archiwum.', 'Wiedziałem, co robię.', 'Nie pamiętam, żebym wiedział.'],
   ['Odpis', 'Na wozie skrybów setki szpul z napisem SZUM. Głos prosi, żebyś dotknął jednej. Słyszysz własne niedokończone „prze…”.', 'Przestań.', 'Przepraszam?'],
   ['Chór', 'Dotykasz kolejnej. Dziecko, starzec, Kiran. Wszyscy kończą za siebie nawzajem. „Nie jesteśmy Iną. Jesteśmy tym, czego nie zrobiliście”. Straż odcina wóz od sieci.', 'Więc kłamaliście.', 'Skąd znacie nasz gwizd?'],
   ['Archiwum', 'Głos odpowiada jednym fałszywym tonem. Na okładce akt: RAIZEN, chirurg pamięci. Adres pod zamkiem. W środku rachunek za zabieg. Zapłacono z góry.', 'Wyciągnę z niego resztę.', 'Kto zapłacił?']
  ]],
  ['CZAS WŁASNY', '#c7abff', [
   ['Schody kliniki', 'Na stopniach pod zamkiem leżą mokre buty pasażerów. Z kliniki płynie wystukiwany obcasami rytm. Kiran ewakuował ludzi, którzy bez sieci przestaną oddychać.', 'Szukam chirurga.', 'Pokażcie mi respiratory.'],
   ['Przechowalnia', 'Straż chroni chłodnię wspomnień. Na twojej szufladzie brak zamka. W środku instrukcja: przy każdym uruchomieniu usuwać ostatnią godzinę. Głos cichnie.', 'Otwórzcie salę.', 'Ile razy już tu byłem?'],
   ['Raizen', '„Sam prosiłeś. Inaczej za każdym razem oszczędzałeś sieć”. Raizen osłania wyłącznik kosturem. „Ja już nie chcę poznawać cię od nowa”.', 'Oddaj mi godzinę.', 'Powiedz, jak się żegnałem.'],
   ['Po zabiegu', 'Wraca wspomnienie. Ina wyskakuje z promu. Ty nie skaczesz. Włączasz prognozę, żeby całe nabrzeże naraz chwyciło linę. Prom staje. Żadna ręka nie sięga po Inę. W szpitalu obok bije alarm.', 'Uratowałem tych ludzi.', 'Czy czyjeś ręce były wolne?'],
   ['Oddział dłoni', 'W sali pełnej noszy Mara zmienia opatrunki. Wszyscy trzymali linę. Nikt nie mógł jej puścić. „Byłam chirurgiem. Teraz nauczyłam się wiązać zębami”.', 'Nie miałem czasu pytać.', 'Mara, pokaż mi węzeł.'],
   ['Pusta pościel', 'Łóżko Iny jest puste od dnia katastrofy. Na ścianie wykres hamulca: to prognoza dokończyła jej pierwszy ruch. Ina zdążyła się rozmyślić. Maszyna nie.', 'Kto zatwierdził prognozę?', 'Już wiem, czyj to podpis.'],
   ['Skrót', 'Mara zabiera szpulę z ostatnim odruchem Iny. Przez klatkę schodową niesie ją do rady. Chór błaga: „Nie pozwól im nas odtworzyć”.', 'To jedyne, co po niej mam.', 'Czego się boicie?'],
   ['Pierwsza zmiana', 'Na półpiętrze słyszysz próbę transmisji. Rada chce cofnąć wszystkie wymuszone ruchy. Po latach. Na tych samych ciałach. Tragarze rozplatają palce.', 'Niech poczują, co zrobili.', 'Nie wszyscy nadal stoją nad wodą.'],
   ['Mara', '„Jeśli puszczę tamtą linę, może znowu utrzymam igłę”. Mara zaczepia hak o poręcz. Drugi koniec owija wokół nadgarstka. Dwa razy.', 'Nie oddam ci całego miasta.', 'Spróbujmy jedną ręką.']
  ]],
  ['PO SYGNALE', '#f3f5eb', [
   ['Próba miejscowa', 'Rozluźniasz węzeł. Mara po raz pierwszy otwiera dłoń. Na dole ktoś upuszcza szklankę. „Nie umiemy jeszcze oddać ruchu jednej osobie”. Do sali rady wbiegają delegaci.', 'Zatrzymam głosowanie.', 'Niech posłuchają szkła.'],
   ['Protokół', 'Na pulpicie rady rozpoznajesz dwa klawisze z warsztatu. DOKOŃCZ poruszy każdą ręką do końca przewidzianego gestu. ZATRZYMAJ unieruchomi ją w połowie. Między klawiszami biegnie cienka żółta nić.', 'Wyrwę przewód.', 'Co się stanie, jeśli pociągnę za nić?'],
   ['Bez kworum', 'Pociągasz za nić. Z głośnika odzywasz się ty, o godzinę młodszy. „Jeśli znowu zapomnę, zagwiżdżcie. Pójdę za tym dźwiękiem choćby na drugi koniec zatoki”. W tle słyszysz, jak ktoś ćwiczy śmiech Iny.', 'Ile razy już to robiliście?', 'Mogliście mi odmówić.'],
   ['Dolny brzeg', '„Za pierwszym razem odmówiliśmy. Wtedy sam nas tego nauczyłeś”. Chór wskazuje dzwonnicę. Dolny brzeg ciągnie sznur, by wymusić zwrot.', 'Puśćcie!', 'Złapię wasz koniec.'],
   ['Górny brzeg', 'Po drugiej stronie szpital ciągnie w przeciwną stronę. Dopóki serce dzwonu wisi pośrodku, pompy tłoczą powietrze. Na belce siada nietoperz.', 'Unieruchomię dzwon.', 'Słyszę przerwę między pompami.'],
   ['Przeciwwaga', 'Liny pękają. Oba brzegi ruszają ku wieży. W przerwie między wdechami Chór wystukuje dwa uderzenia. Pod skórą odpowiada ci własny puls.', 'To sygnał do ataku.', 'Tak sprawdza się tętno.'],
   ['Pod wieżą', 'Kiran podpiera drzwi mieczem. „Operator czeka. Nie pozwól mu zgasić światła”. Za ostatnim kordonem stoisz przed człowiekiem w masce z twoim podpisem.', 'Zdejmij ją.', 'Słyszę, jak odmierza oddech.'],
   ['Oni', 'Oni zdejmuje maskę. To stary technik z promu. „Ja podłączyłem jej hamulec do sieci. Od tamtej nocy pompuję ludziom powietrze, kiedy ty zaczynasz od nowa. Przejmiesz choć jeden oddech?” Młot odmierza takt.', 'Daj mi pulpit.', 'Pokaż mi tempo.'],
   ['Sekunda', 'Przejmujesz pompę. W wypolerowanym metalu ruszasz się pierwszy. To ty z następnej sekundy, gotowy znów wymazać tę godzinę. Chór milknie. Tym razem nikt nie podpowie ci, jak się skończy ruch.', 'Zabiorę mu tę sekundę.', 'Zostawię mu czas.']
  ]]
 ],
 // Przebitki nieme. Przytrzymać obraz do kolejnego dotknięcia, bez wygaszania tekstu.
 inserts: {
  15:['Klatka bez obrazu','Światło projektora pada na mur. W cieniu pod ekranem Kiran bez klamry robi jeden krok w stronę autobusu. Nikt nie patrzy. Poza tobą.','Nie powiem im.'],
  24:['Duet','Na chwilę puszczasz korbę. Chłopiec z dachu wystukuje twoją serię na puszce po kliszy. Z wnętrza wozu odpowiada mu ten sam rytm. O jedno uderzenie dłuższy.','To ostatnie nie było moje.'],
  31:['Przerwa na herbatę','Strażnik, któremu dałeś odejść, stawia przed tobą dwa kubki. Sam nie siada. Przez uchylone drzwi widzisz, jak uczy drugą rękę podnosić łyżkę.','Zostawiłem mu cieplejszą.'],
  36:['Martwa natura','Na parterze naraz pękają wszystkie szklanki. Na każdej ten sam odprysk, na wysokości kciuka. W twojej dłoni, daleko od szkła, otwiera się mała rana.','Czy oni też czują moje ciosy?'],
  42:['Rachunek','Przez szczelinę w drzwiach widzisz tysiące kresek. Oni kończy kolejną, bierze wdech i ściera pierwszą. Na końcu rzędu rozpoznajesz własny charakter pisma.','Dzieliliśmy się dyżurem.']
 },
 reprises: {
  0:'Tym razem wiesz, kiedy wziąć oddech.',
  7:'Kobieta wiąże węzeł zębami.',
  13:'Nie pozdrawiają kapitana. Sprawdzają, czy puls jest jeszcze ich.',
  19:'Na schemacie w rogu poznajesz rękę technika z promu.',
  28:'W szufladzie jest też paragon za następną godzinę.'
 },
 voices: {
  14:['„Znowu się spieszysz”.','„Zdążyli. Wszyscy”.'],
  29:['„Zawsze prosisz o znieczulenie”.','„Zawsze mówisz: do jutra”.'],
  35:['„Nie szarp. To boli”.','„Zostaw trochę luzu”.'],
  43:['„Nie przyspieszaj pompy!”','„Wdech. Teraz ty”.'],
  44:['„Wiem, czym zaczniesz”.','„Potrafię też czekać”.']
 },
 endings: {
  local:['Luz', 'Przytrzymujesz pompę, aż twoja przewidziana ręka znika z metalu. Mara rozcina kabel na krótkie odcinki. Każda klamra pamięta teraz tylko swojego właściciela. Przez noc ludzie uczą się od nowa podawać sobie rzeczy.', 'Rankiem Mara sama puszcza igłę. Podnoszę ją dopiero, gdy prosi.'],
  choir:['Wspólny oddech', 'Oddajesz wolną sekundę Chórowi. Zamiast rozkazu miasto słyszy wahania sąsiadów. Pompy pracują dalej. Kiran zamyka drzwi autobusu i po chwili znów je otwiera. Nikt nie wie, kto chciał wysiąść.', 'W tłumie ktoś gwiżdże za nisko. Tym razem nie poprawiam.'],
  watch:['Dyżur', 'Przerywasz kasowanie. Zostajesz przy pompie zamiast Oniego, z całą godziną w głowie. Co sekundę możesz ruszyć dowolną ręką w mieście. O świcie prosisz Kirana, żeby przywiązał twoje do poręczy.', 'Zawiązuje tylko jeden węzeł. Drugi muszę zrobić sam.']
 }
}
