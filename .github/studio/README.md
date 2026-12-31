# Stick Rush Studio

## Z telefonu bez kluczy API

1. Połącz Claude Code w chmurze z tym repozytorium i zainstaluj aplikację Claude na GitHubie. W [ustawieniach Codex](https://chatgpt.com/codex/cloud/settings/code-review) włącz automatyczny przegląd PR dla tego repozytorium. Obie usługi korzystają ze swoich limitów.
2. W Claude Code na telefonie podaj jedno zadanie i dopisz „Otwórz PR do main. Monitoruj PR, napraw błędy CI i uzasadnione uwagi z przeglądu. Maksymalnie dwie rundy. Nie scalaj i nie publikuj”. Jeśli recenzja się nie pojawi, wpisz w PR `@codex review`. Sprawdź ręcznie, czy Claude uwzględnił komentarze bota.
3. Studio przy otwarciu, ponownym otwarciu lub aktualizacji PR do main dotyczącego game/ lub plików Studio automatycznie buduje i testuje game/ w chmurze. Ten przebieg zużywa zasoby GitHub Actions i nie wywołuje API modeli.
4. Ruch oglądaj w przebiegu **Motion film**: motion-baseline i motion-candidate to te same sytuacje przed zmianą i po niej ([opis](../../docs/MOTION.md#film)). Artefakty arena-baseline i arena-candidate to Dojo w pięciu rozmiarach ([opis](../../docs/ARENA.md)). W Actions otwórz też przebieg Studio i pobierz evidence-0. Obejrzyj nagranie i cztery zrzuty, przy błędzie sprawdź log. Recenzja kodu nie obejmuje automatycznie nagrania. Sprawdź ruch i sterowanie także na iPhonie.

## Opcjonalny tryb płatny przez API

Dyrektor (model Codex przez OpenAI Responses API) dostaje zadanie, listę plików i cztery zrzuty z Chromium. Wybiera do pięciu plików i przygotowuje brief. Claude przez Messages API dostaje brief oraz kod wybranych plików. Proponuje dosłowne zamiany tekstu. Osobny runner bez kluczy API nakłada zmiany, buduje wersję 2, wykonuje testy Vitest i Playwright oraz nagrywa ekran. Codex porównuje diff, wynik testów, końcówkę logu i kadry przed zmianą i po niej. Film WebM służy do ręcznego oglądania. Recenzent nie słyszy dźwięku i nie mierzy płynności na telefonie.

### Uruchomienie ręczne

1. Po włączeniu tych plików do domyślnej gałęzi otwórz [Actions → Stick Rush Studio](https://github.com/mkubiszewski/stick-rush/actions/workflows/studio.yml). Wybierz **Run workflow**, gałąź **main**, tryb **smoke**. Zużywa minuty Actions. Nie wysyła zapytań do modeli.
2. Do pracy z modelami dodaj w [Settings → Secrets and variables → Actions](https://github.com/mkubiszewski/stick-rush/settings/secrets/actions) dwa sekrety repozytorium o nazwach **OPENAI_API_KEY** i **ANTHROPIC_API_KEY**. Wklej klucze wyłącznie w GitHub Secrets. Włącz limity dla projektu u obu dostawców. Rozliczenia API są osobne. Używaj wydzielonych kluczy z ograniczonym dostępem.
3. W trybie **studio** wybierz jedno zadanie i 1 lub 2 rundy. Przykładowe zadanie to „Popraw kontrast opisu postaci na ekranie wyboru wojownika w stylach CSS, pozostaw wszystkie nazwy i rozmiary przycisków”. Nie wpisuj poufnych informacji. Obejrzyj raport w Summary i artefakty w przebiegu Actions. W razie problemu z uprawnieniami do modelu ustaw zmienne STUDIO_DIRECTOR_MODEL (domyślnie gpt-5.3-codex, wymagane obrazy i JSON Schema) lub STUDIO_BUILDER_MODEL (claude-sonnet-5-6, wymagane wymuszenie narzędzia edit).
4. Przejrzyj PR, nagrania i zmiany w grze na telefonie. Workflow tworzy gałąź feature/studio-… po akceptacji i próbuje otworzyć draft. Jeżeli polityka blokuje tworzenie PR przez GITHUB_TOKEN, w Summary znajdziesz link do porównania gałęzi. Opcja GitHuba „Allow GitHub Actions to create and approve pull requests” nie jest wymagana dla samej gałęzi. Ochrona gałęzi i polityka organizacji mogą też blokować push. Użyj artefaktu proposal-N do odzyskania propozycji.

### Granice trybu płatnego

- Jeden przebieg obejmuje maksymalnie trzy zapytania OpenAI i dwa Anthropic (bez ponawiania). Liczba wywołań nie jest limitem kwotowym. Ponowienie przebiegu może naliczyć nowe opłaty. Kolejne uruchomienie jest ręczne.
- Wyłącznie istniejące pliki .ts i .css z game/src, poza .d.ts. Do 110 000 bajtów kodu na propozycję i 40 zamian tekstu. Poprawki drugiej rundy uwzględniają pierwszą. Nie da się w ten sposób wydać całej gry, dodać assetów czy edytować CI. Klucze są dostępne wyłącznie dla odpowiedniego kroku modelu. Żaden model nie uruchamia powłoki.
- Wykonanie wymaga dostępu do repozytorium i uprawnień uruchamiania Actions. Powierzaj zapis wyłącznie zaufanym osobom. Repozytorium publiczne może udostępniać logi i artefakty. Włączając tryb studio, wysyłasz wymienione dane obu dostawcom API.
- Artefakty evidence-N zawierają log i, jeśli etap uruchomienia gry się udał, obrazy oraz film. Indeks 0 oznacza bazę. review-N zawiera brief lub recenzję. proposal-N zawiera zmienione pliki. Retencja wynosi 7 dni. Po błędzie bazy, odmowie, niejednoznacznej zamianie lub wyczerpaniu rund nie ma zatwierdzonego wyniku. Nie scalaj nieweryfikowanych zmian.
- Bez automatycznego łączenia, wydania ani zapisu do main. Odświeżenie play/ jest osobnym zadaniem po ręcznym przeglądzie. Nie zakładaj, że PR utworzony przez GITHUB_TOKEN uruchomi inne workflowy.
