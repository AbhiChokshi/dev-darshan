// Sculpted 3D devotional clay / vinyl-figure SVG renderer (0 deps, 100% offline).
// Multi-stop radial/linear shading, metallic gold specular highlights, rim lighting,
// ambient occlusion drop shadows, glossy dual-catchlight eyes, and glowing cheek blush.

(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DeitySvgArt = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  function esc(s) {
    return String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function hexToRgb(hex) {
    const h = String(hex || '#F4C29F').replace('#', '');
    const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
    const n = parseInt(full, 16);
    if (Number.isNaN(n)) return [244, 194, 159];
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function mix(hex, targetHex, amt) {
    const a = hexToRgb(hex);
    const b = hexToRgb(targetHex);
    const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
    const r = clamp(a[0] + (b[0] - a[0]) * amt);
    const g = clamp(a[1] + (b[1] - a[1]) * amt);
    const bl = clamp(a[2] + (b[2] - a[2]) * amt);
    return `#${[r, g, bl].map((x) => x.toString(16).padStart(2, '0')).join('')}`;
  }

  function buildDefs(id, skin, robe, trim, aura, bgTop, bgBot) {
    const skinHi = mix(skin, '#FFF7ED', 0.45);
    const skinDk = mix(skin, '#3B1D16', 0.34);
    const robeHi = mix(robe, '#FFFFFF', 0.28);
    const robeDk = mix(robe, '#1F0A14', 0.42);
    const goldHi = '#FFFBEB';
    const goldMid = mix(trim, '#FACC15', 0.45);
    const goldDk = mix(trim, '#78350F', 0.55);

    return `<defs>
      <linearGradient id="bg-${id}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${mix(bgTop, '#000000', 0.22)}"/>
        <stop offset="55%" stop-color="${bgTop}"/>
        <stop offset="100%" stop-color="${bgBot}"/>
      </linearGradient>
      <radialGradient id="vign-${id}" cx="50%" cy="46%" r="68%">
        <stop offset="48%" stop-color="#000000" stop-opacity="0"/>
        <stop offset="100%" stop-color="#000000" stop-opacity="0.46"/>
      </radialGradient>
      <radialGradient id="halo-${id}" cx="50%" cy="42%" r="46%">
        <stop offset="0%" stop-color="#FFFBEB" stop-opacity="0.82"/>
        <stop offset="32%" stop-color="${aura}" stop-opacity="0.62"/>
        <stop offset="68%" stop-color="${aura}" stop-opacity="0.18"/>
        <stop offset="100%" stop-color="${aura}" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="skin-${id}" cx="36%" cy="30%" r="68%">
        <stop offset="0%" stop-color="${skinHi}"/>
        <stop offset="48%" stop-color="${skin}"/>
        <stop offset="86%" stop-color="${mix(skin, '#5C2418', 0.18)}"/>
        <stop offset="100%" stop-color="${skinDk}"/>
      </radialGradient>
      <radialGradient id="earL-${id}" cx="35%" cy="35%" r="70%">
        <stop offset="0%" stop-color="${skinHi}"/>
        <stop offset="65%" stop-color="${skin}"/>
        <stop offset="100%" stop-color="${skinDk}"/>
      </radialGradient>
      <radialGradient id="earR-${id}" cx="65%" cy="35%" r="70%">
        <stop offset="0%" stop-color="${skinHi}"/>
        <stop offset="65%" stop-color="${skin}"/>
        <stop offset="100%" stop-color="${skinDk}"/>
      </radialGradient>
      <linearGradient id="robe-${id}" x1="0.15" y1="0" x2="0.85" y2="1">
        <stop offset="0%" stop-color="${robeHi}"/>
        <stop offset="42%" stop-color="${robe}"/>
        <stop offset="100%" stop-color="${robeDk}"/>
      </linearGradient>
      <linearGradient id="gold-${id}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${goldHi}"/>
        <stop offset="28%" stop-color="${goldMid}"/>
        <stop offset="62%" stop-color="${trim}"/>
        <stop offset="100%" stop-color="${goldDk}"/>
      </linearGradient>
      <radialGradient id="iris-${id}" cx="38%" cy="32%" r="66%">
        <stop offset="0%" stop-color="#4B3B5C"/>
        <stop offset="55%" stop-color="#1A1328"/>
        <stop offset="100%" stop-color="#050308"/>
      </radialGradient>
      <radialGradient id="blush-${id}" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#FB7185" stop-opacity="0.65"/>
        <stop offset="100%" stop-color="#FB7185" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="petalFront-${id}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#FCE7F3"/>
        <stop offset="45%" stop-color="#F9A8D4"/>
        <stop offset="100%" stop-color="#BE185D"/>
      </linearGradient>
      <linearGradient id="petalBack-${id}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#F9A8D4"/>
        <stop offset="100%" stop-color="#831843"/>
      </linearGradient>
      <filter id="ao-${id}" x="-28%" y="-28%" width="156%" height="156%">
        <feDropShadow dx="0" dy="3.2" stdDeviation="3.4" flood-color="#0A0410" flood-opacity="0.48"/>
      </filter>
      <filter id="soft-${id}" x="-24%" y="-24%" width="148%" height="148%">
        <feDropShadow dx="0" dy="1.8" stdDeviation="1.8" flood-color="#0A0410" flood-opacity="0.36"/>
      </filter>
      <filter id="rim-${id}" x="-35%" y="-35%" width="170%" height="170%">
        <feGaussianBlur stdDeviation="2.6" result="b"/>
        <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
    </defs>`;
  }

  function renderTilak(type, cx, cy, id) {
    if (type === 'tripundra' || type === 'tripundra-eye') {
      return `<g filter="url(#soft-${id})">
        <g fill="none" stroke="#FFFBEB" stroke-width="1.7" stroke-linecap="round" opacity="0.95">
          <path d="M${cx - 8} ${cy - 3.2} Q${cx} ${cy - 4.8} ${cx + 8} ${cy - 3.2}"/>
          <path d="M${cx - 8.5} ${cy} Q${cx} ${cy - 1.6} ${cx + 8.5} ${cy}"/>
          <path d="M${cx - 7.5} ${cy + 3.2} Q${cx} ${cy + 1.6} ${cx + 7.5} ${cy + 3.2}"/>
        </g>
        ${type === 'tripundra-eye'
          ? `<ellipse cx="${cx}" cy="${cy}" rx="2.4" ry="4" fill="#DC2626" stroke="#FEF9C3" stroke-width="0.7"/><circle cx="${cx - 0.6}" cy="${cy - 1}" r="0.7" fill="#FFFFFF"/>`
          : `<circle cx="${cx}" cy="${cy + 0.6}" r="1.9" fill="#DC2626" stroke="#FDE68A" stroke-width="0.6"/>`}
      </g>`;
    }
    if (type === 'urdhva' || type === 'namam') {
      return `<g filter="url(#soft-${id})">
        <path d="M${cx - 4.6} ${cy - 6} V${cy + 2} Q${cx} ${cy + 5.8} ${cx + 4.6} ${cy + 2} V${cy - 6}" fill="none" stroke="${type === 'namam' ? '#FFFFFF' : '#FEF08A'}" stroke-width="2" stroke-linecap="round"/>
        <path d="M${cx} ${cy - 4.5} V${cy + 2.5}" stroke="#DC2626" stroke-width="1.7" stroke-linecap="round"/>
      </g>`;
    }
    if (type === 'crescent') {
      return `<path d="M${cx - 4.5} ${cy - 1} Q${cx} ${cy + 4.5} ${cx + 4.5} ${cy - 1} Q${cx} ${cy + 1.6} ${cx - 4.5} ${cy - 1}Z" fill="url(#gold-${id})"/>`;
    }
    if (type === 'sun') {
      return `<circle cx="${cx}" cy="${cy}" r="3.4" fill="#DC2626" stroke="url(#gold-${id})" stroke-width="1.2"/>`;
    }
    if (type === 'chandan' || type === 'vibhuti') {
      return `<g filter="url(#soft-${id})"><ellipse cx="${cx}" cy="${cy}" rx="5.2" ry="2.4" fill="#FEF3C7"/><circle cx="${cx}" cy="${cy + 2.1}" r="1.6" fill="#DC2626"/></g>`;
    }
    return `<circle cx="${cx}" cy="${cy}" r="2.9" fill="#DC2626" stroke="url(#gold-${id})" stroke-width="1"/><circle cx="${cx - 0.8}" cy="${cy - 0.9}" r="0.7" fill="#FCA5A5"/>`;
  }

  function renderCrown(style, cx, cy, id, aura) {
    if (style === 'jata') {
      return `<g filter="url(#ao-${id})">
        <ellipse cx="${cx}" cy="${cy - 4}" rx="19" ry="12" fill="#2A2034"/>
        <ellipse cx="${cx}" cy="${cy - 15}" rx="11" ry="8.5" fill="#201829"/>
        <ellipse cx="${cx - 4}" cy="${cy - 17}" rx="5" ry="3.5" fill="#473A58" opacity="0.55"/>
        <path d="M${cx - 7} ${cy - 12} Q${cx} ${cy - 16} ${cx + 7} ${cy - 12}" fill="none" stroke="url(#gold-${id})" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M${cx + 8} ${cy - 16} Q${cx + 16} ${cy - 10} ${cx + 9} ${cy - 5} Q${cx + 13} ${cy - 10} ${cx + 8} ${cy - 16}Z" fill="#FEF9C3"/>
      </g>`;
    }
    if (style === 'morpankh') {
      return `<g filter="url(#ao-${id})">
        <path d="M${cx - 19} ${cy + 3} L${cx - 14} ${cy - 12} L${cx} ${cy - 20} L${cx + 14} ${cy - 12} L${cx + 19} ${cy + 3} Z" fill="url(#gold-${id})" stroke="#78350F" stroke-width="1"/>
        <path d="M${cx - 14} ${cy - 9} Q${cx} ${cy - 16} ${cx + 14} ${cy - 9}" fill="none" stroke="#FFFBEB" stroke-width="1.1" opacity="0.7"/>
        <g transform="translate(${cx + 9} ${cy - 24}) rotate(20)">
          <line x1="0" y1="18" x2="0" y2="0" stroke="#0F766E" stroke-width="1.6"/>
          <ellipse cx="0" cy="-2" rx="5.5" ry="8" fill="#0EA5E9"/>
          <ellipse cx="0" cy="-2" rx="3.8" ry="5.5" fill="#10B981"/>
          <ellipse cx="0" cy="-1.5" rx="2.2" ry="3.2" fill="#1E3A8A"/>
          <circle cx="-0.4" cy="-2" r="1" fill="#FDE047"/>
        </g>
        <circle cx="${cx}" cy="${cy - 8}" r="3.2" fill="#DC2626" stroke="#FFFBEB" stroke-width="0.9"/>
      </g>`;
    }
    if (style === 'flame') {
      return `<g filter="url(#ao-${id})"><path d="M${cx - 17} ${cy + 3} L${cx - 11} ${cy - 12} L${cx - 4} ${cy - 6} L${cx} ${cy - 24} L${cx + 5} ${cy - 7} L${cx + 12} ${cy - 13} L${cx + 17} ${cy + 3} Z" fill="#F97316" stroke="#FEF08A" stroke-width="1.4"/></g>`;
    }
    if (style === 'leaf') {
      return `<g filter="url(#soft-${id})" fill="#22C55E" stroke="#14532D" stroke-width="1.1">
        <ellipse cx="${cx}" cy="${cy - 13}" rx="7.5" ry="13"/>
        <ellipse cx="${cx - 11}" cy="${cy - 7}" rx="6.5" ry="10.5" transform="rotate(-28 ${cx - 11} ${cy - 7})"/>
        <ellipse cx="${cx + 11}" cy="${cy - 7}" rx="6.5" ry="10.5" transform="rotate(28 ${cx + 11} ${cy - 7})"/>
      </g>`;
    }
    const peak = style === 'kirit' ? 28 : 22;
    return `<g filter="url(#ao-${id})">
      <path d="M${cx - 19} ${cy + 3} L${cx - 15} ${cy - 10} L${cx - 8} ${cy - (peak - 7)} L${cx} ${cy - peak} L${cx + 8} ${cy - (peak - 7)} L${cx + 15} ${cy - 10} L${cx + 19} ${cy + 3} Z" fill="url(#gold-${id})" stroke="#78350F" stroke-width="1.1"/>
      <path d="M${cx - 12} ${cy - 2} L${cx - 4} ${cy - (peak - 6)}" stroke="#FFFFFF" stroke-width="1.4" stroke-linecap="round" opacity="0.65"/>
      <path d="M${cx - 18} ${cy + 2} Q${cx} ${cy - 3.5} ${cx + 18} ${cy + 2}" fill="none" stroke="#FFFBEB" stroke-width="1.1" opacity="0.65"/>
      <circle cx="${cx}" cy="${cy - 10}" r="3.4" fill="#DC2626" stroke="#FFFBEB" stroke-width="0.9"/>
      <circle cx="${cx - 1}" cy="${cy - 11}" r="0.9" fill="#FCA5A5"/>
      <circle cx="${cx - 10}" cy="${cy - 3.5}" r="2" fill="${aura}" stroke="#FFFBEB" stroke-width="0.6"/>
      <circle cx="${cx + 10}" cy="${cy - 3.5}" r="2" fill="${aura}" stroke="#FFFBEB" stroke-width="0.6"/>
    </g>`;
  }

  function renderEmblem(emblem, x, y, id) {
    const g = `url(#gold-${id})`;
    switch (emblem) {
      case 'trishul':
        return `<g filter="url(#soft-${id})" transform="translate(${x} ${y})" stroke="${g}" stroke-width="2.4" fill="none" stroke-linecap="round"><line x1="0" y1="22" x2="0" y2="-16"/><path d="M-7 -12 Q-7 -2 0 -2 Q7 -2 7 -12"/><path d="M0 -16 L-2.5 -10 M0 -16 L2.5 -10"/></g>`;
      case 'flute':
        return `<g filter="url(#soft-${id})" transform="translate(${x - 74} ${y + 18}) rotate(-9)"><rect x="0" y="-2.8" width="48" height="5.6" rx="2.8" fill="#B45309" stroke="${g}" stroke-width="1"/><line x1="4" y1="-1" x2="44" y2="-1" stroke="#FEF9C3" stroke-width="0.8" opacity="0.65"/><circle cx="14" cy="0" r="1.2" fill="#451A03"/><circle cx="22" cy="0" r="1.2" fill="#451A03"/><circle cx="30" cy="0" r="1.2" fill="#451A03"/></g>`;
      case 'gada':
        return `<g filter="url(#ao-${id})" transform="translate(${x} ${y})"><line x1="0" y1="22" x2="0" y2="-6" stroke="#92400E" stroke-width="3.4" stroke-linecap="round"/><circle cx="0" cy="-9" r="9" fill="${g}" stroke="#78350F" stroke-width="1.2"/><circle cx="-3" cy="-12" r="2.2" fill="#FFFBEB" opacity="0.65"/></g>`;
      case 'veena':
        return `<g filter="url(#soft-${id})" transform="translate(${x} ${y})"><circle cx="-4" cy="9" r="8" fill="#B45309" stroke="${g}" stroke-width="1.2"/><line x1="-2" y1="4" x2="8" y2="-16" stroke="#FEF08A" stroke-width="2.6"/><circle cx="8" cy="-16" r="3.4" fill="${g}"/></g>`;
      case 'bow':
        return `<g filter="url(#soft-${id})" transform="translate(${x} ${y})" stroke="${g}" stroke-width="2.4" fill="none"><path d="M-4 -18 Q11 0 -4 18"/><line x1="-4" y1="-18" x2="-4" y2="18" stroke="#FEF9C3" stroke-width="1"/></g>`;
      case 'shankh':
        return `<g filter="url(#soft-${id})" transform="translate(${x} ${y})"><path d="M-7 4 Q-9 -10 2 -13 Q11 -10 7 4 Q2 13 -7 4Z" fill="#FFFBEB" stroke="#D97706" stroke-width="1.2"/></g>`;
      case 'wheel':
        return `<g filter="url(#soft-${id})" transform="translate(${x} ${y})" stroke="${g}" stroke-width="1.8" fill="none"><circle cx="0" cy="0" r="9.5"/><line x1="0" y1="-9.5" x2="0" y2="9.5"/><line x1="-9.5" y1="0" x2="9.5" y2="0"/><line x1="-6.5" y1="-6.5" x2="6.5" y2="6.5"/><line x1="6.5" y1="-6.5" x2="-6.5" y2="6.5"/></g>`;
      case 'gear':
        return `<g filter="url(#soft-${id})" transform="translate(${x} ${y})" fill="${g}" stroke="#78350F" stroke-width="1"><circle cx="0" cy="0" r="8"/><circle cx="0" cy="0" r="3.2" fill="#362316"/></g>`;
      case 'sun':
        return `<g filter="url(#rim-${id})" transform="translate(${x} ${y})"><circle cx="0" cy="0" r="7.5" fill="#FDE047" stroke="#EA580C" stroke-width="1.2"/></g>`;
      case 'moon':
        return `<g filter="url(#rim-${id})" transform="translate(${x} ${y})"><path d="M-2 -8 A8.5 8.5 0 1 0 6.5 6.5 A6.5 6.5 0 1 1 -2 -8Z" fill="#FEF9C3"/></g>`;
      case 'vel':
        return `<g filter="url(#soft-${id})" transform="translate(${x} ${y})"><line x1="0" y1="20" x2="0" y2="-4" stroke="${g}" stroke-width="2.2"/><path d="M0 -19 L-6.5 -4 Q0 0 6.5 -4 Z" fill="${g}"/></g>`;
      case 'modak':
        return `<g filter="url(#soft-${id})" transform="translate(${x - 98} ${y + 18})"><path d="M0 -10 Q-8 0 -7 7 Q0 10 7 7 Q8 0 0 -10Z" fill="#FEF3C7" stroke="#D97706" stroke-width="1"/><path d="M0 -10 V8" stroke="#F59E0B" stroke-width="0.9"/></g>`;
      default:
        return `<g filter="url(#soft-${id})" transform="translate(${x} ${y})"><ellipse cx="0" cy="0" rx="5.5" ry="7.5" fill="url(#petalFront-${id})"/><ellipse cx="-5.5" cy="1.5" rx="3.8" ry="6" transform="rotate(-24 -5.5 1.5)" fill="url(#petalBack-${id})"/><ellipse cx="5.5" cy="1.5" rx="3.8" ry="6" transform="rotate(24 5.5 1.5)" fill="url(#petalBack-${id})"/></g>`;
    }
  }

  // Glossy 3D eyes with separate left/right groups so winking cleanly closes the right eye (no empty white egg!).
  function renderEyes(cx, cy, wide, id) {
    const rx = wide ? 5.2 : 3.8;
    const ry = wide ? 5.8 : 3.2;
    const pr = wide ? 2.8 : 2.15;
    const lx = cx - 7.5;
    const rxx = cx + 7.5;
    return `<g class="dc-cheeks">
        <ellipse cx="${cx - 11.5}" cy="${cy + 6.2}" rx="5.2" ry="3.2" fill="url(#blush-${id})"/>
        <ellipse cx="${cx + 11.5}" cy="${cy + 6.2}" rx="5.2" ry="3.2" fill="url(#blush-${id})"/>
      </g>
      <g class="dc-eyes">
        <path d="M${lx - 4.4} ${cy - ry - 2.3} Q${lx} ${cy - ry - 4.4} ${lx + 4} ${cy - ry - 2}" fill="none" stroke="#2D1B2E" stroke-width="1.4" stroke-linecap="round"/>
        <path d="M${rxx - 4} ${cy - ry - 2} Q${rxx} ${cy - ry - 4.4} ${rxx + 4.4} ${cy - ry - 2.3}" fill="none" stroke="#2D1B2E" stroke-width="1.4" stroke-linecap="round"/>
        <g class="dc-eye-open">
          <g class="dc-eye-left">
            <ellipse cx="${lx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#FFFFFF" stroke="rgba(45,27,46,0.22)" stroke-width="0.6"/>
            <g class="dc-pupils">
              <circle cx="${lx}" cy="${cy}" r="${pr}" fill="url(#iris-${id})"/>
              <circle cx="${lx - 0.8}" cy="${cy - 1}" r="${pr * 0.42}" fill="#FFFFFF"/>
              <circle cx="${lx + 0.8}" cy="${cy + 0.9}" r="${pr * 0.2}" fill="#FFFFFF" opacity="0.8"/>
            </g>
          </g>
          <g class="dc-eye-right">
            <ellipse cx="${rxx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#FFFFFF" stroke="rgba(45,27,46,0.22)" stroke-width="0.6"/>
            <g class="dc-pupils">
              <circle cx="${rxx}" cy="${cy}" r="${pr}" fill="url(#iris-${id})"/>
              <circle cx="${rxx - 0.8}" cy="${cy - 1}" r="${pr * 0.42}" fill="#FFFFFF"/>
              <circle cx="${rxx + 0.8}" cy="${cy + 0.9}" r="${pr * 0.2}" fill="#FFFFFF" opacity="0.8"/>
            </g>
          </g>
        </g>
        <path class="dc-blink-lid" d="M${lx - 4} ${cy + 0.4} Q${lx} ${cy + 3.6} ${lx + 4} ${cy + 0.4} M${rxx - 4} ${cy + 0.4} Q${rxx} ${cy + 3.6} ${rxx + 4} ${cy + 0.4}" fill="none" stroke="#1E1B2E" stroke-width="2" stroke-linecap="round" opacity="0"/>
        <g class="dc-wink-lid" opacity="0">
          <path d="M${rxx - 4.4} ${cy + 0.8} Q${rxx} ${cy - 4.2} ${rxx + 4.4} ${cy + 0.8}" fill="none" stroke="#2D1B2E" stroke-width="2.4" stroke-linecap="round"/>
          <path d="M${rxx + 3.4} ${cy - 0.6} L${rxx + 5.6} ${cy - 1.9}" stroke="#2D1B2E" stroke-width="1.3" stroke-linecap="round"/>
        </g>
      </g>`;
  }

  function renderDeitySvg(deity) {
    const v = deity.visual || {};
    const skin = v.skin || '#F4C29F';
    const robe = v.robe || '#D94848';
    const trim = v.trim || '#F4C430';
    const aura = v.aura || '#FFD166';
    const bgTop = v.bgTop || '#3B1830';
    const bgBot = v.bgBot || '#7A2844';
    const id = esc(deity.id);
    const wide = v.kind === 'jagannath' || v.kind === 'subhadra';
    const cx = 100;
    const cy = 73;

    let bodyArt = '';
    if (v.kind === 'nature-tulsi') {
      bodyArt = `
        <g filter="url(#ao-${id})">
          <path d="M74 114 L81 148 H119 L126 114 Z" fill="url(#robe-${id})" stroke="url(#gold-${id})" stroke-width="2"/>
          <rect x="70" y="106" width="60" height="10" rx="5" fill="url(#gold-${id})" stroke="#78350F" stroke-width="1"/>
          <line x1="100" y1="108" x2="100" y2="54" stroke="#14532D" stroke-width="5" stroke-linecap="round"/>
          <g class="dc-tulsi-leaves" fill="url(#skin-${id})" stroke="#14532D" stroke-width="1">
            <ellipse cx="83" cy="86" rx="16" ry="9" transform="rotate(-24 83 86)"/>
            <ellipse cx="117" cy="86" rx="16" ry="9" transform="rotate(24 117 86)"/>
            <ellipse cx="85" cy="67" rx="13.5" ry="7.5" transform="rotate(-32 85 67)"/>
            <ellipse cx="115" cy="67" rx="13.5" ry="7.5" transform="rotate(32 115 67)"/>
            <ellipse cx="100" cy="48" rx="11" ry="16"/>
          </g>
          ${renderEyes(cx, 128, false, id)}
        </g>`;
    } else if (v.kind === 'ganesh') {
      bodyArt = `
        <g filter="url(#ao-${id})">
          <path d="M54 148 Q58 100 100 98 Q142 100 146 148 Z" fill="url(#robe-${id})" stroke="url(#gold-${id})" stroke-width="2"/>
          <path d="M68 112 Q100 128 132 112" fill="none" stroke="url(#gold-${id})" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M72 120 Q100 135 128 120" fill="none" stroke="#FEF9C3" stroke-width="1.4" stroke-dasharray="3 2.5"/>
          <circle cx="66" cy="128" r="7.5" fill="url(#skin-${id})"/>
          <circle cx="134" cy="128" r="7.5" fill="url(#skin-${id})"/>
        </g>
        <g class="dc-head-group" filter="url(#ao-${id})">
          <ellipse cx="69" cy="75" rx="17" ry="22" fill="url(#earL-${id})"/>
          <ellipse cx="69" cy="76" rx="10" ry="14" fill="${mix(skin, '#FB7185', 0.28)}" opacity="0.55"/>
          <ellipse cx="131" cy="75" rx="17" ry="22" fill="url(#earR-${id})"/>
          <ellipse cx="131" cy="76" rx="10" ry="14" fill="${mix(skin, '#FB7185', 0.28)}" opacity="0.55"/>
          <ellipse cx="${cx}" cy="${cy}" rx="23.5" ry="22.5" fill="url(#skin-${id})"/>
          ${renderCrown(v.crown, cx, cy - 17, id, aura)}
          ${renderTilak(v.tilak, cx, cy - 10, id)}
          ${renderEyes(cx, cy - 1, false, id)}
          <path d="M92.5 82 Q95.5 108 107.5 105.5 Q114 104 112.5 96.5 Q106.5 96 104.5 99.5 Q100.5 94 104 82" fill="url(#skin-${id})" stroke="${mix(skin, '#5C2418', 0.35)}" stroke-width="1.1"/>
          <path d="M96 86 Q97.5 96 101 100" fill="none" stroke="#FFFBEB" stroke-width="1.4" stroke-linecap="round" opacity="0.5"/>
          <path d="M87.5 89 L82.5 96.5" stroke="#FFFBEB" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M112 89 L116.5 96" stroke="#FFFBEB" stroke-width="2.8" stroke-linecap="round"/>
        </g>`;
    } else if (v.kind === 'jagannath' || v.kind === 'subhadra') {
      bodyArt = `
        <g filter="url(#ao-${id})">
          <path d="M56 148 Q62 104 100 100 Q138 104 144 148 Z" fill="url(#robe-${id})" stroke="url(#gold-${id})" stroke-width="2.2"/>
          <path d="M72 118 Q100 132 128 118" fill="none" stroke="url(#gold-${id})" stroke-width="3" stroke-linecap="round"/>
        </g>
        <g class="dc-head-group" filter="url(#ao-${id})">
          <ellipse cx="${cx}" cy="${cy + 2}" rx="30" ry="25.5" fill="url(#skin-${id})" stroke="url(#gold-${id})" stroke-width="1.6"/>
          ${renderCrown(v.crown, cx, cy - 18, id, aura)}
          ${renderTilak(v.tilak, cx, cy - 11, id)}
          ${renderEyes(cx, cy + 1, true, id)}
          <path class="dc-mouth" d="M84 87 Q100 98 116 87" fill="none" stroke="#EF4444" stroke-width="3.6" stroke-linecap="round"/>
        </g>`;
    } else {
      bodyArt = `
        <g filter="url(#ao-${id})">
          <path d="M52 148 Q58 100 100 96 Q142 100 148 148 Z" fill="url(#robe-${id})" stroke="url(#gold-${id})" stroke-width="2"/>
          <path d="M72 104 Q100 125 128 104" fill="none" stroke="url(#gold-${id})" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M76 110 Q100 132 124 110" fill="none" stroke="#F9A8D4" stroke-width="2" stroke-dasharray="3.2 2"/>
          <circle cx="66" cy="128" r="7" fill="url(#skin-${id})"/>
          <circle cx="134" cy="128" r="7" fill="url(#skin-${id})"/>
          <rect x="92" y="88" width="16" height="14" rx="6" fill="url(#skin-${id})"/>
        </g>
        <g class="dc-head-group" filter="url(#ao-${id})">
          ${v.kind === 'narasimha' ? `<circle cx="${cx}" cy="${cy}" r="29" fill="url(#gold-${id})"/>` : ''}
          ${v.kind === 'devi' ? `<path d="M78 66 Q73 98 80 118" stroke="#1E182B" stroke-width="7.5" fill="none" stroke-linecap="round"/><path d="M122 66 Q127 98 120 118" stroke="#1E182B" stroke-width="7.5" fill="none" stroke-linecap="round"/>` : ''}
          <ellipse cx="${cx}" cy="${cy}" rx="22.5" ry="22" fill="url(#skin-${id})"/>
          <ellipse cx="${cx - 6}" cy="${cy - 11}" rx="9" ry="5" fill="#FFFFFF" opacity="0.18"/>
          ${v.beard ? `<path d="M82 79 Q100 108 118 79 Q108 92 100 92 Q92 92 82 79Z" fill="#E2E8F0"/>` : ''}
          ${renderCrown(v.crown, cx, cy - 16, id, aura)}
          ${renderTilak(v.tilak, cx, cy - 8, id)}
          ${renderEyes(cx, cy - 1, false, id)}
          ${v.kind === 'hanuman' ? `<ellipse cx="${cx}" cy="${cy + 9.5}" rx="7.5" ry="5" fill="#FDE68A" opacity="0.58"/>` : ''}
          <path class="dc-mouth" d="M93 84 Q100 89.5 107 84" fill="none" stroke="#9F1239" stroke-width="2" stroke-linecap="round"/>
        </g>`;
    }

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 170" role="img" aria-label="${esc(deity.name)}">
      ${buildDefs(id, skin, robe, trim, aura, bgTop, bgBot)}
      <rect width="200" height="170" rx="14" fill="url(#bg-${id})"/>
      <rect width="200" height="170" rx="14" fill="url(#vign-${id})"/>
      <!-- Soft studio bokeh spheres -->
      <circle cx="30" cy="34" r="14" fill="${aura}" opacity="0.12"/>
      <circle cx="170" cy="40" r="18" fill="${aura}" opacity="0.1"/>
      <circle cx="42" cy="116" r="10" fill="#FFFFFF" opacity="0.06"/>
      <circle cx="164" cy="122" r="12" fill="${aura}" opacity="0.09"/>
      <!-- Sculpted metallic temple arch -->
      <path d="M16 170 V50 Q100 1 184 50 V170" fill="none" stroke="url(#gold-${id})" stroke-width="3" opacity="0.72"/>
      <path d="M22 170 V54 Q100 10 178 54 V170" fill="none" stroke="#FFFBEB" stroke-width="0.9" opacity="0.32"/>
      <!-- Warm studio rim-light halo -->
      <circle cx="100" cy="70" r="66" fill="url(#halo-${id})" class="dc-halo"/>
      <circle cx="100" cy="70" r="38" fill="none" stroke="${aura}" stroke-width="1.5" stroke-dasharray="4 4" opacity="0.68"/>
      ${renderEmblem(v.emblem, 155, 78, id)}
      ${bodyArt}
      <!-- Volumetric 3D Lotus Pedestal -->
      <g filter="url(#ao-${id})" transform="translate(100 144)">
        <ellipse cx="0" cy="7" rx="50" ry="9" fill="#0F0516" opacity="0.45"/>
        <ellipse cx="-29" cy="3" rx="15" ry="7" fill="url(#petalBack-${id})"/>
        <ellipse cx="29" cy="3" rx="15" ry="7" fill="url(#petalBack-${id})"/>
        <ellipse cx="-14" cy="1" rx="16" ry="8" fill="url(#petalFront-${id})"/>
        <ellipse cx="14" cy="1" rx="16" ry="8" fill="url(#petalFront-${id})"/>
        <ellipse cx="0" cy="-1" rx="17" ry="8" fill="url(#petalFront-${id})"/>
        <ellipse cx="0" cy="-3" rx="10" ry="2.2" fill="#FFFBEB" opacity="0.35"/>
      </g>
      <!-- Clearly visible in-scene Vahan companion right beside the lotus seat -->
      <g class="dc-inscene-vahan" filter="url(#soft-${id})" transform="translate(18 112) scale(0.92)">
        ${renderVahanSvg(deity.vahanKey).replace(/^<svg[^>]*>|<\/svg>$/g, '')}
      </g>
    </svg>`;
  }

  function renderVahanSvg(vahanKey) {
    const g = {
      mushak: `<defs><radialGradient id="vg" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#E2E8F0"/><stop offset="100%" stop-color="#475569"/></radialGradient></defs><ellipse cx="24" cy="28" rx="12" ry="8" fill="url(#vg)"/><circle cx="15" cy="18" r="5.5" fill="url(#vg)"/><circle cx="24" cy="18" r="4.5" fill="url(#vg)"/><path d="M35 28 Q43 22 40 32" stroke="#94A3B8" stroke-width="2" fill="none"/><circle cx="15" cy="26" r="1.5" fill="#0F172A"/>`,
      nandi: `<defs><radialGradient id="vg" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#FFFFFF"/><stop offset="100%" stop-color="#94A3B8"/></radialGradient></defs><ellipse cx="24" cy="27" rx="13" ry="8" fill="url(#vg)"/><circle cx="13" cy="21" r="6" fill="url(#vg)"/><path d="M9 16 Q6 9 12 13 M15 16 Q18 9 14 14" stroke="#E2E8F0" stroke-width="2" fill="none"/><circle cx="11" cy="21" r="1.4" fill="#0F172A"/>`,
      simha: `<defs><radialGradient id="vg" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#FDE68A"/><stop offset="100%" stop-color="#92400E"/></radialGradient></defs><circle cx="18" cy="22" r="9.5" fill="#92400E"/><circle cx="18" cy="22" r="6.5" fill="url(#vg)"/><ellipse cx="30" cy="28" rx="10" ry="6" fill="url(#vg)"/><circle cx="16" cy="21" r="1.3" fill="#0F172A"/>`,
      tiger: `<defs><radialGradient id="vg" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#FDBA74"/><stop offset="100%" stop-color="#9A3412"/></radialGradient></defs><circle cx="18" cy="22" r="8" fill="url(#vg)"/><ellipse cx="30" cy="28" rx="10" ry="6" fill="url(#vg)"/><path d="M24 23 V32 M29 22 V33 M34 23 V31" stroke="#1E1B2E" stroke-width="1.6"/>`,
      mayura: `<defs><radialGradient id="vg" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#5EEAD4"/><stop offset="100%" stop-color="#0F766E"/></radialGradient></defs><ellipse cx="29" cy="20" rx="12" ry="12" fill="url(#vg)"/><circle cx="30" cy="18" r="4" fill="#1D4ED8"/><circle cx="30" cy="18" r="1.6" fill="#FDE047"/><ellipse cx="18" cy="28" rx="6" ry="7" fill="#0284C7"/><circle cx="16" cy="20" r="4" fill="#0369A1"/>`,
      garuda: `<defs><linearGradient id="vg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FEF08A"/><stop offset="100%" stop-color="#B45309"/></linearGradient></defs><path d="M5 25 Q14 9 24 20 Q34 9 43 25 Q32 22 24 33 Q16 22 5 25Z" fill="url(#vg)" stroke="#78350F" stroke-width="1"/><circle cx="24" cy="19" r="4.8" fill="#FEF9C3"/>`,
      uluka: `<defs><radialGradient id="vg" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#FFFFFF"/><stop offset="100%" stop-color="#94A3B8"/></radialGradient></defs><ellipse cx="24" cy="24" rx="10.5" ry="12.5" fill="url(#vg)"/><circle cx="20" cy="20" r="3.4" fill="#FEF08A"/><circle cx="28" cy="20" r="3.4" fill="#FEF08A"/><circle cx="20" cy="20" r="1.3" fill="#0F172A"/><circle cx="28" cy="20" r="1.3" fill="#0F172A"/>`,
      hamsa: `<defs><radialGradient id="vg" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#FFFFFF"/><stop offset="100%" stop-color="#CBD5E1"/></radialGradient></defs><ellipse cx="26" cy="27" rx="12" ry="7.5" fill="url(#vg)"/><path d="M16 25 Q12 12 20 12" stroke="#F8FAFC" stroke-width="4.2" fill="none" stroke-linecap="round"/><path d="M20 12 L24 13" stroke="#F97316" stroke-width="2"/>`,
      sheshnag: `<path d="M14 34 Q24 24 18 16 Q24 8 30 16 Q24 24 34 34" fill="none" stroke="#93C5FD" stroke-width="3.6" stroke-linecap="round"/><circle cx="24" cy="13" r="4.4" fill="#60A5FA"/>`,
      vayu: `<path d="M8 20 Q20 14 32 20 M12 26 Q24 20 38 26 M16 32 Q26 28 34 32" stroke="#99F6E4" stroke-width="2.6" fill="none" stroke-linecap="round"/>`,
      kamadhenu: `<ellipse cx="25" cy="26" rx="12" ry="8" fill="#FFFBEB"/><circle cx="14" cy="21" r="5.5" fill="#FEF3C7"/><circle cx="12" cy="21" r="1.3" fill="#0F172A"/>`,
      makara: `<path d="M8 26 Q18 18 32 24 L40 20 L38 28 L42 32 Q26 32 8 26Z" fill="#0D9488"/>`,
      kurma: `<ellipse cx="24" cy="26" rx="13" ry="8" fill="#15803D"/><circle cx="10" cy="27" r="4" fill="#22C55E"/>`,
      chariot: `<circle cx="24" cy="24" r="11" fill="none" stroke="#FACC15" stroke-width="3"/><line x1="24" y1="13" x2="24" y2="35" stroke="#FACC15" stroke-width="1.6"/><line x1="13" y1="24" x2="35" y2="24" stroke="#FACC15" stroke-width="1.6"/>`,
      elephant: `<ellipse cx="26" cy="25" rx="12" ry="9" fill="#E2E8F0"/><circle cx="15" cy="21" r="7" fill="#F1F5F9"/><path d="M10 23 Q7 32 13 33" stroke="#E2E8F0" stroke-width="3" fill="none" stroke-linecap="round"/>`,
      crow: `<ellipse cx="25" cy="26" rx="9" ry="6" fill="#1E293B"/><circle cx="18" cy="20" r="5" fill="#0F172A"/>`,
    };
    const art = g[vahanKey] || `<ellipse cx="24" cy="27" rx="14" ry="7" fill="#F472B6"/><ellipse cx="16" cy="24" rx="7" ry="10" transform="rotate(-20 16 24)" fill="#F9A8D4"/><ellipse cx="32" cy="24" rx="7" ry="10" transform="rotate(20 32 24)" fill="#F9A8D4"/><ellipse cx="24" cy="22" rx="7" ry="10" fill="#FBCFE8"/>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">${art}</svg>`;
  }

  function renderOfferingSvg(iconKey) {
    const map = {
      modak: `<defs><radialGradient id="og" cx="38%" cy="30%" r="72%"><stop offset="0%" stop-color="#FFFBEB"/><stop offset="50%" stop-color="#FDE68A"/><stop offset="100%" stop-color="#B45309"/></radialGradient></defs><ellipse cx="24" cy="37" rx="14" ry="4" fill="#92400E" opacity="0.4"/><path d="M24 6 Q8 23 11 36 Q24 42 37 36 Q40 23 24 6Z" fill="url(#og)" stroke="#92400E" stroke-width="1.3"/><path d="M24 7 C20 18 19 28 20 38 M24 7 C28 18 29 28 28 38 M24 7 V39 M15 24 Q19 30 24 27 Q29 30 33 24" stroke="#D97706" stroke-width="1.1" fill="none" opacity="0.75"/><circle cx="24" cy="6" r="1.6" fill="#F97316"/>`,
      laddu: `<defs><radialGradient id="og" cx="35%" cy="28%" r="72%"><stop offset="0%" stop-color="#FEF08A"/><stop offset="45%" stop-color="#F97316"/><stop offset="100%" stop-color="#9A3412"/></radialGradient></defs><circle cx="24" cy="25" r="13.5" fill="url(#og)" stroke="#9A3412" stroke-width="1"/><circle cx="18" cy="19" r="2.2" fill="#FDE047"/><circle cx="25" cy="16" r="1.9" fill="#FB923C"/><circle cx="30" cy="22" r="2.1" fill="#FDE047"/><circle cx="20" cy="28" r="2" fill="#EA580C"/><circle cx="27" cy="30" r="2.2" fill="#FACC15"/><circle cx="16" cy="24" r="1.5" fill="#FFFBEB" opacity="0.7"/><circle cx="24" cy="23" r="1.6" fill="#FBBF24"/>`,
      'laddu-yellow': `<defs><radialGradient id="og" cx="35%" cy="28%" r="72%"><stop offset="0%" stop-color="#FEF9C3"/><stop offset="55%" stop-color="#FACC15"/><stop offset="100%" stop-color="#A16207"/></radialGradient></defs><circle cx="24" cy="25" r="13.5" fill="url(#og)" stroke="#A16207" stroke-width="1"/><circle cx="19" cy="20" r="2.1" fill="#FEF9C3"/><circle cx="27" cy="18" r="1.7" fill="#EAB308"/><circle cx="28" cy="28" r="1.8" fill="#FEF08A"/><circle cx="21" cy="30" r="1.5" fill="#CA8A04"/><ellipse cx="24" cy="14" rx="2.2" ry="1.1" fill="#16A34A"/>`,
      'laddu-til': `<defs><radialGradient id="og" cx="35%" cy="28%" r="72%"><stop offset="0%" stop-color="#64748B"/><stop offset="55%" stop-color="#334155"/><stop offset="100%" stop-color="#0F172A"/></radialGradient></defs><circle cx="24" cy="25" r="13.5" fill="url(#og)" stroke="#0F172A" stroke-width="1"/><circle cx="19" cy="19" r="1.4" fill="#FEF3C7"/><circle cx="27" cy="18" r="1.3" fill="#F8FAFC"/><circle cx="29" cy="26" r="1.4" fill="#FEF3C7"/><circle cx="21" cy="29" r="1.3" fill="#F8FAFC"/><circle cx="16" cy="26" r="1.2" fill="#E2E8F0"/><circle cx="25" cy="24" r="1.2" fill="#FEF3C7"/>`,
      kheer: `<defs><linearGradient id="kb" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#F59E0B"/><stop offset="100%" stop-color="#78350F"/></linearGradient></defs><path d="M9 22 H39 Q36 40 24 40 Q12 40 9 22Z" fill="url(#kb)" stroke="#78350F" stroke-width="1.2"/><ellipse cx="24" cy="22" rx="15" ry="6" fill="#FFFBEB" stroke="#FDE68A" stroke-width="1"/><path d="M18 22 Q21 20 24 22" stroke="#F97316" stroke-width="1.3" fill="none"/><circle cx="27" cy="21" r="1.6" fill="#16A34A"/><circle cx="22" cy="24" r="1.4" fill="#92400E"/><circle cx="30" cy="23" r="1.5" fill="#F59E0B"/>`,
      bowl: `<defs><linearGradient id="pb" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FBBF24"/><stop offset="100%" stop-color="#92400E"/></linearGradient></defs><path d="M9 22 H39 Q36 40 24 40 Q12 40 9 22Z" fill="url(#pb)" stroke="#78350F" stroke-width="1.2"/><ellipse cx="24" cy="22" rx="15" ry="6" fill="#FEF3C7" stroke="#F59E0B" stroke-width="1"/><path d="M17 22 Q20 19 23 22" stroke="#EA580C" stroke-width="1.2" fill="none"/><path d="M27 21 Q31 15 34 20 Q30 24 27 21Z" fill="#16A34A"/>`,
      makhan: `<path d="M10 23 H38 Q35 41 24 41 Q13 41 10 23Z" fill="#9A3412" stroke="#451A03" stroke-width="1.2"/><path d="M12 28 Q24 33 36 28" stroke="#FDE68A" stroke-width="1.5" fill="none"/><ellipse cx="24" cy="20" rx="10" ry="7.5" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1"/><circle cx="20" cy="17" r="3" fill="#FFFBEB"/><rect x="26" y="13" width="4" height="4" rx="1" transform="rotate(18 28 15)" fill="#E0F2FE" stroke="#BAE6FD" stroke-width="0.8"/>`,
      bilva: `<path d="M24 41 V24" stroke="#14532D" stroke-width="2.4" stroke-linecap="round"/><g fill="#16A34A" stroke="#14532D" stroke-width="1.2"><path d="M24 6 C17 12 17 21 24 25 C31 21 31 12 24 6Z"/><path d="M7 22 C11 16 19 18 23 25 C17 31 10 29 7 22Z"/><path d="M41 22 C37 16 29 18 25 25 C31 31 38 29 41 22Z"/></g><path d="M24 10 V23 M11 22 L21 24 M37 22 L27 24" stroke="#86EFAC" stroke-width="1" stroke-linecap="round" opacity="0.7"/>`,
      tulsi: `<path d="M24 42 V10" stroke="#14532D" stroke-width="2" stroke-linecap="round"/><g fill="#22C55E" stroke="#14532D" stroke-width="1"><path d="M24 7 C20 12 20 17 24 20 C28 17 28 12 24 7Z"/><path d="M10 20 C14 14 21 17 23 24 C17 27 12 25 10 20Z"/><path d="M38 20 C34 14 27 17 25 24 C31 27 36 25 38 20Z"/><path d="M12 31 C15 26 21 28 23 34 C18 37 13 35 12 31Z"/><path d="M36 31 C33 26 27 28 25 34 C30 37 35 35 36 31Z"/></g><circle cx="24" cy="7" r="1.5" fill="#A855F7"/>`,
      garland: `<g stroke="#14532D" stroke-width="1"><path d="M14 9 Q24 4 34 9 Q41 22 33 34 Q24 41 15 34 Q7 22 14 9Z" fill="none" stroke="#15803D" stroke-width="2.2"/><circle cx="15" cy="11" r="3.4" fill="#22C55E"/><circle cx="21" cy="7" r="3.4" fill="#F97316"/><circle cx="27" cy="7" r="3.4" fill="#FDE047"/><circle cx="33" cy="11" r="3.4" fill="#22C55E"/><circle cx="37" cy="18" r="3.6" fill="#16A34A"/><circle cx="37" cy="25" r="3.6" fill="#F97316"/><circle cx="33" cy="32" r="3.6" fill="#22C55E"/><circle cx="28" cy="37" r="3.5" fill="#FDE047"/><circle cx="20" cy="37" r="3.5" fill="#FDE047"/><circle cx="15" cy="32" r="3.6" fill="#22C55E"/><circle cx="11" cy="25" r="3.6" fill="#F97316"/><circle cx="11" cy="18" r="3.6" fill="#16A34A"/></g><circle cx="24" cy="38" r="4.2" fill="#DC2626" stroke="#FDE047" stroke-width="1"/><path d="M22 42 L20 46 M24 42 V46 M26 42 L28 46" stroke="#F59E0B" stroke-width="1.3" stroke-linecap="round"/>`,
      kumkum: `<defs><linearGradient id="kk" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FBBF24"/><stop offset="100%" stop-color="#92400E"/></linearGradient><radialGradient id="kr" cx="42%" cy="30%" r="70%"><stop offset="0%" stop-color="#FB923C"/><stop offset="50%" stop-color="#DC2626"/><stop offset="100%" stop-color="#7F1D1D"/></radialGradient></defs><path d="M10 24 H38 Q35 41 24 41 Q13 41 10 24Z" fill="url(#kk)" stroke="#78350F" stroke-width="1.2"/><path d="M11 24 Q24 8 37 24 Q24 29 11 24Z" fill="url(#kr)" stroke="#991B1B" stroke-width="0.9"/><circle cx="22" cy="17" r="1.4" fill="#FEF08A"/><circle cx="27" cy="20" r="1.1" fill="#FDBA74"/>`,
      chandan: `<defs><linearGradient id="cb" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#D97706"/><stop offset="100%" stop-color="#78350F"/></linearGradient></defs><path d="M10 25 H38 Q35 41 24 41 Q13 41 10 25Z" fill="url(#cb)" stroke="#451A03" stroke-width="1.2"/><ellipse cx="24" cy="25" rx="13.5" ry="5.5" fill="#FDE68A" stroke="#D97706" stroke-width="1"/><path d="M18 25 Q24 21 30 25" stroke="#FEF9C3" stroke-width="1.5" fill="none"/><rect x="27" y="9" width="5" height="17" rx="1.5" transform="rotate(24 29 17)" fill="#B45309" stroke="#78350F" stroke-width="1"/>`,
      chunri: `<defs><linearGradient id="ch" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#EF4444"/><stop offset="60%" stop-color="#B91C1C"/><stop offset="100%" stop-color="#7F1D1D"/></linearGradient></defs><path d="M8 14 Q24 8 40 16 L36 38 Q24 31 10 37 Z" fill="url(#ch)" stroke="#FACC15" stroke-width="2"/><path d="M12 17 Q24 12 36 19" stroke="#FDE047" stroke-width="1" stroke-dasharray="2 2" fill="none"/><circle cx="17" cy="24" r="1.8" fill="#FDE047"/><circle cx="24" cy="22" r="2" fill="#FEF08A"/><circle cx="31" cy="26" r="1.8" fill="#FDE047"/><circle cx="20" cy="31" r="1.5" fill="#FDE047"/><circle cx="29" cy="33" r="1.5" fill="#FDE047"/>`,
      batasha: `<ellipse cx="24" cy="35" rx="15" ry="5" fill="#B45309" stroke="#78350F" stroke-width="1"/><ellipse cx="19" cy="29" rx="8.5" ry="5" fill="#FFFBEB" stroke="#E2E8F0" stroke-width="1"/><ellipse cx="29" cy="28" rx="8.5" ry="5" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1"/><ellipse cx="24" cy="22" rx="8.5" ry="5" fill="#FFFBEB" stroke="#CBD5E1" stroke-width="1"/><circle cx="22" cy="21" r="2" fill="#FFFFFF"/>`,
      mishri: `<g stroke="#93C5FD" stroke-width="1"><polygon points="10,33 17,22 25,25 22,36 13,37" fill="#E0F2FE"/><polygon points="22,35 28,22 38,24 36,36" fill="#FFFFFF"/><polygon points="17,22 24,11 31,14 29,25" fill="#F0F9FF"/><line x1="24" y1="11" x2="22" y2="23" stroke="#FFFFFF" stroke-width="1.2"/></g>`,
      rice: `<defs><linearGradient id="pt" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#C2410C"/><stop offset="100%" stop-color="#7C2D12"/></linearGradient></defs><path d="M12 24 C8 34 12 42 24 42 C36 42 40 34 36 24 Z" fill="url(#pt)" stroke="#431407" stroke-width="1.2"/><ellipse cx="24" cy="23" rx="12.5" ry="5" fill="#FACC15" stroke="#B45309" stroke-width="1"/><path d="M14 22 Q24 12 34 22" fill="#FDE047"/><circle cx="20" cy="19" r="1.6" fill="#FFFBEB"/><circle cx="27" cy="18" r="1.5" fill="#92400E"/><circle cx="24" cy="21" r="1.4" fill="#EA580C"/><path d="M20 12 Q18 8 21 5 M28 11 Q26 7 29 4" stroke="#FEF9C3" stroke-width="1.4" fill="none" stroke-linecap="round" opacity="0.75"/>`,
      vel: `<defs><linearGradient id="vl" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FEF08A"/><stop offset="50%" stop-color="#F59E0B"/><stop offset="100%" stop-color="#92400E"/></linearGradient></defs><line x1="24" y1="43" x2="24" y2="24" stroke="#B45309" stroke-width="3" stroke-linecap="round"/><path d="M24 5 C15 16 14 24 24 29 C34 24 33 16 24 5Z" fill="url(#vl)" stroke="#78350F" stroke-width="1.2"/><path d="M19 19 H29 M20 22 H28" stroke="#FFFFFF" stroke-width="1.2" opacity="0.85"/><circle cx="24" cy="27" r="3.4" fill="#DC2626" stroke="#FDE047" stroke-width="0.9"/>`,
      durva: `<path d="M24 41 Q17 24 11 11 M24 41 Q22 22 22 7 M24 41 Q27 22 29 8 M24 41 Q31 24 37 13" stroke="#16A34A" stroke-width="2.8" fill="none" stroke-linecap="round"/><path d="M18 33 H30" stroke="#DC2626" stroke-width="2.4" stroke-linecap="round"/>`,
      jal: `<defs><radialGradient id="og" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#E0F2FE"/><stop offset="55%" stop-color="#38BDF8"/><stop offset="100%" stop-color="#0369A1"/></radialGradient></defs><path d="M24 7 Q36 24 36 31 A12 12 0 1 1 12 31 Q12 24 24 7Z" fill="url(#og)" stroke="#075985" stroke-width="1"/><ellipse cx="19" cy="28" rx="3" ry="5" transform="rotate(-15 19 28)" fill="#FFFFFF" opacity="0.55"/>`,
      diya: `<path d="M9 30 Q24 43 39 30 Z" fill="#B45309" stroke="#78350F" stroke-width="1"/><ellipse cx="24" cy="30" rx="15" ry="4.5" fill="#F59E0B"/><path d="M24 7 Q32 20 24 29 Q16 20 24 7Z" fill="#F97316"/><path d="M24 12 Q28 20 24 27 Q20 20 24 12Z" fill="#FEF08A"/>`,
      lotus: `<g stroke="#BE185D" stroke-width="0.9"><ellipse cx="12" cy="30" rx="6" ry="11" transform="rotate(-40 12 30)" fill="#EC4899"/><ellipse cx="36" cy="30" rx="6" ry="11" transform="rotate(40 36 30)" fill="#EC4899"/><ellipse cx="17" cy="26" rx="6" ry="12" transform="rotate(-18 17 26)" fill="#F472B6"/><ellipse cx="31" cy="26" rx="6" ry="12" transform="rotate(18 31 26)" fill="#F472B6"/><ellipse cx="24" cy="22" rx="7" ry="13" fill="#FCE7F3"/></g><circle cx="24" cy="28" r="3.8" fill="#FACC15"/>`,
      'lotus-white': `<g stroke="#94A3B8" stroke-width="0.9"><ellipse cx="12" cy="30" rx="6" ry="11" transform="rotate(-40 12 30)" fill="#E2E8F0"/><ellipse cx="36" cy="30" rx="6" ry="11" transform="rotate(40 36 30)" fill="#E2E8F0"/><ellipse cx="17" cy="26" rx="6" ry="12" transform="rotate(-18 17 26)" fill="#F1F5F9"/><ellipse cx="31" cy="26" rx="6" ry="12" transform="rotate(18 31 26)" fill="#F1F5F9"/><ellipse cx="24" cy="22" rx="7" ry="13" fill="#FFFFFF"/></g><circle cx="24" cy="28" r="3.8" fill="#FACC15"/>`,
      hibiscus: `<g fill="#DC2626" stroke="#7F1D1D" stroke-width="0.9"><circle cx="24" cy="14" r="8"/><circle cx="34" cy="22" r="8"/><circle cx="30" cy="34" r="8"/><circle cx="18" cy="34" r="8"/><circle cx="14" cy="22" r="8"/></g><circle cx="24" cy="24" r="4.5" fill="#991B1B"/><path d="M24 24 Q28 16 32 10" stroke="#FDE047" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="32" cy="10" r="2.2" fill="#FEF08A"/>`,
      rose: `<path d="M12 36 Q8 28 16 28 M36 36 Q40 28 32 28" stroke="#16A34A" stroke-width="4" stroke-linecap="round"/><circle cx="24" cy="22" r="12" fill="#BE123C"/><circle cx="24" cy="21" r="9" fill="#E11D48"/><path d="M18 20 Q24 12 30 20 Q24 28 18 22 Q22 18 26 21" fill="none" stroke="#FDA4AF" stroke-width="1.8" stroke-linecap="round"/>`,
      marigold: `<g fill="#F97316" stroke="#C2410C" stroke-width="0.8"><circle cx="24" cy="13" r="6"/><circle cx="33" cy="17" r="6"/><circle cx="35" cy="27" r="6"/><circle cx="28" cy="35" r="6"/><circle cx="19" cy="35" r="6"/><circle cx="13" cy="27" r="6"/><circle cx="15" cy="17" r="6"/></g><circle cx="24" cy="24" r="9" fill="#F59E0B"/><circle cx="24" cy="24" r="4.5" fill="#FDE047"/>`,
      'flower-white': `<g fill="#F8FAFC" stroke="#94A3B8" stroke-width="1"><circle cx="24" cy="14" r="7"/><circle cx="33" cy="21" r="7"/><circle cx="30" cy="32" r="7"/><circle cx="18" cy="32" r="7"/><circle cx="15" cy="21" r="7"/></g><circle cx="24" cy="24" r="4.5" fill="#FACC15"/><path d="M24 34 V42" stroke="#16A34A" stroke-width="2.5" stroke-linecap="round"/>`,
      morpankh: `<line x1="24" y1="44" x2="24" y2="10" stroke="#0F766E" stroke-width="2.2"/><ellipse cx="24" cy="19" rx="11" ry="14" fill="#06B6D4" opacity="0.85"/><ellipse cx="24" cy="19" rx="8" ry="10.5" fill="#10B981"/><ellipse cx="24" cy="20" rx="5" ry="6.5" fill="#F59E0B"/><circle cx="24" cy="21" r="3.2" fill="#1E3A8A"/>`,
      barfi: `<polygon points="24,10 40,24 24,38 8,24" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.3"/><polygon points="24,13 36,24 24,35 12,24" fill="#F1F5F9" opacity="0.6"/><path d="M18 19 L28 29" stroke="#E2E8F0" stroke-width="2"/><circle cx="24" cy="23" r="1.8" fill="#16A34A"/><circle cx="26" cy="25" r="1.1" fill="#F59E0B"/>`,
      peda: `<ellipse cx="24" cy="26" rx="14" ry="9.5" fill="#FDE68A" stroke="#B45309" stroke-width="1.2"/><ellipse cx="24" cy="24" rx="10" ry="6" fill="#FEF3C7"/><circle cx="24" cy="24" r="2.8" fill="#92400E"/><circle cx="22" cy="22" r="1" fill="#F59E0B"/>`,
      halwa: `<path d="M9 24 H39 Q36 40 24 40 Q12 40 9 24Z" fill="#B45309" stroke="#78350F" stroke-width="1.2"/><path d="M11 24 Q24 10 37 24 Z" fill="#F97316"/><path d="M14 23 Q24 14 34 23" fill="#F59E0B"/><ellipse cx="21" cy="19" rx="2" ry="1" fill="#FEF3C7"/><ellipse cx="27" cy="21" rx="2" ry="1" fill="#FEF3C7"/>`,
      gud: `<rect x="12" y="14" width="24" height="22" rx="6" fill="#92400E" stroke="#451A03" stroke-width="1.2"/><rect x="15" y="17" width="9" height="7" rx="2" fill="#B45309"/><circle cx="28" cy="27" r="2" fill="#D97706"/>`,
      honey: `<path d="M15 13 H33 L36 35 Q24 42 12 35 Z" fill="#F59E0B" stroke="#92400E" stroke-width="1.2"/><rect x="16" y="9" width="16" height="5" rx="2" fill="#92400E"/><ellipse cx="19" cy="26" rx="2.5" ry="6" fill="#FEF08A" opacity="0.55"/>`,
      cup: `<path d="M14 14 H34 L31 38 H17 Z" fill="#E2E8F0" stroke="#64748B" stroke-width="1.2"/><ellipse cx="24" cy="14" rx="10" ry="3.2" fill="#FEF3C7" stroke="#94A3B8" stroke-width="1"/>`,
      fruit: `<circle cx="24" cy="27" r="12" fill="#FACC15" stroke="#B45309" stroke-width="1.1"/><ellipse cx="19" cy="23" rx="3" ry="5" transform="rotate(-20 19 23)" fill="#FEF08A" opacity="0.7"/><path d="M24 15 Q26 8 32 10" stroke="#16A34A" stroke-width="2.5" fill="none" stroke-linecap="round"/><ellipse cx="29" cy="13" rx="4" ry="2.2" transform="rotate(-25 29 13)" fill="#22C55E"/>`,
      bell: `<path d="M15 32 Q15 14 24 11 Q33 14 33 32 Z" fill="#FACC15" stroke="#92400E" stroke-width="1.2"/><rect x="12" y="31" width="24" height="3.5" rx="1.5" fill="#D97706"/><circle cx="24" cy="37" r="3.4" fill="#92400E"/>`,
    };
    const body = map[iconKey] || `<circle cx="24" cy="25" r="11" fill="#FDE68A" stroke="#B45309" stroke-width="1.4"/>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">${body}</svg>`;
  }

  // Delicate sacred marigold + mango-leaf toran framing ONLY outer edges (never covers deity face!).
  function renderDefaultToranSvg() {
    const mango = (x, y) => `<path d="M${x} ${y} Q${x - 4} ${y + 9} ${x} ${y + 15} Q${x + 4} ${y + 9} ${x} ${y}Z" fill="#15803D" stroke="#052E16" stroke-width="0.6"/>`;
    const mar = (x, y, r = 3.6, c = '#F97316') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="#9A3412" stroke-width="0.5"/><circle cx="${x}" cy="${y}" r="${r * 0.45}" fill="#FDE047"/>`;
    const bell = (x, y) => `<path d="M${x - 3} ${y + 6} Q${x - 3} ${y} ${x} ${y} Q${x + 3} ${y} ${x + 3} ${y + 6}Z" fill="#FACC15" stroke="#78350F" stroke-width="0.5"/><circle cx="${x}" cy="${y + 7}" r="1.2" fill="#B45309"/>`;
    const strand = (x) => `
      <line x1="${x}" y1="4" x2="${x}" y2="76" stroke="#15803D" stroke-width="0.9"/>
      ${mar(x, 12, 3.2, '#F97316')}${mar(x, 22, 2.9, '#FEF08A')}${mar(x, 32, 3.2, '#F59E0B')}
      ${mar(x, 42, 2.9, '#FFFFFF')}${mar(x, 52, 3.2, '#F97316')}${mar(x, 62, 2.9, '#FDE047')}
      ${bell(x, 70)}`;
    const topLeaves = [24, 48, 72, 96, 120, 144, 168, 192, 216].map((x) => mango(x, 2)).join('');
    const topMar = [12, 36, 60, 84, 108, 132, 156, 180, 204, 228].map((x, i) => mar(x, 4.5 + (i % 2) * 1.4, 3.4, i % 2 === 0 ? '#F97316' : '#FACC15')).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 180" preserveAspectRatio="none">
      <path d="M0 3 Q24 9 48 3 Q72 9 96 3 Q120 9 144 3 Q168 9 192 3 Q216 9 240 3" fill="none" stroke="#166534" stroke-width="1.4"/>
      ${topLeaves}${topMar}${strand(6)}${strand(234)}
    </svg>`;
  }

  function renderFestivalOverlaySvg(festId) {
    const toran = (c1, c2) => `
      <path d="M0 4 Q20 18 40 4 Q60 18 80 4 Q100 18 120 4 Q140 18 160 4 Q180 18 200 4 Q220 18 240 4" fill="none" stroke="${c1}" stroke-width="4" stroke-dasharray="5 3"/>
      <circle cx="20" cy="11" r="4" fill="${c2}"/><circle cx="60" cy="11" r="4" fill="${c2}"/><circle cx="100" cy="11" r="4" fill="${c2}"/><circle cx="140" cy="11" r="4" fill="${c2}"/><circle cx="180" cy="11" r="4" fill="${c2}"/><circle cx="220" cy="11" r="4" fill="${c2}"/>`;
    const map = {
      'makar-sankranti': `<polygon points="18,14 28,24 18,34 8,24" fill="#F97316"/><polygon points="222,18 232,28 222,38 212,28" fill="#38BDF8"/>${toran('#0EA5E9', '#FACC15')}`,
      'vasant-panchami': `${toran('#EAB308', '#FEF08A')}`,
      mahashivratri: `${toran('#60A5FA', '#E2E8F0')}<path d="M18 22 A8 8 0 1 0 28 30 A6 6 0 1 1 18 22Z" fill="#FEF9C3"/>`,
      holi: `<circle cx="16" cy="22" r="10" fill="#F472B6" opacity="0.65"/><circle cx="224" cy="22" r="10" fill="#2DD4BF" opacity="0.65"/><circle cx="16" cy="160" r="10" fill="#FACC15" opacity="0.6"/><circle cx="224" cy="160" r="10" fill="#FB923C" opacity="0.6"/>`,
      'ram-navami': `${toran('#16A34A', '#F97316')}`,
      'hanuman-jayanti': `${toran('#EA580C', '#FDE047')}`,
      'rath-yatra': `<rect x="0" y="0" width="240" height="8" fill="#DC2626"/><rect x="0" y="8" width="240" height="5" fill="#FACC15"/><rect x="0" y="13" width="240" height="4" fill="#16A34A"/>`,
      janmashtami: `${toran('#0EA5E9', '#FDE047')}<circle cx="120" cy="16" r="7" fill="#B45309"/>`,
      'ganesh-chaturthi': `${toran('#F59E0B', '#22C55E')}<path d="M22 16 L18 28 H26 Z M218 16 L214 28 H222 Z" fill="#FACC15"/>`,
      'vishwakarma-puja': `${toran('#F59E0B', '#FACC15')}<circle cx="18" cy="26" r="6" fill="none" stroke="#FACC15" stroke-width="2" stroke-dasharray="3 2"/><circle cx="222" cy="26" r="6" fill="none" stroke="#FACC15" stroke-width="2" stroke-dasharray="3 2"/>`,
      'sharad-navratri': `${toran('#E11D48', '#FACC15')}<circle cx="18" cy="162" r="6" fill="#C2410C"/><circle cx="222" cy="162" r="6" fill="#C2410C"/>`,
      dussehra: `${toran('#15803D', '#F59E0B')}`,
      dhanteras: `${toran('#F59E0B', '#16A34A')}<ellipse cx="120" cy="172" rx="34" ry="6" fill="#FACC15" opacity="0.5"/>`,
      diwali: `${toran('#F59E0B', '#16A34A')}<ellipse cx="30" cy="172" rx="7" ry="3" fill="#C2410C"/><ellipse cx="120" cy="172" rx="9" ry="3" fill="#C2410C"/><ellipse cx="210" cy="172" rx="7" ry="3" fill="#C2410C"/><path d="M30 162 Q33 168 30 171 Q27 168 30 162Z M120 160 Q124 167 120 171 Q116 167 120 160Z M210 162 Q213 168 210 171 Q207 168 210 162Z" fill="#FDE047"/>`,
      'dev-deepawali': `<ellipse cx="48" cy="168" rx="7" ry="3" fill="#F59E0B"/><ellipse cx="120" cy="168" rx="8" ry="3" fill="#F59E0B"/><ellipse cx="192" cy="168" rx="7" ry="3" fill="#F59E0B"/><path d="M48 158 Q51 164 48 167 Q45 164 48 158Z M120 156 Q124 163 120 167 Q116 163 120 156Z M192 158 Q195 164 192 167 Q189 164 192 158Z" fill="#FEF08A"/>`,
    };
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 180" preserveAspectRatio="none">${map[festId] || ''}</svg>`;
  }

  return { renderDeitySvg, renderVahanSvg, renderOfferingSvg, renderDefaultToranSvg, renderFestivalOverlaySvg };
});
