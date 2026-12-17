/* Inhalte der App: Phasen, Ernährung, Studien, Tipps.
   Alle Studien wurden über ihre DOI geprüft (Crossref, Dezember 2026), keine ist zurückgezogen.
   Zykluslängen und Blutungsdauer für den Arzt-Hinweis: FIGO 2018 (Munro u. a., doi 10.1002/ijgo.12666).
   Richtwerte: DGE/ÖGE-Referenzwerte für die Nährstoffzufuhr (3. Auflage, Stand 2025),
   Frauen 25 bis unter 51 Jahre mit Menstruation. */
'use strict';

const INHALT = {};

INHALT.staerke = {
  gut: { label: 'Gut belegt', text: 'Große Studien oder Übersichtsarbeiten kommen zum selben Ergebnis.' },
  mittel: { label: 'Einige Studien', text: 'Mehrere Studien zeigen einen Effekt, aber die Qualität ist gemischt.' },
  hinweis: { label: 'Erste Hinweise', text: 'Kleine oder einzelne Studien. Probieren schadet nicht, sicher ist es nicht.' },
};

INHALT.studien = {
  bull2019: { kurz: 'Bull u. a. 2019', titel: 'Real-world menstrual cycle characteristics of more than 600,000 menstrual cycles', journal: 'npj Digital Medicine', doi: '10.1038/s41746-019-0152-7' },
  wilcox1995: { kurz: 'Wilcox u. a. 1995', titel: 'Timing of sexual intercourse in relation to ovulation', journal: 'New England Journal of Medicine', doi: '10.1056/NEJM199512073332301' },
  wilcox2004: { kurz: 'Wilcox u. a. 2004', titel: 'On the frequency of intercourse around ovulation: evidence for biological influences', journal: 'Human Reproduction', doi: '10.1093/humrep/deh305' },
  roney2013: { kurz: 'Roney & Simmons 2013', titel: 'Hormonal predictors of sexual motivation in natural menstrual cycles', journal: 'Hormones and Behavior', doi: '10.1016/j.yhbeh.2013.02.013' },
  bullivant2004: { kurz: 'Bullivant u. a. 2004', titel: "Women's sexual experience during the menstrual cycle", journal: 'Journal of Sex Research', doi: '10.1080/00224490409552216' },
  romans2012: { kurz: 'Romans u. a. 2012', titel: 'Mood and the menstrual cycle: a review of prospective data studies', journal: 'Gender Medicine', doi: '10.1016/j.genm.2012.07.003' },
  armour2019: { kurz: 'Armour u. a. 2019 (Cochrane)', titel: 'Exercise for dysmenorrhoea', journal: 'Cochrane Database of Systematic Reviews', doi: '10.1002/14651858.CD004142.pub4' },
  armour2019b: { kurz: 'Armour u. a. 2019', titel: 'The effectiveness of self-care and lifestyle interventions in primary dysmenorrhea', journal: 'BMC Complementary and Alternative Medicine', doi: '10.1186/s12906-019-2433-8' },
  jo2018: { kurz: 'Jo & Lee 2018', titel: 'Heat therapy for primary dysmenorrhea: a systematic review and meta-analysis', journal: 'Scientific Reports', doi: '10.1038/s41598-018-34303-z' },
  daily2015: { kurz: 'Daily u. a. 2015', titel: 'Efficacy of ginger for alleviating the symptoms of primary dysmenorrhea', journal: 'Pain Medicine', doi: '10.1111/pme.12853' },
  rahbar2012: { kurz: 'Rahbar u. a. 2012', titel: 'Effect of omega-3 fatty acids on intensity of primary dysmenorrhea', journal: 'International Journal of Gynecology & Obstetrics', doi: '10.1016/j.ijgo.2011.11.019' },
  pasricha2021: { kurz: 'Pasricha u. a. 2021', titel: 'Iron deficiency', journal: 'The Lancet', doi: '10.1016/S0140-6736(20)32594-0' },
  munro2023: { kurz: 'Munro 2023', titel: 'Heavy menstrual bleeding, iron deficiency, and iron deficiency anemia: framing the issue', journal: 'International Journal of Gynecology & Obstetrics', doi: '10.1002/ijgo.14943' },
  lynch1980: { kurz: 'Lynch & Cook 1980', titel: 'Interaction of vitamin C and iron', journal: 'Annals of the New York Academy of Sciences', doi: '10.1111/j.1749-6632.1980.tb21325.x' },
  vaucher2012: { kurz: 'Vaucher u. a. 2012', titel: 'Effect of iron supplementation on fatigue in nonanemic menstruating women with low ferritin', journal: 'CMAJ', doi: '10.1503/cmaj.110950' },
  thysjacobs1998: { kurz: 'Thys-Jacobs u. a. 1998', titel: 'Calcium carbonate and the premenstrual syndrome', journal: 'American Journal of Obstetrics and Gynecology', doi: '10.1016/S0002-9378(98)70377-1' },
  bertone2005: { kurz: 'Bertone-Johnson u. a. 2005', titel: 'Calcium and vitamin D intake and risk of incident premenstrual syndrome', journal: 'Archives of Internal Medicine', doi: '10.1001/archinte.165.11.1246' },
  wyatt1999: { kurz: 'Wyatt u. a. 1999', titel: 'Efficacy of vitamin B-6 in the treatment of premenstrual syndrome', journal: 'BMJ', doi: '10.1136/bmj.318.7195.1375' },
  walker1998: { kurz: 'Walker u. a. 1998', titel: 'Magnesium supplementation alleviates premenstrual symptoms of fluid retention', journal: "Journal of Women's Health", doi: '10.1089/jwh.1998.7.1157' },
  pearce2020: { kurz: 'Pearce u. a. 2020', titel: 'Exercise for premenstrual syndrome: a systematic review and meta-analysis', journal: 'BJGP Open', doi: '10.3399/bjgpopen20X101032' },
  davidsen2007: { kurz: 'Davidsen u. a. 2007', titel: 'Impact of the menstrual cycle on determinants of energy balance', journal: 'International Journal of Obesity', doi: '10.1038/sj.ijo.0803699' },
  bakerlee2018: { kurz: 'Baker & Lee 2018', titel: 'Menstrual cycle effects on sleep', journal: 'Sleep Medicine Clinics', doi: '10.1016/j.jsmc.2018.04.002' },
  baker2007: { kurz: 'Baker & Driver 2007', titel: 'Circadian rhythms, sleep, and the menstrual cycle', journal: 'Sleep Medicine', doi: '10.1016/j.sleep.2006.09.011' },
  white2011: { kurz: 'White u. a. 2011', titel: 'Fluid retention over the menstrual cycle: 1-year data from the Prospective Ovulation Cohort', journal: 'Obstetrics and Gynecology International', doi: '10.1155/2011/138451' },
  mcnulty2020: { kurz: 'McNulty u. a. 2020', titel: 'The effects of menstrual cycle phase on exercise performance in eumenorrheic women', journal: 'Sports Medicine', doi: '10.1007/s40279-020-01319-3' },
  master2009: { kurz: 'Master u. a. 2009', titel: "A picture's worth: partner photographs reduce experimentally induced pain", journal: 'Psychological Science', doi: '10.1111/j.1467-9280.2009.02444.x' },
  goldstein2018: { kurz: 'Goldstein u. a. 2018', titel: 'Brain-to-brain coupling during handholding is associated with pain reduction', journal: 'PNAS', doi: '10.1073/pnas.1703643115' },
  coan2006: { kurz: 'Coan u. a. 2006', titel: 'Lending a hand: social regulation of the neural response to threat', journal: 'Psychological Science', doi: '10.1111/j.1467-9280.2006.01832.x' },
  dasharathy2012: { kurz: 'Dasharathy u. a. 2012', titel: 'Menstrual bleeding patterns among regularly menstruating women', journal: 'American Journal of Epidemiology', doi: '10.1093/aje/kwr356' },
  crawford2016: { kurz: 'Crawford u. a. 2016', titel: 'Prospective evaluation of the impact of intermenstrual bleeding on natural fertility', journal: 'Fertility and Sterility', doi: '10.1016/j.fertnstert.2016.01.015' },
  efsa2023: { kurz: 'EFSA 2023', titel: 'Scientific opinion on the tolerable upper intake level for vitamin B6', journal: 'EFSA Journal', doi: '10.2903/j.efsa.2023.8006' },
  ussher2017: { kurz: 'Ussher & Perz 2017', titel: 'Evaluation of the relative efficacy of a couple cognitive-behaviour therapy for premenstrual disorders', journal: 'PLOS ONE', doi: '10.1371/journal.pone.0175068' },
};

/* Nährstoffe mit Referenzwerten pro Tag */
INHALT.naehrstoffe = {
  eisen: {
    name: 'Eisen', wert: '16 mg',
    warum: 'Mit jeder Periode verlierst du Eisen. Vor allem eine starke Periode ist bei Frauen vor den Wechseljahren der häufigste Grund für Eisenmangel, und der macht müde.',
    quellen: ['Linsen', 'Kichererbsen', 'Haferflocken', 'Kürbiskerne', 'Hirse', 'Spinat', 'Rindfleisch'],
    tipp: 'Kombiniere es mit Vitamin C, z. B. Paprika oder ein Glas Orangensaft. Kaffee und schwarzen Tee lieber eine Stunde Abstand zum Essen.',
    studien: ['pasricha2021', 'munro2023', 'lynch1980'],
  },
  vitc: {
    name: 'Vitamin C', wert: '95 mg',
    warum: 'Hilft dem Körper, Eisen aus Pflanzen aufzunehmen.',
    quellen: ['Paprika', 'Brokkoli', 'Kiwi', 'Orangen', 'Beeren', 'Rosenkohl'],
    studien: ['lynch1980'],
  },
  magnesium: {
    name: 'Magnesium', wert: '300 mg',
    warum: 'Wichtig für Muskeln und Nerven. In einer kleinen Studie linderte es Wassereinlagerungen vor der Periode.',
    quellen: ['Kürbiskerne', 'Haferflocken', 'Vollkornbrot', 'Mandeln', 'Cashews', 'Bohnen', 'Zartbitterschokolade'],
    studien: ['walker1998'],
  },
  calcium: {
    name: 'Calcium', wert: '1000 mg',
    warum: 'Frauen, die viel Calcium bekommen, haben seltener und schwächer PMS. Am besten aus Lebensmitteln.',
    quellen: ['Joghurt', 'Käse', 'Milch', 'Calciumreiches Mineralwasser', 'Grünkohl', 'Brokkoli', 'Sesam', 'Angereicherte Haferdrinks'],
    studien: ['thysjacobs1998', 'bertone2005'],
  },
  vitd: {
    name: 'Vitamin D', wert: '20 µg',
    warum: 'Arbeitet mit Calcium zusammen. Im Winter bildet der Körper in Deutschland kaum eigenes.',
    quellen: ['Hering', 'Lachs', 'Makrele', 'Eier', 'Pilze', 'Tageslicht'],
    tipp: 'Der Wert gilt, wenn der Körper selbst nichts bildet, also vor allem von Oktober bis März.',
    studien: ['bertone2005'],
  },
  b6: {
    name: 'Vitamin B6', wert: '1,4 mg',
    warum: 'Studien deuten darauf hin, dass B6 PMS-Stimmungstiefs lindern kann. Aus Lebensmitteln ist das unbedenklich.',
    quellen: ['Kichererbsen', 'Lachs', 'Hähnchen', 'Kartoffeln', 'Bananen', 'Walnüsse', 'Vollkorn'],
    tipp: 'Hochdosierte B6-Tabletten nur nach Rücksprache mit der Ärztin: Zu viel über längere Zeit kann Nerven schädigen. Die EU-Behörde EFSA hält höchstens 12 mg am Tag aus allen Quellen für dauerhaft sicher.',
    studien: ['wyatt1999', 'efsa2023'],
  },
  folat: {
    name: 'Folat', wert: '300 µg',
    warum: 'Wichtig für Zellteilung und Blutbildung. Wenn eine Schwangerschaft möglich ist, empfehlen Ärzte zusätzlich 400 µg Folsäure.',
    quellen: ['Feldsalat', 'Spinat', 'Brokkoli', 'Linsen', 'Kichererbsen', 'Vollkorn', 'Orangen'],
    studien: [],
  },
  omega3: {
    name: 'Omega-3-Fette', wert: 'kein fester Wert',
    warum: 'Wirken entzündungshemmend. Eine kleine Studie fand weniger starke Regelschmerzen.',
    quellen: ['Lachs', 'Hering', 'Makrele', 'Leinöl', 'Walnüsse', 'Chiasamen', 'Rapsöl'],
    studien: ['rahbar2012'],
  },
  ballaststoffe: {
    name: 'Ballaststoffe', wert: '30 g',
    warum: 'Halten lange satt und den Blutzucker ruhig. Das hilft, wenn der Hunger in der zweiten Zyklushälfte steigt.',
    quellen: ['Haferflocken', 'Vollkornbrot', 'Linsen', 'Bohnen', 'Gemüse', 'Beeren', 'Leinsamen'],
    studien: ['davidsen2007'],
  },
};

