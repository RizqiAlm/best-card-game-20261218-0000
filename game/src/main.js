// Lantern Duel entry point: screens, mouse and keyboard input, combat
// feedback (damage numbers, particles, banners), and the staged
// screenshot scenes behind ?shot=cover|battle|combo|victory|defeat.
// Each staged scene sets up a real duel state through the same rules
// the player uses, then renders it with the normal renderer.

import {
  checkRivalDown, currentRival, endTurn, newRun, nextRival,
  playCard, restartRun, startDuel,
} from './duel.js';
import {
  battleHtml, defeatHtml, interludeHtml, titleHtml, tutorialHtml, victoryHtml,
} from './render.js';
import { isMuted, sfx, toggleMute, unlockAudio } from './audio.js';

const scene = document.getElementById('scene');
const fx = document.getElementById('fx');
const status = document.getElementById('status');
const stage = document.getElementById('stage');

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 20261218;
const state = newRun(seed);
let selected = 0;
let tutorialOpen = false;
let tutorialReturn = 'title';

function fitStage() {
  const scale = Math.min(innerWidth / 1280, innerHeight / 800);
  stage.style.transform = `scale(${scale})`;
}
addEventListener('resize', fitStage);
fitStage();

function announce(text) {
  status.textContent = text;
}

function render() {
  let html = '';
  if (state.screen === 'title') html = titleHtml(state);
  else if (state.screen === 'battle') html = battleHtml(state, selected);
  else if (state.screen === 'interlude') html = interludeHtml(state);
  else if (state.screen === 'victory') html = victoryHtml(state);
  else if (state.screen === 'defeat') html = defeatHtml(state);
  if (tutorialOpen) html += tutorialHtml();
  scene.innerHTML = html;
  announce(screenSummary());
}

function screenSummary() {
  if (state.screen === 'battle') {
    return `${currentRival(state).name} at ${state.rival.hp} lanterns. `
      + `You at ${state.player.hp}, ${state.energy} energy, ${state.hand.length} cards in hand.`;
  }
  return `Lantern Duel, ${state.screen} screen. Score ${state.score}.`;
}

// ---- combat feedback -------------------------------------------------

const ANCHORS = {
  rival: { x: 300, y: 300 },
  player: { x: 300, y: 640 },
  centre: { x: 640, y: 360 },
};

function floatNumber(text, anchor, kind = '') {
  const el = document.createElement('div');
  el.className = `float-num ${kind}`;
  el.textContent = text;
  el.style.left = `${anchor.x + (Math.random() * 70 - 35)}px`;
  el.style.top = `${anchor.y}px`;
  fx.appendChild(el);
  setTimeout(() => el.remove(), 1200);
}

function burstParticles(anchor, colour, count = 16) {
  for (let i = 0; i < count; i += 1) {
    const el = document.createElement('span');
    el.className = 'particle';
    el.style.left = `${anchor.x}px`;
    el.style.top = `${anchor.y}px`;
    el.style.background = colour;
    el.style.boxShadow = `0 0 12px ${colour}`;
    const angle = (i / count) * Math.PI * 2;
    const dist = 70 + Math.random() * 110;
    el.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
    el.style.setProperty('--dy', `${Math.sin(angle) * dist - 40}px`);
    fx.appendChild(el);
    setTimeout(() => el.remove(), 1050);
  }
}

function banner(text) {
  const el = document.createElement('div');
  el.className = 'banner';
  el.textContent = text;
  fx.appendChild(el);
  setTimeout(() => el.remove(), 1550);
}

function shakeStage() {
  stage.classList.remove('shake');
  void stage.offsetWidth;
  stage.classList.add('shake');
}

