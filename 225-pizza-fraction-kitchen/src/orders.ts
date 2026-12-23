import { OrderSpec } from './types';

export const SHIFT_ORDERS: OrderSpec[] = [
  {
    id: 1,
    title: 'Margherita Classica',
    shape: 'round',
    texture: 'pizza_margherita_round',
    numerator: 1,
    denominator: 2,
    hint: 'Place 2 opposite radial cuts to make halves (1/2).',
  },
  {
    id: 2,
    title: 'Pepperoni Tradizionale',
    shape: 'round',
    texture: 'pizza_pepperoni_round',
    numerator: 3,
    denominator: 4,
    hint: 'Place 4 equal radial cuts to make fourths (1/4).',
  },
  {
    id: 3,
    title: 'Sicilian Ortolana',
    shape: 'rect',
    texture: 'pizza_veggie_rect',
    numerator: 2,
    denominator: 3,
    hint: 'Place 2 evenly spaced cuts to make thirds (1/3).',
  },
  {
    id: 4,
    title: 'Margherita Tre Parti',
    shape: 'round',
    texture: 'pizza_margherita_round',
    numerator: 2,
    denominator: 3,
    hint: 'Place 3 evenly spaced spokes (120° apart) for thirds!',
  },
  {
    id: 5,
    title: 'Sicilian Pepperoni',
    shape: 'rect',
    texture: 'pizza_pepperoni_rect',
    numerator: 3,
    denominator: 4,
    hint: 'Make 4 equal strips or a 2×2 grid for fourths (1/4).',
  },
  {
    id: 6,
    title: 'Pepperoni Sesta',
    shape: 'round',
    texture: 'pizza_pepperoni_round',
    numerator: 5,
    denominator: 6,
    hint: 'Place 6 equal spokes (60° apart) for sixths (1/6).',
  },
  {
    id: 7,
    title: 'Sicilian Ortolana',
    shape: 'rect',
    texture: 'pizza_veggie_rect',
    numerator: 5,
    denominator: 6,
    hint: 'Make a 3×2 grid or 6 equal strips for sixths (1/6).',
  },
  {
    id: 8,
    title: 'Margherita Gran Finale',
    shape: 'round',
    texture: 'pizza_margherita_round',
    numerator: 7,
    denominator: 8,
    hint: 'Place 8 equal spokes (45° apart) for eighths (1/8)!',
  },
];

export const CRITIC_QUIPS = {
  waiting: [
    'Make every slice identical!',
    'My monocle spots uneven cuts!',
    'Precision is true artistry.',
    'Equal shares only, chef!',
  ],
  delighted: [
    'Bellissimo! Magnifico!',
    'Perfetto! Exact unit fractions!',
    'Exquisite symmetry, bravissimo!',
    'A culinary masterpiece!',
  ],
  unequal: [
    'Preposterous! Unequal slices!',
    'One slice is bigger! Unacceptable!',
    'My fairness sensor says NO!',
    'Re-cut! Every share must match!',
  ],
  wrongDenom: [
    'Equal slices, wrong unit fraction!',
    'Check the bottom number on the ticket!',
  ],
  wrongCount: [
    'Count the slices on my plate!',
    'Check the top number on the ticket!',
  ],
  cleanup: [
    'Flour everywhere! Clean up, pronto!',
    'Rush-hour mess! Clear the board!',
  ],
};
