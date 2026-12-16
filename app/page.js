'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { ICONS, CATEGORIES, THEMES, PALETTES, iconSvg } from './lib/icons';
import {
  SKINS, HAIR_COLORS, OUTFITS, BG_GRADIENTS, HAIR_STYLES, EXPRESSIONS,
  MOUTHS, ACCESSORIES, PRESETS, characterSvg, randomCharacter,
} from './lib/character';

const PACKS = [
  { id: 'starter', name: 'Starter', price: 499, usd: 4.99, tag: 'For personal phones', features: ['74 iOS-style icons (SVG + PNG)', '8 character presets', 'All 4 icon themes', 'Personal license'] },
  { id: 'creator', name: 'Creator', price: 999, usd: 9.99, tag: 'Most popular', popular: true, features: ['Everything in Starter', 'Unlimited character exports', 'Video maker exports (WebM)', 'No watermark anywhere', 'Commercial license'] },
  { id: 'studio', name: 'Studio', price: 1999, usd: 19.99, tag: 'For teams & clients', features: ['Everything in Creator', 'Full source SVG library', 'Use in client projects', 'Priority new icon drops', 'Team license (5 seats)'] },
];
const bdt = (n) => '৳' + n.toLocaleString('en-IN');

function saveBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

function svgImage(svg) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = reject;
    img.src = url;
  });
}

async function svgToPngBlob(svg, size, watermark) {
  const img = await svgImage(svg);
  const canvas = document.createElement('canvas');
  canvas.width = size; canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(img, 0, 0, size, size);
  if (watermark) {
    ctx.save();
    ctx.font = `700 ${Math.round(size * 0.055)}px -apple-system, Arial, sans-serif`;
    ctx.textAlign = 'right';
    ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 6;
    ctx.fillStyle = 'rgba(255,255,255,.92)';
    ctx.fillText('MojiPop', size * 0.96, size * 0.955);
    ctx.restore();
  }
  return new Promise((res) => canvas.toBlob(res, 'image/png'));
}

function luhnValid(num) {
  const digits = num.replace(/\D/g, '');
  if (digits.length < 15 || digits.length > 16) return false;
  let sum = 0, alt = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = Number(digits[i]);
    if (alt) { d *= 2; if (d > 9) d -= 9; }
    sum += d; alt = !alt;
  }
  return sum % 10 === 0;
}

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-');

