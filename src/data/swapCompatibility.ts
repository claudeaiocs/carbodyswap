/**
 * Body swap and donor compatibility data.
 * Compiled from kit car forums, LocostBuilders, PistonHeads, and community sources.
 */

export interface SwapPairing {
  donor: string;       // car ID or component description
  recipient: string;   // car ID or description
  type: 'body' | 'engine' | 'drivetrain' | 'subframe' | 'suspension';
  difficulty: 'easy' | 'moderate' | 'hard';
  popularity: 'common' | 'occasional' | 'rare';
  notes: string;
  source?: string;     // forum/community reference
}

export const swapPairings: SwapPairing[] = [
  // TVR family swaps (shared chassis)
  { donor: 'tvr-griffith', recipient: 'tvr-chimaera', type: 'body', difficulty: 'moderate', popularity: 'occasional', notes: 'Same 2286mm wheelbase backbone chassis. Body panels not interchangeable but chassis is essentially identical.' },
  { donor: 'tvr-chimaera', recipient: 'tvr-griffith', type: 'body', difficulty: 'moderate', popularity: 'occasional', notes: 'Reverse swap also possible. Chimaera body is wider (1865mm vs 1720mm).' },

  // Nissan S-chassis swaps
  { donor: 'nissan-s13', recipient: 'nissan-s13', type: 'body', difficulty: 'easy', popularity: 'common', notes: '"Sileighty" — S13 Silvia coupe front on 180SX hatchback body. Iconic drift look.', source: 'Zilvia.net' },
  { donor: 'nissan-s14', recipient: 'nissan-s13', type: 'subframe', difficulty: 'moderate', popularity: 'common', notes: 'S14 subframes in S13 for wider track. Requires some modification.', source: 'S-Chassis.com' },

  // VW Beetle platform swaps
  { donor: 'vw-beetle', recipient: 'vw-beetle', type: 'body', difficulty: 'easy', popularity: 'common', notes: 'Beetle pan + aftermarket fibreglass body = the original kit car formula. Beach buggies, Baja bugs, speedster replicas.' },

  // Ford Sierra donor
  { donor: 'ford-sierra', recipient: 'robin-hood-2b', type: 'drivetrain', difficulty: 'easy', popularity: 'common', notes: 'Sierra provides engine, gearbox, diff, front uprights, steering rack. The classic budget kit car donor.', source: 'LocostBuilders' },
  { donor: 'ford-sierra', recipient: 'westfield-sei', type: 'drivetrain', difficulty: 'easy', popularity: 'common', notes: 'Westfield accepts full Sierra running gear.', source: 'LocostBuilders' },
  { donor: 'ford-sierra', recipient: 'ac-cobra-replica', type: 'drivetrain', difficulty: 'moderate', popularity: 'common', notes: 'Budget Cobra build using Sierra mechanicals instead of Jaguar.', source: 'Kit Car Magazine' },

  // MGB swaps
  { donor: 'mx5-na', recipient: 'mgb-gt', type: 'subframe', difficulty: 'moderate', popularity: 'common', notes: 'Frontline MX-5 subframe conversion gives the MGB modern handling. Very well-documented.', source: 'MG Experience' },
  { donor: 'mgb-gt', recipient: 'mgb-gt', type: 'engine', difficulty: 'easy', popularity: 'common', notes: 'Rover V8 into MGB — the factory did this! MGB GT V8 (1973-76). Bolt-in conversion kits widely available.' },

  // Fiero exotic body swaps
  { donor: 'pontiac-fiero', recipient: 'pontiac-fiero', type: 'body', difficulty: 'moderate', popularity: 'common', notes: 'Ferrari 355/360 replica body kits bolt onto Fiero space frame. The world\'s most body-swapped car.', source: 'PennocksFieroForum' },

  // Datsun Z engine swaps
  { donor: 'datsun-240z', recipient: 'datsun-240z', type: 'engine', difficulty: 'moderate', popularity: 'common', notes: 'LS V8 swap is the most popular. Aftermarket subframe kits from multiple manufacturers.', source: 'HybridZ' },

  // Lotus Elise engine swaps
  { donor: 'lotus-elise-s1', recipient: 'lotus-elise-s1', type: 'engine', difficulty: 'moderate', popularity: 'common', notes: 'Honda K20 swap replaces unreliable K-Series. Multiple kit manufacturers offer solutions.', source: 'SelocOnline' },

  // Jaguar IRS as universal donor
  { donor: 'jaguar-e-type', recipient: 'ac-cobra-replica', type: 'suspension', difficulty: 'easy', popularity: 'common', notes: 'Jaguar IRS unit is the standard rear suspension for Cobra replicas. Self-contained assembly bolts in.' },
  { donor: 'jaguar-e-type', recipient: 'pilgrim-sumo', type: 'suspension', difficulty: 'easy', popularity: 'common', notes: 'Pilgrim Sumo designed around Jaguar XJ6/XJS IRS.' },
];

