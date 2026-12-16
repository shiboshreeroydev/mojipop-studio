// Original parametric SVG character builder (Memoji-inspired style, original art).
export const SKINS = ['#ffe0bd', '#f1c27d', '#e0ac69', '#c68642', '#8d5524', '#5c3a21'];
export const HAIR_COLORS = ['#1c1917', '#44403c', '#92400e', '#d97706', '#dc2626', '#db2777', '#7c3aed', '#2563eb', '#059669', '#e7e5e4'];
export const OUTFITS = ['#22c55e', '#3b82f6', '#ec4899', '#f59e0b', '#8b5cf6', '#ef4444', '#14b8a6', '#111827'];
export const BG_GRADIENTS = [
  ['#fde68a', '#f472b6'], ['#a5f3fc', '#818cf8'], ['#bbf7d0', '#2dd4bf'],
  ['#fecaca', '#fb923c'], ['#ddd6fe', '#f0abfc'], ['#1e293b', '#7c3aed'],
  ['#ffffff', '#e0e7ff'], ['#fef3c7', '#fde68a'],
];
export const HAIR_STYLES = ['bun', 'bob', 'curly', 'spiky', 'long', 'mohawk', 'short', 'bald'];
export const EXPRESSIONS = ['happy', 'wink', 'surprised', 'cool', 'joy'];
export const MOUTHS = ['smile', 'grin', 'open', 'smirk'];
export const ACCESSORIES = ['none', 'earrings', 'cap', 'headphones', 'glasses'];

export const PRESETS = [
  { name: 'Maya', skin: '#c68642', hairStyle: 'bun', hairColor: '#1c1917', expression: 'happy', mouth: 'grin', accessory: 'earrings', outfit: '#22c55e', bg: 0, laptop: true },
  { name: 'Leo', skin: '#f1c27d', hairStyle: 'spiky', hairColor: '#92400e', expression: 'wink', mouth: 'smile', accessory: 'none', outfit: '#3b82f6', bg: 1, laptop: false },
  { name: 'Zara', skin: '#8d5524', hairStyle: 'curly', hairColor: '#1c1917', expression: 'joy', mouth: 'grin', accessory: 'earrings', outfit: '#ec4899', bg: 4, laptop: false },
  { name: 'Kenji', skin: '#ffe0bd', hairStyle: 'short', hairColor: '#2563eb', expression: 'cool', mouth: 'smirk', accessory: 'headphones', outfit: '#111827', bg: 5, laptop: true },
  { name: 'Priya', skin: '#e0ac69', hairStyle: 'long', hairColor: '#db2777', expression: 'happy', mouth: 'smile', accessory: 'glasses', outfit: '#8b5cf6', bg: 2, laptop: false },
  { name: 'Omar', skin: '#5c3a21', hairStyle: 'bald', hairColor: '#1c1917', expression: 'surprised', mouth: 'open', accessory: 'cap', outfit: '#f59e0b', bg: 3, laptop: false },
  { name: 'Sofia', skin: '#f1c27d', hairStyle: 'bob', hairColor: '#dc2626', expression: 'wink', mouth: 'grin', accessory: 'earrings', outfit: '#14b8a6', bg: 6, laptop: true },
  { name: 'Rafi', skin: '#c68642', hairStyle: 'mohawk', hairColor: '#059669', expression: 'joy', mouth: 'open', accessory: 'none', outfit: '#ef4444', bg: 7, laptop: false },
];

function hairBack(c) {
  if (c.hairStyle === 'long') return `<path d="M118 300c-16-95 12-190 82-190s98 95 82 190c-4 26-30 30-38 8-6-18-4-58-10-84H166c-6 26-4 66-10 84-8 22-34 18-38-8z" fill="${c.hairColor}"/>`;
  if (c.hairStyle === 'bob') return `<path d="M122 268c-10-88 22-158 78-158s88 70 78 158c-3 24-34 24-40 2-5-20-4-44-8-62H170c-4 18-3 42-8 62-6 22-37 22-40-2z" fill="${c.hairColor}"/>`;
  return '';
}

