/* Tekstene til de seksten tårnene fra versjon 1.0, tårnvalget og barnemodus. Legges oppå text.js, med de samme nøklene. */
(function (root) {
  const X = root.TowerText, E = root.TrollvaktEngine;
  // Navn per tema, i samme rekkefølge som ORDER
  const ORDER = 'hagl bumer bryt luft garn brakke vind utkikk mine strale gruve merke artil jeger sjel kjempe'.split(' ');
  const NAMES = {
    troll: { en: 'Gravel spitter|Axe thrower|Rock breaker|Raven hunter|Root wight|Gnome den|Wind troll|Owl tree|Trapper|Sunstone|Gold heap|Rune stone|Mountain troll|Wolf hunter|Troll cauldron|Jotun', no: 'Grusspytter|Øksekaster|Bergknuser|Ravnejeger|Rotvette|Nissehule|Vindtroll|Ugletre|Fallegraver|Solstein|Gullhaug|Runestein|Fjelltroll|Ulvejeger|Trollkjele|Jotun' },
    orc: { en: 'Blunderbuss|Glaive thrower|Warhammer|Griffin nest|Net thrower|Barracks|Wind mage|Scout tower|Dwarf miner|Rune mage|Gold mine|Seer|Catapult|Mercenary|Soul altar|Dragon', no: 'Muskedunder|Glaivekaster|Krigshammer|Griffrede|Nettkaster|Kaserne|Vindmagiker|Speidertårn|Dvergemineur|Runemagiker|Gullgruve|Spåkone|Katapult|Leiesoldat|Sjelealter|Drage' },
    scifi: { en: 'Scatter gun|Saw disc|Plasma cutter|Flak rocket|Stasis field|Robot bay|Gravity gun|Radar|Mine layer|Focus laser|Ore drill|Target finder|Long gun|Hunter drone|Learning core|Orbital cannon', no: 'Haglkanon|Sagskive|Plasmakutter|Luftvern|Stasefelt|Robotverksted|Tyngdekanon|Radar|Minelegger|Fokuslaser|Malmbor|Målsøker|Langkanon|Jegerdrone|Læremaskin|Orbitalkanon' },
    medieval: { en: 'Hand cannon|Scythe thrower|Hammer smith|Falconer|Net caster|Guardhouse|Great bellows|Beacon|Caltrop smith|Burning mirror|Market|Lookout|Bombard|Headsman|Reliquary|Doom bell', no: 'Håndkanon|Ljåkaster|Hammersmed|Falkoner|Garnkaster|Vaktstue|Kjempebelg|Varde|Fotangelsmed|Brennspeil|Marked|Speider|Bombarde|Skarpretter|Relikvieskrin|Kjempeklokke' }
  };
  for (const th in NAMES) for (const g of ['en', 'no']) NAMES[th][g].split('|').forEach((n, i) => { X.THEMES[th][g].t[ORDER[i]] = n; });
  const ROLES = {
    en: {
      hagl: { d: 'Hits everyone in front of it. Hardest up close, but very short range.', a: ['Wide cone', 'Hits almost twice as wide'], b: ['Kickback', 'Knocks enemies back a little'] },
      bumer: { d: 'The blade cuts through the whole line, and again on its way back.', a: ['Two blades', 'Throws two, each a bit weaker'], b: ['Long throw', 'Flies further, +15% damage'] },
      bryt: { d: 'Smashes shields, wears armour down and hits heavies and bosses harder. Ground only.', a: ['Heavy swing', 'Hits everyone close to the target'], b: ['King breaker', '+120% on heavies and bosses'] },
      luft: { d: 'Blasts flyers from far away. Can’t hit the ground at all.', a: ['Big burst', '45% wider blast'], b: ['Bring them down', 'Flyers must walk for 3 s, so all towers reach them'] },
      garn: { d: 'Holds up to three enemies still. Bosses are only slowed.', a: ['Big net', 'Holds three more'], b: ['Stinging net', 'Hurts them while they are held'] },
      brakke: { d: 'Two guards block the road. Must stand near it. Flyers and heavies pass.', a: ['Third guard', 'One more guard, and they return sooner'], b: ['Champion', 'One big guard who can hold heavies too'] },
      vind: { d: 'Blows groups back along the road. Almost no damage, and bosses hardly move.', a: ['Storm', 'Blows them further'], b: ['Updraft', 'Flyers are blown twice as far'] },
      utkikk: { d: 'Doesn’t attack. Towers nearby reach further, and hidden enemies are seen.', a: ['High lookout', 'Covers more towers, with even longer range'], b: ['Sharp eyes', 'Every fifth shot nearby does double damage'] },
      mine: { d: 'Lays traps on the road, also between waves. Crowds use them up.', a: ['Full sack', 'Four more traps, laid faster'], b: ['Heavy charge', '40% wider blast, +30% damage'] },
      strale: { d: 'A beam that burns hotter the longer it stays on the same enemy.', a: ['Split beam', 'Two enemies at once'], b: ['White beam', 'Gets much hotter'] },
      gruve: { d: 'Doesn’t attack. Gives gold after every wave.', a: ['Rich vein', '50% more gold'], b: ['Tool shed', 'Towers nearby cost 12% less to upgrade'] },
      merke: { d: 'No damage. The marked enemy takes more from every tower.', a: ['Many marks', 'Marks three at a time'], b: ['Deep mark', 'The mark is twice as strong'] },
      artil: { d: 'Reaches almost the whole board. Can’t hit what is close, or flyers.', a: ['Three shells', 'Three smaller ones at a time'], b: ['Shell shock', 'Stuns for almost a second'] },
      jeger: { d: 'Goes for the weakest and gives extra gold for each one it fells.', a: ['Good pay', 'Even more gold'], b: ['Finisher', 'Fells those below 15% health at once. Not bosses'] },
      sjel: { d: 'Weak at first. Grows stronger for every enemy that falls nearby.', a: ['Hungry', 'Grows 60% faster'], b: ['Shared strength', 'Towers next to it get a quarter of it'] },
      kjempe: { d: 'One enormous blow every ten seconds. Only one in each battle.', a: ['Earthquake', '35% wider blow'], b: ['Restless', 'Strikes 45% more often'] }
    },
    no: {
      hagl: { d: 'Treffer alle foran seg. Hardest tett på, men svært kort rekkevidde.', a: ['Bred spredning', 'Treffer nesten dobbelt så bredt'], b: ['Rekyl', 'Dytter fiendene litt bakover'] },
      bumer: { d: 'Bladet går gjennom hele rekken, og en gang til på vei tilbake.', a: ['To blader', 'Kaster to, litt svakere hver'], b: ['Langt kast', 'Flyr lenger, +15 % skade'] },
      bryt: { d: 'Knuser skjold, sliter ned rustning og slår hardere mot tunge og sjefer. Bare på bakken.', a: ['Tungt slag', 'Treffer alle tett ved målet'], b: ['Kongeknuser', '+120 % på tunge og sjefer'] },
      luft: { d: 'Treffer flygere hardt på lang avstand. Kan ikke treffe på bakken.', a: ['Stort smell', '45 % bredere smell'], b: ['Ned på jorda', 'Flygere må gå i 3 s, så alle tårn når dem'] },
      garn: { d: 'Holder opptil tre fiender fast. Sjefer blir bare bremset.', a: ['Stort garn', 'Holder tre til'], b: ['Brennende garn', 'Skader dem mens de sitter fast'] },
      brakke: { d: 'To vakter sperrer veien. Må stå nær den. Flygere og tunge går forbi.', a: ['Tredje vakt', 'En vakt til, og de kommer fortere tilbake'], b: ['Kjempevakt', 'Én stor vakt som også stopper tunge'] },
      vind: { d: 'Blåser grupper bakover. Nesten ingen skade, og sjefer rikker seg knapt.', a: ['Storm', 'Blåser dem lenger'], b: ['Oppvind', 'Flygere blåses dobbelt så langt'] },
      utkikk: { d: 'Angriper ikke. Tårn i nærheten når lenger, og skjulte fiender synes.', a: ['Høy utkikk', 'Dekker flere tårn, med enda lengre rekkevidde'], b: ['Skarpe øyne', 'Hvert femte skudd i nærheten gir dobbel skade'] },
      mine: { d: 'Legger feller på veien, også mellom bølgene. Store flokker bruker dem opp.', a: ['Full sekk', 'Fire feller til, og de legges fortere'], b: ['Tung ladning', '40 % bredere smell, +30 % skade'] },
      strale: { d: 'En stråle som blir hetere jo lenger den treffer samme fiende.', a: ['Delt stråle', 'To fiender samtidig'], b: ['Hvit stråle', 'Blir mye hetere'] },
      gruve: { d: 'Angriper ikke. Gir gull etter hver bølge.', a: ['Rik åre', '50 % mer gull'], b: ['Verktøybod', 'Tårn i nærheten er 12 % billigere å oppgradere'] },
      merke: { d: 'Ingen skade selv. Den merkede fienden tar mer skade fra alle tårn.', a: ['Mange merker', 'Merker tre om gangen'], b: ['Dypt merke', 'Merket er dobbelt så sterkt'] },
      artil: { d: 'Når nesten hele brettet. Kan ikke treffe det som er nært, eller flygere.', a: ['Tre granater', 'Tre mindre om gangen'], b: ['Granatsjokk', 'Lammer i nesten ett sekund'] },
      jeger: { d: 'Går etter den svakeste, og gir ekstra gull for hver den feller.', a: ['God betaling', 'Enda mer gull'], b: ['Nådestøt', 'Feller dem med under 15 % liv med en gang. Ikke sjefer'] },
      sjel: { d: 'Svak i starten. Blir sterkere for hver fiende som faller i nærheten.', a: ['Sulten', 'Vokser 60 % fortere'], b: ['Delt styrke', 'Tårnene ved siden av får en firedel av den'] },
      kjempe: { d: 'Ett enormt slag hvert tiende sekund. Bare én i hver kamp.', a: ['Jordskjelv', '35 % bredere slag'], b: ['Rastløs', 'Slår 45 % oftere'] }
    }
  };
  // Oppgraderingene, fem for hvert tårn. _d og _r er felles der det ikke står noe annet
  const c1 = n => n.toFixed(1), k1 = n => n.toFixed(1).replace('.', ',');
  const TREE = {
    en: {
      hagl_s: ['Longer barrel', n => `+${7 * n}% range`], hagl_a: n => `${20 * n}% wider cone`, hagl_b: n => `Knocks them ${30 * n}% further`,
      bumer_s: ['Strong arm', n => `+${6 * n}% range`], bumer_a: n => `+${10 * n}% damage`, bumer_b: n => `+${8 * n}% range`,
      bryt_s: ['Shield splitter', n => `Every hit breaks ${n} more of the shield`], bryt_a: n => `${12 * n}% wider swing`, bryt_b: n => `+${20 * n}% more damage to heavies and bosses`,
      luft_s: ['Clear sky', n => `+${6 * n}% range`], luft_a: n => `${10 * n}% wider blast`, luft_b: n => `They stay down ${n} s longer`,
      garn_s: ['Strong knots', n => `Holds them ${c1(.2 * n)} s longer`], garn_a: n => `Holds ${n} more`, garn_b: n => `Stings ${20 * n}% harder`,
      brakke_d: ['Weapons', n => `The guards hit ${10 * n}% harder`], brakke_r: ['Quick relief', n => `New guards come ${n} s sooner`], brakke_s: ['Good shields', n => `+${15 * n}% health for the guards`], brakke_a: n => `New guards come ${n} s sooner`, brakke_b: n => `+${15 * n}% health`,
      vind_s: ['Deep breath', n => `+${6 * n}% range`], vind_a: n => `Blows them ${c1(.15 * n)} tiles further`, vind_b: n => `Flyers go ${25 * n}% further`,
      utkikk_d: ['Clear view', n => `Towers nearby reach ${n}% further`], utkikk_r: ['Taller', n => `Covers ${(.12 * n).toFixed(2)} tiles more`], utkikk_s: ['Wide circle', n => `Covers ${(.15 * n).toFixed(2)} tiles more`], utkikk_a: n => `Covers ${(.15 * n).toFixed(2)} tiles more`, utkikk_b: () => 'Double damage comes a little more often',
      mine_s: ['Bigger traps', n => `${8 * n}% wider blast`], mine_r: ['Quick hands', n => `Lays traps ${5 * n}% faster`], mine_a: n => `+${n} ${n > 1 ? 'traps' : 'trap'} on the road`, mine_b: n => `+${12 * n}% damage`,
      strale_s: ['Good lens', n => `+${6 * n}% range`], strale_a: n => `+${10 * n}% damage`, strale_b: n => `Gets ${10 * n}% hotter`,
      gruve_d: ['Deep shafts', n => `+${6 * n}% gold`], gruve_r: ['Cheap timber', n => `Costs ${4 * n}% less to build and upgrade`], gruve_s: ['More carts', n => `+${4 * n} gold after every wave`], gruve_a: n => `+${10 * n}% gold`, gruve_b: n => `Towers nearby cost ${3 * n}% less to upgrade`,
      merke_d: ['Clear mark', n => `The mark is ${6 * n}% stronger`], merke_r: ['Speed', n => `Marks ${5 * n}% faster`], merke_s: ['Lasting mark', n => `The mark lasts ${n} s longer`], merke_a: n => `Marks ${n} more`, merke_b: n => `+${5 * n}% more damage to the marked one`,
      artil_s: ['Big shells', n => `${7 * n}% wider blast`], artil_a: n => `+${10 * n}% damage`, artil_b: n => `Stuns ${c1(.2 * n)} s longer`,
      jeger_s: ['Good nose', n => `+${7 * n}% range`], jeger_a: n => `+${15 * n}% more gold`, jeger_b: n => `Works from ${15 + 4 * n}% health`,
      sjel_s: ['Room for more', n => `Can grow for ${20 * n} more enemies`], sjel_a: n => `Grows ${15 * n}% faster`, sjel_b: n => `Shares ${8 * n}% more`,
      kjempe_s: ['Long arms', n => `+${7 * n}% range`], kjempe_r: ['Speed', n => `Strikes ${5 * n}% more often`], kjempe_a: n => `${10 * n}% wider blow`, kjempe_b: n => `Strikes ${7 * n}% more often`
    },
    no: {
      hagl_s: ['Lengre løp', n => `+${7 * n} % rekkevidde`], hagl_a: n => `${20 * n} % bredere spredning`, hagl_b: n => `Dytter dem ${30 * n} % lenger`,
      bumer_s: ['Sterk arm', n => `+${6 * n} % rekkevidde`], bumer_a: n => `+${10 * n} % skade`, bumer_b: n => `+${8 * n} % rekkevidde`,
      bryt_s: ['Skjoldkløyver', n => `Hvert treff knuser ${n} mer av skjoldet`], bryt_a: n => `${12 * n} % bredere slag`, bryt_b: n => `+${20 * n} % mer skade på tunge og sjefer`,
      luft_s: ['Klar himmel', n => `+${6 * n} % rekkevidde`], luft_a: n => `${10 * n} % bredere smell`, luft_b: n => `De blir nede ${n} s lenger`,
      garn_s: ['Sterke knuter', n => `Holder dem ${k1(.2 * n)} s lenger`], garn_a: n => `Holder ${n} til`, garn_b: n => `Svir ${20 * n} % mer`,
      brakke_d: ['Våpen', n => `Vaktene slår ${10 * n} % hardere`], brakke_r: ['Rask avløsning', n => `Nye vakter kommer ${n} s før`], brakke_s: ['Gode skjold', n => `+${15 * n} % liv til vaktene`], brakke_a: n => `Nye vakter kommer ${n} s før`, brakke_b: n => `+${15 * n} % liv`,
      vind_s: ['Dypt pust', n => `+${6 * n} % rekkevidde`], vind_a: n => `Blåser dem ${k1(.15 * n)} ruter lenger`, vind_b: n => `Flygere blåses ${25 * n} % lenger`,
      utkikk_d: ['Fri sikt', n => `Tårn i nærheten når ${n} % lenger`], utkikk_r: ['Høyere', n => `Dekker ${(.12 * n).toFixed(2).replace('.', ',')} ruter mer`], utkikk_s: ['Vid sirkel', n => `Dekker ${(.15 * n).toFixed(2).replace('.', ',')} ruter mer`], utkikk_a: n => `Dekker ${(.15 * n).toFixed(2).replace('.', ',')} ruter mer`, utkikk_b: () => 'Dobbel skade kommer litt oftere',
      mine_s: ['Større feller', n => `${8 * n} % bredere smell`], mine_r: ['Raske hender', n => `Legger feller ${5 * n} % fortere`], mine_a: n => `+${n} ${n > 1 ? 'feller' : 'felle'} på veien`, mine_b: n => `+${12 * n} % skade`,
      strale_s: ['God linse', n => `+${6 * n} % rekkevidde`], strale_a: n => `+${10 * n} % skade`, strale_b: n => `Blir ${10 * n} % hetere`,
      gruve_d: ['Dype sjakter', n => `+${6 * n} % gull`], gruve_r: ['Billig tømmer', n => `Koster ${4 * n} % mindre å bygge og oppgradere`], gruve_s: ['Flere vogner', n => `+${4 * n} gull etter hver bølge`], gruve_a: n => `+${10 * n} % gull`, gruve_b: n => `Tårn i nærheten er ${3 * n} % billigere å oppgradere`,
      merke_d: ['Tydelig merke', n => `Merket er ${6 * n} % sterkere`], merke_r: ['Fart', n => `Merker ${5 * n} % raskere`], merke_s: ['Varig merke', n => `Merket varer ${n} s lenger`], merke_a: n => `Merker ${n} til`, merke_b: n => `+${5 * n} % mer skade på den merkede`,
      artil_s: ['Store granater', n => `${7 * n} % bredere smell`], artil_a: n => `+${10 * n} % skade`, artil_b: n => `Lammer ${k1(.2 * n)} s lenger`,
      jeger_s: ['God nese', n => `+${7 * n} % rekkevidde`], jeger_a: n => `+${15 * n} % mer gull`, jeger_b: n => `Virker fra ${15 + 4 * n} % liv`,
      sjel_s: ['Plass til mer', n => `Kan vokse for ${20 * n} fiender til`], sjel_a: n => `Vokser ${15 * n} % fortere`, sjel_b: n => `Deler ${8 * n} % mer`,
      kjempe_s: ['Lange armer', n => `+${7 * n} % rekkevidde`], kjempe_r: ['Fart', n => `Slår ${5 * n} % oftere`], kjempe_a: n => `${10 * n} % bredere slag`, kjempe_b: n => `Slår ${7 * n} % oftere`
    }
  };
  const UI = {
    en: {
      treeTab: 'Tree', towerTab: 'Towers', towersHere: 'Your towers', edit: 'Change', deckT: 'Choose your towers', deckText: n => `Pick the ${n} towers you want with you. The choice is locked once the battle starts.`, deckN: (a, b) => `${a} of ${b}`, suggest: 'Suggest', fitsHere: 'Works well here', foesHere: 'Coming here', deckFull: n => `There is room for ${n}. Take one out first.`, deckMin: 'Bring at least one tower that can attack.', deckMore: lv => `One more place at level ${lv}`, autoDeck: 'Chosen for you on every level until you change it.', dayDeck: 'Towers today',
      towerAt: n => `You get this tower when you beat level ${n}`, towerAtS: n => `Level ${n}`, newTower: n => `New tower: ${n}. Find it under your towers on the start screen.`, towerUp: 'Upgrades', inTree: 'This tower is upgraded in the tree.', toTree: 'Show in the tree', towerN: (a, b) => `${a} of ${b} towers`, inTreeShut: 'Unlock this tower in the tree.', spec: 'At level 4', swap: 'Change towers',
      income_: n => `${n} gold after every wave`, mark_: n => `+${n}% damage to the marked one`, see_: n => `+${n}% range nearby`, soul_: n => `Grown ${n}%`, guards_: (n, h) => `${n} ${n === 1 ? 'guard' : 'guards'}, ${h} health`, seen_: n => `Lookout: +${n}% range`, noRoad: 'Too far from the road. The guards have nowhere to go.', one: 'You can only have one of these.', few: n => `${n} damage`,
      kid: 'Kids mode', kidOn: 'Kids mode is on', kidText: 'Easier enemies, more lives and 50% more hero XP. The towers are picked for you and get stronger on their own. No upgrades or cards to think about.', kidOff: 'Turn off', kidGo: 'Play!', kidHero: 'Who is coming along?', kidOffT: 'Leave kids mode?', kidOffText: 'You get the full game, with upgrades, all the heroes and more to choose from. Levels you have beaten stay beaten.', kidEnd: 'At most two stars count in the full game.', kidNew: n => `Your towers are stronger now!`
    },
    no: {
      treeTab: 'Treet', towerTab: 'Tårn', towersHere: 'Tårnene dine', edit: 'Bytt', deckT: 'Velg tårn', deckText: n => `Velg de ${n} tårnene du vil ha med. Valget er låst når kampen har startet.`, deckN: (a, b) => `${a} av ${b}`, suggest: 'Foreslå', fitsHere: 'Passer godt her', foesHere: 'Kommer her', deckFull: n => `Det er plass til ${n}. Ta ut ett først.`, deckMin: 'Ta med minst ett tårn som kan angripe.', deckMore: lv => `En plass til på brett ${lv}`, autoDeck: 'Velges for deg på hvert brett til du bytter selv.', dayDeck: 'Tårn i dag',
      towerAt: n => `Du får dette tårnet når du slår brett ${n}`, towerAtS: n => `Brett ${n}`, newTower: n => `Nytt tårn: ${n}. Du finner det under tårnene dine på startskjermen.`, towerUp: 'Oppgraderinger', inTree: 'Dette tårnet oppgraderes i treet.', toTree: 'Vis i treet', towerN: (a, b) => `${a} av ${b} tårn`, inTreeShut: 'Lås opp dette tårnet i treet.', spec: 'På nivå 4', swap: 'Bytt tårn',
      income_: n => `${n} gull etter hver bølge`, mark_: n => `+${n} % skade på den merkede`, see_: n => `+${n} % rekkevidde i nærheten`, soul_: n => `Har vokst ${n} %`, guards_: (n, h) => `${n} ${n === 1 ? 'vakt' : 'vakter'}, ${h} liv`, seen_: n => `Utkikk: +${n} % rekkevidde`, noRoad: 'For langt fra veien. Vaktene har ingen steder å gå.', one: 'Du kan bare ha én av disse.', few: n => `${n} skade`,
      kid: 'Barnemodus', kidOn: 'Barnemodus er på', kidText: 'Lettere fiender, flere liv og 50 % mer XP til helten. Tårnene er valgt for deg og blir sterkere av seg selv. Ingen oppgraderinger eller kort å tenke på.', kidOff: 'Slå av', kidGo: 'Spill!', kidHero: 'Hvem skal være med?', kidOffT: 'Gå ut av barnemodus?', kidOffText: 'Da får du hele spillet, med oppgraderinger, alle heltene og mer å velge mellom. Brett som er slått, er fortsatt slått.', kidEnd: 'Høyst to stjerner teller i det vanlige spillet.', kidNew: n => `Tårnene dine er sterkere nå!`
    }
  };
  for (const g of ['en', 'no']) {
    Object.assign(X.ROLES[g], ROLES[g]); Object.assign(X.TREE[g], TREE[g]); Object.assign(X.UI[g], UI[g]); X.UI[g].modes.weak = g === 'no' ? 'Svakeste' : 'Weakest'; X.UI[g].modeTip.weak = g === 'no' ? 'den med minst liv igjen' : 'the one with the least health left';
    X.UI[g].diffs.kid = UI[g].kid; X.UI[g].diffText.kid = UI[g].kidEnd;
    X.UI[g].cardT = (t, type) => [t, type === 'horn' ? (g === 'no' ? 'Styrker tårn i nærheten 10 % mer' : 'Boosts nearby towers 10% more') : E.MORE[type] && E.MORE[type].aid ? (g === 'no' ? 'Virker 25 % bedre' : 'Works 25% better') : g === 'no' ? '+25 % skade' : '+25% damage'];
  }
})(self);
