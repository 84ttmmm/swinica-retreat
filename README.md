# Schronisko na Świnicy

Interaktywna koncepcja schroniska pod szczytem Świnicy (2302 m) w Tatrach, ustawiona na prawdziwym terenie z pomiarów lotniczych.

**[Otwórz model 3D w przeglądarce](https://84ttmmm.github.io/swinica-retreat/)**

![Schronisko i dwa domy na grani](podglad/calosc.jpg)

## Co jest w środku

- model 3D, po którym lata się myszką: dzień, zachód, noc, lato i zima
- główne schronisko z halą, barem, ścianką wspinaczkową i spa pod tarasem
- dwa siostrzane domy z apartamentami, połączone osłoniętym przejściem z wieżą i windą
- przeszklona galeria na lądowisko dla helikopterów
- kolej linowa z Hali Gąsienicowej
- restauracja schowana pod skałą po północnej stronie
- plan sytuacyjny, rzuty, przekrój i wizualizacje wnętrz
- 80-sekundowy [film z drona](film-z-drona.mp4)

![Dwa domy nocą](podglad/noc.jpg)

## Uruchomienie na komputerze

Strona nie wymaga budowania, potrzebny jest tylko prosty serwer plików i internet:

    python -m http.server 8000

Potem otwórz http://localhost:8000. Wszystkie wymiary budynków są w pliku `projekt.js`.

## To wizualizacja, nie projekt budowlany

Wytrzymałości skały, wiatru, śniegu i lawin nikt nie liczył. Świnica leży w Tatrzańskim Parku Narodowym i na granicy ze Słowacją.

## Dane i źródła

- numeryczny model terenu i ortofotomapa: GUGiK
- ortofotomapa strony słowackiej: © GKÚ Bratislava, NLC (CC BY 4.0)
- budynki i koleje: © autorzy OpenStreetMap (ODbL)
- Sentinel-2 cloudless 2016 © EOX, zawiera zmodyfikowane dane Copernicus Sentinel (CC BY 4.0)
- dalekie tło: Terrain Tiles (Mapzen/AWS)
- grafika 3D: three.js

Zrobione z pomocą Claude.
