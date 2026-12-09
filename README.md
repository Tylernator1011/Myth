# Mythenriss

Ein 2D-Action-Platformer im Pixel-Voxel-Stil. Du reist durch Welten und Zeiten voller asiatischer Mythologien,
besiegst Monster und Bosse, nimmst Jobs an und baust deinen eigenen Charakter mit Ausrüstung, Traits und Skill-Trees.

**Stand: Tutorial im brennenden Dorf Kirihara, danach eine offene Welt aus drei Reichen.**

## Ablauf
1. **Charakter erstellen:** Volk (leicht / mittel / schwer), Name und Farben. Alles andere schaltet man im Spiel frei.
2. **Aufwachen** im Dorf Kirihara, das gerade von Oni überfallen wird: Häuser brennen, Dorfbewohner fliehen.
3. **Der Älteste** erklärt die Lage. Laufen, Springen und Doppelsprung lernt man an Karren und Kisten.
4. **Das Fass:** drei Startwaffen (Tantō leicht, Bō-Stab mittel, Kanabō schwer). Man nimmt eine mit.
   Ist sie schwerer als das eigene Volk, wird angezeigt, wie viel langsamer man damit ist.
5. **Kämpfe mit Hinweisen:** Schlagkette und schwerer Schlag, Uppercut und Luftkombo, Dash durch eine Feuerwand,
   Packen, Werfen und Downslam gegen einen großen Oni.
6. **Boss: Kommandant Gōzan.** Unaufhaltsam, bis seine Haltung bricht. Keulenschwung, Bodenschlag mit Wellen
   (drüberspringen), Sturmangriff (ausweichen; rennt er gegen die Wand, ist er betäubt), ruft ab halber Kraft Verstärkung.
7. **Sieg:** Das Feuer erlischt, die Dorfbewohner jubeln, man erhält den ersten Skill-Tree (Sonnenrad).
   Danach öffnet sich die Welt. Im Titelmenü ist zusätzlich die Trainingsarena offen.

Stirbt man im Tutorial, geht es am Anfang des letzten Kampfabschnitts weiter.

## Offene Welt: drei Reiche
Kirihara ist der Mittelpunkt. Die Räume hängen wie in einem Metroidvania zusammen. Die Menschenwelt ist frei, **Himmel und Unterwelt sind versiegelt**.
**Im Moment sind beide Reiche ganz verschlossen** (graues Siegel, „NOCH VERSCHLOSSEN“), auch mit Schlüssel. Wer zuletzt dort stand, wacht in Kirihara auf. Später:
- **Unterwelt:** Das Siegel tief in der Höhle unter dem Bambushain öffnet nur die **Totenlaterne**. Sie liegt im Fuchswald (ganz im Westen).
- **Himmel:** Das Wolkensiegel über dem Gipfel des Kunlun öffnet nur die **Himmelsfeder**. Sie liegt an der Küste von Ise (ganz im Osten).
- Beide Schlüssel-Truhen sind **bewacht**: Sie gehen erst auf, wenn alle Gegner im Raum besiegt sind. Der Älteste verrät, wo man suchen muss.

| Reich | Räume | Gegner |
|---|---|---|
| **Menschenwelt** | Kirihara, Bambushain, Kappa-Teich, Fuchswald von Inari, Bergpfad, Reisterrassen, Küste von Ise, Gipfel des Kunlun, Tiefe Höhle, *neu:* Kirschhügel, Kranichsee, Nebelwald, Kranichpass, Perlenbucht, Sturmklippen | Kappa, Oni-Plünderer, Oni, Raijū |
| **Himmel** (über dem Gipfel) | Wolkentor, Wolkenmeer, Jadepalast, Donnergipfel, Pfirsichgarten, Sternenbrücke, *neu:* Mondtempel, Drachenturm, Thron des Jadekaisers, Sonnenpalast, Jadeterrassen, Wolkenschlucht, Raijins Feste | Himmelssoldaten (Tianbing), Raijū |
| **Unterwelt / Yomi** (unter dem Bambushain) | Yomi-Tor, Sanzu-Fluss, Knochenfeld, Halle des Enma, Blutteich, Nadelberg, *neu:* Aschefeld, Kettenschlucht, Eishölle Guren, Wurmgruben, Ahnengruft | Onibi (Irrlichter), Gaki, Gozu und Mezu |

