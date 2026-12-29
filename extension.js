const vscode = require('vscode');
const { execFile, spawn } = require('child_process');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { CATEGORIES, DEITIES, ACTIVE_DEITIES, getDeityById } = require('./data/deities');
const { FESTIVALS, getDatePartsInTz, resolveActiveFestival } = require('./data/festivals');
const SPONSOR_URL = 'https://github.com/sponsors/AbhiChokshi';

const CUSTOM_EXTS = ['.webp', '.png', '.jpg', '.jpeg'];
const LAYER_NAMES = ['base', 'head', 'eyes-open', 'eyes-wink', 'pupils', 'arm-offer', 'vahan'];

function findInDirs(dirs, relNames) {
  for (const dir of dirs) {
    if (!dir) continue;
    const abs = path.resolve(dir);
    for (const rel of relNames) {
      const candidate = path.join(abs, rel);
      if (candidate.startsWith(abs + path.sep) && fs.existsSync(candidate)) {
        return candidate;
      }
    }
  }
  return '';
}

function findCustomDeityPhoto(folder, deityId) {
  if (!folder || !deityId || !/^[a-z0-9-]+$/.test(deityId)) return '';
  return findInDirs([folder], CUSTOM_EXTS.map((ext) => `${deityId}${ext}`));
}

function resolveDeity3DAssets(searchDirs, deityId, toUri) {
  if (!deityId || !/^[a-z0-9-]+$/.test(deityId)) return null;
  const subDirs = searchDirs.filter(Boolean).map((d) => path.join(path.resolve(d), deityId));
  // Check layered 3D sprites first (base.webp, head.webp, eyes-open.webp, ...).
  const layers = {};
  for (const name of LAYER_NAMES) {
    const hit = findInDirs(subDirs, [`${name}.webp`, `${name}.png`]);
    if (hit) layers[name] = toUri(hit);
  }
  if (Object.keys(layers).length > 0) {
    return { mode: 'layered', layers };
  }
  // Check single 3D override (portrait-3d.webp / portrait-3d.png / portrait-3d.jpg inside <id>/).
  const single = findInDirs(subDirs, ['portrait-3d.webp', 'portrait-3d.png', 'portrait-3d.jpg']);
  if (single) {
    return { mode: 'single3d', uri: toUri(single) };
  }
  return null;
}

function resolveDeityPortraitPlate(searchDirs, deityId, toUri) {
  if (!deityId || !/^[a-z0-9-]+$/.test(deityId)) return '';
  const hit = findInDirs(searchDirs, [
    `${deityId}.webp`, `${deityId}.png`, `${deityId}.jpg`, `${deityId}.jpeg`,
    path.join(deityId, 'portrait-3d.webp'), path.join(deityId, 'portrait-3d.png'), path.join(deityId, 'portrait-3d.jpg'),
  ]);
  return hit ? toUri(hit) : '';
}

function resolveDeityDepthMap(searchDirs, deityId, toUri) {
  if (!deityId || !/^[a-z0-9-]+$/.test(deityId)) return '';
  const hit = findInDirs(searchDirs, [
    path.join(deityId, 'depth.png'),
    path.join(deityId, 'depth.webp'),
    `${deityId}-depth.png`,
  ]);
  return hit ? toUri(hit) : '';
}

function resolveDeityGlb(searchDirs, deityId, toUri) {
  if (!deityId || !/^[a-z0-9-]+$/.test(deityId)) return '';
  const hit = findInDirs(searchDirs, [`${deityId}.glb`, path.join(deityId, `${deityId}.glb`), path.join(deityId, 'model.glb')]);
  return hit ? toUri(hit) : '';
}