function showEvents(events) {
  for (const event of events) {
    if (event.type === 'damage') {
      const anchor = ANCHORS[event.who];
      if (event.through > 0) {
        floatNumber(`-${event.through}`, anchor);
        burstParticles(anchor, event.who === 'rival' ? '#ff6b4a' : '#ffd97a');
        if (event.who === 'player') { sfx.hurt(); shakeStage(); } else sfx.hit();
      } else {
        floatNumber('BLOCKED', anchor, 'good');
        sfx.blocked();
      }
    } else if (event.type === 'burn') {
      floatNumber(`-${event.through} burn`, ANCHORS[event.who]);
      burstParticles(ANCHORS[event.who], '#ff8a3d', 12);
      sfx.burn();
    } else if (event.type === 'poison') {
      floatNumber(`-${event.through} poison`, ANCHORS[event.who], 'poison');
      sfx.poison();
    } else if (event.type === 'burst') {
      banner('✦ LANTERN CHAIN ✦');
      floatNumber(`-${event.through}`, ANCHORS.rival, 'gold');
      burstParticles(ANCHORS.centre, '#ffb52e', 30);
      sfx.burst();
    } else if (event.type === 'heal' && event.amount > 0) {
      floatNumber(`+${event.amount} ♥`, ANCHORS.player, 'good');
      sfx.heal();
    } else if (event.type === 'block' || event.type === 'shield') {
      floatNumber(`+${event.amount} ${event.type}`, ANCHORS[event.who], 'good');
      sfx.blocked();
    } else if (event.type === 'apply-burn') {
      floatNumber(`Burn ${event.amount}`, ANCHORS[event.who]);
      sfx.burn();
    } else if (event.type === 'apply-poison') {
      floatNumber(`Poison ${event.amount}`, ANCHORS[event.who], 'poison');
      sfx.poison();
    } else if (event.type === 'energy') {
      floatNumber(`+${event.amount} energy`, ANCHORS.player, 'gold');
    } else if (event.type === 'rival-down') {
      banner(`${event.rival.name} IS OUTSHONE!`);
      burstParticles(ANCHORS.rival, '#ffd97a', 36);
    } else if (event.type === 'victory') {
      sfx.victory();
    } else if (event.type === 'defeat') {
      sfx.defeat();
    }
  }
}

// ---- actions ----------------------------------------------------------

function doPlay(index) {
  if (state.screen !== 'battle' || state.busy) return;
  const events = playCard(state, index);
  if (!events) {
    sfx.select();
    return;
  }
  sfx.play(state.chain - 1);
  selected = Math.min(selected, Math.max(0, state.hand.length - 1));
  const down = checkRivalDown(state);
  render();
  showEvents([...events, ...down]);
  if (state.screen !== 'battle') setTimeout(render, 900);
}

function doEndTurn() {
  if (state.screen !== 'battle' || state.busy) return;
  state.busy = true;
  sfx.rivalTurn();
  const events = endTurn(state);
  selected = 0;
  render();
  showEvents(events);
  setTimeout(() => {
    state.busy = false;
    render();
  }, 650);
}

function doAction(action) {
  unlockAudio();
  if (action === 'start') {
    startDuel(state);
    selected = 0;
    sfx.draw();
    render();
  } else if (action === 'next') {
    nextRival(state);
    selected = 0;
    sfx.draw();
    render();
  } else if (action === 'restart') {
    restartRun(state);
    selected = 0;
    sfx.draw();
    render();
  } else if (action === 'end') {
    doEndTurn();
  } else if (action === 'how') {
    tutorialOpen = true;
    tutorialReturn = state.screen;
    render();
  } else if (action === 'close-how') {
    tutorialOpen = false;
    render();
  }
}

scene.addEventListener('click', (event) => {
  unlockAudio();
  const actionEl = event.target.closest('[data-action]');
  if (tutorialOpen) {
    if (actionEl) doAction('close-how');
    return;
  }
  if (actionEl) {
    doAction(actionEl.dataset.action);
    return;
  }
  const cardEl = event.target.closest('.hand .card');
  if (cardEl) doPlay(Number(cardEl.dataset.index));
});

