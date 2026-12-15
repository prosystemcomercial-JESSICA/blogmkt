// Motor comum dos 12 Reels. Cada palavra entra no tempo da narração (tempos.js, gerado por narrar.py),
// e cada efeito sonoro nasce do evento visual que o provoca (window.SFX, lido por montar.js).
var tl;
window.SFX = [];
const K = (() => {
  const F = window.FALA, $ = s => (typeof s === 'string' ? document.querySelector(s) : s);
  const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const linha = i => F[i].t;
  const fimLinha = i => F[i].p[F[i].p.length - 1][2];
  const dur = () => fimLinha(F.length - 1) + 1.2;
  // início da n-ésima palavra da linha i que começa com `pal`
  function w(i, pal, n = 1) {
    const k = norm(pal); let c = 0;
    for (const p of F[i].p) if (norm(p[0]).startsWith(k) && ++c === n) return p[1];
    throw new Error(`"${pal}" não está na linha ${i}: ${F[i].txt}`);
  }
  const fimW = (i, pal, n = 1) => { const t = w(i, pal, n); return F[i].p.find(p => p[1] === t)[2]; };
  const som = (tipo, t, pico) => { if (t >= 0) SFX.push({ tipo, t: +t.toFixed(3), ...(pico != null && { pico }) }); };

  // Texto: cada palavra vira um <span class="w">. "30|trinta" mostra 30 e casa com a palavra falada "trinta".
  function texto(pai, html, o = {}) {
    const e = document.createElement('div');
    e.className = 't ' + (o.cls || ''); e.innerHTML = html;
    const st = { top: o.y + 'px' };
    if (o.x != null) st.left = o.x + 'px'; if (o.w) st.width = o.w + 'px'; if (o.fs) st.fontSize = o.fs + 'px';
    if (o.cor) st.color = o.cor; if (o.peso) st.fontWeight = o.peso; if (o.lh) st.lineHeight = o.lh;
    Object.assign(e.style, st); if (o.id) e.id = o.id;
    const parte = n => [...n.childNodes].forEach(c => {
      if (c.nodeType !== 3) return parte(c);
      const frag = document.createDocumentFragment();
      c.textContent.split(/(\s+)/).forEach(p => {
        if (!p) return;
        if (/^\s+$/.test(p)) return frag.append(document.createTextNode(' '));
        const [ver, ouve] = p.split('|'), s = document.createElement('span');
        s.className = 'w'; s.textContent = ver; s.dataset.k = norm(ouve || ver); frag.append(s);
      });
      c.replaceWith(frag);
    });
    parte(e);
    e.querySelectorAll('mark').forEach(m => { const i = document.createElement('i'); i.className = 'deco'; m.prepend(i); });
    $(pai).append(e); return e;
  }

  const EFEITO = {
    sobe: (s, t) => tl.fromTo(s, { opacity: 0, y: 46, filter: 'blur(8px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: .34, ease: 'back.out(1.6)' }, t),
    desfoca: (s, t) => tl.fromTo(s, { opacity: 0, scale: 1.12, filter: 'blur(16px)' }, { opacity: 1, scale: 1, filter: 'blur(0px)', duration: .42, ease: 'power2.out' }, t),
    pop: (s, t) => tl.fromTo(s, { opacity: 0, scale: .2 }, { opacity: 1, scale: 1, duration: .36, ease: 'back.out(2.2)' }, t),
    lado: (s, t) => tl.fromTo(s, { opacity: 0, x: 60, filter: 'blur(10px)' }, { opacity: 1, x: 0, filter: 'blur(0px)', duration: .3, ease: 'power3.out' }, t),
    digita: (s, t, d) => {
      const txt = s.textContent; s.textContent = '';
      const ls = [...txt].map(c => { const l = document.createElement('span'); l.textContent = c; s.append(l); return l; });
      tl.set(s, { opacity: 1 }, 0);
      tl.fromTo(ls, { opacity: 0 }, { opacity: 1, duration: .01, stagger: Math.min(.06, Math.max(d, .12) / ls.length) }, t);
    },
    cai: (s, t) => {
      const txt = s.textContent; s.textContent = '';
      const ls = [...txt].map(c => { const l = document.createElement('span'); l.style.display = 'inline-block'; l.textContent = c; s.append(l); return l; });
      tl.fromTo(ls, { opacity: 0, y: -80, rotation: i => (i % 2 ? 14 : -12), filter: 'blur(8px)' }, { opacity: 1, y: 0, rotation: 0, filter: 'blur(0px)', duration: .42, ease: 'bounce.out', stagger: .03 }, t);
    },
  };
  // Faz as palavras de `e` entrarem quando são faladas na linha i.
  function fala(e, i, o = {}) {
    const P = F[i].p, ws = [...$(e).querySelectorAll('.w')];
    let j = 0, ant = o.t0 != null ? o.t0 : P[0][1];
    const marcas = new Set();
    ws.forEach(s => {
      let t = null, d = .2;
      for (let q = j; q < P.length; q++) {
        const pk = norm(P[q][0]);
        if (pk && (pk.startsWith(s.dataset.k) || s.dataset.k.startsWith(pk))) { t = P[q][1]; d = P[q][2] - P[q][1]; j = q + (pk.length > s.dataset.k.length + 1 ? 0 : 1); break; }
      }
      if (t == null || t < ant) t = ant + .07;
      ant = t; s.dataset.t = t;
      (EFEITO[o.efeito || 'sobe'])(s, t + (o.adianta || 0), d);
      const m = s.closest('mark');
      if (m && !marcas.has(m)) {
        marcas.add(m);
        tl.fromTo(m.querySelector('i'), { scaleX: 0 }, { scaleX: 1, duration: .26, ease: 'power3.out' }, t + .04);
        if (o.marcaCor) tl.fromTo(m, { color: 'inherit' }, { color: o.marcaCor, duration: .1 }, t + .1);
        som('tick', t + .04);
      }
    });
    if (o.som) som(o.som, ws.length ? +ws[0].dataset.t : 0);
    return e;
  }
  const quando = s => +$(s).querySelector('.w').dataset.t;

  const sai = (s, t, para = {}, d = .26) => tl.to(s, { opacity: 0, y: -20, filter: 'blur(12px)', duration: d, ease: 'power2.in', ...para }, t);
  const entra = (s, t, de = {}, d = .45, ease = 'back.out(1.5)') =>
    tl.fromTo(s, { opacity: 0, y: 80, scale: .88, filter: 'blur(14px)', ...de }, { opacity: 1, x: 0, y: 0, scale: 1, rotation: 0, filter: 'blur(0px)', duration: d, ease }, t);
  const cena = (s, a, b) => { tl.set(s, { visibility: 'visible' }, a); if (b != null) tl.set(s, { visibility: 'hidden' }, b); };
  const camera = (s, a, b, de = 1, ate = 1.05) => tl.fromTo(s, { scale: de }, { scale: ate, duration: b - a, ease: 'none' }, a);
  const gira = (s, a, b, de, ate) => tl.fromTo(s, { rotation: de }, { rotation: ate, duration: b - a, ease: 'none' }, a);
  function conta(e, de, ate, t, d, fmt) {
    const v = { n: de }, el = $(e);
    el.textContent = fmt(de);
    tl.to(v, { n: ate, duration: d, ease: 'power2.out', onUpdate: () => { el.textContent = fmt(v.n); } }, t);
  }
  const brl = n => 'R$ ' + n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  function el(pai, html) { const d = document.createElement('div'); d.innerHTML = html.trim(); const n = d.firstChild; $(pai).append(n); return n; }
  // Fundo do rodízio com textura fina (grão + diagonais), sempre atrás de tudo
  const fundo = (pai, tipo, extra = '') => el(pai, `<div class="abs deco f-${tipo}" style="inset:0;${extra}"><div class="grao${/claro|creme/.test(tipo) ? ' papel' : ''}"></div>${/claro|creme/.test(tipo) ? '' : '<div class="diag"></div>'}</div>`);
  const losango = (pai, x, y, s, cls = '') => el(pai, `<div class="los deco ${cls}" style="left:${x}px;top:${y}px;width:${s}px;height:${s}px"></div>`);

  // CTA integrada (seção 3.1): pergunta da linha i (com a voz), pílula e "Link na bio" na linha i+1.
  function cta(pai, i, html, o = {}) {
    const claro = !!o.claro, padaria = !!o.padaria;
    const logo = el(pai, `<img data-check src="../_motor/logo-${claro ? 'dark' : 'light'}.png" style="position:absolute;left:290px;top:${o.logoY || 240}px;width:500px">`);
    entra(logo, linha(i) - .1, { y: 30 }, .4);
    const q = texto(pai, html, { y: o.y || 360, cls: 'c' + (claro ? '' : ' claro'), fs: o.fs || 72, cor: claro ? (padaria ? 'var(--tinta)' : 'var(--noite)') : '#fff', lh: 1.12 });
    fala(q, i, { efeito: o.efeito || 'sobe', marcaCor: 'var(--noite)' });
    const tp = w(i + 1, 'fale') - .08;
    const pil = el(pai, `<div class="pilula cta-pil${padaria && !claro ? ' branca' : ''}"${padaria && claro ? ' style="color:var(--tinta)"' : ''}>Fale com um especialista<i class="brilho deco"></i></div>`);
    entra(pil, tp, { y: 70, scale: .85 }, .45); som('pop', tp + .05, -15);
    tl.to(pil, { scale: 1.035, duration: .38, yoyo: true, repeat: 3, ease: 'sine.inOut' }, tp + .9);
    tl.fromTo(pil.querySelector('.brilho'), { x: 0 }, { x: 1150, duration: .8, ease: 'power2.inOut' }, tp + .5);
    const bio = el(pai, `<div class="cta-bio" style="color:${claro ? (padaria ? 'var(--tinta)' : 'var(--noite)') : '#fff'}">Link na bio</div>`);
    entra(bio, w(i + 1, 'link') - .1, { y: 30 }, .35); som('pop', w(i + 1, 'link'), -19);
    return { logo, q, pil, bio };
  }

  // Monta quando a fonte carrega (a medida das letras depende dela) e liga a prévia com som no navegador.
  function inicia(monta) {
    Promise.all(['300', '600', '700', '800'].map(p => document.fonts.load(p + ' 72px Montserrat'))).then(() => {
      tl = gsap.timeline({ paused: true });
      monta();
      tl.to({}, { duration: .01 }, dur());
      tl.time(dur()).time(0);
      window.PRONTO = true;
      if (navigator.webdriver) return;
      document.documentElement.style.cssText = `zoom:${Math.min(innerHeight / 1920, innerWidth / 1080)};width:1080px;margin:auto;background:#081330`;
      document.body.style.position = 'relative';
      const audio = new Audio('audio.mp3'), b = document.createElement('button');
      b.textContent = 'Tocar com som';
      b.style.cssText = 'position:absolute;z-index:99;left:240px;top:1500px;width:600px;height:150px;border:0;border-radius:99px;background:#F88818;color:#081330;font:800 56px Montserrat,sans-serif;cursor:pointer';
      document.body.append(b); tl.time(Math.min(2.4, dur()));
      b.onclick = () => { b.hidden = true; audio.currentTime = 0; audio.play().catch(() => {}); tl.restart(); };
      tl.eventCallback('onComplete', () => { b.textContent = 'Ver de novo'; b.hidden = false; });
    });
  }
  return { F, $, norm, linha, fimLinha, dur, w, fimW, som, texto, fala, quando, sai, entra, cena, camera, gira, conta, brl, el, fundo, losango, cta, inicia };
})();
