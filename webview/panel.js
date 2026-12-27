// Deity Corner Webview controller — vanilla JS, Web Animations API, offline WebAudio ghanti bell.
(function () {
  const vscode = acquireVsCodeApi();
  const Art = window.DeitySvgArt;
  const $ = (id) => document.getElementById(id);

  let state = null;
  let searchQuery = '';
  let activeCategory = 'All';
  let animBusy = false;
  let audioCtx = null;

  const osReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function isReducedMotion() {
    return Boolean(osReduced || (state && state.reducedMotion));
  }

  // Synthesizes a soft, dignified brass temple ghanti chime (zero external MP3 files).
  function playGhanti() {
    if (!state || !state.soundEnabled) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
      const now = audioCtx.currentTime;
      const freqs = [528, 1056, 1584];
      freqs.forEach((f, idx) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.value = f;
        gain.gain.setValueAtTime(0.06 / (idx + 1), now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.6 - idx * 0.25);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 1.7);
      });
    } catch {}
  }

  function currentDeity() {
    if (!state) return null;
    return state.deities.find((d) => d.id === state.selectedDeityId) || state.deities[0];
  }

  function filteredDeities() {
    if (!state) return [];
    const q = searchQuery.trim().toLowerCase();
    const favSet = new Set(state.favorites || []);
    return state.deities
      .filter((d) => {
        if (activeCategory !== 'All' && d.category !== activeCategory) return false;
        if (!q) return true;
        const hay = [d.name, d.vahan, d.category, ...d.offerings.map((o) => o.name)].join(' ').toLowerCase();
        return hay.includes(q);
      })
      .sort((a, b) => {
        const fa = favSet.has(a.id) ? 1 : 0;
        const fb = favSet.has(b.id) ? 1 : 0;
        return fa !== fb ? fb - fa : a.number - b.number;
      });
  }

  function renderCategories() {
    const el = $('dcCategories');
    el.innerHTML = '';
    for (const cat of state.categories) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `dc-cat${cat === activeCategory ? ' active' : ''}`;
      btn.textContent = cat;
      btn.addEventListener('click', () => {
        activeCategory = cat;
        renderCategories();
        renderDeityList();
      });
      el.appendChild(btn);
    }
  }

  function renderFestivalPicker() {
    const sel = $('dcFestSelect');
    const current = state.festivalPreview || '';
    if (sel.options.length === 0) {
      const autoOpt = document.createElement('option');
      autoOpt.value = '';
      autoOpt.textContent = 'Festival: Auto';
      sel.appendChild(autoOpt);
      for (const f of state.festivals) {
        const opt = document.createElement('option');
        opt.value = f.id;
        opt.textContent = f.name;
        sel.appendChild(opt);
      }
    }
    sel.value = current;
  }

  function renderFestivalDecor() {
    const shrine = $('dcShrine');
    const overlay = $('dcFestOverlay');
    const banner = $('dcFestBanner');
    const switcher = $('dcFestSwitcher');
    shrine.className = 'dc-shrine';

    const active = state.activeFestival;
    if (!active) {
      overlay.innerHTML = '';
      banner.classList.add('dc-hidden');
      return;
    }

    const fest = active.festival;
    shrine.classList.add(fest.themeClass);
    overlay.innerHTML = Art.renderFestivalOverlaySvg(fest.id);
    banner.classList.remove('dc-hidden');

    const dayLabel = active.dayNumber ? ` · Day ${active.dayNumber}` : '';
    const previewLabel = active.isPreview ? ' (Preview)' : '';
    $('dcFestTitle').textContent = `${fest.name}${dayLabel}${previewLabel}`;
    $('dcFestSub').textContent = `Special: ${fest.specialOffering}`;

    const keepBtn = $('dcKeepChosen');
    keepBtn.classList.toggle('active', Boolean(state.keepChosen));
    keepBtn.textContent = state.keepChosen ? 'Keeping Mine' : 'Keep Mine';

    switcher.innerHTML = '';
    if (fest.deities.length > 1) {
      const showList = fest.deities.slice(0, 4);
      for (const id of showList) {
        const d = state.deities.find((x) => x.id === id);
        if (!d) continue;
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `dc-mini-btn${state.selectedDeityId === d.id ? ' active' : ''}`;
        b.textContent = d.name.replace(/^Navdurga — /, '').split(' ')[0];
        b.addEventListener('click', () => vscode.postMessage({ type: 'selectDeity', id: d.id }));
        switcher.appendChild(b);
      }
    }
  }

  function renderDeityStage(deity) {
    $('dcDeityName').textContent = deity.name;
    const count = (state.offeringsByDeity && state.offeringsByDeity[deity.id]) || 0;
    $('dcDeityMeta').textContent = `#${deity.number} · ${deity.category} · ${count} offered`;

    const isFav = (state.favorites || []).includes(deity.id);
    const favBtn = $('dcFav');
    favBtn.textContent = isFav ? '★' : '☆';
    favBtn.classList.toggle('fav', isFav);

    const portrait = $('dcPortrait');
    const customUri = state.media && state.media.deities && state.media.deities[deity.id];
    const isCustomRaster = customUri && /\.(png|jpe?g|webp)(\?|$)/i.test(customUri);
    // Prefer inline SVG for animatable eyes/wink unless the user provided a custom raster photo!
    if (isCustomRaster) {
      portrait.textContent = '';
      const img = document.createElement('img');
      img.src = customUri;
      img.alt = deity.name;
      portrait.appendChild(img);
    } else {
      portrait.innerHTML = Art.renderDeitySvg(deity);
    }

    $('dcDiyaCorner').classList.toggle('dc-diya-lit', Boolean(state.diyaLit));
    $('dcDiyaBtn').classList.toggle('active', Boolean(state.diyaLit));
    $('dcSoundBtn').classList.toggle('active', Boolean(state.soundEnabled));
    $('dcSoundBtn').textContent = state.soundEnabled ? '🔔 Bell' : '🔇 Bell';
    $('dcMotionBtn').textContent = isReducedMotion() ? '🌙 Calm' : '✨ Motion';
    $('dcStats').textContent = `${state.totalOfferings || 0} · ${state.streak || 0}d`;

    $('dcVahanIcon').innerHTML = Art.renderVahanSvg(deity.vahanKey);
    $('dcVahanText').textContent = `Vahan: ${deity.vahan}`;

    const offWrap = $('dcOfferings');
    offWrap.innerHTML = '';
    deity.offerings.forEach((off, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'dc-offer-btn';
      btn.title = `Offer ${off.name}`;
      btn.innerHTML = `<span class="dc-offer-icon">${Art.renderOfferingSvg(off.iconKey)}</span><span>${off.name}</span>`;
      btn.addEventListener('click', () => runOfferingSequence(deity, off));
      if (idx === 0) btn.dataset.primary = '1';
      offWrap.appendChild(btn);
    });

    if (!$('dcBlessing').textContent) {
      $('dcBlessing').textContent = deity.blessing;
    }
  }

  function renderDeityList() {
    const list = filteredDeities();
    $('dcCount').textContent = `${list.length} of ${state.deities.length}`;
    const wrap = $('dcDeityList');
    wrap.innerHTML = '';
    const favSet = new Set(state.favorites || []);
    for (const d of list) {
      const row = document.createElement('button');
      row.type = 'button';
      row.className = `dc-deity-row${d.id === state.selectedDeityId ? ' selected' : ''}`;
      row.innerHTML = `<span>${favSet.has(d.id) ? '★ ' : ''}${d.number}. ${d.name}</span><span class="dc-muted">${d.vahan.split(' ')[0]}</span>`;
      row.addEventListener('click', () => {
        $('dcBlessing').textContent = d.blessing;
        vscode.postMessage({ type: 'selectDeity', id: d.id });
      });
      wrap.appendChild(row);
    }
  }

  function spawnPetals() {
    if (isReducedMotion()) return;
    const host = $('dcPetals');
    const colors = ['#f59e0b', '#fb923c', '#facc15', '#f472b6'];
    for (let i = 0; i < 8; i++) {
      const p = document.createElement('span');
      p.className = 'dc-petal';
      p.style.left = `${12 + Math.random() * 76}%`;
      p.style.background = colors[i % colors.length];
      host.appendChild(p);
      p.animate(
        [
          { transform: 'translate(0, 0) rotate(0deg)', opacity: 0.95 },
          { transform: `translate(${(Math.random() - 0.5) * 32}px, 145px) rotate(${160 + i * 25}deg)`, opacity: 0 },
        ],
        { duration: 1500 + i * 120, easing: 'ease-out', fill: 'forwards' },
      ).onfinish = () => p.remove();
    }
  }

  function wait(ms) {
    return new Promise((r) => setTimeout(r, isReducedMotion() ? Math.min(250, ms) : ms));
  }

  // 5-step gentle, heartwarming, lore-accurate bhakti offering sequence.
  async function runOfferingSequence(deity, offering) {
    if (animBusy) return;
    animBusy = true;
    const portrait = $('dcPortrait');
    const fly = $('dcFlyingOffering');
    const aura = $('dcAuraBurst');
    const blessing = $('dcBlessing');
    const vahan = $('dcVahanBadge');

    // Step 1: Offering glides smoothly onto the brass/lotus thali with marigold petals.
    fly.innerHTML = Art.renderOfferingSvg(offering.iconKey);
    fly.style.opacity = '1';
    aura.classList.add('show');
    spawnPetals();
    playGhanti();
    if (!isReducedMotion() && fly.animate) {
      fly.animate(
        [
          { transform: 'translate(-50%, 26px) scale(0.8)', opacity: 0.2 },
          { transform: 'translate(-50%, -2px) scale(1.06)', opacity: 1 },
          { transform: 'translate(-50%, 0px) scale(1)', opacity: 1 },
        ],
        { duration: 550, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' },
      );
    }
    blessing.textContent = `${offering.name} placed on the thali...`;
    await wait(600);

    // Step 2: Playful gentle glance left, then right.
    portrait.classList.add('dc-glance-left');
    await wait(420);
    portrait.classList.remove('dc-glance-left');
    portrait.classList.add('dc-glance-right');
    await wait(420);
    portrait.classList.remove('dc-glance-right');

    // Step 3: Warm affectionate smile / wink.
    portrait.classList.add('dc-wink');
    await wait(460);

    // Step 4: Lore-accurate acceptance (reverent glow & nod for flowers/jal/leaves/diya; happy savor for sweets/drinks).
    if (offering.kind === 'reverent') {
      portrait.classList.add('dc-reverent-accept');
      if (!isReducedMotion() && fly.animate) {
        fly.animate(
          [
            { transform: 'translate(-50%, 0px) scale(1)', opacity: 1 },
            { transform: 'translate(-50%, -22px) scale(1.1)', opacity: 0 },
          ],
          { duration: 680, easing: 'ease-out', fill: 'forwards' },
        );
      }
    } else {
      portrait.classList.add('dc-happy-accept');
      vahan.classList.add('dc-vahan-hop');
      if (!isReducedMotion() && fly.animate) {
        fly.animate(
          [
            { transform: 'translate(-50%, 0px) scale(1)', opacity: 1 },
            { transform: 'translate(-50%, -30px) scale(0.7)', opacity: 0 },
          ],
          { duration: 680, easing: 'ease-in-out', fill: 'forwards' },
        );
      }
    }
    await wait(700);

    // Step 5: Warm one-line blessing toast & increment offering counter.
    blessing.textContent = deity.blessing;
    vscode.postMessage({ type: 'offerPrasad', id: deity.id, offering: offering.name });

    await wait(450);
    portrait.classList.remove('dc-wink', 'dc-happy-accept', 'dc-reverent-accept');
    vahan.classList.remove('dc-vahan-hop');
    aura.classList.remove('show');
    fly.style.opacity = '0';
    animBusy = false;
  }

  function stepSelection(delta) {
    const list = filteredDeities();
    if (list.length === 0) return;
    const idx = Math.max(0, list.findIndex((d) => d.id === state.selectedDeityId));
    const next = list[(idx + delta + list.length) % list.length];
    $('dcBlessing').textContent = next.blessing;
    vscode.postMessage({ type: 'selectDeity', id: next.id });
  }

  function render() {
    if (!state) return;
    document.body.classList.toggle('dc-reduced', isReducedMotion());
    const deity = currentDeity();
    renderCategories();
    renderFestivalPicker();
    renderFestivalDecor();
    if (deity) renderDeityStage(deity);
    renderDeityList();

    const ms = $('dcMilestone');
    if (state.milestoneBanner) {
      $('dcMilestoneText').textContent = state.milestoneBanner;
      ms.classList.remove('dc-hidden');
    } else {
      ms.classList.add('dc-hidden');
    }
  }

  $('dcSearch').addEventListener('input', (ev) => {
    searchQuery = ev.target.value || '';
    renderDeityList();
  });
  $('dcFestSelect').addEventListener('change', (ev) => {
    vscode.postMessage({ type: 'setFestivalPreview', festivalId: ev.target.value || '' });
  });
  $('dcKeepChosen').addEventListener('click', () => vscode.postMessage({ type: 'toggleKeepChosen' }));
  $('dcPrev').addEventListener('click', () => stepSelection(-1));
  $('dcNext').addEventListener('click', () => stepSelection(1));
  $('dcFav').addEventListener('click', () => {
    const d = currentDeity();
    if (d) vscode.postMessage({ type: 'toggleFavorite', id: d.id });
  });
  $('dcDiyaCorner').addEventListener('click', () => {
    playGhanti();
    vscode.postMessage({ type: 'toggleDiya' });
  });
  $('dcDiyaBtn').addEventListener('click', () => {
    playGhanti();
    vscode.postMessage({ type: 'toggleDiya' });
  });
  $('dcSoundBtn').addEventListener('click', () => vscode.postMessage({ type: 'toggleSound' }));
  $('dcMotionBtn').addEventListener('click', () => vscode.postMessage({ type: 'toggleMotion' }));
  $('dcMilestoneDismiss').addEventListener('click', () => vscode.postMessage({ type: 'dismissMilestone' }));
  $('dcVahanBadge').addEventListener('click', () => {
    const d = currentDeity();
    if (!d) return;
    const badge = $('dcVahanBadge');
    badge.classList.remove('dc-vahan-hop');
    void badge.offsetWidth;
    badge.classList.add('dc-vahan-hop');
    $('dcBlessing').textContent = d.vahanReaction;
  });

  window.addEventListener('message', (ev) => {
    if (!ev.data) return;
    if (ev.data.type === 'state') {
      state = ev.data.payload;
      render();
    } else if (ev.data.type === 'triggerPrimaryOffering') {
      const d = currentDeity();
      if (d && d.offerings[0]) runOfferingSequence(d, d.offerings[0]);
    }
  });

  vscode.postMessage({ type: 'ready' });
})();
