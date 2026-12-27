# Stick Rush — zasady pracy

Najpierw przeczytaj [stan i ocenę](docs/STATE.md) oraz [budowę](docs/ARCHITECTURE.md). Starsze plany w `docs/archive/` dotyczą silnika, którego już nie ma.

1. **Chroń działającą grę.** Ustal SHA bazy, sprawdź `git status -sb`, przeczytaj ostatni [raport](docs/EXECUTION_LOG.md). Nie włączaj cudzych zmian. Przy kolizji wybierz niezależną kartę. Uruchom testy z [README](README.md#testy) przed edycją. Odróżnij błędy zastane.
2. **Jeden właściciel pliku.** Role: integrator (`index.html`, `sw.js`, scalanie), walka (`brawl.js`, `brawl-gear.js`, `brawl-bot.js`), obraz (`brawl-view.js`, `saga-paint.js`, `figure.js`), fabuła (`saga-story.js`, `saga-more.js`, `lang-en.js`), dźwięk (`*-sound.js`, `saga-music.js`), QA (`tests/`). Przy pracy solo zmieniaj role kolejno.
3. **Najpierw kontrakt i próba porażki.** Zapisz obserwowalną różnicę, scenariusz reprodukcji i budżet. Zachowaj [granice modułów](docs/ARCHITECTURE.md). Nie zmieniaj fizyki dla efektu wizualnego. Nie wprowadzaj frameworka, usług sieciowych, telemetrii, płatnych zasobów ani nowych zależności bez uzasadnienia i zgody.
4. **Mały przyrost.** Gałąź `feature/<id>_<opis>` lub `fix/<id>_<opis>` od ostatniego zielonego SHA, do integracji `feature/stick_rush_<sesja>`, nigdy wprost do `main`. Osobny katalog roboczy na równoległą kartę. Pisz krótkie funkcje (złożoność poznawcza ≤15). Zachowaj bezpośrednie uruchamianie przez HTTP. Przy zmianie plików offline aktualizuj listę i wersję cache raz na integrowany zestaw.
5. **Sprawdź, popraw, zintegruj.** Po zmianie uruchom grę, wykonaj test karty i regresję, obejrzyj efekt w ruchu. Maksymalnie dwie poprawki w budżecie. Integrator przyjmuje jeden zielony przyrost naraz, powtarza bramki na wspólnej gałęzi i zapisuje wynik. Nie deklaruj testów urządzeń na podstawie emulacji.
6. **W razie ryzyka** zatrzymaj kartę, zachowaj osobną gałąź i dowód, pomiń zależne zadania. Po regresji na integracji wycofaj wyłącznie własny commit przez `git revert <sha>` i powtórz testy. Nie kasuj zapisów ani cudzej pracy. Nie przepisuj historii. Bez zgody: bez publikacji, scalania do `main`, wysyłki do sklepów i zmian nieodwracalnych.

Decyduj sam o odwracalnych detalach w granicach karty; w razie remisu wybierz prostsze zachowanie dostępne bez dźwięku. Przy niepewnych prawach, utracie danych lub kosztach zablokuj dany zakres i udokumentuj decyzję.

**Bez spoilerów.** Tylko rola fabularna otwiera `docs/spoilers/` oraz `saga-story.js`, `saga-more.js` i `lang-en.js`, gdy zadanie tego wymaga. Poza tym katalogiem używaj identyfikatorów, także w testach, logach, tytułach, miniaturach i PR. Katalog nie jest kontrolą dostępu. Nie dodawaj materiałów roboczych do aplikacji ani cache.
