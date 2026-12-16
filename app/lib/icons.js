// Original generic glyphs drawn as simple SVG shapes (no brand logos).
export const GLYPHS = {
  chat: '<path d="M4 4.5h16a1 1 0 0 1 1 1V16a1 1 0 0 1-1 1H9.5L4 21v-4H4a1 1 0 0 1-1-1V5.5a1 1 0 0 1 1-1z" transform="translate(-.5 -1)"/><circle cx="8" cy="10.5" r=".6" fill="currentColor"/><circle cx="12" cy="10.5" r=".6" fill="currentColor"/><circle cx="16" cy="10.5" r=".6" fill="currentColor"/>',
  camera: '<rect x="3" y="7" width="18" height="13" rx="3"/><path d="M8.5 7l1.6-2.5h3.8L15.5 7"/><circle cx="12" cy="13.5" r="3.6"/><circle cx="18" cy="10" r=".7" fill="currentColor"/>',
  music: '<path d="M9 18.5V6l10-2v11.5"/><circle cx="6.5" cy="18.5" r="2.7"/><circle cx="16.5" cy="15.5" r="2.7"/>',
  heart: '<path d="M12 20.5S3.8 15.4 3.8 9.6A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8.2 2.6c0 5.8-8.2 10.9-8.2 10.9z"/>',
  star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z"/>',
  play: '<circle cx="12" cy="12" r="8.5"/><path d="M10 8.5l6 3.5-6 3.5z" fill="currentColor" stroke="none"/>',
  mail: '<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M4 7.5l8 6 8-6"/>',
  pin: '<path d="M12 21s-6.5-5.3-6.5-10.5a6.5 6.5 0 0 1 13 0C18.5 15.7 12 21 12 21z"/><circle cx="12" cy="10.5" r="2.4"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="16" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/><circle cx="8" cy="14.5" r=".8" fill="currentColor"/><circle cx="12" cy="14.5" r=".8" fill="currentColor"/><circle cx="16" cy="14.5" r=".8" fill="currentColor"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3.2 2"/>',
  wallet: '<path d="M4 7a2.5 2.5 0 0 1 2.5-2.5H19V7"/><rect x="3.5" y="7" width="17" height="12" rx="3"/><circle cx="16.8" cy="13" r="1.1" fill="currentColor"/>',
  chart: '<path d="M4 4v15.5h16.5"/><path d="M7.5 15.5l3.8-4.2 3 2.4 4.7-5.7"/><path d="M15.5 8H19v3.5"/>',
  shield: '<path d="M12 3.5l7 2.6v5.6c0 4.6-3 7.6-7 9.3-4-1.7-7-4.7-7-9.3V6.1z"/><path d="M9 11.8l2.2 2.2 4-4.2"/>',
  cloud: '<path d="M7 18.5a4.5 4.5 0 0 1-.6-8.95A6 6 0 0 1 18 8.2a4.8 4.8 0 0 1-.8 10.3z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21M5.6 5.6l1.6 1.6M16.8 16.8l1.6 1.6M18.4 5.6l-1.6 1.6M7.2 16.8l-1.6 1.6"/>',
  moon: '<path d="M20 15.5A8.5 8.5 0 1 1 8.5 4a7 7 0 0 0 11.5 11.5z"/>',
  bolt: '<path d="M13 2.8L4.8 13.5H11L9.8 21.2 19 10h-6.4z"/>',
  gift: '<rect x="4" y="10" width="16" height="10.5" rx="1.5"/><path d="M3 6.8h18V10H3zM12 6.8v13.7M12 6.8a3 3 0 1 1 3-3c0 2-3 3-3 3zm0 0a3 3 0 1 0-3-3c0 2 3 3 3 3z"/>',
  cart: '<path d="M3 4h2.4l2.3 11.2a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 2-1.6L21 8H6"/><circle cx="10" cy="20.5" r="1.2"/><circle cx="17.5" cy="20.5" r="1.2"/>',
  phone: '<path d="M6.8 3.8h3l1.5 4.5-2 1.8a12.5 12.5 0 0 0 4.6 4.6l1.8-2 4.5 1.5v3a2.3 2.3 0 0 1-2.5 2.3C10.6 18.8 5.2 13.4 4.5 6.3A2.3 2.3 0 0 1 6.8 3.8z"/>',
  video: '<rect x="3" y="6.5" width="12.5" height="11" rx="3"/><path d="M15.5 10.8l5.5-3.3v9l-5.5-3.3"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/>',
  book: '<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.7A1.7 1.7 0 0 0 5 19.7z"/><path d="M5 19.7V4.5M19 18H6.7"/>',
  pencil: '<path d="M16.8 4.2a2.3 2.3 0 0 1 3.2 3.2L9 18.4 4.5 19.7 5.8 15.2z"/><path d="M14.5 6.5l3.2 3.2"/>',
  check: '<circle cx="12" cy="12" r="8.5"/><path d="M8.2 12.4l2.6 2.6 5-5.4"/>',
  bell: '<path d="M6 16.5v-5a6 6 0 0 1 12 0v5l1.4 2.5H4.6z"/><path d="M10 21a2.2 2.2 0 0 0 4 0"/>',
  gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 3.5v3M12 17.5v3M3.5 12h3M17.5 12h3M6 6l2.1 2.1M15.9 15.9L18 18M18 6l-2.1 2.1M8.1 15.9L6 18"/>',
  home: '<path d="M4 11l8-7 8 7"/><path d="M6.5 9.5V20h11V9.5"/><path d="M10 20v-5h4v5"/>',
  search: '<circle cx="10.8" cy="10.8" r="6.3"/><path d="M15.5 15.5L20.5 20.5"/>',
  user: '<circle cx="12" cy="8.2" r="3.8"/><path d="M5 20.2a7.2 7.2 0 0 1 14 0"/>',
  smile: '<circle cx="12" cy="12" r="8.5"/><circle cx="9" cy="10" r=".8" fill="currentColor"/><circle cx="15" cy="10" r=".8" fill="currentColor"/><path d="M8.2 14a5 5 0 0 0 7.6 0"/>',
  gamepad: '<path d="M7.5 8h9A4.8 4.8 0 0 1 21 12.8c0 2.4-1.9 4-4 3.4l-2-1H9l-2 1c-2.1.6-4-1-4-3.4A4.8 4.8 0 0 1 7.5 8z"/><path d="M8 11v3M6.5 12.5h3"/><circle cx="15.8" cy="11.4" r=".8" fill="currentColor"/><circle cx="17.8" cy="13.4" r=".8" fill="currentColor"/>',
  trophy: '<path d="M7.5 4h9v5a4.5 4.5 0 0 1-9 0z"/><path d="M7.5 5.5H4.8a2.8 2.8 0 0 0 2.9 4.3M16.5 5.5h2.7a2.8 2.8 0 0 1-2.9 4.3M12 13.5V17M8.5 20.5h7M10 17h4l.6 3.5H9.4z"/>',
  leaf: '<path d="M5 19C5 10 11 4.5 20 4c.5 9-5 15-14 15"/><path d="M5 19c2.5-5 6-8.5 10.5-10.5"/>',
  plane: '<path d="M21 3L10.5 13.5M21 3l-6.8 18-3.7-7.5L3 9.8z"/>',
  car: '<path d="M5 16l1.6-6A2.5 2.5 0 0 1 9 8.2h6A2.5 2.5 0 0 1 17.4 10L19 16"/><rect x="3.5" y="16" width="17" height="3.6" rx="1.4"/><circle cx="7.5" cy="19.8" r="1.4"/><circle cx="16.5" cy="19.8" r="1.4"/>',
  coffee: '<path d="M5 9h11v6a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z"/><path d="M16 10.5h1.8a2.7 2.7 0 0 1 0 5.4H16M8.5 5.5c0-1 .8-1.2.8-2.2M12.5 5.5c0-1 .8-1.2.8-2.2"/>',
  dumbbell: '<path d="M7 8v8M4 10v4M17 8v8M20 10v4M7 12h10"/>',
  pill: '<rect x="3.5" y="8.5" width="17" height="7.5" rx="3.75" transform="rotate(-45 12 12)"/><path d="M8.5 8.5l7 7"/>',
  globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.3 3.6 5.2 3.6 8.5s-1.2 6.2-3.6 8.5c-2.4-2.3-3.6-5.2-3.6-8.5s1.2-6.2 3.6-8.5z"/>',
  lock: '<rect x="5.5" y="10.5" width="13" height="9.5" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/><circle cx="12" cy="15.2" r="1.3" fill="currentColor"/>',
  key: '<circle cx="8" cy="15.5" r="4.5"/><path d="M11.3 12.2L20 3.5M16.5 7l3 3M13.8 9.7l2.4 2.4"/>',
  folder: '<path d="M3.5 6.5A1.5 1.5 0 0 1 5 5h4.5l2 2.5H19a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 19 19.5H5A1.5 1.5 0 0 1 3.5 18z"/>',
  image: '<rect x="3.5" y="5" width="17" height="14.5" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="M4.5 17.5l4.8-4.3 3.2 2.8 3-2.5 4 3.5"/>',
  download: '<path d="M12 4v10.5M7.5 10.5L12 15l4.5-4.5"/><path d="M4.5 19.5h15"/>',
  share: '<circle cx="6" cy="12" r="2.6"/><circle cx="17.5" cy="5.5" r="2.6"/><circle cx="17.5" cy="18.5" r="2.6"/><path d="M8.3 10.8l6.9-4M8.3 13.2l6.9 4"/>',
  thumb: '<path d="M7 20.5H4.5v-9H7m0 9l4.6-.4a2 2 0 0 0 1.9-1.5l1.2-5A2 2 0 0 0 12.7 10H10l.9-3.7A2.4 2.4 0 0 0 8.4 3.5L7 11.5z"/>',
  fire: '<path d="M12 21c-3.9 0-6.5-2.6-6.5-6.2 0-2.9 1.8-4.9 3.4-6.8.4 1.2 1.1 2.1 2.1 2.7C10.6 7.6 12.2 4.6 15 3c-.3 3.6 3.5 5.6 3.5 10.3C18.5 18.2 15.6 21 12 21z"/>',
  crown: '<path d="M4 18.5h16M4.5 17L3.8 8.5 8.6 12 12 5.5 15.4 12l4.8-3.5L19.5 17z"/>',
  diamond: '<path d="M7 4h10l3.5 5L12 20.5 3.5 9z"/><path d="M3.5 9h17M12 20.5L8.5 9 12 4l3.5 5z"/>',
  rocket: '<path d="M12 15.5c-3.5-1-5.5-3.6-5.5-7C6.5 5 9 2.8 12 2.8s5.5 2.2 5.5 5.7c0 3.4-2 6-5.5 7z"/><circle cx="12" cy="8.3" r="1.9"/><path d="M7 13.5L4.5 19l3.8-1.4M17 13.5L19.5 19l-3.8-1.4M10 18.5c.5 1.2 1.2 2 2 2.7.8-.7 1.5-1.5 2-2.7"/>',
  palette: '<path d="M12 3.8a8.2 8.2 0 1 0 0 16.4c1.4 0 2-1 2-2 0-1.3 1-2 2.4-2H18a3.4 3.4 0 0 0 3.4-3.4C21.4 7.6 17.2 3.8 12 3.8z"/><circle cx="8" cy="9.5" r="1.1" fill="currentColor"/><circle cx="12.5" cy="7.8" r="1.1" fill="currentColor"/><circle cx="16.5" cy="10.5" r="1.1" fill="currentColor"/>',
  code: '<path d="M8.5 7L4 12l4.5 5M15.5 7L20 12l-4.5 5M13.5 4.5l-3 15"/>',
  wifi: '<path d="M3.5 9.5a13 13 0 0 1 17 0M6.5 13a8.5 8.5 0 0 1 11 0M9.5 16.4a4.2 4.2 0 0 1 5 0"/><circle cx="12" cy="19.3" r="1.1" fill="currentColor"/>',
  compass: '<circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  ticket: '<path d="M4 8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2.2a2.3 2.3 0 0 0 0 4.6V17a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2.2a2.3 2.3 0 0 0 0-4.6z"/><path d="M14.5 8v1.8M14.5 11.2v1.8M14.5 14.4V16"/>',
  bank: '<path d="M4 9.5L12 4l8 5.5M5.5 9.5V18M10 9.5V18M14 9.5V18M18.5 9.5V18M3.5 20.5h17"/>',
  coin: '<circle cx="12" cy="12" r="8.5"/><path d="M12 6.5v11M15 8.8c-.7-1-1.7-1.4-3-1.4-1.7 0-3 .9-3 2.2 0 3.1 6.2 1.7 6.2 4.3 0 1.4-1.4 2.3-3.2 2.3-1.4 0-2.5-.5-3.2-1.5"/>',
  headphones: '<path d="M4.5 15v-2.5a7.5 7.5 0 0 1 15 0V15"/><rect x="3.5" y="14" width="4.2" height="6.5" rx="2"/><rect x="16.3" y="14" width="4.2" height="6.5" rx="2"/>',
  map: '<path d="M9 4.5L3.5 6.5v13L9 17.5l6 2 5.5-2v-13L15 6.5z"/><path d="M9 4.5v13M15 6.5v13"/>',
  flower: '<circle cx="12" cy="8" r="3"/><circle cx="7.5" cy="12.5" r="3"/><circle cx="16.5" cy="12.5" r="3"/><circle cx="12" cy="16.5" r="3"/><circle cx="12" cy="12.2" r="1.4" fill="currentColor"/>',
  cat: '<path d="M5.5 10V4.8L9.5 7a8 8 0 0 1 5 0l4-2.2V10a7.5 7.5 0 1 1-13 0z"/><circle cx="9.3" cy="13" r=".8" fill="currentColor"/><circle cx="14.7" cy="13" r=".8" fill="currentColor"/><path d="M10.8 16.3c.8.6 1.6.6 2.4 0"/>',
  pizza: '<path d="M4 5.5A15 15 0 0 1 20 5.5L12 20.5z"/><path d="M4 5.5a15 15 0 0 1 16 0"/><circle cx="10" cy="9.5" r="1.3"/><circle cx="14.5" cy="11" r="1.3"/><circle cx="11.8" cy="14.5" r="1.1"/>',
  balloon: '<path d="M12 3.5a6 6 0 0 1 6 6c0 4-3.4 6.8-6 8.5-2.6-1.7-6-4.5-6-8.5a6 6 0 0 1 6-6z"/><path d="M12 18l-1 2h2zM12 20c0 1-1 1.2-1 2.2"/>',
  flag: '<path d="M5.5 21V4"/><path d="M5.5 5c3-1.8 6 1.4 9.5 0 1.5-.6 2.8-.5 3.5 0v7c-.7-.5-2-.6-3.5 0-3.5 1.4-6.5-1.8-9.5 0"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/>',
  wand: '<path d="M5 19L15.5 8.5M17 3.5l.7 1.8 1.8.7-1.8.7L17 8.5l-.7-1.8-1.8-.7 1.8-.7zM20 11l.5 1.3 1.3.5-1.3.5L20 14.6l-.5-1.3-1.3-.5 1.3-.5zM6 4l.5 1.3L7.8 5.8l-1.3.5L6 7.6 5.5 6.3 4.2 5.8l1.3-.5z"/>',
  newspaper: '<rect x="3.5" y="5" width="14" height="14.5" rx="2"/><path d="M17.5 9H19a1.5 1.5 0 0 1 1.5 1.5V18a1.5 1.5 0 0 1-1.5 1.5H6M6.5 9h7M6.5 12.5h7M6.5 16h5"/>',
  briefcase: '<rect x="3.5" y="8" width="17" height="11.5" rx="2.5"/><path d="M9 8V6.5A2.5 2.5 0 0 1 11.5 4h1A2.5 2.5 0 0 1 15 6.5V8M3.5 13.5h17"/>',
  gradcap: '<path d="M12 5L2.8 9.8 12 14.5l9.2-4.7z"/><path d="M6.5 11.8V17c0 1.4 2.5 2.6 5.5 2.6s5.5-1.2 5.5-2.6v-5.2M21.2 9.8V16"/>',
  stethoscope: '<path d="M6 4v5a4.5 4.5 0 0 0 9 0V4M6 4H4.8M17.2 4H15M10.5 13.5V16a4.5 4.5 0 0 0 9 0v-1.2"/><circle cx="19.5" cy="11.5" r="2.2"/>',
  sparkles: '<path d="M11 4l1.4 4.6L17 10l-4.6 1.4L11 16l-1.4-4.6L5 10l4.6-1.4zM18.5 14.5l.9 2.6 2.6.9-2.6.9-.9 2.6-.9-2.6-2.6-.9 2.6-.9zM5.5 16.5l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/>',
};

