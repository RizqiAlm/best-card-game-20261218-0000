// Rendering for Lantern Duel: title cover, the duel table, interlude,
// victory and defeat. DOM cards on a fixed 1280x800 stage so card text
// stays large and readable in every screenshot, shrunk or full size.

import { CARD_BY_ID, FAMILIES, RIVALS } from './cards.js';
import { CHAIN_BURST_AT, currentIntent, currentRival } from './duel.js';
import { cardEmblem, lanternRow, lanternString, rivalPortrait } from './art.js';

export function cardHtml(card, options = {}) {
  const fam = FAMILIES[card.family];
  const classes = ['card', `fam-${card.family}`];
  if (options.selected) classes.push('selected');
  if (options.unaffordable) classes.push('unaffordable');
  if (options.giant) classes.push('giant');
  if (options.played) classes.push('played-card');
  const style = options.style ? ` style="${options.style}"` : '';
  const key = options.key ? `<span class="key-hint">${options.key}</span>` : '';
  return `<button type="button" class="${classes.join(' ')}" data-card="${card.id}"`
    + `${options.index !== undefined ? ` data-index="${options.index}"` : ''}${style}`
    + ` aria-label="${card.name}, cost ${card.cost}. ${card.text}">`
    + `<span class="card-band" style="background:${fam.colour}"></span>`
    + `<span class="cost-orb">${card.cost}</span>`
    + `<span class="family-shape" style="color:${fam.deep}">${fam.shape}</span>`
    + `<span class="card-name">${card.name}</span>`
    + `<span class="card-art" style="background:radial-gradient(circle at 50% 38%, #fff8e6, ${fam.colour}55 78%)">`
    + cardEmblem(card.icon, fam.deep) + '</span>'
    + `<span class="card-text">${card.text}</span>`
    + `<span class="card-family" style="color:${fam.deep}">${fam.shape} ${fam.label}</span>`
    + key + '</button>';
}

function cardBackHtml(style = '') {
  return `<span class="card-back" style="${style}" aria-hidden="true">`
    + '<span class="back-lantern">✦</span></span>';
}

function statusChips(fighter) {
  const chips = [];
  if (fighter.block > 0) chips.push(`<span class="chip block-chip">⛨ Block ${fighter.block}</span>`);
  if (fighter.shield > 0) chips.push(`<span class="chip shield-chip">◆ Shield ${fighter.shield}</span>`);
  if (fighter.burn > 0) chips.push(`<span class="chip burn-chip">▲ Burn ${fighter.burn}</span>`);
  if (fighter.poison > 0) chips.push(`<span class="chip poison-chip">● Poison ${fighter.poison}</span>`);
  return chips.length ? `<span class="chips">${chips.join('')}</span>` : '';
}

function intentHtml(state) {
  const intent = currentIntent(state);
  const icons = { attack: '▲', block: '⛨', burn: '▲', poison: '●' };
  const verbs = {
    attack: `will hit you for ${intent.amount}`,
    block: `will gain ${intent.amount} Block`,
    burn: `will set you alight: ${intent.amount} Burn`,
    poison: `will poison you: ${intent.amount} Poison`,
  };
  return `<div class="intent intent-${intent.kind}">`
    + `<span class="intent-icon">${icons[intent.kind]}</span>`
    + `<span class="intent-words"><strong>${intent.label} ${intent.amount}</strong>`
    + `<small>${verbs[intent.kind]} — counter it now</small></span></div>`;
}

function marketBackdrop() {
  return '<div class="backdrop" aria-hidden="true">'
    + '<div class="moon"></div>'
    + '<div class="stall stall-left"></div><div class="stall stall-right"></div>'
    + '<div class="water"></div>'
    + lanternString(13)
    + '</div>';
}

export function titleHtml(state) {
  const fanIds = ['dragon-breath', 'pearl-guard', 'vesper-bell', 'ember-rain', 'mirror-lantern'];
  const fan = fanIds.map((id, i) => {
    const tilt = (i - 2) * 11;
    const lift = Math.abs(i - 2) * 16;
    return cardHtml(CARD_BY_ID.get(id), {
      giant: true,
      style: `transform:rotate(${tilt}deg) translateY(${lift}px);z-index:${i === 2 ? 5 : i}`,
    });
  }).join('');
  const ladder = RIVALS.map((rival, i) =>
    `<span class="ladder-chip"><b>${i + 1}</b> ${rival.name} · ${rival.hp}♥</span>`).join('');
  return marketBackdrop()
    + '<section class="title-screen">'
    + `<div class="title-rival">${rivalPortrait(RIVALS[2], 'title-portrait')}</div>`
    + '<h1 class="game-title">LANTERN<br>DUEL</h1>'
    + '<p class="tagline">Cards on the floating night market — '
    + 'outplay three rivals, keep your lanterns lit.</p>'
    + `<div class="title-fan">${fan}</div>`
    + `<div class="ladder">${ladder}</div>`
    + '<div class="title-actions">'
    + '<button type="button" class="big-button" data-action="start">▶ &nbsp;START THE DUEL</button>'
    + '<button type="button" class="ghost-button" data-action="how">How to play</button>'
    + '</div>'
    + '<p class="controls-line">Click a card or press 1–5 then Enter · E ends your turn · M mutes</p>'
    + '</section>';
}

