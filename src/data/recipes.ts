// All built-in recipes are vegetarian.
export type Tag = 'zupa' | 'glowne' | 'straczki';

export interface Ingredient {
  name: string;
  qty?: number;
  unit?: string;
}

export interface Recipe {
  id: string;
  name: string;
  source: string;
  url?: string;
  tags: Tag[];
  jarMl: 400 | 500;
  /** Total time on the stove/oven, minutes. */
  cookMinutes: number;
  /** Hands-on minutes before you can start the next dish. */
  activeMinutes: number;
  spicy?: boolean;
  /** Extra words used by the "Czego unikać?" filter (e.g. grzyby, nabiał). */
  keywords?: string;
  /** One line shown on the cooking timeline. */
  firstStep: string;
  tip?: string;
  baseServings: number;
  ingredients: Ingredient[];
  steps: string[];
  custom?: boolean;
  /** Photo URL (relative to the app, or absolute for own recipes). */
  image?: string;
}

const BUILT_IN = 'Słoikowy Plan';

type Row = [string, number?, string?];
const ing = (rows: Row[]): Ingredient[] => rows.map(([name, qty, unit]) => ({ name, qty, unit }));

export const RECIPES: Recipe[] = [
  {
    id: 'curry-ciecierzyca',
    name: 'Curry z ciecierzycą i szpinakiem',
    source: BUILT_IN,
    tags: ['glowne', 'straczki'],
    jarMl: 400,
    cookMinutes: 30,
    activeMinutes: 15,
    spicy: true,
    firstStep: 'podsmaż przyprawy, dodaj ciecierzycę i mleko kokosowe',
    tip: 'Szpinak dodaj na samym końcu, żeby po odgrzaniu nie był szary.',
    baseServings: 8,
    ingredients: ing([
      ['Ciecierzyca (puszka, odsączona)', 960, 'g'],
      ['Mleko kokosowe', 800, 'ml'],
      ['Pomidory krojone', 800, 'g'],
      ['Szpinak świeży', 300, 'g'],
      ['Cebula', 2, 'szt.'],
      ['Czosnek', 4, 'ząbki'],
      ['Imbir świeży', 30, 'g'],
      ['Pasta curry', 3, 'łyżki'],
    ]),
    steps: [
      'Na oleju zeszklij cebulę, dodaj czosnek, imbir i pastę curry.',
      'Wlej pomidory i mleko kokosowe, dodaj ciecierzycę.',
      'Gotuj 20 minut na małym ogniu.',
      'Na koniec wmieszaj szpinak i od razu zdejmij z ognia.',
    ],
  },
  {
    id: 'krem-z-dyni',
    name: 'Zupa krem z dyni z imbirem',
    source: BUILT_IN,
    tags: ['zupa'],
    jarMl: 500,
    cookMinutes: 50,
    activeMinutes: 15,
    firstStep: 'upiecz dynię, potem zblenduj z bulionem',
    tip: 'Pieczona dynia daje głębszy smak niż gotowana.',
    baseServings: 8,
    ingredients: ing([
      ['Dynia hokkaido', 2000, 'g'],
      ['Marchew', 2, 'szt.'],
      ['Cebula', 2, 'szt.'],
      ['Imbir świeży', 40, 'g'],
      ['Bulion warzywny', 1500, 'ml'],
      ['Mleko kokosowe', 400, 'ml'],
    ]),
    steps: [
      'Dynię i marchew pokrój, upiecz 30 minut w 200°C.',
      'W garnku zeszklij cebulę z imbirem.',
      'Dodaj upieczone warzywa i bulion, gotuj 10 minut.',
      'Zblenduj, wlej mleko kokosowe, dopraw.',
    ],
  },
  {
    id: 'chili-sin-carne',
    name: 'Chili sin carne',
    source: BUILT_IN,
    tags: ['glowne', 'straczki'],
    jarMl: 500,
    cookMinutes: 45,
    activeMinutes: 15,
    spicy: true,
    keywords: 'fasola',
    firstStep: 'podsmaż warzywa i przyprawy, dodaj fasolę i pomidory',
    baseServings: 8,
    ingredients: ing([
      ['Fasola czerwona (puszka, odsączona)', 960, 'g'],
      ['Soczewica czerwona', 200, 'g'],
      ['Kukurydza (puszka)', 340, 'g'],
      ['Pomidory krojone', 1200, 'g'],
      ['Papryka czerwona', 2, 'szt.'],
      ['Cebula', 2, 'szt.'],
      ['Kumin mielony', 2, 'łyżeczki'],
      ['Chili w proszku', 1, 'łyżeczka'],
    ]),
    steps: [
      'Zeszklij cebulę, dodaj paprykę i przyprawy.',
      'Wsyp soczewicę, wlej pomidory i 300 ml wody.',
      'Gotuj 20 minut, dodaj fasolę i kukurydzę.',
      'Gotuj jeszcze 15 minut, dopraw.',
    ],
  },
  {
    id: 'dal',
    name: 'Dal z czerwonej soczewicy',
    source: BUILT_IN,
    tags: ['glowne', 'straczki'],
    jarMl: 400,
    cookMinutes: 35,
    activeMinutes: 10,
    firstStep: 'gotuj soczewicę z przyprawami do miękkości',
    baseServings: 8,
    ingredients: ing([
      ['Soczewica czerwona', 600, 'g'],
      ['Mleko kokosowe', 400, 'ml'],
      ['Pomidory krojone', 400, 'g'],
      ['Cebula', 2, 'szt.'],
      ['Czosnek', 4, 'ząbki'],
      ['Kurkuma', 2, 'łyżeczki'],
      ['Garam masala', 2, 'łyżeczki'],
    ]),
    steps: [
      'Zeszklij cebulę z czosnkiem i przyprawami.',
      'Dodaj wypłukaną soczewicę, pomidory i 1,2 l wody.',
      'Gotuj 25 minut, mieszając, aż soczewica się rozpadnie.',
      'Wmieszaj mleko kokosowe, dopraw solą i sokiem z cytryny.',
    ],
  },
  {
    id: 'zupa-soczewicowa',
    name: 'Zupa z soczewicy i marchewki',
    source: BUILT_IN,
    tags: ['zupa', 'straczki'],
    jarMl: 500,
    cookMinutes: 35,
    activeMinutes: 10,
    firstStep: 'gotuj soczewicę z warzywami i zblenduj częściowo',
    baseServings: 8,
    ingredients: ing([
      ['Soczewica czerwona', 400, 'g'],
      ['Marchew', 5, 'szt.'],
      ['Cebula', 2, 'szt.'],
      ['Bulion warzywny', 2000, 'ml'],
      ['Pomidory krojone', 400, 'g'],
      ['Kumin mielony', 1, 'łyżeczka'],
    ]),
    steps: [
      'Zeszklij cebulę, dodaj startą marchew i kumin.',
      'Wsyp soczewicę, wlej bulion i pomidory.',
      'Gotuj 25 minut, zblenduj połowę zupy.',
    ],
  },
  {
    id: 'ratatouille',
    name: 'Ratatouille',
    source: BUILT_IN,
    tags: ['glowne'],
    jarMl: 400,
    cookMinutes: 45,
    activeMinutes: 25,
    firstStep: 'podsmaż warzywa partiami i duś w pomidorach',
    baseServings: 8,
    ingredients: ing([
      ['Bakłażan', 2, 'szt.'],
      ['Cukinia', 2, 'szt.'],
      ['Papryka', 3, 'szt.'],
      ['Cebula', 2, 'szt.'],
      ['Pomidory krojone', 1200, 'g'],
      ['Zioła prowansalskie', 2, 'łyżeczki'],
      ['Oliwa', 4, 'łyżki'],
    ]),
    steps: [
      'Warzywa pokrój w kostkę 2 cm.',
      'Podsmaż partiami bakłażana, cukinię i paprykę.',
      'Połącz z cebulą i pomidorami, dodaj zioła.',
      'Duś 25 minut pod przykryciem.',
    ],
  },
  {
    id: 'pomidorowa-z-fasola',
    name: 'Zupa pomidorowa z białą fasolą',
    source: BUILT_IN,
    tags: ['zupa', 'straczki'],
    jarMl: 500,
    cookMinutes: 30,
    activeMinutes: 10,
    keywords: 'fasola',
    firstStep: 'gotuj pomidory z fasolą i warzywami',
    baseServings: 8,
    ingredients: ing([
      ['Fasola biała (puszka, odsączona)', 720, 'g'],
      ['Passata pomidorowa', 1400, 'ml'],
      ['Bulion warzywny', 1000, 'ml'],
      ['Marchew', 2, 'szt.'],
      ['Seler naciowy', 2, 'łodygi'],
      ['Bazylia suszona', 2, 'łyżeczki'],
    ]),
    steps: [
      'Podsmaż marchew i seler w kostce.',
      'Wlej passatę i bulion, dodaj fasolę i bazylię.',
      'Gotuj 20 minut, dopraw.',
    ],
  },
  {
    id: 'leczo-ciecierzyca',
    name: 'Leczo z cukinią i ciecierzycą',
    source: BUILT_IN,
    tags: ['glowne', 'straczki'],
    jarMl: 500,
    cookMinutes: 40,
    activeMinutes: 20,
    firstStep: 'podsmaż paprykę i cukinię, duś w pomidorach',
    baseServings: 8,
    ingredients: ing([
      ['Papryka (mix kolorów)', 5, 'szt.'],
      ['Cukinia', 2, 'szt.'],
      ['Ciecierzyca (puszka, odsączona)', 480, 'g'],
      ['Cebula', 3, 'szt.'],
      ['Pomidory krojone', 800, 'g'],
      ['Koncentrat pomidorowy', 2, 'łyżki'],
      ['Papryka wędzona', 2, 'łyżeczki'],
    ]),
    steps: [
      'Zeszklij cebulę, dodaj paprykę wędzoną.',
      'Dodaj paprykę i cukinię w kostce, smaż 5 minut.',
      'Wlej pomidory, dodaj koncentrat i ciecierzycę.',
      'Duś 25 minut, aż warzywa zmiękną.',
    ],
  },
  {
    id: 'gulasz-pieczarki',
    name: 'Gulasz z pieczarek i papryki',
    source: BUILT_IN,
    tags: ['glowne'],
    jarMl: 500,
    cookMinutes: 35,
    activeMinutes: 20,
    keywords: 'grzyby nabiał',
    firstStep: 'podsmaż pieczarki partiami, dodaj paprykę i duś',
    baseServings: 8,
    ingredients: ing([
      ['Pieczarki', 1200, 'g'],
      ['Papryka czerwona', 3, 'szt.'],
      ['Cebula', 2, 'szt.'],
      ['Passata pomidorowa', 500, 'ml'],
      ['Śmietana 18%', 200, 'ml'],
      ['Papryka słodka', 2, 'łyżeczki'],
    ]),
    steps: [
      'Pieczarki pokrój na ćwiartki i podsmaż partiami na mocnym ogniu.',
      'Dodaj cebulę i paprykę, smaż 5 minut.',
      'Wlej passatę, duś 15 minut.',
      'Zahartuj śmietanę i wmieszaj na koniec.',
    ],
  },
  {
    id: 'bigos-wege',
    name: 'Bigos wegetariański z grzybami',
    source: BUILT_IN,
    tags: ['glowne'],
    jarMl: 500,
    cookMinutes: 100,
    activeMinutes: 20,
    keywords: 'grzyby',
    firstStep: 'połącz obie kapusty z grzybami i duś na małym ogniu',
    tip: 'Bigos jest najlepszy po odgrzaniu, więc świetnie nadaje się na koniec tygodnia.',
    baseServings: 8,
    ingredients: ing([
      ['Kapusta kiszona', 1000, 'g'],
      ['Kapusta biała', 600, 'g'],
      ['Pieczarki', 500, 'g'],
      ['Grzyby suszone', 30, 'g'],
      ['Śliwki suszone', 100, 'g'],
      ['Koncentrat pomidorowy', 3, 'łyżki'],
      ['Ziele angielskie', 4, 'szt.'],
    ]),
    steps: [
      'Grzyby suszone namocz, kapustę kiszoną odciśnij i posiekaj.',
      'Podsmaż pieczarki z cebulą.',
      'Połącz z obiema kapustami, grzybami z wodą z moczenia i śliwkami.',
      'Duś ok. 1,5 h na małym ogniu, często mieszając.',
    ],
  },
  {
    id: 'kapusniak-wege',
    name: 'Kapuśniak na wędzonej papryce',
    source: BUILT_IN,
    tags: ['zupa'],
    jarMl: 500,
    cookMinutes: 45,
    activeMinutes: 15,
    firstStep: 'podsmaż warzywa z wędzoną papryką, dodaj kapustę i bulion',
    baseServings: 8,
    ingredients: ing([
      ['Kapusta kiszona', 600, 'g'],
      ['Ziemniaki', 5, 'szt.'],
      ['Marchew', 2, 'szt.'],
      ['Cebula', 1, 'szt.'],
      ['Bulion warzywny', 2500, 'ml'],
      ['Papryka wędzona', 2, 'łyżeczki'],
      ['Liść laurowy', 2, 'szt.'],
    ]),
    steps: [
      'Podsmaż cebulę i marchew z papryką wędzoną.',
      'Dodaj posiekaną kapustę, bulion i liście laurowe, gotuj 15 minut.',
      'Dodaj ziemniaki w kostce, gotuj do miękkości.',
    ],
  },
  {
    id: 'krupnik-wege',
    name: 'Krupnik jęczmienny',
    source: BUILT_IN,
    tags: ['zupa'],
    jarMl: 500,
    cookMinutes: 45,
    activeMinutes: 15,
    firstStep: 'gotuj warzywa w bulionie, dodaj kaszę',
    baseServings: 8,
    ingredients: ing([
      ['Bulion warzywny', 2500, 'ml'],
      ['Kasza jęczmienna', 150, 'g'],
      ['Ziemniaki', 4, 'szt.'],
      ['Marchew', 3, 'szt.'],
      ['Pietruszka (korzeń)', 2, 'szt.'],
      ['Seler', 0.25, 'szt.'],
      ['Natka pietruszki', 1, 'pęczek'],
    ]),
    steps: [
      'Zagotuj bulion, dodaj warzywa w kostce i kaszę.',
      'Gotuj 25 minut.',
      'Dodaj ziemniaki, gotuj do miękkości, posyp natką.',
    ],
  },
  {
    id: 'pulpety-soczewica',
    name: 'Pulpety z soczewicy w sosie pomidorowym',
    source: BUILT_IN,
    tags: ['glowne', 'straczki'],
    jarMl: 500,
    cookMinutes: 50,
    activeMinutes: 30,
    keywords: 'jajka',
    firstStep: 'uformuj pulpety, podpiecz i gotuj w sosie',
    baseServings: 8,
    ingredients: ing([
      ['Soczewica zielona (ugotowana)', 800, 'g'],
      ['Płatki owsiane', 120, 'g'],
      ['Jajka', 2, 'szt.'],
      ['Cebula', 2, 'szt.'],
      ['Passata pomidorowa', 1400, 'ml'],
      ['Koperek', 1, 'pęczek'],
    ]),
    steps: [
      'Zmiel soczewicę z płatkami, jajkami i połową cebuli.',
      'Uformuj pulpety i podpiecz 15 minut w 200°C.',
      'Zagotuj passatę z resztą cebuli, włóż pulpety.',
      'Gotuj 15 minut, na koniec dodaj koperek.',
    ],
  },
  {
    id: 'gulasz-bataty',
    name: 'Gulasz z ciecierzycy i batatów',
    source: BUILT_IN,
    tags: ['glowne', 'straczki'],
    jarMl: 400,
    cookMinutes: 40,
    activeMinutes: 15,
    firstStep: 'podsmaż przyprawy, dodaj bataty, ciecierzycę i pomidory',
    baseServings: 8,
    ingredients: ing([
      ['Bataty', 1000, 'g'],
      ['Ciecierzyca (puszka, odsączona)', 720, 'g'],
      ['Pomidory krojone', 800, 'g'],
      ['Bulion warzywny', 500, 'ml'],
      ['Cebula', 2, 'szt.'],
      ['Kumin mielony', 2, 'łyżeczki'],
      ['Cynamon', 0.5, 'łyżeczki'],
    ]),
    steps: [
      'Zeszklij cebulę z kuminem i cynamonem.',
      'Dodaj bataty w kostce, ciecierzycę, pomidory i bulion.',
      'Duś 25 minut, aż bataty zmiękną.',
    ],
  },
  {
    id: 'krem-brokul',
    name: 'Zupa krem z brokułów',
    source: BUILT_IN,
    tags: ['zupa'],
    jarMl: 500,
    cookMinutes: 30,
    activeMinutes: 10,
    firstStep: 'ugotuj brokuły z ziemniakami i zblenduj',
    baseServings: 8,
    ingredients: ing([
      ['Brokuły', 3, 'szt.'],
      ['Ziemniaki', 3, 'szt.'],
      ['Cebula', 1, 'szt.'],
      ['Czosnek', 3, 'ząbki'],
      ['Bulion warzywny', 2000, 'ml'],
    ]),
    steps: [
      'Zeszklij cebulę z czosnkiem.',
      'Dodaj ziemniaki i bulion, gotuj 10 minut.',
      'Dodaj różyczki brokułów, gotuj 8 minut i zblenduj.',
    ],
  },
];

