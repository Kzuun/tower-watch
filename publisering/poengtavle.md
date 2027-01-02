# Poengtavlene

Spillet har én tavle for hvert brett (bølgene etter at brettet er slått), én for Endeløs vakt og en total. Spillerens egne poeng vises uten noen server. Skal alle se hverandres poeng, trengs det én adresse. Den settes i `SCORES` i `trollvakt/index.html`. Klienten er `trollvakt/board.js`, og `getBoard` i `view.js` bestemmer hva som sendes. Tom adresse slår av fanen «Alle».

Navnet på en tavle er `m`:

- `b_endless`: Endeløs vakt
- id-en til et brett, for eksempel `dalen`, eller `dalen#2` for runde to. Godta `^[a-z]{2,20}(#2)?$`, så nye brett virker uten endringer
- `total`: regnes ut av serveren og kan ikke sendes inn

## Kall

Svarene er JSON. Ligger serveren på et annet domene enn spillet, må den svare med CORS (`Access-Control-Allow-Origin`, og `OPTIONS` med `Content-Type` tillatt).

### `GET <adressen>?m=dalen`

    200 { "m": "dalen", "top": [ { "n": "Ola", "p": 2310, "w": 20, "h": "kriger" }, … ] }

Høyest `p` først, høyst 100. Svaret skal alltid ha med `m`. Mangler den, regner spillet med en eldre server som bare kjenner Endeløs vakt, og sender ikke noe fra de andre brettene.

### `GET <adressen>?m=total`

    200 { "m": "total", "top": [ { "n": "Ola", "w": 84, "c": 7, "p": 9120 }, … ] }

For hver spiller (`who`): `w` er summen av bølgene i det beste forsøket på hvert brett, med Endeløs vakt, `c` er antall brett og `p` summen av poengene. Høyest `w` først, så `p`, høyst 100.

### `POST <adressen>?m=dalen`

    { "n": "Ola", "who": "9f86d081884c7d659a2feaa0c55ad015", "runs": [ { "m": "dalen", "p": 2310, "w": 20, "h": "kriger", "t": "troll", "run": 571395686 }, … ] }
    200 { "m": "dalen", "top": [ …, { "n": "Ola", "p": 2310, "w": 20, "h": "kriger", "me": true } ], "place": 4 }

- `who`: en tilfeldig id for spilleren, 32 heksadesimale tegn. Den virker som et passord, så den skal aldri være med i et svar
- `runs`: 0 til 110 forsøk, fra hvilke som helst brett. Tom liste betyr bare «vis tavlen, og merk raden min»
- `n`: navnet, 1 til 16 tegn. `p`: poeng. `w`: bølger. `h`: helten. `t`: temaet. `run`: id-en til forsøket
- Behold det forsøket med høyest `p` for hvert par av `who` og `m`. Nytt navn gjelder alle radene til spilleren
- Svaret er tavlen i adressen, også når den er `total`. `me` er sett på raden til den som spurte
- Går ett forsøk ikke opp, hopp over det og ta resten

### Uten `m` (eldre utgaver av spillet)

`GET <adressen>` og `POST <adressen>` med `{ "n", "p", "w", "h", "t", "run" }` gjelder Endeløs vakt og skal virke som før. Kommer det samme forsøket (`run`) igjen, gjelder det høyeste tallet, ikke en ny rad. Kommer det senere med `who`, skal den gamle raden få den id-en, ikke bli til to.

## Det serveren må passe på

- Poengene kommer fra nettleseren og kan forfalskes. Avvis det som ikke går opp: `w` er minst 1, og `p` er minst `10 * (1 + 2 + … + w)`. Resten er antall fiender som falt. Regelen er lik for alle brettene. Begrens antall innsendinger per adresse.
- Lagre bare feltene over. Ikke lagre IP-adresser sammen med navnene.
- Navn er synlige for alle, så det bør finnes en måte å fjerne en rad på.
