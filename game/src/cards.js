// The Lantern Duel card pool: 28 unique cards in three families.
// Ember (coral triangles) attacks, Tide (mint circles) defends and heals,
// Gilt (gold diamonds) is trickery: draw, energy, poison and lantern-light.
// Every effect is data here; duel.js is the only place that resolves it.

export const FAMILIES = {
  ember: { label: 'EMBER', shape: '▲', colour: '#ff6b4a', deep: '#8f2b16' },
  tide: { label: 'TIDE', shape: '●', colour: '#2fd6a3', deep: '#0c5f4a' },
  gilt: { label: 'GILT', shape: '◆', colour: '#ffb52e', deep: '#7a4d00' },
};

export const CARDS = [
  // --- Ember: direct harm, burn, and finishing blows ---
  { id: 'spark-hook', name: 'Spark Hook', family: 'ember', cost: 1, icon: 'hook',
    text: 'Deal 7 damage.', dmg: 7 },
  { id: 'cinder-fan', name: 'Cinder Fan', family: 'ember', cost: 1, icon: 'flame',
    text: 'Deal 5 damage. Apply 2 Burn.', dmg: 5, burn: 2 },
  { id: 'brazier-slam', name: 'Brazier Slam', family: 'ember', cost: 2, icon: 'brazier',
    text: 'Deal 13 damage.', dmg: 13 },
  { id: 'firework-kite', name: 'Firework Kite', family: 'ember', cost: 2, icon: 'kite',
    text: 'Deal 9 damage. Draw 1 card.', dmg: 9, draw: 1 },
  { id: 'oil-lantern', name: 'Oil Lantern', family: 'ember', cost: 1, icon: 'lantern',
    text: 'Apply 4 Burn.', burn: 4 },
  { id: 'ember-rain', name: 'Ember Rain', family: 'ember', cost: 3, icon: 'rain',
    text: 'Deal 8 damage twice. Apply 2 Burn.', dmg: 8, hits: 2, burn: 2 },
  { id: 'hot-coal-toss', name: 'Hot Coal Toss', family: 'ember', cost: 0, icon: 'coal',
    text: 'Deal 4 damage.', dmg: 4 },
  { id: 'dragon-breath', name: 'Paper Dragon', family: 'ember', cost: 3, icon: 'dragon',
    text: 'Deal 20 damage. Apply 3 Burn.', dmg: 20, burn: 3 },
  { id: 'kindling-strike', name: 'Kindling Strike', family: 'ember', cost: 1, icon: 'stick',
    text: 'Deal 6 damage. Gain 1 Energy if it breaks Block.', dmg: 6, breakEnergy: 1 },
  { id: 'smoke-bomb', name: 'Smoke Bomb', family: 'ember', cost: 1, icon: 'smoke',
    text: 'Deal 4 damage. Gain 4 Block.', dmg: 4, block: 4 },

  // --- Tide: block, healing, and turning the river ---
  { id: 'reed-shield', name: 'Reed Shield', family: 'tide', cost: 1, icon: 'shield',
    text: 'Gain 7 Block.', block: 7 },
  { id: 'harbour-wall', name: 'Harbour Wall', family: 'tide', cost: 2, icon: 'wall',
    text: 'Gain 12 Block.', block: 12 },
  { id: 'moonwater', name: 'Moonwater Cup', family: 'tide', cost: 1, icon: 'moon',
    text: 'Heal 5. Draw 1 card.', heal: 5, draw: 1 },
  { id: 'tide-turn', name: 'Turn of Tide', family: 'tide', cost: 2, icon: 'wave',
    text: 'Gain 8 Block. Deal damage equal to half your Block.', block: 8, tideHit: true },
  { id: 'net-menders-knot', name: "Net-Mender's Knot", family: 'tide', cost: 1, icon: 'net',
    text: 'Gain 5 Block. Cleanse your Burn and Poison.', block: 5, cleanse: true },
  { id: 'pearl-guard', name: 'Pearl Guard', family: 'tide', cost: 2, icon: 'pearl',
    text: 'Gain 9 Block and 3 Shield that never fades.', block: 9, shield: 3 },
  { id: 'still-water', name: 'Still Water', family: 'tide', cost: 0, icon: 'drop',
    text: 'Gain 4 Block.', block: 4 },
  { id: 'river-song', name: 'River Song', family: 'tide', cost: 2, icon: 'bell',
    text: 'Heal 7. Gain 4 Block.', heal: 7, block: 4 },
  { id: 'anchor-drop', name: 'Anchor Drop', family: 'tide', cost: 2, icon: 'anchor',
    text: 'Gain 6 Block. Deal 7 damage.', block: 6, dmg: 7 },

  // --- Gilt: draw, energy, poison, and lantern tricks ---
  { id: 'market-rumour', name: 'Market Rumour', family: 'gilt', cost: 1, icon: 'scroll',
    text: 'Draw 2 cards.', draw: 2 },
  { id: 'second-wick', name: 'Second Wick', family: 'gilt', cost: 0, icon: 'wick',
    text: 'Gain 1 Energy. Draw 1 card.', energy: 1, draw: 1 },
  { id: 'eel-venom', name: 'Eel Venom', family: 'gilt', cost: 1, icon: 'eel',
    text: 'Apply 4 Poison.', poison: 4 },
  { id: 'gilded-oar', name: 'Gilded Oar', family: 'gilt', cost: 1, icon: 'oar',
    text: 'Deal 5 damage. Draw 1 card.', dmg: 5, draw: 1 },
  { id: 'festival-drum', name: 'Festival Drum', family: 'gilt', cost: 2, icon: 'drum',
    text: 'Gain 2 Energy. Draw 1 card.', energy: 2, draw: 1 },
  { id: 'mirror-lantern', name: 'Mirror Lantern', family: 'gilt', cost: 2, icon: 'mirror',
    text: 'Gain Shield equal to the rival intent. Draw 1.', mirrorShield: true, draw: 1 },
  { id: 'star-chart', name: 'Star Chart', family: 'gilt', cost: 1, icon: 'star',
    text: 'Draw 2 cards. Discard nothing; keep the light.', draw: 2, energy: 0 },
  { id: 'night-market-tax', name: 'Night-Market Tax', family: 'gilt', cost: 2, icon: 'coin',
    text: 'Deal 6 damage. Steal 8 Block from the rival.', dmg: 6, stealBlock: 8 },
  { id: 'vesper-bell', name: 'Vesper Bell', family: 'gilt', cost: 3, icon: 'vesper',
    text: 'Apply 5 Poison and 3 Burn. Draw 2.', poison: 5, burn: 3, draw: 2 },
];