INHALT.ehrlich = 'Dein Bedarf an Vitaminen ändert sich über den Zyklus kaum. Was sich ändert: Bei der Periode verlierst du Eisen, nach dem Eisprung steigt der Hunger, und ein paar Nährstoffe können Beschwerden lindern. Deshalb zeigt dir die App, was gerade besonders gut passt.';

/* Phasen. Reihenfolge im Zyklus. */
INHALT.phasen = {
  periode: {
    name: 'Periode', farbe: 'var(--c-periode)',
    kurz: 'Die Gebärmutterschleimhaut wird abgestoßen. Östrogen und Progesteron sind am niedrigsten.',
    koerper: 'Östrogen und Progesteron sind jetzt niedrig. Viele haben an den ersten beiden Tagen Krämpfe, Rückenschmerzen oder sind müde. Ab Tag 3 wird es meist besser.',
    gefuehlSie: 'Gönn dir mehr Ruhe als sonst, du musst jetzt nicht funktionieren. Die ersten zwei Tage sind oft die anstrengendsten, danach kommt die Energie zurück.',
    gefuehlEr: '{name} braucht jetzt meist mehr Ruhe. Die ersten zwei Tage sind oft die anstrengendsten, danach geht es bergauf.',
    lustEr: 'Sehr unterschiedlich: Manche haben während der Periode mehr Lust, viele weniger. Frag sie, statt zu raten.',
    essen: ['eisen', 'vitc', 'omega3', 'magnesium'],
    essenText: 'Jetzt zählt vor allem Eisen, weil du es mit dem Blut verlierst. Dazu Vitamin C, damit es gut aufgenommen wird. Warmes Essen und Ingwertee tun vielen gut.',
    gerichte: [
      { name: 'Linsen-Dal mit Spinat', text: 'Rote Linsen, Spinat, Kokosmilch, Ingwer. Zum Schluss ein Spritzer Zitrone für das Vitamin C.', tags: ['eisen', 'vitc'] },
      { name: 'Haferflocken mit Kürbiskernen', text: 'Mit Beeren und einer halben Orange. Eisen, Magnesium und Vitamin C in einer Schüssel.', tags: ['eisen', 'magnesium', 'vitc'] },
      { name: 'Lachs mit Ofengemüse', text: 'Paprika, Brokkoli und Kartoffeln vom Blech. Omega-3 plus Vitamin C.', tags: ['omega3', 'vitc'] },
      { name: 'Frischer Ingwertee', text: 'Ein daumengroßes Stück Ingwer in Scheiben, 10 Minuten ziehen lassen, etwas Honig.', tags: [] },
    ],
    fuerSie: [
      { titel: 'Wärme auf den Bauch', text: 'Ein Wärmepflaster oder eine Wärmflasche auf dem Unterbauch lindert Regelschmerzen. In kleinen Studien half Wärme mindestens so gut wie Ibuprofen oder Paracetamol. Nicht zu heiß und nicht direkt auf die Haut, damit nichts verbrennt.', studien: ['jo2018', 'armour2019b'] },
      { titel: 'Sanft bewegen', text: 'Ein Spaziergang oder ruhiges Yoga. Wer über den ganzen Monat regelmäßig Sport macht, hat im Schnitt deutlich weniger Regelschmerzen.', studien: ['armour2019'] },
      { titel: 'Ingwer probieren', text: 'In Studien half Ingwerpulver (750–2000 mg am Tag) in den ersten 3–4 Tagen gegen Schmerzen. Ingwertee ist ein guter Anfang.', studien: ['daily2015'] },
      { titel: 'Immer müde? Eisen prüfen lassen', text: 'Bei Frauen mit niedrigem Ferritin (unter 50 µg/l) sank die Müdigkeit mit Eisen um fast die Hälfte, mit Placebo um knapp ein Drittel. Lass das beim Arzt messen, statt auf Verdacht Tabletten zu nehmen.', studien: ['vaucher2012'] },
      { titel: 'Wenn nichts hilft', text: 'Schmerzmittel wie Ibuprofen wirken gut gegen Regelschmerzen. Schmerzen, die dich trotzdem lahmlegen, sind nicht normal: Sprich mit deiner Frauenärztin, z. B. wegen Endometriose.' },
    ],
    fuerIhn: [
      { titel: 'Wärmflasche bringen', text: 'Wärme auf dem Bauch lindert Krämpfe, in kleinen Studien mindestens so gut wie Schmerzmittel. Mach sie warm, bevor sie fragt.', studien: ['jo2018'] },
      { titel: 'Hand halten', text: 'Wenn Paare Händchen halten, während sie Schmerzen hat, synchronisieren sich ihre Gehirnwellen, und der Schmerz wird schwächer. Je besser er einschätzen kann, wie weh es ihr tut, desto stärker der Effekt.', studien: ['goldstein2018'] },
      { titel: 'Koch was Eisenreiches', text: 'Linsen-Dal, Chili con Carne oder Haferflocken mit Kürbiskernen. Dazu Paprika oder Orangensaft fürs Vitamin C.', studien: ['pasricha2021'] },
      { titel: 'Alltag abnehmen', text: 'Einkaufen, Abwasch, Wäsche: Alles, was sie heute nicht machen muss, hilft.' },
      { titel: 'Pläne locker halten', text: 'Couch, Serie, Decke statt großem Programm. Frag einfach: „Was brauchst du gerade?“' },
      { titel: 'Ein Foto von dir schicken', text: 'In einem Experiment spürten Frauen weniger Schmerz, wenn sie ein Foto ihres Partners ansahen, etwa so wenig wie beim Händchenhalten.', studien: ['master2009'] },
    ],
  },
  follikel: {
    name: 'Follikelphase', farbe: 'var(--c-follikel)',
    kurz: 'Östrogen steigt, ein Eibläschen reift heran.',
    koerper: 'Nach der Periode steigt das Östrogen. Die Gebärmutterschleimhaut baut sich neu auf und im Eierstock reift ein Eibläschen. Diese Phase ist die, deren Länge am stärksten schwankt.',
    gefuehlSie: 'Jetzt kommt oft die Energie zurück. Ein guter Zeitpunkt für Neues, für Sport und für Pläne.',
    gefuehlEr: 'Jetzt kommt bei {name} oft die Energie zurück. Schlag ruhig etwas vor, worauf ihr beide Lust habt.',
    lustEr: 'Die Lust steigt meist langsam an, je näher der Eisprung kommt.',
    essen: ['folat', 'eisen', 'vitc', 'ballaststoffe'],
    essenText: 'Hier gibt es keinen besonderen Mehrbedarf. Iss bunt und abwechslungsreich und füll die Eisenspeicher nach der Periode wieder auf.',
    gerichte: [
      { name: 'Bowl mit Quinoa und Kichererbsen', text: 'Feldsalat, geröstete Kichererbsen, Paprika, Tahini-Zitronen-Soße.', tags: ['folat', 'eisen', 'vitc'] },
      { name: 'Rührei mit Spinat', text: 'Auf Vollkornbrot, dazu ein paar Cherrytomaten.', tags: ['folat', 'ballaststoffe'] },
      { name: 'Gemüsepfanne mit Tofu', text: 'Brokkoli, Paprika, Zuckerschoten, Sesam, dazu Vollkornreis.', tags: ['vitc', 'eisen', 'ballaststoffe'] },
    ],
    fuerSie: [
      { titel: 'Trainiere nach Gefühl', text: 'Eine große Auswertung fand nur winzige Unterschiede in der Leistung zwischen den Zyklusphasen. Starre Trainingspläne nach Zyklus braucht es nicht.', studien: ['mcnulty2020'] },
      { titel: 'Bewegung lohnt sich doppelt', text: 'Regelmäßiger Sport jetzt hilft später: Er senkt im Schnitt Regelschmerzen und PMS-Beschwerden.', studien: ['armour2019', 'pearce2020'] },
      { titel: 'Achte auf dein Muster', text: 'Wie du dich fühlst, hängt mehr von Schlaf, Stress und Gesundheit ab als vom Zyklus allein. Deine Einträge zeigen dir dein eigenes Muster.', studien: ['romans2012'] },
    ],
    fuerIhn: [
      { titel: 'Etwas Neues planen', text: 'Ein Ausflug, ein neues Restaurant, ein Kurs zusammen. Viele haben in dieser Phase Lust auf Neues.' },
      { titel: 'Zusammen Sport machen', text: 'Laufen, Klettern, Radfahren. Regelmäßige Bewegung senkt nebenbei ihre Regelschmerzen in den nächsten Zyklen.', studien: ['armour2019'] },
      { titel: 'Einfach fragen', text: 'Die Phase sagt etwas über den Durchschnitt, nicht über heute. Ihre Laune hängt mehr von Schlaf und Stress ab als vom Kalender.', studien: ['romans2012'] },
    ],
  },
  eisprung: {
    name: 'Eisprung', farbe: 'var(--c-eisprung)',
    kurz: 'Das Ei springt. Das sind die fruchtbaren Tage.',
    koerper: 'Das Östrogen erreicht seinen Höhepunkt, dann löst ein Hormonschub den Eisprung aus. Fruchtbar sind etwa die fünf Tage davor und der Tag des Eisprungs. Manche spüren ein kurzes Ziehen im Unterbauch.',
    gefuehlSie: 'Rund um den Eisprung fühlst du dich oft besonders wohl in deiner Haut, und die Lust ist meist am größten. Genieß es, wenn es so ist.',
    gefuehlEr: '{name} fühlt sich jetzt oft besonders wohl in ihrer Haut.',
    lustEr: 'Im Durchschnitt ist die Lust jetzt am höchsten. Das ist ein Durchschnitt und kein Versprechen: Ihre Lust zählt, nicht der Kalender.',
    essen: ['ballaststoffe', 'folat', 'vitc', 'omega3'],
    essenText: 'Auch hier gibt es keinen besonderen Bedarf. Viele haben jetzt am wenigsten Appetit. Frisches, Buntes und Ballaststoffe passen gut.',
    gerichte: [
      { name: 'Linsensalat mit Feta', text: 'Beluga-Linsen, Feta, Walnüsse, Rucola, Zitronen-Dressing.', tags: ['folat', 'eisen', 'omega3'] },
      { name: 'Vollkornpasta mit Gemüse', text: 'Tomaten, Zucchini, Paprika, frisches Basilikum.', tags: ['ballaststoffe', 'vitc'] },
      { name: 'Joghurt mit Beeren und Leinsamen', text: 'Als Frühstück oder Snack.', tags: ['omega3', 'calcium', 'ballaststoffe'] },
    ],
    fuerSie: [
      { titel: 'Nicht zur Verhütung nutzen', text: 'Der Eisprung verschiebt sich von Zyklus zu Zyklus. Die App schätzt ihn nur aus dem Kalender. Zum Verhüten reicht das nicht.', studien: ['wilcox1995', 'bull2019'] },
      { titel: 'Die Energie nutzen', text: 'Wenn du dich gerade stark fühlst: perfekt für anstrengende Workouts, Termine und Treffen.' },
    ],
    fuerIhn: [
      { titel: 'Date-Abend', text: 'Gut für ein schönes Date: Kochen, Ausgehen, Tanzen. Viele fühlen sich jetzt besonders wohl in ihrer Haut.' },
      { titel: 'Nähe anbieten, nichts erwarten', lust: true, text: 'Rund um den Eisprung sind bei vielen Frauen Lust und Initiative am größten, und Paare haben an den fruchtbaren Tagen im Schnitt etwa ein Viertel öfter Sex. Ihr Ja zählt, nicht der Kalender.', studien: ['bullivant2004', 'wilcox2004', 'roney2013'] },
      { titel: 'An Verhütung denken', text: 'Jetzt ist die Chance auf eine Schwangerschaft am höchsten. Die App-Schätzung ersetzt keine Verhütung.', studien: ['wilcox1995'] },
    ],
  },
  luteal: {
    name: 'Lutealphase', farbe: 'var(--c-luteal)',
    kurz: 'Progesteron steigt. Der Körper wird ruhiger und hungriger.',
    koerper: 'Nach dem Eisprung bildet der Gelbkörper Progesteron. Die Körpertemperatur liegt jetzt ein paar Zehntelgrad höher, der Körper verbraucht etwas mehr Energie, und der Appetit steigt.',
    gefuehlSie: 'Mehr Hunger, vor allem auf Kohlenhydrate, ist jetzt ganz normal. Das hat nichts mit Disziplin zu tun: Dein Körper verbraucht in dieser Phase mehr Energie.',
    gefuehlEr: '{name} hat jetzt oft mehr Hunger. Das ist normal, ihr Körper verbraucht in dieser Phase mehr Energie. Stell lieber was Gutes hin, als es zu kommentieren.',
    lustEr: 'Die Lust sinkt meist etwas. Das Hormon Progesteron bremst sie.',
    essen: ['calcium', 'b6', 'magnesium', 'ballaststoffe'],
    essenText: 'Mehr Hunger ist jetzt normal. Sättigendes mit Vollkorn und Eiweiß hilft, und Calcium, B6 und Magnesium können späteren PMS-Beschwerden vorbeugen.',
    gerichte: [
      { name: 'Ofenkartoffel mit Kräuterquark', text: 'Dazu Brokkoli. Calcium, B6 und satt für lange.', tags: ['calcium', 'b6', 'ballaststoffe'] },
      { name: 'Kichererbsen-Curry', text: 'Mit Spinat und Vollkornreis. B6, Magnesium und Ballaststoffe.', tags: ['b6', 'magnesium', 'ballaststoffe'] },
      { name: 'Porridge mit Banane und Nüssen', text: 'Haferflocken mit Milch oder angereichertem Haferdrink, Banane, Walnüsse.', tags: ['b6', 'magnesium', 'calcium'] },
      { name: 'Snack gegen Heißhunger', text: 'Joghurt mit zwei Stücken Zartbitterschokolade und ein paar Mandeln.', tags: ['calcium', 'magnesium'] },
    ],
    fuerSie: [
      { titel: 'Hunger ist hier normal', text: 'Nach dem Eisprung steigen Energieverbrauch und Appetit, oft mit Lust auf Kohlenhydrate und Fett. Gib deinem Körper sättigendes Essen.', studien: ['davidsen2007'] },
      { titel: 'Calcium aus dem Essen', text: 'Frauen mit viel Calcium aus Lebensmitteln (rund 1300 mg am Tag) bekamen in einer großen Studie um 30 % seltener PMS.', studien: ['bertone2005'] },
      { titel: 'Dranbleiben mit Bewegung', text: 'Regelmäßiger Sport über mindestens acht Wochen senkt PMS-Beschwerden deutlich.', studien: ['pearce2020'] },
    ],
    fuerIhn: [
      { titel: 'Gemütliche Abende', text: 'Kochen, Film, früh ins Bett. Viele werden in dieser Phase ruhiger.' },
      { titel: 'Sättigendes kochen', text: 'Kichererbsen-Curry oder Ofenkartoffel mit Quark. Sie hat jetzt oft mehr Hunger, das ist normal.', studien: ['davidsen2007'] },
      { titel: 'Snacks bereitstellen', text: 'Joghurt, Nüsse, Bananen, gute Schokolade. Calcium und Magnesium können PMS lindern.', studien: ['thysjacobs1998', 'walker1998'] },
    ],
  },
  vorher: {
    name: 'Vor der Periode', farbe: 'var(--c-vorher)',
    kurz: 'Die Hormone fallen ab. Die Periode kündigt sich an.',
    koerper: 'Progesteron und Östrogen fallen ab. Wassereinlagerungen, Brustspannen und Blähbauch nehmen zu und sind um den ersten Periodentag am stärksten. Viele schlafen jetzt schlechter.',
    gefuehlSie: 'Manche Tage vor der Periode fühlen sich schwerer an, andere gar nicht. Beides ist normal. Was du fühlst, ist echt und zählt, egal woher es kommt.',
    gefuehlEr: 'Manche Tage vor der Periode sind für {name} schwerer, andere nicht. Nimm Stimmungen nicht persönlich, frag nach und sei einfach da.',
    lustEr: 'Die Lust ist jetzt oft niedriger. Kuscheln ist trotzdem meist willkommen.',
    essen: ['calcium', 'vitd', 'b6', 'magnesium'],
    essenText: 'Calcium, Vitamin D, B6 und Magnesium sind jetzt deine Verbündeten gegen PMS. Am besten aus dem Essen, nicht aus Tabletten.',
    gerichte: [
      { name: 'Lachs mit Süßkartoffel', text: 'Mit Spinat. Vitamin D, B6 und Magnesium.', tags: ['vitd', 'b6', 'magnesium'] },
      { name: 'Linsensuppe', text: 'Wärmt, sättigt und füllt schon mal die Eisenspeicher vor der Periode.', tags: ['eisen', 'magnesium', 'ballaststoffe'] },
      { name: 'Bananen-Hafer-Pancakes', text: 'Mit Joghurt und Beeren. Calcium, B6 und Magnesium.', tags: ['calcium', 'b6', 'magnesium'] },
      { name: 'Heißer Kakao', text: 'Mit Milch oder angereichertem Haferdrink und echtem Kakaopulver.', tags: ['calcium', 'magnesium'] },
    ],
    fuerSie: [
      { titel: 'Calcium gegen PMS', text: 'In einer großen Studie sanken PMS-Beschwerden mit 1200 mg Calcium am Tag nach drei Zyklen um 48 %, mit Placebo um 30 %.', studien: ['thysjacobs1998'] },
      { titel: 'Schlaf schützen', text: 'Vor und während der Periode schlafen viele schlechter. Feste Zeiten, kühles Zimmer und weniger Bildschirm am Abend helfen.', studien: ['bakerlee2018'] },
      { titel: 'Mit ihm reden', text: 'In einer Studie kamen Frauen, die gemeinsam mit ihrem Partner an PMS arbeiteten, im Alltag besser damit klar als Frauen, die allein eine Therapie machten.', studien: ['ussher2017'] },
      { titel: 'Wenn es dich stark belastet', text: 'Wenn du dich jeden Monat vor der Periode richtig niedergeschlagen fühlst, sprich mit deiner Ärztin. Das kann eine PMDS sein, und die ist gut behandelbar.' },
    ],
    fuerIhn: [
      { titel: 'Nicht persönlich nehmen', text: 'Wenn sie gereizt ist, liegt es nicht unbedingt an dir. Sag nie „Hast du deine Tage?“. Frag lieber: „Willst du reden oder lieber Ruhe?“' },
      { titel: 'Zuhören statt lösen', text: 'Paare, die PMS gemeinsam angehen, kommen besser damit klar. In der Paar-Gruppe sagten viel mehr Frauen, dass ihr Partner sie jetzt besser versteht.', studien: ['ussher2017'] },
      { titel: 'Schon mal vorsorgen', text: 'Wärmflasche bereitlegen, Tampons oder Binden checken, ihre Lieblingssnacks einkaufen.' },
      { titel: 'Ruhige Abende', text: 'Vor der Periode schlafen viele schlechter. Keine schweren Gespräche spät abends, lieber früh zur Ruhe kommen.', studien: ['bakerlee2018'] },
    ],
  },
  spaet: {
    name: 'Periode lässt auf sich warten', farbe: 'var(--c-vorher)',
    kurz: 'Die Periode kommt später als berechnet.',
    koerper: 'Zyklen schwanken. Stress, Krankheit, Reisen oder Schlafmangel können den Eisprung und damit die Periode verschieben.',
    gefuehlSie: 'Ein paar Tage Verspätung sind häufig und meist harmlos. Wenn die Periode mehr als eine Woche ausbleibt, bringt ein Schwangerschaftstest oder ein Arzttermin Klarheit.',
    gefuehlEr: 'Die Periode kommt später als berechnet. Das ist häufig und meist harmlos. Sei einfach da, falls sie darüber reden will.',
    lustEr: 'Schwer vorherzusagen. Frag sie.',
    essen: ['calcium', 'b6', 'magnesium', 'eisen'],
    essenText: 'Iss weiter so, wie es dir guttut. Calcium und Magnesium helfen bei PMS, Eisen bereitet auf die Periode vor.',
    gerichte: [],
    fuerSie: [
      { titel: 'Zyklen schwanken', text: 'Nur etwa 13 % der Zyklen dauern genau 28 Tage. Meist verschiebt sich der Eisprung, die Zeit danach bleibt fast gleich.', studien: ['bull2019'] },
    ],
    fuerIhn: [
      { titel: 'Ruhig bleiben', text: 'Eine späte Periode ist häufig. Druck oder Fragen im Minutentakt helfen nicht. Da sein hilft.' },
    ],
  },
};