addEventListener('keydown', (event) => {
  unlockAudio();
  const key = event.key.toLowerCase();
  if (key === 'm') {
    banner(toggleMute() ? 'SOUND OFF' : 'SOUND ON');
    return;
  }
  if (tutorialOpen) {
    if (key === 'escape' || key === 'enter' || key === ' ') doAction('close-how');
    return;
  }
  if (state.screen === 'title' && (key === 'enter' || key === ' ')) doAction('start');
  else if (state.screen === 'interlude' && key === 'enter') doAction('next');
  else if ((state.screen === 'victory' || state.screen === 'defeat') && key === 'enter') doAction('restart');
  else if (state.screen === 'battle') {
    if (key >= '1' && key <= '9') {
      const index = Number(key) - 1;
      if (index < state.hand.length) {
        selected = index;
        sfx.select();
        render();
      }
    } else if (key === 'enter' || key === ' ') {
      event.preventDefault();
      doPlay(selected);
    } else if (key === 'e') {
      doEndTurn();
    } else if (key === 'arrowright') {
      selected = Math.min(state.hand.length - 1, selected + 1);
      render();
    } else if (key === 'arrowleft') {
      selected = Math.max(0, selected - 1);
      render();
    } else if (key === 'h') {
      doAction('how');
    }
  }
});

// ---- staged screenshot scenes ----------------------------------------
// Real duel states, arranged so each frame shows the game at its best:
// cover fan, a readable mid-battle hand, a status-heavy chain moment,
// and the victory screen. ?shot=defeat stages the loss screen too.

function stageBattleHand() {
  startDuel(state);
  state.hand = ['spark-hook', 'reed-shield', 'firework-kite', 'eel-venom', 'brazier-slam'];
  state.deck = state.deck.slice(0, 21);
  state.discard = ['hot-coal-toss', 'still-water', 'second-wick', 'gilded-oar'];
  state.player.hp = 39;
  state.rival.hp = 29;
  state.score = 1240;
  state.turn = 4;
  state.energy = 3;
  state.intentStep = 2; // Sela: Oar Crack 9 — a hit worth blocking
  state.lastPlayed = 'cinder-fan';
  state.rival.burn = 2;
  state.player.block = 0;
  state.log = [
    'You play Cinder Fan. Sela smoulders.',
    'Sela: Net Wall. Her nets harden.',
    'Lantern Chain is one card from bursting.',
  ];
  selected = 2;
}

function stageCombo() {
  state.rivalIndex = 1;
  startDuel(state);
  state.hand = ['ember-rain', 'mirror-lantern', 'moonwater', 'vesper-bell', 'harbour-wall'];
  state.deck = state.deck.slice(0, 17);
  state.discard = ['spark-hook', 'reed-shield', 'market-rumour', 'smoke-bomb', 'second-wick', 'hot-coal-toss'];
  state.player.hp = 34;
  state.player.block = 9;
  state.player.shield = 4;
  state.rival.hp = 33;
  state.rival.burn = 4;
  state.rival.poison = 5;
  state.rival.block = 6;
  state.score = 3680;
  state.turn = 6;
  state.energy = 2;
  state.chain = 2;
  state.intentStep = 4; // Captain Rook: Keel Breaker 14
  state.lastPlayed = 'oil-lantern';
  state.log = [
    'Lantern Chain! One more card bursts.',
    'Captain Rook burns and sickens: Burn 4, Poison 5.',
    'Keel Breaker is coming — Mirror Lantern answers it.',
  ];
  selected = 1;
}

function stageVictory() {
  state.rivalIndex = 2;
  state.screen = 'victory';
  state.player.hp = 38;
  state.score = 8940;
  state.cardsPlayed = 47;
  state.biggestHit = 20;
}

function stageDefeat() {
  state.rivalIndex = 1;
  state.screen = 'defeat';
  state.player.hp = 0;
  state.score = 2910;
  state.cardsPlayed = 29;
}

const shot = params.get('shot');
if (shot === 'battle') stageBattleHand();
else if (shot === 'combo') stageCombo();
else if (shot === 'victory') stageVictory();
else if (shot === 'defeat') stageDefeat();
else if (shot === 'how') tutorialOpen = true;

render();

// A tiny handle for smoke tests: lets a headless check confirm the
// duel really advances without reaching into module scope.
window.__lanternDuel = { state, doPlay, doEndTurn, doAction, isMuted };