- **Große Gebiete:** Die 18 neuen Gebiete sind mehrstöckig (bis zu 10 Kartenfelder breit oder 3 Stockwerke hoch) und werden in `src/worldgen.js` aus festen Bauplänen gebaut. Sie sehen also immer gleich aus. Truhen gibt es dort noch keine.
- **Schreine:** rasten (Benutzen-Taste) heilt Leben und Ki und speichert. Stirbt man, wacht man am letzten Schrein auf.
- **Gegner kehren erst nach 5 Minuten Spielzeit zurück**, egal wie oft man den Raum verlässt und wieder betritt. Gegner können auch durch Durchgänge laufen (sie tauchen nach 45 Sekunden wieder auf).
- **Truhen:** Waffen (Jian, Guandao, fehlende Startwaffen), Rüstungen (Lamellen, Ō-Yoroi), die vier legendären Traits und Lebens-Upgrades (z. B. Pfirsich der Unsterblichkeit) sind in der Welt versteckt.
- **Rundwege:** Himmel und Unterwelt haben Schleifen (Wolkentor → Pfirsichgarten → Sternenbrücke → Jadepalast → Wolkenmeer).
- **Gefahren:** Dornen, Lava, Blitze und der Sturz durch die Wolken kosten Leben und setzen dich auf sicheren Boden zurück. Gegner, die man hineinwirft, sterben.
- **Karte** (M, Tab oder Select am Gamepad): zeigt nur Orte, an denen man schon war, in der Farbe ihres Reichs, mit Schreinen und noch vollen Truhen. Sie zoomt mit, je mehr man entdeckt.
- **Onibi-Feuerbälle** kann man mit einer Parade zurückschleudern.

## Menü (Esc)
Komplett schwarz mit goldenen, leuchtenden Tabs. **Q / E** wechseln die Tabs.
- **Charakter:** füllt den ganzen Bildschirm. Links die 4 Ausrüstungs-Slots (Waffe, Rüstung, Talisman, Relikt) und darunter das Inventar: Slot anklicken, dann ein Teil im Inventar anklicken, um es auszurüsten. Beim Drüberfahren zeigt die Beschreibung Werte und Vergleich, und die große Figur in der Mitte trägt das Teil schon. Rechts alle Werte und darunter die 3 Trait-Plätze: „Ablegen“ macht einen Platz frei, ein Klick auf ein gefundenes Trait legt es an (Drüberfahren zeigt die Wirkung).
- **Inventar:** nur was du wirklich besitzt: Materialien, Verbrauchsgüter mit „Benutzen“ und wie viel Ausrüstung du hast.
- **Quests:** laufende Quests mit Teil, Zielen (erledigt, aktuell, noch geheim) und Belohnung. „Verfolgen“ zeigt eine Quest oben rechts im Spiel, Brett-Aufträge kann man aufgeben. Rechts alles Erledigte, nach Questlines sortiert.
- **Skill-Baum:** bis zu 3 gelernte Trees nebeneinander, jeder mit verbundenen Knoten (Techniken und Passive), die mit
  Skillpunkten gelernt und verbessert werden. Rechts stehen die Details, unten die 5 Tasten. Siehe „Skill-System“.
- **System:** Einstellungen (Tutorial-Hinweise, Bildschirmwackeln, Schadenszahlen, Vollbild), Steuerung (zwei Plätze pro Aktion, Tasten, Maustasten oder Mausrad) und Tutorials mit allen Tastenkombinationen in deiner Belegung und den Angriffen deiner Waffe. Dazu Weiterspielen, letzter Checkpoint, zurück ins Hauptmenü.

## Quests
Drei Arten, wie Quests beginnen:
- **Questbrett** in Kirihara (links neben Hana): freie Aufträge, höchstens 3 gleichzeitig. Gegner jagen (wiederholbar), Truhen öffnen, neue Orte entdecken, 30er-Trefferkette, Kopfgeld auf Fengxi.
- **Personen:** **Hana die Reisende** steht in Kirihara (! über dem Kopf = neuer Auftrag, ? = sie wartet auf dich). Ihre Questline hat 5 Teile, vom Bambushain bis zum Kampf gegen Fengxi; am Ende gibt es eine Waffe.
- **Ereignisse:** starten beim Betreten eines Gebiets. *Der verlorene Wächter* (Kranichpass, 3 Teile, endet beim Ältesten mit einer Rüstung), *Fluch der Kirschblüte* (Kirschhügel, 3 Teile), *Spuren eines Riesen* (Maulbeerhain), *Der Steinaffe* (Nebelwald).

Ziele: Gegner besiegen (bestimmte Art und/oder Ort), Ort besuchen, am Schrein rasten, mit jemandem reden, Boss besiegen, Relikt finden. Belohnungen: Erfahrung, Skillpunkte, mehr maximales Leben, Waffen und Rüstungen. Der Fortschritt steht im Spielstand.

## Traits und Mon
- **Mon** ist das Geld. Es fällt von besiegten Gegnern (stärkere geben mehr), liegt in jeder Truhe und gibt es für jede Quest. Oben links neben den Traits steht, wie viel du hast.
- **Weiser Sōen** in Kirihara (links vom Questbrett, ! = er kann dir Karten legen): Für Mon legt er **3 Karten** mit Traits hin (echte Spielkarten mit Seltenheit, Schriftzeichen und Wirkung, direkt über dem Dorf ohne Hintergrund), eine davon nimmst du. Jedes Legen wird teurer (80 Mon, dann +40). Die Karten bleiben liegen, bis du gewählt hast. Sind alle 3 Plätze belegt, musst du beim Nehmen eines deiner Traits ersetzen (das alte bleibt in der Sammlung).
- **75 Traits**, 3 davon gleichzeitig aktiv:

| Seltenheit | Anzahl | Beispiele |
|---|---|---|
| Gewöhnlich | 34 | +5 % Schaden, +10 Leben, schneller laufen, mehr Ki, mehr Erfahrung/Mon, +12 % mit einer bestimmten Waffe, +20 % gegen eine Gegnerart, stärkere Würfe/Slams/Uppercuts, kritische Treffer |
| Selten | 29 | Berserker, Kettenmeister, Blutdurst, Dornenpanzer, Ausweichen, Lebensquell, Kraft des Bären / Leichtes Gepäck (Waffe bzw. Rüstung zählt eine Gewichtsstufe leichter), Waffen-Spezialitäten (Tantō: jeder 4. Treffer doppelt, Bō: Gegner schweben länger, Jian: mehr Krits, Kanabō: Bosse brechen schneller, Guandao: mehr Reichweite, Fäuste: mehr Ki) |
| Episch | 8 | Wolkenläufer (+1 Luftsprung), Phönixfeder (einmal pro Rast wieder aufstehen), Drachenblut, Unerschöpflich, Geisterkörper, Vampirzahn, Titanenkraft, Waffenmeister |
| Legendär | 4 | Garuda-Schwingen, Oni-Beben, Kitsune-Schritt, Leigongs Funke (nur aus Truhen) |

## Ausrüstung, Läden und Schmied
Jedes Teil gibt es **nur auf einem Weg**: kaufen, schmieden, finden oder als seltene Beute. Was man finden muss, kann man nicht kaufen oder schmieden.
- **Waffen (26):** neben den 6 Grundwaffen viele Varianten derselben Art (z. B. Bambusstab, Eisenstab, Ruyi-Stab, Mähnenstab als Bō). Sie kämpfen wie ihre Grundwaffe, haben aber ein eigenes Modell (Krallen, Zickzack-Klinge, Sense, Flammenklinge, Stachelkeule …) und eigene Werte und Boni.
- **Rüstungen (13):** leicht, mittel, schwer, jede mit eigenem Modell (Strohhut und Strohumhang, Kapuze mit langem Mantel, Kappa-Panzer, Kabuto mit goldenen Hörnern, Oni-Helm, Keilerhelm …).
- **Talismane (15):** nur passive Wirkungen (mehr Leben, mehr Mon, Krits, Ausweichen, schneller laufen …).
- **Relikte:** eines pro Boss. *Kriegshorn des Gōzan* (Quest beim Ältesten: „Das Erbe des Kommandanten“, jeder 10. Treffer einer Kombo schickt zwei Schockwellen los). *Herz des Keilers* (aus Fengxis Material geschmiedet: unter 35 % Leben heilt es dich und du machst kurz mehr Schaden).
- **Händlerin Ume** (Kirihara): Vorräte (Onigiri, Heiltrank, Ki-Tee, Eisenerz) und Ausrüstung für Mon.
- **Schmied Tetsu** (Kirihara): Rezepte aus Materialien plus Mon. Materialien lassen Gegner fallen (Kappa-Schuppen, Gaki-Asche, Oni-Hörner, Raijū-Fell …).
- **Verbessern** beim Schmied: jede Waffe und Rüstung, die du besitzt, bis Stufe +3. Pro Stufe +6 % Schaden bzw. +3 % Schutz. Kostet Eisenerz, das Material des Teils (bei Fengxi-Teilen seine Reste) und Mon, jede Stufe mehr.
- **Fundstücke:** 8 besondere Truhen in den Gebieten (z. B. Donnerfäuste im Reisfeld, Ruyi-Stab am Kranichpass).
- **Fengxi** ist wiederholbar: 5 Minuten nach seinem Sieg kehrt er zurück. Er lässt viele Hauer, Mähnen und Schwarten und oft ein Glutherz fallen. Daraus schmiedet man Hauerklinge, Keilerkeule, Mähnenstab, Mähnenmantel, Schwartenpanzer, den Hauer-Talisman und sein Relikt. Nur von ihm selbst und sehr selten (4 %): **Fengxis Zorn** (Guandao) und die **Rüstung des Keilerkönigs**.

## Der Blumenfruchtberg (Questline „Der Stein vom Blumenfruchtberg“)
Rechts hinter den Sturmklippen liegt der **Blumenfruchtberg** mit sieben Gebieten: Blumenfruchtberg (Fuß), Pfirsichhang, Affenwald, Felsstiege (Schrein), Nebelgrat, Affenspitze und die Wasservorhang-Höhle (Schrein). Dort leben **Affen** (springen dich an, werfen Steine) und **Affenkrieger** (Bō-Stab, Sprungschlag). Sie lassen Goldenes Affenhaar fallen.