function hairTop(c) {
  const h = c.hairColor;
  switch (c.hairStyle) {
    case 'bun': return `<circle cx="200" cy="86" r="34" fill="${h}"/><path d="M126 196c-4-58 30-96 74-96s78 38 74 96c-16-34-38-48-74-48s-58 14-74 48z" fill="${h}"/>`;
    case 'curly': return [150, 178, 206, 234, 258].map((x, i) => `<circle cx="${x}" cy="${118 - (i % 2) * 14}" r="30" fill="${h}"/>`).join('') +
      `<circle cx="132" cy="150" r="26" fill="${h}"/><circle cx="268" cy="150" r="26" fill="${h}"/>`;
    case 'spiky': return `<path d="M128 190l8-52 22 26 10-48 24 34 14-44 20 40 22-30 12 42 18-18 4 50c-20-26-44-38-82-38s-62 12-72 38z" fill="${h}"/>`;
    case 'mohawk': return `<path d="M178 168c-6-52 6-96 22-116 16 20 28 64 22 116-14-10-30-10-44 0z" fill="${h}"/>`;
    case 'short': return `<path d="M128 188c0-52 32-84 72-84s72 32 72 84c-18-28-40-40-72-40s-54 12-72 40z" fill="${h}"/>`;
    case 'bald': return `<ellipse cx="168" cy="128" rx="26" ry="12" fill="#ffffff" opacity=".28" transform="rotate(-18 168 128)"/>`;
    case 'long': case 'bob': return `<path d="M126 200c-2-60 32-98 74-98s76 38 74 98c-14-36-38-52-74-52s-60 16-74 52z" fill="${h}"/>`;
    default: return '';
  }
}

function eyes(c) {
  const dark = '#26221f';
  if (c.expression === 'cool') return `
    <path d="M128 208h58l-6 30a10 10 0 0 1-10 8h-26a10 10 0 0 1-10-8z" fill="#111827"/>
    <path d="M214 208h58l-6 30a10 10 0 0 1-10 8h-26a10 10 0 0 1-10-8z" fill="#111827"/>
    <path d="M186 214h28M128 212l-16-8M272 212l16-8" stroke="#111827" stroke-width="7" stroke-linecap="round"/>
    <path d="M140 216l18-4M226 216l18-4" stroke="#ffffff" stroke-width="5" stroke-linecap="round" opacity=".55"/>`;
  if (c.expression === 'joy') return `
    <path d="M142 218c8-12 24-12 32 0M226 218c8-12 24-12 32 0" fill="none" stroke="${dark}" stroke-width="7" stroke-linecap="round"/>`;
  const eye = (cx) => `<ellipse cx="${cx}" cy="214" rx="13" ry="16" fill="#ffffff"/><circle cx="${cx}" cy="216" r="7.5" fill="${dark}"/><circle cx="${cx + 2.5}" cy="212" r="2.6" fill="#ffffff"/>`;
  if (c.expression === 'wink') return `${eye(158)}<path d="M226 216c8 7 24 7 32 0" fill="none" stroke="${dark}" stroke-width="7" stroke-linecap="round"/>`;
  if (c.expression === 'surprised') return `
    <circle cx="158" cy="214" r="14" fill="#ffffff"/><circle cx="242" cy="214" r="14" fill="#ffffff"/>
    <circle cx="158" cy="215" r="5.5" fill="${dark}"/><circle cx="242" cy="215" r="5.5" fill="${dark}"/>`;
  return `${eye(158)}${eye(242)}`;
}

function brows(c) {
  if (c.expression === 'cool') return '';
  const y = c.expression === 'surprised' ? 178 : 188;
  return `<path d="M140 ${y}c12-7 26-7 38-1M222 ${y - 1}c12-6 26-6 38 1" fill="none" stroke="#3a2c22" stroke-width="8" stroke-linecap="round"/>`;
}

function mouth(c) {
  switch (c.mouth) {
    case 'grin': return `<path d="M168 272c10 22 54 22 64 0-4 26-18 36-32 36s-28-10-32-36z" fill="#7c2d12"/><path d="M172 274c16 8 40 8 56 0-2 10-8 14-28 14s-26-4-28-14z" fill="#ffffff"/>`;
    case 'open': return `<ellipse cx="200" cy="286" rx="17" ry="21" fill="#7c2d12"/><ellipse cx="200" cy="298" rx="10" ry="7" fill="#f472b6"/>`;
    case 'smirk': return `<path d="M176 284c16 10 36 8 48-6" fill="none" stroke="#8a4b2a" stroke-width="7" stroke-linecap="round"/>`;
    default: return `<path d="M170 278c12 16 48 16 60 0" fill="none" stroke="#8a4b2a" stroke-width="7" stroke-linecap="round"/>`;
  }
}

