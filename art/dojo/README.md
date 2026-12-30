# Stick Rush • Sprint 02A • Ink & Ash × Emberfall

Jesteś reżyserem technicznym gry. Wdróż grafiki z tego katalogu w działającej wersji 2 repozytorium mkubiszewski/stick-rush. Pracuj w chmurze. Pokaż efekt w grze na Dojo. Nie kończ na planie ani makiecie.

## Punkt startu

Przeczytaj AGENTS.md i bieżącą dokumentację. PR #10 został scalony. Zacznij od najnowszego main na osobnej gałęzi feature/stick_rush_dojo_stage. Źródła pobierz z feature/stick_rush_dojo_art z katalogu art/dojo przez git fetch i git archive do tymczasowego katalogu poza repo. Sprawdź sha256sum -c SHA256SUMS. Nie dodawaj katalogu art do gałęzi wdrożeniowej. Zachowaj gałąź źródłową bez zmian. Udokumentuj SHA obu gałęzi. Uruchom testy bazowe, zachowaj kadry i profil przed zmianami.

## Obraz

reference.webp to zatwierdzona wizja końcowa, Dojo-V2.jpg pokazuje warstwy tła bez postaci. preview.html to pomoc do oceny paralaksy, nie kod gry. Do wydania kopiuj tylko manifest ash.json i pięć WebP z assets/ do game/public/assets/. Nie zastępuj ich atrapami.

W centrum ma pozostać jasna mgła. Po lewej ciemna sosna, po prawej płonący klasztor. Najwyższy kontrast należy do postaci. Nie nakładaj filtra sepii na bohaterów. Szarfa ma pozostać najbardziej wyrazistą czerwienią. Nie wypalaj na tle HUD, iskier uderzenia ani postaci.

## Integracja

1. Zweryfikuj game/src/view/{backdrop,view,stage,themes}.ts, sposób przygotowania map i ładowanie zasobów. Zachowaj PixiJS, obecny cykl życia tekstur, pamięć podręczną i obsługę utraty kontekstu. Bez nowych zależności. Wybierz zestaw ash wyłącznie dla decor === 'dojo'. Nie podmieniaj globalnie theme 0. Nie zmieniaj fizyki, hitboxów, losowania, zapisu, sterowania, balansu ani sieci.
2. To zestaw V2. Usuń z planu stare nazwy sky, far, mid, near dla Dojo. Nie podłączaj tych plików do pętli zakładającej pełne tekstury 1920×1080. Dodaj osobny adapter Pixi. assets/ash.json zawiera prostokąty na wspólnym kadrze 1846×852. Odtwórz położenia 1:1, zachowaj proporcje i kanał alfa. Valley i temple rysuj w przestrzeni ekranu z zapasem na panoramę. Pine i banner montuj za zawodnikami przy tylnej krawędzi pomostu. Poruszaj nimi zgodnie z deskami. Nie dopuszczaj do oderwania słupków, przesunięcia tła w pionie razem ze skokiem ani odsłaniania ciętych brzegów. Dopasuj skalę do widocznego pola walki. W razie wąskiego kadru kadruj równomiernie lub przesuń boczne dekoracje do krawędzi. Nie ściskaj słońca. Przy ograniczonym ruchu wyłącz autonomiczne efekty.
3. Geometria Dojo w bazie to podłoga [-400,600,2080,200,S] i ściany przy x=120 oraz 1160. W Stage odczytaj solid. Rysuj ash-deck w świecie, górna krawędź obrazu NIE jest linią stóp. Ta linia leży na y=674 planszy, czyli 34 px od góry tekstury 1846×212. Dla skali s lewy górny punkt desek ma y=floorY-34*s. Użyj tego samego przeliczenia dla punktów styku barierek. Zachowaj dokładną synchronizację z kamerą także przy odrzucie i drganiach. Rozszerz boki pomostu poza pole walki, jeśli trzeba użyj odbitych skrajnych fragmentów drewna bez powtarzania jaskrawych refleksów. Ciemny dół przedłuż pod ekran. Zastąp stary wizualny mur, pozostaw wszystkie interaktywne haki, ściany, pęknięcia i znaki, cienie oraz kolizje. Żadnej maski na stopach. Linia w preview.html służy wyłącznie do kalibracji kompozycji. W grze wyznacza ją symulacja.
4. Sprawdź asynchroniczne przełączanie podgląd → mecz → kolejna arena → Dojo oraz szybkie zmiany map. Zabezpiecz przed spóźnionym wczytaniem tekstury, wyciekiem i czarną klatką. Na błąd ładowania przywróć kompletny poprzedni styl. Zweryfikuj wersjonowanie cache i offline w istniejącym procesie budowania. Nie commituj play/ ani materiałów roboczych.
5. Limit zakresu to arena. Nie przebudowuj jeszcze postaci, HUD, muzyki ani kampanii. Jeśli sylwetki giną na tle, zmień lokalny kontrast tła. Nie dodawaj nowych paneli ani stałego deszczu cząstek.