- **Volk Affe:** neu in der Charakter-Erstellung (leicht, springt am höchsten). Die Quelle in der Wasservorhang-Höhle macht jeden Helden zum Affen, nochmal baden macht es rückgängig.
- **Der Stein:** Mitten auf der Affenspitze liegt ein seltsamer, dunkler Stein. Er zeigt keinen Hinweis. Nur ein Affe kann mit ihm etwas anfangen (Benutzen-Taste direkt davor), allen anderen passiert nichts.
- **Meister Subhuti:** Über die Ostmeerküste und die Geist-Terrasse geht es zur Schrägmondhöhle. Subhuti gibt fünf Lektionen (Wasser holen, das Rätsel der drei Schläge mit der Hintertür, Kämpfen in der Luft) und lehrt am Ende die **Purzelbaumwolke**.
- **Purzelbaumwolke:** In der Luft springen, wenn kein Luftsprung mehr übrig ist. Dann fliegt man frei in alle Richtungen (7 Sekunden, am Boden wieder voll). Nochmal Springen steigt ab. Nur so erreicht man den Wolkenfels über der Schrägmondhöhle.
- **Das Ende der Welt:** Oben links im Maulbeerhain (versiegelt, bis man die Wolke hat) geht es durch den Westwind, weite Lücken zwischen Wolkeninseln, nur mit der Purzelbaumwolke. Am Ende der Welt stehen fünf Säulen. Man kämpft gegen sie, sie wehren sich nicht und brechen nicht. Dann zeigt sich, dass es Buddhas Finger sind.
- **Die Gefährten:** Buddha schickt einen nacheinander zu den Gefährten des Affen, jeder erzählt etwas über den Stein und will vorher etwas:
  - **Zhu Bajie** auf dem Gao-Hof (Aufgang über den Reisterrassen): Oni vertreiben und 3 Onigiri bringen.
  - **Sha Wujing** im Fließsandfluss (Loch im Kappa-Teich, öffnet sich durch Bajie): Kappas besiegen und seine Kette finden.
  - **Ao Guang**, Drachenkönig des Ostmeers, im Kristallpalast (über den Meeresgrund, Loch an der Ostmeerküste, öffnet sich durch Sha): den Meeresgrund aufräumen.
  - Zum Schluss zurück zu Buddha: „Ausgebildet“.
- **Die drei Bestien** (nach „Ausgebildet“ öffnet Buddhas Segen drei versiegelte Wege). Jede trägt ein Teil der Rüstung des Affenkönigs, kommt 5 Minuten nach dem Sieg wieder und hat eine zweite Phase unter 50 %:
  - **Goldpanzer-Nashorn** auf der Goldenen Weide (rechts vom Gao-Hof, über den Felsvorsprung): Ansturm bis zur Wand (dann betäubt, Felsen fallen von oben), Hornstoß, Stampfer mit Goldwellen; Phase 2 mit doppeltem Ansturm und Beben. Beute: **Goldenes Kettenhemd**.
  - **Feuerfalke** im Feuerhorst (über der Affenspitze, mit der Wolke): Federfächer (parierbar), Glutregen, Sturzflug mit Feuerspur, danach steckt er kurz fest; Phase 2 mit größeren Fächern und doppeltem Sturzflug. Beute: **Phönixfederkappe**.
  - **Wolkenhirsch** auf der Wolkenweide (rechts vom Wolkenfels): läuft durch die Luft, Luftgalopp im Bogen, Geweihschwung, Blitzwolken über dir, Wolkenstampfer mit Wellen; Phase 2 mit goldenem Schein, mehr Blitzen und Glut. Beute: **Wolkenschreiter-Stiefel**.
  - Die drei Teile sind Questgegenstände. Mit 10 Goldenem Affenhaar, 4 Eisenerz und 800 Mon schmiedet Tetsu daraus die **Rüstung des Affenkönigs** (+20 Leben, +6 % Schaden, +8 % Sprungkraft; goldene Kappe mit zwei Phönixfedern). Anlegen beendet „Drei Bestien“.
- **Ruyi Jingu Bang** (nach „Drei Bestien“): Im Affenwald öffnet sich ein Loch nach unten, durch die **Dschungelhöhle** in die **Säulenkammer**. Die Säule reagiert nur, wenn du die Rüstung des Affenkönigs trägst, und lässt sich nicht tragen. Buddha schickt dich nach den vier Seelenrelikten, jedes aus einer eigenen Quest:
  - **Feueraugen**: Über dem Wolkenfels liegt der Tushita-Palast von Laozi. In seinem **Ofen der acht Trigramme** musst du 40 Sekunden durchhalten: Feuersäulen aus acht Öffnungen, Risse direkt unter dir, Glutwellen und Glut von der Decke.
  - **Steinleib**: Links vom Ende der Welt steht der **Fünf-Elemente-Berg**. Der **Berggeist der fünf Elemente** wechselt nach jedem Angriff das Element (Metall: Klingenfächer, Holz: Wurzeln aus dem Boden, Wasser: Flutwellen, Feuer: Feuerbögen, Erde: Sprung mit Felsregen) und greift in Phase 2 mit zwei Elementen hintereinander an. Kommt nach 5 Minuten wieder.
  - **Kraft der vier Meere**: Ao Guang lässt dich im Kristallpalast drei Wellen seiner **Meeresgarde** bestehen. Solange sie laufen, bleibt die Tür zu. Nach einem Sturz geht es mit der nächsten Welle weiter.
  - **Goldener Stirnreif**: Zhu Bajie zeigt dir den Weg zum **Weißknochengrat** über dem Gao-Hof. Die **Knochendämonin** versteckt sich als junge Frau, alte Frau und alter Mann. Mit den Feueraugen siehst du ihre Knochen durchschimmern. Ansprechen oder Schlagen reißt die Maske herunter. Nach je einem Drittel Leben flieht sie in die nächste Gestalt.
  - Mit allen vier Relikten und der Rüstung an der Säule erwacht die Seele des Stabs, und oben auf dem Blumenfruchtberg beginnt der Stein zu leuchten.
