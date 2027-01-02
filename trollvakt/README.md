# Towerheim

Lett tower defence uten avhengigheter og uten bildefiler. Åpne `index.html` i en nettleser.

Spillet het tidligere Tower Watch (Trollvakt). Navnet spilleren ser, er `NAME` i `text.js`, `<title>` i `index.html` og `name` i `manifest.webmanifest`. De gamle navnene står igjen i nettadressen, lagringsnøklene og `TowerWatch.mount`. Ikke bytt nøklene, for da mister spillerne framgangen.

- `engine.js`: regler, tall, bølger og baner. Bruker ikke skjermen, og kan kjøres i Node.
- `feats.js`: achievements, utstyr til heltene og opplåsing med medaljer. Bare data og regning, uten DOM.
- `towers-text.js`: navn, roller og oppgraderinger for de 16 nyeste tårnene, og teksten til tårnvalget og barnemodus.
- `text.js`: all tekst på engelsk og norsk, og navnene i hvert tema.
- `art.js`: alle tegninger for de fire temaene, laget med kode.
- `art-towers.js` og `models-towers.js`: de 16 nyeste tårnene som tegning og 3D-modell, med skudd og det de legger på veien.
- `deck.js`: tårnvalget, siden med alle tårnene og barnemodus.
- `view.js` og `style.css`: skjerm, trykk, menyer, lyd og lagring.
- `pics.js`: bildene til talentene, egenskapene og kreftene til heltene, satt sammen av små SVG-deler. Nytt talent: legg bildet i `PICS`
- `sound.js`: alle lydene (`FX`, egne for sci-fi i `SCI`) og musikken (`TUNE`, én låt per tema), laget med WebAudio mens de spilles. Uten filen er spillet stille
- `fonts/`: skriftene og lisensen deres (OFL). Spillet henter ingen skrifter fra andre nettsteder.
- `account.js`: innlogging og lagring på nett, brukt av `index.html` når serveren i `publisering/lagring-api.md` finnes.
- `modes.js`: dagens utfordring, ekspedisjoner, koder til egne brett, treningsplassen og leksikonet. Bare data og regning, uten DOM.
- `screens.js`: skjermene utenom kampen (spillmoduser, landsby, leksikon, troférom, treningsplass og brettbygger)
- `village.js`: tegningen av landsbyen
- `board.js`: henter og sender til poengtavlene (hvert brett, Endeløs vakt og total), når `SCORES` i `index.html` har en adresse. Kallene står i `publisering/poengtavle.md`
- `manifest.webmanifest`, `sw.js` og ikonene: installering på telefonen og spilling uten nett. `sw.js` skal aldri røre `api/`.
- `sim.js`: `node sim.js` sjekker balansen, se under.

Temaene deler regler. Et nytt tema trenger navn i `text.js`, tegninger i `art.js` (`LAND`, `BASE`, `TOWER`, `FOE`) og farger i `style.css`.

## Tårnene og tårnvalget

24 tårn. De åtte første (`FIRST`) låses opp i treet, resten (`MORE` i `engine.js`) er gratis når brettet i `open` er slått. Før runden tar spilleren med seg 6, 7 eller 8 tårn (`SLOTS`). `suggest` velger etter fiendene på brettet til spilleren velger selv, og valget ligger i `prog.deck`. Dagens utfordring har de samme åtte for alle, og en ekspedisjon beholder valget hele veien.

De nye tårnene har fem oppgraderinger hver (`EXTRA`) på siden «Tårn», utenfor treet, så den legendariske noden fortsatt bare krever treet.

Nytt tårn: tall i `TOWERS` og `MORE`, spesialisering i `SPECS`, fiender det passer mot i `GOOD`, tekst i `towers-text.js`, og figur i `art-towers.js` og `models-towers.js` for alle fire temaer. Flytt aldri rekkefølgen.

## Barnemodus

