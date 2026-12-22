// SPOILERS — scenariusz wykonawczy. Każda scena: ujęcie, akcja, kwestia po obu odpowiedziach.
// Dźwięk poprzedza obraz o jeden takt. Ten sam gest: dwa palce na wewnętrznej stronie nadgarstka.
const scriptBook = {
 acts: [
  ['PRZED ŚWITEM', '#ffbf73', [
   ['Ciepły popiół', 'Budzisz się pod rogatką. Na dłoni masz napis: INA. Pamiętasz, jak siostra uczyła cię gwizdać. Nie pamiętasz jej pogrzebu. Z martwego głośnika dobiega szept: „Człowiek, który ruszył jej ręką, jest w wieży”.', 'Pokaż mi jego twarz.', 'Najpierw chcę usłyszeć jej głos.'],
   ['Bilet powrotny', 'Straż zamyka przejście. Z ustnika wystaje bilet Iny, jeszcze mokry od tuszu. Kierunek: szyb solny. Kasownik przyjmuje tylko odcisk pięści.', 'Zawsze jeździliśmy na gapę.', 'A jeśli przejdę pod szlabanem?'],
   ['Nocny dyżur', 'Przy windzie kapitan Kiran nakazuje ludziom zdjąć rękawice. „Pokażcie mu, że sami zaciskacie dłonie”. Sam cofa się ku przystani. Głos zna krótszą drogę.', 'Spotkamy się na dole.', 'Dlaczego patrzą na własne ręce?'],
   ['Szum soli', 'Szyb przenosi głosy lepiej niż miedź. Na dole nietoperze obsiadły kabel z żółtą wstążką Iny. Z ciemności: „Gdy się boisz, gwizdasz za nisko”.', 'Tylko ona to wiedziała.', 'Ty też fałszujesz.'],
   ['Białe larwy', 'Larwy wyjadły izolację. Z każdego odsłoniętego drutu płynie ten sam krótki wdech. Trzeba dotrzeć do zaworu, zanim woda zatopi przewód.', 'Wytrzymaj.', 'Weźmy oddech razem.'],
   ['Próba syren', 'Odkręcasz zawór. Woda opada, odsłaniając zsyp do spichlerza. Pod paznokciem znajdujesz żółtą farbę. Wstążkę namalowano na kablu.', 'Ktoś wiedział, że tu zejdę.', 'Ina malowała lewą ręką.'],
   ['Racje', 'Zsyp wyrzuca cię między worki. Na każdym stempel: GODZINA PRACY ZA GODZINĘ RUCHU. Pomiędzy workami coś żuje pasek od noszy.', 'Pamiętam smak tego ryżu.', 'Komu tu pożyczano ruch?'],
   ['Karmienie', 'Bestie mają pod skórą przekaźniki. Wszystkie obracają się sekundę przed dźwiękiem miski. Za karmnikiem kobieta w czerwieni otwiera właz.', 'Też słyszę ten dźwięk.', 'To nie głód. To próba.'],
   ['Żółty ścieg', '„Jestem Mara. Nosiłam Inę przez port. Kiran ma zapis ostatniej minuty”. Podaje ci płaszcz. W rękawie zaszyto ostrzeżenie: NIE KOŃCZ ZA MNIE.', 'Przebiję się na molo.', 'Zostaw ten ścieg.']
  ]],
  ['LINIA WODNA', '#ffe7a0', [
   ['Przypływ', 'Na molo robotnicy przymocowują do ramion klamry. Po wypadkach miasto wypożycza im ruchy zdrowych ludzi. Ktoś właśnie wypożyczył twój prawy sierpowy.', 'Niech spróbują lewego.', 'Czy pytali mnie o zgodę?'],
   ['Zmiana wacht', 'Prom kapitana odbija. Głos kieruje cię przez magazyn klamer. Na ścianie dwa przyciski: VIOLENCE IS THE ANSWER i VIOLENCE IS NOT THE ANSWER. Oba są starte.', 'Wybieram krótszy napis.', 'Kto ułożył pytanie?'],
   ['Suchy dok', 'Dokerzy zastępują ci drogę do dolnej bramy. „Jeśli rozbijesz centralę, jutro nie podniosę syna”. Na jego ramieniu klamra z dziecięcymi naklejkami.', 'Potrzebuję tylko kapitana.', 'Nie przyszedłem po twoje ręce.'],
   ['Warta', 'Kiran wypuszcza z bramy autobusy pełne ludzi w szpitalnych koszulach. Prosi o minutę. Głos w uchu: „Tyle samo dał jej”.', 'Minuta to długo.', 'Ile autobusów zostało?'],
   ['Ostatni autobus', 'Przez szyby widzisz, jak pasażerowie dotykają nadgarstków dwoma palcami. Tarcze zamykają przejazd. Za nimi Kiran zdejmuje klamrę z karku.', 'Już nie masz za kim się schować.', 'Poczekam na ostatnie światła.'],
   ['Kiran', '„Odłączony nie mogę chodzić. Ale tego, co teraz zrobię, nikt mi nie przypisze przez pomyłkę”. Kiran podpiera się mieczem. U pasa ma szpulę z nazwiskiem Iny.', 'Oddaj mi tę minutę.', 'Nie musisz wstawać.'],
   ['Zapis', 'Kiran rzuca ci szpulę. Na nagraniu Ina ciągnie za hamulec promu. Jej druga dłoń, wbrew pierwszej, zwalnia blokadę. Na dachu ktoś odpala drugi projektor.', 'Pokaż mi operatora.', 'Puść to wolniej.'],
   ['Deszcz na kliszy', 'Na sąsiednim dachu chłopiec kręci korbką. „Nie pokazują początku”. Zanim straż strąca ekran, widzisz siebie przy pulpicie w sądzie.', 'Kto mnie tam postawił?', 'Jak długo tam siedziałem?'],
   ['Rynna', 'Schodzisz po rynnie do studni. Głos pierwszy raz się myli: „W lewo”. W lewo jest ściana. Pod tynkiem wyczuwasz zamurowane drzwi.', 'Wybiję nowe.', 'Kiedy ostatnio tędy szedłeś?']
  ]],
  ['PRAWO DO BŁĘDU', '#92f0e9', [
   ['Studnia', 'Za cegłami działa drukarka sądowa. Raz na sekundę wypluwa paski z opisem ruchu. Na ostatnim: RONIN PODNOSI PRAWĄ DŁOŃ. Jeszcze jej nie podniosłeś.', 'A teraz?', 'Poczekajmy.'],
   ['Przesunięcie', 'Nadzorcy zbierają papier, zanim trafi do robotników. Na odwrocie instrukcja projektu ECHO: przewidzieć brakującą sekundę między intencją a ruchem protezy.', 'Mogę uderzyć dwa razy.', 'A jeśli zmienię zdanie?'],
   ['Pracownicy jutra', 'Druga zmiana broni przewodu do sądu. Każdy dostaje premię za zgodność z prognozą. Kobieta rozprostowuje dłoń. Z jej paska znika dniówka.', 'Niech potrącą mnie.', 'Mam w kieszeni dwa bilety.'],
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
   ['Protokół', 'Za pulpitem nie ma nikogo. Przemoc: system ma przejąć ciało. Brak przemocy: system ma je zatrzymać. Obie odpowiedzi na starych przyciskach są rozkazem.', 'Ktoś musi wybrać.', 'Brakuje tu miejsca na rękę.'],
   ['Bez kworum', 'Z głośników twój głos sprzed godziny: „Doprowadźcie mnie do wieży. Powiedzcie, że chodzi o zemstę. Na poczuciu winy dochodzę tylko do szpitala”. Pod radą zbiera się port.', 'Dobrze mnie znałem.', 'A wy mogliście odmówić?'],
   ['Dolny brzeg', '„Mogliśmy. Chcieliśmy choć raz usłyszeć siebie w powietrzu”. Chór wskazuje dzwonnicę. Dolny brzeg ciągnie sznur, by wymusić zwrot.', 'Puśćcie!', 'Złapię wasz koniec.'],
   ['Górny brzeg', 'Po drugiej stronie szpital ciągnie w przeciwną stronę. Dopóki serce dzwonu wisi pośrodku, pompy tłoczą powietrze. Na belce siada nietoperz.', 'Unieruchomię dzwon.', 'Słyszę przerwę między pompami.'],
   ['Przeciwwaga', 'Liny pękają. Oba brzegi ruszają ku wieży. W przerwie między wdechami Chór wystukuje dwa uderzenia. Pod skórą odpowiada ci własny puls.', 'To sygnał do ataku.', 'Tak sprawdza się tętno.'],
   ['Pod wieżą', 'Kiran podpiera drzwi mieczem. „Operator czeka. Nie pozwól mu zgasić światła”. Za ostatnim kordonem stoisz przed człowiekiem w masce z twoim podpisem.', 'Zdejmij ją.', 'Znam ten zapach soli.'],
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
  0:'Pod napisem dostrzegasz startą cenę godziny. Znasz już ten charakter pisma.',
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