- **Sun Wukong** (nach den Relikten):
  - **Der Stein erwacht**: Auf der Affenspitze zerbricht der Stein in einer Lichtsäule, und Sun Wukong steht im Tigerfellschurz vor dir. Er kämpft mit Fäusten: Schlagserie, Salto mit Sturztritt, Wolkensturz mit Wellen, ab drei Vierteln Leben zwei Haar-Klone. Bei halbem Leben flieht er auf seiner Wolke, um seinen Stab zu holen.
  - **Der Große Weise**: Die Säule in der Säulenkammer ist leer. Über der Affenspitze öffnet sich der Weg zum **Blumenfruchtgipfel**. Dort kämpft er in seiner Rüstung mit Ruyi Jingu Bang, in drei Phasen: Stabkombo, waagerecht herausschießender Stab und Stabhochsprung; ab zwei Dritteln **Hundert Haare** (drei Klone, Wolkensturz in Serie); ab einem Drittel **Himmelsgleich** (Riesenstäbe fallen vom Himmel, ein Stab fegt über den ganzen Boden, darüber springen).
  - Belohnung: **Ruyi Jingu Bang · Erwacht**, die **Rüstung des Großen Weisen** (schwarz-gold mit Umhang, Federn und Aura) und der Skill-Tree **Großer Weiser**. Danach steht Wukong auf Gipfel und Affenspitze und plaudert.
  - Skill-Tree **Großer Weiser**: *Hundert Haare* (Affen-Klone, die von Gegner zu Gegner springen), *Bannsiegel* (bannt Gegner um dich auf der Stelle), *Wachsender Stab* (Riesenstab kracht vor dir herunter), Passiven *Feuer-Gold-Augen*, *Goldhaar*, *Dem Himmel gleich*.
  - Neu zu schmieden: **Tigerfellschurz** (12 Goldenes Affenhaar, 4 Fell).
- Bosse bekommen beim Auftauchen und bei jedem Phasenwechsel eine **Einblendung** mit Pinselzeichen, Tuschestreifen und Siegel.
- Die Affen-Rasse hat einen eigenen Körperbau: gebückt, langer S-Schwanz, wildes Fell, herzförmiges Gesicht.
- Nur das Volk **Affe** zählt als Affe: Wer in der Quelle der Wasservorhang-Höhle badet, sieht nur aus wie einer. Stein und Subhuti reagieren darauf nicht. Echte Affen werden von den Affen am Berg in Ruhe gelassen, bis sie selbst zuschlagen. Dann wird die Bande in der Nähe wütend.

## Großmutter Hus Kürbis (Questline in der Wasservorhang-Höhle)
- **Kürbisflasche** (Taste R): ein paar Schlucke Heilung, an jedem Schrein wieder voll. Stufen: Alte Kürbisflasche (3), Jadekürbis (4), Purpurgoldkürbis (5, plus Ki), Kürbis der Leere (6).
- **Weine** braut Großmutter Hu aus Materialien: Affenwein, Pfirsichwein (heilt nach), Glutwein (+20 % Schaden), Donnertau (Ki voll), Drachenwein (4 s unverwundbar).
- Skill-Tree **Zauberkunst**: *Wolkenschritt* (Ausweichen mit Trugbild, Gegner greifen das Trugbild an, erster Treffer ist ein Hinterhalt), *Feuerkreis* (Flammenring: drinnen stärker, am Rand verbrennen Gegner), Passiven *Nebelleib*, *Glutherz*, *Zauberfluss*.
- **Fokus-Schläge**: Treffer und Paraden laden bis zu drei Fokus-Punkte (neben dem Ki). Runter und schweren Schlag halten, loslassen: Bodenbrecher, Säulenstoß oder Himmelsbrecher.
- **Geister** (Taste V): Besiegte große Bosse wohnen im Kürbis (Nashorn, Feuerfalke, Wolkenhirsch, Berggeist, Knochendämonin, Großer Weiser). Treffer füllen die Geistleiste, dann wirst du kurz selbst zum Biest. Auswahl im Inventar.