Bryter på startskjermen (`kid` i lageret). Fem ferdigvalgte tårn, to helter, fiender med 58 % mindre liv, ti liv ekstra, 50 % mer XP til helten, og ingen kort eller oppgraderinger. Alt blir sterkere av seg selv (`kidPurse` og `kidHero` i `modes.js`). Brettene deles med vanlig modus, men vanlige stjerner stopper på to. Stjernene fra barnemodus ligger i `prog.kids`.

## Progresjon

Femti brett låses opp etter tur. De første skal kunne klares uten oppgraderinger, og så stiger det jevnt. Hver slått bølge gir medaljer, også når spilleren taper, og de brukes på oppgraderinger i treet, utstyr og bonusbrett. XP er bare for heltene. I koden og lagringen heter medaljene fortsatt `gems`, og før versjon 25 het de XP i spillet. Spillet skal ikke ha noe som minner om kjøp i app, så unngå edelstener, mynter for ekte penger og ordet «kjøp» i teksten. Brett, priser og virkninger står i `engine.js` (`MAPS`, `TECH`, `gemsFor`), tekstene i `text.js`. `node sim.js` spiller hele kampanjen med en robot som kjøper det billigste, og `node sim.js first` viser hvor langt man kommer på brett 1 uten oppgraderinger.

### Nye brett

Legg nye brett sist i `MAPS`, med preg i `MOOD`, vær i `SKY` (`art.js`) og navn i alle temaer og språk i `text.js`. Flytt aldri rekkefølgen, for framgangen bruker den. `hp` kan ikke sammenlignes direkte mellom brett: korte veier og flere innganger er vanskeligere. Fra brett 8 stiger medaljene roligere, og enda litt roligere etter brett 16 (`far`). Det som kommer etter at brettet er slått, gir ingenting (se «Uten slutt på vanlige brett»). Gruppa `legend` ytterst i treet (`might`, `valor`, `swift`, ti trinn hver) er laget for å vare gjennom de siste brettene.

En lammet fiende tåler den neste lammelsen en stund (`firm`), og en fiende som har brukt mye lengre tid enn veien tar, lar seg gradvis ikke bremse (`patience`). Uten det kunne tårnene låse fiender fast for alltid.

### Runde to

Når brett 50 er klart, åpnes runde to: de samme brettene med seigere fiender (`hp2` i `MAPS`) og XP som fortsetter der brett 50 slapp (`far`). Den åpnet etter brett 16 før versjon 15. Det spilleren hadde klart i runde to da, ligger fortsatt i framgangen, og et påbegynt spill beholder styrken sin (`OLD2`, `s.tough`). I framgangen heter de `dalen#2` osv. (`keyOf`). `node sim.js 2` spiller begge rundene.

### Bonusbrett

`BONUS` i `engine.js` har åtte brett utenfor de femti, med egne regler (`rule`): `rush` (mye gull), `ants` (bittesmå fiender), `solo` (bare helten), `boss` (bare sjefer) og `dark` (tårn ser bare det som er opplyst). De låses opp med medaljer når spilleren har nådd brettet i `open`. Den første seieren gir utstyr som ikke finnes andre steder (`won` i `GEAR` i `feats.js`). De gir ikke medaljer eller XP, og teller ikke med i de femti. Navn og tekst: `bonuses` i `text.js`.

### Endeløs vakt

`b_endless` i `BONUS` starter lett og slutter aldri (`ENDLESS`: `grow` er veksten per bølge, `steep` gjør den brattere etter bølge 20). Poengene er 10 ganger nummeret på hver bølge som er slått, pluss ett for hver fiende. De ti beste forsøkene ligger i `prog.runs` og slås sammen av `bestRuns`. Mount-valget `scores` viser fanen «Alle» på poengtavlen.

### Uten slutt på vanlige brett

Når et brett er slått, kan spilleren fortsette uten slutt (`keepGoing`). Den delen gir verken medaljer eller XP, og ingen vanskelige kort. `lap` gir bølgene og poengene etter seieren, med samme regel som Endeløs vakt. Lett og barnemodus teller ikke (`counts`). Fiendene blir brattere seigere (`steep`), og krefter som tar en andel av livet, svekkes, så alle forsøk tar slutt. De tre beste på hvert brett ligger i `prog.ends`, og `bestEnds` er grunnlaget for totaltavlen. `prog.who` er en tilfeldig id for spilleren på fellestavlene, og lages først når spilleren har valgt et navn der.

