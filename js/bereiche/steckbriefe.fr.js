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
  "formel": "T = 1/f; rapport cyclique g = t_{on}/T; valeur moyenne en MLI U_m = g·Û",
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
  "formel": "U_2 = U · R_2/(R_1 + R_2); en charge : U_2 = U · R_{2L}/(R_1 + R_{2L}) avec R_{2L} = R_2·R_L/(R_2 + R_L)",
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
  "einsatz": "Appareils connectés au réseau, compensation, filtres.",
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
  "formel": "f_0 = 1/(2·π·√(L·C)); Z = R; X_0 = √(L/C); facteur de qualité Q = X_0/R",
  "verhalten": "Le courant est maximal et en phase avec la tension. U_L et U_C sont Q fois plus grandes que U.",
  "einsatz": "Circuit d'accord dans la radio, filtre passe-bande, installations de test.",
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
  "formel": "Étoile sans N, rupture de L1: I = U_23/(2 · Z); triangle, rupture de L1: P = P_normal/2",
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
  "was": "Transformateur idéal avec résistances de bobinage R1, R2, inductances de fuite Lσ1, Lσ2 et branche transversale composée de L_h et R_Fe.",
  "formel": "R2′ = ü² · R2, X2′ = ü² · X2, P_Fe ≈ U_1²/R_Fe, P_Cu = I_1² · R1 + I_2² · R2",
  "verhalten": "Sous charge, la tension U_2 diminue à cause des éléments en série; en marche à vide, seul le petit courant de magnétisation circule.",
  "einsatz": "Chute de tension, rendement, essai à vide et essai en court-circuit.",
  "fehler": "Additionner les grandeurs secondaires sans les ramener d'abord au primaire avec ü²."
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
  "formel": "R_V = (U − U_F) / I_F; typiquement I_F = 20 mA, U_F selon la couleur 1,8 V … 3,2 V",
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
  "titel": "MOSFET canal N",
  "was": "Transistor à effet de champ, commuté presque sans puissance via la tension Gate-Source.",
  "formel": "passant : U_GS > U_th; U_DS = I_D · R_DSon; P = I_D² · R_DSon",
  "verhalten": "Au-dessus de la tension de seuil, le trajet Drain-Source conduit comme une petite résistance. En dessous, il bloque.",
  "einsatz": "Commutateur côté moins (Low-Side), modulation de largeur d'impulsion, alimentations à découpage.",
  "fehler": "Gate ouvert commute aléatoirement. Utiliser une résistance de rappel (pull-down). Choisir le type de niveau logique pour 3,3 V ou 5 V de commande."
 },
 "f7.pmos": {
  "titel": "MOSFET P-Kanal",
  "was": "Transistor à effet de champ qui conduit lorsque la grille est plus négative que la source.",
  "formel": "passant : U_SG > U_th",
  "verhalten": "Source au pôle positif; grille à la masse allume, grille au plus éteint.",
  "einsatz": "Interrupteur côté positif (High-Side), protection contre l'inversion de polarité.",
  "fehler": "Résistance R_DSon plus élevée qu'un type canal N de même taille. Respecter la tension de grille admissible (généralement ±20 V)."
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
  "formel": "t_{amorçage} = α / (360° · f)",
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
  "formel": "t_{commutation} = t_{mise sous tension} + T",
  "verhalten": "Lors de l'excitation, le temps s'écoule ; lors de la coupure, les contacts se relâchent immédiatement.",
  "einsatz": "Commutation étoile-triangle, mise sous tension retardée, générateur de clignotement.",
  "fehler": "Si la bobine est coupée avant l'expiration de T, le temps redémarre à zéro lors de la prochaine mise sous tension."
 },
 "f8.ZeitAb": {
  "titel": "Relais à temporisation de chute",
  "was": "Relais qui attire immédiatement et ne chute qu'après un temps T après la désexcitation.",
  "formel": "t_{retombée} = t_{coupure} + T",
  "verhalten": "Lors de l'excitation, les contacts commutent immédiatement; après la désexcitation, ils restent encore T temps commutés.",
  "einsatz": "Post-fonctionnement de ventilateurs, éclairage d'escalier, post-fonctionnement de pompes.",
  "fehler": "Une nouvelle excitation pendant le temps de post-fonctionnement redémarre le temps après la prochaine désexcitation."
 },
 "f8.Stromstoss": {
  "titel": "Télérupteur",
  "was": "Appareil de commutation qui change d'état à chaque impulsion de tension sur la bobine et y reste.",
  "formel": "état_{nouveau} = inverse de état_{ancien} (à chaque impulsion)",
  "verhalten": "Une brève impulsion allume, la suivante éteint; entre-temps, la bobine n'a pas besoin de courant.",
  "einsatz": "Commande d'éclairage depuis plusieurs endroits avec des boutons-poussoirs en parallèle.",
  "fehler": "Une pression prolongée sur un bouton-poussoir ne provoque qu'un changement; les bobines ne sont souvent pas conçues pour un courant continu."
 },
 "f8.Schliesser": {
  "titel": "Contact à fermeture (NO)",
  "was": "Contact qui est ouvert au repos et se ferme lors de l'actionnement de l'actionneur associé (bornes 3-4, 13-14).",
  "formel": "fermé = organe de commande excité",
  "verhalten": "Suivi de l'actionneur de même nom.",
  "einsatz": "Auto-maintien, voyants, circuits de commande.",
  "fehler": "Un nom incorrect associe le contact à l'actionneur incorrect."
 },
 "f8.Oeffner": {
  "titel": "Contact à ouverture (NF)",
  "was": "Contact qui est fermé au repos et s'ouvre lors de l'actionnement de l'actionneur associé (bornes 1-2, 21-22).",
  "formel": "fermé = organe de commande non excité",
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
 },
 "f8.Rastschalter": {
  "titel": "Interrupteur, à maintien",
  "was": "Contact actionné à la main qui reste dans la position choisie.",
  "formel": "–",
  "verhalten": "Chaque actionnement change la position.",
  "einsatz": "Commandes permanentes, par exemple lumière ou sélection de mode de fonctionnement.",
  "fehler": "Sans auto-maintien, une installation redémarre automatiquement après une coupure de tension."
 },
 "f8.NotHalt": {
  "titel": "Arrêt d'urgence",
  "was": "Contact à ouverture (NF) à maintien avec bouton à champignon. Il coupe toutes les mouvements dangereux en cas de danger.",
  "formel": "–",
  "verhalten": "Après appui, le contact reste ouvert jusqu'à ce qu'il soit déverrouillé manuellement.",
  "einsatz": "Montage en série avant tous les auto-maintiens pour avoir la priorité.",
  "fehler": "Le déverrouillage ne doit pas redémarrer l'installation. Il faut un nouvel ordre de mise en marche."
 },
 "f8.Endschalter": {
  "titel": "Fin de course (interrupteur de position)",
  "was": "Contact actionné mécaniquement qui signale une position de fin de course (lettre caractéristique B).",
  "formel": "–",
  "verhalten": "Commuté tant que la pièce mobile appuie sur le poussoir ou le galet.",
  "einsatz": "Arrêt de portes, chariots et convoyeurs en position de fin de course.",
  "fehler": "En l'absence de verrouillage dans le circuit inverse, l'entraînement peut dépasser la position de fin de course."
 },
 "f8.Motorschutz": {
  "titel": "Relais thermique (relais de surcharge)",
  "was": "Appareil de protection tripolaire dans le circuit de puissance. Il commute ses contacts auxiliaires (95-96 ouverture, 97-98 fermeture) en cas de courant moteur trop élevé.",
  "formel": "Déclenchement si I > 1,2 · I_{régl} pendant plus que le temps de déclenchement",
  "verhalten": "Après déclenchement, les contacts auxiliaires restent commutés jusqu'à ce que le bouton de réarmement soit pressé.",
  "einsatz": "Protection des moteurs contre la surcharge, par exemple arbre bloqué ou perte de phase.",
  "fehler": "Le courant de réglage doit correspondre au courant nominal du moteur. Les contacts principaux du relais ne s'ouvrent pas eux-mêmes."
 },
 "f8.Sicherung": {
  "titel": "Fusible / Disjoncteur",
  "was": "Protège les conducteurs contre la surcharge et le court-circuit en interrompant le circuit.",
  "formel": "Déclenchement si I > 1,45 · I_n plus longtemps que le temps de déclenchement",
  "verhalten": "Après le déclenchement, le circuit reste ouvert jusqu'à ce que le disjoncteur soit réenclenché.",
  "einsatz": "Avant les circuits de puissance et de commande, par exemple F1 triphasé et F3 pour la tension de commande.",
  "fehler": "Un courant nominal trop élevé ne protège plus le conducteur."
 },
 "f8.Leuchte": {
  "titel": "Meldeleuchte (P)",
  "was": "Voyant indiquant des états comme fonctionnement, prêt ou panne.",
  "formel": "P = U² / R, R = U_n² / P_n",
  "verhalten": "S'allume à la tension nominale avec pleine puissance.",
  "einsatz": "Affichage sur armoire de commande et pupitre de commande.",
  "fehler": "Tension nominale incorrecte : voyant reste éteint ou grille."
 },
 "f8.Motor": {
  "titel": "Moteur asynchrone triphasé",
  "was": "Moteur avec trois phases (circuit équivalent par phase R et X_L). L'ordre des phases U, V, W détermine le sens de rotation.",
  "formel": "Z = √(R² + X_L²), étoile: I = U_{LN} / Z, triangle: I_L = √3 · U_{LL} / Z",
  "verhalten": "L1-L2-L3 sur U-V-W donne un sens de rotation horaire. L'échange de deux conducteurs donne un sens anti-horaire.",
  "einsatz": "Entraînements de pompes, ventilateurs, convoyeurs. Six bornes pour le démarrage étoile-triangle.",
  "fehler": "Arbre bloqué: Le courant augmente fortement et le moteur surchauffe sans relais thermique."
 },
 "f8.Hauptstromkreis": {
  "titel": "Circuit de puissance",
  "was": "Partie du circuit qui amène l'énergie du réseau au moteur via un fusible, des contacts de contacteur et un relais thermique.",
  "formel": "I_{Motor} = U / Z",
  "verhalten": "N'est commuté que par les contacts principaux des contacteurs.",
  "einsatz": "Représenté à gauche dans le schéma de câblage, tracé verticalement de L1, L2, L3 vers le bas.",
  "fehler": "Les contacts auxiliaires ou les boutons-poussoirs n'ont pas leur place dans le circuit de puissance."
 },
 "f8.Steuerstromkreis": {
  "titel": "Circuit de commande",
  "was": "Partie du circuit avec boutons-poussoirs, contacts auxiliaires et bobines, qui commande les contacteurs.",
  "formel": "I_{Spule} = U_n / R_s",
  "verhalten": "Les chemins de courant sont parallèles entre la ligne de raccordement supérieure et inférieure; les bobines et les voyants sont en bas.",
  "einsatz": "Alimenté en 24 V DC ou 230 V AC via L1–N, protégé par un fusible dédié.",
  "fehler": "Ne pas connecter la bobine directement à la barre supérieure: les contacts doivent être au-dessus de la bobine."
 },
 "f8.Selbsthaltung": {
  "titel": "Auto-maintien",
  "was": "Un contact à fermeture du contacteur est en parallèle avec le bouton-poussoir de mise en marche et maintient la bobine après relâchement.",
  "formel": "Q1 = (S1 OU Q1) ET S0",
  "verhalten": "Priorité à l'arrêt : bouton d'arrêt avant le montage en parallèle ; priorité à la marche : bouton d'arrêt uniquement dans la branche de maintien.",
  "einsatz": "Toute commande de moteur avec bouton de marche et d'arrêt; ne se remet pas en marche automatiquement après une coupure de tension.",
  "fehler": "Contact de maintien mal placé: Le contacteur ne maintient pas ou ne peut pas être éteint."
 },
 "f8.Verriegelung": {
  "titel": "Verriegelung",
  "was": "Contact à ouverture d'un contacteur dans le circuit d'un autre empêche l'excitation simultanée des deux.",
  "formel": "Q1 seulement si NON Q2, Q2 seulement si NON Q1",
  "verhalten": "La verrouillage de contacteur agit via les contacts auxiliaires à ouverture, la verrouillage de bouton-poussoir via les contacts à ouverture des boutons-poussoirs opposés.",
  "einsatz": "Inversion de sens, couplage étoile-triangle, changement de pôle.",
  "fehler": "En l'absence de verrouillage, un court-circuit se produit dans le circuit de puissance lors de la mise sous tension simultanée."
 },
 "f8.Wendeschaltung": {
  "titel": "Circuit inverseur",
  "was": "Deux contacteurs commutent le moteur au choix avec la séquence de phases L1-L2-L3 ou avec les conducteurs de phase L1 et L3 échangés.",
  "formel": "Marche avant: L1→U, L2→V, L3→W; Marche arrière: L3→U, L2→V, L1→W",
  "verhalten": "Le sens de rotation s'inverse car la séquence de phases est inversée.",
  "einsatz": "Portes, engins de levage, entraînements d'avance.",
  "fehler": "Sans double verrouillage (contacteur et bouton-poussoir), un court-circuit entre deux conducteurs de phase est possible."
 },
 "f8.SternDreieck": {
  "titel": "Démarrage étoile-triangle",
  "was": "Le moteur démarre en couplage étoile et est commuté en triangle après un certain temps.",
  "formel": "I_{L,Stern} = 1/3 · I_{L,Dreieck}; Couple en étoile également 1/3",
  "verhalten": "En étoile, chaque phase est soumise à 230 V au lieu de 400 V; contacteur réseau Q1, contacteur étoile Q3, contacteur triangle Q2, relais temporisé K1.",
  "einsatz": "Moteurs de grande puissance dont le courant de démarrage surchargerait trop le réseau.",
  "fehler": "Les contacteurs étoile et triangle ne doivent jamais être fermés simultanément (court-circuit); le moteur doit être conçu pour 400 V en triangle."
 },
 "f8.Taktplan": {
  "titel": "Taktplan / Diagramme de Fresnel",
  "was": "Évolution temporelle des états des boutons-poussoirs, bobines, voyants et moteur sous forme de traces 0/1 superposées.",
  "formel": "–",
  "verhalten": "Chaque changement apparaît comme une marche; les retards se voient comme un décalage entre cause et effet.",
  "einsatz": "Planification et dépannage des commandes, documentation des séquences.",
  "fehler": "Seuls les signaux dessinés sont visibles; un contact de maintien manquant se manifeste par une bobine qui chute avec le bouton-poussoir."
 },
 "f9.schalter": {
  "titel": "Interrupteur d'entrée",
  "was": "Interrupteur à maintien qui impose le niveau 0 ou 1.",
  "formel": "Y = 0 (ouvert) ou Y = 1 (fermé)",
  "verhalten": "Un clic bascule, le niveau reste jusqu'au clic suivant.",
  "einsatz": "Imposer les variables d'entrée A, B, C d'une fonction de commutation.",
  "fehler": "Un vrai interrupteur à rebond peut générer plusieurs fronts; ici, il ne rebondit pas."
 },
 "f9.taster": {
  "titel": "Bouton-poussoir",
  "was": "Bouton-poussoir qui ne fournit 1 que tant qu'il est enfoncé.",
  "formel": "Y = 1 (enfoncé), sinon Y = 0",
  "verhalten": "L'enfoncement produit un front montant, le relâchement un front descendant.",
  "einsatz": "Tact de main, positionnement et réinitialisation de bascules.",
  "fehler": "Le commutateur est prévu pour les signaux permanents, pas le bouton-poussoir."
 },
 "f9.pegel": {
  "titel": "Niveau fixe",
  "was": "Fournit en permanence 0 ou 1.",
  "formel": "Y = 0 bzw. Y = 1",
  "verhalten": "Le niveau ne change que via le paramètre.",
  "einsatz": "Définir les entrées inutilisées, par exemple J = K = 1 ou les entrées D d'un compteur.",
  "fehler": "Les entrées ouvertes sont ici considérées comme 0 ; en technologie TTL réelle, elles agissent comme 1 et sont sensibles aux perturbations."
 },
 "f9.takt": {
  "titel": "Taktgeber",
  "was": "Génère un signal rectangulaire avec la fréquence f.",
  "formel": "T = 1/f, Tastgrad 50 %",
  "verhalten": "Le signal commence à 0; les fronts montants sont à t = (k + ½)/f.",
  "einsatz": "Signal pour compteurs, registres à décalage et diviseurs de fréquence.",
  "fehler": "À fréquence trop élevée, le tracé n'est plus lisible à l'affichage."
 },
 "f9.led": {
  "titel": "Affichage lumineux (LED)",
  "was": "Affiche le niveau à son entrée.",
  "formel": "allumée pour 1",
  "verhalten": "La LED s'allume tant que l'entrée est 1.",
  "einsatz": "Rendre visibles les sorties d'éléments, bascules et compteurs.",
  "fehler": "Une vraie LED a besoin d'une résistance de série ; ici, elle est intégrée."
 },
 "f9.messpunkt": {
  "titel": "Point de mesure",
  "was": "Prend le niveau d'une ligne pour le diagramme temporel.",
  "formel": "trace 0/1 en fonction de t",
  "verhalten": "Chaque changement de niveau apparaît comme un saut dans la piste.",
  "einsatz": "Comparer les fronts d'horloge, les sorties Q et les bits de compteur les uns avec les autres.",
  "fehler": "Sans point de mesure, la ligne est absente du diagramme temporel."
 },
 "f9.und": {
  "titel": "Porte ET",
  "was": "Combinaison dont la sortie est 1 seulement si toutes les entrées sont 1.",
  "formel": "Y = A ∧ B (∧ C ∧ D)",
  "verhalten": "Une seule entrée à 0 force Y = 0.",
  "einsatz": "Autorisations, verrouillages, commande à deux mains.",
  "fehler": "Ne pas confondre avec OU : ET nécessite toutes les conditions."
 },
 "f9.oder": {
  "titel": "Fonction OU",
  "was": "Combinaison dont la sortie est 1 dès qu'au moins une entrée est 1.",
  "formel": "Y = A ∨ B (∨ C ∨ D)",
  "verhalten": "Seulement si toutes les entrées sont 0, Y = 0.",
  "einsatz": "Plusieurs déclencheurs pour le même effet, par exemple plusieurs détecteurs.",
  "fehler": "A = B = 1 donne 1 avec OU, pas 0 (ce serait XOR)."
 },
 "f9.nicht": {
  "titel": "Porte NON",
  "was": "Négation: inverse le niveau.",
  "formel": "Y = A̅",
  "verhalten": "0 devient 1 et 1 devient 0; le cercle à la sortie indique la négation.",
  "einsatz": "Inverser des signaux, former A̅ dans les fonctions de commutation.",
  "fehler": "Deux négations successives redonnent l'original: A̿ = A."
 },
 "f9.nand": {
  "titel": "élément NAND",
  "was": "Montage en série avec sortie inversée.",
  "formel": "Y = A̅∧̅B̅ (Barre au-dessus de A ∧ B)",
  "verhalten": "Y est seulement 0 lorsque toutes les entrées sont 1.",
  "einsatz": "Brique de base : Toute fonction de commutation peut être construite uniquement avec des élément NAND.",
  "fehler": "A̅∧̅B̅ n'est pas la même chose que A̅ ∧ B̅ (De Morgan : A̅∧̅B̅ = A̅ ∨ B̅)."
 },
 "f9.nor": {
  "titel": "élément NOR",
  "was": "Porte OU avec sortie inversée.",
  "formel": "Y = A̅∨̅B̅ (barre au-dessus de A ∨ B)",
  "verhalten": "Y est seulement 1 lorsque toutes les entrées sont 0.",
  "einsatz": "Également universel ; deux NOR rétroaction donnent une bascule RS.",
  "fehler": "De Morgan: A̅∨̅B̅ = A̅ ∧ B̅, pas A̅ ∨ B̅."
 },
 "f9.xor": {
  "titel": "Élément XOR (exclusif-OU, Antivalence)",
  "was": "Sortie 1 si les entrées sont différentes.",
  "formel": "Y = A ⊕ B = (A ∧ B̅) ∨ (A̅ ∧ B)",
  "verhalten": "Chaque changement d'une entrée inverse la sortie.",
  "einsatz": "Commutation et croisement, additionneur, vérification de parité.",
  "fehler": "Si A = B = 1, Y = 0, contrairement au OU."
 },
 "f9.xnor": {
  "titel": "Élément XNOR (équivalence)",
  "was": "Sortie 1 si les entrées sont égales.",
  "formel": "Y = A̅⊕̅B̅ = (A ∧ B) ∨ (A̅ ∧ B̅)",
  "verhalten": "Négation de XOR: entrées égales donnent 1.",
  "einsatz": "Comparaison de deux bits pour égalité.",
  "fehler": "Cercle à la sortie à vérifier: sans lui, c'est un XOR."
 },
 "f9.rs": {
  "titel": "Bascule RS",
  "was": "Élément de mémoire pour un bit avec entrée de positionnement et de réinitialisation.",
  "formel": "Q_{nouv} = R̅ ∧ (S ∨ Q); Q̅ = négation de Q",
  "verhalten": "S = 1 positionne Q = 1, R = 1 réinitialise Q = 0. Si S = R = 0, l'état reste mémorisé. Si S = R = 1, R a la priorité (comme dans le circuit NOR, Q et Q̅ sont alors tous deux 0).",
  "einsatz": "Auto-maintien, mémoire de perturbation, anti-rebond de boutons-poussoirs.",
  "fehler": "S = R = 1 est l'état interdit ou prioritairement régulé; Q et Q̅ ne sont alors plus opposés."
 },
 "f9.rslatch": {
  "titel": "RS-Latch, synchronisé par l'horloge",
  "was": "Bascule RS qui ne prend en compte S et R que lorsque C = 1.",
  "formel": "lorsque C = 1: comme une bascule RS; lorsque C = 0: Q reste",
  "verhalten": "Tant que C = 1, S et R agissent immédiatement; avec C = 0, la mémoire est verrouillée.",
  "einsatz": "Transfert de données à un moment choisi.",
  "fehler": "La commande de niveau n'est pas une commande de front: les changements pendant C = 1 passent."
 },
 "f9.dlatch": {
  "titel": "D-Latch",
  "was": "Mémoire qui suit l'entrée D lorsque C = 1.",
  "formel": "lorsque C = 1: Q = D; lorsque C = 0: Q reste",
  "verhalten": "Lorsque C = 1, le latch est transparent. Avec C = 0, il maintient la dernière valeur.",
  "einsatz": "Mémoire tampon pour les données (registre de capture).",
  "fehler": "Celui qui ne veut stocker qu'un instant précis a besoin d'une bascule D commandée par front."
 },
 "f9.dff": {
  "titel": "Bascule D",
  "was": "Mémoire commandée par front, qui prend D au front montant de l'horloge.",
  "formel": "Q_{n+1} = D_n (au front montant de C)",
  "verhalten": "Entre les fronts, D ne change pas la sortie. Avec D = Q̅, il divise la fréquence de l'horloge par 2.",
  "einsatz": "Registres, diviseurs de fréquence, synchronisation de signaux.",
  "fehler": "Le triangle à l'entrée d'horloge indique une commande par front ; sans triangle, c'est un verrou."
 },
 "f9.jkff": {
  "titel": "Bascule JK",
  "was": "Bascule commandée par front avec les entrées J (positionnement) et K (réinitialisation) ainsi que asynchrones S et R.",
  "formel": "Q_{n+1} = (J ∧ Q̅_n) ∨ (K̅ ∧ Q_n)",
  "verhalten": "J = K = 0 mémorise, J = 1 positionne, K = 1 réinitialise, J = K = 1 bascule à chaque front. S et R agissent immédiatement et sans horloge.",
  "einsatz": "Compteur, diviseur de fréquence, automates.",
  "fehler": "Entrées asynchrones S et R doivent être à 0 en fonctionnement, sinon l'horloge est inefficace."
 },
 "f9.tff": {
  "titel": "Bascule T",
  "was": "Bascule qui bascule à T = 1 avec chaque front montant.",
  "formel": "Q_{n+1} = T ⊕ Q_n",
  "verhalten": "À T = 0, Q reste stable. À T = 1, Q change avec chaque front.",
  "einsatz": "Étape de base des compteurs binaires et diviseurs de fréquence (f_Q = f_C/2).",
  "fehler": "T = 0 (entrée ouverte) laisse la bascule inchangée."
 },
 "f9.zaehlerV": {
  "titel": "Compteur avant 4 bits",
  "was": "Compteur binaire synchrone 0 … 15.",
  "formel": "n_{nouv} = (n + 1) mod 16",
  "verhalten": "Chaque front montant sur C incrémente le compteur de 1, après 15 suit 0; R = 1 remet immédiatement à 0.",
  "einsatz": "Compter des événements, diviseur de fréquence, commandes séquentielles.",
  "fehler": "Q0 est le bit de poids faible (valeur 1), Q3 le bit de poids fort (8)."
 },
 "f9.zaehlerR": {
  "titel": "Compteur rétrograde 4 bits",
  "was": "Compteur binaire synchrone qui compte à rebours.",
  "formel": "n_{nouv} = (n − 1) mod 16",
  "verhalten": "Chaque front montant diminue la valeur de 1, après 0 suit 15.",
  "einsatz": "Compte à rebours, affichage des quantités restantes.",
  "fehler": "Sans chargement, le compte à rebours commence à 0 et saute directement à 15."
 },
 "f9.zaehlerVR": {
  "titel": "Compteur avant/arrière avec chargement",
  "was": "Compteur synchrone 4 bits avec entrée de direction V/R̅, chargement parallèle LD et réinitialisation R.",
  "formel": "V/R̅ = 1: n + 1; V/R̅ = 0: n − 1; LD = 1: n = D3 D2 D1 D0",
  "verhalten": "R a la priorité sur LD, LD sur le comptage; R et LD agissent en commande de niveau.",
  "einsatz": "Compteur de position, compte à rebours avec valeur de départ, occupation de parking.",
  "fehler": "Tant que LD = 1, le compteur ne compte pas."
 },
 "f9.dekade": {
  "titel": "Compteur décimal (BCD)",
  "was": "Compteur synchrone 0 … 9 avec validation EN et report CO.",
  "formel": "n_{nouv} = (n + 1) mod 10; CO = EN ∧ (n = 9)",
  "verhalten": "Si EN = 1, chaque front montant incrémente le compteur; CO signale l'état 9 et libère le chiffre suivant.",
  "einsatz": "Compteurs décimaux et horloges avec affichage 7 segments.",
  "fehler": "EN laissé ouvert signifie ici 0: le compteur est bloqué."
 },
 "f9.schiebe": {
  "titel": "Registre à décalage 4 bits",
  "was": "Chaîne de quatre bascules D, dont le contenu avance d'une position à chaque front.",
  "formel": "Q0 ← DS, Q1 ← Q0, Q2 ← Q1, Q3 ← Q2",
  "verhalten": "Les bits insérés en série sont disponibles en parallèle sur Q0 … Q3 après quatre cycles d'horloge.",
  "einsatz": "Lumière clignotante, conversion série-parallèle, retard en cycles.",
  "fehler": "Pour un éclairage clignotant sans fin, Q3 doit être réinjecté dans DS et une 1 doit être insérée une fois."
 },
 "f9.bcd7": {
  "titel": "Décodeur BCD vers 7 segments avec affichage",
  "was": "Convertit un chiffre BCD (entrées 1, 2, 4, 8) en segments a … g et l'affiche.",
  "formel": "n = 1·A + 2·B + 4·C + 8·D",
  "verhalten": "Les chiffres 0 … 9 sont affichés. Les pseudo-tétrades 10 … 15 restent éteints.",
  "einsatz": "Affichages de compteurs et de valeurs mesurées.",
  "fehler": "Les entrées inversées donnent des chiffres incorrects : 1 est la plus petite valeur."
 },
 "f9.hex": {
  "titel": "Hex-Anzeige",
  "was": "Affiche un nombre binaire 4 bits comme un chiffre hexadécimal 0 … F.",
  "formel": "n = 1·A + 2·B + 4·C + 8·D",
  "verhalten": "Les valeurs 10 … 15 apparaissent comme A, b, C, d, E, F.",
  "einsatz": "Afficher de manière lisible les compteurs binaires et les registres.",
  "fehler": "Ne pas confondre avec l'affichage BCD qui ne montre rien au-delà de 9."
 },
 "f9.dec24": {
  "titel": "2-zu-4-Decoder",
  "was": "Active exactement l'un des quatre sorties à 1, en fonction du nombre binaire à l'entrée.",
  "formel": "Y_k = 1 pour k = A0 + 2·A1",
  "verhalten": "Toujours exactement une sortie est 1, les autres sont 0.",
  "einsatz": "Sélection d'adresse, commande d'affichages et de vannes.",
  "fehler": "Avec n entrées, il y a 2^n sorties, pas 2·n."
 },
 "f9.mux41": {
  "titel": "Multiplexeur 4 vers 1",
  "was": "Sélecteur de données : commute un des quatre entrées de données vers la sortie.",
  "formel": "Y = D_k avec k = S0 + 2·S1",
  "verhalten": "Les entrées de commande S0 et S1 sélectionnent le canal.",
  "einsatz": "Sélection de signaux, formation de fonctions de commutation arbitraires avec des données comme constantes.",
  "fehler": "Ne pas confondre les entrées de commande et de données."
 },
 "f9.ha": {
  "titel": "Demi-additionneur",
  "was": "Additionne deux bits en somme et retenue.",
  "formel": "Σ = A ⊕ B; CO = A ∧ B",
  "verhalten": "1 + 1 donne Σ = 0 avec retenue CO = 1 (dual 10).",
  "einsatz": "Étape la plus petite d'une unité arithmétique, composant pour l'additionneur complet.",
  "fehler": "Une retenue de la position précédente n'est pas prise en compte."
 },
 "f9.va": {
  "titel": "Additionneur complet",
  "was": "Additionne deux bits et le report de la position précédente.",
  "formel": "Σ = A ⊕ B ⊕ CI; CO = (A ∧ B) ∨ (CI ∧ (A ⊕ B))",
  "verhalten": "1 + 1 + 1 donne Σ = 1 et CO = 1 (dual 11).",
  "einsatz": "Additionneurs multi-bits (Ripple-Carry), unités arithmétiques.",
  "fehler": "Conduire le report CO à CI de la position suivante, pas à la même position."
 },
 "f9.vergleicher": {
  "titel": "Comparateur 1-bit",
  "was": "Compare deux bits et signale plus grand, égal ou plus petit.",
  "formel": "A>B = A ∧ B̅; A=B = A̅⊕̅B̅; A<B = A̅ ∧ B",
  "verhalten": "Un seul des trois sorties est 1.",
  "einsatz": "Détecteur de seuil, étape de comparateur multi-bit.",
  "fehler": "A = B est formé avec XNOR, pas avec ET."
 },
 "f9.wahrheitstabelle": {
  "titel": "Table de vérité",
  "was": "Tableau de toutes les combinaisons d'entrée avec la sortie correspondante.",
  "formel": "Nombre de lignes = 2^n pour n entrées",
  "verhalten": "Les lignes sont ordonnées comme des nombres binaires (000, 001, 010 …).",
  "einsatz": "Définir la fonction de commutation et vérifier les circuits.",
  "fehler": "Les lignes manquantes rendent la fonction incomplète."
 },
 "f9.zeitablauf": {
  "titel": "Diagramme de séquence temporelle",
  "was": "Représentation des niveaux de plusieurs signaux en fonction du temps, tracés les uns au-dessus des autres.",
  "formel": "traces 0/1 en fonction de t",
  "verhalten": "Les fronts et les changements d'état peuvent être comparés verticalement.",
  "einsatz": "Étudier les bascules, les compteurs et les diviseurs de fréquence.",
  "fehler": "Pour les éléments commandés par front, la position du front montant est décisive, pas la durée du niveau."
 },
 "f9.flanke": {
  "titel": "Contrôle par front",
  "was": "Un élément de mémoire ne réagit qu'au moment du changement de niveau à l'entrée d'horloge.",
  "formel": "front montant: 0 → 1; front descendant: 1 → 0",
  "verhalten": "Entre deux fronts, les changements aux entrées de données n'ont aucun effet. Sur le schéma, un triangle est présent à l'entrée d'horloge.",
  "einsatz": "Bascules D, JK et T, compteurs, registres à décalage.",
  "fehler": "Ne pas confondre les bascules à niveau avec les bascules à front."
 },
 "f9.asynchron": {
  "titel": "Asynchrone et synchrone",
  "was": "Asynchrone: chaque étape est cadencée par la précédente; synchrone: toutes les étapes au même cadencement.",
  "formel": "asynchrone: C_{k+1} = Q̅_k; synchrone: C_k = C pour tous k",
  "verhalten": "Avec un compteur asynchrone, les changements se produisent successivement (valeurs intermédiaires), le compteur synchrone commute tous les bits simultanément.",
  "einsatz": "Asynchrone: diviseurs simples; synchrone: compteurs rapides sans impulsions parasites.",
  "fehler": "Les valeurs intermédiaires des compteurs asynchrones peuvent brièvement commander de manière incorrecte les décodeurs suivants."
 },
 "f9.dualzahl": {
  "titel": "Nombres binaires et BCD",
  "was": "Nombre binaire: poids 1, 2, 4, 8 …; BCD: chaque chiffre décimal comme groupe 4 bits distinct.",
  "formel": "n = Q0·2^0 + Q1·2^1 + Q2·2^2 + Q3·2^3",
  "verhalten": "Avec 4 bits, 16 valeurs (0 … 15) sont représentables; BCD utilise seulement 0 … 9, les 6 restantes sont des pseudotétrades.",
  "einsatz": "Compteurs, affichages, unités arithmétiques.",
  "fehler": "23 en BCD est 0010 0011, pas le nombre binaire 10111."
 },
 "f10.sprung": {
  "titel": "Saut (fonction de saut)",
  "was": "Signal de test qui, à l'instant t_0, passe brusquement de 0 à la hauteur h. La réponse d'un élément à ce saut s'appelle réponse indicielle et caractérise l'élément.",
  "formel": "u(t) = 0 pour t < t_0; u(t) = h pour t ≥ t_0",
  "verhalten": "Ligne horizontale avec un échelon vertical à t_0.",
  "einsatz": "Mise sous tension, ouverture d'une vanne, réglage soudain de la consigne sur le thermostat.",
  "fehler": "Les réponses indicielle doivent toujours se référer à la hauteur du saut: Si h = 2, la sortie est aussi deux fois plus grande."
 },
 "f10.rampe": {
  "titel": "Rampe (Anstiegsfunktion)",
  "was": "Signal de test qui croît uniformément avec la pente m à partir de t_0.",
  "formel": "u(t) = m · (t − t_0) pour t ≥ t_0",
  "verhalten": "Droite qui croît à partir de la ligne de zéro à t_0.",
  "einsatz": "Démarrage en douceur d'un moteur (démarrage progressif), programme de chauffage d'un four, rampe de consigne pour ascenseurs.",
  "fehler": "La rampe croît sans limite; en pratique, elle s'arrête à une limite."
 },
 "f10.sinus": {
  "titel": "Signal sinusoïdal",
  "was": "Signal de test avec amplitude, fréquence et composante continue. On l'utilise pour étudier le comportement fréquentiel d'un élément.",
  "formel": "u(t) = U_0 + Û · sin(2·π·f·t)",
  "verhalten": "Oscillation uniforme autour de la composante continue.",
  "einsatz": "Tension du réseau, vibrations d'une machine, perturbations périodiques comme jour et nuit pour la température ambiante.",
  "fehler": "Après la mise sous tension, attendre la fin du régime transitoire avant de lire l'amplitude et la phase."
 },
 "f10.rechteck": {
  "titel": "Signal rectangulaire",
  "was": "Signal de test qui alterne périodiquement entre une valeur haute et une valeur basse. Chaque front agit sur l'élément comme un saut.",
  "formel": "Durée de période T_P = 1/f; Durée d'enclenchement = Rapport cyclique · T_P",
  "verhalten": "Changement en escalier entre deux valeurs.",
  "einsatz": "Signal d'horloge, fonctionnement marche-arrêt d'un compresseur, clignotant.",
  "fehler": "Si la période est plus courte que 5 constantes de temps, l'élément n'atteint pas la valeur finale."
 },
 "f10.konstante": {
  "titel": "Constante",
  "was": "Fournit une valeur fixe qui ne change pas. Elle permet de définir des points de fonctionnement, des valeurs de précommande ou des composantes continues.",
  "formel": "u(t) = c",
  "verhalten": "Ligne horizontale à la hauteur c.",
  "einsatz": "Charge de base, valeur de consigne fixe d'un régulateur de pression, température extérieure comme composante continue.",
  "fehler": "Une constante n'est pas un saut : elle est déjà présente au début et n'excite pas de régime transitoire."
 },
 "f10.sollwert": {
  "titel": "Consigne w",
  "was": "La valeur souhaitée de la grandeur réglée que l'on règle sur le régulateur. Elle peut être modifiée pendant le fonctionnement avec le curseur.",
  "formel": "w = Sollwert; Regeldifferenz e = w − x",
  "verhalten": "Constant, jusqu'à ce qu'il soit ajusté; chaque ajustement agit comme un saut.",
  "einsatz": "Température au thermostat, vitesse au régulateur de vitesse, pression au réducteur de pression.",
  "fehler": "La consigne n'est pas la grandeur de commande: la valeur pour l'actionneur est calculée par le régulateur."
 },
 "f10.stoerung": {
  "titel": "Perturbation z",
  "was": "Influence extérieure qui modifie de manière non souhaitée la grandeur réglée. Ici, sous forme de saut à un instant choisi.",
  "formel": "z(t) = 0 pour t < t_0; z(t) = h pour t ≥ t_0",
  "verhalten": "Paliers à l'instant t_0, puis constant.",
  "einsatz": "Fenêtre ouverte dans le chauffage, pente au régulateur de vitesse, charge sur l'arbre moteur, prélèvement dans un réservoir.",
  "fehler": "Le signe compte : un prélèvement ou une charge est une perturbation négative à l'entrée de la chaîne."
 },
 "f10.summe": {
  "titel": "Point de sommation (Comparateur)",
  "was": "Additionne ou soustrait des signaux selon les signes ajustés. Dans une boucle de régulation, elle forme l'écart de réglage à partir de la consigne et de la grandeur réglée.",
  "formel": "y = ± u_1 ± u_2 (± u_3); im Regelkreis e = w − x",
  "verhalten": "Réagit instantanément à ses entrées sans retard.",
  "einsatz": "Comparaison de la valeur de consigne et de la valeur réelle dans chaque régulateur, superposition d'une perturbation à l'entrée de la chaîne.",
  "fehler": "Si la rétroaction est connectée avec + au lieu de −, une contre-réaction se produit et le circuit devient instable."
 },
 "f10.p": {
  "titel": "Élément proportionnel (élément P)",
  "was": "Amplifie ou atténue le signal d'entrée sans retard selon le facteur K_P. Il n'a pas de mémoire.",
  "formel": "G(s) = K_P; réponse indicielle y(t) = K_P · h",
  "verhalten": "Échelon au même moment que l'entrée, hauteur K_P · h.",
  "einsatz": "Lever, transmission, diviseur de tension, amplificateur, rapport de transformation dans le vélo.",
  "fehler": "Un élément proportionnel pur n'existe pas : tout appareil réel a un petit retard."
 },
 "f10.i": {
  "titel": "Élément I (integrierglied)",
  "was": "Somme le signal d'entrée sur le temps; tant que l'entrée n'est pas nulle, la sortie change. La valeur caractéristique est K_I ou le temps d'intégration T_I = 1/K_I.",
  "formel": "G(s) = K_I/s = 1/(T_I·s); réponse indicielle y(t) = K_I · h · t",
  "verhalten": "Droite avec la pente K_I · h, qui continue de monter sans fin.",
  "einsatz": "Réservoir d'eau avec arrivée d'eau (niveau de remplissage), condensateur avec courant de charge, distance à vitesse constante, entraînement à broche.",
  "fehler": "Un élément I ne se repose que lorsque l'entrée est nulle; une section I sans régulateur déborde ou se vide."
 },
 "f10.d": {
  "titel": "Élément D (Élément différentiateur)",
  "was": "Réagit uniquement à la vitesse de variation de l'entrée, pas à sa valeur. Réalisé toujours avec un petit retard T_1 (élément DT1).",
  "formel": "G(s) = K_D·s (idéal), G(s) = K_D·s/(1 + T_1·s) (réel); réponse indicielle y(t) = K_D/T_1 · h · e^(−t/T_1)",
  "verhalten": "Pic au moment du saut, qui décroît vers zéro avec T_1; idéal un impulsions infiniment haute.",
  "einsatz": "Tachogénérateur sur l'entraînement de position, courant à travers un condensateur (i = C·du/dt), anticipation dans le régulateur PD et PID.",
  "fehler": "Un élément D seul ne peut pas réguler, car en cas d'écart constant, sa sortie est nulle; de plus, il amplifie le bruit de mesure."
 },
 "f10.pt1": {
  "titel": "Élément PT1 (élément de retard de 1er ordre)",
  "was": "Élément P avec un stockage d'énergie: La sortie suit l'entrée avec un retard défini par la constante de temps T. Valeur finale K · h.",
  "formel": "G(s) = K/(1 + T·s); Réponse indicielle y(t) = K · h · (1 − e^(−t/T))",
  "verhalten": "Augmente immédiatement avec la plus grande pente et s'approche de la valeur finale; après T 63 %, après 5 T environ 99 %.",
  "einsatz": "Élément RC, Chauffage d'une pièce ou d'un fer à repasser, Démarrage d'un ventilateur, Capteur de température.",
  "fehler": "La tangente au point initial coupe la valeur finale à T, pas à mi-hauteur."
 },
 "f10.pt2": {
  "titel": "Élément PT2 (Élément de retard de 2ème ordre)",
  "was": "Élément P avec deux accumulateurs d'énergie, défini par T = 1/ω_0 et l'amortissement D ou avec deux constantes de temps T_1, T_2. Pour D < 1, il oscille. Pour D ≥ 1, il évolue de manière apériodique.",
  "formel": "G(s) = K/(1 + 2·D·T·s + T²·s²) ou K/((1 + T_1·s)·(1 + T_2·s)); Amplitude de dépassement ü = e^(−π·D/√(1 − D²))",
  "verhalten": "Commence horizontalement (point d'inflexion). Pour D < 1, il oscille au-dessus de la valeur finale et se stabilise. Pour D ≥ 1, il évolue sans dépassement.",
  "einsatz": "Moteur à courant continu (constante de temps électrique et mécanique), système masse-ressort, amortisseur, circuit oscillant RLC.",
  "fehler": "Un faible amortissement ne signifie pas rapide : pour D = 0,1, l'amortissement est long ; un amortissement optimal est D ≈ 0,7."
 },
 "f10.ptt": {
  "titel": "Élément à temps mort (PTt)",
  "was": "Transmet le signal d'entrée inchangé, mais avec un retard égal au temps mort T_t. Pendant ce temps, on ne voit rien de la variation à la sortie.",
  "formel": "G(s) = K · e^(−T_t·s); réponse indicielle y(t) = 0 pour t < T_t, y(t) = K · h pour t ≥ T_t",
  "verhalten": "L'évolution de l'entrée apparaît décalée de T_t vers la droite.",
  "einsatz": "Bande transporteuse, longue tuyauterie du chauffe-eau instantané à la douche, balance à produit en vrac, temps de propagation d'un signal radio.",
  "fehler": "Le temps mort rend les boucles de régulation rapidement instables ; un K_P trop grand entraîne des oscillations permanentes."
 },
 "f10.it1": {
  "titel": "Élément IT1 (Élément intégrateur avec retard)",
  "was": "Élément I avec retard T en amont. La sortie augmente d'abord doucement puis uniformément.",
  "formel": "G(s) = K_I/(s · (1 + T·s)); Réponse indicielle y(t) = K_I · h · (t − T · (1 − e^(−t/T)))",
  "verhalten": "Commence horizontalement et passe à une droite de pente K_I · h, coupant l'axe des temps en t = T.",
  "einsatz": "Position d'un entraînement moteur (vitesse de rotation retardée, distance intégrée), niveau de remplissage avec vanne d'alimentation à inertie, mécanisme de levage de grue.",
  "fehler": "Comme pour l'élément I, la sortie ne s'arrête que lorsque l'entrée est nulle."
 },
 "f10.p_regler": {
  "titel": "Régulateur P",
  "was": "Grandeur de commande proportionnelle à l'écart de réglage: y = K_P · e. Simple et rapide, mais laisse une erreur de réglage permanente pour les systèmes de type P.",
  "formel": "G_R(s) = K_P; réponse indicielle y(t) = K_P · e",
  "verhalten": "Paliers de hauteur K_P · e, sinon rien; avec limitation au maximum y_max.",
  "einsatz": "Vanne à flotteur dans le réservoir de chasse d'eau, régulation simple de niveau et de position, régulateur à force centrifuge.",
  "fehler": "Un grand K_P réduit l'écart, mais rend le système instable ou agité."
 },
 "f10.pi": {
  "titel": "Régulateur PI",
  "was": "Combinaison d'une partie P et d'une partie I: la partie P réagit immédiatement, la partie I continue jusqu'à ce que e = 0. Paramètres K_P et temps d'intégration T_n.",
  "formel": "G_R(s) = K_P · (1 + 1/(T_n·s)); réponse indicielle y(t) = K_P · e · (1 + t/T_n)",
  "verhalten": "Paliers K_P · e, puis droite; après T_n, la grandeur de commande a doublé.",
  "einsatz": "Régulation de température ambiante, de vitesse de rotation et de pression – le régulateur le plus courant dans l'industrie.",
  "fehler": "Sans limitation de la partie I (Anti-Windup), l'intégrateur sature en cas de limitation de la grandeur de commande et la boucle oscille fortement."
 },
 "f10.pd": {
  "titel": "Régulateur PD",
  "was": "Régulateur P avec anticipation: La partie D réagit à la vitesse de variation de e et freine les dépassements. Réalisé avec un petit retard T_1.",
  "formel": "G_R(s) = K_P · (1 + T_v·s/(1 + T_1·s)); Réponse indicielle y(t) = K_P · e · (1 + T_v/T_1 · e^(−t/T_1))",
  "verhalten": "Pic lors de la réponse indicielle, puis retour à K_P · e; pour une rampe, la courbe est avancée de T_v.",
  "einsatz": "Régulation de position d'entraînements et de robots, régulation de cap, stabilisation de systèmes oscillants.",
  "fehler": "La partie D amplifie le bruit de mesure, et elle n'élimine pas un écart de réglage permanent."
 },
 "f10.pid": {
  "titel": "Régulateur PID",
  "was": "Combine les parties P, I et D : rapide, sans écart permanent et bien amorti. Paramètres K_P, temps d'intégration T_n et temps de dérivation T_v.",
  "formel": "G_R(s) = K_P · (1 + 1/(T_n·s) + T_v·s/(1 + T_1·s)); réponse indicielle y(t) = K_P · e · (1 + t/T_n + T_v/T_1 · e^(−t/T_1))",
  "verhalten": "Pic (D), palier (P) et augmentation ultérieure (I).",
  "einsatz": "Régulation de température des fours et extrudeuses, régulateurs de processus en chimie, drones, régulateurs compacts dans l'armoire de commande.",
  "fehler": "Trois paramètres à régler : trop de D fait vibrer l'actionneur, T_n trop petit entraîne des oscillations."
 },
 "f10.zweipunkt": {
  "titel": "Régulateur à deux positions avec hystérésis",
  "was": "Régulateur commutateur qui ne connaît que deux valeurs de commande: marche ou arrêt. La différence de commutation (hystérésis) empêche une commutation permanente.",
  "formel": "y = y_ein pour e > H/2; y = y_aus pour e < −H/2; entre les deux, l'état précédent reste",
  "verhalten": "Grandeur de commande rectangulaire; la grandeur réglée oscille en permanence dans une bande autour de la consigne.",
  "einsatz": "Thermostat bimétallique dans le fer à repasser, réfrigérateur, thermostat de chauffage, pompe avec interrupteur à flotteur.",
  "fehler": "Sans hystérésis, le régulateur commute très souvent et use les relais et les compresseurs."
 },
 "f10.begrenzer": {
  "titel": "Limiteur (saturation)",
  "was": "Laisse le signal inchangé entre la limite inférieure et supérieure et le maintient fixe en dehors de ces limites. Il simule la puissance finie d'un actionneur.",
  "formel": "y = y_min pour u < y_min; y = u entre les deux; y = y_max pour u > y_max",
  "verhalten": "Courbe tronquée en haut et en bas.",
  "einsatz": "Vanne entièrement ouverte ou entièrement fermée, bloc d'alimentation à la limitation de courant, pédale d'accélérateur à fond.",
  "fehler": "Dans la boucle de régulation, la limitation ralentit le système; une composante I nécessite alors un anti-Windup."
 },
 "f10.anzeige": {
  "titel": "Affichage et enregistreur",
  "was": "Affiche la valeur actuelle d'un signal et l'enregistre sur l'oscilloscope. Le signal est transmis sans modification.",
  "formel": "Anzeige = Eingangswert",
  "verhalten": "Suivit l'entrée sans retard.",
  "einsatz": "Affichage de la valeur réelle sur le régulateur, enregistreur de température, enregistreur de données.",
  "fehler": "L'affichage ne mesure que : il n'intervient pas dans le circuit."
 },
 "f10.regelkreis": {
  "titel": "Boucle de régulation",
  "was": "Boucle fermée: La grandeur réglée x est mesurée, comparée à la consigne w, et le régulateur forme à partir de l'écart de réglage e = w − x la grandeur de commande y pour la chaîne de transmission. La perturbation z agit de l'extérieur sur la chaîne de transmission.",
  "formel": "e = w − x; boucle fermée X/W = G_0/(1 + G_0) avec G_0 = G_R · G_S",
  "verhalten": "Après une modification de w ou z, x revient à la valeur de consigne – rapidement, de manière amortie ou oscillante selon le réglage.",
  "einsatz": "Chauffage avec thermostat, régulateur de vitesse, niveau d'eau dans le réservoir de chasse d'eau, température corporelle de l'homme.",
  "fehler": "Dans une commande (boucle ouverte), le retour est absent, les perturbations ne sont alors pas compensées."
 },
 "f10.fuehrung_stoerung": {
  "titel": "Comportement de guidage et de perturbation",
  "was": "Comportement de guidage: Comment x suit-il un changement de la valeur de consigne w? Comportement de perturbation: Comment le circuit compense-t-il une perturbation z?",
  "formel": "Guidage X/W = G_0/(1 + G_0); Perturbation à l'entrée de la chaîne X/Z = G_S/(1 + G_0)",
  "verhalten": "En guidage, x passe d'une valeur de consigne à une nouvelle; en cas de perturbation, x s'écarte brièvement puis revient.",
  "einsatz": "Régulateur de vitesse: Augmenter la vitesse (guidage) par rapport à une montée (perturbation).",
  "fehler": "Un régulateur qui guide bien ne compense pas automatiquement bien les perturbations; vérifier les deux séparément."
 },
 "f10.bleibend": {
  "titel": "Erreur de réglage permanente",
  "was": "Reste de l'écart de réglage qui subsiste après l'établissement du régime permanent. Il apparaît avec un régulateur P et une boucle P, car le régulateur ne fournit pas de grandeur de commande sans écart.",
  "formel": "e_∞ = w/(1 + K_0) avec K_0 = K_P · K_S",
  "verhalten": "x tend vers une valeur finale inférieure à w; avec un K_P plus grand, la distance diminue, mais ne devient jamais nulle.",
  "einsatz": "Régulation simple de niveau avec flotteur, vitesse d'un moteur régulé en P sous charge.",
  "fehler": "La solution est un terme I dans le régulateur (PI, PID), pas un K_P toujours plus grand."
 },
 "f10.einstellen": {
  "titel": "Réglage d'un régulateur",
  "was": "Choisir les valeurs K_P, T_n et T_v pour que la boucle fonctionne rapidement, suffisamment amortie et sans écart permanent.",
  "formel": "Par exemple T_n = T de la boucle (compensation); Ziegler-Nichols: K_P = 0,6 · K_krit, T_n = 0,5 · T_krit, T_v = 0,12 · T_krit",
  "verhalten": "D'abord augmenter K_P jusqu'à ce que la boucle oscille légèrement, puis réduire T_n jusqu'à ce que l'écart disparaisse rapidement.",
  "einsatz": "Mise en service des régulations de chauffage, de pression et d'entraînement; autotuning dans les régulateurs compacts.",
  "fehler": "Modifier plusieurs valeurs en même temps est déroutant; toujours ajuster une seule valeur et observer la réponse indicielle."
 },
 "f2.ohm": {
  "titel": "Loi d'Ohm",
  "was": "Relation entre tension, courant et résistance sur une résistance linéaire.",
  "formel": "I = U/R; U = R·I; R = U/I; P = U·I = I²·R = U²/R",
  "verhalten": "Pour une résistance fixe, le courant croît proportionnellement à la tension. La courbe caractéristique U-I est une droite passant par l'origine. Sa pente est la conductance G = 1/R.",
  "einsatz": "Base de tout calcul de circuit, détermination d'une résistance à partir de mesures.",
  "fehler": "Unités mélangées (mA avec kΩ et V donne V, pas mV) ou application de la loi à des lampes avec résistance fortement dépendante de la température."
 },
 "f2.stromteiler": {
  "titel": "Diviseur de courant",
  "was": "Montage en parallèle où un courant total se répartit sur les branches.",
  "formel": "I_1 = I · R_2/(R_1 + R_2); I_1/I_2 = R_2/R_1 = G_1/G_2",
  "verhalten": "Les courants de branche sont inversement proportionnels aux résistances. La plus petite résistance conduit le plus grand courant.",
  "einsatz": "Résistance auxiliaire d'un ampèremètre, répartition du courant sur des conducteurs parallèles.",
  "fehler": "Dans le compteur, la résistance propre a été utilisée au lieu de celle de l'autre branche."
 },
 "f2.vorwiderstand": {
  "titel": "Résistance de ballast",
  "was": "Résistance en série avec un récepteur, qui absorbe la tension excédentaire.",
  "formel": "R_V = (U − U_N)/I_N; P_V = (U − U_N)·I_N",
  "verhalten": "La résistance de ballast convertit la différence de tension en chaleur. Si le courant du récepteur change, sa tension change aussi.",
  "einsatz": "LED en tension continue, lampe sous tension trop élevée, extension de la plage de mesure.",
  "fehler": "Oubli de la capacité de charge de la résistance de ballast ou non soustraction de la tension directe pour la LED."
 },
 "f2.leitung": {
  "titel": "Résistance de ligne et chute de tension",
  "was": "Toute ligne a une résistance, sur laquelle une partie de la tension chute.",
  "formel": "R_L = ρ·l/A (conducteur aller et retour: 2·l); ΔU = I·R_L; P_V = I²·R_L",
  "verhalten": "Plus la ligne est longue et fine et plus le courant est élevé, moins la tension arrive au consommateur. La perte augmente avec le carré du courant.",
  "einsatz": "Choix de la section selon la chute de tension admissible, câbles pour installations extérieures.",
  "fehler": "Seule la longueur simple de la ligne a été calculée au lieu des conducteurs aller et retour."
 },
 "f2.quellen": {
  "titel": "Montage en série et en parallèle de sources",
  "was": "Plusieurs piles ou batteries sont connectées pour former une source plus grande.",
  "formel": "Série: U_0 = U_1 + U_2 + …, R_i = R_{i1} + R_{i2} + …; parallèle (mêmes piles): U_0 = U_1, R_i = R_{i1}/n",
  "verhalten": "En série, la tension augmente. En parallèle, la capacité de charge augmente. Les piles en parallèle doivent avoir la même tension, sinon des courants de compensation circulent.",
  "einsatz": "Batteries de véhicules, accumulateurs, alimentation de secours.",
  "fehler": "Une pile est insérée à l'envers. Sa tension est alors soustraite de la somme."
 },
 "f2.wirkungsgrad": {
  "titel": "Rendement",
  "was": "Rapport entre la puissance fournie (utile) et la puissance absorbée.",
  "formel": "η = P_{ab}/P_{zu} = P_{ab}/(P_{ab} + P_V); pour une source réelle η = R_L/(R_L + R_i)",
  "verhalten": "Le rendement est toujours inférieur à 1 (100 %). En cas d'adaptation de puissance, il n'est que de 50 %. Il augmente avec une résistance de charge R_L plus grande.",
  "einsatz": "Évaluation des alimentations, moteurs, lignes et transmission d'énergie.",
  "fehler": "Confusion entre l'adaptation de puissance avec le meilleur rendement."
 },
 "f2.messbereich": {
  "titel": "Extension de la plage de mesure",
  "was": "Un appareil de mesure sensible est utilisable pour des tensions ou des courants plus élevés avec une résistance série ou une résistance de shunt.",
  "formel": "Tension: R_V = U_{max}/I_M − R_M; Courant: R_N = U_M/(I_{max} − I_M) = R_M·I_M/(I_{max} − I_M)",
  "verhalten": "La résistance série absorbe la tension excédentaire, la résistance de shunt (shunt) absorbe le courant excédentaire. Dans les deux cas, l'appareil de mesure n'indique pas plus que sa pleine échelle.",
  "einsatz": "Appareils de mesure analogiques multifonctions, mesure du courant via un shunt dans les blocs d'alimentation et les surveillants de batterie.",
  "fehler": "La résistance de l'appareil de mesure R_M n'est pas soustraite pour la résistance série."
 },
 "f2.messfehler": {
  "titel": "Mesure correcte en courant et en tension",
  "was": "Deux montages pour déterminer une résistance avec un ampèremètre et un voltmètre; les deux ont une erreur systématique.",
  "formel": "correcte en courant: R_{mess} = R_x + R_{iA}; correcte en tension: R_{mess} = R_x·R_{iV}/(R_x + R_{iV})",
  "verhalten": "La mesure correcte en courant inclut la tension aux bornes de l'ampèremètre. La mesure correcte en tension inclut le courant à travers le voltmètre. L'erreur est faible si R_{iA} ≪ R_x ou R_{iV} ≫ R_x.",
  "einsatz": "Mesurer de grandes résistances en courant et de petites résistances en tension.",
  "fehler": "Pour les petites résistances, le montage correct en courant est choisi – alors la résistance interne de l'ampèremètre domine."
 },
 "f2.ersatzquelle": {
  "titel": "Source de tension équivalente",
  "was": "Tout réseau linéaire à deux bornes peut être remplacé par une source de tension U_0 avec une résistance interne R_i.",
  "formel": "U_0 = tension à vide; R_i = U_0/I_K ou résistance entre les bornes avec sources en court-circuit; I_L = U_0/(R_i + R_L)",
  "verhalten": "Pour chaque charge, le comportement du circuit original et de la source équivalente est identique aux bornes. Cela simplifie les calculs lorsque la charge change.",
  "einsatz": "Diviseur de tension chargé, circuit en pont avec charge, circuits de capteurs.",
  "fehler": "Ne pas court-circuiter les sources de tension lors de la détermination de R_i."
 },
 "f2.ueberlagerung": {
  "titel": "Théorème de superposition",
  "was": "Dans les réseaux linéaires avec plusieurs sources, les effets des sources individuelles s'additionnent.",
  "formel": "I = I' + I'' + …; court-circuiter les sources de tension non actives, ouvrir les sources de courant",
  "verhalten": "On calcule pour chaque source seule un circuit mixte simple et on additionne les courants partiels avec des signes. Cela ne s'applique pas aux puissances, car P dépend quadratiquement du courant.",
  "einsatz": "Réseaux avec deux ou trois sources, composantes continue et alternative dans les amplificateurs.",
  "fehler": "Signes des courants partiels non pris en compte ou puissances superposées."
 },
 "f2.installation": {
  "titel": "Circuit d'installation",
  "was": "Circuit de base pour commuter des luminaires : circuit d'arrêt, en série, inverseur et croisement.",
  "formel": "Circuit d'arrêt : 1 point de commande ; Circuit inverseur : 2 points de commande (2 inverseurs) ; Circuit croisement : n points de commande (2 inverseurs + n − 2 interrupteurs croisés)",
  "verhalten": "Les interrupteurs inverseurs et croisés sélectionnent entre deux conducteurs correspondants. Chaque action sur un point de commande change l'état du luminaire.",
  "einsatz": "Éclairage de pièce, escalier, couloirs avec plusieurs portes, lustres.",
  "fehler": "Interrupteur placé dans le conducteur neutre – alors le luminaire reste sous tension même éteint."
 },
 "f3.konstantstrom": {
  "titel": "Condensateur alimenté par un courant constant",
  "was": "Un condensateur est chargé par une source de courant avec un courant constant.",
  "formel": "Q = I·t; u_C = I·t/C; Anstieg du/dt = I/C",
  "verhalten": "La tension augmente linéairement tant que la source maintient le courant. Il n'y a pas de constante de temps ni de valeur finale.",
  "einsatz": "Générateur en dents de scie, rampe pour la mesure du temps, intégrateur avec amplificateur opérationnel.",
  "fehler": "La fonction exponentielle du circuit RC a été appliquée, alors que le courant est constant."
 },
 "f3.kapazitaeten": {
  "titel": "Condensateurs en série et en parallèle",
  "was": "Plusieurs condensateurs sont regroupés en une capacité équivalente.",
  "formel": "parallèle: C = C_1 + C_2 + …; série: 1/C = 1/C_1 + 1/C_2 + …; série: U_1/U_2 = C_2/C_1",
  "verhalten": "En parallèle, la capacité augmente et donc τ = R·C. En série, elle devient plus petite que la plus petite capacité individuelle. En série, chaque condensateur porte la même charge, le plus petit reçoit la tension la plus élevée.",
  "einsatz": "Augmenter la capacité (parallèle), augmenter la tension nominale (série).",
  "fehler": "Les règles des résistances sont appliquées – pour les condensateurs, c'est l'inverse."
 },
 "f3.umladen": {
  "titel": "Transfert de charge entre condensateurs",
  "was": "Un condensateur chargé cède sa charge à un autre à travers une résistance.",
  "formel": "Charge conservée: U_{end} = (C_1·U_1 + C_2·U_2)/(C_1 + C_2); τ = R·C_1·C_2/(C_1 + C_2)",
  "verhalten": "L'équilibrage s'arrête quand les tensions sont égales. Avec des capacités identiques, la moitié de l'énergie est dissipée dans la résistance, indépendamment de sa valeur.",
  "einsatz": "Pompe de charge, circuit échantillonneur-bloqueur, explication des pics de courant à la mise sous tension.",
  "fehler": "Conservation de l'énergie au lieu de la charge appliquée."
 },
 "f3.energie": {
  "titel": "Énergie dans un condensateur et une bobine",
  "was": "Le condensateur et la bobine stockent l'énergie dans le champ électrique ou magnétique.",
  "formel": "W_C = ½·C·U²; W_L = ½·L·I²",
  "verhalten": "L'énergie augmente avec le carré de la tension ou du courant. Le condensateur la conserve après la coupure. La bobine doit la restituer via un circuit de roue libre.",
  "einsatz": "Appareil photo flash, condensateur tampon, bobine d'allumage, alimentation à découpage.",
  "fehler": "Oublier le facteur ½ ou calculer W = C·U au lieu de ½·C·U²."
 },
 "f3.integrierglied": {
  "titel": "Élément intégrateur (filtre passe-bas RC)",
  "was": "Élément RC avec prise au condensateur, dont la constante de temps est grande par rapport à la période.",
  "formel": "τ = R·C ≫ T; u_C ≈ valeur moyenne de u_e; fluctuation crête-à-crête ≈ Û·T/(4τ) pour un rapport cyclique de 0,5 et un rectangle 0 … Û",
  "verhalten": "Le condensateur suit à peine les sauts rapides et forme la valeur moyenne. Un rectangle devient un triangle plat.",
  "einsatz": "Filtrage de signaux PWM, formation de la valeur moyenne, suppression des perturbations.",
  "fehler": "τ trop petit choisi – alors le rectangle reste presque inchangé visible."
 },
 "f3.differenzierglied": {
  "titel": "Élément différentiateur (passe-haut RC)",
  "was": "Élément RC avec prise sur la résistance, dont la constante de temps est petite par rapport à la période.",
  "formel": "τ = R·C ≪ T/2; u_R ≈ τ·du_e/dt; après chaque front u_R = ±Û·e^{−t/τ}",
  "verhalten": "Seules les variations du signal d'entrée passent. À chaque front, une impulsion apparaît. La composante continue reste au condensateur.",
  "einsatz": "Détection de fronts, impulsions de déclenchement, condensateur de couplage pour séparer la composante continue.",
  "fehler": "Sortie prise au condensateur au lieu de la résistance."
 },
 "f3.daempfung": {
  "titel": "Amortissement du circuit oscillant en série",
  "was": "La résistance dans le circuit RLC décide si le processus de commutation oscille ou non.",
  "formel": "δ = R/(2L); ω_0 = 1/√(L·C); Cas limite R = 2·√(L/C); δ < ω_0 oscillant, δ > ω_0 cas de glissement",
  "verhalten": "Dans le cas limite, la valeur finale est atteinte le plus rapidement sans dépassement. Un amortissement plus important ralentit le processus.",
  "einsatz": "Appareils de mesure, boucles de régulation, amortissement de filtres et de lignes.",
  "fehler": "On suppose qu'un amortissement plus important est toujours plus rapide."
 },
 "f4.frequenz": {
  "titel": "Dépendance de la fréquence des réactances",
  "was": "Bobine et condensateur changent leur réactance avec la fréquence, la résistance ne change pas.",
  "formel": "X_L = 2·π·f·L (proportional à f); X_C = 1/(2·π·f·C) (inversement proportional à f)",
  "verhalten": "Fréquence double double X_L et divise X_C par deux. En courant continu (f = 0) la bobine idéale est un court-circuit, le condensateur une interruption.",
  "einsatz": "Filtres, séparateurs de fréquences, selfs contre les perturbations, filtrage.",
  "fehler": "Pour X_C multiplié par f au lieu de divisé."
 },
 "f4.blindschaltung": {
  "titel": "Bobines et condensateurs en montage série et parallèle",
  "was": "Des impédances réactives de même type en série ou en parallèle peuvent être combinées comme des résistances.",
  "formel": "Bobines: série L = L_1 + L_2, parallèle 1/L = 1/L_1 + 1/L_2; Condensateurs: parallèle C = C_1 + C_2, série 1/C = 1/C_1 + 1/C_2",
  "verhalten": "Comme toutes les tensions partielles et courants partiels sont en phase, leurs valeurs s'additionnent directement. Dans le diviseur de tension capacitif, le plus petit condensateur reçoit la plus grande tension.",
  "einsatz": "Adapter la capacité ou l'inductance, diviseur de tension capacitif dans les appareils de mesure.",
  "fehler": "Appliquer la règle des résistances aux condensateurs."
 },
 "f4.realerkondensator": {
  "titel": "Condensateur réel",
  "was": "Un condensateur réel a des pertes dans le diélectrique, représentées par une résistance en parallèle.",
  "formel": "tan δ = I_R/I_C = X_C/R_p; δ = 90° − |φ|",
  "verhalten": "Le courant est en avance de moins de 90°. Le condensateur chauffe. De bons condensateurs ont tan δ nettement inférieur à 0,01.",
  "einsatz": "Sélection de condensateurs pour la compensation, les filtres et les hautes fréquences.",
  "fehler": "Angle de perte δ confondu avec l'angle de phase φ."
 },
 "f4.messbruecke": {
  "titel": "Pont de mesure en courant alternatif",
  "was": "Circuit en pont avec tension alternative pour comparer des capacités ou des inductances.",
  "formel": "Équilibrage : Z_1/Z_2 = Z_3/Z_4 (valeur et phase) ; capacitif : C_x = C_N · R_1/R_2",
  "verhalten": "À l'équilibrage, le nullindikator indique zéro, indépendamment de la tension. Si les deux côtés sont de même type, l'équilibrage ne dépend pas de la fréquence.",
  "einsatz": "Mesure de la capacité et du facteur de perte, évaluation des capteurs.",
  "fehler": "Seules les valeurs ont été équilibrées, bien que les phases doivent aussi correspondre."
 },
 "f4.parallelresonanz": {
  "titel": "Résonance parallèle",
  "was": "Bobine et condensateur en parallèle; à la fréquence de résonance, leurs courants réactifs s'annulent.",
  "formel": "f_0 = 1/(2·π·√(L·C)); à f_0: I = I_R (plus petit courant de réseau); amplification du courant Q = R/X_0 avec X_0 = √(L/C)",
  "verhalten": "Le circuit agit à f_0 comme une grande résistance active, la bobine et le condensateur conduisent un multiple du courant de réseau. En dessous de f_0, il est inductif, au-dessus, capacitif.",
  "einsatz": "Circuit bouchon dans les récepteurs, circuit oscillant dans les oscillateurs, technique de télécommande.",
  "fehler": "On suppose que, à la résonance, le courant est aussi grand que lors de la résonance en série."
 },
 "f4.filter": {
  "titel": "Filtre passe-bas et passe-haut",
  "was": "Diviseur de tension composé d'une résistance et d'une réactance, qui atténue les hautes fréquences (passe-bas) ou les basses fréquences (passe-haut).",
  "formel": "RC: f_g = 1/(2·π·R·C); RL: f_g = R/(2·π·L); à f_g: U_a/U_e = 1/√2 = 0,707 (−3 dB), φ = ∓45°",
  "verhalten": "En dessous de f_g, le passe-bas laisse passer presque tout, au-dessus la tension de sortie diminue avec la fréquence; l'inverse pour le passe-haut. À la fréquence de coupure, la réactance est égale à R.",
  "einsatz": "Suppression des perturbations, filtre de fréquences dans les haut-parleurs, filtrage, coupleur.",
  "fehler": "Sortie prélevée sur le mauvais composant – Passe-bas RC: au condensateur, passe-bas RL: à la résistance."
 },
 "f4.bandpass": {
  "titel": "Passe-bande",
  "was": "Circuit résonant en série avec sortie sur la résistance : ne laisse passer que les fréquences autour de f_0.",
  "formel": "f_0 = 1/(2·π·√(L·C)); Güte Q = X_0/R; Bandbreite B = f_0/Q = f_o − f_u; an f_u und f_o: U_a/U_e = 0,707",
  "verhalten": "À f_0, la tension de sortie atteint la tension d'entrée. Plus la qualité est grande, plus la bande est étroite.",
  "einsatz": "Sélection de station radio, filtre de fréquence audio, technique de mesure.",
  "fehler": "Confusion entre la bande passante et la fréquence de coupure ou calcul de Q = R/X_0 au lieu de X_0/R."
 },
 "f4.leuchtstofflampe": {
  "titel": "Lampe fluorescente avec ballast",
  "was": "Lampe à décharge dans le gaz, dont le courant est limité par une bobine en amont.",
  "formel": "Ersatz: R_{La} in Reihe mit R_D und L; U = √((U_{La} + U_{RD})² + U_L²); cos φ ≈ 0,5 … 0,6",
  "verhalten": "La bobine absorbe une grande partie de la tension sous forme de tension réactive. Sans compensation, le facteur de puissance est faible.",
  "einsatz": "Tubes fluorescents avec ballast conventionnel, explication de la compensation.",
  "fehler": "Tension de la lampe et de la bobine additionnées algébriquement."
 },
 "f4.phasenschieber": {
  "titel": "RC-Phasenschieber",
  "was": "Montage qui déphase une tension alternative de même amplitude d'un angle réglable.",
  "formel": "Pont de R–C et C–R : |U_a| = |U_e|; déphasage 2·arctan(ω·R·C); pour X_C = R exactement 90°",
  "verhalten": "Avec R ou f, l'angle peut être réglé entre 0° et 180°. L'amplitude reste constante.",
  "einsatz": "Phase auxiliaire pour moteurs à courant alternatif, oscillateurs, commande de découpage de phase.",
  "fehler": "La tension de sortie mesurée par rapport à la masse au lieu entre les deux points milieux."
 },
 "f4.ueberlagerung": {
  "titel": "Superposition des tensions alternatives",
  "was": "Les tensions alternatives de même fréquence s'additionnent avec leurs positions de phase sous forme de phaseurs.",
  "formel": "U = |U_1 + U_2| = √(U_1² + U_2² + 2·U_1·U_2·cos Δφ); 90°: U = √2·U_1 pour des valeurs égales",
  "verhalten": "Seulement pour une même phase, la somme est la somme des valeurs. À 120°, deux tensions de 230 V donnent la tension composée de 400 V.",
  "einsatz": "Réseau de courant triphasé, montage en série de bobines, diagrammes de Fresnel.",
  "fehler": "Valeurs efficaces additionnées simplement, sans tenir compte de la position de phase."
 },
 "f5.kompensation": {
  "titel": "Batterie de condensateurs (compensation)",
  "was": "Trois condensateurs identiques en triangle ou en étoile, en parallèle avec un récepteur inductif.",
  "formel": "Q_C = P · (tan φ_1 − tan φ_2); Δ: C = Q_C/(3 · ω · U_L²); Y: C = Q_C/(3 · ω · U_Str²) = 3 · C_Δ",
  "verhalten": "Les condensateurs fournissent la puissance réactive sur place; le courant de ligne diminue, le courant du récepteur reste constant.",
  "einsatz": "Compensation de la puissance réactive des moteurs et des installations, réduction des pertes de ligne et de la puissance réactive.",
  "fehler": "En étoile, utiliser la capacité pour le triangle: la batterie ne fournit alors qu'un tiers de la puissance réactive."
 },
 "f5.drehfeld": {
  "titel": "Champ tournant et séquence de phase",
  "was": "L'ordre dans lequel les trois tensions de phase atteignent leur valeur maximale détermine le sens de rotation du champ tournant.",
  "formel": "Champ tournant à droite: L1 → L2 → L3 (chaque 120° ou 6,67 ms à 50 Hz)",
  "verhalten": "L'échange de deux conducteurs de phase quelconques inverse la séquence de phase; le déplacement cyclique des trois ne change rien.",
  "einsatz": "Sens de rotation des moteurs, vérification des prises de courant triphasé avec l'indicateur de champ tournant.",
  "fehler": "Échanger les trois conducteurs et s'attendre à une inversion."
 },
 "f5.strangbruch": {
  "titel": "Strangbruch",
  "was": "Un conducteur de phase de la charge est interrompu, par exemple une résistance de chauffage grillée; les câbles d'alimentation sont intacts.",
  "formel": "Dreieck: P = 2/3 · P_normal; Stern mit N: P = 2/3 · P_normal, I_N = I_Str",
  "verhalten": "Dans le couplage triangle et dans le couplage étoile avec neutre, les autres conducteurs de phase restent à leur tension.",
  "einsatz": "Recherche de pannes sur les chauffages et les moteurs.",
  "fehler": "Confondre un strangbruch et un conducteur de phase rompu: Dans le couplage triangle, une coupure de conducteur de phase laisse plus de puissance."
 },
 "f5.einphasen": {
  "titel": "Récepteur monophasé dans un réseau triphasé",
  "was": "Les récepteurs avec deux bornes sont connectés entre le conducteur de phase et le neutre (230 V) ou entre deux conducteurs de phase (400 V).",
  "formel": "P_LL/P_LN = (U_L/U_Str)² = 3",
  "verhalten": "Un appareil 230 V connecté à 400 V absorbe trois fois la puissance et est détruit.",
  "einsatz": "Installation domestique, appareils de chauffage avec niveaux de puissance, chauffe-eau instantané.",
  "fehler": "La puissance est calculée avec √3 au lieu de 3 : P croît avec le carré de la tension."
 },
 "f5.leistungsmessung": {
  "titel": "Mesure de puissance dans un réseau triphasé",
  "was": "Wattmètre avec chemin de courant dans le conducteur de phase et chemin de tension contre N ou contre un autre conducteur de phase.",
  "formel": "Trois wattmètres: P = P1 + P2 + P3; symétrique: P = 3 · P1; Aron: P = P1 + P2",
  "verhalten": "Dans le montage Aron, un wattmètre affiche une valeur négative si cos φ < 0,5.",
  "einsatz": "Trois wattmètres pour les réseaux avec N, montage Aron pour les réseaux sans N.",
  "fehler": "Utiliser le montage Aron dans un réseau avec un conducteur neutre chargé."
 },
 "f5.spannungsfall": {
  "titel": "Chute de tension sur les lignes de courant triphasé",
  "was": "La résistance de la ligne d'alimentation réduit la tension à la charge et provoque des pertes.",
  "formel": "symétrique: ΔU_Str = I · R_L; P_V = 3 · I² · R_L",
  "verhalten": "Un courant double signifie quatre fois les pertes de ligne.",
  "einsatz": "Dimensionnement des sections de ligne, justification des hautes tensions de transmission.",
  "fehler": "Calculer la chute de tension du conducteur neutre en charge symétrique: il ne conduit pas de courant."
 },
 "f6.spartrafo": {
  "titel": "Transformateur de séparation",
  "was": "Transformateur avec une seule bobine et une prise; entrée et sortie sont connectées de manière conductrice.",
  "formel": "U_1/U_2 = N1/N2; Puissance de construction S_B = S · (1 − U_2/U_1)",
  "verhalten": "Dans la partie commune de la bobine, seul le courant différentiel entre l'entrée et la sortie circule; le reste de la puissance circule de manière conductrice.",
  "einsatz": "Transformateurs de réglage, adaptation de tensions de réseau avec une petite différence, transformateurs de démarrage.",
  "fehler": "L'utiliser comme transformateur d'isolement ou de sécurité: il n'y a pas de séparation galvanique."
 },
 "f6.trafoMitte": {
  "titel": "Transformateur avec prise médiane",
  "was": "Deux enroulements secondaires identiques en série; le point commun est sorti comme troisième borne.",
  "formel": "U_s1,m = U_m,s2 = U_1 · N2/N1; U_s1,s2 = 2 · U_1 · N2/N1; I_m = I_unten − I_oben",
  "verhalten": "En cas de charge égale des deux moitiés, le conducteur médian est sans courant.",
  "einsatz": "Blocs d'alimentation avec tension symétrique (±12 V), redresseur à point milieu.",
  "fehler": "Confondre la tension entre les extrémités avec la tension d'une moitié."
 },
 "f6.drehstromtrafo": {
  "titel": "Transformateur triphasé",
  "was": "Trois paires d'enroulements sur trois branches; primaire et secondaire en étoile (Y, y), triangle (D, d) ou zigzag.",
  "formel": "Kennzahl · 30° = déphasage U_1N → U_2N; Dy: U_1L/U_2L = √3 · N1/N2",
  "verhalten": "Avec Yy0, les tensions primaire et secondaire sont en phase. Avec Dy5, la tension secondaire est en retard de 150°.",
  "einsatz": "Transformateurs de réseau local (souvent Dy5), transformateurs de couplage de centrale et de réseau.",
  "fehler": "Brancher en parallèle des transformateurs de Kennzahl différente: des courants de compensation très élevés circulent."
 },
 "f6.wirkungsgrad": {
  "titel": "Rendement du transformateur",
  "was": "Rapport de la puissance active fournie à la puissance active absorbée; les pertes sont les pertes fer et cuivre.",
  "formel": "η = P_2/(P_2 + P_Fe + P_Cu); P_Cu ~ (Last)², P_Fe ≈ konstant",
  "verhalten": "Le rendement est maximal lorsque les pertes cuivre et fer sont de même grandeur.",
  "einsatz": "Conception des transformateurs de réseau, qui fonctionnent souvent en charge partielle.",
  "fehler": "Supposer que le rendement est toujours optimal à pleine charge."
 },
 "f6.spannungsaenderung": {
  "titel": "Changement de tension sous charge",
  "was": "Différence entre la tension à vide et la tension sous charge, causée par la résistance de l'enroulement et l'inductance de fuite.",
  "formel": "ΔU ≈ I · (R_k · cos φ + X_k · sin φ) (sur un côté)",
  "verhalten": "Avec une charge inductive, la tension baisse fortement. Avec une charge capacitive, elle peut dépasser la valeur à vide.",
  "einsatz": "Dimensionnement des transformateurs et des réseaux, compensation de la puissance réactive.",
  "fehler": "Ne tenir compte que de la résistance de l'enroulement et oublier la dispersion."
 },
 "f6.parallelbetrieb": {
  "titel": "Fonctionnement en parallèle de transformateurs",
  "was": "Plusieurs transformateurs alimentent ensemble la même barre omnibus.",
  "formel": "Conditions : même rapport de transformation, même coefficient, valeurs similaires de u_k (écart ≤ 10 %), rapport de puissance ≤ 3 : 1",
  "verhalten": "La charge se répartit inversement aux tensions de court-circuit.",
  "einsatz": "Augmentation de la puissance d'une station, réserve en cas de panne d'un transformateur.",
  "fehler": "Brancher en parallèle des transformateurs avec des rapports de transformation différents : déjà en marche à vide, un courant d'équilibrage circule."
 },
 "f6.energieuebertragung": {
  "titel": "Transmission d'énergie avec haute tension",
  "was": "La tension est augmentée pour le transport et réduite chez le consommateur.",
  "formel": "P_V = I² · R_L; à puissance égale I ~ 1/U → P_V ~ 1/U²",
  "verhalten": "Une tension dix fois plus élevée signifie un centième des pertes de ligne.",
  "einsatz": "Réseaux de transmission et de distribution (380 kV, 220 kV, 65 kV, 20 kV, 400 V).",
  "fehler": "Calculer les pertes avec U²/R_L : c'est la chute de tension sur la ligne qui compte, pas la tension du réseau."
 },
 "f6.messwandler": {
  "titel": "Messwandler",
  "was": "Transformateurs qui convertissent de grands courants ou de hautes tensions en valeurs mesurables (5 A, 1 A ou 100 V) et les isolent.",
  "formel": "Transformateur de courant: I_2 = I_1 · N1/N2; Transformateur de tension: U_2 = U_1 · N2/N1",
  "verhalten": "Le transformateur de courant fonctionne presque en court-circuit, le transformateur de tension presque en marche à vide.",
  "einsatz": "Compteurs et dispositifs de protection dans les installations moyenne et haute tension, mesure de grands courants.",
  "fehler": "Laisser le secondaire d'un transformateur de courant ouvert: Des tensions dangereusement élevées se produisent."
 },
 "f6.trenntrafo": {
  "titel": "Transformateur d'isolement (séparation de protection)",
  "was": "Transformateur avec ü = 1 et isolation renforcée ; le circuit secondaire n'a pas de liaison avec la terre.",
  "formel": "U_2 = U_1; courant de contact en cas de toucher d'un conducteur: I_K ≈ 0",
  "verhalten": "En touchant un conducteur secondaire, aucun circuit de courant ne se ferme par la terre.",
  "einsatz": "Travaux dans des espaces conducteurs étroits, prises de rasage, bancs de test.",
  "fehler": "Brancher plusieurs appareils : en cas de deux défauts sur différents conducteurs, la protection est annulée."
 },
 "f7.begrenzer": {
  "titel": "Limiteur et circuit de clippage",
  "was": "Les diodes coupent une tension alternative à partir d'un seuil (limiteur) ou la décalent d'une composante continue (circuit de clippage).",
  "formel": "Limite simple: U_F; avec des diodes Z opposées: ±(U_Z + U_F); Clippage: U_m ≈ ±(Û − U_F)",
  "verhalten": "En dessous du seuil, le signal reste inchangé. Au-dessus, la diode prend en charge le courant via la résistance de série.",
  "einsatz": "Protection des entrées de mesure et des entrées logiques, adaptation des niveaux de signaux.",
  "fehler": "Sans résistance de série, un courant illimité circule dans le cas du limiteur. Pour le circuit de clippage, R_L · C doit être grand par rapport à la période."
 },
 "f7.verdoppler": {
  "titel": "Doubleur de tension",
  "was": "Montage en série d'un circuit de limitation et d'un redresseur de crête fournit presque le double de la tension de crête.",
  "formel": "U_a ≈ 2 · Û − 2 · U_F − I / (f · C)",
  "verhalten": "En marche à vide, la tension atteint 2 · Û ; sous charge, la tension baisse nettement et l'ondulation augmente.",
  "einsatz": "Haute tension avec faibles courants : tubes cathodiques, ionisateurs, cascades dans les appareils de test.",
  "fehler": "Inadapté pour les courants de charge élevés. Les condensateurs doivent supporter la tension de sortie totale."
 },
 "f7.netzteil": {
  "titel": "Netzteil",
  "was": "Transformateur, redresseur, condensateur de charge et stabilisation génèrent une tension continue fixe à partir de la tension du réseau.",
  "formel": "Û_d = √2 · U_2 − 2 · U_F; ΔU ≈ I / (2 · f · C); R_V = (U_C − U_Z) / (I_L + I_Z,min)",
  "verhalten": "Le condensateur comble les intervalles entre les crêtes. La diode Z élimine le reste de l'ondulation.",
  "einsatz": "Alimentation d'électronique, chargeurs, alimentations de laboratoire (avec régulateur série).",
  "fehler": "Un condensateur de charge trop petit fait chuter la tension en dessous de U_Z. La diode Z est le plus sollicitée en marche à vide."
 },
 "f7.kippstufe": {
  "titel": "Étape de basculement",
  "was": "Deux transistors qui s'allument et s'éteignent mutuellement; astable (oscille librement) ou bistable (stocke).",
  "formel": "astable: t = ln 2 · R_B · C ≈ 0,69 · R_B · C par demi-période; f = 1 / (t_1 + t_2)",
  "verhalten": "Un transistor conduit toujours, l'autre est bloqué; le condensateur détermine quand la commutation se produit.",
  "einsatz": "Clignotants, horloges, générateurs de sons simples, mémoires (bistable).",
  "fehler": "Avec des composants identiques et sans déclenchement, le circuit peut rester bloqué dans le modèle. La base devient négative lors de la commutation."
 },
 "f7.verstaerker": {
  "titel": "Circuit amplificateur à transistor",
  "was": "Le transistor fonctionne en zone active. Un point de fonctionnement défini par un diviseur de tension de base et une résistance d'émetteur fixe les grandeurs de repos.",
  "formel": "Circuit émetteur: V ≈ −R_C / R_E; Circuit collecteur: V ≈ 1, U_E = U_B − 0,7 V",
  "verhalten": "Le circuit émetteur amplifie et inverse la phase de 180°. Le circuit collecteur amplifie uniquement le courant.",
  "einsatz": "Préamplificateurs, convertisseurs d'impédance, étages de commande.",
  "fehler": "Si le point de fonctionnement n'est pas au milieu, le signal est coupé d'un côté. Les condensateurs de couplage séparent la composante continue."
 },
 "f7.konstantstrom": {
  "titel": "Source de courant constant et miroir de courant",
  "was": "Circuit à transistors qui règle un courant indépendamment de la résistance de charge.",
  "formel": "Source de courant constant: I ≈ (U_Z − U_BE) / R_E; Miroir de courant: I_2 = I_ref · B / (B + 2)",
  "verhalten": "Tant que le transistor n'est pas en saturation, le courant reste presque constant.",
  "einsatz": "Alimentation de LED, circuits de charge, réglage du point de fonctionnement dans les circuits intégrés.",
  "fehler": "Une résistance de charge trop grande pousse le transistor en saturation, ce qui réduit le courant. Pour le miroir de courant, les deux transistors doivent avoir la même température."
 },
 "f7.hbruecke": {
  "titel": "Pont en H",
  "was": "Quatre interrupteurs (MOSFETs) dans deux demi-ponts appliquent une charge sélectivement dans un sens ou dans l'autre à l'alimentation.",
  "formel": "u_Last = ±U; Onduleur avec rectangle: U_eff = U",
  "verhalten": "Les interrupteurs conducteurs en diagonale déterminent le sens du courant; les diodes d'inversion continuent le courant de la bobine lors de la commutation.",
  "einsatz": "Inversion du sens de rotation des moteurs à courant continu, onduleurs, amplificateurs de commutation.",
  "fehler": "Si les deux interrupteurs d'un demi-pont conduisent simultanément, un court-circuit (court-circuit du pont) se produit. C'est pourquoi une temporisation est nécessaire lors de la commutation."
 },
 "f7.hochsetzsteller": {
  "titel": "Hauteur élévateur",
  "was": "Régulateur de commutation qui élève une tension continue avec une bobine, un interrupteur et une diode.",
  "formel": "U_a = U / (1 − D) − U_F; I_L = I_a / (1 − D)",
  "verhalten": "Pendant la phase de conduction, la bobine stocke de l'énergie. Pendant la phase de blocage, elle la restitue en plus de la tension d'entrée à la sortie.",
  "einsatz": "Appareils à batterie, pilotes LED, convertisseurs solaires, correction du facteur de puissance.",
  "fehler": "Sans charge, la tension de sortie augmente continuellement. Des rapports cycliques proches de 1 entraînent des courants de bobine très élevés."
 },
 "f7.phasenanschnitt": {
  "titel": "Phasenanschnittsteuerung",
  "was": "Un thyristor est amorcé à chaque demi-onde seulement à l'angle d'amorçage α. La charge ne reçoit que le reste de la demi-onde.",
  "formel": "U_d = √2 · U / (2π) · (1 + cos α); U_eff = Û · √((π − α + sin 2α / 2) / (4π))",
  "verhalten": "Plus α est grand, plus les valeurs moyennes et efficaces sont petites. Le thyristor s'éteint de lui-même au passage par zéro.",
  "einsatz": "Variateurs de lumière, variateurs de vitesse pour moteurs universels, redresseurs commandés.",
  "fehler": "Le saut de tension abrupt génère des harmoniques et des interférences radio. Avec une charge inductive, une diode de roue libre est nécessaire."
 },
 "f7.schmitt": {
  "titel": "Trigger de Schmitt",
  "was": "Comparateur avec rétroaction positive qui s'allume et s'éteint à deux seuils différents.",
  "formel": "Seuils: ±U_B · R_2 / (R_1 + R_2); Hystérésis = différence des seuils",
  "verhalten": "La sortie bascule seulement lorsque le signal d'entrée dépasse l'autre seuil.",
  "einsatz": "Antirebond, préparation de signaux de capteurs bruyants, régulateur à deux positions.",
  "fehler": "Une hystérésis trop petite fait osciller la sortie en cas de perturbations, une hystérésis trop grande rend le circuit lent."
 },
 "f7.opv_rechnen": {
  "titel": "Circuit de calcul avec OPV",
  "was": "Avec des résistances à la masse virtuelle, l'OPV additionne, soustrait ou convertit des courants en tensions.",
  "formel": "Sommateur: U_a = −R_f · (U_1/R_1 + U_2/R_2); Différence: U_a = R_2/R_1 · (U_2 − U_1); Convertisseur I-U: U_a = −I · R_f",
  "verhalten": "Les courants dans l'entrée négative s'additionnent et s'écoulent via la résistance de rétroaction.",
  "einsatz": "Tables de mixage, amplificateurs de mesure pour ponts, photodiodes et capteurs de courant.",
  "fehler": "Pour l'amplificateur différentiel, les rapports de résistance doivent être exactement égaux. La sortie reste dans ±U_B."
 },
 "f7.opv_filter": {
  "titel": "Intégrateur et filtres actifs",
  "was": "Un condensateur dans la rétroaction rend l'amplification dépendante de la fréquence.",
  "formel": "Intégrateur: u_a = −1 / (R · C) · ∫u_e dt; Passe-bas: f_g = 1 / (2π · R_2 · C), V = −(R_2 / R_1) / √(1 + (f / f_g)²)",
  "verhalten": "Les hautes fréquences sont atténuées; un rectangle devient un triangle.",
  "einsatz": "Filtres de signal, convertisseurs analogique-numérique, régulateurs avec composante I, générateurs de fonctions.",
  "fehler": "Sans résistance en parallèle avec le condensateur, l'intégrateur sature par de petites composantes continues."
 },
 "f8.Niveauschalter": {
  "titel": "Niveauschalter (Schwimmerschalter)",
  "was": "Capteur qui signale un niveau de liquide; un flotteur actionne le contact (lettre de code B).",
  "formel": "–",
  "verhalten": "Le contact commute dès que le niveau de remplissage dépasse ou passe en dessous de la hauteur d'installation; ici par clic.",
  "einsatz": "Commande de pompes et de réservoirs avec point de commutation supérieur et inférieur.",
  "fehler": "Un seul point de commutation fait démarrer et arrêter la pompe en permanence; donc deux niveauschalter et un contact de maintien."
 },
 "f8.Druckschalter": {
  "titel": "Interrupteur de pression (Manostat)",
  "was": "Capteur qui commute son contact lorsqu'une pression réglée est atteinte (lettre caractéristique B).",
  "formel": "Point de commutation p_{aus} > Point de retour p_{ein} (différence de commutation)",
  "verhalten": "Câblé en contact à ouverture, il coupe à la pression maximale et se referme lorsque la pression baisse ; ici par clic.",
  "einsatz": "Compresseurs, pompes à eau domestiques, groupes hydrauliques.",
  "fehler": "Contact à ouverture et à fermeture confondus : Le compresseur ne fonctionne que lorsque le réservoir est plein."
 },
 "f8.Thermostat": {
  "titel": "Thermostat (Temperaturschalter)",
  "was": "Capteur qui commute son contact à une température réglée (lettre caractéristique B).",
  "formel": "ϑ_{ist} ≥ ϑ_{soll} → Contact commute",
  "verhalten": "En tant qu'ouverture, il coupe à la température de consigne. En tant que fermeture, il signale la surchauffe; ici par clic.",
  "einsatz": "Chauffages, protection des enroulements de moteurs, indicateurs de défaut.",
  "fehler": "Le thermostat ne commute que de petits courants de commande; la puissance de chauffage doit être gérée par un contacteur de puissance."
 },
 "f8.Wahlschalter": {
  "titel": "Sélecteur manuel/automatique",
  "was": "Commutateur à maintien qui bascule entre deux modes de fonctionnement; position de repos manuel (H), actionné automatique (A).",
  "formel": "Manuel: c–nc fermé; Automatique: c–no fermé",
  "verhalten": "Un seul mode de fonctionnement est toujours actif; la position reste jusqu'à l'action suivante.",
  "einsatz": "Pompes, ventilations, installations de transport avec fonctionnement manuel pour maintenance et fonctionnement automatique via capteurs.",
  "fehler": "Arrêt d'urgence et protection moteur doivent agir dans les deux positions; ils doivent être placés avant le sélecteur."
 },
 "f8.Hupe": {
  "titel": "Hupe (alerte sonore)",
  "was": "Émet un signal sonore d'avertissement, par exemple en cas de panne ou avant le démarrage d'une machine (lettre caractéristique P).",
  "formel": "P = U² / R, R = U_n² / P_n",
  "verhalten": "Sonne tant qu'une tension est appliquée.",
  "einsatz": "Signalisations de panne avec accusé de réception, avertissement de démarrage sur les convoyeurs.",
  "fehler": "Sans accusé de réception, la sirène sonne jusqu'à la résolution de la panne et est souvent simplement déconnectée."
 },
 "f8.Widerstand3": {
  "titel": "Résistance triphasée",
  "was": "Trois résistances identiques, chacune dans un conducteur de phase : résistance de démarrage ou résistances de chauffage.",
  "formel": "Démarrage : Z = √((R_V + R)² + X_L²) ; Chauffage en étoile : P = 3 · U_{LN}² / R",
  "verhalten": "Dans le démarreur, il limite le courant et est progressivement court-circuité par des contacts de contacteur.",
  "einsatz": "Démarreurs pour moteurs à bagues et à cage d'écureuil, chauffages électriques.",
  "fehler": "Si la résistance de démarrage reste branchée en fonctionnement, elle chauffe et le moteur reçoit trop peu de tension."
 },
 "f8.Fehler": {
  "titel": "Point de défaut",
  "was": "Composant d'exercice: crée un court-circuit via une petite résistance ou interrompt un conducteur par clic.",
  "formel": "Court-circuit: I = U / R_{défaut}",
  "verhalten": "Montre comment les fusibles, la protection moteur et la protection de commande réagissent aux défauts.",
  "einsatz": "Recherche de défauts et mesures de protection en cours d'enseignement.",
  "fehler": "Pas un composant réel: il représente un défaut d'isolation ou un fusible grillé."
 },
 "f8.Grundschaltungen": {
  "titel": "Combinaisons avec contacts",
  "was": "Montage en série de contacts donne ET, montage en parallèle OU, un contact à ouverture la négation (NON).",
  "formel": "ET: K = S1 · S2; OU: K = S1 + S2; NON: K = S1 comme contact à ouverture",
  "verhalten": "Le chemin du courant est fermé si la combinaison est remplie.",
  "einsatz": "Base de chaque commande, par exemple autorisations et commande de plusieurs endroits.",
  "fehler": "Boutons-poussoirs d'arrêt appartiennent en série (ET), boutons-poussoirs de marche en parallèle (OU)."
 },
 "f8.Folgesteuerung": {
  "titel": "Folgeschaltung",
  "was": "Un contacteur ne peut être enclenché que si un autre est déjà activé; le contact à fermeture du précédent est dans le circuit.",
  "formel": "Q2 = Q1 · (S2 + Q2) · S0",
  "verhalten": "Si le précédent se désactive, tous les contacteurs suivants se désactivent aussi.",
  "einsatz": "Bandes transporteuses, pompe avec ventilateur, installations avec ordre d'enclenchement imposé.",
  "fehler": "La désactivation dans l'ordre inverse nécessite un contact à fermeture supplémentaire en parallèle avec le bouton d'arrêt."
 },
 "f8.Taktgeber": {
  "titel": "Blink- et horloge",
  "was": "Relais temporisés qui s'allument et s'éteignent mutuellement ou automatiquement génèrent une horloge régulière.",
  "formel": "Durée de période T_{ges} = T_{ein} + T_{aus}; f = 1 / T_{ges}",
  "verhalten": "La durée d'éclairage et la pause sont déterminées par les temps de retard.",
  "einsatz": "Clignotants d'avertissement, fonctionnement cyclique, commande par intervalles.",
  "fehler": "Un relais temporisé qui s'éteint automatiquement ne produit qu'une très courte impulsion; pour des temps d'allumage et d'extinction égaux, il faut un télérupteur ou un deuxième relais temporisé."
 },
 "f8.Zweihand": {
  "titel": "Commande à deux mains",
  "was": "Un mouvement dangereux ne démarre que si les deux mains appuient simultanément chacune sur un bouton-poussoir.",
  "formel": "Q1 = S1 · S2 · (fenêtre temporelle ouverte + Q1)",
  "verhalten": "Les deux boutons-poussoirs doivent être enfoncés dans un délai d'environ 0,5 s; si l'un est relâché, le mouvement s'arrête.",
  "einsatz": "Presses, machines à estamper, machines de coupe.",
  "fehler": "Sans fenêtre temporelle, un bouton-poussoir pourrait être bloqué et utilisé avec une seule main; les appareils réels sont conçus avec deux canaux."
 },
 "f8.Wischer": {
  "titel": "Circuit de balayage",
  "was": "Un contact commute seulement pendant une courte durée, réglable, lors de la mise sous tension ou hors tension (balayage à la mise sous tension, balayage à la coupure).",
  "formel": "Durée d'impulsion = T du relais temporisé",
  "verhalten": "Balayage à la mise sous tension : contact à ouverture retardé d'un relais à enclenchement retardé ; balayage à la coupure : relais à déclenchement retardé avec contact à ouverture d'un relais auxiliaire.",
  "einsatz": "Impulsions de démarrage courtes, post-lubrification, processus de rinçage.",
  "fehler": "Si la bobine est mise hors tension avant la fin de T, l'impulsion se termine également plus tôt."
 },
 "f8.Schrittkette": {
  "titel": "Chaîne de pas",
  "was": "Commande séquentielle où un seul pas est actif à la fois; chaque pas est une mémoire (contacteur auxiliaire avec auto-maintien).",
  "formel": "Pas n = (Pas n−1 · Condition + Pas n) · NON Pas n+1",
  "verhalten": "Un nouveau pas ne s'active qu'à partir du précédent et l'efface; ainsi l'ordre est conservé.",
  "einsatz": "Séquences de traitement, feux de circulation, guirlandes lumineuses, étape préliminaire à GRAFCET et automate programmable.",
  "fehler": "Si l'effacement du pas précédent est omis, plusieurs pas sont actifs simultanément."
 },
 "f8.Quittierung": {
  "titel": "Circuit de quittance",
  "was": "Une perturbation est signalée par une lampe et une sirène; l'opérateur quitte avec un bouton-poussoir et éteint ainsi la sirène.",
  "formel": "Avertisseur = défaut · K̅; K = (S_{acq} + K) · défaut",
  "verhalten": "Après la quittance, la lampe reste allumée jusqu'à ce que la perturbation soit éliminée; ensuite, le relais de quittance se désactive également.",
  "einsatz": "Signaux de perturbation sur les machines et les installations, centrales d'alarme.",
  "fehler": "Si le relais de quittance se maintient sans la perturbation, la perturbation suivante ne sera plus signalée acoustiquement."
 },
 "f9.dec38": {
  "titel": "3-vers-8-décodeur",
  "was": "Active exactement un des huit sorties à 1, en fonction du nombre binaire à 3 bits en entrée.",
  "formel": "Y_k = 1 pour k = A0 + 2·A1 + 4·A2",
  "verhalten": "Toujours un seul sortie est à 1; les entrées ont les poids 1, 2 et 4.",
  "einsatz": "Décodeur d'adresse, lumière tournante avec compteur, sélection de huit appareils.",
  "fehler": "Avec 3 entrées, il y a 2^3 = 8 sorties, pas 6."
 },
 "f9.demux4": {
  "titel": "1-zu-4-Démultiplexeur",
  "was": "Distributeur de données: achemine l'entrée de données D vers l'un des quatre sorties.",
  "formel": "Y_k = D pour k = S0 + 2·S1, sinon Y = 0",
  "verhalten": "Les entrées de commande sélectionnent la sortie qui transmet le niveau de D.",
  "einsatz": "Distribuer un signal successivement à plusieurs récepteurs.",
  "fehler": "Sans D = 1, toutes les sorties restent 0, même si un canal est sélectionné."
 },
 "f9.prio": {
  "titel": "Priorités codificateur",
  "was": "Émet le numéro de l'entrée active la plus élevée sous forme de nombre binaire.",
  "formel": "A1 A0 = plus grand k avec E_k = 1; V = E0 ∨ E1 ∨ E2 ∨ E3",
  "verhalten": "Si plusieurs entrées sont à 1, seule celle avec le plus grand numéro est prise en compte. V indique qu'une demande est présente.",
  "einsatz": "Contrôle des interruptions, priorité en cas de messages d'erreur.",
  "fehler": "Sans V, A = 00 pour « aucune demande » et « E0 actif » ne sont pas distinguables."
 },
 "f9.add4": {
  "titel": "Additionneur 4 bits",
  "was": "Quatre additionneurs complets avec chaîne de retenue dans un composant.",
  "formel": "Σ = A + B + CI (0 … 31), CO = retenue de la position 3",
  "verhalten": "La retenue circule de la position 0 à la position 3; au-delà de 15, CO = 1.",
  "einsatz": "Unités arithmétiques, additionneurs/soustracteurs en complément à deux.",
  "fehler": "Ne pas laisser CI ouvert: il doit être à 0 ou à 1 lors de la soustraction."
 },
 "f9.vergl4": {
  "titel": "Comparateur 4 bits",
  "was": "Compare deux nombres binaires 4 bits A et B.",
  "formel": "A>B, A=B, A<B avec A = A0 + 2·A1 + 4·A2 + 8·A3",
  "verhalten": "Un seul des trois sorties est 1; le bit de poids fort inégal décide.",
  "einsatz": "Code d'accès, comparaison de valeur seuil et de consigne.",
  "fehler": "Ne pas inverser les bits: A3 et B3 ont la pondération 8."
 },
 "f9.wuerfel": {
  "titel": "Affichage de dé",
  "was": "Sept points lumineux en disposition de dé, commandés en quatre groupes.",
  "formel": "Augen = a + 2·b + 2·c + 2·d",
  "verhalten": "a est le point central, b et c les deux diagonales, d la paire centrale.",
  "einsatz": "Dé électronique, affichages de jeu.",
  "fehler": "Les groupes sont câblés de manière fixe : un point d'angle isolé ne peut pas être commandé."
 },
 "f9.demorgan": {
  "titel": "Loi de De Morgan",
  "was": "Une négation sur une combinaison peut être distribuée aux entrées, en échangeant ET et OU.",
  "formel": "Barre sur (A ∧ B) = A̅ ∨ B̅; Barre sur (A ∨ B) = A̅ ∧ B̅",
  "verhalten": "NAND correspond à un OU avec des entrées négatives, NOR à un ET avec des entrées négatives.",
  "einsatz": "Simplifier les circuits, convertir en technologie NAND ou NOR.",
  "fehler": "Ne pas oublier de changer ∧ en ∨ lors de la transformation."
 },
 "f9.universal": {
  "titel": "NAND et NOR comme éléments universels",
  "was": "On ne peut pas construire des éléments NON, ET et OU uniquement avec des éléments NAND (ou uniquement avec des éléments NOR).",
  "formel": "A̅ = Surbarrement sur (A ∧ A); A ∧ B = NON(NAND); A ∨ B = NAND(A̅, B̅)",
  "verhalten": "Un NAND avec des entrées connectées agit comme un NON; ainsi, tous les autres éléments sont créés.",
  "einsatz": "Un seul type de composant pour tout le circuit réduit les stocks et l'espace.",
  "fehler": "Les doubles négations successives s'annulent et peuvent être omises."
 },
 "f9.dnf": {
  "titel": "Forme normale disjonctive (FND)",
  "was": "Combinaison OU de tous les termes ET (minterms) des lignes avec Y = 1.",
  "formel": "Y = Σ Minterme, z. B. A̅∧B∧C ∨ A∧B̅∧C ∨ A∧B∧C",
  "verhalten": "La FND découle directement de la table de vérité; elle peut ensuite être simplifiée.",
  "einsatz": "Obtenir une fonction de commutation à partir d'une table de vérité.",
  "fehler": "La FND est correcte, mais rarement la forme la plus courte."
 },
 "f9.paritaet": {
  "titel": "Parité de contrôle",
  "was": "Chaîne XOR qui indique si un nombre impair de uns est présent.",
  "formel": "P = A ⊕ B ⊕ C ⊕ D",
  "verhalten": "Chaque bit modifié inverse P.",
  "einsatz": "Détection d'erreurs lors de la transmission de données.",
  "fehler": "Deux erreurs simultanées s'annulent et restent non détectées."
 },
 "f9.zweierkomplement": {
  "titel": "Complément à deux",
  "was": "Nombre négatif comme complément de tous les bits plus 1; la soustraction devient une addition.",
  "formel": "A − B = A + B̅ + 1 (4 Bit: Ergebnis mod 16)",
  "verhalten": "Avec des portes XOR à l'entrée B et CI = M, un additionneur commute entre plus (M = 0) et moins (M = 1).",
  "einsatz": "Unités arithmétiques dans les processeurs.",
  "fehler": "CO = 1 signifie lors de la soustraction „pas d'emprunt“, pas de débordement."
 },
 "f9.gray": {
  "titel": "Code Gray",
  "was": "Code où les valeurs voisines ne diffèrent que d'un bit.",
  "formel": "G_k = B_{k+1} ⊕ B_k; B_k = B_{k+1} ⊕ G_k",
  "verhalten": "Lors du comptage, seul un chiffre change; les valeurs intermédiaires lors de la commutation sont supprimées.",
  "einsatz": "Capteur rotatif, mesure d'angle et de distance.",
  "fehler": "Le code Gray n'est pas un code binaire: pour calculer, il faut d'abord le reconvertir."
 },
 "f9.masterslave": {
  "titel": "Principe maître-esclave",
  "was": "Deux bascules en série, ouvertes à tour de rôle.",
  "formel": "C = 0: Maître ouvert; C = 1: Esclave ouvert, Maître bloqué",
  "verhalten": "La sortie ne change que lors du passage de C à 1; ainsi, un contrôle de niveau devient un contrôle de front.",
  "einsatz": "Structure interne des bascules commandées par front.",
  "fehler": "Les deux bascules au même niveau de synchronisation donnent une seule bascule perméable."
 },
 "f9.entprellen": {
  "titel": "Antirebond",
  "was": "Un bascule RS au contact inverse supprime les impulsions de rebond d'un bouton-poussoir.",
  "formel": "Q = 1 après le premier contact sur S, Q = 0 seulement après contact sur R",
  "verhalten": "Si le contact sur S rebondit, le bascule est seulement mis plusieurs fois ; Q reste 1.",
  "einsatz": "Bouton-poussoir avant compteurs et entrées de front.",
  "fehler": "Sans antirebond, un compteur compte chaque impulsion de rebond."
 },
 "f9.modulo": {
  "titel": "Compteur modulo",
  "was": "Compteur qui recommence à 0 après un nombre déterminé d'états.",
  "formel": "Modulo m: n = 0 … m − 1; Réinitialisation à l'état m",
  "verhalten": "Un élément reconnaît l'état m et réinitialise immédiatement; m n'apparaît que très brièvement.",
  "einsatz": "Horloges (Modulo 6, 10, 12, 60), dés.",
  "fehler": "Seuls les bits liés sont ceux qui sont à 1 pour m et qui n'ont jamais été simultanément à 1 auparavant."
 },
 "f9.ringzaehler": {
  "titel": "Compteur en anneau et compteur Johnson",
  "was": "Registre à décalage avec rétroaction: directe (anneau) ou inversée (Johnson).",
  "formel": "Anneau: DS = Q3 (4 états); Johnson: DS = Q̅3 (8 états)",
  "verhalten": "Le compteur en anneau fait circuler un 1, le compteur Johnson se remplit de 1 et se vide.",
  "einsatz": "Lumière clignotante, distributeur de rythme, diviseur par 4 ou 8.",
  "fehler": "Un compteur en anneau composé uniquement de zéros reste bloqué: il a besoin d'une impulsion de départ."
 },
 "f9.schrittkette": {
  "titel": "Chaîne de pas",
  "was": "Commande séquentielle, où un seul pas est actif à la fois.",
  "formel": "Activer le pas k : pas k−1 ∧ condition de passage au pas suivant ; réinitialiser : pas k+1",
  "verhalten": "Le pas suivant efface le précédent ; ainsi, un seul pas peut être actif à la fois.",
  "einsatz": "Séquences de machines, GRAFCET, programmes d'automates programmables.",
  "fehler": "Si la réinitialisation est absente, plusieurs pas restent actifs simultanément."
 },
 "f9.vorwahl": {
  "titel": "Compteur préréglé",
  "was": "Compteur rétrograde qui compte à rebours à partir d'une valeur de départ chargée jusqu'à 0 puis s'arrête.",
  "formel": "n = Vorwahl − Zahl der Takte, Stopp bei n = 0",
  "verhalten": "Un OU sur tous les bits détecte n ≠ 0 et libère l'horloge; à 0, il la bloque.",
  "einsatz": "Quantités, minuteurs, compte à rebours.",
  "fehler": "Sans blocage, le compteur passe de 0 à 15."
 },
 "f10.dreipunkt": {
  "titel": "Régulateur à trois points (Marche/Arrêt/Arrêt, Chauffage/Arrêt/Refroidissement)",
  "was": "Régulateur discontinu avec trois positions de commutation: grandeur de commande positive, nulle et négative. À l'intérieur de la zone morte X_t autour de e = 0, la sortie reste nulle.",
  "formel": "y = y_Auf pour e > X_t/2; y = 0 pour |e| < X_t/2; y = y_Zu pour e < −X_t/2 (chaque fois avec écart de réglage)",
  "verhalten": "Avec un servomoteur (I-Strecke), la vanne s'ouvre ou se ferme et s'arrête dès que x se trouve dans la zone morte.",
  "einsatz": "Vannes mélangeuses et clapets avec servomoteur dans la technique de chauffage et de ventilation, climatiseurs avec chauffage et refroidissement.",
  "fehler": "Si la zone morte est plus étroite qu'une étape de déplacement, le moteur oscille en permanence entre Marche et Arrêt."
 },
 "f10.totzone": {
  "titel": "Zone morte (seuil de réponse)",
  "was": "Élément caractéristique non linéaire: Petites valeurs d'entrée dans ±b n'ont aucun effet, au-delà, la sortie suit avec l'écart b.",
  "formel": "y = 0 pour |e| ≤ b; y = e − b pour e > b; y = e + b pour e < −b",
  "verhalten": "Un sinus à l'entrée apparaît à la sortie avec un centre coupé et une amplitude plus petite.",
  "einsatz": "Jeu dans l'engrenage, frottement statique d'une vanne, seuil de réponse d'un capteur, position centrale d'un joystick.",
  "fehler": "Une zone morte dans la boucle de régulation provoque un petit écart permanent ou une oscillation lente."
 },
 "f10.schalter": {
  "titel": "Interrupteur dans le chemin du signal",
  "was": "Transmet un signal (fermé) ou met la sortie à zéro (ouvert). Cela permet d'ouvrir ou de fermer une boucle de régulation pendant le fonctionnement.",
  "formel": "fermé: y = e; ouvert: y = 0",
  "verhalten": "Lors de l'ouverture de la rétroaction, la régulation devient une commande; x prend alors la valeur du circuit ouvert.",
  "einsatz": "Commutation manuelle/automatique sur le régulateur compact, mesure de la réponse indicielle de la boucle ouverte.",
  "fehler": "Lors de la commutation, la grandeur de commande saute si la commutation n'est pas progressive."
 },
 "f10.zusammenschaltung": {
  "titel": "Combinaison de blocs fonctionnels",
  "was": "Les blocs peuvent être connectés en série, en parallèle ou avec rétroaction. Le résultat est un nouveau bloc fonctionnel avec sa propre réponse indicielle.",
  "formel": "Série G = G_1 · G_2; parallèle G = G_1 + G_2; Contre-réaction G = G_1/(1 + G_1 · G_2)",
  "verhalten": "Le montage en parallèle de P, I et D donne des régulateurs PI, PD et PID; la contre-réaction rend un bloc plus rapide et plus petit.",
  "einsatz": "Construction de régulateurs à partir d'amplificateurs opérationnels, modélisation d'un processus à partir de sous-processus.",
  "fehler": "Lors de la rétroaction, faire attention au signe au point de sommation: + au lieu de − donne une contre-réaction."
 },
 "f10.rueckfuehrung": {
  "titel": "Contre-réaction et rétroaction",
  "was": "La contre-réaction renvoie la sortie avec un signe négatif vers l'entrée et stabilise. La rétroaction la renvoie positivement et amplifie le signal.",
  "formel": "PT1 avec contre-réaction: K_g = K/(1 + K), T_g = T/(1 + K); élément I avec contre-réaction: PT1 avec T = 1/K_I",
  "verhalten": "En contre-réaction, le signal atteint plus rapidement une valeur finale plus petite; en rétroaction, il croît jusqu'à ce qu'une limitation intervienne.",
  "einsatz": "Contre-réaction dans l'amplificateur et dans chaque boucle de régulation; rétroaction dans le déclencheur de Schmitt et dans la rétroaction microphone–haut-parleur.",
  "fehler": "Une erreur de signe au point de sommation transforme une boucle de régulation en circuit basculant ou oscillant."
 },
 "f10.frequenzgang": {
  "titel": "Réponse à un signal sinusoïdal",
  "was": "Un élément linéaire répond à un sinus par un sinus de même fréquence, mais d'amplitude et de phase différentes après le régime permanent.",
  "formel": "PT1: Amplitudenverhältnis 1/√(1 + (ω·T)²), Phase φ = −arctan(ω·T); bei ω = 1/T: 0,707 und −45°",
  "verhalten": "Plus la fréquence est élevée, plus la sortie d'un élément PT1 est petite et retardée.",
  "einsatz": "Filtre passe-bas, filtrage de signaux de mesure, diagramme de Bode d'une boucle de régulation.",
  "fehler": "Lire l'amplitude et la phase seulement après le régime permanent, pas pendant les premières périodes."
 },
 "f10.wendetangente": {
  "titel": "Tangente de changement (T_u et T_g)",
  "was": "Pour les systèmes d'ordre supérieur, on applique une tangente au point d'inflexion de la réponse indicielle. Son intersection avec la ligne nulle donne le temps de retard T_u, la distance jusqu'à l'intersection avec la valeur finale donne le temps de réglage T_g.",
  "formel": "trois PT1 identiques (T) : T_u ≈ 0,8 · T, T_g ≈ 3,7 · T; bonne régulation T_g/T_u > 10, difficile < 3",
  "verhalten": "La réponse indicielle commence horizontalement, monte en forme de S et atteint la valeur finale sans dépassement.",
  "einsatz": "Paramètres pour les règles de réglage de Ziegler-Nichols ou Chien-Hrones-Reswick; remplacement du système par un PT1 avec temps mort.",
  "fehler": "Appliquer la tangente exactement au point d'inflexion; de petites erreurs modifient fortement T_u."
 },
 "f10.stabilitaet": {
  "titel": "Stabilité et limite de stabilité",
  "was": "Une boucle de régulation est stable si les oscillations s'amortissent après un changement. À la limite de stabilité (K_P = K_krit), elle oscille en permanence avec la période T_krit.",
  "formel": "trois mêmes PT1 avec régulateur P: K_krit = 8/K_S, T_krit = 2·π·T/√3 ≈ 3,63 · T",
  "verhalten": "En dessous de K_krit, les oscillations s'amortissent, au-dessus, elles croissent jusqu'à la limitation.",
  "einsatz": "Essai d'oscillation selon Ziegler-Nichols; sifflements de rétroaction; oscillations des chauffages mal réglés.",
  "fehler": "Le temps mort et les nombreuses temporisations réduisent K_krit; un K_P trop grand rend toute boucle instable."
 },
 "f10.windup": {
  "titel": "Wind-up de la composante I",
  "was": "Si la grandeur de commande est à la limite, une simple composante I continue à intégrer. Si l'écart devient plus petit, elle doit d'abord être réduite, x oscille donc largement au-delà.",
  "formel": "Solution (Anti-Wind-up) : Arrêter l'intégration tant que y est limité et e continue à pousser dans la même direction",
  "verhalten": "Sans Anti-Wind-up, grande oscillation et temps d'établissement long ; avec Anti-Wind-up, x se stabilise presque sans oscillation.",
  "einsatz": "Démarrage de moteurs, chauffage de fours, vannes en butée ; chaque régulateur compact possède une fonction Anti-Wind-up.",
  "fehler": "Le Wind-up n'apparaît qu'avec de grands sauts de consigne ; en régime de petits signaux, on ne le voit pas."
 },
 "f10.kaskade": {
  "titel": "Régulation en cascade",
  "was": "Deux boucles de régulation imbriquées: Le régulateur extérieur (de référence) fixe la consigne du régulateur intérieur (suiveur). La boucle intérieure est rapide et compense les perturbations près de l'organe de commande.",
  "formel": "innen T_i klein; außen gilt der innere Kreis näherungsweise als PT1 mit T_i",
  "verhalten": "Les perturbations dans la boucle intérieure n'affectent presque pas la grandeur réglée; la consigne de la boucle intérieure peut être limitée.",
  "einsatz": "Régulateur de courant dans le régulateur de vitesse d'un entraînement, régulateur de débit dans le régulateur de température, régulation de position d'axes.",
  "fehler": "Toujours régler d'abord la boucle intérieure, puis la boucle extérieure; la boucle intérieure doit être nettement plus rapide."
 },
 "f10.vorsteuerung": {
  "titel": "Préaction et compensation des perturbations",
  "was": "En plus du régulateur, une partie connue de la grandeur de commande est injectée directement : à partir de la consigne (préaction) ou à partir d'une perturbation mesurée (compensation des perturbations).",
  "formel": "Préaction y_v = w/K_S; Compensation y_z = −z (en cas de perturbation à l'entrée de la boucle)",
  "verhalten": "Le régulateur ne doit plus compenser que le reste ; x suit plus rapidement et les perturbations ont peu d'effet.",
  "einsatz": "Régulation de chauffage avec capteur de température extérieure, préaction de la vitesse de rotation et du couple dans les machines-outils.",
  "fehler": "Une mauvaise préaction détériore la boucle ; le régulateur reste toujours nécessaire en plus."
 }
};
