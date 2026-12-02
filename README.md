# MMX · Mission Phobos

Jeu incrémental 2D, chill, en pixel art pastel : débarquez sur Phobos avec la mission MMX et extrayez toute la lune, tonne après tonne, pour la renvoyer vers la Terre. Une partie dure environ 1 h 30 à 2 h.

**Jouer :** https://karimhx4.github.io/PhobosExploration/

**Android :** l'APK est reconstruit automatiquement à chaque mise à jour et publié dans la release [« apk »](https://github.com/KarimHX4/PhobosExploration/releases/tag/apk) (fichier `MMX-Phobos.apk`).

## Le jeu

- Choisissez votre équipier : **Cassandre** (géologue), **Robin** (scientifique) ou **Karim** (ingénieur). Chacun a ses bonus et sa branche de recherche favorite.
- Touchez le sol pour creuser (maintenir pour creuser en continu).
- Achetez 10 machines, de la foreuse portative au désagrégateur à plasma, et leurs améliorations.
- Utilisez **MIRS**, le spectromètre infrarouge, pour repérer les filons : ils accélèrent toutes les machines et livrent des échantillons (olivine, pyroxène, phyllosilicates, matière organique, basalte martien), avec leurs vraies bandes d'absorption dans la gamme de MIRS (0,9–3,6 µm).
- Recherche en trois branches (Géologie, Équipage, Optique), payée en données et en échantillons.
- Une petite histoire en 7 chapitres, avec intro et fin animées : le décor du camp évolue, et **Technochat**, le sacré de Birmanie clandestin de la mission, sert de fil rouge (il renifle les filons cachés et ronronne quand on le caresse).
- Sauvegarde automatique dans le navigateur, progression hors ligne jusqu'à 2 h.

## Structure

- `index.html` : le jeu complet, en un seul fichier (servi par GitHub Pages).
- `src/core.js` : moteur du jeu (économie, filons, recherche), sans DOM.
- `src/game.js` : rendu pixel art, interface, sons.
- `src/shell.html` : page HTML et styles.
- `src/build.py` : assemble `index.html` à partir de `src/` (`python3 src/build.py` depuis la racine).
- `android/` : enveloppe Android (WebView plein écran qui charge `index.html`), construite par `.github/workflows/android.yml`.
- `src/sim.js` : simulation de parties pour vérifier l'équilibrage (`cd src && node sim.js`).

MMX (Martian Moons eXploration) est une vraie mission de la JAXA vers Phobos, avec l’instrument MIRS fourni par la France ; miner toute la lune est pure fiction.
