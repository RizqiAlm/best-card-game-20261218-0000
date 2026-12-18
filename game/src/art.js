// Hand-drawn SVG art for Lantern Duel: card emblems, paper lanterns and
// the rival silhouettes. Everything is inline shapes, so the game loads
// no image files and every emblem stays crisp at thumbnail size.

const PATHS = {
  hook: 'M38 8v26a14 14 0 1 1-14-14 M38 8l-8 8M38 8l8 8',
  flame: 'M32 4c6 12 16 18 16 32a16 16 0 1 1-32 0c0-8 5-13 9-19 1 5 4 8 7 9-2-8-2-15 0-22z',
  brazier: 'M10 26h44l-7 16H17z M22 42l-4 14M42 42l4 14M32 42v14 M24 18c3-5 13-5 16 0',
  kite: 'M32 4l18 22-18 22L14 26z M32 4v44M14 26h36 M32 48c-4 6 4 8 0 14',
  lantern: 'M24 6h16M32 6v6 M18 16h28l4 24H14z M22 16l-2 24M42 16l2 24M32 16v24 M24 40h16M32 40v8',
  rain: 'M18 8l-4 14M34 6l-4 14M50 8l-4 14M24 32l-4 14M42 32l-4 14M32 52l-3 8',
  coal: 'M14 40l10-18 18-4 10 16-12 16H24z M26 34l6-8M38 40l-8-4',
  dragon: 'M10 44c14-2 12-18 26-20l-6-10 14 4-6 8c8 4 12 12 12 22 M20 52c10 4 24 4 34-2',
  stick: 'M14 52L44 12 M44 12l8-6M44 12l-2 10M38 20l10-2',
  smoke: 'M20 52c-8-8 2-14-2-22M36 54c-8-10 4-16 0-26M50 52c-6-8 2-12 0-20',
  shield: 'M32 4l20 7v20c0 15-9 24-20 29C21 55 12 46 12 31V11z M32 14v32',
  wall: 'M8 20h48M8 36h48M8 52h48 M20 20v16M44 20v16M32 36v16M14 52v8M50 52v8',
  moon: 'M44 6a26 26 0 1 0 14 38A30 30 0 0 1 44 6z M48 14l2 6 6 2-6 2-2 6-2-6-6-2 6-2z',
  wave: 'M4 24c9-10 18-10 27 0s18 10 27 0 M4 42c9-10 18-10 27 0s18 10 27 0',
  net: 'M12 8l40 40M52 8L12 48 M12 28h40M32 8v40 M8 12h48M8 52h48',
  pearl: 'M32 18a15 15 0 1 1 0 30 15 15 0 0 1 0-30z M14 44c6 10 30 10 36 0 M20 26a8 8 0 0 1 6-6',
  drop: 'M32 4c8 14 16 24 16 36a16 16 0 1 1-32 0c0-12 8-22 16-36z',
  bell: 'M32 8a18 18 0 0 1 18 18c0 14 4 20 8 24H6c4-4 8-10 8-24A18 18 0 0 1 32 8z M26 58a6 6 0 0 0 12 0',
  anchor: 'M32 6v44 M18 18h28 M10 36a22 22 0 0 0 44 0 M10 36l-4-10M10 36l10-4M54 36l4-10M54 36l-10-4',
  scroll: 'M16 8h36v44H16z M16 8a6 6 0 1 0 0 12M52 44a6 6 0 1 1 0 12 M24 24h20M24 34h14',
  wick: 'M32 54V30 M32 30c-8-8-4-18 0-24 4 6 8 16 0 24z M18 58h28',
  eel: 'M8 44c12-18 24 6 36-12l8-12 M44 32l10 2M44 32l2-10 M16 50c8-4 16-4 24 0',
  oar: 'M44 6L22 38 M22 38l-8 18 16-6z M44 6l8 8',
  drum: 'M14 18h36l-4 32H18z M14 18a18 6 0 0 0 36 0 M20 30l24 10M44 30L20 40 M12 8l14 8M52 8L38 16',
  mirror: 'M32 6a20 20 0 1 1 0 40 20 20 0 0 1 0-40z M32 46v10M22 60h20 M24 20a10 10 0 0 1 8-8',
  star: 'M32 4l7 20 21 1-17 13 6 21-17-12-17 12 6-21L4 25l21-1z',
  coin: 'M32 8a24 24 0 1 1 0 48 24 24 0 0 1 0-48z M32 20v24M40 26c-2-4-14-4-14 3 0 8 16 4 16 11 0 7-13 7-16 2',
  vesper: 'M32 4v10 M18 20h28l4 22H14z M32 24c-5 6-3 12 0 16 3-4 5-10 0-16z M24 52h16',
};

