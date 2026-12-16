// Motor da Cidade em Miniatura (estilo da tela Inspirações, ref. @lucassena DedXqrUxsBU), tirado dos Reels 14 e 21.
// Uso: depois de tempos.js, gsap, kit.js, three.cjs.js e do .js da(s) tela(s):
//   const Z = cidade({ ramo: 'farmacia'|'padaria'|'geral', placa: 'FARMÁCIA', telas: [[0, 'nome']], abas: [...], ini: () => [...],
//                      cont: 'rótulo', ultima: <índice da última linha antes da CTA> });
// e, dentro de K.inicia, Z.liga() antes das batidas e Z.quadro() no fim. Padaria: laranja, sem azul (caderno de marca).
const THREE = exports; // three.js 0.169 em script comum: módulo ES não abre em file://
function cidade(cfg) {
  const { w, linha: L, fimLinha, som, el, entra, sai } = K, F = K.F;
  const PAD = cfg.ramo === 'padaria';
  if (PAD) document.body.classList.add('pad');
  const COR = PAD ? {
    fundo: '#f8efe6', chao: '#fcf7f1', rua: '#f0e3d5', janela: '#f2d9c3', predios: ['#ffffff', '#fbf3ec', '#f6e9dd', '#f4e6d9'],
    loja: '#C2410C', toldo: '#F88818', balcao: '#EA580C', copa: '#f3c79f', tronco: '#dcc6b0', prat: '#f1e2d3',
    prod: ['#C2410C', '#EA580C', '#f6d2b0', '#ffffff', '#d98a4e', '#b5651d'], vidro: '#fde6cf', hemi: '#e9d5c2', placa: '#2B1408',
    roupas: ['#C2410C', '#EA580C', '#ffffff', '#F88818', '#d9b89a', '#8a5a3c', '#f1e2d3', '#5b3a24'], calcas: ['#3d2a1e', '#2B1408', '#5b4636', '#1f1510'],
  } : {
    fundo: '#eaf1f8', chao: '#f4f7fb', rua: '#e2e9f1', janela: '#cfe0f0', predios: ['#ffffff', '#f2f5f9', '#e9eff6', '#f7f2ee'],
    loja: '#2E6DB4', toldo: '#38C8F8', balcao: '#3898D8', copa: '#a9d9ec', tronco: '#c9d5e3', prat: '#dfe8f2',
    prod: ['#2E6DB4', '#38C8F8', '#ffffff', '#417ABC', '#9fc3e6'], vidro: '#bfe9fb', hemi: '#b9c9dc', placa: '#081330',
    roupas: ['#2E6DB4', '#38C8F8', '#ffffff', '#417ABC', '#9fb3c8', '#3898D8', '#cfd8e3', '#5b6b84'], calcas: ['#33415c', '#26324a', '#5b6b84', '#1b2a4a'],
  };
  const PELES = ['#f1c9a5', '#d9a27a', '#b97c55', '#8d5a3b', '#5e3a24', '#e8b48f'];

  // ---------- palco 3D ----------
  const R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  R.setPixelRatio(1); R.setSize(1080, 1920); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
  R.domElement.classList.add('deco'); document.body.prepend(R.domElement);
  const S = new THREE.Scene(); S.background = new THREE.Color(COR.fundo); S.fog = new THREE.Fog(COR.fundo, 55, 110);
  const C = new THREE.PerspectiveCamera(38, 1080 / 1920, .1, 300);
  S.add(new THREE.HemisphereLight('#ffffff', COR.hemi, 2.1));
  const sol = new THREE.DirectionalLight('#ffffff', 2.4); sol.position.set(-16, 30, 20); sol.castShadow = true;
  sol.shadow.mapSize.set(4096, 4096); Object.assign(sol.shadow.camera, { left: -34, right: 34, top: 34, bottom: -34, far: 90 });
  sol.shadow.bias = -.0004; sol.shadow.radius = 3; S.add(sol);
  const MAT = {}; const mat = c => MAT[c] || (MAT[c] = new THREE.MeshLambertMaterial({ color: c }));
  function bloco(w, h, d, m, x, y, z, pai = S) {
    const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof m === 'string' ? mat(m) : m);
    o.position.set(x, y + h / 2, z); o.castShadow = o.receiveShadow = true; pai.add(o); return o;
  }
  function cil(r, h, m, x, y, z, pai = S, seg = 18) {
    const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), typeof m === 'string' ? mat(m) : m);
    o.position.set(x, y + h / 2, z); o.castShadow = true; pai.add(o); return o;
  }
  let semente = cfg.semente || 11; const rnd = () => (semente = (semente * 16807) % 2147483647) / 2147483647;

  // chão, ruas, faixa de pedestre
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(260, 260), mat(COR.chao)); chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; S.add(chao);
  bloco(260, .02, 6.4, COR.rua, 0, 0, 9.4); bloco(6.4, .02, 260, COR.rua, 22, 0, 0); bloco(6.4, .02, 260, COR.rua, -22, 0, 0);
  for (let i = 0; i < 6; i++) bloco(.5, .03, 5.6, '#ffffff', 7 + i * .95, 0, 9.4);
  for (let x = -60; x <= 60; x += 4) bloco(2, .03, .14, '#ffffff', x, 0, 9.4);
  function predio(x, z, w, d, h) {
    bloco(w, h, d, COR.predios[Math.floor(rnd() * 4)], x, 0, z);
    for (let y = 1.4; y < h - .6; y += 1.5) { bloco(w * .86, .55, .06, COR.janela, x, y, z + d / 2 + .02); bloco(w * .86, .55, .06, COR.janela, x, y, z - d / 2 - .02); }
  }
  predio(-7.2, -2.6, 6, 6.2, 6.5); predio(7.2, -2.6, 6, 6.2, 8.2); predio(-13.2, -2.2, 5.4, 7, 10); predio(13.4, -2.4, 5.8, 6.6, 6);
  for (let x = -60; x <= 60; x += 7.5) { if (Math.abs(x) < 17) continue; predio(x, -3 - rnd() * 2, 6, 7, 5 + rnd() * 9); }
  for (let x = -60; x <= 60; x += 7.5) predio(x + rnd(), 36 + rnd() * 2, 6, 7, 4 + rnd() * 6);
  bloco(260, .02, 6.4, COR.rua, 0, 0, 26);
  for (let z = -40; z <= 60; z += 9) { if (z > -8 && z < 24) continue; predio(-30, z, 7, 7, 6 + rnd() * 8); predio(30, z, 7, 7, 6 + rnd() * 8); }
  for (let x = -40; x <= 40; x += 9) { if (Math.abs(x) < 6) continue; const a = new THREE.Group(); a.position.set(x + 3, 0, 6.6); S.add(a);
    bloco(.25, 1.2, .25, COR.tronco, 0, 0, 0, a); const c = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 0), mat(COR.copa)); c.position.y = 1.9; c.castShadow = true; a.add(c); }

  // ---------- a loja (casa de boneca: a fachada some para ver dentro) ----------
  const loja = new THREE.Group(); S.add(loja);
  bloco(8, .12, 5, '#fbfcfe', 0, 0, -2.5, loja);
  bloco(8, 3.6, .2, '#ffffff', 0, 0, -4.9, loja);
  bloco(.2, 3.6, 5, COR.loja, -3.9, 0, -2.5, loja); bloco(.2, 3.6, 5, COR.loja, 3.9, 0, -2.5, loja);
  const fachada = new THREE.Group(); loja.add(fachada); const transp = [];
  const mf = c => { const m = new THREE.MeshLambertMaterial({ color: c, transparent: true }); transp.push(m); return m; };
  bloco(8.4, .3, 5.4, mf(COR.loja), 0, 3.6, -2.5, fachada);
  bloco(.6, 2.8, .2, mf(COR.loja), -3.6, 0, 0, fachada); bloco(.6, 2.8, .2, mf(COR.loja), .9, 0, 0, fachada); bloco(1.0, 2.8, .2, mf(COR.loja), 3.3, 0, 0, fachada);
  bloco(4.1, .5, .2, mf(COR.loja), -1.25, 0, 0, fachada);
  const vidro = new THREE.MeshLambertMaterial({ color: COR.vidro, transparent: true, opacity: .55 }); transp.push(vidro);
  bloco(4.1, 2.3, .1, vidro, -1.25, .5, 0, fachada);
  bloco(1.6, 2.6, .16, mf(COR.placa), 2.0, 0, .02, fachada);
  bloco(8.4, .8, .24, mf('#ffffff'), 0, 2.8, 0, fachada);
  for (let i = 0; i < 10; i++) { const s = bloco(.84, .1, 1.3, mf(i % 2 ? COR.toldo : '#ffffff'), -3.78 + i * .84, 2.72, .62, fachada); s.rotation.x = .28; }
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 200; const g2 = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const placa = () => { g2.fillStyle = COR.placa; g2.fillRect(0, 0, 1024, 200); g2.fillStyle = '#fff'; g2.font = `800 ${cfg.placa.length > 9 ? 110 : 132}px Montserrat`; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillText(cfg.placa, 512, 108); tex.needsUpdate = true; };
  const mPl = new THREE.MeshBasicMaterial({ map: tex, transparent: true }); transp.push(mPl); const mPn = mf(COR.placa);
  bloco(5, 1, .3, [mPn, mPn, mPn, mPn, mPl, mPn], 0, 3.9, .1, fachada);
  // cartaz na vitrine (texto do vídeo)
  let cartazMat = null;
  if (cfg.cartaz) {
    const c2 = document.createElement('canvas'); c2.width = 600; c2.height = 800; const g = c2.getContext('2d');
    const t2 = new THREE.CanvasTexture(c2); t2.colorSpace = THREE.SRGBColorSpace;
    cartazMat = () => { g.fillStyle = '#fff'; g.fillRect(0, 0, 600, 800); g.fillStyle = COR.loja; g.fillRect(0, 0, 600, 130);
      g.fillStyle = '#fff'; g.font = '800 70px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(cfg.cartaz[0], 300, 70);
      g.fillStyle = COR.placa; cfg.cartaz.slice(1).forEach((l, i) => { g.font = `800 ${l.length > 8 ? 76 : 100}px Montserrat`; g.fillText(l, 300, 270 + i * 140); });
      t2.needsUpdate = true; };
    const m = new THREE.MeshBasicMaterial({ map: t2, transparent: true }); transp.push(m);
    const cz = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.0), m); cz.position.set(-1.25, 1.55, .09); fachada.add(cz);
  }
  // dentro: balcão e prateleiras (padaria: vitrine com pães e forno)
  bloco(5, 1.05, .9, '#ffffff', -.6, 0, -1.6, loja); bloco(5.1, .08, 1.0, COR.balcao, -.6, 1.05, -1.6, loja);
  for (let y of [.9, 1.8, 2.7]) { bloco(7, .08, .5, COR.prat, 0, y, -4.55, loja);
    for (let x = -3.2; x < 3.3; x += .42) if (rnd() > .25) {
      if (PAD) { const p = new THREE.Mesh(new THREE.SphereGeometry(.17, 12, 8), mat(['#d98a4e', '#b5651d', '#e8a96a', '#c47a3a'][Math.floor(rnd() * 4)])); p.scale.set(1.3, .7, 1); p.position.set(x, y + .17, -4.55); p.castShadow = true; loja.add(p); }
      else bloco(.3, .34 + rnd() * .2, .3, COR.prod[Math.floor(rnd() * COR.prod.length)], x, y + .08, -4.55, loja); } }
  if (PAD) { // vitrine de vidro com pães no balcão e um forno no fundo à direita
    const vv = new THREE.MeshLambertMaterial({ color: '#ffffff', transparent: true, opacity: .35 });
    bloco(2.2, .5, .7, vv, -2.0, 1.13, -1.6, loja);
    for (let i = 0; i < 6; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(.13, 12, 8), mat('#d98a4e')); p.scale.set(1.4, .7, 1); p.position.set(-2.8 + i * .3, 1.25, -1.6); loja.add(p); }
    bloco(1.4, 2.2, .9, '#3d2a1e', 3.0, 0, -4.2, loja); bloco(1.0, .5, .05, '#EA580C', 3.0, 1.2, -3.74, loja);
  }

  // ---------- bonequinhos ----------
  function boneco(roupa, pele, calca = COR.calcas[0], cabelo = '#2b2320') {
    const g = new THREE.Group(); S.add(g);
    const membro = (x, y, h, c, w = .22) => { const p = new THREE.Group(); p.position.set(x, y, 0); const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, .24), mat(c)); m.position.y = -h / 2; m.castShadow = true; p.add(m); g.add(p); return p; };
    const pe = membro(-.14, .8, .8, calca), pd = membro(.14, .8, .8, calca);
    bloco(.64, .72, .38, roupa, 0, .78, 0, g);
    const be = membro(-.41, 1.46, .64, roupa, .16), bd = membro(.41, 1.46, .64, roupa, .16);
    const cab = new THREE.Mesh(new THREE.CylinderGeometry(.22, .22, .38, 18), mat(pele)); cab.position.y = 1.72; cab.castShadow = true; g.add(cab);
    const cb = new THREE.Mesh(new THREE.CylinderGeometry(.235, .235, .12, 18), mat(cabelo)); cb.position.y = 1.93; g.add(cb);
    g.userData = { pe, pd, be, bd }; return g;
  }
  function pose(g, fase, amp) { const a = Math.sin(fase) * amp, u = g.userData; u.pe.rotation.x = a; u.pd.rotation.x = -a; u.be.rotation.x = -a * .8; u.bd.rotation.x = a * .8; }
  const multidao = [];
  for (let i = 0; i < (cfg.multidao ?? 70); i++) {
    const raia = [5.0, 5.7, 13.0, 13.7][i % 4], dir = (i % 4) % 2 ? 1 : -1;
    multidao.push({ g: boneco(COR.roupas[i % 8], PELES[i % 6], COR.calcas[i % 4], i % 5 ? '#2b2320' : '#6b4a33'), z: raia + (rnd() - .5) * .3, dir, v: 1.1 + rnd() * .5, x0: rnd() * 90 });
  }
  function caminho(p, d) {
    for (let i = 1; i < p.length; i++) { const [ax, az] = p[i - 1], [bx, bz] = p[i], s = Math.hypot(bx - ax, bz - az);
      if (d <= s || i === p.length - 1) { const k = s ? Math.min(1, d / s) : 1; return [ax + (bx - ax) * k, az + (bz - az) * k, Math.atan2(bx - ax, bz - az)]; } d -= s; }
  }
  const comp = p => p.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0);
  const atores = [];
  // trecho: [t0, velocidade, caminho [[x,z],...], rotação ao parar]; o boneco anda quando o tempo passa de t0
  function ator(g, trechos) { const a = { g, trechos }; atores.push(a); return a; }
  const LONGE = [[-80, 40], [-80, 40]];
  const novo = (k, o = {}) => boneco(o.roupa || COR.roupas[k % 8], PELES[k % 6], COR.calcas[k % 4], k % 3 ? '#2b2320' : '#6b4a33');
  const atend = boneco(PAD ? '#ffffff' : '#ffffff', PELES[2], PAD ? '#C2410C' : '#2E6DB4'); atend.position.set(.55, 0, -2.6);
  if (PAD) { const touca = cil(.24, .18, '#ffffff', 0, 1.95, 0, atend); }

  // notebook com a(s) tela(s) real(is) no balcão
  const note = new THREE.Group(); note.position.set(-1.7, 1.13, -1.55); loja.add(note);
  bloco(1.36, .06, .95, '#cfd8e3', 0, 0, 0, note);
  const TEX = {}; (cfg.telas || []).forEach(([, n]) => { if (!TEX[n]) { const t = new THREE.TextureLoader().load(TELAS[n], () => tl && quadro()); t.colorSpace = THREE.SRGBColorSpace; TEX[n] = t; } });
  const tela = new THREE.Group(); tela.position.set(0, .06, -.45); note.add(tela);
  bloco(1.36, 1.02, .05, '#26324a', 0, 0, 0, tela);
  const vis = new THREE.Mesh(new THREE.PlaneGeometry(1.26, .96), new THREE.MeshBasicMaterial({ color: '#ffffff' })); vis.position.set(0, .51, .03); tela.add(vis); tela.rotation.x = -.22;
  // caixa com leitor no balcão
  const scan = new THREE.Group(); scan.position.set(.55, 1.13, -1.45); loja.add(scan);
  bloco(.62, .12, .5, '#e8eef5', 0, 0, 0, scan); bloco(.62, .03, .06, new THREE.MeshBasicMaterial({ color: PAD ? '#F88818' : '#38C8F8' }), 0, .12, -.2, scan);
  const est = { note: 0, opFachada: 1 };

  // ---------- câmera ----------
  const cam = { px: 26, py: 55, pz: 60, tx: 0, ty: 0, tz: 4 };
  const voa = (t, d, p, a, ease = 'power2.inOut') => tl.to(cam, { px: p[0], py: p[1], pz: p[2], tx: a[0], ty: a[1], tz: a[2], duration: d, ease }, t);

  // ---------- HUD ----------
  const hud = el('body', `<div class="hud" id="hud"><div class="tabs" id="tabs"></div>
    <div class="cont" id="cont"><div class="v" id="cv">0</div><div class="r" id="cr">${cfg.cont || ''}</div></div>
    <div class="ilus">ilustrativo</div><div id="notas"></div><div class="leg" id="leg"></div><div id="etapas"></div></div>`);
  el('body', `<div class="flash deco" id="flash"></div>`);
  el('body', `<div class="topo-cta deco" id="topo"></div>`); el('body', `<div class="base-cta deco" id="base"></div>`);
  el('body', `<div class="abs" id="cta" style="inset:0"></div>`);
  const tabs = document.getElementById('tabs'); cfg.abas.forEach(() => tabs.append(document.createElement('div')));
  const notas = [];
  function nota(txt, ancora, t0, t1, o = {}) {
    const box = el('#notas', `<div class="nota ${o.cls || ''}">${txt}</div>`), fio = el('#notas', `<div class="fio deco"></div>`), pt = el('#notas', `<div class="ponto deco"></div>`);
    const n = { box, fio, pt, ancora, dx: o.dx ?? 0, dy: o.dy ?? -190 }; notas.push(n);
    tl.fromTo([box, fio, pt], { opacity: 0 }, { opacity: 1, duration: .25 }, t0);
    tl.to([box, fio, pt], { opacity: 0, duration: .2 }, t1); som(o.som || 'pop', t0 + .02); return n;
  }
  const v3 = new THREE.Vector3();
  function tela2d(a) { const p = typeof a === 'function' ? a() : a; v3.set(...p).project(C); return [(v3.x + 1) / 2 * 1080, (1 - v3.y) / 2 * 1920]; }
  // legenda em pílula escura, até 3 palavras por vez, cada palavra acende quando é dita
  function legenda() {
    const leg = document.getElementById('leg'), U = cfg.ultima;
    for (let i = 0; i <= U; i++) {
      const tok = F[i].txt.split(/\s+/), P = F[i].p; let grupo = [];
      const fecha = fim => { if (!grupo.length) return;
        const g = grupo, d = el(leg, `<div class="abs" style="left:0;right:0;top:0"><span class="caixa">${g.map(([s]) => `<span class="w2">${s}</span>`).join(' ')}</span></div>`);
        const ws = d.querySelectorAll('.w2'), a = g[0][1] - .06;
        tl.set(d, { opacity: 0 }, 0).fromTo(d, { opacity: 0, scale: .92 }, { opacity: 1, scale: 1, duration: .12 }, a).set(d, { opacity: 0 }, fim);
        g.forEach(([, t], k) => tl.to(ws[k], { color: '#ffffff', duration: .08 }, t)); grupo = []; };
      // os tempos casam pela palavra: o edge-tts junta "Em 2027" num só token
      let q = 0;
      tok.forEach((s, k) => {
        const n = K.norm(s); let t = P[Math.min(q, P.length - 1)][1];
        for (let j = q; j < P.length; j++) { const pk = K.norm(P[j][0]); if (pk.startsWith(n) || n.startsWith(pk) || pk.includes(n)) { t = P[j][1]; q = pk.length > n.length + 1 ? j : j + 1; break; } }
        grupo.push([s, t]);
        if (grupo.length === 3 || /[,.:?]$/.test(s)) fecha(k + 1 < tok.length ? (P[Math.min(q, P.length - 1)][1] - .04) : (i < U ? L(i + 1) - .02 : fimLinha(i) + .3));
      });
      fecha(fimLinha(i) + .2);
    }
  }
  const FASES = []; const CONT = { n: 0 };
  // contador: troca o valor e o rótulo na hora t
  const troca = (t, v, r) => { tl.to('#cont', { opacity: .3, duration: .12 }, t).to('#cont', { opacity: 1, duration: .2 }, t + .12); som('fs721514', t + .1); FASES.push([t + .12, v, r]); };
  const sobe = (de, ate, t, d, sons = 5) => { tl.fromTo(CONT, { n: de }, { n: ate, duration: d, ease: 'power1.out', immediateRender: false }, t); for (let k = 0; k < sons; k++) som('fs384187', t + .1 + k * d / sons, -21); };
  let fmt = n => Math.round(n).toLocaleString('pt-BR');
  const extras = [];

  function quadro() {
    const t = tl.time();
    C.position.set(cam.px + Math.sin(t * .35) * .25, cam.py, cam.pz); C.lookAt(cam.tx, cam.ty, cam.tz);
    multidao.forEach(p => { const d = p.x0 + p.v * t, x = ((p.dir * d % 90) + 135) % 90 - 45; p.g.position.set(x, 0, p.z); p.g.rotation.y = p.dir * Math.PI / 2; pose(p.g, d * 4.2, .55); });
    atores.forEach(a => { let tr = a.trechos[0]; for (const q of a.trechos) if (t >= q[0]) tr = q;
      const [t0, v, c2, rot] = tr, L2 = comp(c2), d = Math.max(0, Math.min(L2, (t - t0) * v)), [x, z, ang] = caminho(c2, d);
      a.g.position.set(x, 0, z); const anda = t > t0 && d < L2; a.g.rotation.y = anda || rot == null ? ang : rot; pose(a.g, d * 4.2, anda ? .55 : 0); });
    transp.forEach(m => { m.opacity = (m === vidro ? .55 : 1) * est.opFachada; }); fachada.visible = est.opFachada > .02;
    note.visible = est.note > .01; note.scale.setScalar(Math.max(.01, est.note));
    let tn = null; (cfg.telas || []).forEach(([a, n]) => { if (t >= a) tn = n; });
    if (tn && vis.material.map !== TEX[tn]) { vis.material.map = TEX[tn]; vis.material.needsUpdate = true; }
    extras.forEach(f => f(t));
    R.render(S, C);
    let fv = fmt(CONT.n), fr = cfg.cont || '';
    FASES.forEach(([a, v, r]) => { if (t >= a) { fv = v ?? fmt(CONT.n); fr = r; } }); // v null: volta a mostrar a contagem, com outro rótulo
    document.getElementById('cv').textContent = fv; document.getElementById('cr').textContent = fr;
    const ini = cfg.ini(); let k = -1; ini.forEach((a, i) => { if (t >= a - .05) k = i; });
    [...tabs.children].forEach((d, i) => { d.className = 'tab' + (i < k ? ' feito' : i === k ? ' ativo' : ''); d.textContent = i === k ? cfg.abas[i] : String(i + 1); });
    notas.forEach(n => { const [ax, ay] = tela2d(n.ancora); const bw = n.box.offsetWidth;
      const bx = Math.max(150, Math.min(910 - bw, ax + n.dx - bw / 2)), by = Math.max(470, Math.min(1170, ay + n.dy));
      n.box.style.transform = `translate(${bx}px,${by}px)`;
      const fx = bx + bw / 2, fy = by + 76, dx = ax - fx, dy = ay - fy;
      n.fio.style.width = Math.hypot(dx, dy) + 'px'; n.fio.style.transform = `translate(${fx}px,${fy}px) rotate(${Math.atan2(dy, dx)}rad)`; n.pt.style.transform = `translate(${ax}px,${ay}px)`; });
  }
  // liga o quadro à timeline, a legenda, a placa, as etapas grandes e o fim (CTA) com a cidade de volta
  function liga() {
    tl.eventCallback('onUpdate', quadro); legenda(); placa(); if (cartazMat) cartazMat();
    cfg.abas.forEach((nome, i) => { const a = cfg.ini()[i];
      const e = el('#etapas', `<div class="etapa"><div class="n">${i + 1}</div><div class="p">${nome}</div></div>`);
      entra(e, Math.max(0, a - .05), { y: 60, scale: .9 }, .4); sai(e, a + 1.5); som('impact', a + .05, i ? -17 : -15); });
    const fim = cfg.ultima + 1;
    tl.to('#hud .tabs, #cont, #hud .ilus', { opacity: 0, duration: .3 }, L(fim) - .3);
    tl.to(est, { opFachada: 1, note: 0, duration: .5 }, L(fim) - .3);
    tl.to(['#topo', '#base'], { opacity: 1, duration: .5 }, L(fim) - .2);
  }
  // abre a loja por dentro com um clarão (a fachada some)
  function abre(t) {
    tl.fromTo('#flash', { opacity: 0 }, { opacity: .95, duration: .18 }, t - .2).to('#flash', { opacity: 0, duration: .45 }, t + .02); som('fs-339521-vhs-rewind-forward-and-eject', t - .3, -22);
    tl.set(est, { opFachada: 0 }, t - .02);
  }
  const mostraNote = t => { tl.fromTo(est, { note: 0 }, { note: 1, duration: .45, ease: 'back.out(1.6)', immediateRender: false }, t); som('kenney-interface-maximize-005', t + .1); };
  // moto de entrega (para Reels de entregas)
  function moto(cor) {
    const g = new THREE.Group(); S.add(g);
    bloco(.5, .35, 1.5, cor, 0, .35, 0, g); bloco(.42, .5, .5, '#ffffff', 0, .7, -.45, g);
    [-.55, .55].forEach(z => { const r = new THREE.Mesh(new THREE.TorusGeometry(.26, .09, 8, 16), mat('#26324a')); r.rotation.y = Math.PI / 2; r.position.set(0, .3, z); g.add(r); });
    const p = boneco(cor, PELES[3], COR.calcas[0]); S.remove(p); p.position.set(0, .2, .1); p.scale.setScalar(.95); g.add(p);
    const cap = cil(.25, .3, '#ffffff', 0, 1.86, 0, p); return g;
  }
  // roteiro-padrão de 7 linhas: 0 gancho na rua, 1 fachada, 2-4 as três abas dentro da loja no notebook, 5 CTA, 6 fala/link.
  // o = { clientes: n, notas: [[linha, 'palavra', 'texto', 'ok'|'alerta'|'', ancora?]], cont: (t)=>{}, cta: 'html' }
  function padrao(o) {
    liga();
    voa(0, 2.6, [12, 11, 16], [2.2, .8, 2.4], 'power3.inOut'); som('whoosh', .1);
    for (let k = 0; k < (o.clientes ?? 6); k++)
      ator(novo(k + 3), [[.2 + k * .25, 3.2, [[1.9, 7.5 + k * .8], [1.9, .6], [-2.6 + k * .75, -.5 - (k % 2) * .45]], Math.PI], [L(2) - .1, 1, LONGE]]);
    voa(L(1) - .2, 1.6, [4, 10, 17], [0, 1.4, -.5]);
    abre(L(2)); voa(L(2) - .02, 1.1, [-1.3, 4.4, 5.8], [-1.6, 1.55, -1.8]); mostraNote(L(2) + .3);
    voa(L(3) - .2, 1.6, [-1.5, 3.4, 3.6], [-1.65, 1.55, -1.9], 'sine.inOut');
    voa(L(4) - .1, 1.6, [-1.5, 3.0, 3.0], [-1.65, 1.55, -1.9], 'sine.inOut');
    const fim = cfg.ultima + 1;
    tl.fromTo('#flash', { opacity: 0 }, { opacity: .95, duration: .15 }, L(fim) - .4).to('#flash', { opacity: 0, duration: .4 }, L(fim) - .2);
    tl.set(cam, { px: 12, py: 21, pz: 30, tx: 1, ty: 1.6, tz: -1 }, L(fim) - .25); voa(L(fim) - .2, 1.7, [9, 17, 24], [1, 1.6, -1]); som('whoosh', L(fim) - .3);
    voa(L(fim) + 1.5, K.dur() - L(fim) - 1.5, [8, 16, 22], [1, 1.6, -1], 'sine.inOut');
    const porLinha = {};
    (o.notas || []).forEach(([i, pal, txt, cls, anc]) => {
      const k = porLinha[i] = (porLinha[i] ?? -1) + 1, dentro = i >= 2;
      const a = anc || (dentro ? [-2.0 + (k % 3) * .3, 1.75, -2.0] : [-1.25 + k * .9, 1.0, 0]);
      nota(txt, a, w(i, pal) - .12, L(i + 1) - .2, { cls, dx: dentro ? [-130, 130, 0][k % 3] : [-170, 170, 0][k % 3], dy: dentro ? -330 + k * 110 : -90 - k * 120,
        som: cls === 'alerta' ? 'kenney-interface-bong-001' : cls === 'ok' ? 'fs209578' : 'kenney-interface-select-001' });
    });
    if (o.cont) o.cont();
    // tela larga e baixa fica ilegível no notebook: a mesma tela real aparece ampliada num cartão embaixo
    const T = cfg.telas || [];
    T.forEach(([a, n], j) => {
      const ini = Math.max(a, L(2)) + .9, fimT = Math.min(j + 1 < T.length ? T[j + 1][0] : L(fim), L(fim)) - .3;
      if (fimT - ini < 1 || !(o.zoom || []).includes(n)) return;
      const c = el('body', `<div class="abs zoomtela"><img src="../_motor/obj/${n}.png"></div>`);
      tl.fromTo(c, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: .3, ease: 'power2.out' }, ini).to(c, { opacity: 0, duration: .2 }, fimT);
      som('kenney-interface-maximize-005', ini + .05, -20);
    });
    K.cta('#cta', fim, o.cta, { claro: true, y: 370, fs: 66 });
  }
  // ---------- ação presa à fala (regra 4.1 de regras-producao-reels.md; modelo: Reels 35) ----------
  const V = (x, y, z) => new THREE.Vector3(x, y, z), P = v => () => v;
  const E = { noite: 0, trk: 0 };
  // trilha(obj, [[t0, dur, de(), para(), altura, visível depois]]): o objeto voa em arco; tudo sai do tempo (render igual)
  const trilhas = [];
  const trilha = (o, segs, antes = false) => { trilhas.push({ o, segs, antes }); return o; };
  let segueFn = null; const segue = f => { segueFn = f; };
  const CEU = new THREE.Color(COR.fundo); let CEU2 = new THREE.Color(PAD ? '#f1d9c4' : '#c2d2e8');
  const luzes = [];
  const brilho = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.35, 'rgba(190,240,255,.55)'); r.addColorStop(1, 'rgba(190,240,255,0)');
    g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
  const luz = (pai, x, y, z, s) => { const m = new THREE.SpriteMaterial({ map: brilho, color: PAD ? '#ffe9d6' : '#dff7ff', transparent: true, depthWrite: false });
    const sp = new THREE.Sprite(m); sp.position.set(x, y, z); sp.scale.setScalar(s); pai.add(sp); luzes.push(m); return sp; };
  const postes = () => [-12, -3.5, 8, 16].forEach(x => { cil(.07, 2.7, PAD ? '#dcc6b0' : '#c9d5e3', x, 0, 6.3);
    const b = new THREE.Mesh(new THREE.SphereGeometry(.17, 12, 8), new THREE.MeshBasicMaterial({ color: '#ffffff' })); b.position.set(x, 2.8, 6.3); S.add(b); luz(S, x, 2.8, 6.3, 2.4); });
  extras.push(t => {
    S.updateMatrixWorld(true);
    trilhas.forEach(({ o, segs, antes }) => {
      let s = null; segs.forEach(q => { if (t >= q[0]) s = q; });
      if (!s) { o.visible = antes; if (antes) o.position.copy(segs[0][2]().clone()); return; }
      const [t0, d, de, para, h = .6, fica = true] = s, k = Math.min(1, (t - t0) / Math.max(d, .001)), e = k < 1 ? 1 - Math.pow(1 - k, 3) : 1;
      o.visible = k < 1 || fica; o.position.copy(de().clone().lerp(para(), e)); o.position.y += Math.sin(Math.PI * e) * h;
    });
    S.background.copy(CEU).lerp(CEU2, E.noite); S.fog.color.copy(S.background); luzes.forEach(m => m.opacity = E.noite * .95);
    if (E.trk > 0 && segueFn) { const [p, a] = segueFn(t); C.position.lerp(p, E.trk); C.lookAt(V(cam.tx, cam.ty, cam.tz).lerp(a, E.trk)); }
  });
  const flash = (t, f = .9) => tl.fromTo('#flash', { opacity: 0 }, { opacity: f, duration: .12 }, t - .12).to('#flash', { opacity: 0, duration: .35 }, t);
  const mao = b => () => b.localToWorld(V(.3, .95, .34)), costas = b => () => b.localToWorld(V(0, 1.15, -.42));
  // objetos do tema
  const grupo = () => { const g = new THREE.Group(); S.add(g); return g; };
  const OK = PAD ? '#EA580C' : '#38C8F8', VM = '#C8202C';
  const obj = {
    dinheiro: () => { const g = grupo(); for (let i = 0; i < 3; i++) { bloco(.3, .025, .15, PAD ? '#fff4ea' : '#eef9ff', 0, i * .03, 0, g); bloco(.08, .028, .15, OK, -.08, i * .03, 0, g); } return g; },
    moeda: () => { const g = grupo(); cil(.075, .025, '#d3dbe5', 0, 0, 0, g); return g; },
    cartao: () => { const g = grupo(); bloco(.24, .02, .15, PAD ? '#C2410C' : '#2E6DB4', 0, 0, 0, g); bloco(.24, .022, .035, '#ffffff', 0, 0, -.03, g); return g; },
    sacola: (cor = OK) => { const g = grupo(); bloco(.26, .3, .2, PAD ? '#f6e3cf' : '#ffffff', 0, 0, 0, g); bloco(.27, .06, .21, cor, 0, .2, 0, g);
      const a = new THREE.Mesh(new THREE.TorusGeometry(.07, .015, 6, 12, Math.PI), mat(PAD ? '#C2410C' : '#2E6DB4')); a.position.y = .3; g.add(a); return g; },
    // papel (comprovante, relatório): devolve o grupo; g.userData.faixa é o material da faixa que muda de cor
    papel: (cor = '#c9d5e3') => { const g = grupo(); bloco(.3, .015, .32, '#ffffff', 0, 0, 0, g); const m = new THREE.MeshLambertMaterial({ color: cor });
      bloco(.3, .02, .08, m, 0, .005, -.1, g); bloco(.2, .02, .025, '#c9d5e3', 0, .005, .02, g); bloco(.14, .02, .025, '#c9d5e3', -.03, .005, .08, g); g.userData.faixa = m; return g; },
    caixinha: (cor, w = .3, h = .4, d = .24) => { const g = grupo(); bloco(w, h, d, '#ffffff', 0, 0, 0, g); bloco(w + .01, h * .3, d + .01, cor, 0, h * .55, 0, g); return g; },
    cadeado: () => { const g = grupo(); const m = new THREE.MeshLambertMaterial({ color: VM }); bloco(.32, .26, .12, m, 0, 0, 0, g);
      const a = new THREE.Mesh(new THREE.TorusGeometry(.1, .028, 8, 20, Math.PI), m); a.position.y = .26; g.add(a); bloco(.05, .1, .13, '#ffffff', 0, .06, 0, g); g.userData.cor = m; return g; },
  };
  const cor = (m, c, t, d = .2) => { const k = new THREE.Color(c); tl.to(m.color, { r: k.r, g: k.g, b: k.b, duration: d }, t); };
  const pop = (o, t, s = 1, d = .3) => { o.scale.setScalar(.001); tl.fromTo(o.scale, { x: .001, y: .001, z: .001 }, { x: s, y: s, z: s, duration: d, ease: 'back.out(2.2)', immediateRender: false }, t); };
  const some = (o, t, d = .2) => tl.to(o.scale, { x: .001, y: .001, z: .001, duration: d, ease: 'power2.in' }, t);
  // cartão com a tela real ampliada, embaixo do notebook (telas largas)
  const zoom = (n, ini, fim2) => { const c = el('body', `<div class="abs zoomtela"><img src="../_motor/obj/${n}.png"></div>`);
    tl.fromTo(c, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: .3, ease: 'power2.out' }, ini).to(c, { opacity: 0, duration: .2 }, fim2); som('kenney-interface-maximize-005', ini + .05, -20); };
  // CTA de volta à cidade (seção 3.1)
  const fecha = (html, alvo = [1.5, 1.6, 0]) => { const f = cfg.ultima + 1;
    flash(L(f) - .2); tl.set(cam, { px: 12, py: 21, pz: 30, tx: alvo[0], ty: alvo[1], tz: alvo[2] }, L(f) - .25);
    voa(L(f) - .2, 1.7, [9, 17, 24], alvo); som('whoosh', L(f) - .3);
    voa(L(f) + 1.5, K.dur() - L(f) - 1.5, [8, 16, 22], alvo, 'sine.inOut');
    K.cta('#cta', f, html, { claro: true, y: 370, fs: 66 }); };
  return { THREE, S, C, R, COR, PAD, bloco, cil, mat, rnd, boneco, novo, ator, LONGE, atend, loja, fachada, note, scan, est, cam, voa, nota, tela2d,
    troca, sobe, FASES, CONT, set fmt(f) { fmt = f; }, extras, quadro, liga, abre, mostraNote, moto, PELES, padrao,
    V, P, E, trilha, segue, luz, postes, set ceu(c) { CEU2 = new THREE.Color(c); }, flash, mao, costas, obj, cor, pop, some, zoom, fecha, OK, VM };
}