export function battleHtml(state, selected) {
  const rival = currentRival(state);
  const player = state.player;
  const foe = state.rival;
  const hand = state.hand.map((id, i) => {
    const card = CARD_BY_ID.get(id);
    const tilt = (i - (state.hand.length - 1) / 2) * 4;
    return cardHtml(card, {
      index: i,
      key: String(i + 1),
      selected: selected === i,
      unaffordable: card.cost > state.energy,
      style: `transform:rotate(${tilt}deg)`,
    });
  }).join('');
  const foeHand = [0, 1, 2, 3, 4].map((i) =>
    cardBackHtml(`transform:rotate(${(i - 2) * 9}deg) translateY(${Math.abs(i - 2) * 7}px)`)).join('');
  const energy = [0, 1, 2, 3, 4].map((i) =>
    `<span class="energy-orb${i < state.energy ? ' full' : ''}">${i < state.energy ? '✦' : ''}</span>`).join('');
  const chainPips = Array.from({ length: CHAIN_BURST_AT }, (_, i) =>
    `<span class="chain-pip${i < state.chain ? ' lit' : ''}"></span>`).join('');
  const played = state.lastPlayed
    ? cardHtml(CARD_BY_ID.get(state.lastPlayed), { played: true })
    : '<div class="played-empty">your last card<br>lands here</div>';
  const log = state.log.map((line) => `<div>${line}</div>`).join('');

  return marketBackdrop()
    + '<section class="battle-screen">'
    + '<header class="top-bar">'
    + `<div class="rival-plate">`
    + `<div class="rival-name">${rival.name} <small>${rival.title}</small></div>`
    + `<div class="life-line">${lanternRow(foe.hp, foe.maxHp, rival.hue)}`
    + `<span class="life-number">${foe.hp}<small>/${foe.maxHp} ♥</small></span>${statusChips(foe)}</div>`
    + '</div>'
    + intentHtml(state)
    + `<div class="score-plate"><span>SCORE</span><strong>${state.score}</strong>`
    + `<small>Rival ${state.rivalIndex + 1} of 3 · Turn ${state.turn}</small></div>`
    + '</header>'

    + '<div class="table-zone">'
    + `<div class="foe-side">${rivalPortrait(rival)}`
    + `<div class="foe-hand">${foeHand}</div>`
    + `<div class="foe-quote">“${rival.quote}”</div></div>`
    + '<div class="centre-table">'
    + `<div class="played-slot">${played}</div>`
    + `<div class="chain-meter"><span>LANTERN CHAIN</span><span class="chain-pips">${chainPips}</span>`
    + `<small>${state.chain >= CHAIN_BURST_AT ? 'burst!' : `play ${CHAIN_BURST_AT - state.chain} more card${CHAIN_BURST_AT - state.chain === 1 ? '' : 's'} for a burst`}</small></div>`
    + `<div class="battle-log">${log}</div>`
    + '</div>'
    + '<div class="pile-zone">'
    + `<div class="pile">${cardBackHtml()}<span>Deck<br><b>${state.deck.length}</b></span></div>`
    + `<div class="pile discard-pile">${cardBackHtml()}<span>Discard<br><b>${state.discard.length}</b></span></div>`
    + '</div>'
    + '</div>'

    + '<footer class="player-zone">'
    + '<div class="player-plate">'
    + '<div class="player-name">YOU · the Lantern Keeper</div>'
    + `<div class="life-line">${lanternRow(player.hp, player.maxHp, '#ffb52e')}`
    + `<span class="life-number">${player.hp}<small>/${player.maxHp} ♥</small></span></div>`
    + statusChips(player)
    + `<div class="energy-line"><span>ENERGY</span>${energy}<b>${state.energy}</b></div>`
    + '</div>'
    + `<div class="hand">${hand || '<div class="empty-hand">Hand empty — end your turn (E)</div>'}</div>`
    + '<div class="turn-actions">'
    + '<button type="button" class="end-turn" data-action="end">END TURN<span>E</span></button>'
    + '<button type="button" class="ghost-button small" data-action="how">How to play</button>'
    + '<button type="button" class="ghost-button small" data-action="restart">Restart run</button>'
    + '</div>'
    + '</footer>'
    + '</section>';
}