## Aufruhr im Himmel (Questline nach dem Großen Weisen)
- Nach dem Sieg über Sun Wukong meldet sich **Taibai Jinxing**, der Bote des Jadekaisers. Auf dem Blumenfruchtgipfel steigen **die vier Himmelskönige** von ihren Wolken herab und kämpfen einer nach dem anderen: Süden mit dem Schwert, Osten mit der Pipa (Klangwellen hoch und tief), Westen mit Schlange und Perle, Norden mit dem Schirm (Finsternis und Steinregen). Danach **steht der Himmel offen**.
- **Südtor des Himmels**: **Nezha** auf den Feuerrädern (Feuerspur, Qiankun-Ring, rotes Seidenband, Speerstöße, ab halber Leben drei Köpfe und sechs Arme und ein Sturz vom Himmel). Belohnung: Feuerspitzenspeer und Wind-Feuer-Räder.
- **Erlangs Wacht**: **Erlang Shen** mit dem dritten Auge (Strahlen, die erst zielen und dann brennen) und seinem Hund **Xiaotian**. Belohnung: Silberrüstung des Erlang.
- **Halle des Dämonenjägers**: **Zhong Kui** torkelt, ruft Fledermäuse und setzt rote Siegel, die die Geistleiste leeren. Belohnung: Schwert und Siegel des Dämonenjägers.
- **Mondpalast Guanghan** (über dem Südtor): **Chang'e** und der Jadehase. Zwei friedliche Quests: den Stößel zurückholen (Jadehase-Talisman, Mondwein für den Kürbis) und Osmanthusblüten sammeln.
- Neue Gegner: Himmelsgeneral (Dreierkombo, Sprungangriff), Wolkenschütze (Bogen, hält Abstand). Sie lassen **Himmelsjade** fallen, daraus schmiedet man die Rüstung der Himmelskönige.
- Die vier Bosse wohnen danach auch als **Geister** im Kürbis.

## Titel
49 Titel, die **nichts bringen** und nur gut aussehen. Man trägt einen davon: Er steht im Spiel links unter Leben und Mon und im Charakter-Menü unter dem Namen. Ein Klick auf den Titel dort öffnet die Auswahl (nochmal klicken legt ihn ab). Freigeschaltet werden sie durch Erfolge: Gegner besiegen, Fengxi bezwingen, Paraden, lange Kombos, Stufen, Quests, Truhen, Orte, Mon, Traits, verbesserte Ausrüstung, alle Relikte. Noch nicht verdiente Titel bleiben geheim.

### Admin-Menü (nur für den eigenen Spielstand)
Im offenen Menü „mythadmin“ tippen: Ein Tab „Admin“ erscheint (Heilen, Unverwundbar, 10x Schaden, unendlich Ki,
Level und Skillpunkte, Trees direkt lernen/maximieren, alle Waffen und Schlüssel, +1000 Mon, alle Traits, alle Titel, alle Ausrüstung, +10 Materialien, Karte aufdecken, Himmel & Unterwelt öffnen, Teleport).
Die Freischaltung gilt nur für diesen Browser bzw. diese App; nochmal tippen schaltet sie aus.

## Kampfsystem
- Laufen, Doppelsprung, Dash (kurz unverwundbar, mit Abklingzeit), durch Plattformen fallen
- Parieren (Q / Maus 4 / LT): kurz vor dem Treffer drücken, Gegner taumelt, Konter machen 50 % mehr Schaden;
  daneben gedrückt gibt es eine Abklingzeit. Paraden brechen die Haltung des Bosses.
- Gegen Dauer-Spammen: Abklingzeit nach Ketten-Enden und schweren Schlägen, zu früh gedrückte Schläge verfallen,
  eine Luftkette pro Sprung
- Jedes Volk sieht eigen aus: Tengu mit Schnabel, Federkamm und großen Flügeln, Kitsune mit Fuchsohren und zwei Schweifen,
  Vanara mit Affengesicht, Fell und Stirnreif, Oni-Blut mit Hörnern, Mähne und Tigerfell, Rakshasa als Tiger mit Streifen
- Kombo-System mit Schlagketten, schweren Schlägen, Uppercut, Luftkombos, Downslam, Packen + Werfen in 4 Richtungen,
  Cancels, Hitstop, Jonglieren, Kombo-Zähler mit Stil-Note (D bis S)
- 6 Völker, 6 Waffen mit eigenem Moveset, 3 Rüstungen, jeweils leicht / mittel / schwer
- Skill-Trees mit Knoten und Rängen, 5 Techniken auf den Tasten 1-5 (siehe unten), Techniken kosten Ki
- Traits: 3 Plätze, siehe „Traits und Mon“
- Tastatur und Controller

## Skill-System
- **Spielerlevel 1-99:** Erfahrung gibt es für besiegte Gegner (Bosse viel), neue Räume und Truhen. Jedes Level bringt
  1 Skillpunkt. Level 50 braucht einige Stunden, Level 30-50 sind ein echter Brocken, danach wird es noch härter.
- **Trees finden:** jeder Tree wird anders freigeschaltet: durch die Geschichte, durch Erfolge im Kampf oder durch
  Geheimnisse in der Welt (z. B. „72 Verwandlungen“ über ein Relikt).
- **Höchstens 3 Trees:** es gibt nur gelernte Trees. Neue erspielt man nur, solange ein Platz frei ist; sind alle
  3 belegt, verfällt ein freigeschalteter Tree. **Verlernen** gibt alle Punkte zurück, der Tree ist dann komplett weg
  und muss wie beim ersten Mal neu erspielt werden (Zähler laufen ab dann neu, Relikte leuchten wieder;
  Sonnenrad: 40 Gegner besiegen).