INHALT.phasenReihenfolge = ['periode', 'follikel', 'eisprung', 'luteal', 'vorher'];

/* Wissen: Karten mit Studien */
INHALT.wissen = [
  {
    id: 'prognose', titel: 'So rechnet die App', staerke: 'gut', phasen: [], studien: ['bull2019'],
    text: 'Die App bildet den Durchschnitt der letzten Zyklen. Neuere zählen mehr, und Ausreißer, etwa nach Krankheit, einer Reise oder einer vergessenen Periode, werden nicht mitgerechnet. Wenn sich der Zyklus verändert, folgt die Vorhersage deshalb nach zwei, drei Zyklen. Die Spanne zeigt, wie stark die Zyklen schwanken. Sie ist so gewählt, dass die Periode in etwa 8 von 10 Zyklen hineinfällt. Den Eisprung setzt die App vor die nächste Periode, weil die Zeit nach dem Eisprung (im Schnitt 12,4 Tage) viel stabiler ist als die davor. Bis sie die eigene kennt, rechnet die App mit 13 Tagen. Werden Ovulationstests oder die Morgentemperatur eingetragen, erkennt die App den echten Eisprung, lernt die persönliche Lutealphase und rechnet die nächste Periode von dort aus. Fürs Befinden startet die App mit dem typischen Verlauf aus der Forschung und mischt die eigenen Einträge von früheren Zyklen um denselben Zyklustag hinein. Nach dem Eisprung wird dafür von der nächsten Periode aus rückwärts gezählt, damit die Tage auch bei unterschiedlich langen Zyklen zusammenpassen. Jeder Zyklus zählt dabei höchstens einmal, damit ein stressiger Monat nicht alles verschiebt. Bei der Stimmung zählt der Durchschnitt doppelt so viel, weil sie viel stärker von Schlaf, Stress und Alltag abhängt als vom Zyklus. Vorab-Tipps gibt es erst, wenn es Einträge aus mindestens drei Zyklen um diesen Tag gibt und es in mindestens zwei Dritteln davon so war.',
    fazit: 'Der Kalender allein liefert eine Schätzung. Mit Ovulationstest oder Temperatur wird sie deutlich genauer.',
  },
  {
    id: 'zyklus', titel: 'Kein Zyklus ist wie im Lehrbuch', staerke: 'gut', phasen: [], studien: ['bull2019'],
    text: 'Eine Auswertung von über 600.000 Zyklen ergab im Schnitt 29,3 Tage. Nur etwa 13 % dauerten genau 28 Tage. Vor allem die Zeit bis zum Eisprung schwankt (im Schnitt 16,9 Tage), die Zeit danach ist stabiler (im Schnitt 12,4 Tage).',
    fazit: 'Die Prognose ist eine Schätzung. Mit jeder eingetragenen Periode wird sie genauer.',
  },
  {
    id: 'fruchtbar', titel: 'Die fruchtbaren Tage', staerke: 'gut', phasen: ['eisprung'], studien: ['wilcox1995'],
    text: 'Schwanger werden kann man an etwa sechs Tagen: den fünf Tagen vor dem Eisprung und am Tag des Eisprungs selbst. Spermien überleben einige Tage, die Eizelle nur kurz.',
    fazit: 'Weil sich der Eisprung verschiebt, ist eine Kalender-App keine Verhütung.',
  },
  {
    id: 'lust', titel: 'Lust folgt oft den Hormonen', staerke: 'mittel', phasen: ['follikel', 'eisprung', 'luteal'], studien: ['roney2013', 'wilcox2004', 'bullivant2004'],
    text: 'Steigt das Östrogen, steigt etwa zwei Tage später meist auch die Lust. Progesteron nach dem Eisprung bremst sie. Bei Paaren war Sex an den fruchtbaren Tagen um 24 % häufiger als an den anderen Tagen.',
    fazit: 'Das sind Durchschnitte. Die eigenen Einträge sagen mehr als jede Statistik.',
  },
  {
    id: 'stimmung', titel: 'Laune und Zyklus: weniger festgelegt als gedacht', staerke: 'gut', phasen: ['vorher', 'luteal'], studien: ['romans2012'],
    text: 'Eine Übersicht von 47 Studien mit täglichen Stimmungsprotokollen fand: 18 Studien sahen gar keinen Zusammenhang zwischen Zyklus und Laune. Nur 7 fanden das typische Muster mit schlechter Laune nur vor der Periode.',
    fazit: 'Stimmung hängt stark von Schlaf, Stress und Alltag ab. Dein eigenes Muster zählt mehr als jedes Klischee.',
  },
  {
    id: 'sport-schmerz', titel: 'Sport gegen Regelschmerzen', staerke: 'mittel', phasen: ['periode', 'follikel'], studien: ['armour2019', 'armour2019b'],
    text: 'In Studien trainierten Frauen meist dreimal pro Woche 45–60 Minuten, egal ob Yoga oder Ausdauer. Ihre Regelschmerzen sanken im Schnitt um etwa ein Viertel der Schmerzskala.',
    fazit: 'Regelmäßige Bewegung über den ganzen Monat zahlt sich bei der nächsten Periode aus.',
  },
  {
    id: 'waerme', titel: 'Wärme hilft wie ein Schmerzmittel', staerke: 'mittel', phasen: ['periode'], studien: ['jo2018', 'armour2019b'],
    text: 'In mehreren kleinen Studien trugen Frauen ein Wärmepflaster (etwa 39 bis 40 °C) für einige Stunden auf dem Unterbauch. Die Regelschmerzen wurden deutlich schwächer, und im Vergleich mit Ibuprofen oder Paracetamol half die Wärme mindestens genauso gut. Nebenwirkungen waren selten, etwa eine gerötete Haut.',
    fazit: 'Wärmflasche, Kirschkernkissen oder Wärmepflaster sind die einfachste erste Hilfe. Nicht zu heiß und nicht direkt auf die Haut.',
  },
  {
    id: 'ingwer', titel: 'Ingwer bei Regelschmerzen', staerke: 'hinweis', phasen: ['periode'], studien: ['daily2015'],
    text: 'In mehreren kleinen Studien half Ingwerpulver (750–2000 mg am Tag in den ersten 3–4 Tagen der Periode) besser gegen Schmerzen als ein Placebo.',
    fazit: 'Einen Versuch wert, zum Beispiel als frischer Ingwertee.',
  },
  {
    id: 'omega3', titel: 'Omega-3 und Regelschmerzen', staerke: 'hinweis', phasen: ['periode'], studien: ['rahbar2012'],
    text: 'In einer Studie mit 95 jungen Frauen waren die Regelschmerzen nach drei Monaten Omega-3-Kapseln deutlich schwächer als mit Placebo, und sie brauchten seltener Ibuprofen.',
    fazit: 'Fettreicher Fisch, Leinöl und Walnüsse sind ohnehin gesund.',
  },
  {
    id: 'eisen', titel: 'Eisen und Müdigkeit', staerke: 'gut', phasen: ['periode', 'follikel'], studien: ['pasricha2021', 'munro2023', 'vaucher2012', 'lynch1980'],
    text: 'Bei Frauen vor den Wechseljahren ist der Blutverlust durch die Periode, vor allem eine starke Periode, der häufigste Grund für Eisenmangel. In einer Studie mit 198 müden Frauen, deren Eisenspeicher (Ferritin) unter 50 µg/l lagen, sank die Müdigkeit mit Eisen um 48 %, mit Placebo um 29 %. Vitamin C verbessert die Aufnahme von Eisen aus Pflanzen.',
    fazit: 'Eisenreich essen, mit Vitamin C kombinieren. Bei dauernder Müdigkeit den Ferritinwert beim Arzt messen lassen.',
  },
  {
    id: 'calcium', titel: 'Calcium gegen PMS', staerke: 'gut', phasen: ['luteal', 'vorher'], studien: ['thysjacobs1998', 'bertone2005'],
    text: 'In einer Studie mit rund 500 Frauen sanken PMS-Beschwerden mit 1200 mg Calcium am Tag nach drei Zyklen um 48 %, mit Placebo um 30 %. Eine große Langzeitstudie fand: Frauen mit viel Calcium aus Lebensmitteln bekamen seltener PMS.',
    fazit: 'Joghurt, Käse, calciumreiches Mineralwasser und grünes Gemüse decken viel ab.',
  },
  {
    id: 'b6', titel: 'Vitamin B6 und PMS-Stimmung', staerke: 'hinweis', phasen: ['luteal', 'vorher'], studien: ['wyatt1999', 'efsa2023'],
    text: 'Eine Übersicht über neun Studien deutet darauf hin, dass bis zu 100 mg B6 am Tag PMS und Stimmungstiefs lindern können. Die Studien waren allerdings von geringer Qualität. Inzwischen weiß man mehr über die Nebenwirkungen: Die EU-Behörde EFSA hält seit 2023 höchstens 12 mg am Tag für dauerhaft sicher, darüber drohen Nervenschäden.',
    fazit: 'Aus dem Essen (Kichererbsen, Lachs, Bananen) ist B6 unbedenklich. Hohe Dosen als Tablette nur mit ärztlichem Rat.',
  },
  {
    id: 'magnesium', titel: 'Magnesium gegen Wassereinlagerungen', staerke: 'hinweis', phasen: ['vorher'], studien: ['walker1998', 'white2011'],
    text: 'Wassereinlagerungen nehmen in der zweiten Zyklushälfte zu und sind um den ersten Periodentag am stärksten. In einer kleinen Studie linderten 200 mg Magnesium am Tag Brustspannen, Blähbauch und Schwellungen, allerdings erst im zweiten Monat.',
    fazit: 'Nüsse, Kerne, Haferflocken und Vollkorn liefern viel Magnesium.',
  },
  {
    id: 'sport-pms', titel: 'Bewegung gegen PMS', staerke: 'mittel', phasen: ['luteal', 'vorher'], studien: ['pearce2020'],
    text: 'Eine Auswertung von 15 Studien zeigt: Frauen, die mindestens acht Wochen regelmäßig Sport machten, hatten deutlich weniger PMS-Beschwerden als Frauen ohne Sportprogramm.',
    fazit: 'Es kommt auf Regelmäßigkeit an, nicht auf die Sportart.',
  },
  {
    id: 'hunger', titel: 'Mehr Hunger nach dem Eisprung', staerke: 'mittel', phasen: ['luteal', 'vorher'], studien: ['davidsen2007', 'baker2007'],
    text: 'In der zweiten Zyklushälfte verbraucht der Körper etwas mehr Energie, die Körpertemperatur liegt ein paar Zehntelgrad höher, und viele essen mehr, oft mit Lust auf Kohlenhydrate und Fett.',
    fazit: 'Mehr Hunger ist Biologie, kein Versagen. Sättigendes Essen hilft mehr als Verzicht.',
  },
  {
    id: 'schlaf', titel: 'Schlechter Schlaf vor der Periode', staerke: 'mittel', phasen: ['vorher', 'periode'], studien: ['bakerlee2018'],
    text: 'Viele Frauen berichten von schlechterem Schlaf vor und während der Periode, besonders bei PMS oder starken Krämpfen.',
    fazit: 'In diesen Tagen lohnt es sich besonders, auf feste Schlafzeiten zu achten.',
  },
  {
    id: 'training', titel: 'Training nach Zyklus? Nicht nötig', staerke: 'gut', phasen: ['follikel', 'eisprung'], studien: ['mcnulty2020'],
    text: 'Eine große Auswertung fand, dass die Leistung in den ersten Tagen des Zyklus höchstens minimal geringer ist. Allgemeine Regeln für Training nach Zyklusphasen lassen sich daraus nicht ableiten.',
    fazit: 'Hör auf deinen Körper statt auf einen Plan.',
  },
  {
    id: 'foto', titel: 'Ein Foto vom Partner lindert Schmerz', staerke: 'hinweis', phasen: ['periode'], studien: ['master2009'], rolle: 'beide',
    text: 'In einem Experiment mit 25 Paaren spürten die Frauen weniger Schmerz, wenn sie ein Foto ihres Partners ansahen. Das half etwa so gut, wie seine Hand zu halten. Fotos von Fremden oder Gegenständen halfen nicht.',
    fazit: 'Darum gibt es in dieser App Fotos und Grüße.',
  },
  {
    id: 'hand', titel: 'Hand halten hilft wirklich', staerke: 'hinweis', phasen: ['periode'], studien: ['goldstein2018', 'coan2006'], rolle: 'beide',
    text: 'Hielten Paare Händchen, während die Frau Schmerzen hatte, synchronisierten sich ihre Gehirnwellen, und je stärker, desto weniger Schmerz. Eine andere Studie zeigte: Die Hand des eigenen Partners beruhigt das Gehirn mehr als die eines Fremden, besonders in glücklichen Beziehungen.',
    fazit: 'Nähe ist keine Nebensache.',
  },
  {
    id: 'paar', titel: 'PMS gemeinsam angehen', staerke: 'mittel', phasen: ['vorher', 'luteal'], studien: ['ussher2017'], rolle: 'beide',
    text: 'In einer Studie mit 83 Frauen mit starkem PMS half eine Gesprächstherapie, allein oder als Paar. In der Paar-Gruppe berichteten aber viel mehr Frauen, dass ihr Partner sie besser versteht und die Beziehung besser geworden ist.',
    fazit: 'Verständnis vom Partner macht einen echten Unterschied.',
  },
];