/** Dimensional compatibility groups — cars with similar wheelbases that could potentially swap */
export const wheelbaseGroups = [
  {
    label: '~2134mm (84")',
    cars: ['lotus-elan'],
    notes: 'Compact classics',
  },
  {
    label: '~2200mm (87")',
    cars: ['fiat-x19', 'sunbeam-alpine', 'triumph-tr7', 'caterham-seven', 'westfield-sei', 'ginetta-g4'],
    notes: 'Small sports cars and kit cars. Very close dimensions — potential swap territory.',
  },
  {
    label: '~2265mm (89")',
    cars: ['mx5-na', 'mx5-nb', 'lotus-elise-s1'],
    notes: 'MX-5 and Elise share remarkably similar dimensions.',
  },
  {
    label: '~2286mm (90")',
    cars: ['tvr-cerbera', 'tvr-griffith', 'tvr-chimaera', 'ac-cobra-replica', 'robin-hood-2b'],
    notes: 'TVR family + Cobra replicas + kit cars all cluster at 90 inches. Not a coincidence — many designed around similar donor components.',
  },
  {
    label: '~2337mm (92")',
    cars: ['lotus-europa', 'jensen-healey', 'austin-healey-3000', 'mgb-gt', 'tvr-tuscan', 'datsun-240z'],
    notes: 'Classic British sports cars cluster here. Interesting swap potential.',
  },
  {
    label: '~2400mm (94.5")',
    cars: ['ford-escort-mk1', 'ford-escort-mk2', 'toyota-ae86', 'porsche-924', 'porsche-944', 'mr2-sw20', 'vw-beetle'],
    notes: 'Remarkable cluster: Escort, AE86, Porsche 924/944, MR2, and Beetle all share ~2400mm wheelbase.',
  },
  {
    label: '~2475mm (97.5")',
    cars: ['nissan-s13', 'volvo-p1800', 'reliant-scimitar', 'corvette-c3'],
    notes: 'Mid-size sports cars.',
  },
  {
    label: '~2525mm (99.5")',
    cars: ['nissan-s14'],
    notes: 'Slightly longer S-chassis.',
  },
  {
    label: '~2570-2608mm (101-103")',
    cars: ['bmw-e30', 'ford-cortina-mk3', 'ford-sierra'],
    notes: 'Saloon-based platforms. Sierra running gear is king for kit cars in this size range.',
  },
  {
    label: '~2700mm (106")',
    cars: ['bmw-e36', 'ford-mustang-1'],
    notes: 'Larger platforms. E36 and first-gen Mustang are surprisingly similar in wheelbase.',
  },
];

/** Kit car donor hierarchy (UK market) */
export const donorHierarchy = [
  { rank: 1, donor: 'Ford Sierra', usage: 'Seven-style kits, Cobra replicas, numerous specials', era: 'Classic' },
  { rank: 2, donor: 'Ford Cortina Mk3/Mk4', usage: 'Locost builds, budget specials', era: 'Classic' },
  { rank: 3, donor: 'Ford Escort Mk1/Mk2', usage: 'Rally shells, some kit cars', era: 'Classic' },
  { rank: 4, donor: 'Jaguar XJ6/XJS', usage: 'Cobra replicas (IRS + engine), GT kits', era: 'Classic' },
  { rank: 5, donor: 'Mazda MX-5 NA/NB', usage: 'Modern donor for Westfield, Caterham, MGB conversions', era: 'Modern' },
  { rank: 6, donor: 'BMW E36/E46', usage: 'Increasingly popular modern donor for performance kits', era: 'Modern' },
  { rank: 7, donor: 'Toyota MR2', usage: 'Mid-engine project donor', era: 'Modern' },
];
