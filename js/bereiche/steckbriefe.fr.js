// Französische Steckbriefe (Schlüssel → {titel, was, formel, verhalten, einsatz, fehler}); wird mit werkzeug/uebersetze.mjs ergänzt.
export default {
 "masse": {
  "titel": "Point de référence (Masse)",
  "was": "Noeud auquel le potentiel φ = 0 V est attribué.",
  "formel": "U_{AB} = φ_A − φ_B; Les potentiels sont indiqués par rapport à la masse.",
  "verhalten": "La masse ne modifie pas les courants, elle fixe seulement le point zéro des potentiels.",
  "einsatz": "Mesure avec oscilloscope et point de mesure, pôle moins d'une alimentation en tension continue.",
  "fehler": "Deux masses fixées à différents endroits et ainsi un court-circuit construit de manière involontaire."
 },
 "spannungsquelle": {
  "titel": "Source de tension continue",
  "was": "Génère une tension de source U_0 constante dans le temps. Les sources réelles ont une résistance interne R_i.",
  "formel": "U_K = U_0 − I·R_i",
  "verhalten": "Une source idéale maintient la tension à tout courant. Avec R_i, la tension aux bornes diminue sous charge.",
  "einsatz": "Batterie, accumulateur, bloc d'alimentation, cellule solaire au point de fonctionnement.",
  "fehler": "Source idéale en court-circuit – le courant devient infiniment grand."
 },
 "wechselspannungsquelle": {
  "titel": "Source de tension alternative",
  "was": "Fournit une tension sinusoïdale avec une valeur efficace U, une fréquence f et un angle de phase initial φ_u.",
  "formel": "u(t) = √2·U·sin(ω·t + φ_u); ω = 2·π·f; T = 1/f",
  "verhalten": "La valeur de crête est √2 fois plus grande que la valeur efficace. À 230 V, 50 Hz, elle est d'environ 325 V.",
  "einsatz": "Réseau électrique, transformateur de réglage, générateur de test.",
  "fehler": "Valeur efficace et valeur de crête confondues."
 },
 "funktionsgenerator": {
  "titel": "Générateur de fonctions",
  "was": "Source de signal pour sinus, rectangle, triangle ou PWM avec valeur de crête, fréquence et composante continue réglables.",
  "formel": "T = 1/f; Tastgrad g = t_{ein}/T; Mittelwert bei PWM U_m = g·Û",
  "verhalten": "Rectangle alterne entre +Û et −Û, PWM entre 0 et Û. La composante continue déplace la courbe vers le haut ou le bas.",
  "einsatz": "Observer les phénomènes transitoires sur les circuits RC et RL, mesurer la réponse en fréquence.",
  "fehler": "Rectangle (±Û) confondu avec PWM (0 … Û)."
 },
 "stromquelle": {
  "titel": "Source de courant continu",
  "was": "Fournit un courant constant indépendamment de la charge.",
  "formel": "U = I·R_L (la tension aux bornes s'ajuste en fonction de la charge)",
  "verhalten": "Plus la résistance de charge est grande, plus la tension aux bornes est élevée. La marche à vide n'est pas autorisée pour une source de courant idéale.",
  "einsatz": "Source de courant constant pour LED, charge des accumulateurs, circuit équivalent des transistors.",
  "fehler": "Source de courant utilisée à vide – la tension augmente jusqu'à l'infini."
 },
 "widerstand": {
  "titel": "Résistance",
  "was": "Composant qui oppose une résistance fixe R au courant et convertit l'énergie électrique en chaleur.",
  "formel": "U = R·I; P = U·I = I²·R = U²/R",
  "verhalten": "Courant et tension sont proportionnels et en phase (φ = 0°) même en courant alternatif.",
  "einsatz": "Limitation de courant, diviseur de tension, résistance chauffante, résistance de charge.",
  "fehler": "Capacité de charge (puissance) non vérifiée."
 },
 "kondensator": {
  "titel": "Condensateur",
  "was": "Stocke la charge et l'énergie électrique dans le champ électrique. La capacité C est la grandeur caractéristique.",
  "formel": "Q = C·U; i = C·du/dt; W = ½·C·U²; X_C = 1/(2·π·f·C)",
  "verhalten": "La tension ne peut pas varier brutalement. En courant continu, il bloque après la charge. En courant alternatif, le courant précède la tension de 90°.",
  "einsatz": "Filtrage, circuit temporisé, compensation, couplage et suppression des perturbations.",
  "fehler": "Un condensateur chargé est considéré comme sans danger – il peut maintenir sa tension longtemps."
 },
 "spule": {
  "titel": "Bobine (idéal)",
  "was": "Stocke l'énergie dans le champ magnétique. La grandeur caractéristique est l'inductance L.",
  "formel": "u = L·di/dt; W = ½·L·I²; X_L = 2·π·f·L",
  "verhalten": "Le courant ne peut pas sauter. Une haute tension d'induction apparaît lors de la coupure. En courant alternatif, la tension précède le courant de 90°.",
  "einsatz": "Bobine de choc, filtre, bobine de relais et de contacteur, enroulement de moteur.",
  "fehler": "Bobine coupée sans diode de roue libre – étincelles au commutateur."
 },
 "potentiometer": {
  "titel": "Potentiomètre",
  "was": "Résistance ajustable avec trois bornes; le curseur divise la résistance totale.",
  "formel": "R_{as} = x·R; R_{sb} = (1 − x)·R; unbelastet U_{sb} = U·(1 − x)",
  "verhalten": "Monté en diviseur de tension, la tension de sortie peut être ajustée en continu de 0 à U. Une charge sur le curseur déforme la courbe caractéristique.",
  "einsatz": "Régleur de volume, réglage de consigne, ajustement.",
  "fehler": "Utilisé comme résistance série sans résistance minimale – à x = 0, un courant élevé circule à travers le curseur."
 },
 "lampe": {
  "titel": "Lampe",
  "was": "Récepteur qui émet de la lumière; ici modélisé comme une résistance ohmique à partir des valeurs nominales.",
  "formel": "R = U_n²/P_n; P = U²/R",
  "verhalten": "À la tension nominale, elle absorbe la puissance nominale. À mi-tension, la puissance chute à un quart.",
  "einsatz": "Affichage, éclairage, lampe témoin.",
  "fehler": "Lampes de puissances différentes montées en série – la moins puissante brille plus fort."
 },
 "schalter": {
  "titel": "Interrupteur",
  "was": "Interrupteur à maintien en position fermée: ferme ou ouvre un circuit et reste dans sa position.",
  "formel": "fermé: U ≈ 0 V; ouvert: I = 0 A",
  "verhalten": "Un clic change la position. Sur l'interrupteur ouvert, la tension est totale.",
  "einsatz": "Allumer/éteindre la lumière, interrupteur principal, brancher une charge.",
  "fehler": "Conducteur neutre au lieu du conducteur de phase branché – l'appareil reste sous tension."
 },
 "taster": {
  "titel": "bouton-poussoir",
  "was": "Contact qui n'est actionné que tant qu'il est enfoncé; en tant que contact à fermeture (NO) ou à ouverture (NF).",
  "formel": "Contact à fermeture (NO): fermé uniquement lors de l'actionnement; contact à ouverture (NF): ouvert uniquement lors de l'actionnement",
  "verhalten": "Après relâchement, il revient de lui-même en position de repos.",
  "einsatz": "Sonnette, bouton-poussoir de marche/arrêt d'une commande de contacteur, arrêt d'urgence (contact à ouverture (NF)).",
  "fehler": "Bouton-poussoir d'arrêt réalisé en contact à fermeture (NO) – en cas de rupture de fil, il ne peut plus être éteint."
 },
 "wechselschalter": {
  "titel": "Interrupteur inverseur",
  "was": "Interrupteur avec contact central, connecté sélectivement à l'un de deux sorties.",
  "formel": "Position de repos: a–b connectés; inversé: a–c connectés",
  "verhalten": "Une seule des deux sorties est toujours connectée.",
  "einsatz": "Circuit inverseur, commutation entre charge et décharge.",
  "fehler": "Contact central et sorties inversés."
 },
 "voltmeter": {
  "titel": "Tensionmètre",
  "was": "Mesure la tension entre deux points; branchement en parallèle.",
  "formel": "Anzeige U = φ_a − φ_b; Innenwiderstand hier 10 MΩ",
  "verhalten": "Grâce à sa haute résistance interne, il charge peu le circuit. Pour les grandeurs alternatives, il affiche la valeur efficace.",
  "einsatz": "Tension aux bornes, tensions partielles, recherche de pannes.",
  "fehler": "Branchement en série – alors presque plus de courant ne circule."
 },
 "amperemeter": {
  "titel": "Ammètre",
  "was": "Mesure le courant à travers un conducteur; monté en série.",
  "formel": "Affichage I; résistance interne idéale 0 Ω",
  "verhalten": "Il ne modifie pratiquement pas le circuit. Pour les grandeurs alternatives, il indique la valeur efficace.",
  "einsatz": "Courant total, courants de branche, absorption de courant d'un appareil.",
  "fehler": "Monté en parallèle avec une source ou un consommateur – court-circuit."
 },
 "wattmeter": {
  "titel": "Leistungsmesser",
  "was": "Mesure la puissance active à partir du courant (en série) et de la tension (en parallèle).",
  "formel": "P = U·I·cos φ (courant alternatif); P = U·I (courant continu)",
  "verhalten": "Avec une charge purement réactive, il affiche 0 W, bien qu'un courant circule.",
  "einsatz": "Mesure de la puissance absorbée par les moteurs et les appareils, mesure du rendement.",
  "fehler": "Circuit de courant et de tension inversés – le circuit de tension en série bloque le courant."
 },
 "messpunkt": {
  "titel": "Point de mesure (Potentiel)",
  "was": "Indique le potentiel φ d'un nœud par rapport au point de référence (masse).",
  "formel": "φ_A = U_{A0}; U_{AB} = φ_A − φ_B",
  "verhalten": "Il ne charge pas le circuit. Sans masse définie, le banc de travail fixe lui-même le nœud de référence.",
  "einsatz": "Diviseur de tension, montage en pont, formes d'onde sur l'oscilloscope.",
  "fehler": "Confusion entre potentiel et tension aux bornes d'un composant."
 },
 "f2.reihenschaltung": {
  "titel": "Montage en série",
  "was": "Les composants sont placés les uns derrière les autres dans un seul chemin de courant.",
  "formel": "R_{ges} = R_1 + R_2 + …; I partout égal; U = U_1 + U_2 + …; U_1/U_2 = R_1/R_2",
  "verhalten": "La plus grande résistance reçoit la plus grande tension partielle. Si un composant tombe en panne (interruption), tout le circuit est sans courant.",
  "einsatz": "Résistance de préchauffage, diviseur de tension, guirlande lumineuse.",
  "fehler": "Les tensions partielles ne sont pas additionnées ou le courant dans chaque composant est recalculé, bien qu'il soit partout égal."
 },
 "f2.parallelschaltung": {
  "titel": "Montage en parallèle",
  "was": "Tous les composants sont connectés aux mêmes deux nœuds et donc à la même tension.",
  "formel": "1/R_{ges} = 1/R_1 + 1/R_2 + …; I = I_1 + I_2 + …; I_1/I_2 = R_2/R_1",
  "verhalten": "La résistance totale est plus petite que la plus petite résistance individuelle. Chaque branche supplémentaire augmente le courant total.",
  "einsatz": "Consommateurs sur le réseau domestique, résistance auxiliaire d'un ampèremètre.",
  "fehler": "Résistances simplement additionnées. Pour deux résistances, R_{ges} = R_1·R_2/(R_1 + R_2)."
 },
 "f2.gemischt": {
  "titel": "Circuit mixte",
  "was": "Combinaison de montages en série et en parallèle.",
  "formel": "Réduire progressivement : d'abord les groupes intérieurs (par exemple R_{23} = R_2·R_3/(R_2 + R_3)), puis les extérieurs.",
  "verhalten": "Les courants et les tensions résultent du courant total avec la loi d'Ohm et les lois de Kirchhoff.",
  "einsatz": "Presque tout circuit réel, par exemple un diviseur de tension chargé.",
  "fehler": "Groupes mal identifiés : en parallèle seulement ce qui est aux mêmes deux nœuds."
 },
 "f2.spannungsteiler": {
  "titel": "Diviseur de tension",
  "was": "Deux résistances en série (ou un potentiomètre) prélèvent une partie de la tension de la source.",
  "formel": "U_2 = U · R_2/(R_1 + R_2); belastet: U_2 = U · R_{2L}/(R_1 + R_{2L}) mit R_{2L} = R_2·R_L/(R_2 + R_L)",
  "verhalten": "Sans charge, la tension de sortie est fixée par le rapport des résistances. Une charge la réduit, d'autant plus que R_L est petit.",
  "einsatz": "Générateur de valeur de consigne, point de fonctionnement d'un transistor, adaptation de la plage de mesure.",
  "fehler": "Charge oubliée; le courant de dérivation doit être nettement supérieur au courant de charge."
 },
 "f2.bruecke": {
  "titel": "Montage en pont",
  "was": "Deux diviseurs de tension alimentés par la même source; la tension de pont est mesurée entre les deux points milieux.",
  "formel": "U_{Br} = φ_1 − φ_2; équilibré, si R_1/R_2 = R_3/R_4 (alors U_{Br} = 0 V)",
  "verhalten": "À l'équilibre, aucun courant ne traverse le pont. De petites variations d'une résistance génèrent une tension de pont mesurable.",
  "einsatz": "Pont de Wheatstone, jauges de contrainte, mesure de température avec PT100.",
  "fehler": "Rapports comparés en croix (R_1/R_4 au lieu de R_1/R_2)."
 },
 "f2.maschen": {
  "titel": "Réseau avec plusieurs sources",
  "was": "Réseau avec plusieurs mailles et sources qui ne peut pas être décomposé en série et en parallèle.",
  "formel": "Règle des nœuds: ΣI_{zu} = ΣI_{ab}; Règle des mailles: ΣU = 0 dans chaque maille",
  "verhalten": "Une source peut absorber de la puissance au lieu de la fournir si les autres sources la traversent à l'envers.",
  "einsatz": "Batterie avec chargeur et consommateur, fonctionnement en parallèle de sources.",
  "fehler": "Signes dans la règle des mailles: définir le sens de rotation et respecter les flèches de tension de + à − de manière cohérente."
 },
 "f2.innenwiderstand": {
  "titel": "Source réelle et adaptation de puissance",
  "was": "Une source de tension réelle est composée d'une source idéale U_0 et d'une résistance interne R_i en série.",
  "formel": "U_K = U_0 − I·R_i; I_K = U_0/R_i; P_{L,max} = U_0²/(4·R_i) pour R_L = R_i",
  "verhalten": "La tension aux bornes diminue linéairement avec l'augmentation du courant de charge. L'adaptation donne un rendement de 50 %.",
  "einsatz": "Batterie, bloc d'alimentation, antenne et amplificateur (adaptation).",
  "fehler": "Confusion entre la tension à vide et la tension aux bornes."
 },
 "f2.sterndreieck": {
  "titel": "Conversion étoile-triangle",
  "was": "Un triangle de trois résistances peut être remplacé par une étoile équivalente et inversement.",
  "formel": "R_A = R_{AB}·R_{CA}/(R_{AB} + R_{BC} + R_{CA}); résistances égales: R_Y = R_Δ/3",
  "verhalten": "Vus de l'extérieur, les deux réseaux se comportent de la même manière, tous les courants de borne et les tensions de borne coïncident.",
  "einsatz": "Calcul des ponts et des réseaux maillés, des récepteurs de courant triphasé.",
  "fehler": "Au numérateur, les deux résistances adjacentes au nœud ont été interverties ou divisées par R_Δ au lieu de 3."
 },
 "f2.wechselschaltung": {
  "titel": "Circuit va-et-vient",
  "was": "Deux interrupteurs va-et-vient, reliés par deux correspondants, commandent une lampe depuis deux endroits.",
  "formel": "Lampe allumée si les deux interrupteurs sont dans la même position (équivalence).",
  "verhalten": "Chaque action sur un interrupteur change l'état de la lampe.",
  "einsatz": "Couloir, escalier, chambre avec deux portes.",
  "fehler": "Conducteur de phase connecté aux correspondants au lieu du contact central."
 },
 "f2.messen": {
  "titel": "Mesure du courant, de la tension et de la puissance",
  "was": "Ammètre en série, voltmètre en parallèle; le wattmètre a les deux.",
  "formel": "P = U·I = I²·R = U²/R",
  "verhalten": "Un ammètre idéal a 0 Ω, un voltmètre idéal a une résistance infinie. Les appareils réels modifient légèrement le circuit.",
  "einsatz": "Recherche de pannes, protocole de test, détermination d'une résistance inconnue.",
  "fehler": "Ammètre en parallèle – c'est un court-circuit."
 },
 "f2.sicherung": {
  "titel": "Fusible",
  "was": "Appareil de protection qui interrompt le circuit en cas de surcharge ou de court-circuit.",
  "formel": "Déclenchement si I est nettement supérieur à I_n ; plus le surcourant est élevé, plus le déclenchement est rapide.",
  "verhalten": "En dessous du courant nominal, il conduit pratiquement sans perte. Après le déclenchement, l'élément doit être remplacé.",
  "einsatz": "Protection des lignes dans les distributions, protection des appareils dans l'alimentation.",
  "fehler": "Fusible avec un courant nominal trop élevé utilisé – alors il ne protège plus la ligne."
 },
 "f3.zeitkonstante": {
  "titel": "Constante de temps τ",
  "was": "Mesure de la rapidité d'un processus de charge ou de décharge d'un condensateur ou d'une bobine.",
  "formel": "Élément RC : τ = R·C; Élément RL : τ = L/R; après 1τ 63,2 %, après 5τ plus de 99 % de la valeur finale",
  "verhalten": "La tangente au début de la fonction exponentielle atteint la valeur finale après exactement une constante de temps. Un R double double τ dans le circuit RC, le divise dans le circuit RL.",
  "einsatz": "Éléments temporels, anti-rebond, retard à la mise sous tension, estimation des processus de compensation.",
  "fehler": "Dans le circuit RL, τ = L·R calculé au lieu de τ = L/R."
 },
 "f3.rcglied": {
  "titel": "Élément RC lors de la charge et de la décharge",
  "was": "Montage en série d'une résistance et d'un condensateur à une tension continue, qui est commutée ou inversée.",
  "formel": "Charge: u_C = U·(1 − e^{−t/τ}); i = (U/R)·e^{−t/τ}; Décharge: u_C = U_0·e^{−t/τ}",
  "verhalten": "La tension du condensateur change progressivement, le courant saute lors de la commutation. Lors de la décharge, le courant inverse sa direction.",
  "einsatz": "Relais temporisé, flash, filtrage, circuit de réinitialisation.",
  "fehler": "Valeur finale déjà supposée après 1τ; le processus n'est terminé qu'après environ 5τ."
 },
 "f3.rlglied": {
  "titel": "Circuit RL à l'enclenchement et au déclenchement",
  "was": "Montage en série d'une résistance et d'une bobine à une tension continue.",
  "formel": "Enclenchement: i = (U/R)·(1 − e^{−t/τ}); u_L = U·e^{−t/τ}; Déclenchement via R_F: τ = L/(R + R_F)",
  "verhalten": "Le courant de la bobine change progressivement, la tension de la bobine saute. Au déclenchement, la tension de la bobine s'inverse et peut devenir très élevée.",
  "einsatz": "Relais et contacteurs, électrovannes, enroulements de moteur, bobine d'allumage.",
  "fehler": "Charge inductive coupée sans diode de roue libre – la pointe de tension détruit l'interrupteur ou le transistor."
 },
 "f3.schwingkreis": {
  "titel": "Circuit oscillant en série (commutation)",
  "was": "Montage en série de R, L et C; après un saut, l'énergie oscille entre la bobine et le condensateur.",
  "formel": "ω_0 = 1/√(L·C); δ = R/(2·L); ω_d = √(ω_0² − δ²); cas limite apériodique R = 2·√(L/C)",
  "verhalten": "Pour une petite R, la tension dépasse la valeur finale et décroît avec e^{−δ·t}. À partir du cas limite, il n'y a plus de dépassement.",
  "einsatz": "Circuit oscillant dans les émetteurs et les filtres, surtensions lors de la commutation de câbles et de condensateurs.",
  "fehler": "Dépassement oublié et composants conçus uniquement pour la tension finale."
 },
 "f4.wirkwiderstand": {
  "titel": "Résistance ohmique en tension alternative",
  "was": "Résistance ohmique dans un circuit de courant alternatif.",
  "formel": "I = U/R; φ = 0°; P = U·I = I²·R",
  "verhalten": "Courant et tension sont en phase, la résistance est indépendante de la fréquence. La puissance instantanée oscille entre 0 et 2·P.",
  "einsatz": "Chauffage, lampe à incandescence, résistance de charge.",
  "fehler": "Calcul effectué avec les valeurs de crête au lieu des valeurs efficaces."
 },
 "f4.blindwiderstand": {
  "titel": "Impédances réactives X_L et X_C",
  "was": "Bobine et condensateur opposent une impédance réactive dépendante de la fréquence au courant alternatif.",
  "formel": "X_L = 2·π·f·L; X_C = 1/(2·π·f·C); Q = U·I = I²·X",
  "verhalten": "X_L augmente avec la fréquence, X_C diminue. Pour L, φ = +90°, pour C, φ = −90°.",
  "einsatz": "Bobines de choc, filtres, condensateurs de compensation.",
  "fehler": "Puissance réactive considérée comme une perte; elle oscille seulement entre la source et le composant."
 },
 "f4.rlglied": {
  "titel": "RL-Reihenschaltung",
  "was": "Résistance et bobine en série sur tension alternative.",
  "formel": "Z = √(R² + X_L²); U = √(U_R² + U_L²); tan φ = X_L/R",
  "verhalten": "La tension précède le courant de 0° < φ < 90°. Le courant diminue avec la fréquence croissante.",
  "einsatz": "Circuit équivalent de moteur, bobine avec résistance de fil, passe-bas.",
  "fehler": "Tensions partielles additionnées algébriquement au lieu géométriquement."
 },
 "f4.rcglied": {
  "titel": "Montage en série RC",
  "was": "Résistance et condensateur en série sur tension alternative.",
  "formel": "Z = √(R² + X_C²); U = √(U_R² + U_C²); tan φ = −X_C/R",
  "verhalten": "Le courant précède la tension (φ négatif). Avec une fréquence croissante, le courant augmente.",
  "einsatz": "Filtre passe-haut et passe-bas, déphaseur, alimentation à condensateur.",
  "fehler": "Signe de φ inversé; capacitif signifie φ < 0."
 },
 "f4.rlcreihe": {
  "titel": "Montage en série RLC",
  "was": "R, L et C en série; les tensions réactives de L et C sont en opposition de phase.",
  "formel": "Z = √(R² + (X_L − X_C)²); tan φ = (X_L − X_C)/R",
  "verhalten": "Si X_L domine, le montage se comporte de manière inductive, sinon de manière capacitive. U_L et U_C peuvent être supérieures à U.",
  "einsatz": "Circuits oscillants, filtres, circuit accordé.",
  "fehler": "X_L et X_C additionnés au lieu d'être soustraits."
 },
 "f4.parallel": {
  "titel": "Montage en parallèle dans un circuit en courant alternatif",
  "was": "R, L et C sont soumis à la même tension, les courants de branche sont additionnés géométriquement.",
  "formel": "I = √(I_R² + (I_L − I_C)²); I_R = U/R; I_L = U/X_L; I_C = U/X_C; tan φ = (I_L − I_C)/I_R",
  "verhalten": "Les courants réactifs de L et C se compensent partiellement. Le courant total peut être inférieur à un courant de branche.",
  "einsatz": "Appareils connectés au réseau, compensation, circuit bouchon.",
  "fehler": "Les résistances sont additionnées comme dans un circuit en courant continu, en oubliant la phase."
 },
 "f4.gemischt": {
  "titel": "Circuit mixte à courant alternatif",
  "was": "Combinaison de montages en série et en parallèle de R, L et C.",
  "formel": "Partie parallèle à combiner par les conductances (B = 1/X_L − 1/X_C), puis avec la partie série Z = √(R² + X²)",
  "verhalten": "Selon la fréquence, une partie L∥C agit de manière inductive ou capacitive. Les tensions partielles et les courants de branche peuvent être plus grands que les valeurs totales.",
  "einsatz": "Filtres, schémas équivalents de lignes et de machines.",
  "fehler": "Partie série et parallèle combinées dans le mauvais ordre."
 },
 "f4.realespule": {
  "titel": "Bobine réelle",
  "was": "Bobine avec résistance de bobinage R et inductance L, en série dans le schéma équivalent.",
  "formel": "Z = √(R² + X_L²); tan φ = X_L/R; P = I²·R; Q = I²·X_L",
  "verhalten": "L'angle de phase est compris entre 0° et 90°. R et L ne sont pas mesurables séparément à l'intérieur.",
  "einsatz": "Bobine de choc, bobine de contacteur, enroulement de transformateur.",
  "fehler": "Bobine considérée comme idéale et la puissance active oubliée."
 },
 "f4.resonanz": {
  "titel": "Résonance série",
  "was": "État d'un montage en série RLC où X_L et X_C s'annulent.",
  "formel": "f_0 = 1/(2·π·√(L·C)); Z = R; X_0 = √(L/C); Güte Q = X_0/R",
  "verhalten": "Le courant est maximal et en phase avec la tension. U_L et U_C sont Q fois plus grandes que U.",
  "einsatz": "Circuit d'accord dans la radio, circuit bouchon, installations de test.",
  "fehler": "Sursaut de tension aux bornes de L et C sous-estimé."
 },
 "f4.kompensation": {
  "titel": "Compensation de la puissance réactive",
  "was": "Un condensateur en parallèle avec le récepteur inductif fournit sa puissance réactive sur place.",
  "formel": "Q_C = P·(tan φ_1 − tan φ_2); C = Q_C/(U²·2·π·f)",
  "verhalten": "Le courant du réseau et la puissance apparente diminuent. La puissance active reste constante. Le récepteur fonctionne de manière inchangée.",
  "einsatz": "Moteurs, lampes fluorescentes, installations de compensation dans les entreprises.",
  "fehler": "Condensateur en série ou surcompensation (cos φ capacitif)."
 },
 "f4.leistung": {
  "titel": "Puissance dans un circuit en courant alternatif",
  "was": "Puissance active P, puissance réactive Q et puissance apparente S forment le triangle de puissance.",
  "formel": "S = U·I; P = U·I·cos φ; Q = U·I·sin φ; S = √(P² + Q²)",
  "verhalten": "Seule P est convertie en chaleur ou en travail. S détermine la charge des lignes et des transformateurs.",
  "einsatz": "Conception des lignes, facture d'électricité, plaque signalétique des moteurs.",
  "fehler": "S et P confondus : Le produit de l'affichage de la tension et du courant est la puissance apparente."
 },
 "f5.quelle": {
  "titel": "Source de courant triphasé",
  "was": "Trois tensions sinusoïdales de même amplitude, décalées de 120° entre elles, avec un conducteur neutre commun N.",
  "formel": "U_1N = 230 V∠0°, U_2N = 230 V∠−120°, U_3N = 230 V∠120°; U_12 = √3 · U_1N = 400 V",
  "verhalten": "Entre deux conducteurs de phase se trouve la tension composée. Entre conducteur de phase et N se trouve la tension simple.",
  "einsatz": "Réseau basse tension 230/400 V, 50 Hz, alimentation de moteurs et de gros consommateurs.",
  "fehler": "Confondre tension composée et tension simple. Le facteur entre les deux est √3, pas 2."
 },
 "f5.stern": {
  "titel": "Charge symétrique en étoile",
  "was": "Trois branches identiques (R, R-L ou R-C) sont connectées à une extrémité au point étoile.",
  "formel": "U_Str = U_L/√3, I_L = I_Str, P = 3 · U_Str · I_Str · cos φ",
  "verhalten": "Avec une charge symétrique, le courant dans le conducteur neutre est nul.",
  "einsatz": "Chauffages, moteurs en couplage étoile, charges pour 230 V par branche.",
  "fehler": "Avec R-C, choisir un condensateur trop petit, de sorte que le courant devienne presque uniquement capacitif."
 },
 "f5.dreieck": {
  "titel": "Charge symétrique en triangle",
  "was": "Trois branches identiques sont chacune entre deux conducteurs de phase; il n'y a pas de point étoile et pas de N.",
  "formel": "U_Str = U_L, I_L = √3 · I_Str, P = 3 · U_L · I_Str · cos φ",
  "verhalten": "Avec les mêmes branches, le couplage triangle absorbe trois fois la puissance du couplage étoile.",
  "einsatz": "Moteurs et chauffages dont les branches sont dimensionnées pour 400 V.",
  "fehler": "Brancher une charge de 230 V en triangle: elle reçoit √3 fois sa tension."
 },
 "f5.motor": {
  "titel": "Moteur à courant triphasé (charge de remplacement)",
  "was": "Moteur asynchrone au point de dimensionnement, simulé par R et L par phase.",
  "formel": "I_n = P_n/(η · √3 · U_n · cos φ), Z_Str = U_n · √3/I_n, R = Z · cos φ, X_L = Z · sin φ",
  "verhalten": "En couplage étoile, le moteur dimensionné pour le couplage triangle absorbe un tiers du courant et de la puissance.",
  "einsatz": "Calcul avec le courant, la puissance et la commutation étoile-triangle ; le comportement de démarrage ne simule pas la charge de remplacement.",
  "fehler": "P_n est la puissance mécanique délivrée ; la puissance absorbée est P_n/η."
 },
 "f5.schalter3": {
  "titel": "Interrupteur triphasé",
  "was": "Trois contacts, mécaniquement couplés, commutent L1, L2 et L3 simultanément.",
  "formel": "fermé: R ≈ 0; ouvert: I = 0 dans les trois conducteurs",
  "verhalten": "Un clic ouvre ou ferme les trois chemins de courant ensemble.",
  "einsatz": "Interrupteur principal, interrupteur moteur, séparation du réseau des consommateurs de courant triphasé.",
  "fehler": "Commutateur d'un seul conducteur: Le moteur continue alors à fonctionner en monophasé ou bourdonne."
 },
 "f5.sternschaltung": {
  "titel": "Couplage étoile",
  "was": "Les enroulements sont connectés entre chaque conducteur de phase et le point neutre commun.",
  "formel": "U_L = √3 · U_Str, I_L = I_Str",
  "verhalten": "Avec N, les tensions simples restent à 230 V même en cas de charge inégale.",
  "einsatz": "Réseaux avec conducteur neutre, charges avec enroulements de 230 V, démarrage de gros moteurs.",
  "fehler": "Calculer U_Str = U_L · √3 au lieu de U_L/√3."
 },
 "f5.dreieckschaltung": {
  "titel": "Couplage triangle",
  "was": "Les branches sont situées entre deux conducteurs de phase et forment un triangle.",
  "formel": "U_Str = U_L, I_L = √3 · I_Str (uniquement symétrique)",
  "verhalten": "Un courant de conducteur de phase est la différence de phaseurs de deux courants de branche, par exemple I_1 = I_12 − I_31.",
  "einsatz": "Moteurs en fonctionnement, grandes chauffages, charges sans conducteur neutre.",
  "fehler": "Avec une charge asymétrique, calculer avec √3 au lieu des phaseurs."
 },
 "f5.neutralleiter": {
  "titel": "Conducteur neutre N",
  "was": "Conducteur de retour du point étoile de la charge au point étoile de la source.",
  "formel": "I_N = I_1 + I_2 + I_3 (somme vectorielle)",
  "verhalten": "Avec une charge symétrique, I_N = 0 ; avec une charge dissymétrique, N maintient les tensions simples.",
  "einsatz": "Installation domestique avec des récepteurs monophasés sur différents conducteurs de phase.",
  "fehler": "Sans N, le point étoile se déplace, les phases faiblement chargées subissent des surtensions."
 },
 "f5.leiterbruch": {
  "titel": "Rupture de conducteur",
  "was": "Un conducteur de phase est interrompu, par exemple par un fusible déclenché.",
  "formel": "Stern ohne N, Bruch L1: I = U_23/(2 · Z); Dreieck, Bruch L1: P = P_normal/2",
  "verhalten": "Avec N, les autres phases continuent normalement; sans N, deux phases sont en série à la tension composée.",
  "einsatz": "Recherche de pannes, justification de la protection contre la perte de phase pour les moteurs.",
  "fehler": "Supposer que sans N, les autres phases reçoivent encore 230 V."
 },
 "f6.trafo": {
  "titel": "Transformateur idéal",
  "was": "Deux enroulements sur un noyau de fer sans perte; tensions proportionnelles au nombre de spires, courants inversement proportionnels.",
  "formel": "ü = N1/N2 = U_1/U_2 = I_2/I_1; S_1 = S_2",
  "verhalten": "Côté primaire et secondaire sont séparés galvaniquement; la puissance est transmise uniquement par le champ magnétique.",
  "einsatz": "Modèle de base pour les calculs avec ü, alimentations, adaptation, séparation.",
  "fehler": "Rapport de transformation inversé: Pour une transformation abaisseuse, ü > 1 et I_2 > I_1."
 },
 "f6.trafoReal": {
  "titel": "Transformateur réel (schéma équivalent)",
  "was": "Transducteur idéal avec résistances de bobinage R1, R2, inductances de fuite Lσ1, Lσ2 et branche transversale composée de L_h et R_Fe.",
  "formel": "R2′ = ü² · R2, X2′ = ü² · X2, P_Fe ≈ U_1²/R_Fe, P_Cu = I_1² · R1 + I_2² · R2",
  "verhalten": "Sous charge, la tension U_2 diminue à cause des éléments en série; en marche à vide, seul le petit courant de magnétisation circule.",
  "einsatz": "Chute de tension, rendement, essai à vide et essai en court-circuit.",
  "fehler": "Ne pas convertir les grandeurs secondaires en ü² vers le côté primaire avant de les additionner."
 },
 "f6.uebersetzung": {
  "titel": "Rapport de transformation",
  "was": "Rapport des nombres de spires; il détermine la transformation de tension, de courant et de résistance.",
  "formel": "ü = N1/N2 = U_1/U_2 = I_2/I_1; R′ = ü² · R",
  "verhalten": "Une charge R agit sur le côté primaire comme ü² · R; ainsi, on adapte les haut-parleurs aux amplificateurs.",
  "einsatz": "Transformateur de réseau, transformateur de sonnette, adaptateur de transformation, transformateur de mesure.",
  "fehler": "Transformer les résistances avec ü au lieu de ü²."
 },
 "f6.leerlauf": {
  "titel": "Essai à vide",
  "was": "Tension nominale primaire, secondaire ouvert; mesurées sont I_0, P_0 et U_20.",
  "formel": "P_0 ≈ P_Fe = U_1²/R_Fe; ü ≈ U_1/U_20; I_0 = √(I_Fe² + I_µ²)",
  "verhalten": "Le courant à vide représente seulement quelques pourcents du courant nominal et est fortement en avance sur la tension.",
  "einsatz": "Détermination des pertes fer et du rapport de transformation.",
  "fehler": "Prendre en compte les pertes cuivre à vide – elles sont négligeables pour I_0."
 },
 "f6.kurzschluss": {
  "titel": "Essai de court-circuit",
  "was": "Secondaire en court-circuit, tension primaire réduite jusqu'à ce que le courant nominal circule.",
  "formel": "u_k = U_k/U_1n · 100 %; P_k ≈ P_Cu = I_1n² · (R1 + R2′); Z_k = U_k/I_1n",
  "verhalten": "En raison de la faible tension, la perte fer est négligeable. Seules les pertes cuivre sont mesurées.",
  "einsatz": "Détermination de u_k, des pertes cuivre et du courant de court-circuit I_k = I_n · 100 %/u_k.",
  "fehler": "Commencer l'essai avec la tension complète : le courant de court-circuit détruit l'enroulement."
 },
 "f7.diode": {
  "titel": "Diode",
  "was": "Composant semi-conducteur qui ne laisse passer le courant que de l'anode vers la cathode.",
  "formel": "Conduction: U_F ≈ 0,7 V (Silizium); I = (U − U_F) / R_V",
  "verhalten": "À partir de la tension de seuil U_F, elle conduit. En sens inverse, aucun courant ne circule.",
  "einsatz": "Redresseur, protection contre l'inversion de polarité, diode de roue libre sur bobines.",
  "fehler": "Sans résistance de série, le courant augmente sans limite et la diode grille. Respecter l'anneau de cathode (barre) lors du montage."
 },
 "f7.zdiode": {
  "titel": "Diode Zener",
  "was": "Diode qui conduit de manière ciblée en inverse à partir de la tension Zener U_Z.",
  "formel": "R_V = (U − U_Z) / (I_Z + I_L); P_Z = U_Z · I_Z",
  "verhalten": "En inverse, la tension reste presque constante à U_Z. En direct, elle se comporte comme une diode normale.",
  "einsatz": "Stabilisation de tension, tension de référence, protection contre les surtensions.",
  "fehler": "Sans résistance série, elle est détruite. Si le courant de charge dépasse le courant à travers R_V, la tension s'effondre."
 },
 "f7.led": {
  "titel": "Diode électroluminescente (LED)",
  "was": "Diode qui émet de la lumière en conduction; la luminosité augmente avec le courant.",
  "formel": "R_V = (U − U_F) / I_F; typisch I_F = 20 mA, U_F je nach Farbe 1,8 V … 3,2 V",
  "verhalten": "En dessous de U_F, elle reste éteinte, au-dessus, le courant augmente fortement.",
  "einsatz": "Affichages, éclairage, optocoupleurs.",
  "fehler": "Jamais connecter directement à une source de tension, toujours avec une résistance de série. La tension inverse est faible (environ 5 V)."
 },
 "f7.schottky": {
  "titel": "Diode Schottky",
  "was": "Diode avec jonction métal-semiconducteur, faible tension de seuil et commutation très rapide.",
  "formel": "U_F ≈ 0,3 V",
  "verhalten": "Elle conduit dès environ 0,3 V et bloque sans retard.",
  "einsatz": "Alimentations à découpage, convertisseurs abaisseurs, protection contre l'inversion de polarité avec peu de pertes.",
  "fehler": "Tension inverse admissible plus faible et courant inverse plus élevé que les diodes au silicium."
 },
 "f7.einweg": {
  "titel": "Redressement monophasé (M1)",
  "was": "Une diode ne laisse passer que les demi-ondes positives de la tension alternative.",
  "formel": "U_d = 0,45 · U (idéal, charge ohmsque); Û = √2 · U",
  "verhalten": "La charge reçoit un courant continu pulsé avec une coupure à chaque demi-onde négative.",
  "einsatz": "Petits blocs d'alimentation, chargeurs, circuits de mesure simples.",
  "fehler": "Forte ondulation à la fréquence du réseau. Le transformateur est soumis à un courant continu."
 },
 "f7.mittelpunkt": {
  "titel": "Redressement à point milieu (M2)",
  "was": "Deux diodes sur un transformateur à prise centrale utilisent les deux demi-ondes.",
  "formel": "U_d = 0,9 · U (U = tension d'une moitié d'enroulement)",
  "verhalten": "Une des deux diodes conduit alternativement; la charge voit une double fréquence réseau.",
  "einsatz": "Alimentations avec transformateur à prise centrale, petites tensions avec une seule diode dans le circuit de courant.",
  "fehler": "Chaque diode doit bloquer la double tension de crête. Le transformateur a besoin de deux moitiés d'enroulement."
 },
 "f7.bruecke": {
  "titel": "Redressement en pont (B2)",
  "was": "Quatre diodes en pont redressent les deux demi-ondes sans prise centrale.",
  "formel": "U_d = 0,9 · U (idéal); avec diodes: Û_d = √2 · U − 2 · U_F",
  "verhalten": "Toujours deux diodes en série conduisent; la tension de sortie pulsate avec le double de la fréquence du réseau.",
  "einsatz": "Redresseur standard dans les blocs d'alimentation et les chargeurs.",
  "fehler": "Deux tensions de seuil sont perdues. Ne pas inverser les bornes plus et moins."
 },
 "f7.b6": {
  "titel": "Redressement triphasé en pont (B6)",
  "was": "Six diodes redressent les trois tensions de phase.",
  "formel": "U_d = 1,35 · U_L (idéal)",
  "verhalten": "La diode la plus haute et la plus basse en tension conduit toujours. La tension pulsate avec six fois la fréquence du réseau.",
  "einsatz": "Entraînements, variateurs de fréquence, grandes alimentations en courant continu.",
  "fehler": "Si un conducteur de phase tombe en panne, U_d diminue et l'ondulation augmente fortement."
 },
 "f7.glaettung": {
  "titel": "Filtrage",
  "was": "Un condensateur en parallèle avec la charge se charge à la valeur de crête et comble les intervalles.",
  "formel": "ΔU ≈ I / (2 · f · C) pour B2; ΔU ≈ I / (f · C) pour M1",
  "verhalten": "La tension est proche de la valeur de crête, le condensateur n'est rechargé que brièvement avec de fortes pointes de courant.",
  "einsatz": "Chaque alimentation derrière le redresseur.",
  "fehler": "Un condensateur électrolytique monté à l'envers peut éclater. Une capacité trop petite laisse une grande tension résiduelle."
 },
 "f7.npn": {
  "titel": "Transistor NPN",
  "was": "Bipolartransistor: un petit courant de base commande un grand courant de collecteur.",
  "formel": "I_C = B · I_B; U_BE ≈ 0,7 V; I_E = I_C + I_B",
  "verhalten": "Sous U_BE, il est bloqué. En zone active, I_C est proportionnel à I_B. En saturation, U_CE ≈ 0,2 V.",
  "einsatz": "Interrupteur pour relais et lampes. Amplificateur.",
  "fehler": "Base sans résistance connectée à une tension provoque un surcourant. Charge inductive sans diode de roue libre l'endommage à l'arrêt."
 },
 "f7.pnp": {
  "titel": "Transistor PNP",
  "was": "Transistor bipolaire à polarité inversée: il conduit lorsque la base est plus négative que l'émetteur.",
  "formel": "I_C = B · I_B; U_EB ≈ 0,7 V",
  "verhalten": "Les courants et tensions sont inversés par rapport au NPN; l'émetteur est généralement au pôle positif.",
  "einsatz": "Interrupteur sur la face positive (High-Side), étages push-pull.",
  "fehler": "L'émetteur et le collecteur sont souvent intervertis. Pour bloquer, la base doit être au potentiel de l'émetteur."
 },
 "f7.nmos": {
  "titel": "MOSFET N-Kanal",
  "was": "Transistor à effet de champ, commuté presque sans puissance via la tension Gate-Source.",
  "formel": "ein: U_GS > U_th; U_DS = I_D · R_DSon; P = I_D² · R_DSon",
  "verhalten": "Au-dessus de la tension de seuil, le trajet Drain-Source conduit comme une petite résistance. En dessous, il bloque.",
  "einsatz": "Commutateur côté moins (Low-Side), modulation de largeur d'impulsion, alimentations à découpage.",
  "fehler": "Gate ouvert commute aléatoirement. Utiliser une résistance de Pull-down. Choisir le type de niveau logique pour 3,3 V ou 5 V de commande."
 },
 "f7.pmos": {
  "titel": "MOSFET P-Kanal",
  "was": "Transistor à effet de champ qui conduit lorsque la grille est plus négative que la source.",
  "formel": "ein: U_SG > U_th",
  "verhalten": "Source au pôle positif; grille à la masse allume, grille au plus éteint.",
  "einsatz": "Interrupteur côté positif (High-Side), protection contre l'inversion de polarité.",
  "fehler": "Résistance R_DSon plus élevée qu'un type N-Kanal de même taille. Respecter la tension de grille admissible (généralement ±20 V)."
 },
 "f7.igbt": {
  "titel": "IGBT",
  "was": "Transistor bipolaire à grille isolée: aussi facile à commander qu'un MOSFET, aussi robuste qu'un transistor bipolaire.",
  "formel": "allumage: U_GE > U_th; U_CE ≈ U_CEsat (1 … 2 V)",
  "verhalten": "Avec U_GE ≈ 15 V, il conduit avec une tension de passage fixe, avec 0 V, il bloque.",
  "einsatz": "Variateurs de fréquence, voitures électriques, fours à induction, grandes puissances.",
  "fehler": "Pas de conduction inverse: avec une charge inductive, il a besoin d'une diode de roue libre. Ne jamais laisser la grille ouverte."
 },
 "f7.thyristor": {
  "titel": "Thyristor",
  "was": "Diode commandable qui s'allume via une impulsion de grille et conduit ensuite par elle-même.",
  "formel": "U_d = 0,225 · U · (1 + cos α) (Unidirectionnel, charge ohmique)",
  "verhalten": "Après l'amorçage, il reste conducteur jusqu'à ce que le courant tombe en dessous du courant de maintien I_H.",
  "einsatz": "Coupure de phase (dimmer, commande de moteur), redresseurs commandés, protection contre les surtensions.",
  "fehler": "En courant continu, il ne peut pas être éteint via la grille. L'amorçage sans tension d'anode reste sans effet."
 },
 "f7.opv": {
  "titel": "Amplificateur opérationnel",
  "was": "Amplificateur différentiel avec un gain très élevé, fonctionnant presque exclusivement avec une contre-réaction externe.",
  "formel": "U_a = V_0 · (U_+ − U_−), limité à ±U_B",
  "verhalten": "Avec contre-réaction, il régule U_+ = U_− (court-circuit virtuel). Sans contre-réaction, il sature.",
  "einsatz": "Amplificateur, comparateur, convertisseur d'impédance, filtre, régulateur.",
  "fehler": "Tension de sortie supérieure à U_B impossible. Inversion des entrées positive et négative entraîne une rétroaction positive au lieu d'une amplification."
 },
 "f7.zuendgeraet": {
  "titel": "Générateur d'impulsion d'allumage",
  "was": "Fournit une impulsion de tension à chaque période du réseau à l'angle d'allumage réglé α.",
  "formel": "t_Zünd = α / (360° · f)",
  "verhalten": "L'impulsion commence à l'angle α après le passage par zéro et dure la largeur réglée.",
  "einsatz": "Commande des thyristors lors de la coupure de phase.",
  "fehler": "L'impulsion doit être entre la grille et la cathode. Si α est dans l'alternance négative, rien ne s'allume."
 },
 "f7.transistorschalter": {
  "titel": "Transistor comme interrupteur",
  "was": "Le transistor est utilisé soit complètement bloqué, soit complètement saturé.",
  "formel": "I_B = Ü · I_C / B (Ü = 2 … 5); R_B = (U_St − U_BE) / I_B",
  "verhalten": "Bloqué, aucun courant ne circule. Saturé, seule U_CEsat apparaît aux bornes du transistor. La puissance dissipée reste faible dans les deux cas.",
  "einsatz": "Commuter des lampes, relais, LEDs et moteurs à partir de sorties logiques.",
  "fehler": "Un courant de base trop faible le maintient en zone active : il chauffe. Sans diode de roue libre avec des bobines, une surtension apparaît."
 },
 "f7.freilauf": {
  "titel": "Diode de roue libre",
  "was": "Diode antiparallèle à une bobine, qui maintient le courant de la bobine lors de la coupure.",
  "formel": "U_Schalter,max = U + U_F; τ = L / R",
  "verhalten": "Lors de la coupure, le courant continue de circuler à travers la diode et diminue lentement, au lieu de générer une pointe de tension élevée.",
  "einsatz": "Relais, contacteurs, électrovannes, moteurs avec transistors et MOSFETs.",
  "fehler": "Si elle est montée à l'envers, elle court-circuite l'alimentation. Le relais retombe un peu plus lentement avec la diode de roue libre."
 },
 "f7.pwm": {
  "titel": "Pulsweitenmodulation (PWM)",
  "was": "Un interrupteur est rapidement activé et désactivé; le rapport cyclique détermine la valeur moyenne.",
  "formel": "U_m = D · U avec D = t_ein / T",
  "verhalten": "Une charge inertielle (bobine, moteur, lampe) suit seulement la valeur moyenne; les pertes dans l'interrupteur restent faibles.",
  "einsatz": "Variateur de vitesse, variateur de lumière, alimentations à découpage, convertisseur abaisseur.",
  "fehler": "Avec une charge inductive sans diode de roue libre, des pics de tension apparaissent. Une fréquence trop basse fait varier fortement le courant."
 },
 "f7.opv_grund": {
  "titel": "Circuit de base de l'amplificateur opérationnel",
  "was": "Avec deux résistances, l'amplificateur opérationnel devient un amplificateur inverseur ou non inverseur, sans contre-réaction un comparateur.",
  "formel": "inverseur: V = −R_2 / R_1; non inverseur: V = 1 + R_2 / R_1; suiveur: V = 1",
  "verhalten": "L'amplification dépend uniquement des résistances. Le comparateur commute entre +U_B et −U_B.",
  "einsatz": "Amplificateur de mesure, adaptation de niveau, convertisseur d'impédance, commutateur à seuil.",
  "fehler": "La rétroaction sur l'entrée positive transforme l'amplificateur en un interrupteur à bascule. U_a ne peut pas dépasser ±U_B."
 },
 "f8.Netz": {
  "titel": "Réseau triphasé 3/N/PE ~ 400/230 V",
  "was": "Alimentation avec trois conducteurs de phase L1, L2, L3, conducteur neutre N et conducteur de protection PE.",
  "formel": "U_{LL} = √3 · U_{LN} = √3 · 230 V ≈ 400 V; séquence de phase L1 → L2 → L3 décalée de 120°.",
  "verhalten": "Les trois tensions simples sont de même amplitude et décalées de 120°; leur ordre détermine le sens de rotation d'un moteur.",
  "einsatz": "Alimente le circuit de puissance; le circuit de commande est souvent alimenté par L1–N via un fusible dédié.",
  "fehler": "L'échange de deux conducteurs de phase inverse le sens de rotation; PE ne doit jamais être utilisé comme conducteur de fonctionnement."
 },
 "f8.Schuetzspule": {
  "titel": "Bobine de contacteur (Q)",
  "was": "Actionnement d'un contacteur de puissance. À l'excitation, il commute tous les contacts de même nom.",
  "formel": "I = U_n / R_s; Anzug ab etwa 0,75 · U_n, Abfall unter etwa 0,4 · U_n.",
  "verhalten": "Sous tension, l'induit attire après quelques millisecondes : les contacts à fermeture se ferment, les contacts à ouverture s'ouvrent.",
  "einsatz": "Commutation de moteurs et d'autres charges importantes à partir d'un petit circuit de commande.",
  "fehler": "Une tension de bobine incorrecte (par exemple, une bobine de 24 V sur 230 V) détruit la bobine. Les bobines AC et DC ne sont pas interchangeables."
 },
 "f8.Relaisspule": {
  "titel": "Contacteur auxiliaire / Bobine de relais (K)",
  "was": "Entraînement d'un contacteur auxiliaire ou d'un relais avec contacts auxiliaires pour le circuit de commande.",
  "formel": "I = U_n / R_s",
  "verhalten": "Se comporte comme une bobine de contacteur, mais commute seulement de petits courants.",
  "einsatz": "Combinaisons, multiplication de contacts, séparation des tensions de commande.",
  "fehler": "Ne pas utiliser les contacts auxiliaires dans le circuit de puissance ; respecter la capacité de contact."
 },
 "f8.ZeitAn": {
  "titel": "Relais à enclenchement retardé",
  "was": "Relais dont les contacts commutent seulement après un temps réglable T après la mise sous tension.",
  "formel": "t_{schalt} = t_{ein} + T",
  "verhalten": "Lors de l'excitation, le temps s'écoule ; lors de la coupure, les contacts se relâchent immédiatement.",
  "einsatz": "Commutation étoile-triangle, mise sous tension retardée, générateur de clignotement.",
  "fehler": "Si la bobine est coupée avant l'expiration de T, le temps redémarre à zéro lors de la prochaine mise sous tension."
 },
 "f8.ZeitAb": {
  "titel": "Relais à temporisation de chute",
  "was": "Relais qui attire immédiatement et ne chute qu'après un temps T après la désexcitation.",
  "formel": "t_{aus} = t_{Abschalten} + T",
  "verhalten": "Lors de l'excitation, les contacts commutent immédiatement; après la désexcitation, ils restent encore T temps commutés.",
  "einsatz": "Post-fonctionnement de ventilateurs, éclairage d'escalier, post-fonctionnement de pompes.",
  "fehler": "Une nouvelle excitation pendant le temps de post-fonctionnement redémarre le temps après la prochaine désexcitation."
 },
 "f8.Stromstoss": {
  "titel": "Télérupteur",
  "was": "Appareil de commutation qui change d'état à chaque impulsion de tension sur la bobine et y reste.",
  "formel": "Zustand_neu = NICHT Zustand_alt (bei jedem Impuls)",
  "verhalten": "Une brève impulsion allume, la suivante éteint; entre-temps, la bobine n'a pas besoin de courant.",
  "einsatz": "Commande d'éclairage depuis plusieurs endroits avec des boutons-poussoirs en parallèle.",
  "fehler": "Une pression prolongée sur un bouton-poussoir ne provoque qu'un changement; les bobines ne sont souvent pas conçues pour un courant continu."
 },
 "f8.Schliesser": {
  "titel": "Contact à fermeture (NO)",
  "was": "Contact qui est ouvert au repos et se ferme lors de l'actionnement de l'actionneur associé (bornes 3-4, 13-14).",
  "formel": "zu = Antrieb angezogen",
  "verhalten": "Suivi de l'actionneur de même nom.",
  "einsatz": "Auto-maintien, voyants, circuits de commande.",
  "fehler": "Un nom incorrect associe le contact à l'actionneur incorrect."
 },
 "f8.Oeffner": {
  "titel": "Contact à ouverture (NF)",
  "was": "Contact qui est fermé au repos et s'ouvre lors de l'actionnement de l'actionneur associé (bornes 1-2, 21-22).",
  "formel": "zu = NICHT Antrieb angezogen",
  "verhalten": "Suivi de l'actionneur de même nom, mais inversé.",
  "einsatz": "Verrouillage, fonction d'arrêt, coupure de défaut.",
  "fehler": "Confusion entre contact à ouverture et contact à fermeture : le verrouillage agit de manière inverse."
 },
 "f8.Wechsler": {
  "titel": "Inverseur",
  "was": "Contact avec conduite commune, qui commute entre le côté ouverture et le côté fermeture (bornes 11-12-14).",
  "formel": "Repos: 11-12 fermé; excité: 11-14 fermé",
  "verhalten": "Il y a toujours exactement un côté fermé.",
  "einsatz": "Commutation entre deux signaux, par exemple Prêt et Marche.",
  "fehler": "Lors de la commutation, les deux côtés sont brièvement ouverts."
 },
 "f8.KontaktZ": {
  "titel": "Contact à temporisation",
  "was": "Contact d'un relais temporisé ; le « parachute » dans le symbole indique la direction de la temporisation.",
  "formel": "Instant de commutation après le temps T du relais temporisé associé",
  "verhalten": "Commute comme un contact normal, mais seulement après l'écoulement du temps du relais temporisé.",
  "einsatz": "Commutation étoile-triangle, clignotement, éclairage escalier.",
  "fehler": "Le symbole seul ne temporise rien : le temps provient du relais temporisé de même nom."
 },
 "f8.Hauptkontakt": {
  "titel": "Contacteurs principaux tripolaires",
  "was": "Les trois contacts de puissance d'un contacteur (1-2, 3-4, 5-6) dans le circuit de puissance.",
  "formel": "Lorsqu'un contacteur est fermé : le courant moteur I circule à travers les trois pôles.",
  "verhalten": "Fermer les trois conducteurs de phase simultanément lorsque la bobine est excitée.",
  "einsatz": "Mise en marche et arrêt des moteurs à courant triphasé.",
  "fehler": "Les contacts auxiliaires ne doivent pas conduire le courant moteur."
 },
 "f8.Taster": {
  "titel": "Bouton-poussoir (contact à fermeture / contact à ouverture)",
  "was": "Contact actionné à la main qui ne commute que pendant l'appui.",
  "formel": "–",
  "verhalten": "Le relâchement ramène le contact en position de repos.",
  "einsatz": "Bouton-poussoir de mise en marche (contact à fermeture) et d'arrêt (contact à ouverture) pour l'auto-maintien.",
  "fehler": "Un bouton-poussoir d'arrêt câblé en contact à fermeture ne coupe jamais."
 }
};