// [name, category, glyph, color1, color2]
const RAW = [
  ['Chat Pop','Social','chat','#34d399','#0ea5e9'],['Snap Lens','Social','camera','#f59e0b','#ef4444'],
  ['Wave Music','Media','music','#22c55e','#16a34a'],['Heart Beat','Social','heart','#fb7185','#e11d48'],
  ['Star Club','Fun','star','#fbbf24','#f97316'],['Play Tube','Media','play','#ef4444','#991b1b'],
  ['Mail Box','Productivity','mail','#38bdf8','#2563eb'],['Map Pin','Travel','pin','#fb7185','#db2777'],
  ['Calendar','Productivity','calendar','#f87171','#dc2626'],['Clock','Productivity','clock','#a78bfa','#6d28d9'],
  ['Wallet','Finance','wallet','#2dd4bf','#0f766e'],['Stock Chart','Finance','chart','#4ade80','#15803d'],
  ['Shield Safe','Productivity','shield','#60a5fa','#1d4ed8'],['Cloud Drive','Productivity','cloud','#7dd3fc','#0284c7'],
  ['Sunny Day','Travel','sun','#fde047','#f59e0b'],['Night Mode','Fun','moon','#818cf8','#312e81'],
  ['Bolt Fast','Fun','bolt','#facc15','#ea580c'],['Gift Box','Fun','gift','#f472b6','#9333ea'],
  ['Shop Cart','Finance','cart','#fb923c','#ea580c'],['Call Me','Social','phone','#4ade80','#16a34a'],
  ['Video Call','Social','video','#38bdf8','#4f46e5'],['Voice Mic','Media','mic','#c084fc','#7e22ce'],
  ['Read Book','Productivity','book','#fbbf24','#b45309'],['Edit Pen','Productivity','pencil','#fda4af','#e11d48'],
  ['Task Done','Productivity','check','#34d399','#059669'],['Bell Ring','Social','bell','#facc15','#d97706'],
  ['Settings','Productivity','gear','#94a3b8','#475569'],['Home Hub','Productivity','home','#fda4af','#be123c'],
  ['Search','Productivity','search','#67e8f9','#0891b2'],['Profile','Social','user','#a5b4fc','#4338ca'],
  ['Smile Face','Fun','smile','#fde047','#f59e0b'],['Game Pad','Fun','gamepad','#818cf8','#7c3aed'],
  ['Trophy','Fun','trophy','#fbbf24','#d97706'],['Leaf Eco','Health','leaf','#86efac','#16a34a'],
  ['Fly Away','Travel','plane','#7dd3fc','#2563eb'],['Drive Car','Travel','car','#fca5a5','#dc2626'],
  ['Coffee','Fun','coffee','#d6a05a','#92400e'],['Fitness','Health','dumbbell','#fb7185','#9f1239'],
  ['Health Pill','Health','pill','#f9a8d4','#db2777'],['Globe Web','Travel','globe','#38bdf8','#1e40af'],
  ['Lock Vault','Finance','lock','#fbbf24','#92400e'],['Key Pass','Finance','key','#fde68a','#d97706'],
  ['Files','Productivity','folder','#fcd34d','#f59e0b'],['Photos','Media','image','#f0abfc','#a21caf'],
  ['Download','Productivity','download','#6ee7b7','#047857'],['Share It','Social','share','#93c5fd','#1d4ed8'],
  ['Like It','Social','thumb','#60a5fa','#2563eb'],['Fire Trend','Fun','fire','#fb923c','#dc2626'],
  ['Crown Pro','Fun','crown','#fde047','#ca8a04'],['Diamond','Finance','diamond','#67e8f9','#0e7490'],
  ['Rocket','Fun','rocket','#fda4af','#7c3aed'],['Art Palette','Media','palette','#f9a8d4','#9333ea'],
  ['Code Dev','Productivity','code','#4ade80','#166534'],['WiFi Zone','Productivity','wifi','#38bdf8','#0369a1'],
  ['Compass','Travel','compass','#fca5a5','#b91c1c'],['Tickets','Travel','ticket','#c4b5fd','#6d28d9'],
  ['Bank','Finance','bank','#93c5fd','#1e3a8a'],['Coin Pay','Finance','coin','#fde047','#a16207'],
  ['Headphones','Media','headphones','#a78bfa','#5b21b6'],['Trip Map','Travel','map','#6ee7b7','#0f766e'],
  ['Flower','Fun','flower','#f9a8d4','#be185d'],['Cat Pet','Fun','cat','#fdba74','#ea580c'],
  ['Pizza','Fun','pizza','#fbbf24','#dc2626'],['Balloon','Fun','balloon','#f472b6','#7c3aed'],
  ['Flag Goal','Productivity','flag','#fb923c','#c2410c'],['Target','Productivity','target','#f87171','#991b1b'],
  ['Magic Wand','Fun','wand','#c084fc','#6d28d9'],['News Daily','Media','newspaper','#e2e8f0','#64748b'],
  ['Work Bag','Productivity','briefcase','#d6a05a','#78350f'],['Study Cap','Productivity','gradcap','#818cf8','#3730a3'],
  ['Doctor','Health','stethoscope','#5eead4','#0f766e'],['Sparkle AI','Fun','sparkles','#f0abfc','#7e22ce'],
  ['Heart Care','Health','heart','#fda4af','#e11d48'],['Run Track','Health','bolt','#4ade80','#15803d'],
];

