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
    subtitle: '01 · 24-Hour Ferment',
    detail: 'Cultured Normandy butter crown toasted directly over residual oak heat.',
    progressThreshold: 0.05,
    side: 'left',
  },
  {
    index: 1,
    title: 'Ember Marrow Glaze',
    subtitle: '02 · Smoked Reduction',
    detail: 'Whipped bone marrow, charred shallot, aged sherry vinegar, smoked paprika.',
    progressThreshold: 0.1,
    side: 'right',
  },
  {
    index: 2,
    title: 'Crisp Butter Lettuce',
    subtitle: '03 · Hudson Valley Harvest',
    detail: 'Chilled whole-leaf rosette adding delicate snap and cool green balance.',
    progressThreshold: 0.15,
    side: 'left',
  },
  {
    index: 3,
    title: 'Heirloom Beefsteak',
    subtitle: '04 · Sea-Salt Cured',
    detail: 'Thick-cut ripe heirloom slices seasoned lightly with flaky Maldon salt.',
    progressThreshold: 0.2,
    side: 'right',
  },
  {
    index: 4,
    title: 'Cave-Aged Cheddar',
    subtitle: '05 · 18-Month Fold',
    detail: 'Clothbound sharp cheddar draped over the sear and finished at 165°F.',
    progressThreshold: 0.25,
    side: 'left',
  },
  {
    index: 5,
    title: '45-Day Wagyu Patty',
    subtitle: '06 · 850°F Maillard Crust',
    detail: 'Coarse-ground A4 chuck and short rib seared to lace-crisp edges.',
    progressThreshold: 0.3,
    side: 'right',
  },
  {
    index: 6,
    title: 'Pickles & Crispy Shallots',
    subtitle: '07 · Texture & Acidity',
    detail: 'Brined cornichon coins and hand-shaved shallots cutting rich wagyu fat.',
    progressThreshold: 0.35,
    side: 'left',
  },
  {
    index: 7,
    title: 'Tallow-Toasted Heel',
    subtitle: '08 · Structural Base',
    detail: 'Brushed with clarified wagyu tallow to hold warm marrow jus cleanly.',
    progressThreshold: 0.4,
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

export interface CustomizerLayerSpec {
  index: number;
  id: string;
  name: string;
  note: string;
  unitPrice: number;
  minQty: number;
  maxQty: number;
  defaultQty: number;
  advance: number;
  extraAdvance: number;
  width: number;
  height: number;
}

export const CUSTOMIZER_LAYERS: CustomizerLayerSpec[] = [
  {
    index: 0,
    id: 'top-bun',
    name: 'Sesame Milk Brioche Crown',
    note: '24-hour fermented Normandy butter bun',
    unitPrice: 2,
    minQty: 1,
    maxQty: 2,
    defaultQty: 1,
    advance: 68,
    extraAdvance: 44,
    width: 439,
    height: 202,
  },
  {
    index: 1,
    id: 'glaze',
    name: 'Ember Marrow Glaze',
    note: 'Whipped bone marrow & charred shallot reduction',
    unitPrice: 2,
    minQty: 0,
    maxQty: 3,
    defaultQty: 1,
    advance: 14,
    extraAdvance: 14,
    width: 428,
    height: 106,
  },
  {
    index: 2,
    id: 'lettuce',
    name: 'Crisp Butter Lettuce',
    note: 'Chilled whole-leaf Hudson Valley rosette',
    unitPrice: 1,
    minQty: 0,
    maxQty: 3,
    defaultQty: 1,
    advance: 46,
    extraAdvance: 26,
    width: 493,
    height: 187,
  },
  {
    index: 3,
    id: 'tomato',
    name: 'Heirloom Beefsteak',
    note: 'Thick-cut ripe heirloom slices, Maldon salt',
    unitPrice: 2,
    minQty: 0,
    maxQty: 3,
    defaultQty: 1,
    advance: 22,
    extraAdvance: 20,
    width: 437,
    height: 128,
  },
  {
    index: 4,
    id: 'cheese',
    name: 'Cave-Aged Cheddar Fold',
    note: '18-month clothbound sharp cheddar melt',
    unitPrice: 3,
    minQty: 0,
    maxQty: 3,
    defaultQty: 1,
    advance: 28,
    extraAdvance: 18,
    width: 436,
    height: 168,
  },
  {
    index: 5,
    id: 'patty',
    name: '850°F Hearth-Seared Patty',
    note: 'Extra coarse-ground dry-aged patty',
    unitPrice: 7,
    minQty: 1,
    maxQty: 4,
    defaultQty: 1,
    advance: 54,
    extraAdvance: 42,
    width: 435,
    height: 154,
  },
  {
    index: 6,
    id: 'pickles',
    name: 'Pickles & Crispy Shallots',
    note: 'Brined cornichon coins & hand-shaved shallots',
    unitPrice: 2,
    minQty: 0,
    maxQty: 3,
    defaultQty: 1,
    advance: 24,
    extraAdvance: 18,
    width: 428,
    height: 110,
  },
  {
    index: 7,
    id: 'bottom-bun',
    name: 'Tallow-Toasted Heel',
    note: 'Clarified tallow-brushed structural base',
    unitPrice: 2,
    minQty: 1,
    maxQty: 2,
    defaultQty: 1,
    advance: 34,
    extraAdvance: 34,
    width: 439,
    height: 151,
  },
];