### Spillmoduser

Bonusbrett, Endeløs vakt, dagens utfordring, ekspedisjoner, egne brett og treningsplassen gir verken medaljer eller XP. I motoren er de `free`: `beat` gir 0, og det kommer ingen vanskelige kort. De nye modusene sender `opts.mode` og brettet sitt i `opts.plan` til `E.create`.

- **Dagens utfordring:** datoen bestemmer brett, helt og to regler (`daily` i `modes.js`), så den virker uten nett. Alle får de samme oppgraderingene (`KIT`). Klarte dager ligger i `prog.days` og gir utstyr etter 1, 3, 7, 14 og 30 dager.
- **Ekspedisjon:** `TRIPS` har tre. Livene følger med, og man får `MEND` liv mellom brettene. Tallet ved hvert brett er styrken på fiendene, satt så roboten så vidt klarer hele turen med passe oppgraderinger.
- **Egne brett:** `encode` og `decode` gjør et brett til en kode på rundt 50 tegn. `decode` bygger brettet på nytt fra tall, sjekker summen og avviser alt som ikke kan spilles. Det følger aldri tekst med en kode, for kodene kommer fra fremmede.
- **Treningsplassen:** `mode: 'test'`. `send` slipper inn fiender, og runden lagres ikke.

Det nye åpnes litt etter litt (`OPEN` i `screens.js`).

### Lett, normal og vanskelig

`DIFF` i `engine.js`. Normal er uendret. Lett gir litt færre medaljer (`pay`) og høyst to stjerner, vanskelig gir flere medaljer.

### Landsbyen

`VILLAGE` i `feats.js`. Det som er bygd, ligger i `prog.own` som utstyret. Bygninger gjør ingen sterkere og tar ingen tid. Alt spillerne hadde før, kan nås uten dem. Smia har eget utstyr (`need`), og vakttårnet åpner de siste seks dagene av dagens utfordring.

### Achievements og utstyr

`LIST` i `feats.js` er achievements. `event` teller det som skjer i kampen, og `check` merker det som er nådd. Alt ligger i `prog.ach` (`got` og `n`). Utstyret ligger i `prog.own`, og det heltene har på, i `prog.look`. Utstyr er bare pynt, har faste priser og skal aldri gjøre noen sterkere. Tegningene er `headgear`, `track` og `WEAR` i `art.js`, og `hero` i `models.js`.

### Oppgraderinger midt i kampen

Knappen «Upgrades» på pauselinja og i pausemenyen åpner treet over kampen (`visit` i `view.js`). Når spilleren går tilbake, lages kampen på nytt fra `retool` i `engine.js` med det som er kjøpt, og står fortsatt på pause (`toGame`).

### Lagring

Når to enheter har hver sin framgang, slår `mergeProgress` dem sammen uten at XP eller brett går tapt. Mount-valget `account` viser innlogging, gjestekode og kontosiden. Vinduet kommer av seg selv én gang, når to brett er slått (`greet` i `view.js`), og `install` viser knappen for installering. `guide` er adressen til guiden og viser et spørsmålstegn på startskjermen som åpner den i en ny fane; uten nett får spilleren beskjed i stedet. Uten dem er spillet som før.

Framgangen lagres på enheten. En app kan i tillegg lagre den et eget sted med valget `sync`, slik `index.html` gjør.

## Deler som kan slås av

`ON` øverst i `engine.js` har én bryter for hver del. Sett den til `false` der, eller bruk mount-valget `features`, for eksempel `{ hero: false, cards: false }`.