INHALT.arzt = [
  'Schmerzen, die trotz Schmerzmittel deinen Alltag lahmlegen',
  'Blutungen, die länger als 8 Tage dauern oder sehr stark sind',
  'Zyklen, die regelmäßig kürzer als 24 oder länger als 38 Tage sind',
  'Eine Periode, die mehr als eine Woche ausbleibt',
  'Niedergeschlagenheit vor der Periode, die dich jeden Monat stark belastet',
];

/* Was sie ankreuzen kann. Kopf & Herz (Gefühle, Gedanken, Miteinander) und Körper getrennt.
   Alle Namen landen im Eintrag unter „symptome“, damit alte Einträge weiter passen. */
INHALT.tags = {
  kopf: [
    { gruppe: 'Gute Gefühle', namen: ['Ruhig', 'Glücklich', 'Zufrieden', 'Dankbar', 'Selbstbewusst', 'Verliebt', 'Motiviert', 'Verspielt'] },
    { gruppe: 'Schwere Gefühle', namen: ['Gereizt', 'Traurig', 'Unruhig', 'Ängstlich', 'Gestresst', 'Überfordert', 'Unsicher', 'Wütend', 'Schwankend', 'Einsam', 'Antriebslos', 'Dünnhäutig'] },
    { gruppe: 'Im Kopf', namen: ['Konzentriert', 'Kreativ', 'Produktiv', 'Vergesslich', 'Benebelt', 'Grübeln'] },
    { gruppe: 'Mit anderen', namen: ['Gesellig', 'Lieber für mich', 'Kuschelbedürftig', 'Streit'] },
  ],
  koerper: [
    { gruppe: 'Schmerzen', namen: ['Krämpfe', 'Kopfschmerzen', 'Migräne', 'Rückenschmerzen', 'Brustspannen', 'Eisprungschmerz', 'Gliederschmerzen'] },
    { gruppe: 'Bauch', namen: ['Blähbauch', 'Übelkeit', 'Verstopfung', 'Durchfall'] },
    { gruppe: 'Haut und Appetit', namen: ['Pickel', 'Heißhunger', 'Kein Appetit', 'Wassereinlagerung'] },
    { gruppe: 'Sonst noch', namen: ['Müde', 'Schmierblutung'] },
  ],
  schlaf: ['Gut geschlafen', 'Schlecht geschlafen'],
  positiv: ['Ruhig', 'Glücklich', 'Zufrieden', 'Dankbar', 'Selbstbewusst', 'Verliebt', 'Motiviert', 'Verspielt', 'Konzentriert', 'Kreativ', 'Produktiv', 'Gesellig', 'Kuschelbedürftig', 'Gut geschlafen'],
};
INHALT.symptome = [...INHALT.tags.koerper.flatMap((g) => g.namen), ...INHALT.tags.schlaf, ...INHALT.tags.kopf.flatMap((g) => g.namen)];
/* Weiche Trennstellen für lange Wörter auf den kleinen Kacheln */
INHALT.trenn = {
  Kopfschmerzen: 'Kopf\u00ADschmerzen', Rückenschmerzen: 'Rücken\u00ADschmerzen', Gliederschmerzen: 'Glieder\u00ADschmerzen', Eisprungschmerz: 'Eisprung\u00ADschmerz',
  Wassereinlagerung: 'Wasser\u00ADein\u00ADlagerung', Schmierblutung: 'Schmier\u00ADblutung', Kuschelbedürftig: 'Kuschel\u00ADbe\u00ADdürftig', Selbstbewusst: 'Selbst\u00ADbewusst',
  Überfordert: 'Über\u00ADfordert', Antriebslos: 'Antriebs\u00ADlos', Konzentriert: 'Konzen\u00ADtriert', Brustspannen: 'Brust\u00ADspannen',
  Schwankend: 'Schwan\u00ADkend', Verstopfung: 'Ver\u00ADstopfung', Entspannung: 'Ent\u00ADspannung', Erschöpft: 'Er\u00ADschöpft',
  Dünnhäutig: 'Dünn\u00ADhäutig', Vergesslich: 'Vergess\u00ADlich', Zufrieden: 'Zu\u00ADfrieden', Glücklich: 'Glück\u00ADlich',
  Ängstlich: 'Ängst\u00ADlich', Gestresst: 'Ge\u00ADstresst', Motiviert: 'Moti\u00ADviert', Verspielt: 'Ver\u00ADspielt',
  Produktiv: 'Pro\u00ADduktiv', Benebelt: 'Be\u00ADnebelt', Gesellig: 'Ge\u00ADsellig', Unsicher: 'Un\u00ADsicher',
  Heißhunger: 'Heiß\u00ADhunger', Blähbauch: 'Bläh\u00ADbauch', Durchfall: 'Durch\u00ADfall', Übelkeit: 'Übel\u00ADkeit',
  'Gut geschlafen': 'Gut ge\u00ADschlafen', 'Schlecht geschlafen': 'Schlecht ge\u00ADschlafen', 'Genug getrunken': 'Genug ge\u00ADtrunken', 'Wenig Koffein': 'Wenig Kof\u00ADfein',
  'Handyfrei am Abend': 'Handy\u00ADfrei am Abend', 'Draußen gewesen': 'Draußen ge\u00ADwesen', 'Voller Energie': 'Voller Ener\u00ADgie', 'Sehr schlecht': 'Sehr schlecht',
};
/* Gewohnheiten zum Abhaken. standard: von Anfang an sichtbar, sie kann es anpassen. */
INHALT.gewohnheiten = [
  { id: 'bewegung', name: 'Bewegung', icon: 'bewegung', standard: true },
  { id: 'draussen', name: 'Draußen gewesen', icon: 'draussen', standard: true },
  { id: 'wasser', name: 'Genug getrunken', icon: 'wasser', standard: true },
  { id: 'gemuese', name: 'Obst und Gemüse', icon: 'gemuese', standard: true },
  { id: 'frueh', name: 'Früh im Bett', icon: 'frueh', standard: true },
  { id: 'entspannung', name: 'Entspannung', icon: 'entspannung', standard: true },
  { id: 'zeit', name: 'Zeit für mich', icon: 'zeit' },
  { id: 'alkohol', name: 'Kein Alkohol', icon: 'alkohol' },
  { id: 'koffein', name: 'Wenig Koffein', icon: 'koffein' },
  { id: 'handy', name: 'Handyfrei am Abend', icon: 'handy' },
];

