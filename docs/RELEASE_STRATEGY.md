# Od grywalnego portu do premiery

**Hipoteza, nie prognoza sprzedaży:** osoby lubiące krótkie gry zręcznościowe na telefonie oraz gracze ćwiczący perfekcyjne starcia zapłacą za kampanię, jeśli klip pokaże różnicę między wygraną siłą i opanowaniem. Największe ryzyko to odbiór jako kolejnej darmowej bijatyki. O wartości musi świadczyć decyzja widoczna w pierwszej minucie.

| Punkt odniesienia | Pytanie porównawcze | Własna odpowiedź |
|---|---|---|
| One Finger Death Punch | Czy cios jest natychmiast zrozumiały? | Kierunek i podpora mają znaczenie także po kontakcie. |
| Sifu | Czy można wygrać dzięki poznaniu rytmu? | Po obronie można zakończyć konflikt bez dobijania. |
| Dead Cells | Czy powtórka daje powód do zmiany stylu? | Ta sama przestrzeń zmienia funkcję po poprzedniej decyzji. |
| INSIDE | Czy bez słów wiadomo, dokąd iść? | Infrastruktura prowadzi wzrok i jednocześnie służy do walki. |

## Co sprzedajemy

Minimum: trzy dopracowane dzielnice, pełny łuk fabularny, 30–45 min pierwszego przejścia jako cel do weryfikacji, minimum dwie znacząco różne drogi, lokalny zapis, wybór technik, powrót do ćwiczeń, PL/EN, dostępność, offline i stabilne audio. Obecne 45 obsad to biblioteka, nie obowiązek publikowania wszystkiego. Ukryj narzędzia deweloperskie w wydaniu. Bez konta, backendu, multiplayera, sklepu z walutą ani obowiązkowego klipu.

Preferowany model: jednorazowy zakup. Publiczny wycinek webowy do wypróbowania. Wariant do porównania: bezpłatny początek i jedna trwała blokada pełnej gry odblokowywana przez zakup w aplikacji, z przywracaniem zakupu. Wymaga dodatkowej karty StoreKit i testów; bez niej zostań przy płatnej aplikacji. Cenę ustal po rozmowach o wartości i porównaniu lokalnych cen w dniu decyzji, nie na podstawie liczby kliknięć.

## Decyzje i pomiar

| Punkt | Próba | Decyzja |
|---|---|---|
| B10 · 5 nowych osób, minimum 3 na telefonie | Bez podpowiadania: pierwsza świadoma parada do 90 s; poproś o powtórzenie jej na życzenie. Po grze zapytaj „Co zmieniło się przez twój ruch?”. | ≥4/5 potrafi powtórzyć paradę, ≥4/5 kończy odcinek bez pomocy, ≥3/5 rozpoznaje skutek i ≥3/5 chce sprawdzić drugi wariant. Inaczej popraw jeden problem i powtórz na nowych osobach. To próba jakościowa. |
| C01 · wykonalność | Dostęp do Maca, aktualnego Xcode, iPhone'ów, konta wydawcy i budżetu. Porównaj PWA i build z lokalną zawartością. | Bez G5 lub wyraźnej wartości aplikacji ponad stronę pozostaw betę webową. Nie deklaruj daty premiery. |
| C07–C08 · TestFlight | Najpierw wewnętrznie 5–10 osób, następnie po zgodzie i wymaganej recenzji dwie zewnętrzne kohorty po ≥20 nowych osób, PL i EN, różne ekrany. Publiczny link dopiero po akceptacji właściciela. | Druga kohorta: ≥80% pierwszego odcinka bez pomocy, ≥70% potrafi opisać wpływ decyzji. Cel ≥99,5% sesji bez awarii przy ≥200 zaobserwowanych sesjach; zero znanych utrat zapisu. Przy mniejszej próbie podaj liczby i rozszerz test, nie ekstrapoluj. |
| C09 · gotowość | G6, sprawdzenie warunków sklepu i próbny scenariusz wsparcia. | Oddzielne zgody właściciela na wysyłkę do recenzji i ręczne wydanie. |

**Metryki:** ukończenia / osoby, które zaczęły; powtórne dobrowolne podejście / osoby, które skończyły; D1 i D7 = odsetek rozpoczynających, którzy grali w następnym lub siódmym dniu kalendarzowym, tylko pełne okna obserwacji. Rozdziel graczy, którzy już przeszli całość. Powód przerwania i chęć polecenia ważniejsze niż dzienny powrót do skończonej historii. Bez przypomnień za nagrodę. Najpierw anonimowa ankieta za zgodą, lokalne liczniki udostępniane dobrowolnie i dostępne raporty TestFlight. Podaj mianownik i brakujące odpowiedzi; żadnych ukrytych identyfikatorów.

**Promocja:** 12 s pionowo: identyczny zamach, dwie reakcje, dwa obrazy następnego miejsca. 30 s poziomo z nieprzerwanym sterowaniem, ciszą windy i finałem bez spoilerów. Trzy zrzuty z telefonu: obrona, przestrzeń, skutek. Powtórka lokalna z podglądem, wyłącznie świadome udostępnienie; próba dnia jako zaproszenie bez publicznego rankingu. Wyłącznie materiały z prawami promocyjnymi.

## Lista wydawcy

Przed C01 i ponownie przy C09 sprawdź bieżące [wytyczne App Review](https://developer.apple.com/app-store/review/guidelines/) (w szczególności minimalną funkcjonalność, kod, płatności i prywatność), [wymagania przesyłania](https://developer.apple.com/news/upcoming-requirements/), [TestFlight](https://developer.apple.com/testflight/) i [deklaracje prywatności](https://developer.apple.com/app-store/app-privacy-details/). To punkty weryfikacji, nie gwarancja akceptacji powłoki.

Ustal identyfikator, podpisy i wersje, zakres systemów, lokalny pakiet, wymagane manifesty prywatności użytych API, uprawnienia, licencje, politykę danych, kontakt i adres wsparcia. Wypełnij ankietę wieku zgodnie z faktyczną przemocą także przy opcjonalnej krwi. Sprawdź nazwę i prawa do marki, ikony, obrazy na wymaganych ekranach, opis PL/EN oraz instrukcję recenzenta bez zdradzania historii publicznie.

Po publikacji: obserwacja awarii, zapisu i audio przez 24/72 h oraz po tygodniu. Przy krytycznej regresji zatrzymaj dalszą dystrybucję, jeśli możliwe i zatwierdzone; przygotuj poprawioną wersję z ostatniego zielonego kodu, **zachowując czytnik nowych zapisów**. Nie zakładaj możliwości cofnięcia zainstalowanej aplikacji. Żadnych automatycznych publikacji.