- **Knoten:** Techniken und Passive, teils mit 2 Rängen, mit Voraussetzungen im Baum. Gelernte Techniken legt man
  auf die Tasten 1-5 (Controller: LB, RB, Stick-Klicks).
- **72 Verwandlungen:** zwei Arten. Kurze Angriffe: Bär, Tiger. Echte Verwandlungen, die man ein paar Sekunden
  selbst steuert (Zeitbalken über dem Tier, dieselbe Taste verwandelt zurück): Falke (fliegen, Sturzflug),
  Mücke (winzig, nicht zu treffen, durch enge Lücken), Wolf (schnell, Bisse und Sprungbiss), Steinaffe (Statue,
  unverwundbar, zerspringt mit Wucht). Dazu Wandelhaut, Affengeist und Meister der Wandlung (+50 % Schaden und Dauer).
- **Fengxi (Boss-Tree):** Im Maulbeerhain (links vom Fuchswald) wartet Fengxi, der gierige Riesenkeiler. Er stürmt
  (gegen die Wand: betäubt), schlägt mit den Hauern, stampft Bodenwellen, springt, schleudert Feuer aus der Mähne und
  saugt dich mit seinem Schlund an (der Biss heilt ihn). Unter 50 % verfällt er in Raserei: dunkler Rauch, schneller,
  doppelter Ansturm, Rauchsäulen. Wer ihn besiegt, bekommt den Tree „Fengxi“ mit Keilerstoß, Gierigem Schlund,
  Erdstampfer, Dicker Schwarte, Gier, Raserei und der Fengxi-Gestalt (selbst kurz zum Riesenkeiler werden).
  Verlernt man den Tree, ist Fengxi wieder da. Animiert: Gangzyklus mit Hufen, Atmen und Schnauben, Aufbäumen,
  Ducken vor dem Sprung, Scharren vor dem Ansturm, aufklappendes Maul, lodernde Mähne, Taumeln mit Sternen,
  Zittern beim Ausholen und ein Zusammenbruch nach dem Sieg.
- Alte Spielstände werden übernommen: gelernte Trees bleiben, das Level ergibt sich aus den bisherigen Siegen.

## Starten
`index.html` per Doppelklick im Browser öffnen, fertig. Oder über GitHub Pages spielen (siehe unten).

## Auf GitHub (Repository „Myth“)
- Gespielt wird über GitHub Pages: `https://DEIN-NAME.github.io/Myth/`
  (Repository → **Settings → Pages → Deploy from a branch → main / (root)**).
- Updates: neue Dateien pushen. In `index.html` hängt an jeder Datei `?v=N`; bei jedem Update N erhöhen,
  dann lädt der Browser sofort die neue Version statt einer alten aus dem Zwischenspeicher.
- Der Spielstand liegt im Browser (localStorage) und bleibt bei Updates erhalten.