function accessory(c) {
  switch (c.accessory) {
    case 'earrings': return `<circle cx="121" cy="252" r="10" fill="none" stroke="#f59e0b" stroke-width="6"/><circle cx="279" cy="252" r="10" fill="none" stroke="#f59e0b" stroke-width="6"/>`;
    case 'cap': return `<path d="M128 168a76 76 0 0 1 144 0z" fill="#2563eb"/><path d="M118 168h164a10 10 0 0 1-10 16H128a10 10 0 0 1-10-16z" fill="#1d4ed8"/><circle cx="200" cy="94" r="9" fill="#f59e0b"/>`;
    case 'headphones': return `<path d="M122 226c0-66 34-104 78-104s78 38 78 104" fill="none" stroke="#111827" stroke-width="16"/><rect x="104" y="214" width="34" height="58" rx="15" fill="#111827"/><rect x="262" y="214" width="34" height="58" rx="15" fill="#111827"/><rect x="112" y="226" width="18" height="34" rx="9" fill="#ec4899"/><rect x="270" y="226" width="18" height="34" rx="9" fill="#ec4899"/>`;
    case 'glasses': return `<circle cx="158" cy="214" r="30" fill="#ffffff" opacity=".14"/><circle cx="242" cy="214" r="30" fill="#ffffff" opacity=".14"/><circle cx="158" cy="214" r="30" fill="none" stroke="#111827" stroke-width="6"/><circle cx="242" cy="214" r="30" fill="none" stroke="#111827" stroke-width="6"/><path d="M188 210h24M128 206l-18-8M272 206l18-8" stroke="#111827" stroke-width="6" stroke-linecap="round"/>`;
    default: return '';
  }
}

export function characterSvg(c, uid = '') {
  const [b1, b2] = BG_GRADIENTS[c.bg % BG_GRADIENTS.length];
  const gid = `cb${uid}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="1024" height="1024">
  <defs>
    <linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${b1}"/><stop offset="1" stop-color="${b2}"/>
    </linearGradient>
    <radialGradient id="${gid}g" cx=".5" cy=".32" r=".75">
      <stop offset="0" stop-color="#ffffff" stop-opacity=".5"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="400" height="400" fill="url(#${gid})"/>
  <rect width="400" height="400" fill="url(#${gid}g)"/>
  <circle cx="52" cy="66" r="26" fill="#ffffff" opacity=".35"/><circle cx="352" cy="92" r="18" fill="#ffffff" opacity=".3"/>
  <circle cx="338" cy="318" r="30" fill="#ffffff" opacity=".22"/><circle cx="58" cy="330" r="16" fill="#ffffff" opacity=".28"/>
  ${hairBack(c)}
  <path d="M104 400c4-52 42-78 96-78s92 26 96 78z" fill="${c.outfit}"/>
  <path d="M168 330c8 18 56 18 64 0l-8 34c-14 8-34 8-48 0z" fill="#000000" opacity=".16"/>
  <rect x="182" y="292" width="36" height="46" rx="14" fill="${c.skin}"/>
  <ellipse cx="122" cy="224" rx="17" ry="24" fill="${c.skin}"/>
  <ellipse cx="278" cy="224" rx="17" ry="24" fill="${c.skin}"/>
  <ellipse cx="200" cy="216" rx="82" ry="92" fill="${c.skin}"/>
  <ellipse cx="150" cy="256" rx="17" ry="10" fill="#fb7185" opacity=".5"/>
  <ellipse cx="250" cy="256" rx="17" ry="10" fill="#fb7185" opacity=".5"/>
  ${brows(c)}${eyes(c)}
  <path d="M200 228c-4 12-7 18-10 24 5 5 15 5 20 0" fill="none" stroke="#b07a4f" stroke-width="5" stroke-linecap="round"/>
  ${mouth(c)}
  ${hairTop(c)}
  ${accessory(c)}
  ${c.laptop ? `<g><rect x="108" y="322" width="184" height="66" rx="10" fill="#d1d5db"/><rect x="108" y="322" width="184" height="66" rx="10" fill="none" stroke="#9ca3af" stroke-width="3"/><circle cx="200" cy="355" r="15" fill="#f9fafb"/><path d="M200 344l3.2 6.8 7.5 1-5.4 5.2 1.3 7.4-6.6-3.5-6.6 3.5 1.3-7.4-5.4-5.2 7.5-1z" fill="#9ca3af"/></g>` : ''}
</svg>`;
}

export function randomCharacter() {
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  return {
    name: pick(['Nova', 'Piko', 'Luna', 'Arif', 'Mimi', 'Tara', 'Rion', 'Nila', 'Kiko', 'Sami']),
    skin: pick(SKINS), hairStyle: pick(HAIR_STYLES), hairColor: pick(HAIR_COLORS),
    expression: pick(EXPRESSIONS), mouth: pick(MOUTHS), accessory: pick(ACCESSORIES),
    outfit: pick(OUTFITS), bg: Math.floor(Math.random() * BG_GRADIENTS.length),
    laptop: Math.random() > 0.55,
  };
}
