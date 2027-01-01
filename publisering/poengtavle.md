# Poengtavle for Endeløs vakt

Spillet viser spillerens egne ti beste forsøk uten noen server. Skal alle se hverandres poeng, trengs det én adresse. Den settes i `SCORES` i `trollvakt/index.html`. Klienten er `trollvakt/board.js`. Tom adresse slår av fanen «Alle».

## Kall

Begge svarer med JSON. Ligger serveren på et annet domene enn spillet, må den svare med CORS (`Access-Control-Allow-Origin`, og `OPTIONS` med `Content-Type` tillatt).

### `GET <adressen>`

    200 { "top": [ { "n": "Ola", "p": 2310, "w": 20, "h": "kriger" }, … ] }

Høyest poeng først, høyst 100.

### `POST <adressen>`

    { "n": "Ola", "p": 2310, "w": 20, "h": "kriger", "t": "troll", "run": 571395686 }
    200 { "top": [ …, { "n": "Ola", "p": 2310, "w": 20, "h": "kriger", "me": true } ], "place": 4 }

- `n`: navnet spilleren har valgt, 1 til 16 tegn. `p`: poeng. `w`: bølger. `h`: helten. `t`: temaet
- `run`: id-en til forsøket. Kommer det samme forsøket igjen, skal det høyeste tallet gjelde, ikke en ny rad
- `me`: sett på raden som hører til den som spurte, så spillet kan utheve den

## Det serveren må passe på

- Poengene kommer fra nettleseren og kan forfalskes. Avvis det som ikke går opp: `p` skal være minst `10 * (1 + 2 + … + w)`, og resten er antall fiender som falt. Begrens antall innsendinger per adresse.
- Lagre bare feltene over. Ikke lagre IP-adresser sammen med navnene.
- Navn er synlige for alle, så det bør finnes en måte å fjerne en rad på.