function escapeHtml(text) {
  return String(text || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function discoverGitRoots() {
  const roots = new Set();
  for (const f of vscode.workspace.workspaceFolders || []) {
    const p = f.uri.fsPath;
    if (fs.existsSync(path.join(p, '.git'))) {
      roots.add(p);
      continue;
    }
    try {
      for (const entry of fs.readdirSync(p, { withFileTypes: true })) {
        if (!entry.isDirectory() || entry.name.startsWith('.') || entry.name === 'node_modules') continue;
        const child = path.join(p, entry.name);
        if (fs.existsSync(path.join(child, '.git'))) roots.add(child);
        if (roots.size >= 6) break;
      }
    } catch {}
  }
  return [...roots];
}

function getHeadSha(cwd) {
  return new Promise((resolve) => {
    execFile('git', ['rev-parse', 'HEAD'], { cwd, timeout: 2000 }, (err, stdout) => {
      resolve(err ? '' : stdout.trim());
    });
  });
}

class DevDarshanController {
  constructor(context) {
    this.context = context;
    this.view = null;
    this.lastCommitShas = new Map();
    this.codingSinceMs = Date.now();
    this.milestoneBanner = '';
    this.glowTimers = [];
    this.glowDeco = null;
    this.lastCursorPostMs = 0;
    this.mouseProc = null;
    this.mouseBuf = '';

    const gs = context.globalState;
    this.selectedDeityId = gs.get('devDarshan.selectedDeityId', 'ganesh-bhagwan');
    this.previousDeityId = gs.get('devDarshan.previousDeityId', '');
    this.lastFestivalId = gs.get('devDarshan.lastFestivalId', '');
    this.favorites = gs.get('devDarshan.favorites', ['ganesh-bhagwan', 'shri-krishna', 'shiv-bhagwan']);
    this.offeringsByDeity = gs.get('devDarshan.offeringsByDeity', {});
    this.diyaLit = gs.get('devDarshan.diyaLit', true);
    this.keepChosen = gs.get('devDarshan.keepChosen', false);
    this.streak = gs.get('devDarshan.streak', 0);
    this.lastOfferingDate = gs.get('devDarshan.lastOfferingDate', '');
    const initCfg = vscode.workspace.getConfiguration('devDarshan');
    this.soundEnabled = gs.get('devDarshan.soundEnabled', initCfg.get('soundEnabled', false));
    this.reducedMotion = gs.get('devDarshan.reducedMotion', initCfg.get('reducedMotion', false));
    this.ambienceMode = gs.get('devDarshan.ambienceMode', 'off');
    this.statusBar = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 98);
    this.statusBar.command = 'devDarshan.focus';
    this.updateStatusBar();
  }

  getConfig() {
    const cfg = vscode.workspace.getConfiguration('devDarshan');
    return {
      festivalMode: cfg.get('festivalMode', 'auto'),
      festivalPreview: cfg.get('festivalPreview', ''),
      timezone: cfg.get('timezone', 'Asia/Kolkata'),
      soundEnabled: this.soundEnabled,
      reducedMotion: this.reducedMotion,
      showStatusBar: cfg.get('showStatusBar', true),
      codingMilestones: cfg.get('codingMilestones', false),
      windowBlessingGlow: cfg.get('windowBlessingGlow', true),
      globalMouseTracking: cfg.get('globalMouseTracking', true),
      customMediaFolder: String(cfg.get('customMediaFolder', '') || '').trim(),
    };
  }

  updateStatusBar() {
    if (!this.statusBar) return;
    const cfg = this.getConfig();
    if (!cfg.showStatusBar) {
      this.statusBar.hide();
      return;
    }
    const deity = getDeityById(this.selectedDeityId);
    const shortName = deity.name.split(' ')[0];
    const total = Object.values(this.offeringsByDeity).reduce((a, b) => a + (Number(b) || 0), 0);
    this.statusBar.text = `$(flame) ${this.streak || 0}d · ${shortName}`;
    this.statusBar.tooltip = `Dev Darshan — ${deity.name}\n${total} offerings · ${this.streak || 0}d streak\nClick to open Mandir`;
    this.statusBar.show();
  }

  getLocalRoots() {
    const roots = [
      vscode.Uri.file(path.join(this.context.extensionPath, 'media')),
      vscode.Uri.file(path.join(this.context.extensionPath, 'webview')),
    ];
    const custom = this.getConfig().customMediaFolder;
    if (custom && path.isAbsolute(custom) && fs.existsSync(custom)) {
      roots.push(vscode.Uri.file(custom));
    }
    return roots;
  }

  resolveWebviewView(view) {
    this.view = view;
    this.renderHtml();
    view.webview.onDidReceiveMessage((msg) => this.handleMessage(msg));
    view.onDidChangeVisibility(() => {
      if (this.view) {
        this.view.webview.postMessage({ type: 'visibility', visible: this.view.visible });
      }
      this.syncGlobalMouseTracker();
    });
    view.onDidDispose(() => {
      if (this.view === view) {
        this.stopGlobalMouseTracker();
        this.view = null;
      }
    });
    this.syncGlobalMouseTracker();
  }

  renderHtml() {
    if (!this.view) return;
    const wv = this.view.webview;
    wv.options = {
      enableScripts: true,
      localResourceRoots: this.getLocalRoots(),
    };
    const nonce = crypto.randomBytes(16).toString('hex');
    const styleUri = wv.asWebviewUri(vscode.Uri.file(path.join(this.context.extensionPath, 'webview', 'styles.css')));
    const audioUri = wv.asWebviewUri(vscode.Uri.file(path.join(this.context.extensionPath, 'webview', 'audio.js')));
    const artUri = wv.asWebviewUri(vscode.Uri.file(path.join(this.context.extensionPath, 'webview', 'svgArt.js')));
    const panelUri = wv.asWebviewUri(vscode.Uri.file(path.join(this.context.extensionPath, 'webview', 'panel.js')));
    const threeModuleUri = wv.asWebviewUri(vscode.Uri.file(path.join(this.context.extensionPath, 'media', 'vendor', 'three', 'three.module.js')));
    const threeAddonsUri = wv.asWebviewUri(vscode.Uri.file(path.join(this.context.extensionPath, 'media', 'vendor', 'three'))) + '/';
    const importMap = JSON.stringify({
      imports: {
        three: threeModuleUri.toString(),
        'three/addons/': threeAddonsUri,
      },
    });

    wv.html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src ${wv.cspSource} data: blob:; connect-src ${wv.cspSource} data: blob:; style-src ${wv.cspSource} 'unsafe-inline'; script-src 'nonce-${nonce}' 'wasm-unsafe-eval';" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <link rel="stylesheet" href="${escapeHtml(styleUri.toString())}" />
  <title>Dev Darshan</title>
  <script type="importmap" nonce="${nonce}">${importMap}</script>
</head>
<body>
  <div id="app" class="dc-app dc-minimal">
    <div id="dcMilestone" class="dc-milestone dc-hidden">
      <span id="dcMilestoneText"></span>
      <button id="dcMilestoneDismiss" class="dc-mini-btn" type="button">×</button>
    </div>

    <div id="dcShrine" class="dc-shrine dc-shrine-minimal">
      <div id="dcFestOverlay" class="dc-fest-overlay" aria-hidden="true"></div>

      <div id="dcPortraitStage" class="dc-portrait-stage" title="Click deity to offer prasad · Click diya to toggle aarti">
        <div id="dc3DRig" class="dc-3d-rig">
          <div id="dcPetals" class="dc-petals" aria-hidden="true"></div>
          <div id="dcAuraBurst" class="dc-aura-burst" aria-hidden="true"></div>
          <div id="dcPortrait" class="dc-portrait"></div>
          <div id="dcSanctumGarland" class="dc-sanctum-garland" aria-hidden="true"></div>
          <div class="dc-diya-light" aria-hidden="true"></div>
          <div id="dcThali" class="dc-thali" aria-hidden="true">
            <div class="dc-thali-plate"></div>
            <div class="dc-thali-inner"></div>
            <div id="dcFlyingOffering" class="dc-flying-offering"></div>
          </div>
          <div id="dcDiyaCorner" class="dc-diya-corner" title="Click to toggle Aarti diya">
            <div class="dc-diya-flame"></div>
            <div class="dc-diya-bowl"></div>
          </div>
        </div>
      </div>

      <div class="dc-minimal-meta">
        <span id="dcDeityName" class="dc-deity-name"></span>
        <span id="dcDeityMeta" class="dc-muted"></span>
      </div>

      <div id="dcBlessing" class="dc-blessing dc-blessing-minimal" role="status" aria-live="polite"></div>

      <div id="dcFestBanner" class="dc-fest-note dc-hidden">
        <span id="dcFestTitle"></span>
        <span id="dcFestSub" class="dc-muted"></span>
      </div>
    </div>
  </div>

  <script nonce="${nonce}" src="${escapeHtml(audioUri.toString())}"></script>
  <script nonce="${nonce}" src="${escapeHtml(artUri.toString())}"></script>
  <script type="module" nonce="${nonce}" src="${escapeHtml(panelUri.toString())}"></script>
</body>
</html>`;
  }

  computeActiveFestival() {
    const cfg = this.getConfig();
    if (cfg.festivalMode === 'off') return null;
    if (cfg.festivalMode === 'manual') {
      return cfg.festivalPreview ? resolveActiveFestival(new Date(), cfg.timezone, cfg.festivalPreview) : null;
    }
    return resolveActiveFestival(new Date(), cfg.timezone, cfg.festivalPreview);
  }

  syncFestivalSelection(active) {
    const festId = active && !active.isPreview ? active.festival.id : '';
    if (festId && festId !== this.lastFestivalId) {
      if (!this.lastFestivalId) {
        this.previousDeityId = this.selectedDeityId;
        this.context.globalState.update('devDarshan.previousDeityId', this.previousDeityId);
      }
      this.lastFestivalId = festId;
      this.context.globalState.update('devDarshan.lastFestivalId', festId);
      if (!this.keepChosen && active.featuredDeityId) {
        const cand = getDeityById(active.featuredDeityId);
        if (cand.active) {
          this.selectedDeityId = cand.id;
          this.context.globalState.update('devDarshan.selectedDeityId', this.selectedDeityId);
        }
      }
    } else if (!festId && this.lastFestivalId) {
      this.lastFestivalId = '';
      this.context.globalState.update('devDarshan.lastFestivalId', '');
      if (this.previousDeityId && !this.keepChosen) {
        this.selectedDeityId = this.previousDeityId;
        this.previousDeityId = '';
        this.context.globalState.update('devDarshan.selectedDeityId', this.selectedDeityId);
        this.context.globalState.update('devDarshan.previousDeityId', '');
      }
    }
  }

  buildMediaMap() {
    if (!this.view) return { deities: {}, glbs: {}, plates: {}, assets3d: {}, vahans: {}, offerings: {}, festivals: {} };
    const wv = this.view.webview;
    const customFolder = this.getConfig().customMediaFolder;
    const builtInDeitiesDir = path.join(this.context.extensionPath, 'media', 'deities');
    const search3dDirs = [customFolder, builtInDeitiesDir];
    const toUri = (p) => wv.asWebviewUri(vscode.Uri.file(p)).toString();
    const deities = {};
    const glbs = {};
    const plates = {};
    const depths = {};
    const assets3d = {};
    const visibleDeities = ACTIVE_DEITIES.filter((d) => {
      const glbUri = resolveDeityGlb(search3dDirs, d.id, toUri);
      if (glbUri) glbs[d.id] = glbUri;
      const plateUri = resolveDeityPortraitPlate(search3dDirs, d.id, toUri);
      if (plateUri) plates[d.id] = plateUri;
      const depthUri = resolveDeityDepthMap(search3dDirs, d.id, toUri);
      if (depthUri) depths[d.id] = depthUri;
      return Boolean(glbUri || plateUri);
    });
    const listToShow = visibleDeities.length > 0 ? visibleDeities : ACTIVE_DEITIES;
    for (const d of listToShow) {
      const layered = resolveDeity3DAssets(search3dDirs, d.id, toUri);
      if (layered) assets3d[d.id] = layered;
      const customPath = findCustomDeityPhoto(customFolder, d.id);
      if (customPath) {
        deities[d.id] = toUri(customPath);
      } else {
        const svgPath = path.join(builtInDeitiesDir, `${d.id}.svg`);
        if (fs.existsSync(svgPath)) deities[d.id] = toUri(svgPath);
      }
    }
    const loadDir = (sub) => {
      const map = {};
      const dir = path.join(this.context.extensionPath, 'media', sub);
      if (!fs.existsSync(dir)) return map;
      for (const file of fs.readdirSync(dir)) {
        const ext = path.extname(file).toLowerCase();
        const key = path.basename(file, ext);
        if (ext === '.svg') {
          if (!map[key]) map[key] = toUri(path.join(dir, file));
        } else if (ext === '.webp' || ext === '.png' || ext === '.jpg') {
          // Prefer 3D raster icons over SVG fallback when present.
          map[key] = toUri(path.join(dir, file));
        }
      }
      return map;
    };
    return {
      deities,
      glbs,
      plates,
      depths,
      dracoBaseUri: wv.asWebviewUri(vscode.Uri.file(path.join(this.context.extensionPath, 'media', 'vendor', 'three', 'libs', 'draco', 'gltf'))) + '/',
      assets3d,
      vahans: loadDir('vahans'),
      offerings: loadDir('offerings'),
      festivals: loadDir('festivals'),
      activeIds: listToShow.map((d) => d.id),
    };
  }

  buildStatePayload() {
    const cfg = this.getConfig();
    const activeFestival = this.computeActiveFestival();
    this.syncFestivalSelection(activeFestival);

    const media = this.buildMediaMap();
    const readyDeities = ACTIVE_DEITIES.filter((d) => (media.activeIds || []).includes(d.id));
    const shownDeities = readyDeities.length > 0 ? readyDeities : ACTIVE_DEITIES;
    const rawEffective =
      activeFestival && activeFestival.isPreview && !this.keepChosen
        ? activeFestival.featuredDeityId
        : this.selectedDeityId;
    const effMatch = shownDeities.find((d) => d.id === rawEffective);
    const effectiveDeityId = effMatch ? effMatch.id : shownDeities[0].id;

    const totalOfferings = Object.values(this.offeringsByDeity).reduce((a, b) => a + (Number(b) || 0), 0);

    return {
      categories: CATEGORIES,
      deities: shownDeities,
      festivals: FESTIVALS.map((f) => ({ id: f.id, name: f.name, deities: f.deities })),
      selectedDeityId: effectiveDeityId,
      favorites: this.favorites,
      offeringsByDeity: this.offeringsByDeity,
      totalOfferings,
      streak: this.streak,
      diyaLit: this.diyaLit,
      keepChosen: this.keepChosen,
      soundEnabled: cfg.soundEnabled,
      reducedMotion: cfg.reducedMotion,
      ambienceMode: this.ambienceMode,
      windowBlessingGlow: cfg.windowBlessingGlow,
      festivalMode: cfg.festivalMode,
      festivalPreview: cfg.festivalPreview,
      activeFestival,
      milestoneBanner: this.milestoneBanner,
      media,
    };
  }

  pushState() {
    this.updateStatusBar();
    if (!this.view) return;
    this.view.webview.postMessage({ type: 'state', payload: this.buildStatePayload() });
  }

  recordOffering(deityId) {
    const cfg = this.getConfig();
    const today = getDatePartsInTz(new Date(), cfg.timezone);
    const prev = this.lastOfferingDate;
    if (prev !== today.iso) {
      if (prev) {
        const [py, pm, pd] = prev.split('-').map(Number);
        const prevEpoch = Math.floor(Date.UTC(py, pm - 1, pd) / 86400000);
        this.streak = today.epochDay - prevEpoch === 1 ? this.streak + 1 : 1;
      } else {
        this.streak = 1;
      }
      this.lastOfferingDate = today.iso;
      this.context.globalState.update('devDarshan.streak', this.streak);
      this.context.globalState.update('devDarshan.lastOfferingDate', this.lastOfferingDate);
    }
    this.offeringsByDeity[deityId] = (this.offeringsByDeity[deityId] || 0) + 1;
    this.context.globalState.update('devDarshan.offeringsByDeity', this.offeringsByDeity);
  }

  disposeGlow() {
    while (this.glowTimers.length) clearTimeout(this.glowTimers.pop());
    if (this.glowDeco) {
      this.glowDeco.dispose();
      this.glowDeco = null;
    }
  }

  // Whole-VS-Code-Window golden aashirvad shimmer using native VS Code editor decorations (no focus steal, no shake).
  triggerWindowBlessingGlow(deityId) {
    const cfg = this.getConfig();
    const deity = getDeityById(deityId || this.selectedDeityId);
    const blessing = deity.blessingText || deity.blessing;
    vscode.window.setStatusBarMessage(`🙏 ${deity.name} — ${blessing}`, 4000);
    if (!cfg.windowBlessingGlow || cfg.reducedMotion) return;

    this.disposeGlow();
    const frames = [
      { bg: 'rgba(255, 205, 80, 0.16)', border: 'rgba(255, 205, 80, 0.42)', delay: 0 },
      { bg: 'rgba(255, 205, 80, 0.10)', border: 'rgba(255, 205, 80, 0.25)', delay: 220 },
      { bg: 'rgba(255, 205, 80, 0.05)', border: 'rgba(255, 205, 80, 0.12)', delay: 480 },
      { bg: 'rgba(255, 205, 80, 0.02)', border: 'rgba(255, 205, 80, 0.05)', delay: 720 },
    ];
    frames.forEach((f) => {
      const t = setTimeout(() => {
        if (this.glowDeco) { this.glowDeco.dispose(); this.glowDeco = null; }
        const deco = vscode.window.createTextEditorDecorationType({
          isWholeLine: true,
          backgroundColor: f.bg,
          border: `0 solid ${f.border}`,
          borderWidth: '0 2px',
        });
        this.glowDeco = deco;
        for (const editor of vscode.window.visibleTextEditors || []) {
          const ranges = editor.visibleRanges && editor.visibleRanges.length ? editor.visibleRanges : [];
          if (ranges.length) editor.setDecorations(deco, ranges);
        }
      }, f.delay);
      this.glowTimers.push(t);
    });
    this.glowTimers.push(setTimeout(() => this.disposeGlow(), 960));
  }

  startGlobalMouseTracker() {
    if (this.mouseProc) return;
    if (process.platform === 'linux' && (process.env.DISPLAY || process.env.WAYLAND_DISPLAY)) {
      const py = [
        'import ctypes, os, re, subprocess, sys, time',
        'try:',
        '  from gi.repository import Gio, GLib',
        '  bus = Gio.bus_get_sync(Gio.BusType.SESSION, None)',
        '  def read_dbus():',
        '    res = bus.call_sync("org.gnome.Shell", "/io/github/abofficial/DevDioramaPointer", "io.github.abofficial.DevDioramaPointer", "GetPointer", None, GLib.VariantType("(dd)"), Gio.DBusCallFlags.NONE, 250, None)',
        '    rx, ry = res.unpack()',
        '    return (round(max(-1.0, min(1.0, (float(rx) - 0.12) * 2.1)), 3), round(max(-1.0, min(1.0, (float(ry) - 0.28) * 2.1)), 3))',
        '  last = read_dbus()',
        '  sys.stdout.write(f"{last[0]},{last[1]}\\n"); sys.stdout.flush()',
        '  while True:',
        '    time.sleep(0.04)',
        '    cur = read_dbus()',
        '    if cur != last:',
        '      last = cur',
        '      sys.stdout.write(f"{cur[0]},{cur[1]}\\n"); sys.stdout.flush()',
        'except Exception:',
        '  pass',
        'if not os.environ.get("DISPLAY"):',
        '  sys.exit(0)',
        'if os.environ.get("XDG_SESSION_TYPE") == "wayland":',
        '  try:',
        '    tree = subprocess.check_output(["xwininfo", "-root", "-tree"], text=True, stderr=subprocess.DEVNULL)',
        '    if not re.search(r"antigravity|visual studio code|cursor|windsurf|kiro|codium", tree, re.I):',
        '      sys.exit(0)',
        '  except Exception:',
        '    sys.exit(0)',
        'x11 = ctypes.cdll.LoadLibrary("libX11.so.6")',
        'x11.XOpenDisplay.restype = ctypes.c_void_p',
        'x11.XDefaultRootWindow.argtypes = [ctypes.c_void_p]',
        'x11.XDefaultRootWindow.restype = ctypes.c_ulong',
        'x11.XDisplayWidth.argtypes = [ctypes.c_void_p, ctypes.c_int]',
        'x11.XDisplayHeight.argtypes = [ctypes.c_void_p, ctypes.c_int]',
        'dpy = x11.XOpenDisplay(None)',
        'if not dpy: sys.exit(0)',
        'root = x11.XDefaultRootWindow(dpy)',
        'rw = max(1, x11.XDisplayWidth(dpy, 0))',
        'rh = max(1, x11.XDisplayHeight(dpy, 0))',
        'mons = []',
        'try:',
        '  out = subprocess.check_output(["xrandr", "--listmonitors"], text=True, stderr=subprocess.DEVNULL)',
        '  for mw, mh, mx, my in re.findall(r"(\\d+)/\\d+x(\\d+)/\\d+\\+(\\d+)\\+(\\d+)", out):',
        '    mons.append((int(mx), int(my), max(1, int(mw)), max(1, int(mh))))',
        'except Exception:',
        '  pass',
        'rr, cr = ctypes.c_ulong(), ctypes.c_ulong()',
        'rx, ry, wx, wy = ctypes.c_int(), ctypes.c_int(), ctypes.c_int(), ctypes.c_int()',
        'mask = ctypes.c_uint()',
        'last = None',
        'while True:',
        '  if x11.XQueryPointer(ctypes.c_void_p(dpy), ctypes.c_ulong(root), ctypes.byref(rr), ctypes.byref(cr), ctypes.byref(rx), ctypes.byref(ry), ctypes.byref(wx), ctypes.byref(wy), ctypes.byref(mask)):',
        '    px, py_ = rx.value, ry.value',
        '    bx, by, bw, bh = 0, 0, rw, rh',
        '    for mx, my, mw, mh in mons:',
        '      if mx <= px < mx + mw and my <= py_ < my + mh:',
        '        bx, by, bw, bh = mx, my, mw, mh',
        '        break',
        '    nx = max(-1.0, min(1.0, ((px - bx) / bw - 0.12) * 2.1))',
        '    ny = max(-1.0, min(1.0, ((py_ - by) / bh - 0.28) * 2.1))',
        '    cur = (round(nx, 3), round(ny, 3))',
        '    if cur != last:',
        '      last = cur',
        '      sys.stdout.write(f"{cur[0]},{cur[1]}\\n"); sys.stdout.flush()',
        '  time.sleep(0.04)',
      ].join('\n');
      try {
        const proc = spawn('python3', ['-c', py], { stdio: ['ignore', 'pipe', 'ignore'] });
        this.mouseProc = proc;
        this.mouseBuf = '';
        proc.stdout.on('data', (chunk) => {
          this.mouseBuf += chunk.toString('utf8');
          const lines = this.mouseBuf.split(/\r?\n/);
          this.mouseBuf = lines.pop() || '';
          const latest = lines[lines.length - 1];
          if (!latest || !this.view || !this.view.visible) return;
          const [nxStr, nyStr] = latest.split(',');
          const nx = Number(nxStr);
          const ny = Number(nyStr);
          if (Number.isFinite(nx) && Number.isFinite(ny)) {
            this.view.webview.postMessage({ type: 'globalMouse', nx, ny });
          }
        });
        proc.on('exit', () => { if (this.mouseProc === proc) this.mouseProc = null; });
        proc.on('error', () => { if (this.mouseProc === proc) this.mouseProc = null; });
      } catch {
        this.mouseProc = null;
      }
      return;
    }
    if (process.platform !== 'win32') return;
    const psScript = [
      'Add-Type -AssemblyName System.Windows.Forms',
      '$last = ""',
      'while ($true) {',
      '  $p = [System.Windows.Forms.Cursor]::Position',
      '  $b = [System.Windows.Forms.Screen]::FromPoint($p).Bounds',
      '  $rx = ($p.X - $b.X) / [Math]::Max(1, $b.Width)',
      '  $ry = ($p.Y - $b.Y) / [Math]::Max(1, $b.Height)',
      '  $nx = [Math]::Round([Math]::Max(-1, [Math]::Min(1, $rx * 2.1 - 0.35)), 3)',
      '  $ny = [Math]::Round([Math]::Max(-1, [Math]::Min(1, $ry * 2.0 - 1.0)), 3)',
      '  $line = [string]$nx + \',\' + [string]$ny',
      '  if ($line -ne $last) { [Console]::WriteLine($line); $last = $line }',
      '  Start-Sleep -Milliseconds 120',
      '}',
    ].join('\n');
    const encoded = Buffer.from(psScript, 'utf16le').toString('base64');
    try {
      const proc = spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-WindowStyle', 'Hidden', '-EncodedCommand', encoded], {
        windowsHide: true,
        stdio: ['ignore', 'pipe', 'ignore'],
      });
      this.mouseProc = proc;
      this.mouseBuf = '';
      proc.stdout.on('data', (chunk) => {
        this.mouseBuf += chunk.toString('utf8');
        const lines = this.mouseBuf.split(/\r?\n/);
        this.mouseBuf = lines.pop() || '';
        const latest = lines[lines.length - 1];
        if (!latest || !this.view || !this.view.visible) return;
        const [nxStr, nyStr] = latest.split(',');
        const nx = Number(nxStr);
        const ny = Number(nyStr);
        if (Number.isFinite(nx) && Number.isFinite(ny)) {
          this.view.webview.postMessage({ type: 'globalMouse', nx, ny });
        }
      });
      proc.on('exit', () => {
        if (this.mouseProc === proc) this.mouseProc = null;
      });
      proc.on('error', () => {
        if (this.mouseProc === proc) this.mouseProc = null;
      });
    } catch {
      this.mouseProc = null;
    }
  }

  stopGlobalMouseTracker() {
    if (this.mouseProc) {
      const p = this.mouseProc;
      this.mouseProc = null;
      try { p.kill(); } catch {}
    }
    this.mouseBuf = '';
  }

  syncGlobalMouseTracker() {
    const cfg = this.getConfig();
    const shouldRun = Boolean(
      (process.platform === 'win32' || process.platform === 'linux')
      && cfg.globalMouseTracking
      && !cfg.reducedMotion
      && this.view
      && this.view.visible
      && vscode.window.state.focused,
    );
    if (shouldRun) this.startGlobalMouseTracker();
    else this.stopGlobalMouseTracker();
  }

  postCursorTrack(ev) {
    if (!this.view || !this.view.visible || !ev || !ev.textEditor || !ev.selections || !ev.selections[0]) return;
    const now = Date.now();
    if (now - this.lastCursorPostMs < 120) return;
    this.lastCursorPostMs = now;
    const editor = ev.textEditor;
    const pos = ev.selections[0].active;
    const vr = editor.visibleRanges && editor.visibleRanges[0];
    const startLine = vr ? vr.start.line : Math.max(0, pos.line - 20);
    const endLine = vr ? Math.max(startLine + 1, vr.end.line) : startLine + 40;
    const ny = Math.max(-0.85, Math.min(0.85, ((pos.line - startLine) / (endLine - startLine)) * 2 - 1));
    const nx = Math.max(0.18, Math.min(0.95, 0.22 + (Math.min(pos.character, 90) / 90) * 0.73));
    this.view.webview.postMessage({ type: 'cursorTrack', nx, ny });
  }

  postEditorEvent(kind) {
    if (this.view && this.view.visible) {
      this.view.webview.postMessage({ type: 'editorEvent', kind });
    }
  }

  async handleMessage(msg) {
    if (!msg || !msg.type) return;
    const cfg = vscode.workspace.getConfiguration('devDarshan');
    if (msg.type === 'ready') {
      this.pushState();
    } else if (msg.type === 'selectDeity') {
      const deity = getDeityById(msg.id);
      this.selectedDeityId = deity.id;
      this.context.globalState.update('devDarshan.selectedDeityId', deity.id);
      // Selecting a deity manually while previewing a festival keeps the festive frame with the chosen deity.
      if (this.getConfig().festivalPreview) {
        this.keepChosen = true;
        this.context.globalState.update('devDarshan.keepChosen', true);
      }
      this.pushState();
    } else if (msg.type === 'toggleFavorite') {
      const id = getDeityById(msg.id).id;
      const set = new Set(this.favorites);
      if (set.has(id)) set.delete(id);
      else set.add(id);
      this.favorites = [...set];
      this.context.globalState.update('devDarshan.favorites', this.favorites);
      this.pushState();
    } else if (msg.type === 'offerPrasad') {
      const id = getDeityById(msg.id).id;
      this.recordOffering(id);
      this.milestoneBanner = '';
      this.pushState();
      // Window golden blink fires once in exact sync with the expanding ring (onRingWave -> aashirvadGlow).
    } else if (msg.type === 'aashirvadGlow') {
      this.triggerWindowBlessingGlow(msg.id);
    } else if (msg.type === 'toggleDiya') {
      this.diyaLit = !this.diyaLit;
      this.context.globalState.update('devDarshan.diyaLit', this.diyaLit);
      this.pushState();
    } else if (msg.type === 'toggleSound') {
      this.soundEnabled = !this.soundEnabled;
      this.context.globalState.update('devDarshan.soundEnabled', this.soundEnabled);
      this.pushState();
    } else if (msg.type === 'toggleMotion') {
      this.reducedMotion = !this.reducedMotion;
      this.context.globalState.update('devDarshan.reducedMotion', this.reducedMotion);
      this.syncGlobalMouseTracker();
      this.pushState();
    } else if (msg.type === 'ambienceChanged') {
      const next = String(msg.mode || 'off');
      if (['off', 'tanpura', 'om', 'temple'].includes(next)) {
        this.ambienceMode = next;
        this.context.globalState.update('devDarshan.ambienceMode', next);
        const labels = { off: 'Off', tanpura: 'Tanpura', om: 'Om Hum', temple: 'Temple' };
        vscode.window.setStatusBarMessage(`Dev Darshan soundscape: ${labels[next] || next}`, 3000);
      }
    } else if (msg.type === 'toggleKeepChosen') {
      this.keepChosen = !this.keepChosen;
      this.context.globalState.update('devDarshan.keepChosen', this.keepChosen);
      if (!this.keepChosen && this.lastFestivalId) {
        const active = this.computeActiveFestival();
        if (active) this.selectedDeityId = active.featuredDeityId;
      }
      this.pushState();
    } else if (msg.type === 'setFestivalPreview') {
      const nextPreview = String(msg.festivalId || '');
      await cfg.update('festivalPreview', nextPreview, vscode.ConfigurationTarget.Global);
      if (nextPreview) {
        this.keepChosen = false;
        this.context.globalState.update('devDarshan.keepChosen', false);
      }
      this.pushState();
    } else if (msg.type === 'dismissMilestone') {
      this.milestoneBanner = '';
      this.pushState();
    }
  }

  async checkMilestones() {
    if (!this.getConfig().codingMilestones) return;
    if (Date.now() - this.codingSinceMs >= 60 * 60 * 1000) {
      this.codingSinceMs = Date.now();
      this.milestoneBanner = '60 min of focused coding — take a gentle 30s stretch and offer a quick prasad.';
      this.pushState();
    }
    for (const root of discoverGitRoots()) {
      const sha = await getHeadSha(root);
      const prev = this.lastCommitShas.get(root);
      if (prev && sha && prev !== sha) {
        this.milestoneBanner = `Clean commit in ${path.basename(root)} — take a breath and celebrate quietly.`;
        this.pushState();
      }
      if (sha) this.lastCommitShas.set(root, sha);
    }
  }

  async pickFestivalPreview() {
    const items = [
      { label: 'Auto (Today’s Calendar)', description: 'Clear preview override', id: '' },
      ...FESTIVALS.map((f) => ({ label: f.name, description: f.specialOffering, id: f.id })),
    ];
    const picked = await vscode.window.showQuickPick(items, { placeHolder: 'Preview a festival decoration theme' });
    if (!picked) return;
    await vscode.workspace.getConfiguration('devDarshan').update('festivalPreview', picked.id, vscode.ConfigurationTarget.Global);
    this.keepChosen = false;
    this.context.globalState.update('devDarshan.keepChosen', false);
    vscode.window.setStatusBarMessage(`Dev Darshan festival: ${picked.label}`, 3000);
    this.pushState();
  }

  getVisibleDeities() {
    const customFolder = this.getConfig().customMediaFolder;
    const builtInDir = path.join(this.context.extensionPath, 'media', 'deities');
    const search3dDirs = [customFolder, builtInDir];
    const has3d = ACTIVE_DEITIES.filter((d) => {
      const dummyUri = (p) => p;
      return Boolean(resolveDeityGlb(search3dDirs, d.id, dummyUri) || resolveDeityPortraitPlate(search3dDirs, d.id, dummyUri));
    });
    return has3d.length > 0 ? has3d : ACTIVE_DEITIES;
  }

  async pickDeity() {
    const favSet = new Set(this.favorites);
    const list = [...this.getVisibleDeities()].sort((a, b) => {
      const fa = favSet.has(a.id) ? 1 : 0;
      const fb = favSet.has(b.id) ? 1 : 0;
      return fa !== fb ? fb - fa : (a.rank || a.number) - (b.rank || b.number);
    });
    const items = list.map((d) => ({
      label: `${favSet.has(d.id) ? '$(star-full) ' : ''}${d.name}`,
      description: d.vahan.split('(')[0].trim(),
      detail: d.category,
      id: d.id,
    }));
    const picked = await vscode.window.showQuickPick(items, {
      placeHolder: 'Switch deity (favorites pinned on top)',
      matchOnDescription: true,
      matchOnDetail: true,
    });
    if (!picked) return;
    this.selectedDeityId = picked.id;
    this.context.globalState.update('devDarshan.selectedDeityId', picked.id);
    if (this.getConfig().festivalPreview) {
      this.keepChosen = true;
      this.context.globalState.update('devDarshan.keepChosen', true);
    }
    this.pushState();
  }

  async chooseOffering() {
    const deity = getDeityById(this.selectedDeityId);
    const items = (deity.offerings || []).map((o, idx) => ({
      label: o.name,
      description: o.kind === 'reverent' ? 'Reverent offering' : o.kind === 'drink' ? 'Sacred drink' : 'Prasad',
      idx,
    }));
    const picked = await vscode.window.showQuickPick(items, {
      placeHolder: `Offer prasad to ${deity.name}`,
    });
    if (!picked || !this.view) return;
    this.view.webview.postMessage({ type: 'triggerOffering', index: picked.idx });
  }

  stepDeity(delta) {
    const list = this.getVisibleDeities();
    if (list.length === 0) return;
    const idx = Math.max(0, list.findIndex((d) => d.id === this.selectedDeityId));
    const next = list[(idx + delta + list.length) % list.length];
    this.selectedDeityId = next.id;
    this.context.globalState.update('devDarshan.selectedDeityId', next.id);
    this.pushState();
  }
}

function activate(context) {
  const ctrl = new DevDarshanController(context);
  const posMap = {
    explorer: 'devDarshan.explorerView.focus',
    scm: 'devDarshan.scmView.focus',
    panel: 'devDarshan.panelView.focus',
    activitybar: 'devDarshan.sidebarView.focus',
  };
  context.subscriptions.push(
    ctrl.statusBar,
    vscode.window.registerWebviewViewProvider('devDarshan.explorerView', ctrl),
    vscode.window.registerWebviewViewProvider('devDarshan.scmView', ctrl),
    vscode.window.registerWebviewViewProvider('devDarshan.panelView', ctrl),
    vscode.window.registerWebviewViewProvider('devDarshan.sidebarView', ctrl),
    vscode.commands.registerCommand('devDarshan.focus', () => {
      const pos = vscode.workspace.getConfiguration('devDarshan').get('position', 'explorer');
      return vscode.commands.executeCommand(posMap[pos] || 'devDarshan.explorerView.focus');
    }),
    vscode.commands.registerCommand('devDarshan.movePosition', async () => {
      const current = vscode.workspace.getConfiguration('devDarshan').get('position', 'explorer');
      const picked = await vscode.window.showQuickPick([
        { label: 'Explorer Sidebar', description: 'Alongside files & VS Code Pets (default)', id: 'explorer' },
        { label: 'Source Control', description: 'Inside the Git/SCM sidebar', id: 'scm' },
        { label: 'Bottom Panel (Terminal Area)', description: 'Next to Terminal, Output & Problems', id: 'panel' },
        { label: 'Dedicated Activity Bar Tab', description: 'Own icon on the far-left sidebar', id: 'activitybar' },
      ], { placeHolder: `Move Dev Darshan (currently: ${current})` });
      if (!picked) return;
      await vscode.workspace.getConfiguration('devDarshan').update('position', picked.id, vscode.ConfigurationTarget.Global);
      setTimeout(() => vscode.commands.executeCommand(posMap[picked.id]), 150);
    }),
    vscode.commands.registerCommand('devDarshan.lightDiya', async () => {
      ctrl.diyaLit = !ctrl.diyaLit;
      context.globalState.update('devDarshan.diyaLit', ctrl.diyaLit);
      ctrl.pushState();
    }),
    vscode.commands.registerCommand('devDarshan.offerPrasad', () => {
      if (ctrl.view) ctrl.view.webview.postMessage({ type: 'triggerPrimaryOffering' });
    }),
    vscode.commands.registerCommand('devDarshan.chooseOffering', () => ctrl.chooseOffering()),
    vscode.commands.registerCommand('devDarshan.doAarti', () => {
      ctrl.diyaLit = true;
      context.globalState.update('devDarshan.diyaLit', true);
      ctrl.pushState();
      if (ctrl.view) ctrl.view.webview.postMessage({ type: 'doAarti' });
      else ctrl.triggerWindowBlessingGlow(ctrl.selectedDeityId);
    }),
    vscode.commands.registerCommand('devDarshan.cycleAmbience', () => {
      if (ctrl.view) ctrl.view.webview.postMessage({ type: 'cycleAmbience' });
    }),
    vscode.commands.registerCommand('devDarshan.selectDeity', () => ctrl.pickDeity()),
    vscode.commands.registerCommand('devDarshan.toggleFavorite', () => {
      const id = getDeityById(ctrl.selectedDeityId).id;
      const set = new Set(ctrl.favorites);
      if (set.has(id)) set.delete(id);
      else set.add(id);
      ctrl.favorites = [...set];
      context.globalState.update('devDarshan.favorites', ctrl.favorites);
      ctrl.pushState();
    }),
    vscode.commands.registerCommand('devDarshan.prevDeity', () => ctrl.stepDeity(-1)),
    vscode.commands.registerCommand('devDarshan.nextDeity', () => ctrl.stepDeity(1)),
    vscode.commands.registerCommand('devDarshan.previewFestival', () => ctrl.pickFestivalPreview()),
    vscode.commands.registerCommand('devDarshan.toggleSound', () => {
      ctrl.soundEnabled = !ctrl.soundEnabled;
      context.globalState.update('devDarshan.soundEnabled', ctrl.soundEnabled);
      vscode.window.setStatusBarMessage(`Dev Darshan sound: ${ctrl.soundEnabled ? 'On' : 'Muted'}`, 2500);
      ctrl.pushState();
      if (ctrl.soundEnabled && ctrl.view) ctrl.view.webview.postMessage({ type: 'previewChime' });
    }),
    vscode.commands.registerCommand('devDarshan.toggleMotion', () => {
      ctrl.reducedMotion = !ctrl.reducedMotion;
      context.globalState.update('devDarshan.reducedMotion', ctrl.reducedMotion);
      ctrl.syncGlobalMouseTracker();
      vscode.window.setStatusBarMessage(`Dev Darshan motion: ${ctrl.reducedMotion ? 'Calm' : 'On'}`, 2500);
      ctrl.pushState();
    }),
    vscode.commands.registerCommand('devDarshan.giveAashirvad', () => {
      if (ctrl.view) ctrl.view.webview.postMessage({ type: 'triggerAashirvad' });
      ctrl.triggerWindowBlessingGlow(ctrl.selectedDeityId);
    }),
    vscode.commands.registerCommand('devDarshan.sponsor', () => vscode.env.openExternal(vscode.Uri.parse(SPONSOR_URL))),
    vscode.window.onDidChangeWindowState(() => ctrl.syncGlobalMouseTracker()),
    vscode.window.onDidChangeActiveTextEditor(() => ctrl.postEditorEvent('editorChanged')),
    vscode.window.onDidChangeTextEditorSelection((e) => ctrl.postCursorTrack(e)),
    vscode.window.onDidChangeTextEditorVisibleRanges((e) => {
      if (!e || !e.textEditor || !e.visibleRanges || !e.visibleRanges[0]) return;
      ctrl.postCursorTrack({ textEditor: e.textEditor, selections: [{ active: e.visibleRanges[0].start }] });
    }),
    vscode.workspace.onDidSaveTextDocument(() => ctrl.postEditorEvent('fileSaved')),
    vscode.debug.onDidTerminateDebugSession(() => ctrl.postEditorEvent('editorChanged')),
    vscode.tasks.onDidEndTaskProcess((e) => {
      if (e && e.exitCode === 0) {
        if (ctrl.view && ctrl.view.visible) ctrl.postEditorEvent('buildSucceeded');
        else ctrl.triggerWindowBlessingGlow(ctrl.selectedDeityId);
      } else {
        ctrl.postEditorEvent('buildFailed');
      }
    }),
    vscode.workspace.onDidChangeConfiguration((e) => {
      if (e.affectsConfiguration('devDarshan.soundEnabled')) {
        ctrl.soundEnabled = vscode.workspace.getConfiguration('devDarshan').get('soundEnabled', false);
        ctrl.context.globalState.update('devDarshan.soundEnabled', ctrl.soundEnabled);
      }
      if (e.affectsConfiguration('devDarshan.reducedMotion')) {
        ctrl.reducedMotion = vscode.workspace.getConfiguration('devDarshan').get('reducedMotion', false);
        ctrl.context.globalState.update('devDarshan.reducedMotion', ctrl.reducedMotion);
      }
      if (e.affectsConfiguration('devDarshan.customMediaFolder')) ctrl.renderHtml();
      else if (e.affectsConfiguration('devDarshan')) {
        ctrl.syncGlobalMouseTracker();
        ctrl.pushState();
      }
    }),
  );

  const milestoneTimer = setInterval(() => {
    if (vscode.window.state.focused) ctrl.checkMilestones();
  }, 15000);
  context.subscriptions.push({ dispose: () => { clearInterval(milestoneTimer); ctrl.disposeGlow(); ctrl.stopGlobalMouseTracker(); } });
}

module.exports = { activate, deactivate: () => {}, findCustomDeityPhoto, resolveDeity3DAssets, resolveDeityGlb, resolveDeityPortraitPlate, resolveDeityDepthMap };
