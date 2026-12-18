// Duel rules for Lantern Duel: deck, hand, energy, block and status,
// the Lantern Chain combo, readable rival intent, and the three-rival run.
// Pure state transitions only; render.js draws, main.js drives input.

import { CARD_BY_ID, DECK_RECIPE, RIVALS } from './cards.js';

export const PLAYER_MAX_HP = 50;
export const ENERGY_PER_TURN = 3;
export const HAND_SIZE = 5;
export const CHAIN_BURST_AT = 3;
export const CHAIN_BURST_DAMAGE = 6;

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function shuffled(ids, rng) {
  const pile = ids.slice();
  for (let i = pile.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [pile[i], pile[j]] = [pile[j], pile[i]];
  }
  return pile;
}

function freshFighter(hp) {
  return { hp, maxHp: hp, block: 0, shield: 0, burn: 0, poison: 0 };
}

export function newRun(seed) {
  return {
    rng: makeRng(seed),
    screen: 'title',
    rivalIndex: 0,
    player: freshFighter(PLAYER_MAX_HP),
    rival: freshFighter(RIVALS[0].hp),
    deck: [], hand: [], discard: [],
    energy: ENERGY_PER_TURN,
    turn: 1,
    chain: 0,
    intentStep: 0,
    score: 0,
    cardsPlayed: 0,
    biggestHit: 0,
    log: [],
    lastPlayed: null,
    busy: false,
  };
}

export function currentRival(state) {
  return RIVALS[state.rivalIndex];
}

export function currentIntent(state) {
  const pattern = currentRival(state).pattern;
  return pattern[state.intentStep % pattern.length];
}

export function startDuel(state) {
  const rival = currentRival(state);
  state.rival = freshFighter(rival.hp);
  state.player.block = 0;
  state.player.shield = 0;
  state.player.burn = 0;
  state.player.poison = 0;
  state.deck = shuffled(DECK_RECIPE, state.rng);
  state.discard = [];
  state.hand = [];
  state.turn = 1;
  state.chain = 0;
  state.intentStep = 0;
  state.lastPlayed = null;
  state.screen = 'battle';
  beginPlayerTurn(state, true);
  pushLog(state, `${rival.name}, ${rival.title}, takes the far seat.`);
  return state;
}

function pushLog(state, line) {
  state.log.unshift(line);
  state.log = state.log.slice(0, 4);
}

export function drawCards(state, count) {
  let drawn = 0;
  for (let i = 0; i < count; i += 1) {
    if (state.deck.length === 0) {
      if (state.discard.length === 0) break;
      state.deck = shuffled(state.discard, state.rng);
      state.discard = [];
      pushLog(state, 'The discard is shuffled back into the deck.');
    }
    state.hand.push(state.deck.pop());
    drawn += 1;
  }
  return drawn;
}

// Damage first eats Shield (which never fades), then Block, then lanterns.
// Returns how much reached the lanterns and how much was absorbed.
export function dealDamage(fighter, amount) {
  let left = amount;
  const shieldHit = Math.min(fighter.shield, left);
  fighter.shield -= shieldHit;
  left -= shieldHit;
  const blockHit = Math.min(fighter.block, left);
  fighter.block -= blockHit;
  left -= blockHit;
  fighter.hp = Math.max(0, fighter.hp - left);
  return { through: left, absorbed: shieldHit + blockHit, brokeBlock: blockHit > 0 && fighter.block === 0 };
}

function tickStatus(state, fighter, who) {
  const events = [];
  if (fighter.burn > 0) {
    const hit = dealDamage(fighter, fighter.burn);
    events.push({ type: 'burn', who, amount: fighter.burn, through: hit.through });
    fighter.burn = Math.max(0, fighter.burn - 1);
  }
  if (fighter.poison > 0) {
    fighter.hp = Math.max(0, fighter.hp - fighter.poison);
    events.push({ type: 'poison', who, amount: fighter.poison, through: fighter.poison });
    fighter.poison = Math.max(0, fighter.poison - 1);
  }
  return events;
}

export function beginPlayerTurn(state, first = false) {
  state.energy = ENERGY_PER_TURN;
  state.chain = 0;
  state.player.block = 0;
  const keep = state.hand.length;
  drawCards(state, Math.max(0, HAND_SIZE - keep));
  if (!first) state.turn += 1;
}