// Free photos from Unsplash (unsplash.com/license: free to use, no attribution required).
const PHOTOS: Record<string, string> = {
  'curry-ciecierzyca': '1731328351443-ea233d9b8037',
  'krem-z-dyni': '1476718406336-bb5a9690ee2a',
  'chili-sin-carne': '1638329389022-daef2efb71b3',
  dal: '1627366422957-3efa9c6df0fc',
  'zupa-soczewicowa': '1530734575165-ce39d996fbaa',
  ratatouille: '1572453800999-e8d2d1589b7c',
  'pomidorowa-z-fasola': '1603105037880-880cd4edfb0d',
  'leczo-ciecierzyca': '1634234498505-51b316832b28',
  'gulasz-pieczarki': '1596797038530-2c107229654b',
  'bigos-wege': '1695089027936-465ca9835017',
  'kapusniak-wege': '1744094127448-90d2a828ed08',
  'krupnik-wege': '1665593998976-d957f2827fe7',
  'pulpety-soczewica': '1565086869529-8c7802cca7a0',
  'gulasz-bataty': '1540432797114-187727adf19b',
  'krem-brokul': '1578859318509-62790b079366',
};

for (const r of RECIPES) {
  const id = PHOTOS[r.id];
  if (id) r.image = `https://images.unsplash.com/photo-${id}?w=900&q=70&auto=format&fit=crop`;
}

export const TAG_LABEL: Record<Tag, string> = { zupa: 'Zupy', glowne: 'Dania główne', straczki: 'Strączki' };