INHALT.wuensche = [
  'Ruhe', 'Kuscheln', 'Wärmflasche', 'Was Süßes', 'Ablenkung', 'Reden', 'Zeit für mich', 'Massage', 'Etwas unternehmen', 'Nähe',
];

/* Tipps für ihn, ausgelöst durch ihre Einträge oder Wünsche */
INHALT.reaktionen = {
  'Krämpfe': { titel: 'Sie hat Krämpfe', text: 'Wärmflasche machen, Hand halten, Ingwertee kochen. Wärme hilft in Studien mindestens so gut wie Schmerzmittel.', studien: ['jo2018', 'goldstein2018'] },
  'Rückenschmerzen': { titel: 'Rücken tut weh', text: 'Biete eine sanfte Rückenmassage an oder ein Kirschkernkissen für den unteren Rücken.' },
  'Kopfschmerzen': { titel: 'Sie hat Kopfschmerzen', text: 'Ruhe, gedämpftes Licht, ein großes Glas Wasser. Laute Pläne verschieben.' },
  'Blähbauch': { titel: 'Blähbauch', text: 'Heute lieber gemütlich zu Hause und bequeme Klamotten. Kein Kommentar zum Bauch.' },
  'Brustspannen': { titel: 'Brustspannen', text: 'Vorsicht beim Umarmen. Fragen, was sich gut anfühlt.' },
  'Heißhunger': { titel: 'Heißhunger', text: 'Bring Joghurt, Nüsse, Bananen und gute Zartbitterschokolade mit. Keine Kommentare zum Essen.', studien: ['davidsen2007'] },
  'Müde': { titel: 'Sie ist müde', text: 'Übernimm Kochen und Abwasch. Ein früher Abend tut gut.' },
  'Schlecht geschlafen': { titel: 'Schlecht geschlafen', text: 'Ruhiger Abend, früh ins Bett, kein Fernseher im Schlafzimmer.', studien: ['bakerlee2018'] },
  'Gereizt': { titel: 'Sie ist gereizt', text: 'Nicht persönlich nehmen, nicht diskutieren. Frag: „Willst du reden oder Ruhe?“' },
  'Traurig': { titel: 'Sie ist traurig', text: 'Zuhören, in den Arm nehmen, nichts lösen wollen. Ein lieber Gruß in der App hilft auch.' },
  'Unruhig': { titel: 'Sie ist unruhig', text: 'Ein Spaziergang zusammen kann helfen. Bewegung baut Anspannung ab.' },
  'Übelkeit': { titel: 'Ihr ist übel', text: 'Ingwertee, Zwieback, frische Luft. Starke Gerüche in der Küche vermeiden.' },
  'Pickel': { titel: 'Pickel', text: 'Kommen von den Hormonen. Am besten gar nicht kommentieren.' },
  'Migräne': { titel: 'Sie hat Migräne', text: 'Licht aus, Ruhe, ein kühles Tuch für die Stirn. Alles Laute verschieben.' },
  'Eisprungschmerz': { titel: 'Ziehen beim Eisprung', text: 'Wärmflasche anbieten und heute nichts Anstrengendes planen.' },
  'Gliederschmerzen': { titel: 'Ihr tut alles weh', text: 'Biete eine Massage oder ein warmes Bad an.' },
  'Kein Appetit': { titel: 'Sie hat keinen Appetit', text: 'Etwas Leichtes anbieten, nicht drängen.' },
  'Wassereinlagerung': { titel: 'Sie fühlt sich aufgeschwemmt', text: 'Kein Kommentar zum Körper, dafür ein bequemer Abend.' },
  'Ängstlich': { titel: 'Sie ist ängstlich', text: 'Ruhig bleiben, da sein, nichts kleinreden. Frag, ob du ihr etwas abnehmen kannst.' },
  'Gestresst': { titel: 'Sie ist gestresst', text: 'Nimm ihr heute eine Aufgabe komplett ab, ohne erst zu fragen.' },
  'Überfordert': { titel: 'Ihr ist gerade alles zu viel', text: 'Frag konkret: „Was kann ich heute für dich erledigen?“ Und dann mach es.' },
  'Unsicher': { titel: 'Sie ist unsicher', text: 'Sag ihr, was du an ihr magst. Konkret, nicht allgemein.' },
  'Wütend': { titel: 'Sie ist wütend', text: 'Nicht dagegenhalten, nicht beschwichtigen. Zuhören und fragen, was sie braucht.' },
  'Schwankend': { titel: 'Ihre Stimmung schwankt', text: 'Bleib gelassen und nimm Sprünge nicht persönlich. Regelmäßiges Essen und Ruhe helfen ihr.' },
  'Einsam': { titel: 'Sie fühlt sich einsam', text: 'Melde dich bei ihr, schick einen Gruß, plant den Abend zusammen.' },
  'Antriebslos': { titel: 'Ihr fehlt der Antrieb', text: 'Druck rausnehmen: nichts planen, Essen übernehmen, einfach zusammen sein.' },
  'Dünnhäutig': { titel: 'Sie ist dünnhäutig', text: 'Sanfter Ton, weniger Ironie. Kritisches heute lieber nicht besprechen.' },
  'Grübeln': { titel: 'Ihr geht viel durch den Kopf', text: 'Frag, ob sie reden möchte, oder lenk sie mit etwas Schönem ab.' },
  'Benebelt': { titel: 'Ihr Kopf ist heute voll', text: 'Erinner sie freundlich an Wichtiges, ohne zu drängeln.' },
  'Vergesslich': { titel: 'Ihr Kopf ist heute voll', text: 'Erinner sie freundlich an Wichtiges, ohne zu drängeln.' },
  'Streit': { titel: 'Ihr hattet Streit', text: 'Mach den ersten Schritt. Zuhören ist heute wichtiger als Recht haben.' },
  'Lieber für mich': { titel: 'Sie braucht Zeit für sich', text: 'Gib ihr Raum. Das hat nichts mit dir zu tun.' },
  'Kuschelbedürftig': { titel: 'Sie will kuscheln', text: 'Decke, Sofa, du.' },
  starkeBlutung: { titel: 'Starke Blutung heute', text: 'Koch was Eisenreiches (Linsen, Chili, Haferflocken mit Kürbiskernen) und nimm ihr heute so viel ab wie möglich.', studien: ['pasricha2021'] },
};

