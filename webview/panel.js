// Dev Darshan Webview controller — simple hero-first UI, no horizontal scrollbars.
// Mounts real-time Three.js r188 3D stage when WebGL is available & Motion is on;
// cleanly disposes and falls back to 2D portrait (portrait-3d.jpg / layered sprites / SVG) on hide, calm mode, or WebGL fallback.
(function () {
  const vscode = acquireVsCodeApi();
  const Art = window.DeitySvgArt;
  const $ = (id) => document.getElementById(id);

  let state = null;
  let searchQuery = '';
  let activeCategory = 'All';
  let animBusy = false;
  let audioCtx = null;
  let viewVisible = !document.hidden;

  let scene3dModulePromise = null;
  let scene3d = null;
  let webglFailed = false;
  let mountedKey = '';
  let activePendingDeity = null;
  let lastPointerMs = 0;
  let lastCursorMs = 0;
  let pointerGaze = { x: 0, y: 0 };
  let cursorGaze = { x: 0.45, y: 0 };

  const MATA_RE = /\b(mata|rani|devi|sita|radha|rukmini|sundari|subhadra|shailaputri|brahmacharini|chandraghanta|kushmanda|skandamata|katyayani|kalaratri|mahagauri|siddhidatri)\b/i;
  const isPlayful = (d) => Boolean(d && d.animProfile === 'PLAYFUL_LEELA' && !MATA_RE.test(d.name || ''));

  const osReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isReducedMotion = () => Boolean(osReduced || (state && state.reducedMotion));

  function playGhanti() {
    if (!state || !state.soundEnabled) return;
    if (window.MandirAudio && window.MandirAudio.playGhanti) {
      window.MandirAudio.playGhanti(true);
      return;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
      const now = audioCtx.currentTime;
      [528, 1056, 1584].forEach((f, idx) => {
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

  function playShankh() {
    if (!state || !state.soundEnabled) return;
    if (window.MandirAudio && window.MandirAudio.playShankh) {
      window.MandirAudio.playShankh(true);
    }
  }

  function ensureSanctumGarland() {
    const g = $('dcSanctumGarland');
    if (g && !g.innerHTML && Art && typeof Art.renderDefaultToranSvg === 'function') {
      g.innerHTML = Art.renderDefaultToranSvg();
    }
  }

  function spawnAartiTrail(x, y) {
    const rigEl = $('dc3DRig');
    if (!rigEl || isReducedMotion()) return;
    const dot = document.createElement('span');
    dot.className = 'dc-aarti-trail';
    dot.style.left = `${x}px`;
    dot.style.top = `${y}px`;
    rigEl.appendChild(dot);
    if (dot.animate) {
      dot.animate(
        [
          { opacity: 0.92, transform: 'translate(-50%, -50%) scale(1.15)' },
          { opacity: 0, transform: 'translate(-50%, -68%) scale(0.25)' },
        ],
        { duration: 680, easing: 'ease-out', fill: 'forwards' },
      ).onfinish = () => dot.remove();
    } else {
      setTimeout(() => dot.remove(), 500);
    }
  }

  async function runAartiSequence() {
    if (animBusy || !state) return;
    const d = currentDeity();
    if (!d) return;
    animBusy = true;
    const diya = $('dcDiyaCorner');
    const rigEl = $('dc3DRig');
    const aura = $('dcAuraBurst');
    const blessing = $('dcBlessing');
    const prevTransform = diya ? diya.style.transform : '';
    try {
      if (blessing) blessing.textContent = `Aarti · 1 of 3 — ${d.name}`;
      if (aura) aura.classList.add('show');
      spawnPetalsAndSparkles();
      playGhanti();
      playShankh();

      if (scene3d && $('dcPortrait').dataset.mode === 'webgl' && typeof scene3d.playAarti === 'function') {
        await scene3d.playAarti();
      } else if (diya && rigEl && !isReducedMotion()) {
        // Silky 60fps trigonometric circular Aarti (3 slow, reverent clockwise rounds, zero corners!).
        const rw = rigEl.clientWidth || 220;
        const rh = rigEl.clientHeight || 165;
        const baseX = 25; // diya center at rest (left:12 + half-width 13)
        const baseY = rh - 16; // diya flame center at rest (bottom:4 + height 12)
        const cx = rw * 0.5;
        const cy = rh * 0.44;
        const rx = rw * 0.36;
        const ry = rh * 0.36;
        const ease = (t) => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

        const riseMs = 950;
        const circleMs = 2400; // unhurried, graceful 2.4s per circle (7.2s for 3 full rounds)
        const returnMs = 1000;
        const totalMs = riseMs + circleMs * 3 + returnMs;

        diya.classList.add('dc-aarti-active');
        let lastTrail = 0;
        let lastRound = 1;
        await new Promise((resolve) => {
          const t0 = performance.now();
          function step(now) {
            const el = now - t0;
            let px, py, sc = 1.1;
            if (el < riseMs) {
              const u = ease(el / riseMs);
              // Start from bottom of circle (cx, cy + ry)
              px = baseX + (cx - baseX) * u;
              py = baseY + (cy + ry - baseY) * u;
              sc = 1 + 0.14 * u;
            } else if (el < riseMs + circleMs * 3) {
              const ct = el - riseMs;
              const round = Math.min(3, Math.floor(ct / circleMs) + 1);
              if (round !== lastRound) {
                lastRound = round;
                if (blessing) blessing.textContent = `Aarti · ${round} of 3 — ${d.name}`;
                playGhanti();
                spawnPetalsAndSparkles();
              }
              const theta = (ct / circleMs) * Math.PI * 2;
              // True clockwise circle starting at bottom (6 o'clock -> 9 -> 12 -> 3 -> 6).
              px = cx - Math.sin(theta) * rx;
              py = cy + Math.cos(theta) * ry;
              sc = 1.14 + Math.sin(theta * 2) * 0.04;
            } else {
              const u = ease(Math.min(1, (el - riseMs - circleMs * 3) / returnMs));
              px = cx + (baseX - cx) * u;
              py = (cy + ry) + (baseY - (cy + ry)) * u;
              sc = 1.14 - 0.14 * u;
            }
            diya.style.transform = `translate3d(${(px - baseX).toFixed(2)}px, ${(py - baseY).toFixed(2)}px, 56px) scale(${sc.toFixed(3)})`;
            if (now - lastTrail > 48 && el >= riseMs * 0.3 && el <= totalMs - returnMs * 0.3) {
              lastTrail = now;
              spawnAartiTrail(px, py);
            }
            if (el < totalMs) requestAnimationFrame(step);
            else resolve();
          }
          requestAnimationFrame(step);
        });
        diya.classList.remove('dc-aarti-active');
        diya.style.transform = prevTransform;
      } else {
        await wait(2400);
      }

      if (aura) aura.classList.remove('show');
      if (blessing) blessing.textContent = d.blessing;
      vscode.postMessage({ type: 'aashirvadGlow', id: d.id });
    } finally {
      if (diya) {
        diya.classList.remove('dc-aarti-active');
        diya.style.transform = prevTransform;
      }
      if (aura) aura.classList.remove('show');
      animBusy = false;
    }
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
        if (activeCategory && activeCategory !== 'All' && d.category !== activeCategory) return false;
        if (!q) return true;
        return [d.name, d.vahan, d.category, ...d.offerings.map((o) => o.name)].join(' ').toLowerCase().includes(q);
      })
      .sort((a, b) => {
        const fa = favSet.has(a.id) ? 1 : 0;
        const fb = favSet.has(b.id) ? 1 : 0;
        return fa !== fb ? fb - fa : (a.rank || a.number) - (b.rank || b.number);
      });
  }

  function isRasterUri(uri) {
    return Boolean(uri && /\.(png|jpe?g|webp)(\?|$)/i.test(uri));
  }

  function renderOfferingVisual(offering) {
    const uri = state.media && state.media.offerings && state.media.offerings[offering.iconKey];
    if (isRasterUri(uri)) {
      const img = document.createElement('img');
      img.src = uri;
      img.alt = offering.name;
      return img;
    }
    const wrap = document.createElement('span');
    wrap.style.display = 'inline-flex';
    wrap.style.width = '100%';
    wrap.style.height = '100%';
    wrap.innerHTML = Art.renderOfferingSvg(offering.iconKey);
    return wrap;
  }

  function disposeStage3D() {
    if (scene3d) {
      scene3d.dispose();
      scene3d = null;
      mountedKey = '';
    }
    const rig = $('dc3DRig');
    if (rig) {
      rig.style.setProperty('--tilt-x', '0deg');
      rig.style.setProperty('--tilt-y', '0deg');
    }
  }

  function render2DFallbackPortrait(deity) {
    const portrait = $('dcPortrait');
    portrait.textContent = '';
    portrait.dataset.mode = '2d';
    portrait.dataset.raster = '0';
    $('dcPortraitStage').classList.remove('dc-webgl-active');

    const asset3d = state.media && state.media.assets3d && state.media.assets3d[deity.id];
    const customUri = state.media && state.media.deities && state.media.deities[deity.id];

    if (asset3d && asset3d.mode === 'layered') {
      const stack = document.createElement('div');
      stack.className = 'dc-layer-stack';
      for (const name of ['base', 'head', 'eyes-open', 'eyes-wink', 'pupils', 'arm-offer', 'vahan']) {
        if (!asset3d.layers[name]) continue;
        const img = document.createElement('img');
        img.src = asset3d.layers[name];
        img.alt = name === 'base' ? deity.name : '';
        img.className = `dc-layer dc-layer-${name}`;
        stack.appendChild(img);
      }
      portrait.appendChild(stack);
    } else if (asset3d && asset3d.mode === 'single3d') {
      portrait.dataset.raster = '1';
      const img = document.createElement('img');
      img.src = asset3d.uri;
      img.alt = deity.name;
      portrait.appendChild(img);
    } else if (isRasterUri(customUri)) {
      portrait.dataset.raster = '1';
      const img = document.createElement('img');
      img.src = customUri;
      img.alt = deity.name;
      portrait.appendChild(img);
    } else {
      portrait.innerHTML = Art.renderDeitySvg(deity);
    }
  }

  function ensureStage3D(deity) {
    if (!deity) return;
    const glbUri = (state.media && state.media.glbs && state.media.glbs[deity.id]) || '';
    // Use razor-sharp native retina <img> + live CSS 3D perspective rig for portrait plates (zero WebGL bloom/MSAA blur).
    // Mount real-time Three.js WebGL stage strictly when a sculpted .glb 3D mesh is present.
    if (!glbUri || isReducedMotion() || webglFailed) {
      disposeStage3D();
      render2DFallbackPortrait(deity);
      return;
    }
    const plateUri = (state.media && state.media.plates && state.media.plates[deity.id]) || '';
    const depthUri = (state.media && state.media.depths && state.media.depths[deity.id]) || '';
    if (!viewVisible) {
      if (scene3d) scene3d.pause();
      return;
    }
    const nextKey = `${deity.id}|${glbUri}|${plateUri}|${depthUri}`;

    if (scene3d) {
      scene3d.resume();
      $('dcPortrait').dataset.mode = 'webgl';
      $('dcPortraitStage').classList.add('dc-webgl-active');
      scene3d.setDiyaLit(Boolean(state.diyaLit));
      scene3d.setReducedMotion(false);
      if (mountedKey !== nextKey) {
        mountedKey = nextKey;
        scene3d.setDeity(deity, glbUri, plateUri, depthUri);
      }
      return;
    }

    render2DFallbackPortrait(deity);
    if (!scene3dModulePromise) {
      scene3dModulePromise = import('./scene3d.js').catch(() => null);
    }
    scene3dModulePromise.then((mod) => {
      if (isReducedMotion() || webglFailed || !viewVisible || !state) return;
      const latest = currentDeity();
      if (!latest) return;
      if (!mod || typeof mod.createDeityScene3D !== 'function') {
        webglFailed = true;
        return;
      }
      if (!scene3d) {
        const portrait = $('dcPortrait');
        portrait.textContent = '';
        const created = mod.createDeityScene3D(
          portrait,
          { dracoBaseUri: (state.media && state.media.dracoBaseUri) || '' },
          {
            onOfferingAccepted: () => {
              if (activePendingDeity) {
                $('dcBlessing').textContent = activePendingDeity.deity.blessingText || activePendingDeity.deity.blessing;
                vscode.postMessage({
                  type: 'offerPrasad',
                  id: activePendingDeity.deity.id,
                  offering: activePendingDeity.offeringName,
                });
                activePendingDeity = null;
              }
            },
            onRingWave: (d) => {
              // Fire the whole-VS-Code-window golden blink right as the expanding ring hits the sidebar edge!
              vscode.postMessage({ type: 'aashirvadGlow', id: (d && d.id) || (currentDeity() && currentDeity().id) });
            },
            onAashirvad: (d) => {
              $('dcBlessing').textContent = d.blessingText || d.blessing;
            },
          },
        );
        if (!created) {
          webglFailed = true;
          render2DFallbackPortrait(latest);
          return;
        }
        scene3d = created;
        portrait.dataset.mode = 'webgl';
        $('dcPortraitStage').classList.add('dc-webgl-active');
        scene3d.setDiyaLit(Boolean(state.diyaLit));
        scene3d.setReducedMotion(false);
      }
      const latestGlb = (state.media && state.media.glbs && state.media.glbs[latest.id]) || '';
      const latestPlate = (state.media && state.media.plates && state.media.plates[latest.id]) || '';
      const latestDepth = (state.media && state.media.depths && state.media.depths[latest.id]) || '';
      const latestKey = `${latest.id}|${latestGlb}|${latestPlate}|${latestDepth}`;
      if (mountedKey !== latestKey) {
        mountedKey = latestKey;
        scene3d.setDeity(latest, latestGlb, latestPlate, latestDepth);
      }
    });
  }

  function renderCategoryPicker() {
    const sel = $('dcCategory');
    if (!sel) return;
    if (sel.options.length === 0) {
      for (const c of state.categories || ['All']) {
        const opt = document.createElement('option');
        opt.value = c;
        opt.textContent = c === 'All' ? 'All Deities' : c;
        sel.appendChild(opt);
      }
    }
    sel.value = activeCategory;
  }

  function renderFestivalPicker() {
    const sel = $('dcFestSelect');
    if (!sel) return;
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
    sel.value = state.festivalPreview || '';
  }

  function renderFestivalDecor() {
    const shrine = $('dcShrine');
    const overlay = $('dcFestOverlay');
    const banner = $('dcFestBanner');
    const switcher = $('dcFestSwitcher');
    shrine.className = 'dc-shrine dc-shrine-minimal';

    const active = state.activeFestival;
    if (!active) {
      overlay.innerHTML = '';
      if (banner) banner.classList.add('dc-hidden');
      return;
    }
    const fest = active.festival;
    shrine.classList.add(fest.themeClass);
    overlay.innerHTML = Art.renderFestivalOverlaySvg(fest.id);
    if (banner) banner.classList.remove('dc-hidden');
    if ($('dcFestTitle')) $('dcFestTitle').textContent = `${fest.name}${active.dayNumber ? ` · Day ${active.dayNumber}` : ''}${active.isPreview ? ' (Preview)' : ''}`;
    if ($('dcFestSub')) $('dcFestSub').textContent = fest.specialOffering;

    const keepBtn = $('dcKeepChosen');
    if (keepBtn) {
      keepBtn.classList.toggle('active', Boolean(state.keepChosen));
      keepBtn.textContent = state.keepChosen ? 'Keeping Mine' : 'Keep Mine';
    }

    if (switcher) {
      switcher.innerHTML = '';
      if (fest.deities.length > 1) {
        for (const id of fest.deities.slice(0, 4)) {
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
  }

  function renderDeityStage(deity) {
    const isFav = (state.favorites || []).includes(deity.id);
    if ($('dcDeityName')) $('dcDeityName').textContent = `${isFav ? '★ ' : ''}${deity.name}`;
    const count = (state.offeringsByDeity && state.offeringsByDeity[deity.id]) || 0;
    if ($('dcDeityMeta')) $('dcDeityMeta').textContent = `${deity.vahan.split('(')[0].trim()} · ${count} · ${state.streak || 0}d`;

    const favBtn = $('dcFav');
    if (favBtn) {
      favBtn.textContent = isFav ? '★' : '☆';
      favBtn.classList.toggle('fav', isFav);
    }

    ensureStage3D(deity);

    if ($('dcDiyaCorner')) $('dcDiyaCorner').classList.toggle('dc-diya-lit', Boolean(state.diyaLit));
    if ($('dcPortraitStage')) $('dcPortraitStage').classList.toggle('dc-stage-lit', Boolean(state.diyaLit));
    if ($('dcDiyaBtn')) $('dcDiyaBtn').classList.toggle('active', Boolean(state.diyaLit));
    if ($('dcSoundBtn')) {
      $('dcSoundBtn').classList.toggle('active', Boolean(state.soundEnabled));
      $('dcSoundBtn').textContent = state.soundEnabled ? '🔔 Bell' : '🔇 Bell';
    }
    if ($('dcMotionBtn')) $('dcMotionBtn').textContent = isReducedMotion() ? '🌙 Calm' : '✨ Motion';
    if ($('dcStats')) $('dcStats').textContent = `${state.totalOfferings || 0} · ${state.streak || 0}d`;

    if ($('dcVahanIcon')) $('dcVahanIcon').innerHTML = Art.renderVahanSvg(deity.vahanKey);
    if ($('dcVahanText')) $('dcVahanText').textContent = `Vahan: ${deity.vahan}`;

    const offWrap = $('dcOfferings');
    if (offWrap) {
      offWrap.innerHTML = '';
      deity.offerings.forEach((off) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'dc-offer-btn';
        btn.title = `Offer ${off.name}`;
        const iconBox = document.createElement('span');
        iconBox.className = 'dc-offer-icon';
        iconBox.appendChild(renderOfferingVisual(off));
        const label = document.createElement('span');
        label.textContent = off.name;
        btn.appendChild(iconBox);
        btn.appendChild(label);
        btn.addEventListener('click', () => runOfferingSequence(deity, off));
        offWrap.appendChild(btn);
      });
    }

    if ($('dcBlessing') && !$('dcBlessing').textContent) $('dcBlessing').textContent = deity.blessing;
  }

  function renderDeityList() {
    const wrap = $('dcDeityList');
    if (!wrap) return;
    const list = filteredDeities();
    if ($('dcCount')) $('dcCount').textContent = `${list.length} of ${state.deities.length}`;
    wrap.innerHTML = '';
    const favSet = new Set(state.favorites || []);
    list.forEach((d, idx) => {
      const row = document.createElement('button');
      row.type = 'button';
      row.className = `dc-deity-row${d.id === state.selectedDeityId ? ' selected' : ''}`;
      const nameEl = document.createElement('span');
      nameEl.textContent = `${favSet.has(d.id) ? '★ ' : ''}${idx + 1}. ${d.name}`;
      const vahanEl = document.createElement('span');
      vahanEl.className = 'dc-muted';
      vahanEl.textContent = String(d.vahan || '').split(' ')[0];
      row.append(nameEl, vahanEl);
      row.addEventListener('click', () => {
        $('dcBlessing').textContent = d.blessing;
        vscode.postMessage({ type: 'selectDeity', id: d.id });
        window.scrollTo({ top: 0, behavior: isReducedMotion() ? 'auto' : 'smooth' });
      });
      wrap.appendChild(row);
    });
  }

  function spawnPetalsAndSparkles() {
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
          { transform: `translate(${(Math.random() - 0.5) * 32}px, 165px) rotate(${170 + i * 24}deg)`, opacity: 0 },
        ],
        { duration: 1550 + i * 110, easing: 'ease-out', fill: 'forwards' },
      ).onfinish = () => p.remove();
    }
  }

  const wait = (ms) => new Promise((r) => setTimeout(r, isReducedMotion() ? Math.min(250, ms) : ms));

  async function runOfferingSequence(deity, offering) {
    if (animBusy || !deity || !offering) return;
    animBusy = true;
    const blessing = $('dcBlessing');
    const vahan = $('dcVahanBadge');
    const portrait = $('dcPortrait');
    const fly = $('dcFlyingOffering');
    const aura = $('dcAuraBurst');

    try {
      if (scene3d && portrait.dataset.mode === 'webgl') {
        if (blessing) blessing.textContent = `${offering.name} rises gently onto the brass thali...`;
        spawnPetalsAndSparkles();
        playGhanti();
        activePendingDeity = { deity, offeringName: offering.name };
        if (vahan) {
          vahan.classList.add('dc-vahan-hop');
          setTimeout(() => vahan.classList.remove('dc-vahan-hop'), 600);
        }
        const completed = await scene3d.playOffering(offering);
        if (!completed) activePendingDeity = null;
        return;
      }

      // Razor-sharp portrait / Calm Mode sequence (strictly respects MATA_GRACE / SERENE_BLESSING zero-wink guard!)
      const isRaster = portrait.dataset.raster === '1';
      const playful = isPlayful(deity);

      if (fly) {
        fly.textContent = '';
        fly.appendChild(renderOfferingVisual(offering));
        fly.style.opacity = '1';
      }
      if (aura) aura.classList.add('show');
      spawnPetalsAndSparkles();
      playGhanti();
      if (!isReducedMotion() && fly && fly.animate) {
        fly.animate(
          [
            { transform: 'translate(-50%, 28px) translateZ(10px) scale(0.72)', opacity: 0.15 },
            { transform: 'translate(-50%, -6px) translateZ(56px) scale(1.12)', opacity: 1 },
            { transform: 'translate(-50%, 0px) translateZ(48px) scale(1)', opacity: 1 },
          ],
          { duration: 600, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' },
        );
      }
      if (blessing) blessing.textContent = `${offering.name} rises gently onto the brass thali...`;
      await wait(650);

      if (playful) {
        portrait.classList.add(isRaster ? 'dc-glance-left-3d' : 'dc-glance-left');
        await wait(440);
        portrait.classList.remove('dc-glance-left', 'dc-glance-left-3d');
        await wait(160);
        portrait.classList.add(isRaster ? 'dc-glance-right-3d' : 'dc-glance-right');
        await wait(440);
        portrait.classList.remove('dc-glance-right', 'dc-glance-right-3d');
        portrait.classList.add(isRaster ? 'dc-wink-3d' : 'dc-wink');
        await wait(560);
      } else {
        await wait(700);
      }

      portrait.classList.add(isRaster ? 'dc-accept-3d' : (offering.kind === 'reverent' || !playful) ? 'dc-reverent-accept' : 'dc-happy-accept');
      if (vahan) vahan.classList.add('dc-vahan-hop');
      if (!isReducedMotion() && fly && fly.animate) {
        fly.animate(
          offering.kind === 'reverent'
            ? [
                { transform: 'translate(-50%, 0px) translateZ(48px) scale(1)', opacity: 1 },
                { transform: 'translate(-50%, -28px) translateZ(58px) scale(1.18)', opacity: 0 },
              ]
            : [
                { transform: 'translate(-50%, 0px) translateZ(48px) scale(1)', opacity: 1 },
                { transform: 'translate(-50%, -44px) translateZ(34px) scale(0.55)', opacity: 0 },
              ],
          { duration: 720, easing: 'ease-in-out', fill: 'forwards' },
        );
      }
      await wait(780);

      if (blessing) blessing.textContent = deity.blessing;
      vscode.postMessage({ type: 'offerPrasad', id: deity.id, offering: offering.name });
      vscode.postMessage({ type: 'aashirvadGlow', id: deity.id });

      await wait(480);
    } finally {
      portrait.classList.remove('dc-wink', 'dc-wink-3d', 'dc-accept-3d', 'dc-happy-accept', 'dc-reverent-accept');
      if (vahan) vahan.classList.remove('dc-vahan-hop');
      if (aura) aura.classList.remove('show');
      if (fly) fly.style.opacity = '0';
      animBusy = false;
    }
  }

  // Eye & head gaze priority: mouse pointer (< 2.5s) -> active typing cursor (< 3.5s) -> gentle random idle gaze!
  const stage = $('dcPortraitStage');
  const rig = $('dc3DRig');
  document.addEventListener('pointermove', (ev) => {
    if (isReducedMotion()) return;
    const rect = stage.getBoundingClientRect();
    const nx = Math.max(-1, Math.min(1, ((ev.clientX - (rect.left + rect.width / 2)) / Math.max(120, rect.width * 0.7))));
    const ny = Math.max(-1, Math.min(1, ((ev.clientY - (rect.top + rect.height / 2)) / Math.max(120, rect.height * 0.7))));
    pointerGaze = { x: nx, y: ny };
    lastPointerMs = Date.now();
    if (scene3d && $('dcPortrait').dataset.mode === 'webgl') {
      scene3d.setGazeTarget(nx, ny, 'mouse');
    } else {
      rig.style.setProperty('--tilt-y', `${(nx * 10).toFixed(2)}deg`);
      rig.style.setProperty('--tilt-x', `${(-ny * 8).toFixed(2)}deg`);
    }
  });
  stage.addEventListener('pointerleave', () => {
    rig.style.setProperty('--tilt-y', '0deg');
    rig.style.setProperty('--tilt-x', '0deg');
  });
  function applyRigTilt(nx, ny) {
    if (!rig || isReducedMotion()) return;
    rig.style.setProperty('--tilt-y', `${(nx * 7.5).toFixed(2)}deg`);
    rig.style.setProperty('--tilt-x', `${(-ny * 5.5).toFixed(2)}deg`);
  }
  // Priority: active file typing cursor (< 1.8s) -> global IDE mouse (< 3.0s) -> gentle center return!
  setInterval(() => {
    if (!viewVisible || isReducedMotion()) return;
    const now = Date.now();
    const isWebgl = scene3d && $('dcPortrait').dataset.mode === 'webgl';
    if (now - lastCursorMs < 1800) {
      if (isWebgl) scene3d.setGazeTarget(cursorGaze.x, cursorGaze.y, 'cursor');
      else applyRigTilt(cursorGaze.x, cursorGaze.y);
    } else if (now - lastPointerMs < 3000) {
      if (isWebgl) scene3d.setGazeTarget(pointerGaze.x, pointerGaze.y, 'mouse');
      else applyRigTilt(pointerGaze.x, pointerGaze.y);
    } else {
      if (isWebgl) scene3d.setGazeTarget(0, 0, 'random');
      else applyRigTilt(0, 0);
    }
  }, 160);
  stage.addEventListener('click', (ev) => {
    if (ev.target && ev.target.closest && ev.target.closest('#dcDiyaCorner')) return;
    const d = currentDeity();
    if (d && d.offerings[0]) runOfferingSequence(d, d.offerings[0]);
  });

  function scheduleBlink() {
    setTimeout(() => {
      if (!animBusy && !isReducedMotion()) {
        const p = $('dcPortrait');
        if (p.dataset.mode === '2d' && p.dataset.raster !== '1') {
          p.classList.add('dc-blink');
          setTimeout(() => p.classList.remove('dc-blink'), 170);
        }
      }
      scheduleBlink();
    }, 4500 + Math.random() * 3000);
  }
  scheduleBlink();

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
    ensureSanctumGarland();
    const deity = currentDeity();
    renderCategoryPicker();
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

  if ($('dcSearch')) {
    $('dcSearch').addEventListener('input', (ev) => {
      searchQuery = ev.target.value || '';
      renderDeityList();
    });
  }
  if ($('dcCategory')) {
    $('dcCategory').addEventListener('change', (ev) => {
      activeCategory = ev.target.value || 'All';
      renderDeityList();
    });
  }
  if ($('dcFestSelect')) $('dcFestSelect').addEventListener('change', (ev) => vscode.postMessage({ type: 'setFestivalPreview', festivalId: ev.target.value || '' }));
  if ($('dcKeepChosen')) $('dcKeepChosen').addEventListener('click', () => vscode.postMessage({ type: 'toggleKeepChosen' }));
  if ($('dcPrev')) $('dcPrev').addEventListener('click', () => stepSelection(-1));
  if ($('dcNext')) $('dcNext').addEventListener('click', () => stepSelection(1));
  if ($('dcFav')) $('dcFav').addEventListener('click', () => { const d = currentDeity(); if (d) vscode.postMessage({ type: 'toggleFavorite', id: d.id }); });
  if ($('dcDiyaCorner')) $('dcDiyaCorner').addEventListener('click', (ev) => { ev.stopPropagation(); playGhanti(); vscode.postMessage({ type: 'toggleDiya' }); });
  if ($('dcDiyaBtn')) $('dcDiyaBtn').addEventListener('click', () => { playGhanti(); vscode.postMessage({ type: 'toggleDiya' }); });
  if ($('dcSoundBtn')) $('dcSoundBtn').addEventListener('click', () => vscode.postMessage({ type: 'toggleSound' }));
  if ($('dcMotionBtn')) $('dcMotionBtn').addEventListener('click', () => vscode.postMessage({ type: 'toggleMotion' }));
  if ($('dcMilestoneDismiss')) $('dcMilestoneDismiss').addEventListener('click', () => vscode.postMessage({ type: 'dismissMilestone' }));
  if ($('dcVahanBadge')) {
    $('dcVahanBadge').addEventListener('click', () => {
      const d = currentDeity();
      if (!d) return;
      if (scene3d) scene3d.greetVahan();
      const badge = $('dcVahanBadge');
      badge.classList.remove('dc-vahan-hop');
      void badge.offsetWidth;
      badge.classList.add('dc-vahan-hop');
      $('dcBlessing').textContent = d.vahanReaction;
    });
  }

  document.addEventListener('visibilitychange', () => {
    viewVisible = !document.hidden;
    if (!viewVisible) { if (scene3d) scene3d.pause(); }
    else if (state) ensureStage3D(currentDeity());
  });
  window.addEventListener('pagehide', disposeStage3D);
  window.addEventListener('unload', disposeStage3D);

  window.addEventListener('message', (ev) => {
    if (!ev.data) return;
    if (ev.data.type === 'state') {
      state = ev.data.payload;
      render();
    } else if (ev.data.type === 'triggerPrimaryOffering') {
      const d = currentDeity();
      if (d && d.offerings[0]) runOfferingSequence(d, d.offerings[0]);
    } else if (ev.data.type === 'triggerOffering') {
      const d = currentDeity();
      const idx = Number(ev.data.index) || 0;
      const off = d && (d.offerings[idx] || d.offerings[0]);
      if (d && off) runOfferingSequence(d, off);
    } else if (ev.data.type === 'doAarti') {
      runAartiSequence();
    } else if (ev.data.type === 'cycleAmbience') {
      if (window.MandirAudio) {
        const next = window.MandirAudio.cycle();
        vscode.postMessage({ type: 'ambienceChanged', mode: next });
        const labels = { off: 'Soundscape off', tanpura: 'Tanpura drone', om: 'Om hum (136.1 Hz)', temple: 'Temple ambience' };
        const el = $('dcBlessing');
        if (el) el.textContent = labels[next] || next;
      }
    } else if (ev.data.type === 'triggerAashirvad') {
      const d = currentDeity();
      playGhanti();
      if (scene3d && $('dcPortrait').dataset.mode === 'webgl' && typeof scene3d.triggerAashirvad === 'function') {
        scene3d.triggerAashirvad();
      } else if (d) {
        spawnPetalsAndSparkles();
        if ($('dcBlessing')) $('dcBlessing').textContent = d.blessing;
      }
    } else if (ev.data.type === 'previewChime') {
      if (window.MandirAudio && window.MandirAudio.playGhanti) window.MandirAudio.playGhanti(true);
    } else if (ev.data.type === 'editorEvent') {
      if (scene3d && viewVisible && !isReducedMotion()) scene3d.reactEditorEvent(ev.data.kind);
    } else if (ev.data.type === 'globalMouse') {
      pointerGaze = { x: Number(ev.data.nx) || 0, y: Number(ev.data.ny) || 0 };
      lastPointerMs = Date.now();
      if (viewVisible && !isReducedMotion() && Date.now() - lastCursorMs >= 1800) {
        if (scene3d && $('dcPortrait').dataset.mode === 'webgl') scene3d.setGazeTarget(pointerGaze.x, pointerGaze.y, 'mouse');
        else applyRigTilt(pointerGaze.x, pointerGaze.y);
      }
    } else if (ev.data.type === 'cursorTrack') {
      cursorGaze = { x: Number(ev.data.nx) || 0.45, y: Number(ev.data.ny) || 0 };
      lastCursorMs = Date.now();
      if (viewVisible && !isReducedMotion()) {
        if (scene3d && $('dcPortrait').dataset.mode === 'webgl') scene3d.setGazeTarget(cursorGaze.x, cursorGaze.y, 'cursor');
        else applyRigTilt(cursorGaze.x, cursorGaze.y);
      }
    } else if (ev.data.type === 'visibility') {
      viewVisible = Boolean(ev.data.visible);
      if (!viewVisible) { if (scene3d) scene3d.pause(); }
      else if (state) ensureStage3D(currentDeity());
    }
  });

  vscode.postMessage({ type: 'ready' });
})();