## PC-App (Windows)
Unter **Releases** (https://github.com/Tylernator1011/Myth/releases) liegt `Mythenriss-Setup-<Version>.exe`: herunterladen und doppelklicken. Das Spiel installiert sich ohne Admin-Rechte und legt eine Verknüpfung auf den Desktop. Da die App nicht signiert ist, warnt Windows beim ersten Mal: „Weitere Informationen“ → „Trotzdem ausführen“.

- **Automatische Updates** (ab 1.3.0): Beim Start sucht die App auf GitHub nach einer neuen Version, lädt sie im Hintergrund und fragt dann „Jetzt neu starten / Später“. Bei „Später“ wird beim Beenden installiert. Protokoll: `%APPDATA%\Mythenriss\update.log`.
- **Spielstand:** liegt in `%APPDATA%\Mythenriss` und bleibt bei Updates erhalten. Zusätzlich sichert die App ihn laufend in `spielstand.json` und holt ihn von dort zurück, falls er einmal fehlt.
- Die alte Version ohne Installation (bis 1.2.0) aktualisiert sich nicht selbst. Einmal den Setup installieren, der Spielstand wird übernommen.

**Neue Version veröffentlichen:** Versions-Tag pushen, den Rest erledigt GitHub Actions (baut den Installer samt `latest.yml` für die Updates und erstellt das Release):
```
git tag v1.0.1
git push origin v1.0.1
```
Selbst bauen: `npm install`, dann `npm start` (testen) oder `npm run dist` (Installer landet in `dist/`).

## Im Browser als App installieren
Mythenriss ist eine installierbare Web-App (PWA): eigenes Fenster, eigenes Icon, startet auch offline.
- **PC (Chrome oder Edge):** https://tylernator1011.github.io/Myth/ öffnen, dann rechts in der Adressleiste auf das Installieren-Symbol klicken (oder Menü → „App installieren“ bzw. „Apps → Diese Website als App installieren“). Danach liegt Mythenriss im Startmenü und kann an die Taskleiste angeheftet werden.
- **Android (Chrome):** Menü → „Zum Startbildschirm hinzufügen“ / „App installieren“.
- **iPhone/iPad (Safari):** Teilen → „Zum Home-Bildschirm“.

Updates kommen automatisch: Ist man online, lädt die App immer die neueste Version von GitHub. Auf Handys braucht man im Moment noch einen Controller oder eine Tastatur (Touch-Steuerung fehlt noch).

## Projektaufbau
| Datei | Inhalt |
|---|---|
| `src/engine.js` | Eingabe (frei belegbar), Voxel-Zeichnen, Partikel |
| `src/world.js` | Level (Dorf, Arena), Hintergründe, Feuer, Physik |
| `src/rooms.js` | Offene Welt: alle Räume, Kachel-Kollision, Grafik der drei Reiche |
| `src/worldgen.js` | Baumeister für die großen, mehrstöckigen Gebiete (Baupläne mit festem Seed) |
| `src/gear.js` | Völker, Waffen, Rüstungen, Gewichts-Regeln |
| `src/rig.js` | Skelett-Animation und Zeichnen aller Figuren |
| `src/moves.js` | Movesets aller Waffen |
| `src/player.js` | Spieler, Angriffe, Techniken |
| `src/enemies.js` | Gegner (Kappa, Oni, Oni-Plünderer, Gōzan, Tianbing, Raijū, Onibi, Gozu/Mezu), Dorfbewohner |
| `src/combat.js` | Treffer, Kombo-Zähler, Traits, Arena-Wellen |
| `src/skills.js` | Skill-Trees, Knoten, Spielerlevel, Verwandlungen |
| `src/admin.js` | Admin-Menü (per Geheimwort, nur lokal) |
| `src/fengxi.js` | Boss Fengxi (Riesenkeiler) mit Bodenwellen, Feuer und Rauchsäulen |
| `src/save.js` | Spielstand und Einstellungen |
| `src/story.js` | Tutorial: Ablauf, Hinweise, Dialoge, Checkpoints |
| `src/explore.js` | Erkunden: Raumwechsel, Schreine, Truhen, Gefahren, Karte |
| `src/traits.js` | Traits (75), Mon, der Weise mit den 3 Karten, Trait-Plätze |
| `src/items.js` | Alle Waffen-Varianten, Rüstungen, Talismane, Relikte, Materialien, Verbrauchsgüter und woher sie kommen |
| `src/shop.js` | Inventar, Beute, Händlerin, Schmied, Fundtruhen, Relikt-Wirkungen, Inventar-Tab |
| `src/titles.js` | Titel (nur Zierde), Freischalten, Auswahl im Menü |
| `src/affenberg.js` | Blumenfruchtberg, Affen-Gegner, Subhuti, der Stein, Purzelbaumwolke, Questline |
| `src/westen.js` | Questline Teil 2: Ende der Welt, fünf Säulen, Buddha, Zhu Bajie, Sha Wujing, Drachenkönig |
| `src/bestien.js` | Questline Teil 3: Goldpanzer-Nashorn, Feuerfalke, Wolkenhirsch, Rüstung des Affenkönigs |
| `src/kunst.js` | Aufwendige Rüstungsgrafik (Affenkönig, Großer Weiser, Tigerfell), Jingu-Bang-Grafik, Boss-Einblendungen |
| `src/kuerbis.js` | Großmutter Hu: Kürbisflasche, Weine, Skill-Tree Zauberkunst, Fokus-Schläge, Geister |
| `src/himmel.js` | Aufruhr im Himmel: Himmelskönige, Nezha, Erlang Shen, Zhong Kui, Chang'e, neue Gebiete und Ausrüstung |
| `src/wukong5.js` | Questline Teil 5: Sun Wukong (Erwachen, Flucht, Gipfelkampf in drei Phasen), Haar-Klone, Skill-Tree Großer Weiser |
| `src/jingu.js` | Questline Teil 4: Säulenkammer mit Ruyi Jingu Bang, Laozis Ofen, Berggeist der fünf Elemente, Meeresgarde, Knochendämonin |
| `src/quests.js` | Quests: Questbrett, Hana, Ereignis-Quests, Questlines, Quest-Tab, Anzeige im Spiel |
| `src/ui.js` | Menüs: Titel, Charakter-Erstellung, Fass, Pause |
| `src/main.js` | Spielschleife, HUD |
| `manifest.webmanifest`, `sw.js`, `icons/` | Installierbare App (PWA), offline spielbar |
| `desktop/`, `package.json` | PC-App mit Electron |
| `.github/workflows/release.yml` | Baut bei jedem Versions-Tag die .exe und erstellt ein Release |
| `fonts/` | Schriften lokal (offline) |

## Nächste Schritte
1. Bosse für die Unterwelt (dann öffnet sie sich), mehr Quests und Räume
2. Mehr Bosse mit eigenen Relikten
3. Mehr Skill-Trees (Ziel 50) und mehr Stufen
4. Musik und Soundeffekte
5. Desktop-Version (z. B. mit Electron) für Steam
