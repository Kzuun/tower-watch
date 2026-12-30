# Lagring av framgang på gamemfd.app/towerdefence

Slik snakker spillet med serveren. Alt ligger under `/towerdefence/api/`, så bruk relative adresser: `fetch('api/me')`. Serveren er Workeren `towerdefence-api` (kilde: `server.js`), og dataene ligger i en D1-database i Cloudflare (gratisplanen).

## Det viktigste

- Innlogging huskes i en HttpOnly-informasjonskapsel. Spillet ser den ikke og trenger ikke gjøre noe med den. Den varer i et år og fornyes ved bruk.
- Alle svar er JSON. Feil ser slik ut: `{ "error": "kode" }` med passende HTTP-status.
- POST, PUT og DELETE må ha `Content-Type: application/json`, også uten innhold (send `{}`).
- **Spillet må virke uten serveren.** På claude.ai og inne i andre apper finnes ikke API-et. Svarer ikke `GET api/me` med status 200 og JSON som har `"api": 1`, skal innlogging skjules og alt lagres på enheten som før.
- Service workeren må aldri mellomlagre noe under `/towerdefence/api/`, og må la vanlige sidenavigasjoner dit gå rett til nettet.

## Kall

### `GET api/me`
Hvem er innlogget, og hva er slått på. Svarer alltid 200.

    { "api": 1, "logins": { "guest": true, "google": false }, "player": null }
    { "api": 1, "logins": { "guest": true, "google": true  }, "player": { "id": "k3v9…", "code": true, "google": false, "rev": 7 } }

- `logins.google` er `false` til Google er satt opp. Skjul knappen så lenge.
- `player.id` er en tilfeldig id, ikke hemmelig. Bruk den til å se om framgangen på enheten hører til samme spiller.
- `player.code` og `player.google` sier om spilleren har en kode og en koblet Google-konto. En spiller kan ha begge.
- `player.rev` er versjonen av framgangen på serveren. `0` betyr at ingenting er lagret ennå.

### `POST api/guest`
Lager en ny gjest og logger inn. Kroppen kan ha framgangen fra enheten: `{ "data": { … } }` eller `{}`.

    201 { "code": "K7QM-3XVD-9TBN", "player": { … } }

Koden vises bare her. Serveren lagrer bare et avtrykk av den og kan ikke hente den fram igjen. Vis den tydelig, med en knapp for å kopiere, og ta gjerne vare på den på enheten så spilleren kan se den senere.

### `POST api/login`
`{ "code": "K7QM-3XVD-9TBN" }`. Store og små bokstaver, mellomrom og bindestreker spiller ingen rolle, og O, I og L leses som 0, 1 og 1.

    200 { "player": { … } }        404 { "error": "unknown_code" }

### `POST api/code`
Ny kode for den som er innlogget. Den gamle slutter å virke. Brukes når koden er glemt, eller når en Google-spiller vil ha en kode.

    200 { "code": "…", "player": { … } }

### `GET api/progress`
    200 { "rev": 7, "saved": 1798566000000, "data": { … } }     `data` er null når `rev` er 0

### `PUT api/progress`
`{ "rev": 7, "data": { … } }`, der `rev` er versjonen spillet bygger på (0 første gang).

    200 { "rev": 8 }
    409 { "error": "conflict", "rev": 9, "saved": …, "data": { … } }

Ved 409: slå sammen `data` med det spillet har, og prøv på nytt med den nye `rev`. `data` er `store.prog`, høyst 64 kB.

### `api/google/start` (vanlig navigasjon, ikke fetch)
`location.href = 'api/google/start'`. Google spør, og siden åpnes igjen på `/towerdefence/?login=…`:

- `google`: innlogget
- `linked`: gjesten er koblet til Google-kontoen. Samme spiller, samme framgang, og koden virker fortsatt
- `switched`: Google-kontoen hadde allerede en spiller, og den er nå innlogget. Gjesten finnes fortsatt under koden sin
- `cancelled` eller `failed`: ingenting er endret

Lagre pågående spill før navigasjonen, og fjern `?login=` fra adressen etterpå med `history.replaceState`.

### `POST api/logout`
Logger ut på denne enheten. `200 { "ok": true }`. En gjest uten notert kode kommer ikke inn igjen, så minn om koden først.

### `DELETE api/me`
Sletter spilleren og all framgang for godt. `200 { "ok": true }`. Be om bekreftelse først.

## Feilkoder

| Status | error | Hva spillet gjør |
|---|---|---|
| 400 | `bad_request` | Feil i spillet |
| 401 | `signed_out` | Innloggingen er borte. Fortsett lokalt og tilby innlogging |
| 403 | `bad_origin` | Kall fra et annet nettsted |
| 404 | `unknown_code`, `not_found` | Si at koden ikke finnes |
| 409 | `conflict` | Slå sammen og prøv igjen |
| 413 | `too_big` | Framgangen er over 64 kB |
| 429 | `slow_down` | Vent et minutt |
| 503 | `unavailable` | Databasen svarer ikke, eller dagens gratiskvote er brukt opp. Fortsett lokalt og prøv igjen senere |

## Hvor ofte

Gratisplanen tåler 100 000 kall og 100 000 skrivinger i døgnet for alle spillere til sammen. Lagre når en bølge er slått, når noe er kjøpt og når siden skjules (`visibilitychange`), men høyst hvert 10. sekund. Ved skjuling: bruk `fetch(..., { keepalive: true })`.

## Når to sett med framgang møtes

Etter innlogging: hent `api/progress`. Hører framgangen på enheten til ingen eller til samme `player.id`, slå sammen. Hører den til en annen spiller, bruk serverens og ikke bland dem.

## Personvern

Serveren lagrer en tilfeldig spiller-id, avtrykk av koden, framgangen, tidspunkt, og for Google bare kontoens faste id-nummer. Ikke navn, e-post eller bilde. IP-adressen brukes bare i øyeblikket til å bremse gjetting av koder.