- `waves`: egne bølger for hvert brett (`MOOD`: preg, sjefens evne og rekkefølgen av fiender)
- `foes`: lege, dele, skjold, skygge og grave. Av: byttes ut med vanlige fiender
- `bosses`: sjefer som roper på hjelp, lammer tårn eller løper
- `kings`: flere slags sjefer (`KINGS` sier fra hvilket brett, `kingOf` velger). `ward` har skjold, `dig` graver seg ned, `rage` blir raskere, `twin` deler seg i to og `heal` helbreder i svake pulser. Navnene er `KINGS` i `text.js`, utseendet er `regalia`
- `pools`: bremsetårnet (`frost`) lager dammer på veien i stedet for å treffe fienden (`POOL`, `s.fields` med `k: 'cold'`). De virker ikke på flygere, så flygerne har fått litt mindre liv og fart
- `links`: strømtårn (`lyn`) innen rekkevidde av hverandre lenkes sammen, og opptil fire teller (`LINK`). Et tårn kan styrkes av opptil tre støttetårn (`horn`), der det andre og tredje gir mindre (`STACK`)
- `bonus` og `feats`: bonusbrettene og achievements
- `hero`: helten. Et trykk på bakken flytter den, et trykk på en fiende får den til å jakte til fienden er borte (`HERO`, `chase`)
- `crowd`: større og lengre bølger (`CROWD` i `engine.js`: 1,8 ganger så mange fiender, 1,5 ganger så lang avstand, 0,7 ganger så mye liv per fiende, høyst 60 i hver gruppe). Gull per fiende deles tilsvarende, så summen per bølge er den samme
- Helbredere: høyst én per seks andre fiender i bølgen, spredt utover hele bølgen (`HEALERS`, `waveGroups` i `engine.js`). Resten byttes mot flere av de andre fiendene, og gullet i bølgen er det samme
- `match`: riktig tårn mot riktig fiende (`GOOD`, `TOUGH` og `MATCH` i `engine.js`): 50 % mer skade fra tårn som passer, 40 % mindre fra resten mot seige fiender. Fra det tredje like tårnet blir hvert nytt 12 % dyrere (`spread`). `goodFor` velger de tre tårnene som vises på startskjermen, og `advice` i `view.js` foreslår en oppgradering etter tap. Teksten i `WEAK` og `text.js` må følge `GOOD`
- `heroes`: fem helter (`HEROES` i `engine.js`: kriger, skytter, magiker, bygger, aander). `open` er brettet som åpner helten. Angrepene ligger i `heroAct`, spesialangrepet i `ult`, og talentene slås opp med `pk(helt, trinn, vei)`. Åndemanerens hjelpere er `s.units` med `bone`, byggmesterens lille tårn er `s.guns`. Tekster: `heroes5` i språkdelen og `heroes` i hvert tema i `text.js`. Utseende: `CLASS` og `PAL` i `art.js`, `CLASS` i `models.js`. Valgt helt ligger i `hero` i lagringen på enheten
  - Hver helt har egen XP: halvparten av det tårnene får (`heroXp`), pluss stjernene helten tar. Framgang: `prog.hero` er krigeren, `prog.heroes[id]` de andre, `prog.hxp` ubrukt XP, `prog.hgot` tjent XP og `prog.hstars[id]` stjernene
  - `mergeProgress` tar hver helt fra den enheten som har tjent mest med den. Har samme helt tjent XP på to enheter uten nett, går den minste delen tapt
