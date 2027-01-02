/* Gaeste-Seite (nur auf dem Raspberry): Selfie -> eigene Spielfigur, aendern, loeschen. Dazu im Admin: Schalter, QR-Schild und WLAN vor Ort.
   Geschrieben ist alles auf Deutsch, uebersetzt wird beim Anzeigen. Gaeste starten auf Englisch. */
'use strict';
let gastAn = false, G = null;
const SPR = ['de', 'en', 'fr', 'nl'];
const W = {
  'In-Motion Gaming': ['In-Motion Gaming', 'In-Motion Gaming', 'In-Motion Gaming'],
  'Werde zur Spielfigur!': ['Get in the game!', 'Entre dans le jeu !', 'Kom in het spel!'],
  'Mach ein Selfie. Daraus wird deine eigene Figur für Kabel Kombat und Kabel Kart.': ['Take a selfie. It becomes your own character for Kabel Kombat and Kabel Kart.', 'Prends un selfie. Il devient ton personnage pour Kabel Kombat et Kabel Kart.', 'Maak een selfie. Daarvan maken we jouw figuur voor Kabel Kombat en Kabel Kart.'],
  '📷 Los geht’s': ['📷 Let’s go', '📷 C’est parti', '📷 Aan de slag'],
  'Die Anmeldung ist gerade zu.': ['Sign-up is closed right now.', 'Les inscriptions sont fermées pour le moment.', 'Aanmelden kan nu even niet.'],
  'Frag die Crew oder schau später noch mal vorbei.': ['Ask the crew or check back later.', 'Demande à l’équipe ou reviens plus tard.', 'Vraag het de crew of kom later terug.'],
  'Deine Figur': ['Your character', 'Ton personnage', 'Jouw figuur'],
  'Du bist im Spiel!': ['You’re in the game!', 'Tu es dans le jeu !', 'Je zit in het spel!'],
  'Such deine Figur in der Auswahl. Sie erscheint, sobald die laufende Runde vorbei ist.': ['Look for your character on the select screen. It shows up as soon as the current round is over.', 'Cherche ton personnage dans la sélection. Il apparaît dès que la partie en cours est finie.', 'Zoek je figuur in de selectie. Hij verschijnt zodra de huidige ronde voorbij is.'],
  'Die Crew schaut noch kurz drüber.': ['The crew is taking a quick look.', 'L’équipe jette un petit coup d’œil.', 'De crew kijkt er nog even naar.'],
  'Danach ist deine Figur im Spiel.': ['Then your character is in the game.', 'Ensuite, ton personnage est dans le jeu.', 'Daarna zit je figuur in het spel.'],
  'Deine Figur macht gerade Pause.': ['Your character is taking a break.', 'Ton personnage fait une pause.', 'Je figuur heeft even pauze.'],
  'Frag die Crew, wenn du wieder mitspielen willst.': ['Ask the crew if you want to play again.', 'Demande à l’équipe si tu veux rejouer.', 'Vraag het de crew als je weer mee wilt doen.'],
  'Du kannst das WLAN jetzt wieder verlassen.': ['You can leave the Wi-Fi now.', 'Tu peux maintenant quitter le Wi-Fi.', 'Je kunt de wifi nu weer verlaten.'],
  '✏️ Figur ändern': ['✏️ Change character', '✏️ Modifier le personnage', '✏️ Figuur aanpassen'],
  '🗑️ Mich aus dem Spiel löschen': ['🗑️ Delete me from the game', '🗑️ Me supprimer du jeu', '🗑️ Verwijder mij uit het spel'],
  'Mich löschen': ['Delete me', 'Me supprimer', 'Mij verwijderen'],
  'Deine Figur, dein Name und deine Ergebnisse werden gelöscht. Das geht nicht rückgängig.': ['Your character, your name and your scores will be deleted. This can’t be undone.', 'Ton personnage, ton nom et tes résultats seront supprimés. C’est définitif.', 'Je figuur, je naam en je scores worden verwijderd. Dit kan niet ongedaan worden gemaakt.'],
  'Ja, löschen': ['Yes, delete', 'Oui, supprimer', 'Ja, verwijderen'], 'Abbrechen': ['Cancel', 'Annuler', 'Annuleren'],
  'Gelöscht. Du bist nicht mehr im Spiel.': ['Deleted. You’re out of the game.', 'Supprimé. Tu n’es plus dans le jeu.', 'Verwijderd. Je zit niet meer in het spel.'],
  'Deine Figur hat Platz für andere gemacht.': ['Your character made room for others.', 'Ton personnage a laissé la place à d’autres.', 'Je figuur heeft plaatsgemaakt voor anderen.'],
  'Deine Ergebnisse stehen noch auf der Bestenliste. Du kannst dir einfach eine neue Figur machen.': ['Your scores are still on the leaderboard. Just make a new character.', 'Tes résultats sont toujours au classement. Crée simplement un nouveau personnage.', 'Je scores staan nog op de ranglijst. Maak gewoon een nieuw figuur.'],
  '🗑️ Auch meine Ergebnisse löschen': ['🗑️ Delete my scores too', '🗑️ Supprimer aussi mes résultats', '🗑️ Verwijder ook mijn scores'],
  '🏆 Bestenliste ansehen': ['🏆 Show leaderboard', '🏆 Voir le classement', '🏆 Ranglijst bekijken'],
  'Noch einmal': ['Try again', 'Réessayer', 'Opnieuw'], 'Lädt …': ['Loading …', 'Chargement …', 'Laden …'],
  'Crew-Anmeldung': ['Crew login', 'Connexion équipe', 'Crew-login'], 'Sprache': ['Language', 'Langue', 'Taal'],
  '📷 Foto': ['📷 Photo', '📷 Photo', '📷 Foto'], '🖼️ Galerie': ['🖼️ Gallery', '🖼️ Galerie', '🖼️ Galerij'], 'Zufällige Figur': ['Random character', 'Personnage au hasard', 'Willekeurig figuur'],
  'Nur das Gesicht kommt klein und verpixelt auf die Figur. Das Foto selbst bleibt auf diesem Handy.': ['Only your face goes onto the character, small and pixelated. The photo itself stays on this phone.', 'Seul ton visage va sur le personnage, petit et pixelisé. La photo elle-même reste sur ce téléphone.', 'Alleen je gezicht komt klein en in pixels op het figuur. De foto zelf blijft op deze telefoon.'],
  'Haut': ['Skin', 'Peau', 'Huid'], 'Haare': ['Hair', 'Cheveux', 'Haar'], 'Oberteil': ['Top', 'Haut', 'Bovenstuk'], 'Bart': ['Beard', 'Barbe', 'Baard'], 'Hut': ['Hat', 'Chapeau', 'Hoed'],
  'Mach ein Foto oder nimm eins aus der Galerie. Der Würfel macht eine Figur ohne Foto.': ['Take a photo or pick one from your gallery. The dice makes a character without a photo.', 'Prends une photo ou choisis-en une dans ta galerie. Le dé crée un personnage sans photo.', 'Maak een foto of kies er een uit je galerij. De dobbelsteen maakt een figuur zonder foto.'],
  '🔧 Passt etwas nicht? Hier ändern': ['🔧 Something off? Fix it here', '🔧 Quelque chose cloche ? Corrige ici', '🔧 Klopt er iets niet? Pas het hier aan'],
  '1. Tipp an, was nicht stimmt:': ['1. Tap what’s wrong:', '1. Touche ce qui ne va pas :', '1. Tik aan wat niet klopt:'],
  '2. Dann im Foto auf die richtige Stelle tippen.': ['2. Then tap the right spot in the photo.', '2. Touche ensuite le bon endroit sur la photo.', '2. Tik daarna in de foto op de juiste plek.'],
  'Tipp zuerst oben an, was nicht stimmt.': ['First tap what’s wrong above.', 'Touche d’abord au-dessus ce qui ne va pas.', 'Tik eerst hierboven aan wat niet klopt.'],
  'Farbe übernommen.': ['Colour updated.', 'Couleur reprise.', 'Kleur overgenomen.'],
  '👀 Gesicht sitzt schief': ['👀 Face not lined up', '👀 Visage de travers', '👀 Gezicht zit scheef'],
  'Farbe vom Oberteil': ['Top colour', 'Couleur du haut', 'Kleur van bovenstuk'],
  '2. Tipp im Foto nacheinander auf beide Augen.': ['2. Tap one eye in the photo, then the other.', '2. Touche un œil sur la photo, puis l’autre.', '2. Tik in de foto op het ene oog en dan op het andere.'],
  '2. Tipp im Foto auf die Haut. Arme und Hände bekommen diese Farbe.': ['2. Tap your skin in the photo. Arms and hands get that colour.', '2. Touche ta peau sur la photo. Les bras et les mains prennent cette couleur.', '2. Tik in de foto op je huid. Armen en handen krijgen die kleur.'],
  'Hier ansehen, wie es im Spiel aussieht:': ['See how it looks in the game:', 'Regarde ce que ça donne dans le jeu :', 'Bekijk hier hoe het er in het spel uitziet:'],
  'Figur': ['Character', 'Personnage', 'Figuur'],
  'Kombat': ['Kombat', 'Kombat', 'Kombat'],
  'Kart': ['Kart', 'Kart', 'Kart'],
  'Rennen': ['Race', 'Course', 'Race'],
  '2. Tipp im Foto auf die Haare. Die Figur bekommt diese Farbe.': ['2. Tap your hair in the photo. The character gets that colour.', '2. Touche tes cheveux sur la photo. Le personnage prend cette couleur.', '2. Tik in de foto op je haar. Het figuur krijgt die kleur.'],
  '2. Tipp im Foto auf das Oberteil. Die Figur bekommt diese Farbe.': ['2. Tap your top in the photo. The character gets that colour.', '2. Touche ton haut sur la photo. Le personnage prend cette couleur.', '2. Tik in de foto op je bovenstuk. Het figuur krijgt die kleur.'],
  '2. Tipp im Foto auf den Bart. Die Figur bekommt diese Farbe.': ['2. Tap your beard in the photo. The character gets that colour.', '2. Touche ta barbe sur la photo. Le personnage prend cette couleur.', '2. Tik in de foto op je baard. Het figuur krijgt die kleur.'],
  '2. Tipp im Foto auf den Hut. Die Figur bekommt diese Farbe.': ['2. Tap your hat in the photo. The character gets that colour.', '2. Touche ton chapeau sur la photo. Le personnage prend cette couleur.', '2. Tik in de foto op je hoed. Het figuur krijgt die kleur.'],
  'Name im Spiel (höchstens 10 Zeichen)': ['Your name or nickname (required, max. 10 characters)', 'Ton nom ou surnom (obligatoire, 10 caractères max.)', 'Je naam of bijnaam (verplicht, max. 10 tekens)'],
  'Dein Name oder Spitzname (Pflicht, höchstens 10 Zeichen)': ['Your name or nickname (required, max. 10 characters)', 'Ton nom ou surnom (obligatoire, 10 caractères max.)', 'Je naam of bijnaam (verplicht, max. 10 tekens)'],
  'Gesicht': ['Face', 'Visage', 'Gezicht'], 'Hautfarbe': ['Skin colour', 'Couleur de peau', 'Huidskleur'], 'Form': ['Shape', 'Forme', 'Vorm'], 'Augenfarbe': ['Eye colour', 'Couleur des yeux', 'Oogkleur'], 'Augenbrauen': ['Eyebrows', 'Sourcils', 'Wenkbrauwen'], 'Bartfarbe': ['Beard colour', 'Couleur de la barbe', 'Baardkleur'], 'Frisur': ['Hairstyle', 'Coiffure', 'Kapsel'], 'Haarfarbe': ['Hair colour', 'Couleur des cheveux', 'Haarkleur'],
  'Brille, Hut, Schmuck': ['Glasses, hat, jewellery', 'Lunettes, chapeau, bijoux', 'Bril, hoed, sieraden'], 'Brille': ['Glasses', 'Lunettes', 'Bril'], 'Kopfbedeckung': ['Headwear', 'Couvre-chef', 'Hoofddeksel'], 'Hutfarbe': ['Hat colour', 'Couleur du chapeau', 'Hoedkleur'], 'Ohrringe': ['Earrings', 'Boucles d’oreilles', 'Oorbellen'],
  'Kleidung und Farbe': ['Clothes and colour', 'Vêtements et couleur', 'Kleding en kleur'], 'Logo auf dem Oberteil': ['Logo on the top', 'Logo sur le haut', 'Logo op het bovenstuk'], 'Hose': ['Trousers', 'Pantalon', 'Broek'], 'Farbe von Kart und Gürtel': ['Colour of kart and belt', 'Couleur du kart et de la ceinture', 'Kleur van kart en riem'], 'Mit Logo': ['With logo', 'Avec logo', 'Met logo'], 'Ohne': ['Without', 'Sans', 'Zonder'],
  'Glatze': ['Bald', 'Chauve', 'Kaal'], 'Ganz kurz': ['Very short', 'Très court', 'Heel kort'], 'Kurz': ['Short', 'Court', 'Kort'], 'Seitlich': ['Side part', 'Sur le côté', 'Zijscheiding'], 'Hochgestylt': ['Quiff', 'Coiffé en hauteur', 'Omhoog'], 'Irokese': ['Mohawk', 'Crête', 'Hanenkam'], 'Afro': ['Afro', 'Afro', 'Afro'], 'Locken': ['Curls', 'Boucles', 'Krullen'], 'Kinnlang': ['Chin length', 'Au menton', 'Kinlengte'], 'Lang': ['Long', 'Long', 'Lang'], 'Lang, wellig': ['Long, wavy', 'Long, ondulé', 'Lang, golvend'], 'Dutt': ['Bun', 'Chignon', 'Knot'], 'Zopf': ['Ponytail', 'Queue de cheval', 'Staart'], 'Dreads': ['Dreads', 'Dreads', 'Dreads'],
  'Keiner': ['None', 'Aucun', 'Geen'], 'Keine': ['None', 'Aucune', 'Geen'], 'Stoppeln': ['Stubble', 'Barbe de trois jours', 'Stoppels'], 'Schnurrbart': ['Moustache', 'Moustache', 'Snor'], 'Kinnbart': ['Goatee', 'Bouc', 'Sik'], 'Vollbart': ['Full beard', 'Barbe pleine', 'Volle baard'], 'Langer Bart': ['Long beard', 'Longue barbe', 'Lange baard'],
  'Rund': ['Round', 'Rond', 'Rond'], 'Eckig': ['Square', 'Carré', 'Vierkant'], 'Sonnenbrille': ['Sunglasses', 'Lunettes de soleil', 'Zonnebril'], 'Kappe': ['Cap', 'Casquette', 'Pet'], 'Mütze': ['Beanie', 'Bonnet', 'Muts'], 'Fischerhut': ['Bucket hat', 'Bob', 'Vissershoed'], 'Stirnband': ['Headband', 'Bandeau', 'Hoofdband'], 'Oval': ['Oval', 'Ovale', 'Ovaal'], 'Kantig': ['Angular', 'Anguleux', 'Hoekig'], 'Schmal': ['Narrow', 'Étroit', 'Smal'], 'Creolen': ['Hoops', 'Créoles', 'Ringen'], 'Ohrstecker': ['Studs', 'Puces', 'Knopjes'], 'Tunnel': ['Tunnels', 'Écarteurs', 'Tunnels'], 'Fein': ['Thin', 'Fins', 'Dun'], 'Normal': ['Normal', 'Normaux', 'Normaal'], 'Dick': ['Thick', 'Épais', 'Dik'],
  'Spezial-Attacke': ['Special move', 'Attaque spéciale', 'Speciale aanval'],
  'Ich bin einverstanden, dass meine Figur mit meinem Gesicht und mein Name im Spiel und auf der Bestenliste erscheinen. Out of Control speichert beides auf dem Spielgerät und im eigenen Drive, bis ich es hier lösche oder die Crew alles löscht. Unter 18: Ein Elternteil ist einverstanden.': ['I agree that my character with my face and my name appear in the game and on the leaderboard. Out of Control stores both on the game device and in its own Drive until I delete them here or the crew deletes everything. Under 18: a parent agrees.', 'J’accepte que mon personnage avec mon visage et mon nom apparaissent dans le jeu et au classement. Out of Control enregistre les deux sur l’appareil de jeu et dans son propre Drive jusqu’à ce que je les supprime ici ou que l’équipe efface tout. Moins de 18 ans : un parent est d’accord.', 'Ik ga ermee akkoord dat mijn figuur met mijn gezicht en mijn naam in het spel en op de ranglijst verschijnen. Out of Control bewaart beide op het spelapparaat en in de eigen Drive, tot ik ze hier verwijder of de crew alles wist. Onder 18: een ouder gaat akkoord.'],
  '✅ Ins Spiel': ['✅ Into the game', '✅ Dans le jeu', '✅ Het spel in'],
  'Gesicht wird gesucht …': ['Looking for your face …', 'Recherche du visage …', 'Gezicht zoeken …'], 'Kein Gesicht gefunden. Tipp im Foto auf beide Augen.': ['No face found. Tap both eyes in the photo.', 'Aucun visage trouvé. Touche les deux yeux sur la photo.', 'Geen gezicht gevonden. Tik in de foto op beide ogen.'],
  'Gesicht übernommen. Jetzt die Frisur wählen.': ['Got your face. Now pick a hairstyle.', 'Visage repris. Choisis maintenant la coiffure.', 'Gezicht overgenomen. Kies nu je kapsel.'],
  'Jetzt das andere Auge antippen.': ['Now tap the other eye.', 'Touche maintenant l’autre œil.', 'Tik nu op het andere oog.'],
  'Tipp im Foto auf beide Augen.': ['Tap both eyes in the photo.', 'Touche les deux yeux sur la photo.', 'Tik in de foto op beide ogen.'],
  'Das war zweimal dasselbe Auge. Bitte noch einmal.': ['That was the same eye twice. Please try again.', 'C’était deux fois le même œil. Réessaie.', 'Dat was twee keer hetzelfde oog. Probeer opnieuw.'],
  '👀 Augen': ['👀 Eyes', '👀 Yeux', '👀 Ogen'],
  'Echtes Gesicht': ['Real face', 'Vrai visage', 'Echt gezicht'],
  'Gezeichnet': ['Drawn', 'Dessiné', 'Getekend'],
  'Dieses Bild kann das Handy nicht öffnen.': ['Your phone can’t open this picture.', 'Ton téléphone ne peut pas ouvrir cette image.', 'Je telefoon kan deze foto niet openen.'],
  'Bitte einen Namen eintragen.': ['Please enter a name.', 'Merci d’entrer un nom.', 'Vul een naam in.'], 'Bitte einen Namen eintragen (A bis Z und Zahlen).': ['Please enter a name (A to Z and numbers).', 'Merci d’entrer un nom (A à Z et chiffres).', 'Vul een naam in (A tot Z en cijfers).'], 'Bitte erst das Häkchen setzen.': ['Please tick the box first.', 'Coche d’abord la case.', 'Vink eerst het vakje aan.'],
  'Den Namen gibt es schon. Bitte einen anderen nehmen.': ['That name is taken. Please pick another one.', 'Ce nom est déjà pris. Choisis-en un autre.', 'Die naam bestaat al. Kies een andere.'],
  'Gerade sind alle Plätze voll. Versuch es in ein paar Minuten noch mal.': ['All spots are taken right now. Try again in a few minutes.', 'Toutes les places sont prises. Réessaie dans quelques minutes.', 'Alle plekken zijn nu bezet. Probeer het over een paar minuten opnieuw.'],
  'Zu viele neue Figuren. Bitte zehn Minuten warten.': ['Too many new characters. Please wait ten minutes.', 'Trop de nouveaux personnages. Attends dix minutes.', 'Te veel nieuwe figuren. Wacht tien minuten.'],
  'Figur wird gebaut …': ['Building your character …', 'Création du personnage …', 'Figuur wordt gemaakt …'], 'Die Figur ist nicht vollständig angekommen. Bitte noch einmal speichern.': ['Your character didn’t arrive completely. Please save again.', 'Ton personnage n’est pas arrivé en entier. Enregistre encore une fois.', 'Je figuur is niet volledig aangekomen. Sla nog een keer op.'], 'Die Figur ist unvollständig.': ['The character is incomplete.', 'Le personnage est incomplet.', 'Het figuur is niet compleet.'], 'Das hat nicht geklappt.': ['That didn’t work.', 'Ça n’a pas marché.', 'Dat is niet gelukt.'], 'Bitte die Seite neu laden.': ['Please reload the page.', 'Recharge la page.', 'Laad de pagina opnieuw.'],
  'Keine Verbindung. Bist du im WLAN für die Spiele?': ['No connection. Are you on the gaming Wi-Fi?', 'Pas de connexion. Es-tu sur le Wi-Fi des jeux ?', 'Geen verbinding. Zit je op de wifi van de spellen?'],
  'Fertig!': ['Done!', 'Terminé !', 'Klaar!'], 'So sieht die Figur im Spiel aus:': ['This is you in the game:', 'Te voilà dans le jeu :', 'Zo zie je eruit in het spel:'], 'OK': ['OK', 'OK', 'OK']
};
/* ---------- Uebersetzer: schaut zu, was auf der Seite erscheint ---------- */
let spr = SPR.includes(merk.get('gz_spr')) ? merk.get('gz_spr') : 'en';
const ur = new WeakMap(), LUECKE = new Set(), iS = () => gastAn ? SPR.indexOf(spr) - 1 : -1;
function wort(t) { const k = t.trim(); if (!/\p{L}/u.test(k)) return t; const z = W[k]; if (!z) { if (!Object.values(ATTACKE).some(a => a[1] === k || a.join(' ') === k)) LUECKE.add(k); return t; } return iS() < 0 ? t : t.replace(k, () => z[iS()]); }
function knoten(n) {
  if (n.nodeType === 3) {
    if (n.parentElement?.closest('[data-notr],svg,script,style,#oocNav')) return;
    let u = ur.get(n); if (!u || u.zu !== n.data) ur.set(n, u = { de: n.data, zu: n.data }); const z = wort(u.de); u.zu = z; if (z !== n.data) n.data = z; return;
  }
  if (n.nodeType !== 1 || n.matches('svg,script,style,[data-notr],#oocNav')) return;
  const a = n.getAttribute('aria-label'); if (a) { let u = ur.get(n); if (!u || u.zu !== a) ur.set(n, u = { de: a, zu: a }); const z = /#[0-9a-f]{6}$/.test(u.de) ? u.de.replace(/^(.*) (#\w+)$/, (_, x, f) => wort(x) + ' ' + f) : wort(u.de); u.zu = z; if (z !== a) n.setAttribute('aria-label', z); }
  n.childNodes.forEach(knoten);
}
new MutationObserver(l => { if (gastAn) for (const m of l) { if (m.type === 'characterData') knoten(m.target); else m.addedNodes.forEach(knoten); } }).observe(document.body, { childList: true, characterData: true, subtree: true });
function sprache(s) { spr = s; merk.set('gz_spr', s); document.documentElement.lang = s; knoten(document.body); }

/* ---------- Gaeste-Seite ---------- */
function ichBin() { let i = merk.get('gz_ich'); if (!/^[0-9a-f]{32}$/.test(i || '')) { i = ichBin.neu || [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join(''); ichBin.neu = i; merk.set('gz_ich', i); } return i; }
const gastRuf = (fn, a = {}) => ruf(fn, { ...a, ich: ichBin() });
async function gastSeite() {
  gastAn = true; document.documentElement.lang = spr;
  $('#app').innerHTML = '<div class="w start mitte"><img src="logo.png" alt=""><p class="hin">Lädt …</p></div>';
  try { G = await gastRuf('gaststart'); } catch (e) { $('#app').innerHTML = `<div class="w start mitte"><img src="logo.png" alt=""><p>${esc(e.message)}</p><button class="kn gr">Noch einmal</button></div>`; $('#app button').onclick = gastSeite; return; }
  gastMalen();
}
function gastMalen() {
  if (!gastAn) return;
  const m = G.meine; GESICHT = m ? gesichtAus(m.bild) : GESICHT; const zuletzt = G.frueher[0], crew = !!token;
  $('#app').innerHTML = `<div class="w"><div class="kopf"><img class="lo" src="logo.png" alt="Out of Control"><h1>In-Motion Gaming</h1><select class="ik" data-spr data-notr aria-label="Sprache">${SPR.map(s => `<option value="${s}"${s === spr ? ' selected' : ''}>${s.toUpperCase()}</option>`).join('')}</select><button class="ik" data-adm aria-label="Crew-Anmeldung">🔑</button></div><main>${m ? `<div class="karte mitte"><div class="ich"><svg viewBox="40 10 250 300">${figurSvg({ ...START, ...m.figur }, 0, false)}</svg></div><h2 class="nam" data-notr>${esc(m.name)}</h2><p><b>${m.wartet ? 'Die Crew schaut noch kurz drüber.' : m.an ? 'Du bist im Spiel!' : 'Deine Figur macht gerade Pause.'}</b></p><p class="hin">${m.wartet ? 'Danach ist deine Figur im Spiel.' : m.an ? 'Such deine Figur in der Auswahl. Sie erscheint, sobald die laufende Runde vorbei ist.' : 'Frag die Crew, wenn du wieder mitspielen willst.'}</p><p class="hin">Du kannst das WLAN jetzt wieder verlassen.</p></div>${G.offen ? '<button class="kn gr" data-los>✏️ Figur ändern</button>' : ''}<button class="kn rot" data-mw>🗑️ Mich aus dem Spiel löschen</button>`
    : `<div class="karte mitte"><img class="bsp" src="beispiel.png" alt=""><h2>${zuletzt ? 'Deine Figur hat Platz für andere gemacht.' : 'Werde zur Spielfigur!'}</h2><p>${zuletzt ? 'Deine Ergebnisse stehen noch auf der Bestenliste. Du kannst dir einfach eine neue Figur machen.' : 'Mach ein Selfie. Daraus wird deine eigene Figur für Kabel Kombat und Kabel Kart.'}</p></div>${G.offen ? '<button class="kn gr" data-los>📷 Los geht’s</button>' : '<div class="war"><b>Die Anmeldung ist gerade zu.</b><br>Frag die Crew oder schau später noch mal vorbei.</div>'}${zuletzt ? '<button class="kn rot" data-mw>🗑️ Auch meine Ergebnisse löschen</button>' : ''}`}<a class="kn" href="tafel.html">🏆 Bestenliste ansehen</a></main></div>`;
  $('[data-spr]').onchange = e => sprache(e.target.value);
  $('[data-adm]').onclick = () => gastEnde(crew);
  const l = $('[data-los]'); if (l) l.onclick = () => gastFenster(m ? { ...m, id: 'ich' } : null, true);
  const w = $('[data-mw]'); if (w) w.onclick = () => frage('Mich löschen', 'Deine Figur, dein Name und deine Ergebnisse werden gelöscht. Das geht nicht rückgängig.', 'Ja, löschen', async () => { G = await gastRuf('meinsweg'); entwurf = null; melde('Gelöscht. Du bist nicht mehr im Spiel.'); });
  if (!m && !gastMalen.warm) { gastMalen.warm = 1; logoLaden().catch(() => {}); }
}
function gastEnde() { gastAn = false; document.documentElement.lang = 'de'; entwurf = null; anmelden(true); }
setInterval(() => { if (gastAn && G && !stapel.length && !document.hidden) gastRuf('gaststart').then(d => { if (gastAn && !stapel.length && JSON.stringify(d) !== JSON.stringify(G)) { G = d; gastMalen(); } }).catch(() => {}); }, 8000);

/* ---------- Admin: Gaeste melden sich selbst an ---------- */
const schalter = (k, an, t, h) => `<div class="gz"><span class="mi" style="flex:1"><b style="white-space:normal">${t}</b><small>${h}</small></span><button class="sch" role="switch" aria-checked="${an}" aria-label="${t}" data-zg="${k}"></button></div>`;
const gastKarte = () => NETZ || !D.zugang ? '' : `<details data-s="qr"><summary>📲 Gäste per QR-Code <small>${D.zugang.an ? 'offen' : 'zu'}</small></summary><div>${schalter('an', !!D.zugang.an, 'Anmeldung offen', 'Gäste machen sich ihre Figur am eigenen Handy.')}${schalter('frei', !!D.zugang.frei, 'Erst freigeben', 'Neue Figuren kommen erst ins Spiel, wenn du sie einschaltest.')}<button class="kn gr" data-schild>🖨️ QR-Schild</button><p class="hin">Sind alle ${D.max} Plätze voll, macht die älteste selbst gemachte Figur Platz. Ihre Ergebnisse bleiben stehen. Figuren, die du angelegt hast, bleiben immer.</p></div></details>`;
function gastKarteLos() {
  $$('[data-zg]').forEach(b => { b.onclick = () => tu(null, async () => { const v = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', v); await ruf('zugang', { k: b.dataset.zg, v: +v }).finally(frisch); }); });
  const s = $('[data-schild]'); if (s) s.onclick = e => tu(e.target, schildFenster);
}
/* ---------- QR-Schild, 15 x 10 cm ---------- */
let ooc = null;
const wifi = w => { const e = x => x.replace(/([\\;,:"])/g, '\\$1'); return w.pw ? `WIFI:T:WPA;S:${e(w.name)};P:${e(w.pw)};;` : `WIFI:T:nopass;S:${e(w.name)};;`; };
async function schildMalen(s) {
  if (!ooc) { const b = new Image(); b.src = 'ooc.png'; await b.decode(); ooc = b; }
  const c = leinwand(1800, 1200), x = c.getContext('2d'), T = (t, X, Y, g, f = 800) => { let h = g; do x.font = `${f} ${h}px system-ui,"Segoe UI",Roboto,sans-serif`; while (x.measureText(t).width > (X === 900 ? 1680 : 780) && --h > 20); x.fillText(t, X, Y); };
  x.fillStyle = '#fff'; x.fillRect(0, 0, 1800, 1200); x.fillStyle = '#000'; x.textAlign = 'center';
  T('GET IN THE GAME!', 900, 150, 132, 900); T('Scan, take a selfie, play as yourself.', 900, 222, 52, 600);
  const teile = s.wlan ? [['1. Join the Wi-Fi', wifi(s.wlan), 'Wi-Fi: ' + s.wlan.name, 470], ['2. Then this code', s.seite, 'Android: 3 steps on your phone first', 1330]] : [['Make your character', s.seite, s.seite.replace(/^http:\/\/|\/$/g, ''), 900]];
  for (const [t, q, u, X] of teile) { qrMalen(x, q, X - 340, 340, 680, ooc); x.fillStyle = '#000'; T(t, X, 315, 64); T(u, X, 1085, 44, 600); }
  T(s.wlan ? 'Page already open? Then you don’t need code 2.' : 'OUT OF CONTROL · IN-MOTION GAMING', 900, 1165, 40, 800); return c;
}
async function schildFenster() {
  const s = await ruf('schild'); let weg = s.ort ? 'ort' : 'box';
  fenster('QR-Schild', `<h2>Welches WLAN benutzen die Gäste?</h2><div class="opt"><button data-w="box">WLAN vom Raspberry</button><button data-w="ort"${s.ort ? '' : ' disabled'}>WLAN vor Ort</button></div><p class="hin" data-hi></p><div class="bogen" data-bo></div><button class="kn gr" data-dr>🖨️ Drucken</button><button class="kn" data-sp>💾 Als Bild speichern</button><p class="hin">Gedacht für 15 × 10 cm, auf A5 geht es auch. Das WLAN-Passwort steckt im ersten Code. Stell das Schild deshalb nicht ins Internet.</p>`, w => {
    const male = async () => { $$('[data-w]', w).forEach(b => b.setAttribute('aria-pressed', b.dataset.w === weg)); const a = s[weg];
      $('[data-hi]', w).textContent = weg === 'ort' ? `Der Raspberry ist im WLAN „${a.wlan.name}“. Ändert sich der Ort oder die Adresse ${a.seite}, brauchst du ein neues Schild. Probier es vorher mit deinem Handy: Manche Gäste-WLANs lassen Geräte nicht miteinander reden. Dann nimm das WLAN vom Raspberry.` : a.wlan ? `Geht immer, auch ohne Internet.${s.ort ? '' : ' „WLAN vor Ort“ geht erst, wenn der Raspberry dort verbunden ist (⚙️ Mehr).'}` : 'Das WLAN vom Raspberry ist noch nicht eingerichtet. Deshalb fehlt der erste Code.';
      const c = await schildMalen(a), i = new Image(); i.alt = 'QR-Schild'; i.src = c.toDataURL('image/png'); $('[data-bo]', w).replaceChildren(i); };
    $$('[data-w]', w).forEach(b => { b.onclick = () => { weg = b.dataset.w; tu(null, male); }; }); tu(null, male);
    $('[data-dr]', w).onclick = () => window.print();
    $('[data-sp]', w).onclick = () => { const a = document.createElement('a'); a.href = $('[data-bo] img', w).src; a.download = 'In-Motion-Gaming_QR-Schild.png'; a.click(); };
  });
}
/* ---------- WLAN vor Ort ---------- */
const lageText = l => !l.stick ? ['', 'Der WLAN-Stick steckt nicht.'] : !l.netz ? ['', 'Nicht verbunden.'] : ['an', `Verbunden mit „${l.netz}“.${l.da === 'anmeldung' ? ' Dieses WLAN verlangt eine Anmeldung im Browser, das kann der Raspberry nicht.' : l.da === 'ja' ? '' : ' Dort gibt es gerade kein Internet.'}`];
const wlanKarte = () => NETZ || !D.wlan ? '' : `<details data-s="wlan"><summary>📶 WLAN vor Ort <small>${esc(D.wlan.lage.netz || 'nicht verbunden')}</small></summary><div><p class="pkt"><span class="${lageText(D.wlan.lage)[0]}"><i></i>${esc(lageText(D.wlan.lage)[1])}</span></p><p class="hin">Der Raspberry merkt sich jedes WLAN. Die Konsole bleibt immer im WLAN „${esc(D.wlan.eigen || 'Gaming')}“. Geh zum Umstellen mit dem Handy auch dorthin, dann bleibst du verbunden.</p><button class="kn gr" data-wl>WLANs suchen</button></div></details>`;
function wlanKarteLos() { const b = $('[data-wl]'); if (b) b.onclick = e => tu(e.target, wlanFenster); }
async function wlanFenster() {
  const r = await ruf('wlan'), l = [...r.netze, ...r.gemerkt.map(name => ({ name, kennt: true }))];
  fenster('WLAN vor Ort', `<p class="hin">${esc(lageText(r.lage)[1])}</p><div class="karte">${l.map((n, i) => { const an = n.name === r.lage.netz, da = n.stark !== undefined; return `<div class="gz"><span style="flex:1;min-width:0"><b>${esc(n.name)}</b><small>${an ? 'verbunden' : [!da ? 'nicht in Reichweite' : n.stark > 65 ? 'starker Empfang' : n.stark > 40 ? 'mittlerer Empfang' : 'schwacher Empfang', n.kennt ? 'gemerkt' : n.offen ? 'ohne Passwort' : ''].filter(Boolean).join(' · ')}</small></span>${an ? '✅' : `${n.kennt ? `<button class="ik" data-vg="${i}" aria-label="${esc(n.name)} vergessen">🗑️</button>` : ''}${da ? `<button class="ik" data-vb="${i}">Verbinden</button>` : ''}`}</div>`; }).join('') || '<p class="leer">Kein WLAN gefunden.</p>'}</div><button class="kn" data-vs>Anderer Name (verstecktes WLAN)</button>`, w => {
    $$('[data-vg]', w).forEach(b => { b.onclick = () => frage('WLAN vergessen?', `„${l[b.dataset.vg].name}“ aus dem Raspberry löschen?`, 'Vergessen', () => ruf('wlanweg', { name: l[b.dataset.vg].name })); });
    $$('[data-vb]', w).forEach(b => { const n = l[b.dataset.vb]; b.onclick = () => n.kennt || n.offen ? tu(b, () => wlanAn(n.name, '')) : wlanPasswort(n.name); });
    $('[data-vs]', w).onclick = () => wlanPasswort('');
  });
}
function wlanPasswort(name) {
  fenster(name || 'Verstecktes WLAN', `<form>${name ? '' : '<label class="f">Name vom WLAN<input type="text" maxlength="32" autocapitalize="off" autocomplete="off" data-n required></label>'}<label class="f">WLAN-Passwort<input type="password" maxlength="63" autocapitalize="off" autocomplete="off" spellcheck="false" data-p${name ? ' required minlength="8"' : ''}></label><button class="kn gr">Verbinden</button></form>`, w => {
    $('form', w).onsubmit = e => { e.preventDefault(); tu($('form .gr', w), () => wlanAn(name || $('[data-n]', w).value.trim(), $('[data-p]', w).value)); };
  });
}
async function wlanAn(name, pw) {
  await ruf('wlanan', { name, pw }); melde(`Verbinde mit „${name}“ …`); let s = { stand: 'laeuft' }; const ende = Date.now() + 120000;
  while (s.stand === 'laeuft' && Date.now() < ende) { await new Promise(r => setTimeout(r, 2000)); try { s = await ruf('wlanstand'); } catch { /* Handy war kurz weg */ } }
  if (s.stand !== 'ok') throw Error({ passwort: 'Das WLAN-Passwort stimmt nicht.', firma: 'Dieses WLAN braucht eine besondere Anmeldung. Das kann der Raspberry nicht.', weg: 'Dieses WLAN ist nicht in Reichweite.', laeuft: 'Keine Antwort. Ist dein Handy im WLAN vom Raspberry?' }[s.stand] || 'Verbinden hat nicht geklappt. Das vorherige WLAN bleibt.');
  schliessAlle(); await frisch(); melde(`✓ Verbunden mit „${name}“`);
}
