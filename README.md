# Road to Burrows

Workout-app voor een vriendengroep, gebouwd uit het Excel-schema "Road to Burrows".

- Kies een workout (Dag 1/2/3) en vul de oefeningen één voor één in, gemaakt voor de telefoon.
- Voortgang per oefening met de Excel-logica:
  - **Max. 8 reps**: zwaarste set met minstens 8 reps.
  - **Max. 2×8**: hoogste gewicht waarmee je in minstens twee sets 8 reps haalde.
- Doelen (1×8 of 2×8 op een gewicht), vrienden volgen en opmerkingen sturen.
- Gevangenisthema met een foto- en quoteplek voor de groep.

## Draaien

`index.html` is één bestand en draait als Claude-artifact. Het gebruikt `window.claude.use("db" | "user" | "assets")` voor gedeelde opslag, dus buiten claude.ai werkt het niet zonder mock.

Lokaal testen met nepdata:

```sh
cd test
python -m http.server 8766
# open http://127.0.0.1:8766/index.html
```

`test/index.html` is `index.html` met `mock.js` ervoor geladen (een in-memory database in localStorage).