export const ICONS = RAW.map(([name, category, glyph, c1, c2], i) => ({
  id: i + 1, name, category, glyph, c1, c2,
}));

export const CATEGORIES = ['All', 'Social', 'Media', 'Productivity', 'Finance', 'Health', 'Travel', 'Fun'];

export const THEMES = {
  glass: { label: 'iOS Glass', gloss: true, mono: false, sat: 1 },
  candy: { label: 'Candy Pop', gloss: true, mono: false, sat: 1.35 },
  neon: { label: 'Neon Night', gloss: false, mono: false, sat: 1.2, dark: true },
  mono: { label: 'Mono', gloss: false, mono: true, sat: 0 },
};

export const PALETTES = [
  { id: 'original', label: 'Original', shift: 0 },
  { id: 'sunset', label: 'Sunset', c1: '#fb7185', c2: '#f59e0b' },
  { id: 'ocean', label: 'Ocean', c1: '#22d3ee', c2: '#2563eb' },
  { id: 'grape', label: 'Grape', c1: '#c084fc', c2: '#6d28d9' },
  { id: 'mint', label: 'Mint', c1: '#6ee7b7', c2: '#0d9488' },
  { id: 'peach', label: 'Peach', c1: '#fdba74', c2: '#f43f5e' },
  { id: 'ink', label: 'Ink', c1: '#475569', c2: '#0f172a' },
];