/* Tipps für sie, ausgelöst durch ihre eigenen Einträge. {partner} wird durch seinen Namen ersetzt. */
INHALT.hilfeSie = {
  'Krämpfe': { titel: 'Gegen die Krämpfe', text: 'Wärme auf den Bauch hilft in Studien mindestens so gut wie Schmerzmittel. Dazu Ingwertee und, wenn es geht, ein ruhiger Spaziergang.', studien: ['jo2018', 'daily2015'] },
  'Rückenschmerzen': { titel: 'Wärme für den Rücken', text: 'Ein Kirschkernkissen oder eine Wärmflasche auf dem unteren Rücken entspannt die Muskeln. Sanftes Dehnen tut vielen zusätzlich gut.' },
  'Kopfschmerzen': { titel: 'Gegen die Kopfschmerzen', text: 'Trink ein großes Glas Wasser, mach eine Bildschirmpause und gönn dir Ruhe. Kommen sie jeden Monat rund um die Periode, sprich mit deiner Ärztin, dafür gibt es gezielte Hilfe.' },
  'Blähbauch': { titel: 'Blähbauch ist normal', text: 'Wassereinlagerungen gehören zur zweiten Zyklushälfte und sind um den ersten Periodentag am stärksten. Bequeme Kleidung, Bewegung und magnesiumreiches Essen wie Nüsse oder Haferflocken helfen vielen.', studien: ['white2011', 'walker1998'] },
  'Brustspannen': { titel: 'Brustspannen', text: 'Kommt von den Hormonen vor der Periode und geht mit ihr wieder weg. Ein weicher, gut sitzender BH macht es erträglicher.' },
  'Pickel': { titel: 'Pickel vor der Periode', text: 'Die kommen von den Hormonen und verschwinden meist mit der Periode. Nicht ausdrücken, sanft reinigen.' },
  'Heißhunger': { titel: 'Heißhunger', text: 'Dein Körper braucht nach dem Eisprung wirklich etwas mehr Energie. Iss lieber sättigend mit Vollkorn, Eiweiß und Nüssen, dann bleibt der Heißhunger kleiner. Ein Stück Zartbitterschokolade ist völlig okay.', studien: ['davidsen2007'] },
  'Müde': { titel: 'Wenig Energie', text: 'Plane heute Pausen ein und geh früher schlafen. Bist du oft müde, besonders rund um die Periode, lass deinen Eisenwert (Ferritin) prüfen.', studien: ['vaucher2012'] },
  'Schlecht geschlafen': { titel: 'Besser schlafen', text: 'Vor und während der Periode schlafen viele schlechter. Heute Abend hilft: kühles Zimmer, eine feste Zeit und kein Bildschirm in der letzten Stunde.', studien: ['bakerlee2018'] },
  'Gereizt': { titel: 'Gereizt sein ist okay', text: 'Du musst heute nicht über allem stehen. Bewegung baut Anspannung am schnellsten ab. Und sag {partner} mit einem Wunsch, was du gerade brauchst.' },
  'Traurig': { titel: 'Sei lieb zu dir', text: 'Traurigkeit darf da sein, du musst sie nicht wegmachen. Tu heute etwas Kleines, das dir guttut, und erzähl jemandem, dem du vertraust, wie es dir geht. Fühlst du dich jeden Monat vor der Periode richtig niedergeschlagen, sprich mit deiner Ärztin. Das ist gut behandelbar.' },
  'Unruhig': { titel: 'Runterkommen', text: 'Geh ein paar Minuten an die frische Luft oder atme ruhig: 4 Sekunden ein, 6 Sekunden aus.' },
  'Ängstlich': { titel: 'Durchatmen', text: 'Leg eine Hand auf den Bauch und atme langsam: 4 Sekunden ein, 6 Sekunden aus, fünfmal hintereinander. Langes Ausatmen bremst die Anspannung.' },
  'Gestresst': { titel: 'Eine Sache weniger', text: 'Such dir heute eine Aufgabe aus, die warten kann, und streich sie. Zehn Minuten draußen bringen mehr, als man denkt.' },
  'Überfordert': { titel: 'Nur der nächste Schritt', text: 'Schreib auf, was dich gerade alles beschäftigt, und nimm dir nur das Nächste vor. Den Rest darf {partner} heute mittragen.' },
  'Unsicher': { titel: 'Du machst das gut', text: 'Denk an eine Sache, die du diese Woche gut hinbekommen hast. Unsicherheit ist ein Gefühl, keine Tatsache.' },
  'Wütend': { titel: 'Wut darf raus', text: 'Nur nicht gegen dich selbst. Bewegung hilft am schnellsten: Treppen, ein schneller Spaziergang, laute Musik.' },
  'Schwankend': { titel: 'Halt geben', text: 'Wenn die Stimmung hin und her springt, helfen feste Mahlzeiten, genug Wasser und kleine Pausen.' },
  'Einsam': { titel: 'Nicht allein', text: 'Schreib jemandem, den du magst, oder schick {partner} einen Wunsch. Ein kurzer Anruf reicht schon.' },
  'Antriebslos': { titel: 'Das Nötigste reicht', text: 'Mach heute nur, was wirklich sein muss. Eine kleine erledigte Sache ist genug.' },
  'Dünnhäutig': { titel: 'Heute leiser', text: 'Heute darf alles etwas leiser sein. Sag Nein zu dem, was dir zu viel ist.' },
  'Grübeln': { titel: 'Gedanken parken', text: 'Gib den Gedanken eine feste Zeit: zehn Minuten aufschreiben, dann bewusst etwas anderes machen.' },
  'Benebelt': { titel: 'Nebel im Kopf', text: 'Schreib dir Wichtiges auf und plane Pausen ein. Der Nebel verzieht sich wieder.' },
  'Vergesslich': { titel: 'Ein Zettel hilft', text: 'Schreib dir heute Wichtiges auf, statt alles im Kopf zu behalten.' },
  'Streit': { titel: 'Nach dem Streit', text: 'Streit gehört dazu. Schreib auf, was dir wichtig ist, bevor ihr redet. Das macht das Gespräch leichter.' },
  'Migräne': { titel: 'Gegen die Migräne', text: 'Dunkler, ruhiger Raum, viel trinken, Kühlung auf die Stirn. Kommt die Migräne regelmäßig mit der Periode, sprich mit deiner Ärztin, dafür gibt es gezielte Vorbeugung.' },
  'Eisprungschmerz': { titel: 'Ziehen beim Eisprung', text: 'Ein Ziehen auf einer Seite rund um den Eisprung ist häufig und harmlos. Wärme hilft. Ist es sehr stark oder hält es länger an, lass es abklären.' },
  'Gliederschmerzen': { titel: 'Wärme und Bewegung', text: 'Ein warmes Bad und sanfte Bewegung lösen die Spannung.' },
  'Verstopfung': { titel: 'Den Bauch unterstützen', text: 'Viel trinken, Ballaststoffe wie Haferflocken oder Leinsamen und Bewegung bringen die Verdauung in Schwung.' },
  'Durchfall': { titel: 'Leicht essen', text: 'Trink genug und iss heute leicht, zum Beispiel Reis, Banane oder Zwieback. Rund um die Periode kommt das häufig vor.' },
  'Kein Appetit': { titel: 'Kleine Portionen', text: 'Kleine Portionen reichen. Iss, worauf du Lust hast, und trink genug.' },
  'Wassereinlagerung': { titel: 'Geht wieder weg', text: 'Wassereinlagerungen verschwinden mit der Periode. Bewegung und weniger Salz machen es bis dahin leichter.' },
  'Übelkeit': { titel: 'Gegen die Übelkeit', text: 'Kleine Portionen, Ingwertee und frische Luft helfen vielen. Hält es an, lass es abklären.' },
  'Schmierblutung': { titel: 'Schmierblutung', text: 'Leichte Schmierblutungen in den Tagen vor der Periode sind häufig, in einer Studie in etwa jedem dritten Zyklus. Rund um den Eisprung sind sie seltener, nur etwa 5 von 100 Frauen haben sie. Meist ist das harmlos. Kommen sie oft, nach dem Sex oder stärker als sonst, lass das abklären.', studien: ['crawford2016', 'dasharathy2012'] },
  starkeBlutung: { titel: 'Starke Blutung', text: 'Iss heute eisenreich (Linsen, Haferflocken, Fleisch) mit Vitamin C dazu. Wenn du mehrere Stunden lang jede Stunde wechseln musst oder die Blutung länger als 8 Tage dauert, lass das ärztlich abklären.', studien: ['pasricha2021'] },
  lhPositiv: { titel: 'Ovulationstest positiv', text: 'Dein Eisprung kommt wahrscheinlich in den nächsten ein bis zwei Tagen. Das sind deine fruchtbarsten Tage, wichtig fürs Verhüten genauso wie für einen Kinderwunsch.', studien: ['wilcox1995'] },
};