## Odbiór

- Zbuduj grę, uruchom Vitest, Playwright i oba workflow. Dodaj test wyboru stylu wyłącznie dla Dojo i powrotu do innych map. Przetestuj co najmniej jedną mapę o wspólnym theme 0.
- Nagraj rzeczywisty pojedynek Szarfa kontra Byk, seed 5, Dojo. Wymagaj scene === 'match', phase === 'fight' i potwierdzonego ruchu. Porównaj identyczne klatki przed i po dla 844×390 i 1280×720. Pokaż środek, obie krawędzie, skok, upadek, wstawanie i blok. Sprawdź też 4:3 i najszerszy dostępny kadr. Bez pustych brzegów i podwójnej podłogi.
- Zmierz koszty na tej samej maszynie, p50/p95/p99 czasu klatki, transfer, pamięć tekstur i liczbę tekstur po 10 zmianach areny. Budżet pięciu warstw RGBA8 to około 11,4 MiB przed mipmapami. Porównaj z dotychczasową areną. Przy regresji p95 ponad 10% powtórz pomiar i usuń przyczynę. Wyniku Chromium nie opisuj jako wyniku iPhone’a.
- Dostarcz PR, SHA, linki do nagrań i porównań, wyniki testów, znane ograniczenia. Nie scalaj, nie publikuj, nie rozpoczynaj 02B. Bez płatnych API.

## Zasady odbioru przez reżysera artystycznego

Pracuj do uzyskania działającego wyniku. Nie czekaj na pośrednie decyzje o kolorach ani o implementacji. Wykonaj potrzebne poprawki w granicach AGENTS.md. Zgłoś konkretnie każdy niespełniony warunek. Nie używaj pełnego kadru jako tekstury zastępującej warstwy.

1. Testy przykładu. W katalogu materiałów uruchom check.cjs z Playwright dostępnym przez NODE_PATH wskazujący na game/node_modules. Opcjonalna zmienna CHROME to ścieżka do Chromium. Podgląd ma charakter kompozycyjny. Do gry przenieś zasady kadrowania i kotwiczenia, bez interfejsu podglądu. Przy szerszym ekranie utrzymaj górę słońca w kadrze. Przy 4:3 zachowaj obie barierki i dach płonącej świątyni. Dopuszczalny jest inny kadr podczas zbliżenia i lotu.
2. Wykonaj odpowiedniki testów w grze na 844×390, 1280×720, 1024×768, 936×390, 740×360 dla obu skrajnych położeń i środka. Dodaj pozycje kamery w pionie, maksymalne oddalenie i zbliżenie, odbicie od ściany, hit-stop i zmianę orientacji. Oceniaj też nagrania przy normalnej szybkości i 0,25×. Zbadaj odległość między linią kontaktu desek a rzutem płaszczyzny kolizji w tej samej klatce. Tolerancja 1 piksel CSS. Ten test dotyczy podestu, nie wymusza przyklejenia animowanej stopy w locie.
3. Na ekranie telefonu kontroluj czytelność ciemnej sylwetki Byka przy drzewie i na tle dymu. Sprawdź Szarfę przy czerwonych flagach. Nie pozwól, aby gorący refleks wyglądał jak aktywny hitbox. Jeśli wyciszasz tło, rób to lokalnie. Pokaż blok i mocny cios także bez FX. Przy przełączeniu mapy w czasie ładowania nie może pojawić się stara tekstura. Testuj brak jednej warstwy, offline po aktualizacji i powrót z tła.
4. W raporcie rozdziel automatyczne wyniki, ocenę wizualną i pomiary urządzeń. Podaj link do PR oraz artefaktów nagrań bieżącego SHA. Gdy workflow skończy się niepowodzeniem, przeczytaj log i usuń przyczynę, bez pomijania testów. Nie zgłaszaj gotowości na podstawie samego podglądu HTML.
