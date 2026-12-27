// UWAGA: pełna fabuła świata. Testy i logi używają tylko kluczy.
// [solo|we dwóch] wybiera wariant, {0} i {1} to imiona graczy.
// Obok kwestii są polecenia: set flaga wartość, coins n, hp n, xp n, ask [tekst, klucz]…, shop, go miejsce x, end zakończenie.
const SagaStory=(()=>{
 const people={
  ja:['{0}','#ff5a3c','scarf'],mistrz:['Mistrz Jesion','#e8dcc0','beard'],kat:['Kat','#d8464f','hood'],sokol:['Sokolica','#ff7ab8','plume'],
  masz:['Maszynista','#e79a3c','cap'],kowal:['Kowal','#ff8a3c','helm'],wrona:['Wrona','#8f9bff','crow'],cesarz:['Cesarz','#ffd23f','crown'],zbir:['Zbir','#9aa58f','mask'],
  hana:['Hana','#f2a65a','bun'],miko:['Miko','#7fd069','kid'],kupiec:['Handlarz','#c9a0dc','straw'],babcia:['Babcia Oda','#d9c8b4','bun'],opis:['','#fff0c4','']
 }
 const verdict=k=>['ask',['Daruj',k+'dar'],['Złam mu miecz i dumę',k+'gniew']]
 const lines={
  pozar:[['opis','Noc przed świętem jesieni. Na wzgórzu płonie dojo.'],['ja','Dym! Mistrz jest w środku!']],
  pozar2:[['zbir','Żelazny Księżyc pozdrawia. Tu już nie ma czego zbierać.'],['ja','Są jeszcze twoje zęby.']],
  c0boss:[['kat','Spóźnieni uczniowie. Zawsze się jacyś znajdą.'],['ja','Gdzie jest mistrz?!'],['kat','Cesarz kazał spalić dojo. Reszty nie kazał tłumaczyć. Podejdź.']],
  c0half:[['kat','Dobrze uczył… Szkoda, że tylko [ciebie|was].']],
  c0end:[['kat','Dość. Dość… Wygrana.'],['ja','Gdzie go zabraliście?'],['kat','Zabraliśmy? Głupcze. Drzwi były zamknięte. Od środka.'],['ja','…Co?'],['opis','Kat klęczy w popiele. Czeka, co zrobisz.'],verdict('kat')],
  katdar:[['set','kat','dar'],['ja','Wstań. Umiesz trzymać młot. Przyda się do odbudowy.'],['kat','…Nikt mi nigdy nie dał drugiej strony młota.'],['go','rano']],
  katgniew:[['set','kat','gniew'],['set','karta',1],['opis','Trzask. Kat nie krzyczy, tylko patrzy. Czujesz siłę. I coś jeszcze.'],['kat','Tak. Dokładnie tak on chciał.'],['go','rano']],
  rano:[['opis','Świt. Z dojo został zarys na ziemi. Ciała mistrza nie ma.'],['ja','Drzwi zamknięte od środka. Ktoś tu kłamie.'],['ja','Trzy nazwiska padły przy ogniu: Sokolica z dachów, Maszynista ekspresu, Kowal z huty.'],['opis','Świat stoi otworem. Tropy możesz zebrać w dowolnej kolejności. Przy latarniach odpoczywasz i podróżujesz.'],['set','prolog',1]],
  c1start:[['opis','Dachy Dolnego Miasta. Ulewa, neony i ludzie, którzy nie lubią gości.']],
  c1mid:[['zbir','Cesarz płaci złotem za czerwoną szarfę!'],['ja','To niech przyjdzie sam.']],
  c1boss:[['sokol','Wolno [biegasz|biegacie]. Liczyłam na więcej.'],['ja','Kto kazał spalić dojo?'],['sokol','Och. [Ty|Wy] naprawdę nic nie [wiesz|wiecie].']],
  c1half:[['sokol','Uuu. To zabolało. Teraz na poważnie.']],
  c1end:[['sokol','Stop. Masz. Rozkaz Cesarza, własnoręczny. Patrz na pismo, nie na słowa.'],['ja','To „r” z ogonkiem… Przepisywałem je tysiąc razy na lekcjach kaligrafii.'],['opis','TROP: rozkaz spalenia dojo napisała ręka, którą znasz.'],verdict('sokol')],
  sokoldar:[['set','sokol','dar'],['ja','Biegaj dla ludzi. Nie dla niego.'],['sokol','Pierwszy raz ktoś proponuje zamiast płacić. Pomyślę, bohaterze.']],
  sokolgniew:[['set','sokol','gniew'],['set','karta',1],['opis','Kolano nie wytrzymuje. Sokolica nie pobiegnie już tak szybko.'],['sokol','Wiesz, kogo mi teraz przypominasz? Jego.']],
  c2start:[['opis','Nocny ekspres. Sto kilometrów na godzinę, po dachu, pod wiatr.']],
  c2mid:[['masz','Pasażerowie bez biletu proszeni są o opuszczenie pociągu. W biegu.']],
  c2boss:[['masz','Trzydzieści lat bez spóźnienia. Nie zepsujesz mi rozkładu!'],['ja','Kogo wieziesz w pierwszej klasie?'],['masz','Kogoś, kto lubi ciszę!']],
  c2half:[['masz','Więcej węgla! WIĘCEJ!']],
  c2end:[['opis','Przedział pierwszej klasy. Pusty. Na stoliku paruje jaśminowa herbata, filiżanka stoi uchem w lewo.'],['ja','Uchem w lewo. Tak pije tylko jeden człowiek.'],['masz','Jeździ co miesiąc. Od lat. Nikt go nie pilnował. To on pilnował nas.'],['opis','TROP: pasażer nie był więźniem.'],verdict('masz')],
  maszdar:[['set','masz','dar'],['ja','Prowadź pociąg dla ludzi. Bez spóźnień.'],['masz','Bez spóźnień. Słowo kolejarza.']],
  maszgniew:[['set','masz','gniew'],['set','karta',1],['opis','Zegarek kieszonkowy pęka pod butem. Trzydzieści lat milknie.'],['masz','Teraz… już nigdzie… nie zdążę.']],
  c3start:[['opis','Huta. Tu kuje się broń dla całej północy.']],
  c3chase:[['opis','Pęka główna kadź.'],['ja','Lawa. BIEGIEM!']],
  c3boss:[['kowal','Wykułem mu ostrze ze stali, która śpiewa. Wykuję i trumnę.'],['ja','Weź większą miarę. Dla siebie.']],
  c3half:[['kowal','Metal trzeba bić, póki gorący!']],
  c3end:[['kowal','Dobre ręce. Takie same jak u zamawiającego.'],['ja','Co zamówił?'],['kowal','Ostrze i maskę. Na rękojeści kazał zawiązać czerwoną szarfę. „Dla najlepszego ucznia” powiedział.'],['opis','TROP: maska Cesarza i twoja szarfa wyszły z tego samego zamówienia.'],verdict('kowal')],
  kowaldar:[['set','kowal','dar'],['ja','Kuj pługi. Albo gongi. Cokolwiek, co nie krwawi.'],['kowal','Gong… Zawsze chciałem zrobić gong.']],
  kowalgniew:[['set','kowal','gniew'],['set','karta',1],['opis','Młot spada na dłoń kowala. Huta cichnie po raz pierwszy od lat.'],['kowal','Stal się nie skarży. Ale pamięta.']],
  c4start:[['opis','Przełęcz. Śnieg zasypuje ślady, zanim zdążą powstać. Ktoś jednak tu czeka.']],
  c4boss:[['wrona','Stój. Dalej idzie się tylko po mnie.'],['ja','Znam tę postawę. To nasza szkoła!'],['wrona','Była moja, zanim była twoja. Walcz. Muszę wiedzieć, kim [jesteś|jesteście].']],
  c4peace:[['wrona','Stój. Dalej idzie się tylko po mnie.'],['ja','Pismo, herbata, szarfa. Wiem, kim jest Cesarz. I ty też wiesz.'],['wrona','…Darowałeś im. Wszystkim. On tego nie przewidział.'],['ask',['Nie będę z tobą walczyć','c4skip'],['Pokaż, co umiesz','c4fight']]],
  c4fight:[['wrona','Z przyjemnością.']],
  c4half:[['wrona','Lewa stopa. Zawsze ją zostawiasz. Mnie też o to krzyczał.']],
  c4skip:[['set','pokoj',1],['wrona','Dziesięć lat czekałem, aż ktoś to powie.'],['do','c4end']],
  c4end:[['wrona','Byłem pierwszym uczniem. Dziesięć lat temu też płonęło dojo. Też „porwano” mistrza.'],['ja','Spalił je… sam?'],['wrona','Pali za każdym razem. Wierzy, że tylko gniew robi z ucznia mistrza. Ja uciekłem, zanim skończył mnie hartować.'],['wrona','Twierdza jest za mostem. Zbierz wszystkie trzy tropy, wtedy brama nie będzie miała wymówki. Pójdę z [tobą|wami].'],['set','wrona','dar']],
  zamknieta:[['opis','Brama twierdzy. Bez trzech tropów i człowieka, który zna hasło, nikt nie otworzy.']],
  c5start:[['wrona','Hasło brzmi „uczeń to stal”. Gdy otworzą, nie czekaj na zaproszenie.'],['opis','Za tobą stoją ci, którym darowałeś.']],
  c5mid:[['wrona','Drugi dziedziniec! Trzymajcie się blisko!']],
  c5boss:[['opis','Na ostatnim dziedzińcu czekają ci, którzy mają do ciebie rachunek.'],['wrona','Każdy gniew kiedyś wraca do właściciela.']],
  c5end:[['wrona','Schody na szczyt. Dalej [idziesz|idziecie] beze mnie. Ja bym tam nie umiał przestać.'],['ja','A ja?'],['wrona','Sprawdzimy.']],
  c6start:[['cesarz','Czerwona szarfa. Nareszcie.'],['ja','Zdejmij maskę. Znam twoje pismo, herbatę i węzeł na rękojeści.'],['cesarz','Wiesz, a mimo to [przyszedłeś|przyszliście] się bić. Dobrze. Zatem lekcja trwa.']],
  c6half:[['opis','Maska pęka na pół.'],['mistrz','Dojo to drewno. Uczeń to stal. Stali nie hartuje się w cieple domowym.'],['ja','Opłakiwałem cię!'],['mistrz','I zobacz, dokąd [doszedłeś|doszliście]! Pokaż mi wszystko. WSZYSTKO!']],
  c6last:[['mistrz','Jeszcze! Uderz tak, żebym poczuł nienawiść!'],['ja','Uderzę tak, jak mnie uczyłeś. Zanim zacząłeś się bać.']],
  c6end:[['mistrz','…Lewa stopa. Poprawiłeś.'],['opis','Miecz mistrza leży między wami. Obok leży maska. Obie są w zasięgu ręki.'],['ask',['Podaj mu rękę','reka'],['Podnieś maskę','maska']]],
  reka:[['ja','Wracamy do domu, mistrzu.'],['mistrz','Domu nie ma. Spaliłem go.'],['ja','To go odbudujesz. Deska po desce. Ja będę patrzył.'],['do','reka2']],
  rekaD:[['opis','Wiosną na wzgórzu stoi dojo. Kat stawia belki, Sokolica uczy biegać, w południe bije gong Kowala, a ekspres gwiżdże co do minuty.'],['opis','Stary człowiek zamiata schody. Uczniowie nie wiedzą, kim był. Herbatę pije z uchem w lewo.'],['end','dom']],
  rekaM:[['opis','Dojo stoi. Kilka miejsc przy stole zostaje pustych. Wiesz dokładnie, czyje są.'],['opis','Mistrz codziennie nakrywa także dla nich.'],['end','stol']],
  maska:[['opis','Maska jest cieplejsza, niż powinna być żelazna rzecz.'],['mistrz','Nie… Tego jednego miałeś nie umieć.'],['do','maska2']],
  maskaD:[['opis','Trzymasz ją chwilę. Myślisz o tych, którym darowałeś. Potem rzucasz ją w przepaść i długo nie słychać, żeby spadła.'],['end','przepasc']],
  maskaG:[['opis','Dziesięć lat później. Na innym wzgórzu, w innym dojo, śmieją się dzieci.'],['opis','Ktoś w żelaznej masce sprawdza, czy drzwi są zamknięte. Od środka.'],['end','cesarz']],
  hana1:[['hana','Pierogi! Gorące jak… przepraszam. Niezręcznie, po tym pożarze.'],['hana','Pierożek zniknął. Mój kot. Od nocy ognia siedzi gdzieś na dachach i nie schodzi.'],['ask',['Poszukam go','hana1y'],['Może później','cisza']]],
  hana1y:[['set','kotstart',1],['hana','Lubi wysokie półki. Pod neonem. I nie lubi, jak się na niego krzyczy.']],
  hana1b:[['hana','Pierożek dalej na dachach. Drabina jest obok, na prawo.'],['heal']],
  kotfound:[['opis','Kot patrzy na ciebie jak na spóźnionego kelnera, po czym wchodzi ci do kaptura.'],['set','kot',1]],
  hana2:[['hana','PIEROŻEK! Tłuścioszku!'],['set','kot',2],['coins',70],['xp',40],['hana','Widziałam coś tamtej nocy. Mistrz kupił u mnie pierogi. Na wynos. Na drogę. Godzinę przed ogniem.'],['ja','Na drogę?'],['hana','Mówił, że to długa podróż i że wróci po najlepszego.']],
  hana3:[['hana','Dla ciebie zawsze gratis. Pierożek kazał.'],['heal']],
  miko1:[['miko','Ty jesteś z dojo! Naucz mnie kopać!'],['ja','Dojo spłonęło.'],['miko','To naucz mnie nad popiołem. Tata przegrał w Kręgu swój medal. Jest w piwnicy obok. Odbijesz go?'],['set','mikostart',1]],
  miko2:[['miko','Medal! Tata wygrał go z samym… nieważne. Z jakimś facetem w masce.'],['set','medal',2],['hp',30],['xp',50],['miko','Jak odbudujesz dojo, będę pierwszy w kolejce. Obiecaj!']],
  miko3:[['miko','Ćwiczę. Patrz. Hyaa! …Nie patrz jeszcze.']],
  miko9:[['miko','Mistrz Kat mówi, że mam lewą stopę do poprawy.'],['ja','Każdy ma.'],['heal']],
  kupiec:[['kupiec','Towar bez pytań, pytania bez odpowiedzi. Co podać?'],['shop']],
  babcia1:[['babcia','Pamiętam poprzednie dojo. To sprzed dziesięciu lat. Też spłonęło.'],['ja','Poprzednie?'],['babcia','I sprzed dwudziestu. Pechowy ten wasz mistrz. Albo wcale nie.']],
  babcia2:[['babcia','Zbierasz ślady, co? Dobrze. Ślady nie kłamią. Kłamią ci, co je zostawiają.'],['babcia','Na przełęczy siedzi chłopiec z tamtego dojo. Stary już. Czeka na kogoś z szarfą.']],
  babcia3:[['babcia','Ludzie schodzą ci z drogi, widzisz? Tak samo schodzili z drogi tamtemu.'],['babcia','Siłę każdy podniesie. Odłożyć potrafi mało kto.']],
  babcia4:[['babcia','Więc już wiesz. No to pytanie nie brzmi „kto”. Brzmi „co z nim zrobisz”.']],
  krag1:[['kupiec','Krąg. Cztery fale, jedna nagroda. Wejdź na środek, gdy będziesz gotów.']],
  krag2:[['kupiec','Mistrz Kręgu! Na koszt firmy.'],['heal']],
  medal:[['opis','Z haka nad drzwiami zdejmujesz stary medal. Na rewersie wygrawerowano: „Dla syna. Nie hartuj go za mocno”.'],['set','medal',1],['coins',60]],
  katN:[['kat','Belki zniosę sam. Na gwoździe trzeba monet.'],['ja','Czemu mu służyłeś?'],['kat','Bo pierwszy powiedział, że jestem do czegoś potrzebny.']],
  katN2:[['kat','Patrz. Prosto stoi. Pierwsza rzecz, którą zbudowałem.'],['heal']],
  sokolN:[['sokol','Ścigamy się do latarni? Żartuję. Jeszcze byś płakał.'],['sokol','Widziałam go bez maski. Raz. Patrzył na stare dojo i… liczył. Uczniów.'],['heal']],
  maszN:[['masz','Pociągi jeżdżą. Pasażer z pierwszej klasy nie wsiadł. Pierwszy raz od lat.'],['heal']],
  kowalN:[['kowal','Pierwszy gong gotowy. I coś dla ciebie. Owijki ze stali, która nie śpiewa. Mruczy.'],['set','ostrze',1],['hp',20],['xp',60]],
  kowalN2:[['kowal','Słyszysz? BONG. Najlepsza rzecz, jaką zrobiłem.'],['heal']],
  wronaN:[['wrona','Bez trzech tropów brama się nie otworzy. Rozejrzyj się: dachy, ekspres, huta.']],
  wronaN2:[['wrona','Mamy wszystko. Przełęcz, most, brama. Kiedy będziesz gotów, pójdę obok.'],['heal']],
  dojo0:[['opis','Popiół i kontur ścian. Za 60 monet można postawić nowe filary.'],['ask',['Zapłać 60','dojo0y'],['Jeszcze nie','cisza']]],
  dojo0y:[['pay',60,'dojo',1],['hp',25],['opis','Cztery filary. Wyglądają jak obietnica.']],
  dojo1:[['opis','Filary czekają na dach. 120 monet.'],['ask',['Zapłać 120','dojo1y'],['Jeszcze nie','cisza']]],
  dojo1y:[['pay',120,'dojo',2],['hp',30],['opis','Dach. Pierwszy deszcz zostaje na zewnątrz.']],
  dojo2:[['opis','Brakuje mat, gongu i drzwi, które zamykają się od środka i od zewnątrz. 200 monet.'],['ask',['Zapłać 200','dojo2y'],['Jeszcze nie','cisza']]],
  dojo2y:[['pay',200,'dojo',3],['hp',45],['xp',120],['opis','Dojo stoi. Na razie puste. Pachnie żywicą, nie dymem.']],
  dojo3:[['opis','Nowe dojo. Siadasz na progu i przez chwilę nic nie musisz.'],['heal']],
  bieda:[['opis','Za mało monet.']],cisza:[],
  mem1:[['opis','Wyryte nożem: „Dzień 1 po pożarze. Znajdę tych, którzy zabrali mistrza. Mam w sobie tyle gniewu, że nie czuję zimna.” Podpis: W.'],['hp',25]],
  mem2:[['opis','„Dzień 40. Jestem szybszy niż kiedykolwiek. Mistrz byłby dumny. Czemu wszyscy pokonani patrzą na mnie z litością?” W.'],['hp',25]],
  mem3:[['opis','„Dzień 96. Kowal rozpoznał moją szarfę. Powiedział: znowu. Znowu?” W.'],['hp',25]],
  mem4:[['opis','„Dzień 151. Widziałem go. Żyje. Pił herbatę i patrzył w moją stronę, jakby sprawdzał zegarek.” W.'],['hp',25]],
  mem5:[['opis','„Ostatni wpis. Nie wszedłem na szczyt. Bałem się nie jego, tylko tego, że pochwali.” W.'],['hp',25]],
  napad:[['zbir','Kasa, stragan i żadnych bohaterów!'],['ja','Spóźniliście się z tym trzecim.']],napadok:[['hana','Znowu ty! Miasto ma u ciebie dług. Mały, ale brzęczy.'],['coins',35],['xp',25]]
 }
 const goals=w=>{
  const f=w.f,c=['sokol','masz','kowal'].filter(k=>f[k]).length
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
 const traces=w=>[[w.f.kat,'Drzwi dojo były zamknięte od środka.'],[w.f.sokol,'Rozkaz podpalenia napisano znajomym pismem.'],[w.f.masz,'Pasażer pierwszej klasy: jaśminowa herbata, ucho w lewo.'],[w.f.kowal,'Maska i czerwona szarfa z jednego zamówienia.'],[w.f.kot===2,'Mistrz kupił pierogi na drogę godzinę przed pożarem.']].filter(q=>q[0]).map(q=>q[1])
 const endings={dom:['Dom','Wszyscy wrócili. Nawet ci, którzy nie mieli dokąd.'],stol:['Puste miejsca','Przebaczenie przyszło. Nie dla każdego na czas.'],przepasc:['Bez maski','Nikt nie musi wiedzieć, jak długo ją trzymałeś.'],cesarz:['Nowy Cesarz','Lekcja trwa.']}
 const tips={
  base:'A A A bije. Zmieniaj ciosy: A A M albo A M A',launch:'M wybija w górę. Potem Unik i bij w powietrzu',silk:'Szarfa z daleka: stuknij, przyciągnij go i bij',whirl:'Przytrzymaj Szarfę, zakręć wrogiem i puść go w resztę',shield:'Tarczownik blokuje ciosy. Podejdź i złap go: Szarfa',
  heavy:'Osiłek nie drgnie, dopóki nie pęknie jego żółty pasek',boss:'Unikaj czerwonych znaków. Zbij żółty pasek, wtedy boss jest odsłonięty',
  arch:'Nóż można odbić: Unik tuż przed trafieniem',signal:'Uwaga na semafory! Skacz, gdy zobaczysz !',run:'BIEGNIJ W PRAWO!'
 }
 // Names replace the slots; a pair of brackets holds the wording for one or two players.
 function tell(text,names){
  const two=names.length>1
  return text.replace(/\[([^|\]]*)\|([^\]]*)\]/g,(_,a,b)=>two?b:a).replaceAll('{0}',names[0]||'Ty').replaceAll('{1}',names[1]||'')
 }
 return {people,lines,goals,side,traces,endings,tips,tell}
})()
if(typeof module!=='undefined')module.exports=SagaStory
