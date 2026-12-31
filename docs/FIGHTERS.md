# Szarfa i Byk · Ink & Ash × Emberfall

Od góry Dojo z #11, ten sam moment w 02B i ciężkie trafienie. Chromium 844 × 390, ukryty HUD.

![Porównanie](arena/fighters.jpg)

W pojedynku dwóch osób granica zbliżenia kamery zmienia się z 330 na 300 jednostek na niskim ekranie i z 410 na 370 na wyższym. Kamera nadal oddala się przy rozdzieleniu zawodników. Zmiana dotyczy wszystkich aren pojedynku. W Dojo Byk dostaje silniejsze światło na krawędzi. Luźna czerwona szarfa jest szersza, dłuższa i wolniej opada. Linka w akcji nadal łączy dłoń z celem. Bez ingerencji w symulację, kolizje, czas ataków, zapis lub protokół.

## Stroje 0–9

Czytaj wierszami od lewej. Baza, brąz ze szwami, niebieskie fale, jasna krata, płomienie, gwiazdy, jasne futro, złote łuski, czarny ze złotymi paskami i czerwony z plecionką. Wzory na małym ekranie bywają subtelne, szczególnie brąz na Byku. Barwione są tułów, pas, poły, buty, górna część nóg i naramiennik. Twarze, maska, ręce, dolne owijki i barwa szarfy pozostają rozpoznawalne. Warianty dzielą krój i mapę stawów.

![Dziesięć zestawów w grze](arena/outfits.jpg)

## Odtworzenie

- Źródła graficzne i pack.cjs są w art/fighters przy [9835a12](https://github.com/mkubiszewski/stick-rush/tree/9835a1261d3495870892e3b76dc45056023c44d2/art/fighters). Odtwarzaj je poza aplikacją zgodnie z tamtejszym README. Od PR #13 źródła są także w głównym repozytorium. Pozostaw je poza pakietem aplikacji.
- W game/public/assets pary fighter-scarf i fighter-bull (WebP i JSON) są wejściem dla generatora. Przy zwykłej przebudowie zachowaj te cztery pliki. Po npm ci uruchom w game polecenie `npm run assets -- wardrobe`. Generator pozostałych postaci nadal korzysta z SVG. Test painted porównuje maski alfa, granice pól i różnice na torsie.
- Po `npm run build` i `npm test` wykonaj `npm run e2e`. Z katalogu głównego uruchom `node .github/studio/arena.cjs game arena` i `node .github/studio/capture.cjs game motion`. Potrzebny Chromium i enkoder Playwright. Scenariusz scarfCast sprawdza wizualnie przejście od luźnej szarfy do chwytu.

## Budżet i sprawdzenie

Łącznie dwa pliki bazowe rosną z 296 544 do 996 790 bajtów. Łącznie z dziewięcioma wariantami każdej postaci to 7 262 710 zamiast 3 083 670 bajtów. Warianty są pobierane przy użyciu. Po rozpakowaniu do RGBA8 jedna para nadal wymaga 12 MiB przed mipmapami i narzutem silnika. To wyliczenie rozmiaru tekstur, nie pomiar całej pamięci GPU.

Chromium z programowym WebGL. Na pięciu rozmiarach 70 ujęć zachowało zaokrąglone pozycje obu ciał z #11. Maksymalne odchylenie podłoża wyniosło 0 px. Cztery pary z HUD sprawdzono w 844 × 390. Powtórne generowanie dało identyczne sumy SHA-256 dla wszystkich dwudziestu plików. Przy zmianie wersji na tym samym originie zweryfikowano rozmiary obu plików offline po przejęciu kontroli przez nowy service worker. Przed wydaniem sprawdzić płynność, pracę kamery pod palcami i czytelność gestów na fizycznym iPhonie.