/* Kurze Vorbereitung, wenn eine Beschwerde bei ihr regelmäßig um diesen Zyklustag kommt */
INHALT.vorbereitungSie = {
  'Krämpfe': 'Leg dir Wärmflasche und Ingwertee schon bereit.',
  'Rückenschmerzen': 'Leg dir ein Kirschkernkissen bereit.',
  'Kopfschmerzen': 'Trink genug und plane den Tag etwas ruhiger.',
  'Blähbauch': 'Plane bequeme Kleidung ein.',
  'Brustspannen': 'Leg dir einen weichen BH bereit.',
  'Heißhunger': 'Leg dir sättigende Snacks wie Nüsse oder Joghurt bereit.',
  'Müde': 'Plane Pausen und einen frühen Abend ein.',
  'Schlecht geschlafen': 'Gönn dir eine feste Schlafenszeit.',
  'Gereizt': 'Plane etwas ein, das dir guttut, und sag {partner} Bescheid.',
  'Traurig': 'Plane etwas ein, das dir guttut, und sag {partner} Bescheid.',
  'Unruhig': 'Plane etwas Bewegung an der frischen Luft ein.',
  'Übelkeit': 'Leg dir Ingwertee und leichte Snacks bereit.',
  'Schmierblutung': 'Leg dir eine Slipeinlage bereit.',
  'Pickel': 'Gönn deiner Haut abends eine sanfte Pflege.',
  'Migräne': 'Halte dein Migränemittel bereit und plane einen ruhigen Tag.',
  'Eisprungschmerz': 'Leg dir eine Wärmflasche bereit.',
  'Gliederschmerzen': 'Plane ein warmes Bad ein.',
  'Verstopfung': 'Trink viel und iss ballaststoffreich.',
  'Durchfall': 'Plane leichtes Essen ein.',
  'Kein Appetit': 'Leg dir leichte Snacks bereit.',
  'Wassereinlagerung': 'Plane bequeme Kleidung ein.',
};

INHALT.wunschTipps = {
  'Ruhe': 'Sie wünscht sich Ruhe: Lass ihr Raum, ohne dich zurückzuziehen.',
  'Kuscheln': 'Sie wünscht sich Kuscheln: Decke, Sofa, du.',
  'Wärmflasche': 'Sie wünscht sich eine Wärmflasche. Am besten jetzt gleich.',
  'Was Süßes': 'Sie hat Appetit auf was Süßes. Gute Schokolade oder ein Kakao machen viel her.',
  'Ablenkung': 'Sie wünscht sich Ablenkung: Film, Spiel, Spaziergang oder Quatsch machen.',
  'Reden': 'Sie möchte reden. Handy weg, zuhören, nachfragen.',
  'Zeit für mich': 'Sie braucht Zeit für sich. Das ist kein Problem mit dir.',
  'Massage': 'Sie wünscht sich eine Massage. Nacken, Rücken oder Füße, ganz ohne Hintergedanken.',
  'Etwas unternehmen': 'Sie hat Lust, etwas zu unternehmen. Schlag zwei Ideen vor, sie sucht aus.',
  'Nähe': 'Sie wünscht sich Nähe.',
};

INHALT.gruesse = [
  'Ich denk an dich ❤️', 'Du schaffst das heute', 'Wärmflasche ist schon warm', 'Bin stolz auf dich',
  'Freu mich auf heute Abend', 'Soll ich was mitbringen?', 'Du bist wunderschön', 'Hab dich lieb',
];

/* ---------- Einkauf: Zutaten für den Vorratsplaner ----------
   Kategorien sind die IDs aus dem Vorratsplaner (cat-obst, cat-trocken …).
   Zutat: [Name, Menge für die angegebenen Portionen, Einheit, Kategorie, andere Namen]. */
INHALT.kategorien = {
  'cat-frisch': 'Leicht verderblich', 'cat-obst': 'Obst & Gemüse', 'cat-fleisch': 'Fleisch & Fisch', 'cat-milch': 'Milchprodukte & Käse',
  'cat-brot': 'Brot & Backwaren', 'cat-konserve': 'Konserven', 'cat-trocken': 'Trockenwaren & Nudeln', 'cat-tk': 'Tiefkühl',
  'cat-gewuerz': 'Gewürze & Saucen', 'cat-getraenk': 'Getränke', 'cat-haushalt': 'Haushalt & Drogerie', 'cat-sonst': 'Sonstiges',
};

/* Was man kauft, wenn ein Rezept nur einen Esslöffel davon braucht */
INHALT.vorratsartikel = {
  'Olivenöl': [1, 'Flasche'], 'Currypulver': [1, 'Pkg'], 'Tahin': [1, 'Glas'], 'Sojasauce': [1, 'Flasche'], 'Sesam': [1, 'Pkg'],
  'Leinsamen': [1, 'Pkg'], 'Honig': [1, 'Glas'], 'Gemüsebrühe': [1, 'Pkg'], 'Kakaopulver': [1, 'Pkg'],
};

/* Lebensmittel aus den Nährstoff-Karten: was beim Antippen auf die Liste kommt */
INHALT.lebensmittel = {
  'Linsen': ['Linsen', 500, 'g', 'cat-trocken', ['Tellerlinsen', 'Braune Linsen']],
  'Kichererbsen': ['Kichererbsen', 1, 'Dose', 'cat-konserve'],
  'Haferflocken': ['Haferflocken', 500, 'g', 'cat-trocken'],
  'Kürbiskerne': ['Kürbiskerne', 200, 'g', 'cat-trocken'],
  'Hirse': ['Hirse', 500, 'g', 'cat-trocken'],
  'Spinat': ['Spinat', 200, 'g', 'cat-obst', ['Babyspinat', 'Blattspinat']],
  'Rindfleisch': ['Rindfleisch', 300, 'g', 'cat-fleisch'],
  'Paprika': ['Paprika', 2, 'Stk', 'cat-obst', ['Paprikaschote']],
  'Brokkoli': ['Brokkoli', 1, 'Stk', 'cat-obst'],
  'Kiwi': ['Kiwi', 4, 'Stk', 'cat-obst'],
  'Orangen': ['Orangen', 4, 'Stk', 'cat-obst', ['Orange']],
  'Beeren': ['Beeren', 250, 'g', 'cat-obst', ['Heidelbeeren', 'Himbeeren', 'Erdbeeren']],
  'Rosenkohl': ['Rosenkohl', 500, 'g', 'cat-obst', ['Kohlsprossen']],
  'Vollkornbrot': ['Vollkornbrot', 1, 'Stk', 'cat-brot'],
  'Mandeln': ['Mandeln', 200, 'g', 'cat-trocken'],
  'Cashews': ['Cashews', 200, 'g', 'cat-trocken', ['Cashewkerne']],
  'Bohnen': ['Kidneybohnen', 1, 'Dose', 'cat-konserve', ['Bohnen', 'Weiße Bohnen']],
  'Zartbitterschokolade': ['Zartbitterschokolade', 1, 'Stk', 'cat-trocken', ['Bitterschokolade']],
  'Joghurt': ['Naturjoghurt', 2, 'Becher', 'cat-frisch', ['Joghurt']],
  'Käse': ['Käse', 200, 'g', 'cat-milch'],
  'Milch': ['Milch', 1, 'l', 'cat-frisch'],
  'Calciumreiches Mineralwasser': ['Mineralwasser', 6, 'Flasche', 'cat-getraenk'],
  'Grünkohl': ['Grünkohl', 300, 'g', 'cat-obst'],
  'Sesam': ['Sesam', 1, 'Pkg', 'cat-trocken'],
  'Angereicherte Haferdrinks': ['Haferdrink mit Calcium', 1, 'l', 'cat-getraenk', ['Haferdrink', 'Hafermilch']],
  'Hering': ['Hering', 200, 'g', 'cat-fleisch', ['Matjes']],
  'Lachs': ['Lachsfilet', 250, 'g', 'cat-fleisch', ['Lachs']],
  'Makrele': ['Makrele', 200, 'g', 'cat-fleisch'],
  'Eier': ['Eier', 10, 'Stk', 'cat-frisch', ['Ei']],
  'Pilze': ['Champignons', 250, 'g', 'cat-obst', ['Pilze']],
  'Hähnchen': ['Hähnchenbrust', 300, 'g', 'cat-fleisch', ['Hühnerbrust', 'Hähnchen']],
  'Kartoffeln': ['Kartoffeln', 1, 'kg', 'cat-obst', ['Erdäpfel']],
  'Bananen': ['Bananen', 4, 'Stk', 'cat-obst', ['Banane']],
  'Walnüsse': ['Walnüsse', 200, 'g', 'cat-trocken', ['Walnusskerne']],
  'Feldsalat': ['Feldsalat', 100, 'g', 'cat-frisch', ['Vogerlsalat']],
  'Leinöl': ['Leinöl', 1, 'Flasche', 'cat-gewuerz'],
  'Chiasamen': ['Chiasamen', 200, 'g', 'cat-trocken'],
  'Rapsöl': ['Rapsöl', 1, 'Flasche', 'cat-gewuerz'],
  'Leinsamen': ['Leinsamen', 1, 'Pkg', 'cat-trocken'],
};