export function interludeHtml(state) {
  const beaten = RIVALS[state.rivalIndex];
  const next = RIVALS[state.rivalIndex + 1];
  return marketBackdrop()
    + '<section class="end-screen interlude">'
    + lanternString(9)
    + `<h2 class="end-title">${beaten.name} IS OUTSHONE!</h2>`
    + `<p class="end-words">The crowd roars across the water. You mend your lanterns `
    + `(+8 ♥, now ${state.player.hp}/${state.player.maxHp}) and take the next seat.</p>`
    + `<div class="next-rival">${rivalPortrait(next)}`
    + `<div><strong>Next: ${next.name}</strong><span>${next.title} · ${next.hp} ♥</span>`
    + `<em>“${next.quote}”</em></div></div>`
    + `<div class="score-line">Score so far <b>${state.score}</b></div>`
    + '<button type="button" class="big-button" data-action="next">▶ &nbsp;FACE THE NEXT RIVAL</button>'
    + '</section>';
}

export function victoryHtml(state) {
  return marketBackdrop()
    + '<section class="end-screen victory">'
    + lanternString(13)
    + '<div class="victory-fan">'
    + ['dragon-breath', 'vesper-bell', 'pearl-guard'].map((id, i) =>
      cardHtml(CARD_BY_ID.get(id), {
        giant: true,
        style: `transform:rotate(${(i - 1) * 13}deg) translateY(${Math.abs(i - 1) * 14}px)`,
      })).join('')
    + '</div>'
    + '<h2 class="end-title gold">LANTERN CHAMPION!</h2>'
    + '<p class="end-words">Mother Vesper bows, and every lantern on the river '
    + 'lights at once. The floating market is yours tonight.</p>'
    + `<div class="score-line">Final score <b>${state.score}</b> · `
    + `${state.cardsPlayed} cards played · biggest hit ${state.biggestHit}</div>`
    + '<button type="button" class="big-button" data-action="restart">▶ &nbsp;PLAY AGAIN</button>'
    + '</section>';
}

export function defeatHtml(state) {
  const rival = currentRival(state);
  return marketBackdrop()
    + '<section class="end-screen defeat">'
    + `<div class="defeat-portrait">${rivalPortrait(rival)}</div>`
    + '<h2 class="end-title dim">YOUR LANTERNS GO DARK</h2>'
    + `<p class="end-words">${rival.name} takes the table as your last light `
    + 'sinks beneath the black water. The market remembers a brave keeper.</p>'
    + `<div class="score-line">Score <b>${state.score}</b> · reached rival `
    + `${state.rivalIndex + 1} of 3 · ${state.cardsPlayed} cards played</div>`
    + '<button type="button" class="big-button" data-action="restart">▶ &nbsp;RELIGHT &amp; TRY AGAIN</button>'
    + '</section>';
}

export function tutorialHtml() {
  return '<div class="tutorial-backdrop" data-action="close-how">'
    + '<div class="tutorial" role="dialog" aria-label="How to play Lantern Duel">'
    + '<h2>How to play</h2>'
    + '<p><b>Goal:</b> put out each rival’s lanterns (♥) before yours go dark. '
    + 'Beat all three rivals in one run.</p>'
    + '<ul>'
    + '<li><span class="fam-tag ember-tag">▲ EMBER</span> attacks and <b>Burn</b> (damage each turn, fading).</li>'
    + '<li><span class="fam-tag tide-tag">● TIDE</span> <b>Block</b> (soaks damage, fades next turn), '
    + '<b>Shield</b> (never fades) and healing.</li>'
    + '<li><span class="fam-tag gilt-tag">◆ GILT</span> draw, energy, <b>Poison</b> (ignores Block) and tricks.</li>'
    + '<li>The rival’s <b>intent</b> is always shown — block the big hit, cleanse the burn, race the rest.</li>'
    + '<li>Play <b>3 cards in one turn</b> to trigger a <b>Lantern Chain burst</b>: 6 damage and a draw.</li>'
    + '<li>You have <b>3 Energy</b> a turn. Unplayed cards are discarded; an empty deck reshuffles.</li>'
    + '</ul>'
    + '<p class="controls-line">Click a card to play it · 1–5 select, Enter plays · E ends turn · M mutes</p>'
    + '<button type="button" class="big-button" data-action="close-how">GOT IT — TO THE TABLE</button>'
    + '</div></div>';
}