export function cardEmblem(icon, colour) {
  const path = PATHS[icon] || PATHS.lantern;
  return `<svg class="emblem" viewBox="0 0 64 64" aria-hidden="true">`
    + `<path d="${path}" fill="none" stroke="${colour}" stroke-width="4.5" `
    + `stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

// One paper lantern. Lit lanterns glow gold; spent ones hang dark, so a
// life total reads across the room before anyone counts the number.
export function lanternSvg(lit, hue = '#ffb52e') {
  const body = lit ? hue : '#173b3a';
  const glow = lit ? 'class="lantern lit"' : 'class="lantern"';
  return `<svg ${glow} viewBox="0 0 40 52" aria-hidden="true">`
    + `<path d="M20 0v7" stroke="#0a2226" stroke-width="3"/>`
    + `<rect x="13" y="6" width="14" height="5" rx="2" fill="#7a4d00"/>`
    + `<ellipse cx="20" cy="26" rx="15" ry="16" fill="${body}"/>`
    + `<path d="M11 13c-4 8-4 18 0 26M29 13c4 8 4 18 0 26M20 10v32" fill="none" `
    + `stroke="rgba(60,30,0,.45)" stroke-width="2"/>`
    + `<rect x="13" y="41" width="14" height="5" rx="2" fill="#7a4d00"/>`
    + `<path d="M20 46v6" stroke="#ff6b4a" stroke-width="3" stroke-linecap="round"/></svg>`;
}

export function lanternRow(hp, maxHp, hue) {
  const total = 8;
  const lit = Math.max(0, Math.ceil((hp / maxHp) * total));
  let row = '';
  for (let i = 0; i < total; i += 1) row += lanternSvg(i < lit, hue);
  return `<span class="lantern-row" aria-hidden="true">${row}</span>`;
}

// Rival portrait: a broad silhouette against a halo moon, hat and lantern
// colour changing per rival so the three duels never look alike.
export function rivalPortrait(rival, sizeClass = '') {
  const hats = {
    wide: '<ellipse cx="100" cy="52" rx="78" ry="16" fill="#08191d"/>'
      + '<path d="M62 52a38 30 0 0 1 76 0z" fill="#0d2b30"/>',
    tricorn: '<path d="M24 58c30-26 122-26 152 0-24 12-128 12-152 0z" fill="#08191d"/>'
      + '<path d="M66 48a34 28 0 0 1 68 0z" fill="#12262b"/>',
    crown: '<path d="M58 44l10-30 18 20 14-34 14 34 18-20 10 30z" fill="#0d2b30"/>'
      + '<circle cx="68" cy="10" r="6" fill="' + rival.hue + '"/>'
      + '<circle cx="100" cy="2" r="7" fill="' + rival.hue + '"/>'
      + '<circle cx="132" cy="10" r="6" fill="' + rival.hue + '"/>',
  };
  return `<svg class="portrait ${sizeClass}" viewBox="0 0 200 190" aria-hidden="true">`
    + `<circle cx="100" cy="86" r="80" fill="${rival.hue}" opacity="0.20"/>`
    + `<circle cx="100" cy="86" r="66" fill="#f7e8c3" opacity="0.92"/>`
    + `<path d="M28 190c6-44 36-62 72-62s66 18 72 62z" fill="#0a2226"/>`
    + `<circle cx="100" cy="92" r="34" fill="#102f34"/>`
    + (hats[rival.hat] || hats.wide)
    + `<circle cx="87" cy="94" r="4.5" fill="${rival.hue}"/>`
    + `<circle cx="113" cy="94" r="4.5" fill="${rival.hue}"/>`
    + `<path d="M88 112c8 6 16 6 24 0" fill="none" stroke="${rival.hue}" stroke-width="4" stroke-linecap="round"/>`
    + `<path d="M52 150l-14 34M148 150l14 34" stroke="#0a2226" stroke-width="14" stroke-linecap="round"/>`
    + `</svg>`;
}

// The string of festival lanterns strung over the whole market.
export function lanternString(count = 11) {
  const hues = ['#ffb52e', '#ff6b4a', '#2fd6a3', '#ffd97a', '#ff8fb2'];
  let out = '<div class="lantern-string" aria-hidden="true">';
  for (let i = 0; i < count; i += 1) {
    const sag = Math.sin((i / (count - 1)) * Math.PI) * 26;
    out += `<span class="strung" style="transform:translateY(${sag.toFixed(0)}px)">`
      + lanternSvg(true, hues[i % hues.length]) + '</span>';
  }
  return out + '</div>';
}