export const CARD_BY_ID = new Map(CARDS.map((card) => [card.id, card]));

// The 34-card deck the player shuffles each duel: cheap staples appear
// twice, finishers once, so every hand holds a real decision.
export const DECK_RECIPE = [
  'spark-hook', 'spark-hook', 'cinder-fan', 'cinder-fan', 'brazier-slam',
  'firework-kite', 'oil-lantern', 'ember-rain', 'hot-coal-toss', 'hot-coal-toss',
  'dragon-breath', 'kindling-strike', 'smoke-bomb',
  'reed-shield', 'reed-shield', 'harbour-wall', 'moonwater', 'tide-turn',
  'net-menders-knot', 'pearl-guard', 'still-water', 'still-water',
  'river-song', 'anchor-drop',
  'market-rumour', 'second-wick', 'second-wick', 'eel-venom', 'gilded-oar',
  'festival-drum', 'mirror-lantern', 'star-chart', 'night-market-tax',
  'vesper-bell',
];

// Three rivals in sequence, each with a readable intent pattern the player
// can counter: Sela teaches, Rook pressures, Mother Vesper punishes greed.
export const RIVALS = [
  {
    id: 'sela', name: 'SELA', title: 'the Net-Mender', hp: 62, hue: '#2fd6a3',
    hat: 'wide', quote: 'Mind the nets, little lantern. Mind them well.',
    pattern: [
      { kind: 'attack', amount: 9, label: 'Hook Swing' },
      { kind: 'block', amount: 10, label: 'Net Wall' },
      { kind: 'attack', amount: 11, label: 'Oar Crack' },
      { kind: 'burn', amount: 3, label: 'Lamp Oil' },
    ],
  },
  {
    id: 'rook', name: 'CAPTAIN ROOK', title: 'of the Black Barge', hp: 88, hue: '#ff6b4a',
    hat: 'tricorn', quote: 'Your light pays my toll tonight.',
    pattern: [
      { kind: 'attack', amount: 13, label: 'Barge Ram' },
      { kind: 'attack', amount: 10, label: 'Chain Lash' },
      { kind: 'block', amount: 14, label: 'Hull Plates' },
      { kind: 'poison', amount: 4, label: 'Bilge Venom' },
      { kind: 'attack', amount: 17, label: 'Keel Breaker' },
    ],
  },
  {
    id: 'vesper', name: 'MOTHER VESPER', title: 'the Lantern Queen', hp: 112, hue: '#ffb52e',
    hat: 'crown', quote: 'Every lantern on this river answers to me.',
    pattern: [
      { kind: 'attack', amount: 15, label: 'Queen’s Rebuke' },
      { kind: 'burn', amount: 4, label: 'Vesper Flame' },
      { kind: 'block', amount: 16, label: 'Gilt Aegis' },
      { kind: 'attack', amount: 19, label: 'Drowning Bell' },
      { kind: 'poison', amount: 5, label: 'Eel Court' },
      { kind: 'attack', amount: 12, label: 'Paper Storm' },
    ],
  },
];