- `path`: varige oppgraderinger av helten (`PATH`, `heroCost`, talentene brukes med `tal(nummer, vei)` i `engine.js`, tekstene er `stats`, `ways` og `talents`). 70 oppgraderinger, heltenivå 1 til 15 (ett for hver 5.) og et talent for hver 10. Talentene i rad 6 og 7 (`MORE` i `text.js`) gir nye muligheter, ikke mer styrke. Utseendet følger heltenivået (`heroBack`, `heroFront` i `art.js` og `hero` i `models.js`). Valget lagres i `prog.hero` og kopieres til `s.build` når et forsøk starter
- `glory`: ære, nivåer uten tak når helten har alle 70 oppgraderingene (`GLORY` i `engine.js`). Spilleren velger egenskap for hvert nivå, og bonusen i hver egenskap nærmer seg `most` uten å nå den. Ligger i `glory` på helten
- `dig`: helten rydder trær og steiner når spilleren trykker på dem, og får gull. Arbeidet går bare framover mens en bølge er i gang, så prisen er at helten er borte fra kampen (`DIGS`). Vi prøvde også å la spilleren betale gull, men et nytt felt var nesten aldri verdt det
- `powers`: soldater og nedslag, gratis og lades i kamp (`POWERS`)
- `kits`: hver helt har sine egne krefter (`KITS`). `sun` lades av falne fiender og bruker gruppen `power` i oppgraderingstreet (`SUNS`), `men` og `hit` er de to neste knappene, og `ult` er den fjerde. Tallene ligger i `POWERS`. Feller og brann er `s.traps`, veisperringen er `s.units` med `wall`, rullesteinen er `s.rolls`. Tekster: `kits` i språkdelen av `text.js`. Bilder: `POWERS` og `FREEZE` i `pics.js`. Av: soldater, nedslag og stans for alle helter
- `plan`: pauseknappen stanser tiden, men man kan bygge
- `stars`: 1 til 3 stjerner etter hvor mange liv som er igjen, med litt XP
- `challenges`: frivillige utfordringer på fullførte brett (`CHALLENGES` er andelen ekstra XP, og de kan kombineres)
- `cards`: ett av tre kort hver femte bølge. Det siste gjør spillet vanskeligere og gir flere medaljer (`CARDS`, `RISKS`)
- `info`: små kort øverst til høyre om fienden helten jakter på (liv, hva den gjør og hva som virker, se `WEAK` i `view.js`), og forklaring når spillet er slutt
- `grow`: tårnene får ny form på nivå 3 og 5, og egen form for hver spesialisering
- `juice`: blink og rykk ved treff, dødsanimasjoner, og sakte film når en sjef faller
- `moods`: eget lys og vær på hvert brett (`SKY` i `art.js`)
- `spread`: fiendene går litt til siden for hverandre (`WIDE` i `engine.js`)
- `alive`: bølger, trær som svaier, røyk, skyskygger og vær i bevegelse

Tips om 2x og 3x fart kommer etter 25 sekunder uten trykk mens en bølge går i 1x, høyst én gang per forsøk og aldri igjen etter to nei (`slowOk`). Farten huskes i `speed` i lagringen.

Spilleren kan velge enkle effekter i innstillingene. Da slås `moods` og `alive` av. Går spillet tregt, slås det som beveger seg av automatisk.

Vanskelige valg gir alltid mer XP, se `xpRate`. Brettene er balansert med alle delene på. Slås noe av, bør `hp` i `MAPS` sjekkes med `node sim.js`.

### Oppgraderingstreet

Treet har én startnode (`camp`) og vokser utover derfra. Hver node i `TECH` har `g` (gruppe), `at` (plass på kartet), `cost` (pris per poeng, så lengden er antall poeng) og `need` (noder foran). `need: ['dmg']` krever ett poeng, `need: ['rate!']` krever at noden er full. Noden med `gate: true` åpner gruppa. Hvert tårn har en egen gruppe, laget fra `GROUPS`. Spilleren ser noder ved siden av kjøpte noder, «?» ett steg lenger ut, og ingenting utenfor det.

I vinduet drar man med én finger eller mus, og zoomer med to fingre eller musehjulet (`gestures`, `lens` og `glide` i `view.js`).

`upgradeProgress` flytter framgang fra det første treet (20 noder) og gir tilbake XP som var brukt. Treet har siden vokst til 210 noder (`OUTER` er gruppene fra versjon 25 og 26, `_m` og `_u` er de to nyeste nodene i hver tårngruppe) uten at de gamle id-ene, prisene eller kravene ble endret, så framgang fra 62-nodersutgaven virker uten flytting. Endres id-er eller priser senere, øk `tree` og gjør det samme.