export default function Home() {
  const [theme, setTheme] = useState('glass');
  const [paletteId, setPaletteId] = useState('original');
  const [radius, setRadius] = useState(26);
  const [gloss, setGloss] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [selected, setSelected] = useState([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  const [character, setCharacter] = useState({ ...PRESETS[0] });
  const [order, setOrder] = useState(null);
  const [checkoutPack, setCheckoutPack] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [busy, setBusy] = useState('');

  // video maker
  const [videoChar, setVideoChar] = useState(-1); // -1 = my character
  const [videoIconId, setVideoIconId] = useState(3);
  const [videoText, setVideoText] = useState('Make it pop!');
  const [videoStyle, setVideoStyle] = useState('bounce');
  const [videoBg, setVideoBg] = useState(0);
  const [videoDur, setVideoDur] = useState(5);
  const [recording, setRecording] = useState(false);
  const canvasRef = useRef(null);
  const videoAssets = useRef({ char: null, icon: null });

  const palette = PALETTES.find((p) => p.id === paletteId) || PALETTES[0];
  const unlocked = Boolean(order);

  useEffect(() => {
    let savedOrder = null;
    try {
      const saved = localStorage.getItem('mojipop-order');
      if (saved) { savedOrder = JSON.parse(saved); setOrder(savedOrder); }
    } catch { /* ignore */ }

    // Returning from a payment gateway: ?payment=success&token=... | failed | cancelled
    const params = new URLSearchParams(window.location.search);
    const payment = params.get('payment');
    const token = params.get('token');
    if (payment === 'success' && token) {
      fetch('/.netlify/functions/verify-unlock', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ token }),
      }).then((r) => r.json()).then((data) => {
        if (data.valid) {
          const pack = PACKS.find((p) => p.id === data.packId) || PACKS[1];
          const license = (data.tranId || 'MOJIPOP').replace(/[^A-Z0-9]/gi, '').toUpperCase()
            .padEnd(16, '0').slice(0, 16).match(/.{4}/g).join('-');
          const ord = {
            id: data.tranId, license, pack: pack.name, price: pack.price,
            email: data.email || '', gateway: data.gateway, token, at: new Date().toISOString(),
          };
          localStorage.setItem('mojipop-order', JSON.stringify(ord));
          setOrder(ord);
          toast('Payment successful — downloads unlocked!');
          document.getElementById('downloads')?.scrollIntoView({ behavior: 'smooth' });
        } else {
          toast('Payment could not be verified — downloads stay locked');
        }
      }).catch(() => toast('Could not verify payment — check your connection and reload'));
    } else if (payment === 'failed') {
      toast('Payment failed or was not verified — no charge unlock applied');
    } else if (payment === 'cancelled') {
      toast('Payment cancelled — you can try again anytime');
    } else if (savedOrder?.token) {
      // Re-verify stored unlock token with the server (keep local unlock if offline).
      fetch('/.netlify/functions/verify-unlock', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ token: savedOrder.token }),
      }).then((r) => r.json()).then((data) => {
        if (!data.valid) { localStorage.removeItem('mojipop-order'); setOrder(null); }
      }).catch(() => { /* offline: keep local state */ });
    }
    if (payment) window.history.replaceState({}, '', window.location.pathname + window.location.hash);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function toast(msg) {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, msg }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3400);
  }

  const filtered = useMemo(() => ICONS.filter((i) =>
    (category === 'All' || i.category === category) &&
    i.name.toLowerCase().includes(search.trim().toLowerCase())), [category, search]);

  const iconOpts = { theme, palette, radius, gloss };

  function toggleSelect(id) {
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  }

  async function downloadIconPng(icon) {
    const blob = await svgToPngBlob(iconSvg(icon, { ...iconOpts, uid: 'dl' }), 512, !unlocked);
    saveBlob(blob, `mojipop-${slug(icon.name)}.png`);
    toast(unlocked ? `${icon.name} PNG downloaded` : `${icon.name} PNG downloaded (free watermark)`);
  }
  function downloadIconSvg(icon) {
    saveBlob(new Blob([iconSvg(icon, { ...iconOpts, uid: 'dl' })], { type: 'image/svg+xml' }), `mojipop-${slug(icon.name)}.svg`);
    toast(`${icon.name} SVG downloaded`);
  }

  async function downloadCharacterPng(c = character) {
    const blob = await svgToPngBlob(characterSvg(c, 'dl'), 1024, !unlocked);
    saveBlob(blob, `mojipop-${slug(c.name || 'character')}.png`);
    toast(`${c.name} PNG downloaded${unlocked ? '' : ' (free watermark)'}`);
  }
  function downloadCharacterSvg(c = character) {
    saveBlob(new Blob([characterSvg(c, 'dl')], { type: 'image/svg+xml' }), `mojipop-${slug(c.name || 'character')}.svg`);
    toast(`${c.name} SVG downloaded`);
  }

  async function downloadIconPack() {
    if (!unlocked) { setCheckoutPack(PACKS[1]); toast('Unlock the full icon pack with any pack'); return; }
    setBusy('icons');
    try {
      const JSZip = (await import('jszip')).default;
      const zip = new JSZip();
      for (const icon of ICONS) {
        const svg = iconSvg(icon, { ...iconOpts, uid: 'zip' });
        zip.file(`svg/${slug(icon.name)}.svg`, svg);
        zip.file(`png/${slug(icon.name)}.png`, await svgToPngBlob(svg, 512, false));
      }
      zip.file('LICENSE.txt', `MojiPop Studio license\nOrder: ${order.id}\nLicense key: ${order.license}\nPack: ${order.pack}\n`);
      saveBlob(await zip.generateAsync({ type: 'blob' }), 'mojipop-icon-pack.zip');
      toast('Full icon pack ZIP downloaded');
    } finally { setBusy(''); }
  }

  async function downloadCharacterPack() {
    if (!unlocked) { setCheckoutPack(PACKS[1]); toast('Unlock the character pack with any pack'); return; }
    setBusy('chars');
    try {
      const JSZip = (await import('jszip')).default;
      const zip = new JSZip();
      const all = [...PRESETS, character];
      for (const c of all) {
        const svg = characterSvg(c, 'zip');
        zip.file(`svg/${slug(c.name)}.svg`, svg);
        zip.file(`png/${slug(c.name)}.png`, await svgToPngBlob(svg, 1024, false));
      }
      zip.file('LICENSE.txt', `MojiPop Studio license\nOrder: ${order.id}\nLicense key: ${order.license}\nPack: ${order.pack}\n`);
      saveBlob(await zip.generateAsync({ type: 'blob' }), 'mojipop-character-pack.zip');
      toast('Character pack ZIP downloaded');
    } finally { setBusy(''); }
  }

  // ---- video maker ----
  const videoCharacter = videoChar === -1 ? character : PRESETS[videoChar];
  const videoIcon = ICONS.find((i) => i.id === videoIconId) || ICONS[0];

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [char, icon] = await Promise.all([
        svgImage(characterSvg(videoCharacter, 'vid')),
        svgImage(iconSvg(videoIcon, { ...iconOpts, uid: 'vid' })),
      ]);
      if (!cancelled) videoAssets.current = { char, icon };
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(videoCharacter), videoIconId, theme, paletteId, radius, gloss]);

  useEffect(() => {
    let raf;
    const draw = (now) => {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        const W = canvas.width, H = canvas.height;
        const t = now / 1000;
        const [b1, b2] = BG_GRADIENTS[videoBg % BG_GRADIENTS.length];
        const grad = ctx.createLinearGradient(0, 0, W, H);
        grad.addColorStop(0, b1); grad.addColorStop(1, b2);
        ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
        // floating dots
        ctx.fillStyle = 'rgba(255,255,255,.35)';
        for (let i = 0; i < 14; i++) {
          const x = ((i * 173) % W) + Math.sin(t * 1.3 + i) * 12;
          const y = ((i * 211) % H) + Math.cos(t * 1.1 + i * 2) * 12;
          ctx.beginPath(); ctx.arc(x, y, 5 + (i % 4) * 3, 0, Math.PI * 2); ctx.fill();
        }
        const { char, icon } = videoAssets.current;
        let dy = 0, scale = 1, rot = 0;
        if (videoStyle === 'bounce') dy = -Math.abs(Math.sin(t * 3.2)) * 46;
        if (videoStyle === 'float') dy = Math.sin(t * 1.8) * 20;
        if (videoStyle === 'spin') { scale = 1 + Math.sin(t * 3) * 0.07; rot = Math.sin(t * 3) * 0.1; }
        if (char) {
          ctx.save();
          ctx.translate(W / 2, H * 0.52 + dy);
          ctx.rotate(rot); ctx.scale(scale, scale);
          ctx.shadowColor = 'rgba(0,0,0,.3)'; ctx.shadowBlur = 34; ctx.shadowOffsetY = 16;
          const s = 400;
          ctx.beginPath(); ctx.roundRect(-s / 2, -s / 2, s, s, 64); ctx.clip();
          ctx.drawImage(char, -s / 2, -s / 2, s, s);
          ctx.restore();
        }
        if (icon) {
          const bob = Math.sin(t * 2.6) * 14;
          ctx.save();
          ctx.shadowColor = 'rgba(0,0,0,.3)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 10;
          ctx.drawImage(icon, W - 168, 64 + bob, 112, 112);
          ctx.restore();
        }
        ctx.textAlign = 'center';
        ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 4;
        ctx.fillStyle = '#ffffff';
        ctx.font = '800 58px -apple-system, "SF Pro Display", Arial, sans-serif';
        ctx.fillText(videoText || 'MojiPop', W / 2, 96, W - 70);
        ctx.font = '600 25px -apple-system, Arial, sans-serif';
        ctx.fillStyle = 'rgba(255,255,255,.92)';
        ctx.fillText('Made with MojiPop Studio', W / 2, H - 44);
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [videoStyle, videoBg, videoText]);

  function recordVideo() {
    const canvas = canvasRef.current;
    if (!canvas || !canvas.captureStream || typeof MediaRecorder === 'undefined') {
      toast('Video recording is not supported in this browser — try Chrome or Edge');
      return;
    }
    const mime = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm']
      .find((m) => MediaRecorder.isTypeSupported(m));
    if (!mime) { toast('WebM recording is not supported in this browser'); return; }
    const stream = canvas.captureStream(30);
    const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 6_000_000 });
    const chunks = [];
    rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
    rec.onstop = () => {
      saveBlob(new Blob(chunks, { type: 'video/webm' }), 'mojipop-video.webm');
      setRecording(false);
      toast('Video downloaded (WebM)');
    };
    setRecording(true);
    toast(`Recording ${videoDur}s video…`);
    rec.start(200);
    setTimeout(() => rec.stop(), videoDur * 1000);
  }

  function onPaid(pack, email) {
    const id = 'MP-' + Math.random().toString(36).slice(2, 8).toUpperCase();
    const license = Array.from({ length: 4 }, () => Math.random().toString(36).slice(2, 6).toUpperCase()).join('-');
    const ord = { id, license, pack: pack.name, price: pack.price, email, at: new Date().toISOString() };
    localStorage.setItem('mojipop-order', JSON.stringify(ord));
    setOrder(ord);
    setCheckoutPack(null);
    toast('Payment successful — downloads unlocked!');
    document.getElementById('downloads')?.scrollIntoView({ behavior: 'smooth' });
  }

  const phoneIcons = (selected.length ? selected : ICONS.slice(0, 12).map((i) => i.id))
    .slice(0, 12).map((id) => ICONS.find((i) => i.id === id)).filter(Boolean);

  return (
    <main>
      <nav className="nav">
        <a className="brand" href="#home"><span className="brand-mark" aria-hidden="true">M</span>MojiPop Studio</a>
        <div className="nav-links">
          <a href="#icons">Icons</a><a href="#creator">Characters</a><a href="#video">Video</a>
          <a href="#pricing">Pricing</a><a href="#faq">FAQ</a>
        </div>
        <a className="btn btn-dark btn-sm" href="#pricing">{unlocked ? 'Downloads unlocked' : 'Get the pack'}</a>
      </nav>

      {/* HERO */}
      <header className="hero" id="home">
        <div className="hero-wall" aria-hidden="true">
          {ICONS.slice(0, 66).map((icon) => (
            <span key={icon.id} className="wall-icon"
              dangerouslySetInnerHTML={{ __html: iconSvg(icon, { uid: 'h' }) }} />
          ))}
        </div>
        <div className="hero-inner">
          <p className="eyebrow">iOS-style icons · characters · video</p>
          <h1>Make your phone<br /><span className="grad-text">pop like magic.</span></h1>
          <p className="hero-sub">Generate glossy squircle icons and cute 3D-style characters in your browser,
            style them your way, turn them into a video — then download the full pack.</p>
          <div className="hero-cta">
            <a className="btn btn-primary" href="#icons">Create icons</a>
            <a className="btn btn-glass" href="#creator">Make a character</a>
          </div>
          <div className="hero-chars">
            {[PRESETS[0], PRESETS[2], PRESETS[3], PRESETS[6]].map((c, i) => (
              <figure key={c.name} className={`float-char fc${i}`}
                dangerouslySetInnerHTML={{ __html: characterSvg(c, `hero${i}`) }} />
            ))}
          </div>
          <dl className="stats">
            <div><dt>74</dt><dd>original icons</dd></div>
            <div><dt>8</dt><dd>character presets</dd></div>
            <div><dt>4</dt><dd>style themes</dd></div>
            <div><dt>100%</dt><dd>browser-made</dd></div>
          </dl>
        </div>
      </header>

      {/* ICON LIBRARY */}
      <section className="section" id="icons">
        <div className="wrap">
          <p className="eyebrow dark">Icon Library &amp; Generator</p>
          <h2>74 squircle icons, styled by you</h2>
          <p className="lead">Search, filter, restyle every icon live, tap to build your pack, and preview it on a phone home screen.</p>

          <div className="controls card">
            <label className="field grow"><span>Search icons</span>
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Try “music”, “wallet”, “cat”…" aria-label="Search icons" />
            </label>
            <label className="field"><span>Theme</span>
              <select value={theme} onChange={(e) => setTheme(e.target.value)} aria-label="Icon theme">
                {Object.entries(THEMES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
              </select>
            </label>
            <label className="field"><span>Palette</span>
              <select value={paletteId} onChange={(e) => setPaletteId(e.target.value)} aria-label="Color palette">
                {PALETTES.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
              </select>
            </label>
            <label className="field"><span>Corner radius · {radius}</span>
              <input type="range" min="8" max="48" value={radius} onChange={(e) => setRadius(Number(e.target.value))} aria-label="Corner radius" />
            </label>
            <label className="field check"><span>Gloss shine</span>
              <input type="checkbox" checked={gloss} onChange={(e) => setGloss(e.target.checked)} aria-label="Toggle gloss" />
            </label>
          </div>

          <div className="chips" role="tablist" aria-label="Icon categories">
            {CATEGORIES.map((c) => (
              <button key={c} className={`chip ${category === c ? 'active' : ''}`} onClick={() => setCategory(c)}>{c}</button>
            ))}
          </div>

          <div className="icon-layout">
            <div>
              <div className="icon-grid">
                {filtered.map((icon) => (
                  <article key={icon.id} className={`icon-card ${selected.includes(icon.id) ? 'picked' : ''}`}
                    onClick={() => toggleSelect(icon.id)} title="Tap to add/remove from My Pack">
                    <span className="icon-art" dangerouslySetInnerHTML={{ __html: iconSvg(icon, { ...iconOpts, uid: 'l' }) }} />
                    <strong>{icon.name}</strong>
                    <small>{icon.category}</small>
                    <span className="icon-actions">
                      <button onClick={(e) => { e.stopPropagation(); downloadIconPng(icon); }}>PNG</button>
                      <button onClick={(e) => { e.stopPropagation(); downloadIconSvg(icon); }}>SVG</button>
                    </span>
                    {selected.includes(icon.id) && <span className="picked-badge" aria-label="In your pack">✓</span>}
                  </article>
                ))}
              </div>
              {filtered.length === 0 && <p className="empty">No icons match “{search}”. Try another word.</p>}
            </div>

            <aside className="phone-wrap">
              <div className="phone" aria-label="Phone home screen preview">
                <div className="phone-notch" />
                <p className="phone-time">9:41</p>
                <p className="phone-date">Tuesday, MojiPop Day</p>
                <div className="phone-grid">
                  {phoneIcons.map((icon) => (
                    <figure key={icon.id}>
                      <span dangerouslySetInnerHTML={{ __html: iconSvg(icon, { ...iconOpts, uid: 'p' }) }} />
                      <figcaption>{icon.name}</figcaption>
                    </figure>
                  ))}
                </div>
                <div className="phone-dock">
                  {ICONS.slice(0, 4).map((icon) => (
                    <span key={icon.id} dangerouslySetInnerHTML={{ __html: iconSvg(icon, { ...iconOpts, uid: 'd' }) }} />
                  ))}
                </div>
              </div>
              <div className="pack-box card">
                <strong>My Pack · {selected.length} icons</strong>
                <p>{unlocked ? 'Full pack unlocked — download all 74 as SVG + PNG.' : 'Free single downloads include a small watermark. Any pack unlocks everything.'}</p>
                <button className="btn btn-primary btn-block" disabled={busy === 'icons'} onClick={downloadIconPack}>
                  {busy === 'icons' ? 'Building ZIP…' : unlocked ? 'Download full icon pack ZIP' : 'Unlock full icon pack'}
                </button>
                <button className="btn btn-ghost btn-block" onClick={() => setSelected([])}>Clear selection</button>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* CHARACTER CREATOR */}
      <section className="section alt" id="creator">
        <div className="wrap">
          <p className="eyebrow dark">Character Creator</p>
          <h2>Build your own Moji character</h2>
          <p className="lead">Skin, hair, expression, accessories, outfit and background — then download in crisp 1024px PNG or SVG.</p>

          <div className="creator-layout">
            <div className="char-stage card">
              <div className="char-art" dangerouslySetInnerHTML={{ __html: characterSvg(character, 'main') }} />
              <label className="field"><span>Character name</span>
                <input value={character.name} maxLength={24}
                  onChange={(e) => setCharacter({ ...character, name: e.target.value })} aria-label="Character name" />
              </label>
              <div className="row-btns">
                <button className="btn btn-primary" onClick={() => downloadCharacterPng()}>Download PNG</button>
                <button className="btn btn-ghost" onClick={() => downloadCharacterSvg()}>SVG</button>
                <button className="btn btn-ghost" onClick={() => { setCharacter(randomCharacter()); toast('Random character generated'); }}>🎲 Randomize</button>
              </div>
              <button className="btn btn-dark btn-block" disabled={busy === 'chars'} onClick={downloadCharacterPack}>
                {busy === 'chars' ? 'Building ZIP…' : unlocked ? 'Download character pack ZIP' : 'Unlock character pack'}
              </button>
            </div>

            <div className="char-controls card">
              <Swatches label="Skin tone" colors={SKINS} value={character.skin}
                onPick={(v) => setCharacter({ ...character, skin: v })} />
              <OptionRow label="Hair style" options={HAIR_STYLES} value={character.hairStyle}
                onPick={(v) => setCharacter({ ...character, hairStyle: v })} />
              <Swatches label="Hair color" colors={HAIR_COLORS} value={character.hairColor}
                onPick={(v) => setCharacter({ ...character, hairColor: v })} />
              <OptionRow label="Expression" options={EXPRESSIONS} value={character.expression}
                onPick={(v) => setCharacter({ ...character, expression: v })} />
              <OptionRow label="Mouth" options={MOUTHS} value={character.mouth}
                onPick={(v) => setCharacter({ ...character, mouth: v })} />
              <OptionRow label="Accessory" options={ACCESSORIES} value={character.accessory}
                onPick={(v) => setCharacter({ ...character, accessory: v })} />
              <Swatches label="Outfit color" colors={OUTFITS} value={character.outfit}
                onPick={(v) => setCharacter({ ...character, outfit: v })} />
              <div className="opt-group"><span>Background</span>
                <div className="swatches">
                  {BG_GRADIENTS.map(([a, b], i) => (
                    <button key={i} aria-label={`Background ${i + 1}`}
                      className={`swatch ${character.bg === i ? 'active' : ''}`}
                      style={{ background: `linear-gradient(135deg, ${a}, ${b})` }}
                      onClick={() => setCharacter({ ...character, bg: i })} />
                  ))}
                </div>
              </div>
              <label className="field check"><span>Show laptop</span>
                <input type="checkbox" checked={character.laptop}
                  onChange={(e) => setCharacter({ ...character, laptop: e.target.checked })} aria-label="Toggle laptop" />
              </label>
            </div>
          </div>

          <h3 className="subhead">Preset characters</h3>
          <div className="preset-row">
            {PRESETS.map((c, i) => (
              <button key={c.name} className="preset" onClick={() => { setCharacter({ ...c }); toast(`${c.name} loaded in the creator`); }}>
                <span dangerouslySetInnerHTML={{ __html: characterSvg(c, `pre${i}`) }} />
                <strong>{c.name}</strong>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* VIDEO MAKER */}
      <section className="section dark" id="video">
        <div className="wrap">
          <p className="eyebrow">Video Maker</p>
          <h2>Turn it into a video</h2>
          <p className="lead light">Pick a character and icon, write a headline, choose an animation — then record a real WebM video right in your browser.</p>
          <div className="video-layout">
            <div className="video-stage">
              <canvas ref={canvasRef} width="720" height="720" aria-label="Animated video preview" />
            </div>
            <div className="video-controls card dark-card">
              <label className="field"><span>Character</span>
                <select value={videoChar} onChange={(e) => setVideoChar(Number(e.target.value))} aria-label="Video character">
                  <option value={-1}>My character ({character.name})</option>
                  {PRESETS.map((c, i) => <option key={c.name} value={i}>{c.name}</option>)}
                </select>
              </label>
              <label className="field"><span>Icon</span>
                <select value={videoIconId} onChange={(e) => setVideoIconId(Number(e.target.value))} aria-label="Video icon">
                  {ICONS.slice(0, 36).map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
                </select>
              </label>
              <label className="field"><span>Headline text</span>
                <input value={videoText} maxLength={28} onChange={(e) => setVideoText(e.target.value)} aria-label="Video headline" />
              </label>
              <OptionRow label="Animation" options={['bounce', 'float', 'spin']} value={videoStyle} onPick={setVideoStyle} dark />
              <div className="opt-group"><span>Background</span>
                <div className="swatches">
                  {BG_GRADIENTS.map(([a, b], i) => (
                    <button key={i} aria-label={`Video background ${i + 1}`}
                      className={`swatch ${videoBg === i ? 'active' : ''}`}
                      style={{ background: `linear-gradient(135deg, ${a}, ${b})` }}
                      onClick={() => setVideoBg(i)} />
                  ))}
                </div>
              </div>
              <OptionRow label="Duration" options={['3', '5', '8']} value={String(videoDur)}
                onPick={(v) => setVideoDur(Number(v))} dark suffix="s" />
              <button className="btn btn-primary btn-block" disabled={recording} onClick={recordVideo}>
                {recording ? `● Recording ${videoDur}s…` : 'Record & download video (WebM)'}
              </button>
              <p className="hint">Works best in Chrome / Edge. The video is rendered locally — nothing is uploaded.</p>
            </div>
          </div>
        </div>
      </section>

      {/* HOW / FEATURES */}
      <section className="section">
        <div className="wrap">
          <p className="eyebrow dark">How it works</p>
          <h2>Three taps to a fresh home screen</h2>
          <div className="steps">
            {[
              ['1 · Generate', 'Style 74 icons with themes, palettes and gloss — or build a character that looks like you.'],
              ['2 · Preview', 'See your pack live on a phone mockup and animate it in the video maker.'],
              ['3 · Download', 'Grab free singles instantly, or unlock full ZIP packs after checkout.'],
            ].map(([t, d]) => <article key={t} className="card step"><h3>{t}</h3><p>{d}</p></article>)}
          </div>
          <div className="features">
            {[
              ['Glossy squircle engine', 'Gradient, shine and corner radius rendered as real vector SVG.'],
              ['Character builder', '6 skin tones, 8 hair styles, expressions, accessories and outfits.'],
              ['Video studio', 'Canvas animation recorded to WebM — perfect for Reels and Shorts.'],
              ['Print-crisp exports', '512px icons, 1024px characters, plus infinitely scalable SVG.'],
              ['Private by design', 'Everything renders in your browser. No uploads, no tracking.'],
              ['Original artwork', 'Every glyph and character is original — inspired by iOS style, copying no brands.'],
            ].map(([t, d]) => <article key={t} className="feature"><h3>{t}</h3><p>{d}</p></article>)}
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section className="section alt" id="pricing">
        <div className="wrap">
          <p className="eyebrow dark">Pricing</p>
          <h2>Unlock the full packs</h2>
          <p className="lead">One payment, yours forever. Pay with bKash, Nagad, cards or banking via SSLCommerz / aamarPay, or international cards via Stripe.</p>
          <div className="pricing">
            {PACKS.map((pack) => (
              <article key={pack.id} className={`price-card card ${pack.popular ? 'popular' : ''}`}>
                {pack.popular && <span className="pop-badge">Most popular</span>}
                <h3>{pack.name}</h3>
                <p className="price-tag">{pack.tag}</p>
                <p className="price">{bdt(pack.price)}<small> one-time · ≈ ${pack.usd.toFixed(2)}</small></p>
                <ul>{pack.features.map((f) => <li key={f}>✓ {f}</li>)}</ul>
                <button className={`btn btn-block ${pack.popular ? 'btn-primary' : 'btn-dark'}`}
                  onClick={() => (unlocked ? toast('Downloads already unlocked on this device') : setCheckoutPack(pack))}>
                  {unlocked ? 'Unlocked ✓' : `Buy ${pack.name}`}
                </button>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* DOWNLOADS */}
      <section className="section" id="downloads">
        <div className="wrap">
          <p className="eyebrow dark">My Downloads</p>
          <h2>{unlocked ? 'Your downloads are unlocked 🎉' : 'Your downloads'}</h2>
          {unlocked ? (
            <div className="card order-card">
              <div>
                <strong>{order.pack} pack</strong>
                <p>Order {order.id} · {order.email}</p>
                <p>License key: <code>{order.license}</code></p>
              </div>
              <div className="row-btns">
                <button className="btn btn-primary" disabled={busy === 'icons'} onClick={downloadIconPack}>
                  {busy === 'icons' ? 'Building…' : 'Icon pack ZIP'}</button>
                <button className="btn btn-dark" disabled={busy === 'chars'} onClick={downloadCharacterPack}>
                  {busy === 'chars' ? 'Building…' : 'Character pack ZIP'}</button>
              </div>
            </div>
          ) : (
            <div className="card order-card">
              <p>No purchase yet on this device. Free single PNG/SVG downloads work above;
                full ZIP packs and watermark-free exports unlock after checkout.</p>
              <a className="btn btn-primary" href="#pricing">See packs</a>
            </div>
          )}

          <h3 className="subhead">Loved by home-screen artists</h3>
          <div className="testimonials">
            {[
              ['“My whole home screen finally matches. The gloss slider is addictive.”', 'Nusrat · Dhaka'],
              ['“Made a character that actually looks like me, then a birthday video in a minute.”', 'Arif · Chattogram'],
              ['“Clean SVGs, zero brand-logo mess. Perfect for client mockups.”', 'Sofia · Designer'],
            ].map(([q, n], i) => (
              <figure key={n} className="card testi">
                <span className="testi-face" dangerouslySetInnerHTML={{ __html: characterSvg(PRESETS[i + 1], `testi${i}`) }} />
                <blockquote>{q}</blockquote><figcaption>{n}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="section alt" id="faq">
        <div className="wrap narrow">
          <p className="eyebrow dark">FAQ</p>
          <h2>Questions, answered</h2>
          {[
            ['Are these official Apple / app icons?', 'No. Every icon and character is original artwork inspired by the glossy iOS squircle style. No Apple Memoji, Apple logo or brand logos are used.'],
            ['How do I use the icons on my iPhone?', 'Download the PNGs, then use the Shortcuts app: create a shortcut that opens your app, tap “Add to Home Screen”, and choose the MojiPop PNG as its icon.'],
            ['How do I pay?', 'Checkout goes through SSLCommerz or aamarPay (bKash, Nagad, Bangladeshi cards and internet banking) in BDT, or Stripe for international cards in USD. After the gateway confirms your payment server-side, downloads unlock instantly with a license key.'],
            ['What video format do I get?', 'A WebM video recorded from the live canvas preview (720×720). Chrome and Edge support it best; it uploads fine to most social platforms.'],
            ['Can I use the pack commercially?', 'Creator and Studio packs include a commercial license for your own products and client work. Reselling the raw icon files themselves is not allowed.'],
          ].map(([q, a]) => (
            <details key={q} className="faq card"><summary>{q}</summary><p>{a}</p></details>
          ))}
        </div>
      </section>

      <footer className="footer">
        <div className="wrap footer-inner">
          <div>
            <p className="brand light"><span className="brand-mark" aria-hidden="true">M</span>MojiPop Studio</p>
            <p>Original iOS-style icons, characters and videos — generated in your browser.</p>
          </div>
          <nav aria-label="Footer">
            <a href="#icons">Icons</a><a href="#creator">Characters</a><a href="#video">Video</a>
            <a href="#pricing">Pricing</a><a href="#downloads">My Downloads</a>
          </nav>
        </div>
        <p className="fineprint">MojiPop Studio is an independent design tool. It is not affiliated with Apple Inc. All artwork is original.</p>
      </footer>

      {checkoutPack && (
        <CheckoutModal pack={checkoutPack} onClose={() => setCheckoutPack(null)}
          onPaid={(email) => onPaid(checkoutPack, email)} />
      )}

      <div className="toasts" aria-live="polite">
        {toasts.map((t) => <div key={t.id} className="toast">{t.msg}</div>)}
      </div>
    </main>
  );
}

function Swatches({ label, colors, value, onPick }) {
  return (
    <div className="opt-group"><span>{label}</span>
      <div className="swatches">
        {colors.map((c) => (
          <button key={c} aria-label={`${label} ${c}`}
            className={`swatch ${value === c ? 'active' : ''}`}
            style={{ background: c }} onClick={() => onPick(c)} />
        ))}
      </div>
    </div>
  );
}

function OptionRow({ label, options, value, onPick, dark, suffix = '' }) {
  return (
    <div className={`opt-group ${dark ? 'on-dark' : ''}`}><span>{label}</span>
      <div className="chips small">
        {options.map((o) => (
          <button key={o} className={`chip ${value === o ? 'active' : ''}`} onClick={() => onPick(o)}>
            {o[0].toUpperCase() + o.slice(1)}{suffix}
          </button>
        ))}
      </div>
    </div>
  );
}

const GATEWAYS = [
  { id: 'sslcommerz', name: 'SSLCommerz', note: 'bKash · Nagad · cards · banking', badge: 'BD' },
  { id: 'aamarpay', name: 'aamarPay', note: 'bKash · Nagad · cards', badge: 'BD' },
  { id: 'stripe', name: 'Stripe', note: 'International cards · USD', badge: 'USD' },
];

function CheckoutModal({ pack, onClose, onPaid }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [gateway, setGateway] = useState('sslcommerz');
  const [error, setError] = useState('');
  const [processing, setProcessing] = useState(false);
  const [showDemo, setShowDemo] = useState(false);
  // demo fallback fields
  const [card, setCard] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');

  const formatCard = (v) => v.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();
  const formatExpiry = (v) => {
    const d = v.replace(/\D/g, '').slice(0, 4);
    return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
  };

  function validateBuyer() {
    if (name.trim().length < 2) return 'Please enter your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'Please enter a valid email address.';
    if (gateway !== 'stripe' && !/^(\+?880|0)1[3-9]\d{8}$/.test(phone.replace(/[\s-]/g, ''))) {
      return 'Please enter a valid Bangladeshi mobile number (01XXXXXXXXX).';
    }
    return '';
  }

  async function submitGateway(e) {
    e.preventDefault();
    const v = validateBuyer();
    if (v) return setError(v);
    setError('');
    setProcessing(true);
    try {
      const res = await fetch('/.netlify/functions/create-payment', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ gateway, packId: pack.id, name: name.trim(), email: email.trim(), phone: phone.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.paymentUrl) { window.location.href = data.paymentUrl; return; }
      if (res.status === 404 || res.status === 501) {
        setShowDemo(true);
        setError('Payment functions are not reachable here (local preview). Demo checkout is available below.');
      } else {
        setError(data.error || 'Payment could not be started. Please try another gateway.');
      }
    } catch {
      setShowDemo(true);
      setError('Payment functions are not reachable here (local preview). Demo checkout is available below.');
    } finally { setProcessing(false); }
  }

  function submitDemo(e) {
    e.preventDefault();
    const v = validateBuyer();
    if (v) return setError(v);
    if (!luhnValid(card)) return setError('Demo card number looks invalid. Use 4242 4242 4242 4242.');
    const m = expiry.match(/^(\d{2})\/(\d{2})$/);
    if (!m || Number(m[1]) < 1 || Number(m[1]) > 12) return setError('Expiry must be MM/YY.');
    if (new Date(2000 + Number(m[2]), Number(m[1]), 0) < new Date()) return setError('Use a future expiry date.');
    if (!/^\d{3,4}$/.test(cvc)) return setError('CVC must be 3–4 digits.');
    setError('');
    setProcessing(true);
    setTimeout(() => onPaid(email.trim()), 900);
  }

  const payLabel = gateway === 'stripe' ? `Pay $${pack.usd.toFixed(2)} with Stripe` : `Pay ${bdt(pack.price)}`;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={`Checkout ${pack.name} pack`}>
      <form className="modal card" onSubmit={showDemo ? submitDemo : submitGateway}>
        <button type="button" className="modal-x" onClick={onClose} aria-label="Close checkout">✕</button>
        <h3>{pack.name} pack</h3>
        <p className="modal-price">{bdt(pack.price)} <small>one-time · ≈ ${pack.usd.toFixed(2)} · instant download</small></p>
        <label className="field"><span>Full name</span>
          <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" placeholder="Your name" /></label>
        <label className="field"><span>Email (for your license)</span>
          <input value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="you@example.com" /></label>
        <label className="field"><span>Mobile number (bKash/Nagad)</span>
          <input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel"
            autoComplete="tel" placeholder="01XXXXXXXXX" /></label>

        <div className="opt-group"><span>Pay with</span>
          <div className="gateway-grid" role="radiogroup" aria-label="Payment gateway">
            {GATEWAYS.map((g) => (
              <button type="button" key={g.id} role="radio" aria-checked={gateway === g.id}
                className={`gateway-card ${gateway === g.id ? 'active' : ''}`}
                onClick={() => setGateway(g.id)}>
                <strong>{g.name} <em>{g.badge}</em></strong>
                <small>{g.note}</small>
              </button>
            ))}
          </div>
        </div>

        {error && <p className="form-error" role="alert">{error}</p>}
        {!showDemo && (
          <>
            <button className="btn btn-primary btn-block" disabled={processing}>
              {processing ? 'Redirecting to secure payment…' : `${payLabel} & unlock downloads`}
            </button>
            <p className="hint center">You will be redirected to the gateway&apos;s secure page.
              Downloads unlock after server-side payment verification.</p>
          </>
        )}

        {showDemo && (
          <div className="demo-box">
            <p className="test-note">🧪 <strong>Demo checkout (no gateway)</strong> — no real money is charged.
              Use card <code>4242 4242 4242 4242</code>, any future expiry, any CVC.</p>
            <label className="field"><span>Card number</span>
              <input value={card} onChange={(e) => setCard(formatCard(e.target.value))}
                inputMode="numeric" placeholder="4242 4242 4242 4242" /></label>
            <div className="modal-row">
              <label className="field"><span>Expiry MM/YY</span>
                <input value={expiry} onChange={(e) => setExpiry(formatExpiry(e.target.value))}
                  inputMode="numeric" placeholder="12/28" /></label>
              <label className="field"><span>CVC</span>
                <input value={cvc} onChange={(e) => setCvc(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  inputMode="numeric" placeholder="123" /></label>
            </div>
            <button className="btn btn-dark btn-block" disabled={processing}>
              {processing ? 'Processing demo payment…' : 'Demo pay & unlock downloads'}
            </button>
          </div>
        )}
      </form>
    </div>
  );
}