INHALT.rezepte = {
  'Linsen-Dal mit Spinat': { emoji: '🍛', portionen: 2, zutaten: [
    ['Rote Linsen', 150, 'g', 'cat-trocken'], ['Spinat', 200, 'g', 'cat-obst', ['Babyspinat', 'Blattspinat']], ['Kokosmilch', 1, 'Dose', 'cat-konserve'],
    ['Zwiebeln', 1, 'Stk', 'cat-obst', ['Zwiebel']], ['Knoblauch', 2, 'Stk', 'cat-obst'], ['Ingwer', 1, 'Stk', 'cat-obst'], ['Zitronen', 1, 'Stk', 'cat-obst', ['Zitrone']],
    ['Currypulver', 1, 'EL', 'cat-gewuerz', ['Curry']], ['Reis', 150, 'g', 'cat-trocken', ['Basmatireis']]],
    zubereitung: '1. Zwiebel, Knoblauch und Ingwer fein hacken und in etwas Öl anschwitzen.\n2. Currypulver kurz mitrösten.\n3. Linsen, Kokosmilch und 300 ml Wasser dazugeben, 15 min köcheln.\n4. Spinat unterrühren, bis er zusammenfällt.\n5. Mit Salz und Zitronensaft abschmecken, mit Reis servieren.' },
  'Haferflocken mit Kürbiskernen': { emoji: '🥣', portionen: 2, zutaten: [
    ['Haferflocken', 100, 'g', 'cat-trocken'], ['Milch', 300, 'ml', 'cat-frisch'], ['Kürbiskerne', 30, 'g', 'cat-trocken'],
    ['Beeren', 150, 'g', 'cat-obst', ['Heidelbeeren', 'Himbeeren']], ['Orangen', 1, 'Stk', 'cat-obst', ['Orange']]],
    zubereitung: '1. Haferflocken mit der Milch aufkochen und 3 min quellen lassen.\n2. Mit Beeren, Orangenstücken und Kürbiskernen toppen.' },
  'Lachs mit Ofengemüse': { emoji: '🐟', portionen: 2, zutaten: [
    ['Lachsfilet', 250, 'g', 'cat-fleisch', ['Lachs']], ['Kartoffeln', 500, 'g', 'cat-obst', ['Erdäpfel']], ['Paprika', 2, 'Stk', 'cat-obst'],
    ['Brokkoli', 1, 'Stk', 'cat-obst'], ['Olivenöl', 2, 'EL', 'cat-gewuerz']],
    zubereitung: '1. Ofen auf 200 °C vorheizen.\n2. Kartoffeln in Spalten schneiden, mit Öl und Salz 15 min backen.\n3. Paprika und Brokkoli dazu, Lachs obenauf, weitere 15 min backen.' },
  'Frischer Ingwertee': { emoji: '🫖', portionen: 2, zutaten: [
    ['Ingwer', 1, 'Stk', 'cat-obst'], ['Zitronen', 1, 'Stk', 'cat-obst', ['Zitrone']], ['Honig', 1, 'EL', 'cat-gewuerz']],
    zubereitung: '1. Ein daumengroßes Stück Ingwer in Scheiben schneiden.\n2. Mit 500 ml kochendem Wasser übergießen und 10 min ziehen lassen.\n3. Mit Honig und Zitrone abschmecken.' },
  'Bowl mit Quinoa und Kichererbsen': { emoji: '🥗', portionen: 2, zutaten: [
    ['Quinoa', 120, 'g', 'cat-trocken'], ['Kichererbsen', 1, 'Dose', 'cat-konserve'], ['Feldsalat', 100, 'g', 'cat-frisch', ['Vogerlsalat']],
    ['Paprika', 1, 'Stk', 'cat-obst'], ['Tahin', 2, 'EL', 'cat-gewuerz', ['Tahini', 'Sesampaste']], ['Zitronen', 1, 'Stk', 'cat-obst', ['Zitrone']]],
    zubereitung: '1. Quinoa nach Packung kochen.\n2. Kichererbsen abspülen und mit etwas Öl und Paprikapulver knusprig rösten.\n3. Tahin mit Zitronensaft und etwas Wasser verrühren.\n4. Alles mit Feldsalat und Paprikastreifen in Schüsseln anrichten.' },
  'Rührei mit Spinat': { emoji: '🍳', portionen: 2, zutaten: [
    ['Eier', 4, 'Stk', 'cat-frisch', ['Ei']], ['Spinat', 100, 'g', 'cat-obst', ['Babyspinat', 'Blattspinat']], ['Vollkornbrot', 1, 'Stk', 'cat-brot'],
    ['Kirschtomaten', 250, 'g', 'cat-obst', ['Cherrytomaten', 'Cocktailtomaten']]],
    zubereitung: '1. Spinat in etwas Butter zusammenfallen lassen.\n2. Verquirlte Eier dazugeben und bei mittlerer Hitze stocken lassen.\n3. Mit Salz und Pfeffer würzen, auf Vollkornbrot mit Tomaten servieren.' },
  'Gemüsepfanne mit Tofu': { emoji: '🥢', portionen: 2, zutaten: [
    ['Tofu', 200, 'g', 'cat-frisch'], ['Brokkoli', 1, 'Stk', 'cat-obst'], ['Paprika', 1, 'Stk', 'cat-obst'], ['Zuckerschoten', 150, 'g', 'cat-obst'],
    ['Sojasauce', 2, 'EL', 'cat-gewuerz'], ['Sesam', 1, 'EL', 'cat-trocken'], ['Vollkornreis', 150, 'g', 'cat-trocken']],
    zubereitung: '1. Reis kochen.\n2. Tofu würfeln und in etwas Öl knusprig anbraten.\n3. Gemüse dazugeben und 5 min braten.\n4. Mit Sojasauce ablöschen und mit Sesam bestreuen.' },
  'Linsensalat mit Feta': { emoji: '🥗', portionen: 2, zutaten: [
    ['Beluga-Linsen', 150, 'g', 'cat-trocken'], ['Feta', 150, 'g', 'cat-milch', ['Schafskäse']], ['Walnüsse', 40, 'g', 'cat-trocken'],
    ['Rucola', 80, 'g', 'cat-frisch'], ['Zitronen', 1, 'Stk', 'cat-obst', ['Zitrone']], ['Olivenöl', 2, 'EL', 'cat-gewuerz']],
    zubereitung: '1. Linsen in etwa 20 min weich kochen und abkühlen lassen.\n2. Mit Rucola, zerbröseltem Feta und gehackten Walnüssen mischen.\n3. Mit Zitronensaft, Olivenöl, Salz und Pfeffer anmachen.' },
  'Vollkornpasta mit Gemüse': { emoji: '🍝', portionen: 2, zutaten: [
    ['Vollkornnudeln', 250, 'g', 'cat-trocken'], ['Zucchini', 1, 'Stk', 'cat-obst'], ['Paprika', 1, 'Stk', 'cat-obst'],
    ['Kirschtomaten', 250, 'g', 'cat-obst', ['Cherrytomaten', 'Cocktailtomaten']], ['Basilikum', 1, 'Bund', 'cat-frisch'], ['Parmesan', 40, 'g', 'cat-milch']],
    zubereitung: '1. Nudeln kochen.\n2. Zucchini und Paprika würfeln, in Olivenöl anbraten, Tomaten halbieren und kurz mitbraten.\n3. Mit den Nudeln mischen, mit Basilikum und Parmesan servieren.' },
  'Joghurt mit Beeren und Leinsamen': { emoji: '🫐', portionen: 2, zutaten: [
    ['Naturjoghurt', 2, 'Becher', 'cat-frisch', ['Joghurt']], ['Beeren', 200, 'g', 'cat-obst', ['Heidelbeeren', 'Himbeeren']], ['Leinsamen', 2, 'EL', 'cat-trocken']],
    zubereitung: 'Joghurt in Schüsseln füllen, Beeren und Leinsamen darüber.' },
  'Ofenkartoffel mit Kräuterquark': { emoji: '🥔', portionen: 2, zutaten: [
    ['Kartoffeln', 800, 'g', 'cat-obst', ['Erdäpfel']], ['Quark', 250, 'g', 'cat-frisch', ['Topfen', 'Magerquark']], ['Schnittlauch', 1, 'Bund', 'cat-frisch'],
    ['Brokkoli', 1, 'Stk', 'cat-obst']],
    zubereitung: '1. Große Kartoffeln waschen, mehrmals einstechen und bei 200 °C etwa 50 min backen.\n2. Quark mit Schnittlauch, Salz und Pfeffer verrühren.\n3. Brokkoli 5 min dämpfen.\n4. Kartoffeln aufschneiden und mit dem Quark füllen.' },
  'Kichererbsen-Curry': { emoji: '🍛', portionen: 2, zutaten: [
    ['Kichererbsen', 1, 'Dose', 'cat-konserve'], ['Kokosmilch', 1, 'Dose', 'cat-konserve'], ['Passierte Tomaten', 1, 'Pkg', 'cat-konserve'],
    ['Spinat', 150, 'g', 'cat-obst', ['Babyspinat', 'Blattspinat']], ['Zwiebeln', 1, 'Stk', 'cat-obst', ['Zwiebel']], ['Knoblauch', 2, 'Stk', 'cat-obst'],
    ['Currypulver', 1, 'EL', 'cat-gewuerz', ['Curry']], ['Vollkornreis', 150, 'g', 'cat-trocken']],
    zubereitung: '1. Reis kochen.\n2. Zwiebel und Knoblauch anschwitzen, Curry kurz mitrösten.\n3. Kichererbsen, Tomaten und Kokosmilch dazugeben, 15 min köcheln.\n4. Spinat unterheben und abschmecken.' },
  'Porridge mit Banane und Nüssen': { emoji: '🥣', portionen: 2, zutaten: [
    ['Haferflocken', 100, 'g', 'cat-trocken'], ['Milch', 400, 'ml', 'cat-frisch'], ['Bananen', 2, 'Stk', 'cat-obst', ['Banane']], ['Walnüsse', 30, 'g', 'cat-trocken']],
    zubereitung: '1. Haferflocken mit Milch 3 bis 4 min köcheln.\n2. Mit Bananenscheiben und gehackten Walnüssen servieren.' },
  'Snack gegen Heißhunger': { emoji: '🍫', portionen: 2, zutaten: [
    ['Naturjoghurt', 1, 'Becher', 'cat-frisch', ['Joghurt']], ['Zartbitterschokolade', 1, 'Stk', 'cat-trocken', ['Bitterschokolade']], ['Mandeln', 50, 'g', 'cat-trocken']],
    zubereitung: 'Joghurt mit zwei Stück Zartbitterschokolade und ein paar Mandeln.' },
  'Lachs mit Süßkartoffel': { emoji: '🍠', portionen: 2, zutaten: [
    ['Lachsfilet', 250, 'g', 'cat-fleisch', ['Lachs']], ['Süßkartoffeln', 500, 'g', 'cat-obst', ['Süßkartoffel']], ['Spinat', 200, 'g', 'cat-obst', ['Babyspinat', 'Blattspinat']],
    ['Olivenöl', 2, 'EL', 'cat-gewuerz']],
    zubereitung: '1. Süßkartoffeln würfeln, mit Öl und Salz bei 200 °C 25 min backen.\n2. Lachs für die letzten 12 min mit in den Ofen geben.\n3. Spinat in der Pfanne zusammenfallen lassen.' },
  'Linsensuppe': { emoji: '🍲', portionen: 2, zutaten: [
    ['Linsen', 200, 'g', 'cat-trocken', ['Tellerlinsen', 'Braune Linsen']], ['Karotten', 2, 'Stk', 'cat-obst', ['Karotte', 'Möhren']], ['Kartoffeln', 300, 'g', 'cat-obst', ['Erdäpfel']],
    ['Zwiebeln', 1, 'Stk', 'cat-obst', ['Zwiebel']], ['Gemüsebrühe', 1, 'EL', 'cat-gewuerz', ['Gemüsesuppe', 'Suppenwürfel']]],
    zubereitung: '1. Zwiebel, Karotten und Kartoffeln würfeln und in etwas Öl anschwitzen.\n2. Linsen und 1 l Brühe dazugeben, 30 min köcheln.\n3. Mit Salz, Pfeffer und einem Schuss Essig abschmecken.' },
  'Bananen-Hafer-Pancakes': { emoji: '🥞', portionen: 2, zutaten: [
    ['Bananen', 2, 'Stk', 'cat-obst', ['Banane']], ['Eier', 2, 'Stk', 'cat-frisch', ['Ei']], ['Haferflocken', 80, 'g', 'cat-trocken'],
    ['Naturjoghurt', 1, 'Becher', 'cat-frisch', ['Joghurt']], ['Beeren', 150, 'g', 'cat-obst', ['Heidelbeeren', 'Himbeeren']]],
    zubereitung: '1. Bananen zerdrücken, mit Eiern und Haferflocken verrühren.\n2. Kleine Pancakes bei mittlerer Hitze von beiden Seiten braten.\n3. Mit Joghurt und Beeren servieren.' },
  'Heißer Kakao': { emoji: '☕', portionen: 2, zutaten: [
    ['Milch', 400, 'ml', 'cat-frisch'], ['Kakaopulver', 2, 'EL', 'cat-trocken', ['Kakao', 'Backkakao']]],
    zubereitung: 'Milch erhitzen, Kakaopulver und nach Geschmack etwas Honig einrühren.' },
};
