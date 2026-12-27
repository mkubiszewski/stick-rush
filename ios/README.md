# Aplikacja iOS

Cała gra jest w pakiecie, nic nie pobiera kodu. Swift dodaje: trwałą kopię zapisu, haptykę, arkusz udostępniania, pracę z przełącznikiem wyciszenia, ukryty pasek domowy. iOS 16.4+, iPhone poziomo, iPad dowolnie.

## Uruchomienie na telefonie

1. Mac z Xcode 26 lub nowszym. Otwórz `ios/StickRush.xcodeproj`.
2. **Signing & Capabilities → Team**: twoje konto Apple. Jeśli identyfikator jest zajęty, zmień `io.github.mkubiszewski.stickrush`.
3. Podłącz iPhone'a, wybierz go i naciśnij **Run**.

## Wysyłka

Podnieś `MARKETING_VERSION` lub `CURRENT_PROJECT_VERSION`, potem **Product → Archive → Distribute App**. Wymaga płatnego konta Apple Developer. Teksty i obrazy: [docs/store](../docs/store/LISTING.md).

## Kontrola bez Maca

`.github/workflows/ios.yml` przy każdej zmianie w `ios/` buduje wersję Release bez podpisu, a potem uruchamia grę na symulatorach iPhone'a i iPada. Zrzuty i odczyty są w artefakcie `simulator`. Można go też uruchomić ręcznie w zakładce Actions.

`copy-game.sh` kopiuje pliki gry z katalogu głównego do pakietu przy każdym budowaniu.