`crown` er den legendariske noden. Den vises som «?» når Legends er nådd, og åpner seg når `treeHas` er lik `treeSize`. Da kan ett tårn om gangen nå nivå 7 (`mayCrown`). Gruppene rett utenfor en åpen gruppe tegnes som tomme rammer (`veiled` i `view.js`), så det synes hvor stort treet er.

`moreMaps` tar med framgang fra da spillet hadde åtte brett: alt som var åpent, forblir åpent (`reach`).

### Bevegelse

Kurvene for rekyl, slag, sats og oversving ligger i `ease` i `art.js` og brukes av begge tegnestilene. `sense` i `view.js` holder styr på hvordan hvert tårn beveger seg nå (`feel`), og flekkene på bakken (`splats`). Flekkene tegnes av `splat` i `art.js` og `models.js`. Støv, dråper og gnister er `cloud`, `drops` og `sparks` i `view.js`, og det blir færre av dem med enkle effekter eller på en treg telefon.

Sjefer faller om og går i oppløsning der de ligger (`FALL.konge`, `corpse` i `art.js` og `melt` i `gl.js`).

Varm olje i middelaldertemaet kaster klumper (`OIL` og `s.oil` i `engine.js`). Skaden er den samme som for ildtårnet i de andre temaene, men den kommer når klumpene lander.

Bålet i trolltemaet og Burner i sci-fi har et eget angrep (`EMBER`, `embers`, `ignite` og `burnTurn` i `engine.js`). Burner skyter en laser ned på veien (`beam`, `LASER`). Bålet kaster ildklumper som ligger i `s.oil` mens de er i lufta, og blir til brennende felter i `s.fields` når de lander. Felter fra samme bål legges ikke sammen, og `EMBER.dmg` er satt slik at tårnet gjør omtrent like mye skade som ildtårnet i de andre temaene. Teksten ligger i `OWN` i `text.js`. Feltene er sprekker som gløder (`cracks`, `fieldAt` og `field` i `art.js`, `field` i `models.js`), med gnister fra `fumes`.

### Bilder som blir borte

Android kan tømme ferdige lerreter mens appen ligger i bakgrunnen. Nye stillbilder skal derfor tegnes med `ink` eller `pic` i `view.js`, så `redo` kan lage dem på nytt når appen kommer fram igjen.

## Legge spillet inn i en annen app

Last CSS-filen og skriptene i samme rekkefølge som `index.html`, og kall:

    const game = TowerWatch.mount(element, { theme: 'scifi', onEnd: r => console.log(r), onExit: () => game.destroy() });

Spillet fyller elementet det får og tilpasser seg bredt eller høyt format. Valgene står øverst i `view.js`.

## Tegnestiler

Spilleren velger mellom tegneserie (`art.js`) og animerte 3D-modeller i innstillingene. 3D-stilen er `gl.js` (liten WebGL 2-tegner uten biblioteker) og `models.js` (modeller, landskap og animasjon). Begge legger rutene på samme sted på skjermen, så trykk og effekter er felles. Uten WebGL 2, eller om de to filene utelates, brukes tegneserie. Går 3D-stilen tregt, senkes oppløsningen automatisk.

Testutgaven på nett samler alt i én index.html. Skriptene må derfor ikke inneholde slutt-taggen for script eller starten på en HTML-kommentar.

## Landsbyen og XP for achievements

- Landsbyen er 760 x 900 og større enn skjermen. Kameraet følger helten (`paint` og `tick` i `screens.js`). `walker` i `village.js` finner veien rundt husene. `AT` sier hvor bygningene står, `DOOR` hvor helten stiller seg, og `BLOCK` hva den må gå rundt.
- Hver achievement gir like mye XP som poengene den er verdt, én gang, til helten som kjemper eller er valgt (`cash` i `feats.js`). `ach.xp` husker hva som er betalt ut, også for det som var nådd før.
- Små 3D-bilder tegnes på samme lerret som brettet (`used` i `gl.js`). Står spillet stille bak et vindu, tegner `frame` i `view.js` brettet på nytt.
