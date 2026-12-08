const SYM = 'H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og'.split(' ')
const NAMES = 'Hydrogène,Hélium,Lithium,Béryllium,Bore,Carbone,Azote,Oxygène,Fluor,Néon,Sodium,Magnésium,Aluminium,Silicium,Phosphore,Soufre,Chlore,Argon,Potassium,Calcium,Scandium,Titane,Vanadium,Chrome,Manganèse,Fer,Cobalt,Nickel,Cuivre,Zinc,Gallium,Germanium,Arsenic,Sélénium,Brome,Krypton,Rubidium,Strontium,Yttrium,Zirconium,Niobium,Molybdène,Technétium,Ruthénium,Rhodium,Palladium,Argent,Cadmium,Indium,Étain,Antimoine,Tellure,Iode,Xénon,Césium,Baryum,Lanthane,Cérium,Praséodyme,Néodyme,Prométhium,Samarium,Europium,Gadolinium,Terbium,Dysprosium,Holmium,Erbium,Thulium,Ytterbium,Lutécium,Hafnium,Tantale,Tungstène,Rhénium,Osmium,Iridium,Platine,Or,Mercure,Thallium,Plomb,Bismuth,Polonium,Astate,Radon,Francium,Radium,Actinium,Thorium,Protactinium,Uranium,Neptunium,Plutonium,Américium,Curium,Berkélium,Californium,Einsteinium,Fermium,Mendélévium,Nobélium,Lawrencium,Rutherfordium,Dubnium,Seaborgium,Bohrium,Hassium,Meitnérium,Darmstadtium,Roentgenium,Copernicium,Nihonium,Flérovium,Moscovium,Livermorium,Tennesse,Oganesson'.split(',')
export const CAT = {
  alk: { label: 'Métal alcalin', color: '#fca5a5' }, ear: { label: 'Alcalino-terreux', color: '#fdba74' }, tr: { label: 'Métal de transition', color: '#fde68a' },
  post: { label: 'Métal pauvre', color: '#a7f3d0' }, meta: { label: 'Métalloïde', color: '#5eead4' }, non: { label: 'Non-métal', color: '#93c5fd' },
  hal: { label: 'Halogène', color: '#c4b5fd' }, noble: { label: 'Gaz noble', color: '#f0abfc' }, lan: { label: 'Lanthanide', color: '#fbcfe8' }, act: { label: 'Actinide', color: '#e9d5ff' },
}
export type Cat = keyof typeof CAT
const set = (a: number[]) => new Set(a)
const sets: [Cat, Set<number>][] = [['alk', set([3, 11, 19, 37, 55, 87])], ['ear', set([4, 12, 20, 38, 56, 88])], ['noble', set([2, 10, 18, 36, 54, 86, 118])],
  ['hal', set([9, 17, 35, 53, 85, 117])], ['meta', set([5, 14, 32, 33, 51, 52])], ['non', set([1, 6, 7, 8, 15, 16, 34])], ['post', set([13, 31, 49, 50, 81, 82, 83, 84, 113, 114, 115, 116])]]
function catOf(z: number): Cat {
  if (z >= 57 && z <= 71) return 'lan'
  if (z >= 89 && z <= 103) return 'act'
  return sets.find(([, s]) => s.has(z))?.[0] ?? 'tr'
}
function pos(z: number): [number, number] { // [row, column] in the standard 18-column layout
  if (z === 1) return [1, 1]; if (z === 2) return [1, 18]
  if (z <= 4) return [2, z - 2]; if (z <= 10) return [2, z + 8]
  if (z <= 12) return [3, z - 10]; if (z <= 18) return [3, z]
  if (z <= 36) return [4, z - 18]; if (z <= 54) return [5, z - 36]
  if (z <= 56) return [6, z - 54]; if (z <= 71) return [9, z - 54]; if (z <= 86) return [6, z - 68]
  if (z <= 88) return [7, z - 86]; if (z <= 103) return [10, z - 86]
  return [7, z - 100]
}
export interface Elem { z: number; sym: string; name: string; cat: Cat; row: number; col: number }
export const elements: Elem[] = SYM.map((sym, i) => { const z = i + 1; const [row, col] = pos(z); return { z, sym, name: NAMES[i], cat: catOf(z), row, col } })
