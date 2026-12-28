// UWAGA: pełna fabuła świata. Testy i logi używają tylko kluczy.
// [solo|we dwóch] wybiera wariant, {0} i {1} to imiona graczy.
// Obok kwestii są polecenia: set flaga wartość, coins n, hp n, xp n, ask [tekst, klucz]…, shop, go miejsce x, end zakończenie.
const SagaStory=(()=>{
 const people={
  ja:['{0}','#ff5a3c','scarf'],mistrz:['Mistrz Jesion','#e8dcc0','beard'],kat:['Kat','#d8464f','hood'],sokol:['Sokolica','#ff7ab8','plume'],
  masz:['Maszynista','#e79a3c','cap'],kowal:['Kowal','#ff8a3c','helm'],wrona:['Wrona','#8f9bff','crow'],cesarz:['Cesarz','#ffd23f','crown'],zbir:['Zbir','#9aa58f','mask'],
  hana:['Hana','#f2a65a','bun'],miko:['Miko','#7fd069','kid'],tosia:['Tosia','#ffb7a0','bun'],kupiec:['Handlarz','#c9a0dc','straw'],babcia:['Babcia Oda','#d9c8b4','bun'],opis:['','#fff0c4','']
 }
 const verdict=k=>['ask',['Daruj',k+'dar'],['Złam to, na czym stoi',k+'gniew']]
 const lines={
  // The evening before. Only the first scene stops the game, the rest is said over the play.
  wieczor:[['mistrz','Widzisz ten rękaw?'],['mistrz','Złap go. Szarfą.']],
  evHelp:[['miko','Rzuć szarfą! On stoi i czeka!']],
  evGot:[['mistrz','No proszę. I kto teraz kogo trzyma?'],['mistrz','To teraz uciekam. Powoli. Mam kolana.']],
  evFoot0:[['mistrz','Lewa stopa. Znowu została.']],evFoot1:[['mistrz','Ręce ładne. Lewa stopa śpi.']],evFoot2:[['mistrz','Prosiłem o szarfę. I o lewą stopę.']],
  evSpin:[['miko','Teraz przytrzymaj i zakręć mistrzem!'],['mistrz','Miko. Nie.']],evHold:[['miko','Przytrzymaj! Nie puszczaj od razu!']],
  evFly:[['tosia','Mistrz lata.']],evBack:[['mistrz','Miałem plany na te plecy.']],evTired:[['mistrz','Dość. Kolana proszą o przerwę.']],
  evRoof:[['mistrz','Herbata na dachu. Podaj mi szarfę.']],evEaves:[['mistrz','Stań pod okapem i trzymaj mocno.']],evSlip:[['mistrz','Trzymasz czy machasz?']],
  evUp:[['mistrz','Widzisz? Trzymać umiesz.']],evSelf:[['mistrz','Można i tak.']],
  evCup:[['tosia','Odwróć mu kubek. Szarfą. Póki nie patrzy.']],evCup2:[['tosia','Zawsze odwraca.'],['mistrz','Herbata wie, z której strony ma ucho.']],
  evList:[['mistrz','Lista na jutro. Święto samo się nie ugotuje.']],evList2:[['miko','Rozwagi nie sprzedają.'],['mistrz','Dlatego jest na liście.']],
  evKnot:[['mistrz','Szarfa ci wisi. Stój prosto.'],['mistrz','Mój węzeł. Sam się nie rozwiąże.']],
  evPhrase:[['mistrz','Kto trzyma, ten odpowiada.'],['miko','A cała sztuka to puścić w porę! Wiemy!'],['mistrz','…Za często to mówię.']],
  evCount:[['tosia','Sto czternaście… Sto piętnaście…']],evLamp:[['mistrz','Ten jest twój. Trzymaj.']],evNow:[['mistrz','Teraz.']],
  evEarly:[['mistrz','Za wcześnie. Ale leci.']],evLate:[['miko','Puść, bo odlecisz!']],evAlone:[['tosia','Poleciał sam.']],
  evHome:[['miko','Już idziesz? Dopiero zaczynamy!']],
  evBye:[['mistrz','Miko śpi na stojąco. Odprowadź małych do miasta.'],['mistrz','Ja zamknę.']],evLatch:[['opis','Klik.'],['opis','…Klik.'],['tosia','Zawsze dwa razy.']],
  // The summit, said over the edge.
  edPull:[['mistrz','Puść. Pociągnę cię za sobą.']],edNow:[['mistrz','Teraz.']],edWait:[['mistrz','Ładnie stąd widać.']],
  // What people shout in the middle of a fight, depending on what they have heard about you.
  mam_druh:[['wrona','Trzymam. Dziwne uczucie.']],mam_katA:[['kat','Trzymam. Obiema rękami.']],mam_sokolA:[['sokol','Mam cię! Siostra waży więcej.']],mam_maszA:[['masz','Trzymam. Bez opóźnienia.']],mam_kowalA:[['kowal','Trzymam. Jak w imadle.']],
  daruj0:[['zbir','Podobno darujesz. To ja już pójdę.']],daruj1:[['zbir','Słyszałem, że można po prostu przestać.']],strach0:[['zbir','To ta szarfa! W nogi!']],strach1:[['zbir','Widziałem, co zostaje po tobie. Nie ja!']],
  pozar:[['opis','[Wracasz|Wracacie] po ciemku. Na wzgórzu jest za jasno.'],['ja','Mistrz jest w środku.']],
  pozar2:[['zbir','Zamknięte. Święto odwołane.'],['ja','Przepuść.']],
  c0boss:[['kat','Dwanaście domów postawiłem. Za żaden nie zapłacili.'],['kat','Za spalenie tego płacą z góry.'],['ja','Gdzie jest mistrz?']],
  c0half:[['kat','Dobrze uczył… Szkoda, że tylko [ciebie|was].']],
  c0end:[['kat','Dość. Dość… Wygrana.'],['ja','Gdzie go zabraliście?'],['kat','Zabraliśmy? Drzwi były zamknięte. Od środka.'],['ja','…Sam je zamknął.'],['opis','Kat klęczy w popiele. Czeka, co zrobisz.'],verdict('kat')],
  katdar:[['set','kat','dar'],['ja','Wstań. Umiesz trzymać młot. Przyda się do odbudowy.'],['kat','…Nikt mi nigdy nie dał drugiej strony młota.'],['go','rano']],
  katgniew:[['set','kat','gniew'],['set','karta',1],['opis','Trzask. To była ręka, którą trzymał młot.'],['kat','Tak. Dokładnie tak on chciał.'],['go','rano']],
  rano:[['opis','Świt. Z dojo został zarys na ziemi. Mistrza w nim nie ma.'],['opis','W kieszeni lista na święto: ryż, rzodkiew, rozwaga.'],['ja','Klik. Klik. Zamknął od środka. Jak co noc.'],['ja','Kto kazał podpalić? Sokolica z dachów, Maszynista i Kowal coś wiedzą.'],['opis','Kolejność dowolna. Latarnie leczą i przenoszą.'],['set','prolog',1]],
  c1start:[['opis','Dachy Dolnego Miasta. Ulewa, neony i ludzie, którzy nie lubią gości.']],
  c1mid:[['zbir','Cesarz płaci złotem za czerwoną szarfę!'],['ja','Jest zawiązana na stałe.']],
  c1boss:[['sokol','Wolno [biegasz|biegacie]. Moja siostra nie chodzi wcale, a jest szybsza.'],['ja','Kto kazał spalić dojo?'],['sokol','Ktoś, kto płaci jej lekarzowi. Więcej nie pytałam.']],
  c1half:[['sokol','Uuu. To zabolało. Teraz na poważnie.']],
  c1end:[['sokol','Stop. Masz. To rozkaz Cesarza. Patrz na pismo, nie na słowa.'],['ja','„R” z ogonkiem. Mam takie w kieszeni. Na liście zakupów.'],['opis','TROP: rozkaz spalenia dojo napisała ręka, którą znasz.'],verdict('sokol')],
  sokoldar:[['set','sokol','dar'],['ja','Biegaj do siostry. Nie dla niego.'],['sokol','A lekarz?'],['ja','W mieście jest skrzynka na monety. Dorzucę.']],
  sokolgniew:[['set','sokol','gniew'],['set','karta',1],['opis','Kolano nie wytrzymuje.'],['sokol','No to mamy z siostrą po równo.']],
  c2start:[['opis','Nocny ekspres. Sto kilometrów na godzinę, po dachu, pod wiatr.']],
  c2mid:[['masz','Pasażerowie bez biletu proszeni są o opuszczenie pociągu. W biegu.']],
  c2boss:[['masz','Raz w życiu spóźniłem się cztery minuty. Żona już nie czekała.'],['masz','Trzydzieści lat pilnuję, żeby to się nie powtórzyło. Zejdź z dachu!'],['ja','Kogo wieziesz w pierwszej klasie?']],
  c2half:[['masz','Więcej węgla! WIĘCEJ!']],
  c2end:[['opis','Pierwsza klasa. Pusto. Paruje jaśminowa herbata, ucho w lewo.'],['ja','Tosia by mu ją przestawiła.'],['masz','Jeździ co miesiąc. Od lat. Nikt go nie pilnował. To on pilnował nas.'],['opis','TROP: pasażer nie był więźniem.'],verdict('masz')],
  maszdar:[['set','masz','dar'],['ja','Cztery minuty to nie koniec świata.'],['masz','…Cztery minuty. Zapiszę to.']],
  maszgniew:[['set','masz','gniew'],['set','karta',1],['opis','Zegarek pęka pod butem.'],['masz','Teraz już nigdy się nie dowiem, ile się spóźniam.']],
  c3start:[['opis','Huta. Tu kuje się broń dla całej północy.']],
  c3chase:[['opis','Pęka główna kadź.'],['ja','Lawa. BIEGIEM!']],
  c3boss:[['kowal','Kułem dzwony. Potem zdjęli dzwony z wież i kazali kuć miecze.'],['kowal','Jeden klient powiedział „proszę”. Dla niego wykuję wszystko.'],['ja','Nawet trumnę?']],
  c3half:[['kowal','Metal trzeba bić, póki gorący!']],
  c3end:[['kowal','Dobre ręce. Takie same jak u tamtego klienta.'],['ja','Co zamówił?'],['kowal','Ostrze i maskę. Na rękojeści czerwony węzeł. Taki jak twój.'],['opis','TROP: maskę Cesarza i twoją szarfę wiązała ta sama ręka.'],verdict('kowal')],
  kowaldar:[['set','kowal','dar'],['ja','Zrób jeden dzwon. Proszę.'],['kowal','Gong. Zawsze chciałem zrobić gong.']],
  kowalgniew:[['set','kowal','gniew'],['set','karta',1],['opis','Młot spada na dłoń kowala. Huta cichnie po raz pierwszy od lat.'],['kowal','Stal się nie skarży. Ale pamięta.']],
  c4start:[['opis','Przełęcz. Śnieg zasypuje ślady. Jedne są świeże i prowadzą w kółko.']],
  c4boss:[['wrona','Stój. Dalej idzie się tylko po mnie.'],['ja','Znam tę postawę. To nasza szkoła!'],['wrona','Była moja, zanim była twoja. Walcz. Muszę wiedzieć, kim [jesteś|jesteście].']],
  c4peace:[['wrona','Stój. Dalej idzie się tylko po mnie.'],['ja','Pismo, herbata, szarfa. Wiem, kim jest Cesarz. I ty też wiesz.'],['wrona','…Darowałeś im. Wszystkim. On tego nie przewidział.'],['ask',['Nie będę z tobą walczyć','c4skip'],['Pokaż, co umiesz','c4fight']]],
  c4fight:[['wrona','Z przyjemnością.']],
  c4half:[['wrona','Lewa stopa. Mnie też o nią męczył.']],
  c4skip:[['set','pokoj',1],['wrona','Tu jeszcze nikt nie przyszedł z pustymi rękami.'],['do','c4end']],
  c4end:[['wrona','Byłem pierwszym uczniem. Moje dojo też spłonęło. Mistrza też „porwano”.'],['ja','Spalił je… sam?'],['wrona','Wierzy, że bez gniewu nie przeżyjemy. Uciekłem oknem. Nikogo nie zawołałem.'],['wrona','Kto trzyma, ten odpowiada. Tylko tyle mi powiedział.'],['ja','A druga połowa? Puścić w porę.'],['wrona','…Tego mi nie mówił.'],['wrona','Zbierz trzy tropy, wtedy brama nie będzie miała wymówki. Pójdę z [tobą|wami].'],['set','wrona','dar']],
  zamknieta:[['opis','Brama twierdzy. Bez trzech tropów i człowieka, który zna hasło, nikt nie otworzy.']],
  c5start:[['wrona','Hasło brzmi „kto trzyma, ten rządzi”.'],['ja','To nie tak szło.'],['wrona','Wiem. Sam je poprawił.']],
  c5mid:[['wrona','Drugi dziedziniec! Trzymajcie się blisko!']],
  c5boss:[['opis','Na ostatnim dziedzińcu czekają ci, którzy mają z tobą rachunki.'],['wrona','Tych akurat nie ja zapraszałem.']],
  c5end:[['wrona','Schody na szczyt. Dalej [idziesz|idziecie] beze mnie.'],['ja','Boisz się go?'],['wrona','Że mnie pochwali.']],
  c6start:[['cesarz','Dobry węzeł. Trzyma się.'],['ja','Twój. Zdejmij maskę, herbata stygnie.'],['cesarz','Wiesz, a mimo to [jesteś|jesteście]. Zatem lekcja trwa.']],
  c6half:[['opis','Maska pęka na pół.'],['mistrz','Kiedyś i tak mnie zabraknie. Chciałem, żeby to było już za tobą.'],['ja','Była lista zakupów! Były dzieci!'],['mistrz','A masz siłę. Pokaż mi ją. Całą!']],
  c6last:[['mistrz','Kto trzyma, ten rządzi!'],['ja','Odpowiada. Kto trzyma, ten odpowiada.']],
  c6end:[['mistrz','…Lewa stopa. Nareszcie.'],['ja','Wstań. Zimno tu.'],['edge']],
  reka:[['mistrz','Kazałem ci puścić.'],['ja','Kiepsko słucham. Wracamy do domu.'],['mistrz','Domu nie ma. Spaliłem go.'],['ja','To go postawisz. Deska po desce.'],['do','reka2']],
  rekaD:[['show','dom']],
  rekaM:[['show','stol']],
  maska:[['opis','Szarfa jest lekka. Dopiero teraz czuć, ile ważyła.'],['mask']],
  maskaC:[['opis','Cieplejsza, niż powinna być żelazna rzecz.']],
  // The last pictures. As few words as they can bear.
  epDom1:[['opis','Wiosna. W południe gong.']],epDom2:[['tosia','Znowu odwrócił.']],epDom3:[['mistrz','Zamkniesz?']],epKlik:[['opis','Klik.']],epKlik2:[['opis','Klik.'],['opis','…Klik.']],
  epStol1:[['mistrz','Siadaj.']],epStol2:[['tosia','A te puste?'],['mistrz','Też nakryte.']],
  epPrz1:[['tosia','Jeden więcej.']],epPrz2:[['sokol','Znalazłam. Cała.']],
  epCes1:[['cesarz','Widzisz ten rękaw?'],['dzieci','Złapię!']],
  epLan1:[['mistrz','Czternaście. Więcej nie będzie.']],epLan2:[['miko','A gdzie zasuwa?'],['mistrz','Nie ma.']],
  hana1:[['hana','Pierogi! Gorące jak… przepraszam. Niezręcznie, po tym pożarze.'],['hana','Pierożek zniknął. Mój kot. Od nocy ognia siedzi gdzieś na dachach i nie schodzi.'],['ask',['Poszukam go','hana1y'],['Może później','cisza']]],
  hana1y:[['set','kotstart',1],['hana','Lubi wysokie półki. Pod neonem. I nie lubi, jak się na niego krzyczy.']],
  hana1b:[['hana','Pierożek dalej na dachach. Drabina jest obok, na prawo.'],['heal']],
  kotfound:[['opis','Kot patrzy na ciebie jak na spóźnionego kelnera, po czym wchodzi ci do kaptura.'],['set','kot',1]],
  hana2:[['hana','PIEROŻEK! Tłuścioszku!'],['set','kot',2],['coins',70],['xp',40],['hana','Mistrz kupił u mnie pierogi. Na wynos. Na drogę. Godzinę przed ogniem.'],['ja','Na drogę? Mnie dał listę na święto.'],['hana','Mówił, że to długa podróż. I że wróci po najlepszego.']],
  hana3:[['hana','Dla ciebie zawsze gratis. Pierożek kazał.'],['heal']],
  miko1:[['miko','Nie było święta. Czekaliśmy do rana.'],['ja','Dojo spłonęło, Miko.'],['miko','To ucz mnie nad popiołem. Tylko najpierw medal taty. Przegrał go w Kręgu.'],['miko','W piwnicy obok. Odbijesz?'],['set','mikostart',1]],
  miko2:[['miko','Medal! Tata wygrał go z samym… nieważne. Z jakimś facetem w masce.'],['set','medal',2],['hp',30],['xp',50],['miko','Jak odbudujesz dojo, będę pierwszy w kolejce. Obiecaj!']],
  miko3:[['miko','Tosia dalej liczy lampiony. Mówi, że jeden wrócił.'],['miko','Ćwiczę. Patrz. Hyaa! …Nie patrz jeszcze.']],
  miko9:[['miko','Mistrz Kat mówi, że mam lewą stopę do poprawy.'],['ja','Każdy ma.'],['heal']],
  kupiec:[['kupiec','Towar bez pytań, pytania bez odpowiedzi. Co podać?'],['shop']],
  babcia1:[['babcia','Pamiętam poprzednie dojo. To sprzed dziesięciu lat. Też spłonęło.'],['ja','Poprzednie?'],['babcia','I sprzed dwudziestu. Pechowy ten wasz mistrz. Albo wcale nie.']],
  babcia2:[['babcia','Zbierasz ślady, co? Dobrze. Ślady nie kłamią. Kłamią ci, co je zostawiają.'],['babcia','Na przełęczy siedzi chłopiec z tamtego dojo. Stary już. Czeka na kogoś z szarfą.']],
  babcia3:[['babcia','Ludzie schodzą ci z drogi, widzisz? Tamtemu też schodzili.'],['babcia','Najpierw myślał, że to szacunek.']],
  babcia4:[['babcia','Więc już wiesz. Mój boże, jak on się bał, że was nie nauczy.']],
  krag1:[['kupiec','Krąg. Cztery fale, jedna nagroda. Wejdź na środek, gdy będziesz gotów.']],
  krag2:[['kupiec','Mistrz Kręgu! Na koszt firmy.'],['heal']],
  medal:[['opis','Z haka nad drzwiami zdejmujesz stary medal. Na rewersie wygrawerowano: „Dla syna. Nie hartuj go za mocno”.'],['set','medal',1],['coins',60]],
  katN:[['kat','Belki zniosę sam. Na gwoździe trzeba monet.'],['ja','Czemu mu służyłeś?'],['kat','Bo zapłacił. A potem zapytał, jak mam na imię.']],
  katN2:[['kat','Patrz. Prosto stoi. Trzynasty mój dom. Tego nikt nie spali.'],['heal']],
  sokolN:[['sokol','Siostra pyta, czy to ty jesteś od lampionów. Powiedziałam, że tak.'],['sokol','Widziałam go raz bez maski. Patrzył na stare dojo i liczył. Uczniów.'],['heal']],
  maszN:[['masz','Wczoraj spóźniliśmy się minutę. Nikt nie umarł. Zapisałem to.'],['masz','Pasażer z pierwszej klasy nie wsiadł. Pierwszy raz od lat.'],['heal']],
  kowalN:[['kowal','Pierwszy gong gotowy. A to dla ciebie. Owijki ze stali. Mruczy.'],['set','ostrze',1],['hp',20],['xp',60]],
  kowalN2:[['kowal','Słyszysz? BONG. Najlepsza rzecz, jaką zrobiłem.'],['heal']],
  wronaN:[['wrona','Bez trzech tropów brama się nie otworzy. Rozejrzyj się: dachy, ekspres, huta.']],
  wronaN2:[['wrona','Mamy wszystko. Przełęcz, most, brama. Kiedy będziesz gotów, pójdę obok.'],['heal']],
  dojo0:[['opis','Popiół i kontur ścian. Za 60 monet można postawić nowe filary.'],['ask',['Zapłać 60','dojo0y'],['Jeszcze nie','cisza']]],
  dojo0y:[['pay',60,'dojo',1],['hp',25],['opis','Cztery filary. Wyglądają jak obietnica.']],
  dojo1:[['opis','Filary czekają na dach. 120 monet.'],['ask',['Zapłać 120','dojo1y'],['Jeszcze nie','cisza']]],
  dojo1y:[['pay',120,'dojo',2],['hp',30],['opis','Dach. Pierwszy deszcz zostaje na zewnątrz.']],
  dojo2:[['opis','Brakuje mat, gongu i drzwi, które da się otworzyć z obu stron. 200 monet.'],['ask',['Zapłać 200','dojo2y'],['Jeszcze nie','cisza']]],
  dojo2y:[['pay',200,'dojo',3],['hp',45],['xp',120],['opis','Dojo stoi. Pachnie żywicą, nie dymem. Zasuwa robi klik. Raz.']],
  dojo3:[['opis','Nowe dojo. Siadasz na progu i przez chwilę nic nie musisz.'],['heal']],
  bieda:[['opis','Za mało monet.']],cisza:[],
  mem1:[['opis','„Dzień 1 po pożarze. Znajdę tych, którzy zabrali mistrza. Nie czuję zimna.” Podpis: W.'],['hp',25]],
  mem2:[['opis','„Dzień 40. Czemu wszyscy pokonani patrzą na mnie z litością?” W.'],['hp',25]],
  mem3:[['opis','„Dzień 96. Kowal rozpoznał moją szarfę. Powiedział: znowu. Znowu?” W.'],['hp',25]],
  mem4:[['opis','„Dzień 151. Widziałem go. Żyje. Pił herbatę i patrzył na zegarek.” W.'],['hp',25]],
  mem5:[['opis','„Ostatni wpis. Stoję pod szczytem. Nie jego się boję. Boję się, że pochwali.” W.'],['hp',25]],
  // Things that were there before you.
  lod:[['opis','Pod lodem świecą lampiony. Doleciały aż tutaj.'],['opis','Nikt nic nie mówi. Śnieg też nie.']],
  napis:[['opis','Nad bramą wykuto: „Kto trzyma, ten rządzi”. Każde „r” ma ogonek.'],['ja','Brakuje drugiej połowy.']],
  sznur1:[['opis','Dzieci wieszają tu lampion za każdego, z kim walczysz. Palą się ci, którzy mogą przyjść.']],
  sznur2:[['opis','Dzieci wieszają tu lampion za każdego, z kim walczysz.'],['opis','Ciemnych nikt nie zdejmuje. Tosia pytała dlaczego. Nikt nie umiał powiedzieć.']],
  napad:[['zbir','Kasa, stragan i żadnych bohaterów!'],['ja','Spóźniliście się z tym trzecim.']],napadok:[['hana','Znowu ty! Miasto ma u ciebie dług. Mały, ale brzęczy.'],['coins',35],['xp',25]]
 }
 const goals=w=>{
  const f=w.f,c=['sokol','masz','kowal'].filter(k=>f[k]).length
  if(w.at==='wieczor')return ['Wieczór przed świętem','pozar']
  if(!f.prolog)return ['Dotrzyj do mistrza w płonącym dojo','pozar']
  if(c<3)return [`Zbierz tropy ${c}/3: `+[!f.sokol&&'dachy',!f.masz&&'nocny ekspres',!f.kowal&&'huta'].filter(Boolean).join(', '),!f.sokol?'dachy':!f.masz?'ekspres':'huta']
  if(!f['przelecz.2'])return ['Znajdź człowieka na Białej przełęczy','przelecz']
  if(!f['twierdza.3'])return ['Zdobądź Żelazną twierdzę','twierdza']
  return f.koniec?['Świat jest twój. Zajrzyj do dojo','wzgorze']:['Wejdź na szczyt','szczyt']
 }
 const side=w=>[
  [w.f.kotstart,w.f.kot===2,'Kot Hany',w.f.kot?'Zanieś kota Hanie w Dolnym Mieście':'Szukaj wysoko na dachach, pod neonem'],
  [w.f.mikostart||w.f.medal,w.f.medal===2,'Medal z Kręgu',w.f.medal?'Oddaj medal Mikowi':'Wygraj cztery fale w piwnicy miasta'],
  [w.f.prolog,w.f.dojo===3,'Odbudowa dojo','Etap '+((w.f.dojo||0)+1)+' z 3. Potrzeba monet, miejsce na wzgórzu'],
  [['mem1','mem2','mem3','mem4','mem5'].some((_,i)=>w.f['m'+(i+1)]),[1,2,3,4,5].every(i=>w.f['m'+i]),'Dziennik W.','Znalezione zapiski: '+[1,2,3,4,5].filter(i=>w.f['m'+i]).length+' z 5. Szukaj kapliczek na półkach']
 ].filter(q=>q[0]).map(([,done,title,text])=>({done,title,text}))
 const traces=w=>[[w.f.kat,'Drzwi dojo były zamknięte od środka.'],[w.f.sokol,'Rozkaz podpalenia napisano znajomym pismem.'],[w.f.masz,'Pasażer pierwszej klasy: jaśminowa herbata, ucho w lewo.'],[w.f.kowal,'Maska Cesarza i twoja szarfa: ten sam węzeł.'],[w.f.kot===2,'Mistrz kupił pierogi na drogę godzinę przed pożarem.']].filter(q=>q[0]).map(q=>q[1])
 const endings={dom:['Dom','Wszyscy wrócili. Nawet ci, którzy nie mieli dokąd.'],stol:['Puste miejsca','Przebaczenie przyszło. Nie dla każdego na czas.'],przepasc:['W porę','Nauczył cię trzymać. I tego drugiego.'],cesarz:['Nowy Cesarz','Lekcja trwa.']}
 const tips={
  base:'A A A bije. Zmieniaj ciosy: A A M albo A M A',launch:'M wybija w górę. Potem Unik i bij w powietrzu',silk:'Szarfa z daleka: stuknij, przyciągnij go i bij',whirl:'Przytrzymaj Szarfę, zakręć wrogiem i puść go w resztę',ring:'Obręcz: przytrzymaj Szarfę, puść w locie',shield:'Tarczownik blokuje ciosy. Podejdź i złap go: Szarfa',
  heavy:'Osiłek nie drgnie, dopóki nie pęknie jego żółty pasek',boss:'Unikaj czerwonych znaków. Zbij żółty pasek, wtedy boss jest odsłonięty',
  arch:'Nóż można odbić: Unik tuż przed trafieniem',signal:'Uwaga na semafory! Skacz, gdy zobaczysz !',run:'BIEGNIJ W PRAWO!',
  wind:'Wiatr niesie rzuconych. Kręć i puszczaj z podmuchem',cargo:'Rzuć kogoś w słup z ładunkiem. Potem się odsuń',ladle:'Rzuć kogoś w słup pod kadzią. Potem się odsuń',tree:'Rzuć kogoś w ośnieżone drzewo. Śnieg spadnie na wszystkich',drum:'Rzuć kogoś w bęben. Straż na chwilę zgłupieje',bamboo:'Rzuć kogoś w napięty bambus. Odda z nawiązką'
 }
 // Names replace the slots; a pair of brackets holds the wording for one or two players.
 function tell(text,names){
  const two=names.length>1
  return text.replace(/\[([^|\]]*)\|([^\]]*)\]/g,(_,a,b)=>two?b:a).replaceAll('{0}',names[0]||'Ty').replaceAll('{1}',names[1]||'')
 }
 return {people,lines,goals,side,traces,endings,tips,tell}
})()
if(typeof module!=='undefined')module.exports=SagaStory
