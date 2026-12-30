# Próba z graczami

Nikt jeszcze nie przeprowadził tej próby. Tabele niżej są puste i wypełnia je prowadzący. Bez spoilerów.

Kolejność: najpierw pięć osób według tabel niżej, żeby znaleźć miejsca, w których gra się zacina. Po poprawkach 10–20 nowych osób według [ostatniej części](#dziesięć-do-dwudziestu-osób). Ta sama osoba nie liczy się dwa razy.

## Zasady

- Pięć osób, które nie widziały gry. Co najmniej dwie nie grają w bijatyki.
- Własny telefon gracza, najlepiej dwa różne iPhone'y i jeden Android. Dźwięk włączony.
- Adres: https://mkubiszewski.github.io/stick-rush/. Na telefonie z wcześniejszą wersją najpierw odśwież stronę i wybierz „Zacznij od nowa”.
- Powiedz tylko: „Zagraj, jak chcesz. Mów na głos, co myślisz”. Nie podpowiadaj sterowania. Na pytanie odpowiedz: „A jak ci się wydaje?”.
- Filmuj ekran i dłonie za zgodą gracza. Nie zapisuj nazwisk.
- 20 minut: 12 minut dowolnej gry, 5 minut meczu online z tobą, 3 minuty pytań.

## Co zapisywać (jeden wiersz na osobę)

| | A | B | C | D | E |
|---|---|---|---|---|---|
| Telefon i przeglądarka | | | | | |
| Sekunda pierwszego własnego użycia szarfy | | | | | |
| Czy przeleciał początek bez pomocy, ile razy spadł w chmury | | | | | |
| Minuta pierwszego uśmiechu i co go wywołało | | | | | |
| Minuta pierwszej irytacji i co ją wywołało | | | | | |
| Gdzie utknął na dłużej niż 20 s | | | | | |
| Czy sam kliknął „Rewanż” albo wrócił do kampanii | | | | | |
| Czy pominął rozmowy i od której | | | | | |

## Pytania na koniec

1. Co przed chwilą zrobiłeś najlepszego? (Szukamy własnej akcji, nie opisu animacji).
2. O czym jest ta historia? Czego chce bohaterka?
3. Którą postać pamiętasz i po czym byś ją rozpoznał?
4. Co cię zdenerwowało?
5. Zagrasz jutro? Dlaczego?

## Telefon

| Sprawdź | Telefon 1 | Telefon 2 |
|---|---|---|
| Pierwsza minuta kampanii i walka w deszczu: płynnie, drobne przycięcia czy szarpie | | |
| Po 10 minutach: ciepły czy gorący, ile procent baterii ubyło | | |
| Czy kciuki zasłaniają akcję, które przyciski są chybiane | | |
| Dźwięk i wibracja w chwili trafienia | | |

## Online, dwa telefony

| Sprawdź | To samo Wi-Fi | Wi-Fi i sieć komórkowa |
|---|---|---|
| Sekundy od „Utwórz pokój” do walki | | |
| Czy ciosy gościa trafiają wtedy, kiedy je widzi | | |
| Zablokuj telefon gościa na 10 s: czy wraca do meczu | | |
| Rewanż i drugi mecz bez ponownego kodu | | |

## Kiedy uznać próbę za udaną

- 4 z 5 osób używa szarfy celowo w pierwszej minucie.
- 3 z 5 w pytaniu 1 opisuje coś, co same zrobiły.
- 3 z 5 samo zaczyna kolejny mecz lub kolejną scenę.
- Nikt nie utknął w tym samym miejscu co ktoś inny.

To progi ustalone przed próbą. Jeśli wynik ich nie spełni, zmień grę, nie progi.

## Dziesięć do dwudziestu osób

### Progi z audytu

Zapisuj tylko to, co naprawdę się stało. Puste pole znaczy „nie sprawdzono”.

| Próg | Jak sprawdzić | Wynik |
|---|---|---|
| 9 z 10 opanowuje podstawy bez pomocy | po trzech minutach: przyciąga, uderza, puszcza się obręczy bez podpowiedzi | |
| 8 z 10 chce jeszcze jednej walki | samo klika „Rewanż” albo „Jeszcze raz” | |
| 7 z 10 pamięta chwilę z kampanii | pytanie następnego dnia, bez naprowadzania | |
| 6 z 10 wraca następnego dnia | bez przypominania | |
| 3 z 10 wysyła grę dalej | link, film albo bieg wysłany z własnej woli | |

Przy większej grupie licz te same proporcje.

### Pytania, na które pomiar nie odpowiedział

Każde wynika z konkretnej wątpliwości po audycie. Prowadzący nie mówi, o co chodzi.

| Wątpliwość | Jak sprawdzić | Co zmienić, jeśli wyjdzie źle | Wynik |
|---|---|---|---|
| Czy znajomość zasad daje przewagę nad wciskaniem | Para rozgrywa mecz. Jednej osobie pokaż Szkołę walki, zagrajcie znowu. Czy wynik się odwraca w co najmniej 7 z 10 par | tempo i kary po pudle | |
| Czy ktoś czuje się zablokowany | Zanotuj każde „nic nie mogę zrobić" i sekundę | granica 170 klatek w `brawl.js` | |
| Gospodarz i gość | Dwa mecze online z zamianą ról, bez mówienia, kto jest kim. „W którym meczu gra była po twojej stronie?" Odpowiedzi powinny rozłożyć się po równo | `Even` w `brawl-net.js` | |
| Czy gospodarz czuje opóźnienie własnych ciosów | „Czy przyciski reagowały tak samo w obu meczach?" | najwyższe opóźnienie w `Even` | |
| Czy kampania na normalnym jest za łatwa | Liczba porażek i zdanie, w którym gracz sam mówi o trudności | `grades` w `saga-cast.js` | |
| Czy nadąża z czytaniem | „Co powiedziała ostatnia osoba?" po trzech scenach w ruchu | czas kwestii w `saga.js` | |
| Czy historia działa | Następnego dnia: „Opowiedz mi ją w trzech zdaniach". Zapisz słowo w słowo | dopiero wtedy ruszać tekst | |
| Czy trudny jest trudny mądrze | Po porażce na trudnym: „Dlaczego przegrałeś?" Dobra odpowiedź to własny błąd, zła to „za mocno biją" | `wits` w `saga-minds.js` | |
| Czy ktoś zauważa, że przeciwnicy znają serię | Czy po napisie „ZNAJĄ TO!" zmienia ruch | próg w `wits` | |
| Czy obręcze pomagają, czy przeszkadzają | Ile razy szarfa rzucona w rywala łapie obręcz wbrew woli gracza | `rings` w `brawl-maps.js` | |
| Dźwięk | Dziesięć minut na głośniku telefonu, potem w słuchawkach. Co męczy, czego nie słychać | miks | |

### Następnego dnia

Napisz tylko: „Dzięki za wczoraj. Pamiętasz coś z gry?". Nie proś o powrót. Zanotuj, czy ktoś zagrał sam z siebie, i co wspomniał jako pierwsze.
