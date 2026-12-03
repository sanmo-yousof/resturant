export interface BurgerProduct {
  id: string;
  number: string;
  name: string;
  subtitle: string;
  price: number;
  image: string;
  provenance: string;
  description: string;
  searTemp: string;
  aging: string;
  ingredients: {
    label: string;
    detail: string;
  }[];
  pairing: string;
}

export interface AnatomyLayer {
  index: number;
  title: string;
  subtitle: string;
  detail: string;
  progressThreshold: number;
  side: 'left' | 'right';
}

export const SIGNATURE_BURGERS: BurgerProduct[] = [
  {
    id: 'ember-classic',
    number: '01',
    name: 'The Ember Classic',
    subtitle: 'Double Wagyu Smash & Bone-Marrow Glaze',
    price: 24,
    image: '/images/menu-ember-classic.jpg',
    provenance: 'Single-Ranch A4 Wagyu · 45-Day Dry-Aged',
    description:
      'Two coarse-ground dry-aged wagyu patties pressed onto an 850°F white-oak hearth until lacy at the edges. Finished with cave-aged Gruyère, charred Vidalia onion, butter lettuce, and smoked bone-marrow ember glaze on toasted sesame milk brioche.',
    searTemp: '850°F White Oak',
    aging: '45-Day Dry-Aged',
    ingredients: [
      { label: 'Bun', detail: '24-hour fermented sesame milk brioche, clarified butter toast' },
      { label: 'Beef', detail: 'Double dry-aged Wagyu chuck & short rib, sea salt flake' },
      { label: 'Cheese', detail: '18-month cave-aged Swiss Gruyère, double fold' },
      { label: 'Glaze', detail: 'Roasted bone-marrow jus, smoked paprika, aged sherry' },
      { label: 'Finish', detail: 'Charred Vidalia sweet onion & cold-crisp butter lettuce' },
    ],
    pairing: 'Pair with Oak-Smoked Old Fashioned or 2021 Côte-Rôtie',
  },
  {
    id: 'black-garlic',
    number: '02',
    name: 'Black Garlic & Char',
    subtitle: 'Fermented Allium, Smoked Gouda & Charcoal Brioche',
    price: 27,
    image: '/images/menu-black-garlic.jpg',
    provenance: 'Prime Brisket & Ribeye · 60-Day Black Garlic',
    description:
      'A thick, hearth-rested prime brisket-chuck patty lacquered in sixty-day fermented black garlic butter. Layered under aged Dutch smoked gouda, blistered green serrano, and shatteringly crisp shallots inside an activated-bamboo charcoal brioche.',
    searTemp: '820°F Hickory & Oak',
    aging: '35-Day Prime Cut',
    ingredients: [
      { label: 'Bun', detail: 'House-baked black sesame & charcoal milk brioche' },
      { label: 'Beef', detail: 'Thick-cut prime brisket & ribeye cap, coarse grind' },
      { label: 'Cheese', detail: 'Applewood-smoked aged Dutch Gouda' },
      { label: 'Glaze', detail: 'Whipped 60-day fermented black garlic compound butter' },
      { label: 'Finish', detail: 'Crispy hand-shaved shallots & blistered green chili' },
    ],
    pairing: 'Pair with Dry Stout Reduction or 2019 Barolo',
  },
  {
    id: 'wagyu-truffle',
    number: '03',
    name: 'Smoked Wagyu Truffle',
    subtitle: 'Périgord Truffle, Fontina Val d’Aosta & Shallot Jus',
    price: 34,
    image: '/images/menu-wagyu-truffle.jpg',
    provenance: 'Miyazaki-Grade Wagyu · Fresh Black Truffle',
    description:
      'Our flagship Reserve cut seared slowly over glowing white-oak coals, crowned with hand-shaved black Périgord truffle ribbons, molten Fontina Val d’Aosta, peppery wild arugula, and a glossy forty-eight-hour roasted shallot reduction.',
    searTemp: '790°F Live Coal Finish',
    aging: '50-Day Reserve',
    ingredients: [
      { label: 'Bun', detail: 'Normandy cultured-butter brioche, warm hearth steam' },
      { label: 'Beef', detail: '6oz Miyazaki-style Wagyu ribeye & chuck blend' },
      { label: 'Cheese', detail: 'Melted Italian Fontina Val d’Aosta DOP' },
      { label: 'Glaze', detail: '48-hour reduced roasted shallot & Madeira jus' },
      { label: 'Finish', detail: 'Freshly shaved black Périgord truffle & wild arugula' },
    ],
    pairing: 'Pair with Blanc de Noirs Champagne or 2018 Gevrey-Chambertin',
  },
];

export const ACCOMPANIMENTS = [
  {
    name: 'Triple-Cooked Beef Tallow Frites',
    detail: 'Kennebec potatoes fried in rendered wagyu tallow, rosemary ash, black garlic aioli',
    price: 11,
  },
  {
    name: 'Hearth-Roasted Bone Marrow',
    detail: 'Split femur canoe, pickled mustard seed gremolata, charred sourdough soldiers',
    price: 19,
  },
  {
    name: 'Charred Broccolini & Bottarga',
    detail: 'Blistered over white oak, cured mullet roe, Meyer lemon oil',
    price: 14,
  },
  {
    name: 'Little Gem & Anchovy Caesar',
    detail: '24-month Parmigiano, toasted brioche crumble, Cantabrian anchovy',
    price: 15,
  },
];

export const ANATOMY_CALLOUTS: AnatomyLayer[] = [
  {
    index: 0,
    title: 'Sesame Milk Brioche',
    subtitle: '24-Hour Ferment',
    detail: 'Cultured Normandy butter crown toasted directly over residual oak heat.',
    progressThreshold: 0.16,
    side: 'left',
  },
  {
    index: 1,
    title: 'Ember Marrow Glaze',
    subtitle: 'Smoked Reduction',
    detail: 'Whipped marrow, charred shallot, aged sherry vinegar, smoked paprika.',
    progressThreshold: 0.34,
    side: 'right',
  },
  {
    index: 2,
    title: 'Aged Cheddar & Wagyu',
    subtitle: '850°F Maillard Crust',
    detail: '45-day dry-aged beef seared to lace-crisp edges under molten cheddar.',
    progressThreshold: 0.56,
    side: 'left',
  },
  {
    index: 3,
    title: 'Crisp Shallots & Dill',
    subtitle: 'Texture & Acidity',
    detail: 'Brined cornichon coins and hand-shaved shallots cutting rich wagyu fat.',
    progressThreshold: 0.76,
    side: 'right',
  },
];

export const TURNTABLE_PINS = [
  {
    id: 'brioche',
    label: 'Toasted Sesame Crown',
    spec: '62% hydration Normandy butter dough',
    x: 52,
    y: 23,
    angleRange: [0, 360],
  },
  {
    id: 'cheddar',
    label: 'Cave-Aged Cheddar Fold',
    spec: '18-month aged, melted at 165°F',
    x: 42,
    y: 44,
    angleRange: [0, 360],
  },
  {
    id: 'wagyu',
    label: 'Dry-Aged Wagyu Sear',
    spec: '850°F white-oak grate crust',
    x: 61,
    y: 53,
    angleRange: [0, 360],
  },
  {
    id: 'produce',
    label: 'Heirloom & Butter Crunch',
    spec: 'Hudson Valley harvest, chilled to 38°F',
    x: 37,
    y: 64,
    angleRange: [0, 360],
  },
];