// Play hand[index]. Returns a list of events render.js animates, or null
// when the card cannot be afforded. The Lantern Chain counts every card
// played this turn; the third one bursts for bonus damage and a draw.
export function playCard(state, index) {
  const id = state.hand[index];
  if (!id || state.busy) return null;
  const card = CARD_BY_ID.get(id);
  if (card.cost > state.energy) return null;
  state.energy -= card.cost;
  state.hand.splice(index, 1);
  state.discard.push(id);
  state.chain += 1;
  state.cardsPlayed += 1;
  state.lastPlayed = id;
  const events = [{ type: 'played', card, chain: state.chain }];
  const rival = state.rival;
  const player = state.player;

  if (card.block) { player.block += card.block; events.push({ type: 'block', who: 'player', amount: card.block }); }
  if (card.shield) { player.shield += card.shield; events.push({ type: 'shield', who: 'player', amount: card.shield }); }
  if (card.heal) {
    const healed = Math.min(card.heal, player.maxHp - player.hp);
    player.hp += healed;
    events.push({ type: 'heal', who: 'player', amount: healed });
  }
  if (card.cleanse) { player.burn = 0; player.poison = 0; events.push({ type: 'cleanse', who: 'player' }); }
  if (card.mirrorShield) {
    const amount = currentIntent(state).amount;
    player.shield += amount;
    events.push({ type: 'shield', who: 'player', amount });
  }
  if (card.stealBlock) {
    const stolen = Math.min(card.stealBlock, rival.block);
    rival.block -= stolen;
    player.block += stolen;
    events.push({ type: 'steal', amount: stolen });
  }

  let damage = card.dmg || 0;
  if (card.tideHit) damage += Math.floor(player.block / 2);
  const hits = card.hits || (damage > 0 ? 1 : 0);
  for (let h = 0; h < hits; h += 1) {
    const hit = dealDamage(rival, damage);
    state.score += hit.through * 10;
    state.biggestHit = Math.max(state.biggestHit, hit.through);
    events.push({ type: 'damage', who: 'rival', amount: damage, through: hit.through, absorbed: hit.absorbed });
    if (card.breakEnergy && hit.brokeBlock) {
      state.energy += card.breakEnergy;
      events.push({ type: 'energy', amount: card.breakEnergy });
    }
  }
  if (card.burn) { rival.burn += card.burn; events.push({ type: 'apply-burn', who: 'rival', amount: card.burn }); }
  if (card.poison) { rival.poison += card.poison; events.push({ type: 'apply-poison', who: 'rival', amount: card.poison }); }
  if (card.energy) { state.energy += card.energy; events.push({ type: 'energy', amount: card.energy }); }
  if (card.draw) events.push({ type: 'draw', amount: drawCards(state, card.draw) });

  if (state.chain === CHAIN_BURST_AT && rival.hp > 0) {
    const hit = dealDamage(rival, CHAIN_BURST_DAMAGE);
    state.score += hit.through * 10 + 50;
    events.push({ type: 'burst', who: 'rival', amount: CHAIN_BURST_DAMAGE, through: hit.through });
    events.push({ type: 'draw', amount: drawCards(state, 1) });
    pushLog(state, 'Lantern Chain! The third card bursts in gold light.');
  }
  pushLog(state, `You play ${card.name}.`);
  return events;
}

// End the player's turn: burn and poison tick on the rival, the rival acts
// on the intent everyone could read, then a fresh intent is telegraphed.
export function endTurn(state) {
  const events = [];
  state.discard.push(...state.hand);
  state.hand = [];
  events.push(...tickStatus(state, state.rival, 'rival'));
  if (state.rival.hp <= 0) return finishDuel(state, events);

  const intent = currentIntent(state);
  state.rival.block = 0;
  events.push({ type: 'rival-act', intent });
  if (intent.kind === 'attack') {
    const hit = dealDamage(state.player, intent.amount);
    events.push({ type: 'damage', who: 'player', amount: intent.amount, through: hit.through, absorbed: hit.absorbed });
  } else if (intent.kind === 'block') {
    state.rival.block += intent.amount;
    events.push({ type: 'block', who: 'rival', amount: intent.amount });
  } else if (intent.kind === 'burn') {
    state.player.burn += intent.amount;
    events.push({ type: 'apply-burn', who: 'player', amount: intent.amount });
  } else if (intent.kind === 'poison') {
    state.player.poison += intent.amount;
    events.push({ type: 'apply-poison', who: 'player', amount: intent.amount });
  }
  pushLog(state, `${currentRival(state).name}: ${intent.label}.`);
  state.intentStep += 1;

  events.push(...tickStatus(state, state.player, 'player'));
  if (state.player.hp <= 0) {
    state.screen = 'defeat';
    events.push({ type: 'defeat' });
    return events;
  }
  beginPlayerTurn(state);
  return events;
}

function finishDuel(state, events) {
  const rival = currentRival(state);
  state.score += 300 + state.player.hp * 5;
  events.push({ type: 'rival-down', rival });
  if (state.rivalIndex >= RIVALS.length - 1) {
    state.screen = 'victory';
    state.score += 500;
    events.push({ type: 'victory' });
  } else {
    state.screen = 'interlude';
    state.player.hp = Math.min(state.player.maxHp, state.player.hp + 8);
    events.push({ type: 'interlude', next: RIVALS[state.rivalIndex + 1] });
  }
  return events;
}

export function checkRivalDown(state) {
  if (state.rival.hp <= 0 && state.screen === 'battle') return finishDuel(state, []);
  return [];
}

export function nextRival(state) {
  state.rivalIndex += 1;
  return startDuel(state);
}

export function restartRun(state) {
  const fresh = newRun(Math.floor(Math.random() * 1e9));
  Object.assign(state, fresh);
  return startDuel(state);
}