export function iconColors(icon, themeKey, palette) {
  if (THEMES[themeKey]?.mono) return ['#3f3f46', '#18181b'];
  if (palette && palette.c1) return [palette.c1, palette.c2];
  return [icon.c1, icon.c2];
}

// Build a standalone SVG string for an icon (used for render + download).
export function iconSvg(icon, { theme = 'glass', palette = PALETTES[0], radius = 26, gloss = true, uid = '' } = {}) {
  const [c1, c2] = iconColors(icon, theme, palette);
  const gid = `g${icon.id}${uid}`;
  const showGloss = gloss && THEMES[theme]?.gloss !== false;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="512" height="512">
  <defs>
    <linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/>
    </linearGradient>
    <linearGradient id="${gid}s" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffffff" stop-opacity=".55"/>
      <stop offset=".55" stop-color="#ffffff" stop-opacity=".08"/>
      <stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="${gid}c"><rect x="2" y="2" width="96" height="96" rx="${radius}"/></clipPath>
  </defs>
  <rect x="2" y="2" width="96" height="96" rx="${radius}" fill="url(#${gid})"/>
  <g clip-path="url(#${gid}c)">
    ${showGloss ? `<ellipse cx="50" cy="6" rx="62" ry="34" fill="url(#${gid}s)"/>` : ''}
    <rect x="2" y="2" width="96" height="96" rx="${radius}" fill="none" stroke="#ffffff" stroke-opacity=".35" stroke-width="1.4"/>
  </g>
  <g transform="translate(26 26) scale(2)" fill="none" stroke="#ffffff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" color="#ffffff" style="filter:drop-shadow(0 1.5px 1.5px rgba(0,0,0,.28))">${GLYPHS[icon.glyph] || GLYPHS.star}</g>
</svg>`;
}
