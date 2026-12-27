// Warm, dignified storybook-style SVG generator (works offline in Node AND inside the Webview).
// Attached to window.DeitySvgArt in the browser and exported via module.exports in Node.

(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DeitySvgArt = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  function esc(s) {
    return String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function renderTilak(type, cx, cy, trim) {
    if (type === 'tripundra' || type === 'tripundra-eye') {
      return `<g fill="none" stroke="#F8FAFC" stroke-width="1.6" stroke-linecap="round">
        <path d="M${cx - 8} ${cy - 3} Q${cx} ${cy - 4.5} ${cx + 8} ${cy - 3}"/>
        <path d="M${cx - 8.5} ${cy} Q${cx} ${cy - 1.5} ${cx + 8.5} ${cy}"/>
        <path d="M${cx - 7.5} ${cy + 3} Q${cx} ${cy + 1.5} ${cx + 7.5} ${cy + 3}"/>
      </g>${type === 'tripundra-eye' ? `<ellipse cx="${cx}" cy="${cy}" rx="2.3" ry="3.8" fill="#DC2626" stroke="#F8FAFC" stroke-width="0.6"/>` : `<circle cx="${cx}" cy="${cy + 0.5}" r="1.6" fill="#DC2626"/>`}`;
    }
    if (type === 'urdhva' || type === 'namam') {
      return `<path d="M${cx - 4.5} ${cy - 6} V${cy + 2} Q${cx} ${cy + 5.5} ${cx + 4.5} ${cy + 2} V${cy - 6}" fill="none" stroke="${type === 'namam' ? '#F8FAFC' : '#FEF08A'}" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M${cx} ${cy - 4.5} V${cy + 2.5}" stroke="#DC2626" stroke-width="1.6" stroke-linecap="round"/>`;
    }
    if (type === 'crescent') {
      return `<path d="M${cx - 4} ${cy - 1} Q${cx} ${cy + 4} ${cx + 4} ${cy - 1} Q${cx} ${cy + 1.5} ${cx - 4} ${cy - 1}Z" fill="#FEF08A"/>`;
    }
    if (type === 'sun') {
      return `<circle cx="${cx}" cy="${cy}" r="3.2" fill="#DC2626" stroke="${trim}" stroke-width="1"/>`;
    }
    if (type === 'chandan' || type === 'vibhuti') {
      return `<ellipse cx="${cx}" cy="${cy}" rx="5" ry="2.2" fill="#FEF3C7"/><circle cx="${cx}" cy="${cy + 2}" r="1.5" fill="#DC2626"/>`;
    }
    return `<circle cx="${cx}" cy="${cy}" r="2.6" fill="#DC2626" stroke="${trim}" stroke-width="0.8"/>`;
  }

  function renderCrown(style, cx, cy, trim, aura) {
    if (style === 'jata') {
      return `<g>
        <ellipse cx="${cx}" cy="${cy - 4}" rx="18" ry="12" fill="#272030"/>
        <ellipse cx="${cx}" cy="${cy - 14}" rx="10" ry="8" fill="#272030"/>
        <path d="M${cx - 6} ${cy - 12} Q${cx} ${cy - 15} ${cx + 6} ${cy - 12}" fill="none" stroke="${trim}" stroke-width="1.4"/>
        <path d="M${cx + 8} ${cy - 15} Q${cx + 15} ${cy - 10} ${cx + 9} ${cy - 6} Q${cx + 12} ${cy - 10} ${cx + 8} ${cy - 15}Z" fill="#FEF9C3"/>
      </g>`;
    }
    if (style === 'morpankh') {
      return `<g>
        <path d="M${cx - 17} ${cy + 2} L${cx - 13} ${cy - 12} L${cx} ${cy - 18} L${cx + 13} ${cy - 12} L${cx + 17} ${cy + 2} Z" fill="${trim}" stroke="#B45309" stroke-width="1.1"/>
        <path d="M${cx - 17} ${cy + 2} Q${cx} ${cy - 4} ${cx + 17} ${cy + 2}" fill="none" stroke="#B45309" stroke-width="1.3"/>
        <g transform="translate(${cx + 7} ${cy - 22}) rotate(22)">
          <line x1="0" y1="16" x2="0" y2="0" stroke="#0F766E" stroke-width="1.4"/>
          <ellipse cx="0" cy="-2" rx="5" ry="7.5" fill="#0EA5E9"/>
          <ellipse cx="0" cy="-2" rx="3.4" ry="5" fill="#10B981"/>
          <ellipse cx="0" cy="-1.5" rx="2" ry="3" fill="#1E3A8A"/>
          <circle cx="0" cy="-1.5" r="0.9" fill="#FDE047"/>
        </g>
      </g>`;
    }
    if (style === 'flame') {
      return `<path d="M${cx - 16} ${cy + 2} L${cx - 11} ${cy - 12} L${cx - 4} ${cy - 6} L${cx} ${cy - 22} L${cx + 5} ${cy - 7} L${cx + 11} ${cy - 13} L${cx + 16} ${cy + 2} Z" fill="#F97316" stroke="#FEF08A" stroke-width="1.2"/>`;
    }
    if (style === 'kirit') {
      return `<g>
        <path d="M${cx - 18} ${cy + 3} L${cx - 15} ${cy - 10} L${cx - 8} ${cy - 20} L${cx} ${cy - 27} L${cx + 8} ${cy - 20} L${cx + 15} ${cy - 10} L${cx + 18} ${cy + 3} Z" fill="${trim}" stroke="#92400E" stroke-width="1.1"/>
        <circle cx="${cx}" cy="${cy - 11}" r="3.2" fill="#DC2626" stroke="#FFF8DC" stroke-width="0.8"/>
        <circle cx="${cx - 9}" cy="${cy - 4}" r="2" fill="${aura}"/>
        <circle cx="${cx + 9}" cy="${cy - 4}" r="2" fill="${aura}"/>
      </g>`;
    }
    if (style === 'leaf') {
      return `<g fill="#22C55E" stroke="#14532D" stroke-width="1">
        <ellipse cx="${cx}" cy="${cy - 12}" rx="7" ry="12"/>
        <ellipse cx="${cx - 10}" cy="${cy - 7}" rx="6" ry="10" transform="rotate(-28 ${cx - 10} ${cy - 7})"/>
        <ellipse cx="${cx + 10}" cy="${cy - 7}" rx="6" ry="10" transform="rotate(28 ${cx + 10} ${cy - 7})"/>
      </g>`;
    }
    return `<g>
      <path d="M${cx - 18} ${cy + 3} L${cx - 14} ${cy - 11} L${cx - 6} ${cy - 7} L${cx} ${cy - 21} L${cx + 6} ${cy - 7} L${cx + 14} ${cy - 11} L${cx + 18} ${cy + 3} Z" fill="${trim}" stroke="#92400E" stroke-width="1.1"/>
      <circle cx="${cx}" cy="${cy - 8}" r="2.8" fill="#DC2626" stroke="#FEF9C3" stroke-width="0.8"/>
      <circle cx="${cx - 9}" cy="${cy - 2}" r="1.8" fill="#0EA5E9"/>
      <circle cx="${cx + 9}" cy="${cy - 2}" r="1.8" fill="#0EA5E9"/>
    </g>`;
  }

  function renderEmblem(emblem, x, y, trim) {
    switch (emblem) {
      case 'trishul':
        return `<g transform="translate(${x} ${y})" stroke="${trim}" stroke-width="2" fill="none" stroke-linecap="round">
          <line x1="0" y1="22" x2="0" y2="-16"/><path d="M-7 -12 Q-7 -2 0 -2 Q7 -2 7 -12"/><path d="M0 -16 L-2 -11 M0 -16 L2 -11"/>
        </g>`;
      case 'flute':
        return `<g transform="translate(${x - 28} ${y + 18}) rotate(-10)">
          <rect x="0" y="-2.5" width="44" height="5" rx="2.5" fill="#B45309" stroke="${trim}" stroke-width="0.9"/>
          <circle cx="12" cy="0" r="1.1" fill="#FEF08A"/><circle cx="19" cy="0" r="1.1" fill="#FEF08A"/><circle cx="26" cy="0" r="1.1" fill="#FEF08A"/>
        </g>`;
      case 'gada':
        return `<g transform="translate(${x} ${y})"><line x1="0" y1="20" x2="0" y2="-6" stroke="#B45309" stroke-width="3"/><circle cx="0" cy="-9" r="8" fill="${trim}" stroke="#92400E" stroke-width="1.2"/></g>`;
      case 'veena':
        return `<g transform="translate(${x} ${y})"><circle cx="-4" cy="8" r="7" fill="#B45309" stroke="${trim}" stroke-width="1.1"/><line x1="-2" y1="3" x2="8" y2="-16" stroke="#FEF08A" stroke-width="2.4"/><circle cx="8" cy="-16" r="3" fill="${trim}"/></g>`;
      case 'bow':
        return `<g transform="translate(${x} ${y})" stroke="${trim}" stroke-width="2.2" fill="none"><path d="M-4 -18 Q10 0 -4 18"/><line x1="-4" y1="-18" x2="-4" y2="18" stroke="#FEF9C3" stroke-width="1"/></g>`;
      case 'shankh':
        return `<g transform="translate(${x} ${y})"><path d="M-6 4 Q-8 -10 2 -12 Q10 -10 6 4 Q2 12 -6 4Z" fill="#FEF9C3" stroke="#D97706" stroke-width="1.1"/></g>`;
      case 'wheel':
        return `<g transform="translate(${x} ${y})" stroke="${trim}" stroke-width="1.5" fill="none"><circle cx="0" cy="0" r="9"/><line x1="0" y1="-9" x2="0" y2="9"/><line x1="-9" y1="0" x2="9" y2="0"/><line x1="-6" y1="-6" x2="6" y2="6"/><line x1="6" y1="-6" x2="-6" y2="6"/></g>`;
      case 'gear':
        return `<g transform="translate(${x} ${y})" fill="${trim}" stroke="#92400E" stroke-width="1"><circle cx="0" cy="0" r="7"/><circle cx="0" cy="0" r="3" fill="#362316"/></g>`;
      case 'sun':
        return `<g transform="translate(${x} ${y})"><circle cx="0" cy="0" r="7" fill="#FDE047" stroke="#EA580C" stroke-width="1.2"/></g>`;
      case 'moon':
        return `<g transform="translate(${x} ${y})"><path d="M-2 -8 A8 8 0 1 0 6 6 A6 6 0 1 1 -2 -8Z" fill="#FEF9C3"/></g>`;
      case 'vel':
        return `<g transform="translate(${x} ${y})"><line x1="0" y1="18" x2="0" y2="-4" stroke="${trim}" stroke-width="2"/><path d="M0 -18 L-6 -4 Q0 0 6 -4 Z" fill="${trim}"/></g>`;
      default:
        return `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="0" rx="5" ry="7" fill="#F472B6" stroke="${trim}" stroke-width="0.9"/><ellipse cx="-5" cy="1" rx="3.5" ry="5.5" transform="rotate(-24 -5 1)" fill="#F9A8D4"/><ellipse cx="5" cy="1" rx="3.5" ry="5.5" transform="rotate(24 5 1)" fill="#F9A8D4"/></g>`;
    }
  }

  function renderEyes(cx, cy, wide) {
    const rx = wide ? 4.8 : 3.2;
    const ry = wide ? 5.2 : 2.5;
    const pupil = wide ? 2.4 : 1.7;
    return `<g class="dc-eyes">
      <ellipse cx="${cx - 7.5}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#FFFFFF"/>
      <ellipse cx="${cx + 7.5}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#FFFFFF"/>
      <g class="dc-pupils">
        <circle cx="${cx - 7.5}" cy="${cy}" r="${pupil}" fill="#1E1B2E"/>
        <circle cx="${cx + 7.5}" cy="${cy}" r="${pupil}" fill="#1E1B2E"/>
        <circle cx="${cx - 8.4}" cy="${cy - 0.8}" r="0.8" fill="#FFFFFF"/>
        <circle cx="${cx + 6.6}" cy="${cy - 0.8}" r="0.8" fill="#FFFFFF"/>
      </g>
      <path class="dc-wink-lid" d="M${cx + 4} ${cy} Q${cx + 7.5} ${cy - 3.5} ${cx + 11} ${cy}" fill="none" stroke="#1E1B2E" stroke-width="2" stroke-linecap="round" opacity="0"/>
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
    const cy = 74;

    let bodyArt = '';
    if (v.kind === 'nature-tulsi') {
      bodyArt = `
        <path d="M78 118 L84 148 H116 L122 118 Z" fill="#C2410C" stroke="${trim}" stroke-width="2"/>
        <rect x="74" y="112" width="52" height="8" rx="3" fill="#EA580C" stroke="${trim}" stroke-width="1.5"/>
        <line x1="100" y1="112" x2="100" y2="62" stroke="#15803D" stroke-width="4"/>
        <g class="dc-tulsi-leaves" fill="#22C55E" stroke="#14532D" stroke-width="1.2">
          <ellipse cx="86" cy="90" rx="14" ry="8" transform="rotate(-24 86 90)"/>
          <ellipse cx="114" cy="90" rx="14" ry="8" transform="rotate(24 114 90)"/>
          <ellipse cx="88" cy="72" rx="12" ry="7" transform="rotate(-32 88 72)"/>
          <ellipse cx="112" cy="72" rx="12" ry="7" transform="rotate(32 112 72)"/>
          <ellipse cx="100" cy="56" rx="10" ry="14"/>
        </g>
        <g class="dc-eyes">
          <circle cx="94" cy="128" r="2.2" fill="#FFF8DC"/><circle cx="106" cy="128" r="2.2" fill="#FFF8DC"/>
          <path class="dc-wink-lid" d="M103 128 Q106 125 109 128" stroke="#1E1B2E" stroke-width="1.6" fill="none" opacity="0"/>
        </g>`;
    } else if (v.kind === 'ganesh') {
      bodyArt = `
        <path d="M58 148 Q64 106 100 104 Q136 106 142 148 Z" fill="${robe}" stroke="${trim}" stroke-width="1.8"/>
        <path d="M72 118 Q100 132 128 118" fill="none" stroke="${trim}" stroke-width="2.4"/>
        <ellipse cx="72" cy="76" rx="15" ry="20" fill="${skin}" stroke="#B45309" stroke-width="1"/>
        <ellipse cx="128" cy="76" rx="15" ry="20" fill="${skin}" stroke="#B45309" stroke-width="1"/>
        <circle cx="${cx}" cy="${cy}" r="22" fill="${skin}" stroke="#B45309" stroke-width="1"/>
        ${renderCrown(v.crown, cx, cy - 17, trim, aura)}
        ${renderTilak(v.tilak, cx, cy - 9, trim)}
        ${renderEyes(cx, cy - 1, false)}
        <path d="M93 84 Q96 106 106 104 Q112 103 111 96 Q106 96 104 99 Q100 94 103 84" fill="${skin}" stroke="#B45309" stroke-width="1.1"/>
        <path d="M88 89 L84 95" stroke="#FFFBEB" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M111 89 L115 95" stroke="#FFFBEB" stroke-width="2.4" stroke-linecap="round"/>`;
    } else if (v.kind === 'jagannath' || v.kind === 'subhadra') {
      bodyArt = `
        <path d="M60 148 Q66 108 100 104 Q134 108 140 148 Z" fill="${robe}" stroke="${trim}" stroke-width="2"/>
        <ellipse cx="${cx}" cy="${cy + 2}" rx="28" ry="24" fill="${skin}" stroke="${trim}" stroke-width="1.6"/>
        ${renderCrown(v.crown, cx, cy - 18, trim, aura)}
        ${renderTilak(v.tilak, cx, cy - 11, trim)}
        ${renderEyes(cx, cy + 1, true)}
        <path class="dc-mouth" d="M84 86 Q100 97 116 86" fill="none" stroke="#EF4444" stroke-width="3.2" stroke-linecap="round"/>`;
    } else {
      bodyArt = `
        <path d="M56 148 Q62 102 100 99 Q138 102 144 148 Z" fill="${robe}" stroke="${trim}" stroke-width="1.8"/>
        <path d="M74 104 Q100 124 126 104" fill="none" stroke="${trim}" stroke-width="2.5"/>
        <path d="M78 108 Q100 130 122 108" fill="none" stroke="#F9A8D4" stroke-width="1.8" stroke-dasharray="3 2"/>
        <rect x="93" y="90" width="14" height="12" rx="4" fill="${skin}"/>
        ${v.kind === 'narasimha' ? `<circle cx="${cx}" cy="${cy}" r="27" fill="#D97706" opacity="0.9"/>` : ''}
        <circle cx="${cx}" cy="${cy}" r="21" fill="${skin}" stroke="rgba(0,0,0,0.16)" stroke-width="1"/>
        ${v.kind === 'devi' ? `<path d="M79 68 Q75 96 81 114" stroke="#1E1B2E" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M121 68 Q125 96 119 114" stroke="#1E1B2E" stroke-width="6" fill="none" stroke-linecap="round"/>` : ''}
        ${v.beard ? `<path d="M84 80 Q100 105 116 80 Q108 92 100 92 Q92 92 84 80Z" fill="#E2E8F0"/>` : ''}
        ${renderCrown(v.crown, cx, cy - 16, trim, aura)}
        ${renderTilak(v.tilak, cx, cy - 8, trim)}
        ${renderEyes(cx, cy - 1, false)}
        ${v.kind === 'hanuman' ? `<ellipse cx="${cx}" cy="${cy + 9}" rx="7" ry="4.5" fill="#FDE68A" opacity="0.55"/>` : ''}
        <path class="dc-mouth" d="M93 83 Q100 88 107 83" fill="none" stroke="#991B1B" stroke-width="1.8" stroke-linecap="round"/>`;
    }

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 165" role="img" aria-label="${esc(deity.name)}">
      <defs>
        <linearGradient id="bg-${id}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${bgTop}"/><stop offset="100%" stop-color="${bgBot}"/>
        </linearGradient>
        <radialGradient id="halo-${id}" cx="50%" cy="44%" r="44%">
          <stop offset="0%" stop-color="${aura}" stop-opacity="0.78"/>
          <stop offset="55%" stop-color="${aura}" stop-opacity="0.24"/>
          <stop offset="100%" stop-color="${aura}" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="200" height="165" rx="14" fill="url(#bg-${id})"/>
      <path d="M18 165 V48 Q100 2 182 48 V165" fill="none" stroke="${trim}" stroke-width="2.4" opacity="0.55"/>
      <circle cx="100" cy="70" r="62" fill="url(#halo-${id})" class="dc-halo"/>
      <circle cx="100" cy="70" r="36" fill="none" stroke="${aura}" stroke-width="1.4" stroke-dasharray="4 4" opacity="0.65"/>
      ${renderEmblem(v.emblem, 152, 78, trim)}
      <g class="dc-head-group">${bodyArt}</g>
      <!-- Lotus seat base -->
      <g transform="translate(100 148)">
        <ellipse cx="0" cy="4" rx="46" ry="8" fill="#BE185D" opacity="0.7"/>
        <ellipse cx="-26" cy="2" rx="13" ry="6" fill="#F472B6"/>
        <ellipse cx="26" cy="2" rx="13" ry="6" fill="#F472B6"/>
        <ellipse cx="-13" cy="0" rx="14" ry="7" fill="#F9A8D4"/>
        <ellipse cx="13" cy="0" rx="14" ry="7" fill="#F9A8D4"/>
        <ellipse cx="0" cy="-1" rx="15" ry="7" fill="#FBCFE8"/>
      </g>
    </svg>`;
  }

  function renderVahanSvg(vahanKey) {
    const glyphs = {
      mushak: `<ellipse cx="24" cy="26" rx="12" ry="8" fill="#94A3B8"/><circle cx="16" cy="18" r="5" fill="#CBD5E1"/><circle cx="24" cy="18" r="4" fill="#CBD5E1"/><path d="M35 28 Q43 22 40 32" stroke="#94A3B8" stroke-width="2" fill="none"/><circle cx="15" cy="25" r="1.4" fill="#0F172A"/>`,
      nandi: `<ellipse cx="24" cy="26" rx="13" ry="8" fill="#F1F5F9"/><circle cx="13" cy="21" r="6" fill="#F8FAFC"/><path d="M9 16 Q6 10 12 13 M15 16 Q18 10 14 14" stroke="#E2E8F0" stroke-width="2" fill="none"/><circle cx="11" cy="21" r="1.3" fill="#0F172A"/>`,
      simha: `<circle cx="18" cy="22" r="9" fill="#B45309"/><circle cx="18" cy="22" r="6" fill="#F59E0B"/><ellipse cx="30" cy="27" rx="10" ry="6" fill="#D97706"/><circle cx="16" cy="21" r="1.2" fill="#0F172A"/>`,
      tiger: `<circle cx="18" cy="22" r="8" fill="#EA580C"/><ellipse cx="30" cy="27" rx="10" ry="6" fill="#F97316"/><path d="M24 22 V31 M29 21 V32 M34 22 V30" stroke="#1E1B2E" stroke-width="1.5"/><circle cx="16" cy="21" r="1.2" fill="#0F172A"/>`,
      mayura: `<ellipse cx="28" cy="20" rx="12" ry="12" fill="#0D9488"/><circle cx="30" cy="18" r="4" fill="#1D4ED8"/><circle cx="30" cy="18" r="1.6" fill="#FDE047"/><ellipse cx="18" cy="28" rx="6" ry="7" fill="#0284C7"/><circle cx="16" cy="20" r="4" fill="#0369A1"/>`,
      garuda: `<path d="M6 24 Q14 10 24 20 Q34 10 42 24 Q32 22 24 32 Q16 22 6 24Z" fill="#F59E0B" stroke="#92400E" stroke-width="1"/><circle cx="24" cy="19" r="4.5" fill="#FEF3C7"/><path d="M22 19 L24 23 L26 19" fill="#EA580C"/>`,
      uluka: `<ellipse cx="24" cy="24" rx="10" ry="12" fill="#F1F5F9" stroke="#94A3B8" stroke-width="1"/><circle cx="20" cy="20" r="3.2" fill="#FEF08A" stroke="#0F172A" stroke-width="0.8"/><circle cx="28" cy="20" r="3.2" fill="#FEF08A" stroke="#0F172A" stroke-width="0.8"/><circle cx="20" cy="20" r="1.2" fill="#0F172A"/><circle cx="28" cy="20" r="1.2" fill="#0F172A"/>`,
      hamsa: `<ellipse cx="26" cy="27" rx="12" ry="7" fill="#F8FAFC"/><path d="M16 25 Q12 12 20 12" stroke="#F8FAFC" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M20 12 L24 13" stroke="#F97316" stroke-width="2"/>`,
      sheshnag: `<path d="M14 34 Q24 24 18 16 Q24 8 30 16 Q24 24 34 34" fill="none" stroke="#93C5FD" stroke-width="3.5" stroke-linecap="round"/><circle cx="24" cy="13" r="4" fill="#60A5FA"/>`,
      vayu: `<path d="M8 20 Q20 14 32 20 M12 26 Q24 20 38 26 M16 32 Q26 28 34 32" stroke="#99F6E4" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
      kamadhenu: `<ellipse cx="25" cy="26" rx="12" ry="8" fill="#FFFBEB"/><circle cx="14" cy="21" r="5" fill="#FEF3C7"/><circle cx="12" cy="21" r="1.2" fill="#0F172A"/><path d="M22 22 h6" stroke="#F59E0B" stroke-width="2"/>`,
      makara: `<path d="M8 26 Q18 18 32 24 L40 20 L38 28 L42 32 Q26 32 8 26Z" fill="#0D9488"/>`,
      kurma: `<ellipse cx="24" cy="26" rx="13" ry="8" fill="#15803D"/><circle cx="10" cy="27" r="4" fill="#22C55E"/><path d="M17 22 H31 M24 18 V32" stroke="#86EFAC" stroke-width="1"/>`,
      chariot: `<circle cx="24" cy="24" r="11" fill="none" stroke="#FACC15" stroke-width="3"/><line x1="24" y1="13" x2="24" y2="35" stroke="#FACC15" stroke-width="1.6"/><line x1="13" y1="24" x2="35" y2="24" stroke="#FACC15" stroke-width="1.6"/>`,
      elephant: `<ellipse cx="26" cy="25" rx="12" ry="9" fill="#E2E8F0"/><circle cx="15" cy="21" r="7" fill="#F1F5F9"/><path d="M10 23 Q7 32 13 33" stroke="#E2E8F0" stroke-width="3" fill="none" stroke-linecap="round"/>`,
      crow: `<ellipse cx="25" cy="26" rx="9" ry="6" fill="#1E293B"/><circle cx="18" cy="20" r="5" fill="#0F172A"/><path d="M13 20 L9 22 L13 23" fill="#475569"/>`,
    };
    const art = glyphs[vahanKey] || `<ellipse cx="24" cy="27" rx="14" ry="7" fill="#F472B6"/><ellipse cx="16" cy="24" rx="7" ry="10" transform="rotate(-20 16 24)" fill="#F9A8D4"/><ellipse cx="32" cy="24" rx="7" ry="10" transform="rotate(20 32 24)" fill="#F9A8D4"/><ellipse cx="24" cy="22" rx="7" ry="10" fill="#FBCFE8"/>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">${art}</svg>`;
  }

  function renderOfferingSvg(iconKey) {
    const map = {
      modak: `<path d="M24 8 Q10 24 12 36 Q24 42 36 36 Q38 24 24 8Z" fill="#FEF3C7" stroke="#D97706" stroke-width="1.5"/><path d="M24 8 V38 M17 20 Q24 24 31 20" stroke="#F59E0B" stroke-width="1" fill="none"/>`,
      laddu: `<circle cx="24" cy="26" r="13" fill="#F97316"/><circle cx="20" cy="22" r="2" fill="#FDBA74"/><circle cx="28" cy="24" r="1.8" fill="#FDE047"/><circle cx="23" cy="30" r="2" fill="#EA580C"/>`,
      'laddu-yellow': `<circle cx="24" cy="26" r="13" fill="#FACC15"/><circle cx="20" cy="22" r="2" fill="#FEF9C3"/><circle cx="28" cy="28" r="2" fill="#CA8A04"/>`,
      'laddu-til': `<circle cx="24" cy="26" r="13" fill="#334155"/><circle cx="20" cy="22" r="1.2" fill="#E2E8F0"/><circle cx="28" cy="25" r="1.2" fill="#E2E8F0"/><circle cx="22" cy="30" r="1.2" fill="#E2E8F0"/>`,
      kheer: `<path d="M10 24 H38 Q36 38 24 38 Q12 38 10 24Z" fill="#D97706"/><ellipse cx="24" cy="24" rx="14" ry="5" fill="#FEF9C3"/><circle cx="21" cy="24" r="1.2" fill="#F59E0B"/><circle cx="27" cy="23" r="1.2" fill="#22C55E"/>`,
      bowl: `<path d="M10 24 H38 Q36 38 24 38 Q12 38 10 24Z" fill="#CA8A04"/><ellipse cx="24" cy="24" rx="14" ry="5" fill="#FEF3C7"/>`,
      makhan: `<path d="M12 24 H36 Q34 38 24 38 Q14 38 12 24Z" fill="#B45309"/><circle cx="24" cy="21" r="8" fill="#FFFFFF"/><circle cx="20" cy="18" r="2" fill="#E0F2FE"/>`,
      bilva: `<g fill="#16A34A" stroke="#14532D" stroke-width="1"><ellipse cx="24" cy="16" rx="6" ry="10"/><ellipse cx="15" cy="25" rx="6" ry="8" transform="rotate(-48 15 25)"/><ellipse cx="33" cy="25" rx="6" ry="8" transform="rotate(48 33 25)"/></g>`,
      tulsi: `<g fill="#22C55E" stroke="#14532D" stroke-width="1"><ellipse cx="24" cy="18" rx="6" ry="11"/><ellipse cx="17" cy="27" rx="5" ry="8" transform="rotate(-35 17 27)"/><ellipse cx="31" cy="27" rx="5" ry="8" transform="rotate(35 31 27)"/></g>`,
      durva: `<path d="M24 38 Q18 22 14 12 M24 38 Q24 22 24 8 M24 38 Q30 22 34 12" stroke="#22C55E" stroke-width="2.6" fill="none" stroke-linecap="round"/>`,
      jal: `<path d="M24 10 Q34 24 34 30 A10 10 0 1 1 14 30 Q14 24 24 10Z" fill="#38BDF8" stroke="#E0F2FE" stroke-width="1.2"/>`,
      diya: `<path d="M10 30 Q24 42 38 30 Z" fill="#C2410C"/><ellipse cx="24" cy="30" rx="14" ry="4" fill="#F59E0B"/><path d="M24 10 Q30 20 24 28 Q18 20 24 10Z" fill="#FDE047"/>`,
      lotus: `<ellipse cx="15" cy="28" rx="6" ry="10" transform="rotate(-25 15 28)" fill="#F472B6"/><ellipse cx="33" cy="28" rx="6" ry="10" transform="rotate(25 33 28)" fill="#F472B6"/><ellipse cx="24" cy="24" rx="7" ry="12" fill="#FBCFE8"/>`,
      'lotus-white': `<ellipse cx="15" cy="28" rx="6" ry="10" transform="rotate(-25 15 28)" fill="#E2E8F0"/><ellipse cx="33" cy="28" rx="6" ry="10" transform="rotate(25 33 28)" fill="#E2E8F0"/><ellipse cx="24" cy="24" rx="7" ry="12" fill="#FFFFFF"/>`,
      hibiscus: `<circle cx="24" cy="24" r="12" fill="#DC2626"/><circle cx="24" cy="24" r="4" fill="#FDE047"/>`,
      rose: `<circle cx="24" cy="24" r="11" fill="#E11D48"/><path d="M19 22 Q24 16 29 24 Q24 30 19 26" fill="none" stroke="#FDA4AF" stroke-width="1.6"/>`,
      marigold: `<circle cx="24" cy="25" r="12" fill="#F59E0B"/><circle cx="24" cy="25" r="7" fill="#F97316"/><circle cx="24" cy="25" r="3" fill="#FDE047"/>`,
      'flower-white': `<circle cx="24" cy="24" r="11" fill="#F8FAFC" stroke="#CBD5E1"/><circle cx="24" cy="24" r="3.5" fill="#FACC15"/>`,
      morpankh: `<line x1="24" y1="40" x2="24" y2="10" stroke="#0F766E" stroke-width="2"/><ellipse cx="24" cy="18" rx="8" ry="11" fill="#0EA5E9"/><ellipse cx="24" cy="18" rx="5" ry="7" fill="#10B981"/><circle cx="24" cy="19" r="3" fill="#1E3A8A"/>`,
      barfi: `<rect x="12" y="16" width="24" height="18" rx="3" transform="skewX(-10)" fill="#F8FAFC" stroke="#CBD5E1"/><circle cx="26" cy="24" r="1.5" fill="#22C55E"/>`,
      peda: `<ellipse cx="24" cy="26" rx="13" ry="9" fill="#FDE68A" stroke="#D97706" stroke-width="1.2"/><circle cx="24" cy="25" r="2.2" fill="#B45309"/>`,
      halwa: `<path d="M10 26 Q24 12 38 26 Q34 38 24 38 Q14 38 10 26Z" fill="#D97706"/><circle cx="20" cy="24" r="1.5" fill="#FEF3C7"/><circle cx="28" cy="22" r="1.5" fill="#FEF3C7"/>`,
      gud: `<rect x="13" y="15" width="22" height="20" rx="5" fill="#92400E"/><rect x="16" y="18" width="8" height="6" rx="2" fill="#B45309"/>`,
      honey: `<path d="M16 14 H32 L35 34 Q24 40 13 34 Z" fill="#F59E0B" stroke="#FEF08A" stroke-width="1"/>`,
      cup: `<path d="M15 16 H33 L30 36 H18 Z" fill="#E2E8F0" stroke="#94A3B8"/><rect x="17" y="19" width="14" height="6" fill="#FEF3C7"/>`,
      fruit: `<circle cx="24" cy="26" r="11" fill="#EAB308"/><path d="M24 15 Q26 9 30 11" stroke="#16A34A" stroke-width="2.2" fill="none"/>`,
      bell: `<path d="M16 32 Q16 14 24 12 Q32 14 32 32 Z" fill="#FACC15" stroke="#92400E"/><circle cx="24" cy="35" r="3" fill="#B45309"/>`,
    };
    const body = map[iconKey] || `<circle cx="24" cy="25" r="11" fill="#FDE68A" stroke="#D97706" stroke-width="1.4"/>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">${body}</svg>`;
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

  return { renderDeitySvg, renderVahanSvg, renderOfferingSvg, renderFestivalOverlaySvg };
});
