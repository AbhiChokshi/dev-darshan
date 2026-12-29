// 100% offline procedural sacred WebAudio engine for Dev Darshan (zero MP3s, zero static, 0 deps).
// Modes: off | tanpura | om | temple
(function () {
  const MODES = [
    { id: 'off', label: 'Off' },
    { id: 'tanpura', label: 'Tanpura' },
    { id: 'om', label: 'Om Hum' },
    { id: 'temple', label: 'Temple' },
  ];

  let ctx = null;
  let master = null;
  let currentMode = 'off';
  let activeStop = null;

  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 4200;
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -18;
      comp.knee.value = 18;
      comp.ratio.value = 4;
      master = ctx.createGain();
      master.gain.value = 0.22;
      master.connect(lp);
      lp.connect(comp);
      comp.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function playTone(ac, dest, freq, type, t, dur, peak, cutoff = 1200, attack = 0.04) {
    const osc = ac.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    const filt = ac.createBiquadFilter();
    filt.type = 'lowpass';
    filt.frequency.setValueAtTime(cutoff, t);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(filt);
    filt.connect(g);
    g.connect(dest);
    osc.start(t);
    osc.stop(t + dur + 0.04);
  }

  function playGhanti(force = false) {
    const ac = ensureCtx();
    if (!ac) return;
    if (!force && currentMode === 'off') return;
    const t = ac.currentTime;
    // Warm resonant brass temple bell harmonics (non-harsh, pure decay).
    playTone(ac, master, 528, 'sine', t, 2.2, 0.2, 2400, 0.004);
    playTone(ac, master, 1056, 'sine', t, 1.6, 0.09, 2800, 0.004);
    playTone(ac, master, 1584, 'sine', t, 1.1, 0.045, 3200, 0.004);
    playTone(ac, master, 264, 'triangle', t, 1.8, 0.06, 900, 0.008);
  }

  function playShankh(force = false) {
    const ac = ensureCtx();
    if (!ac) return;
    if (!force && currentMode === 'off') return;
    const t = ac.currentTime;
    const osc = ac.createOscillator();
    const osc2 = ac.createOscillator();
    const lp = ac.createBiquadFilter();
    const g = ac.createGain();
    osc.type = 'triangle';
    osc2.type = 'sine';
    osc.frequency.setValueAtTime(220, t);
    osc.frequency.linearRampToValueAtTime(256, t + 0.45);
    osc.frequency.setValueAtTime(256, t + 1.8);
    osc.frequency.linearRampToValueAtTime(244, t + 2.5);
    osc2.frequency.setValueAtTime(440, t);
    osc2.frequency.linearRampToValueAtTime(512, t + 0.45);
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(680, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.16, t + 0.55);
    g.gain.setValueAtTime(0.14, t + 1.75);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 2.6);
    osc.connect(lp); osc2.connect(lp); lp.connect(g); g.connect(master);
    osc.start(t); osc2.start(t);
    osc.stop(t + 2.7); osc2.stop(t + 2.7);
  }

  function stop() {
    if (activeStop) {
      try { activeStop(); } catch {}
      activeStop = null;
    }
    currentMode = 'off';
  }

  function startTanpura(withBells = false) {
    const ac = ensureCtx();
    if (!ac) return;
    // Classic Sa (C4), Pa (G3), Sa (C3), Sa (C3) slow serene plucked cycle.
    const strings = [196.0, 261.63, 261.63, 130.81];
    let step = 0;
    function pluck() {
      const t = ac.currentTime;
      const f = strings[step % strings.length];
      playTone(ac, master, f, 'triangle', t, 3.8, 0.16, 620, 0.12);
      playTone(ac, master, f * 2, 'sine', t + 0.05, 3.2, 0.06, 840, 0.2);
      playTone(ac, master, f * 3, 'sine', t + 0.08, 2.2, 0.025, 1100, 0.25);
      step++;
    }
    pluck();
    const id = setInterval(pluck, 1350);
    let bellId = null;
    if (withBells) {
      bellId = setInterval(() => {
        if (currentMode === 'temple') playGhanti(true);
      }, 14000);
    }
    activeStop = () => { clearInterval(id); if (bellId) clearInterval(bellId); };
    currentMode = withBells ? 'temple' : 'tanpura';
  }

  function startOm() {
    const ac = ensureCtx();
    if (!ac) return;
    // Resonant Om pitch (136.1 Hz) singing-bowl drone with gentle slow breathing swell.
    const freqs = [136.1, 204.15, 272.2];
    const oscs = [];
    const baseGain = ac.createGain();
    baseGain.gain.value = 0.18;
    const lfo = ac.createOscillator();
    lfo.frequency.value = 0.12;
    const lfoAmt = ac.createGain();
    lfoAmt.gain.value = 0.06;
    lfo.connect(lfoAmt); lfoAmt.connect(baseGain.gain);
    baseGain.connect(master);
    freqs.forEach((f, i) => {
      const o = ac.createOscillator();
      o.type = i === 0 ? 'sine' : 'triangle';
      o.frequency.value = f;
      const g = ac.createGain();
      g.gain.value = i === 0 ? 0.65 : i === 1 ? 0.22 : 0.14;
      const lp = ac.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 520;
      o.connect(lp); lp.connect(g); g.connect(baseGain);
      o.start();
      oscs.push(o);
    });
    lfo.start();
    activeStop = () => {
      oscs.forEach((o) => { try { o.stop(); } catch {} });
      try { lfo.stop(); } catch {}
    };
    currentMode = 'om';
  }

  function setMode(mode) {
    stop();
    if (mode === 'tanpura') startTanpura(false);
    else if (mode === 'om') startOm();
    else if (mode === 'temple') startTanpura(true);
    return currentMode;
  }

  function cycle() {
    const idx = MODES.findIndex((m) => m.id === currentMode);
    return setMode(MODES[(idx + 1) % MODES.length].id);
  }

  window.MandirAudio = { MODES, playGhanti, playShankh, setMode, cycle, stop, mode: () => currentMode };
})();
