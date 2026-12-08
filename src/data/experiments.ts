export type Subject = 'Physique' | 'Chimie' | 'Biologie'
export type Level = 'Collège' | 'Lycée'
export type Difficulty = 'Facile' | 'Moyen' | 'Difficile'
export interface Experiment {
  id: string; name: string; subject: Subject; level: Level; description: string
  materials: string[]; duration: string; difficulty: Difficulty; steps: string[]
}
export const experiments: Experiment[] = [
  { id: 'free-fall', name: 'Chute libre', subject: 'Physique', level: 'Collège', difficulty: 'Facile', duration: '20 min',
    description: 'Mesurer le temps de chute d’une balle depuis plusieurs hauteurs et le comparer à t = √(2h/g).',
    materials: ['Petite balle', 'Mètre ruban', 'Chronomètre', 'Cahier'],
    steps: ['Repérer des hauteurs de 1 m, 1,5 m et 2 m sur un mur.', 'Lâcher la balle de chaque hauteur et chronométrer la chute au moins 3 fois.', 'Calculer la moyenne des temps pour chaque hauteur.', 'Calculer t = √(2h/g) avec g = 9,81 m/s² et comparer. Expliquer les écarts (temps de réaction, résistance de l’air).'] },
  { id: 'pendulum', name: 'Période du pendule simple', subject: 'Physique', level: 'Lycée', difficulty: 'Moyen', duration: '30 min',
    description: 'Étudier l’effet de la longueur du fil sur la période d’un pendule, T = 2π√(L/g).',
    materials: ['Ficelle', 'Petite masse', 'Potence ou pince', 'Chronomètre', 'Règle'],
    steps: ['Suspendre la masse à un point fixe avec 50 cm de fil.', 'L’écarter d’un petit angle (moins de 15°) et la lâcher.', 'Chronométrer 10 oscillations complètes et diviser par 10 pour obtenir la période.', 'Recommencer avec 25 cm, 75 cm et 100 cm, puis tracer T² en fonction de L.'] },
  { id: 'baking-soda-volcano', name: 'Réaction bicarbonate et vinaigre', subject: 'Chimie', level: 'Collège', difficulty: 'Facile', duration: '15 min',
    description: 'Observer une réaction acide-base qui libère du dioxyde de carbone.',
    materials: ['Bicarbonate de soude', 'Vinaigre', 'Bouteille en plastique', 'Plateau', 'Lunettes de protection'],
    steps: ['Mettre les lunettes et poser la bouteille sur le plateau.', 'Verser 2 cuillères à soupe de bicarbonate dans la bouteille.', 'Ajouter 100 mL de vinaigre et observer l’effervescence.', 'Expliquer : l’acide acétique réagit avec le bicarbonate de sodium pour former du CO₂, de l’eau et de l’acétate de sodium.'] },
  { id: 'cabbage-ph', name: 'Indicateur de pH au chou rouge', subject: 'Chimie', level: 'Lycée', difficulty: 'Moyen', duration: '40 min',
    description: 'Fabriquer un indicateur de pH naturel et tester des produits du quotidien.',
    materials: ['Chou rouge', 'Eau chaude', 'Passoire', 'Verres transparents', 'Jus de citron', 'Solution de bicarbonate', 'Lunettes de protection'],
    steps: ['Faire tremper du chou rouge haché dans l’eau chaude pendant 10 minutes, puis filtrer.', 'Verser des quantités égales du liquide violet dans des verres transparents.', 'Ajouter un produit différent dans chaque verre (ne jamais goûter).', 'Noter les couleurs : rouge ou rose = acide, violet = proche de la neutralité, bleu ou vert = basique.'] },
  { id: 'density-column', name: 'Colonne de liquides de densités différentes', subject: 'Chimie', level: 'Collège', difficulty: 'Facile', duration: '25 min',
    description: 'Superposer des liquides de masses volumiques différentes pour comprendre pourquoi certains flottent sur d’autres.',
    materials: ['Miel', 'Liquide vaisselle', 'Eau colorée', 'Huile végétale', 'Grand verre transparent', 'Cuillère'],
    steps: ['Verser d’abord le miel dans le verre.', 'Verser doucement le liquide vaisselle le long de la paroi.', 'Ajouter l’eau colorée, puis l’huile, en versant lentement sur le dos d’une cuillère.', 'Expliquer que le liquide le plus dense reste au fond et le moins dense au-dessus.'] },
  { id: 'onion-cells', name: 'Cellules d’oignon au microscope', subject: 'Biologie', level: 'Collège', difficulty: 'Moyen', duration: '30 min',
    description: 'Préparer une lame de pelure d’oignon et repérer les parois et les noyaux des cellules.',
    materials: ['Oignon', 'Microscope', 'Lames et lamelles', 'Solution d’iode', 'Pince à épiler', 'Pipette'],
    steps: ['Prélever une fine pellicule transparente à l’intérieur d’une écaille d’oignon.', 'La poser à plat sur une lame et ajouter une goutte de solution d’iode.', 'Abaisser une lamelle en biais pour éviter les bulles d’air.', 'Observer au faible puis au fort grossissement et dessiner ce que l’on voit.'] },
  { id: 'potato-osmosis', name: 'Osmose dans des lamelles de pomme de terre', subject: 'Biologie', level: 'Lycée', difficulty: 'Moyen', duration: '45 min + 1 h d’attente',
    description: 'Montrer le passage de l’eau à travers les membranes cellulaires avec des lamelles de pomme de terre dans des solutions salées.',
    materials: ['Pomme de terre', 'Sel', 'Eau', 'Trois gobelets', 'Règle', 'Balance'],
    steps: ['Découper trois lamelles de même taille et noter masse et longueur.', 'Les plonger dans l’eau pure, l’eau faiblement salée et l’eau très salée.', 'Attendre une heure, puis sécher et mesurer de nouveau chaque lamelle.', 'Dans l’eau pure la lamelle gagne de la masse ; dans l’eau très salée elle en perd. Expliquer par l’osmose.'] },
  { id: 'seed-germination', name: 'Conditions de germination des graines', subject: 'Biologie', level: 'Collège', difficulty: 'Facile', duration: '10 min par jour pendant 7 jours',
    description: 'Tester les conditions (eau, lumière, chaleur) nécessaires à la germination des graines.',
    materials: ['Graines de haricot', 'Papier absorbant', 'Quatre récipients transparents', 'Eau', 'Réfrigérateur'],
    steps: ['Poser 5 graines sur du papier humide dans chacun des quatre récipients.', 'En garder un à température ambiante à la lumière, un dans le noir, un sec, un au réfrigérateur.', 'Vérifier chaque jour pendant 7 jours et noter le nombre de graines qui germent.', 'Conclure sur les conditions nécessaires et expliquer pourquoi.'] },
]
