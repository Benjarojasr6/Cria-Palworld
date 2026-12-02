(function () {
  'use strict';
  const C = window.PalCore, D = window.PALDATA, P = C.P, N = C.N;
  const PAS = {};
  D.passives.forEach((p) => (PAS[p.k] = p));
  const $ = (s) => document.querySelector(s);
  const view = $('#view'), sheet = $('#sheet'), toastEl = $('#toast');
  const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  P.forEach((p) => (p.key = norm(p.es + ' ' + p.en + ' ' + p.no + ' ' + (p.al || ''))));

  /* ---------- textos ---------- */
  const SU = ['EmitFlame', 'Watering', 'Seeding', 'GenerateElectricity', 'Handcraft', 'Collection', 'Deforest', 'Mining', 'OilExtraction', 'ProductMedicine', 'Cool', 'Transport', 'MonsterFarm'];
  const SUN = { es: ['Encendido de fuego', 'Riego', 'Siembra', 'Producción eléctrica', 'Trabajo manual', 'Recolección', 'Tala', 'Minería', 'Extracción de petróleo', 'Farmacología', 'Refrigeración', 'Transporte', 'Granja'], en: ['Kindling', 'Watering', 'Planting', 'Generating Electricity', 'Handiwork', 'Gathering', 'Lumbering', 'Mining', 'Oil Extraction', 'Medicine Production', 'Cooling', 'Transporting', 'Farming'] };
  const ELN = { es: { n: 'Normal', k: 'Siniestro', d: 'Dragón', e: 'Eléctrico', f: 'Fuego', g: 'Planta', t: 'Tierra', i: 'Hielo', w: 'Agua' }, en: { n: 'Neutral', k: 'Dark', d: 'Dragon', e: 'Electric', f: 'Fire', g: 'Grass', t: 'Ground', i: 'Ice', w: 'Water' } };
  const ELS = ['n', 'f', 'w', 'e', 'g', 'i', 't', 'k', 'd'];
  const SZ = { XS: 'XS', S: 'S', M: 'M', L: 'L', XL: 'XL' };
  const IC = {
    plus: '<svg class="i" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
    x: '<svg class="i" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    swap: '<svg class="i" viewBox="0 0 24 24"><path d="M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/></svg>',
    check: '<svg class="i" viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
    trash: '<svg class="i" viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13M10 11v5M14 11v5"/></svg>',
    sun: '<svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></svg>',
    moon: '<svg class="i" viewBox="0 0 24 24"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/></svg>',
  };

  /* ---------- estado ---------- */
  const KEY = 'palcria.v1';
  const def = { tab: 'cria', f: null, m: null, target: null, box: [], seq: 0, terraria: false, goals: [], done: {}, bk: 0, bkSnooze: 0, passiveRoute: true, passives: [], lang: 'es', mode: 'gen', recent: [], theme: 'auto', splash: true };
  let st = Object.assign({}, def);
  try { Object.assign(st, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  // migración desde la versión con contadores
  if (st.owned && typeof st.owned === 'object') {
    Object.keys(st.owned).forEach((k) => { for (let j = 0; j < Math.min(st.owned[k], 99); j++) st.box.push({ id: ++st.seq, i: +k, g: null, ps: [] }); });
    delete st.owned;
  }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} };
  const ui = { fi: null, mi: null, skill: 'all', misT: 'all', q: '', el: 'all', work: -1, own: 'all', sort: 'no', bq: '', bsort: 'no', hq: '', hf: 'all', all: false };
  let OWN = {};
  const recount = () => { OWN = {}; st.box.forEach((b) => (OWN[b.i] = (OWN[b.i] || 0) + 1)); };
  recount();

  /* ---------- helpers ---------- */
  const nm = (i) => (st.lang === 'en' ? P[i].en : P[i].es);
  const pname = (k) => (st.lang === 'en' ? PAS[k].ne : PAS[k].n);
  const src = (p) => (window.PALIMG && window.PALIMG[p]) || p;
  const img = (i, c) => `<img class="${c || 'p'}" src="${src('icons/pals/' + i + '.webp')}" alt="" loading="lazy" width="64" height="64">`;
  const els = (i) => `<span class="els">${P[i].el.map((e) => `<img src="${src('icons/el/' + e + '.webp')}" alt="${ELN.es[e]}">`).join('')}</span>`;
  const have = (i) => (OWN[i] || 0) > 0;
  const visible = (i) => st.terraria || !P[i].terraria;
  const rainbow = (b) => b.ps.some((k) => PAS[k] && PAS[k].r >= 4);
  const toast = (t) => { toastEl.textContent = t; toastEl.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => (toastEl.hidden = true), 2200); };
  const gsym = (g) => (g === 'm' ? '<span class="m">♂</span>' : g === 'f' ? '<span class="f">♀</span>' : '');
  const rcls = (r) => (r < 0 ? 'rn' : 'r' + Math.min(r, 5));
  const tag = (k, cls) => `<span class="tagp ${rcls(PAS[k].r)} ${cls || ''}">${pname(k)}</span>`;
  const bestWork = (i) => Math.max(...P[i].w);
  const SKC = [
    ['mont', 'Montura', /montura|montado|surcar el cielo/],
    ['inv', 'Se invoca o activa', /al invocarlo|al activarlo|te equipas|aparece cerca de ti/],
    ['atk', 'Potencia de ataque', /potencia de ataque|poder al jugador|dano de las armas|dano de los arcos|ataque del jugador|velocidad de ataque|dano infligido|dano adicional|dano de los ataques|punto debil|velocidad de carga|municion|dano que el jugador|ultima bala/],
    ['elem', 'Cambia tus ataques de elemento', /ataques del jugador cambian a/],
    ['def', 'Defensa y resistencia', /defensa|resistencia|barrera|escudo|se reduce en un .{0,22}el dano/],
    ['cura', 'Curación', /recupera|revivira|revive|curativ/],
    ['peso', 'Peso y carga', /peso maximo|reduce el peso|peso de|mas ligero|equipaje/],
    ['bot', 'Botín y experiencia', /cantidad de objetos|dejan caer|objetos obtenidos|moneda de oro|puntos de exp|almas|cromita/],
    ['corral', 'Corral para ganado', /corral para ganado/],
    ['base', 'Mejora la base', /mientras este en la base|en la base/],
    ['apt', 'Sube aptitud de trabajo', /nivel de la aptitud de trabajo/],
    ['mov', 'Planeo y movilidad', /planeador|saltos|propulsion|velocidad de movimiento|escalada/],
    ['pes', 'Pesca', /pesca/],
    ['cap', 'Captura', /captur/],
    ['hue', 'Huevos y cría', /huevo|eclosion|incuba/],
    ['uti', 'Utilidad y sigilo', /invisib|detect|cofre|gravedad|tiempo de espera|invulnerabilidad|dificil que el enemigo|rodar|recarga|concentracion/],
    ['est', 'Estados alterados', /estado alterado|en estado|anula el estado|quemadura|veneno/],
  ];
  P.forEach((p) => {
    const t = p.sk ? norm((p.sk.t || '') + ' ' + p.sk.d.join(' ')) : '';
    p.sc = SKC.filter((c) => c[2].test(t)).map((c) => c[0]);
  });
  const BW = { 'encender fuego': 0, riego: 1, siembra: 2, 'produccion electrica': 3, 'trabajo manual': 4, recoleccion: 5, tala: 6, mineria: 7, 'extraccion de petroleo': 8, 'fabricacion de medicinas': 9, enfriamiento: 10, transporte: 11, ganaderia: 12 };
  P.forEach((p) => {
    p.boost = -1;
    if (p.sk) {
      const m = norm(p.sk.d.join(' ')).match(/nivel de la aptitud de trabajo (.+?) de los pals de la base sera de \+1/);
      if (m && BW[m[1].trim()] !== undefined) p.boost = BW[m[1].trim()];
    }
  });
  const MX = {};
  ['hp', 'at', 'me', 'df', 'cs', 'fd'].forEach((k) => (MX[k] = Math.max(...P.map((p) => p[k]))));

  /* ---------- tema ---------- */
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  function applyTheme() {
    const t = st.theme === 'auto' ? (mq.matches ? 'dark' : 'light') : st.theme;
    document.documentElement.setAttribute('data-theme', t);
    const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = t === 'dark' ? '#0e1114' : '#f4f3ee';
    $('#themebtn').innerHTML = t === 'dark' ? IC.sun : IC.moon;
    return t;
  }
  (mq.addEventListener ? mq.addEventListener('change', () => st.theme === 'auto' && applyTheme()) : null);

  /* ---------- hojas (selector, ficha, ejemplares, pasivas) ---------- */
  const stack = [];
  function openSheet(s) { stack.push(s); drawSheet(); }
  function popSheet() { stack.pop(); if (stack.length) drawSheet(); else { sheet.hidden = true; sheet.innerHTML = ''; render(true); } }
  function drawSheet() {
    const s = stack[stack.length - 1];
    const old = sheet.querySelector('.body'), y = old ? old.scrollTop : 0;
    sheet.hidden = false;
    sheet.innerHTML = SHEETS[s.t](s);
    if (!s.keep) { const pn = sheet.querySelector('.panel'); if (pn) pn.classList.add('in'); }
    const b = sheet.querySelector('.body'); if (b && s.keep) b.scrollTop = y;
    if (SHEETS[s.t].after) SHEETS[s.t].after(s);
    s.keep = true;
  }
  const head = (title) => `<header><b>${title}</b><button class="x" data-s="close">${IC.x}</button></header>`;

  const SHEETS = {};

  /* selector de Pal */
  SHEETS.pick = (s) => `<div class="panel">${head(s.title)}
    <div class="tools"><input class="search" id="pq" placeholder="Buscar Pal…" autocomplete="off" value="${esc(s.q || '')}">${s.ownedFilter ? `<div class="chips"><button class="chip ${s.only ? 'on' : ''}" data-s="only">Solo los que tengo</button></div>` : ''}</div>
    <div class="body"><div class="grid" id="pg">${pickCells(s)}</div></div></div>`;
  SHEETS.pick.after = (s) => {
    $('#pq').oninput = (e) => { s.q = e.target.value; $('#pg').innerHTML = pickCells(s); };
  };
  function pickCells(s) {
    const k = norm((s.q || '').trim()), out = [];
    for (let i = 0; i < N; i++) if (visible(i) && (!k || P[i].key.includes(k)) && (!s.only || have(i))) out.push(i);
    return out.map((i) => `<button class="cell ${have(i) ? 'have' : ''}" data-s="pick" data-i="${i}">${img(i)}<span class="no">#${P[i].no}</span><span class="nm">${nm(i)}</span>${have(i) ? `<span class="cnt">${OWN[i]}</span>` : ''}</button>`).join('') || '<div class="empty" style="grid-column:1/-1">Sin resultados</div>';
  }

  /* ficha de Pal */
  const hl = (x) => x.replace(/\d[\d.,]*(?:\/\d[\d.,]*)+/g, (m) => `<b class="lv">${m}</b>`);
  function skillCard(p) {
    const k = p.sk; if (!k) return '';
    const lv = k.d.some((x) => /\d\/\d/.test(x));
    return `<div class="card"><h3>Habilidad de compañero</h3>${k.t ? `<div class="sk-t">${k.t}</div>` : ''}${k.k ? `<div style="margin:0 0 8px"><span class="pill">Tecnología niv. ${k.k}</span></div>` : ''}${k.d.map((x) => `<p class="sk-p">${hl(x)}</p>`).join('')}${lv ? '<div class="hint" style="margin-top:8px">Los valores separados por «/» son los niveles 1 a 5 de la habilidad.</div>' : ''}</div>`;
  }
  const bar = (v, m) => `<div class="bar"><i style="width:${Math.round((v / m) * 100)}%"></i></div>`;
  SHEETS.detail = (s) => {
    const i = s.i, p = P[i], en = st.lang === 'en';
    const stats = [['Vida', 'hp'], ['Ataque a distancia', 'at'], ['Ataque cuerpo a cuerpo', 'me'], ['Defensa', 'df'], ['Velocidad de trabajo', 'cs'], ['Comida', 'fd']];
    const works = p.w.map((v, k) => [v, k]).filter((x) => x[0] > 0).sort((a, b) => b[0] - a[0]);
    const dir = C.direct(i, st.terraria).length;
    return `<div class="panel">${head('Ficha del Pal')}<div class="body">
      <div class="hero">${img(i, 'p')}<div class="no">#${p.no}</div><h4>${nm(i)}</h4>
        <div class="meta">${p.el.map((e) => `<span class="pill"><img src="${src('icons/el/' + e + '.webp')}" alt="">${ELN[st.lang][e]}</span>`).join('')}<span class="pill gold">Rareza ${p.ra}</span><span class="pill">Tamaño ${SZ[p.sz]}</span>${p.excl ? '<span class="pill">Solo su misma especie</span>' : ''}</div></div>
      ${skillCard(p)}
      <div class="card"><h3>Estadísticas base</h3>${stats.map(([n, k]) => `<div class="stat"><span>${n}</span><b>${p[k]}</b>${bar(p[k], MX[k])}</div>`).join('')}</div>
      <div class="card"><h3>Aptitudes de trabajo</h3>${works.length ? `<div class="works">${works.map(([v, k]) => `<div class="work"><img src="${src('icons/su/' + SU[k] + '.webp')}" alt="">${SUN[st.lang][k]}<b>Nv. ${v}</b></div>`).join('')}</div>` : '<div class="hint">Sin aptitudes de trabajo.</div>'}</div>
      ${p.dp.length ? `<div class="card"><h3>Pasivas innatas</h3>${p.dp.filter((k) => PAS[k]).map((k) => tag(k)).join('')}</div>` : ''}
      <div class="card"><h3>Cría</h3>
        <div class="hint">${p.excl ? 'Solo se obtiene cruzando dos de su misma especie (o capturándolo).' : `${dir} combinaciones directas dan este Pal.`}</div>
        <div class="row" style="margin-top:12px;gap:8px"><button class="btn sm sp" data-s="route" data-i="${i}">Calcular ruta</button><button class="btn ghost sm sp" data-s="asfather" data-i="${i}">Usar de padre</button><button class="btn ghost sm sp" data-s="asmother" data-i="${i}">Usar de madre</button></div>
        <button class="btn ghost sm full" style="margin-top:8px" data-s="goal" data-i="${i}">${st.goals.includes(i) ? '★ En tus objetivos' : '☆ Agregar a objetivos'}</button></div>
      <div class="card"><div class="row"><div class="sp"><h3 style="margin:0">En tu Palbox</h3><div class="hint" style="margin-top:4px">${OWN[i] ? `Tienes ${OWN[i]} ejemplar${OWN[i] === 1 ? '' : 'es'}.` : 'Aún no tienes este Pal.'}</div></div>
        <button class="btn sm" data-s="add" data-i="${i}">${IC.plus} Añadir</button></div>
        ${OWN[i] ? `<button class="btn ghost sm full" style="margin-top:10px" data-s="box" data-i="${i}">Ver y editar ejemplares</button>` : ''}</div>
    </div></div>`;
  };

  /* ejemplares de una especie */
  SHEETS.box = (s) => {
    const i = s.i, list = st.box.filter((b) => b.i === i), rb = list.filter(rainbow).length;
    return `<div class="panel">${head(nm(i))}<div class="body">
      <div class="row" style="margin-bottom:12px">${img(i, 'p').replace('class="p"', 'class="p" style="width:56px;height:56px"')}<div class="sp"><div class="hint">Pals: <b>${list.length}</b> · Con pasivas arcoíris: <b>${rb}</b></div></div></div>
      ${list.map((b, k) => `<div class="inst"><div class="inst-h"><b>Pal #${k + 1}</b>
        <span class="gs"><button class="m ${b.g === 'm' ? 'on' : ''}" data-s="g" data-id="${b.id}" data-v="m">♂</button><button class="f ${b.g === 'f' ? 'on' : ''}" data-s="g" data-id="${b.id}" data-v="f">♀</button></span>
        <button class="ibtn" style="width:32px;height:32px" data-s="del" data-id="${b.id}" aria-label="Eliminar">${IC.trash}</button></div>
        <div class="inst-b">${b.ps.map((k2) => `<span class="tagp ${rcls(PAS[k2].r)}">${pname(k2)}<button data-s="rmp" data-id="${b.id}" data-k="${k2}">✕</button></span>`).join('')}
        ${b.ps.length < 4 ? `<button class="tagp no" data-s="addp" data-id="${b.id}">+ Pasiva</button>` : ''}</div></div>`).join('') || '<div class="empty">No tienes ejemplares.</div>'}
      </div><div class="foot"><button class="btn full" data-s="add" data-i="${i}">${IC.plus} Añadir ejemplar</button></div></div>`;
  };

  /* selector de pasivas */
  SHEETS.pas = (s) => `<div class="panel">${head(s.title)}
    <div class="tools"><input class="search" id="pq" placeholder="Buscar pasiva…" value="${esc(s.q || '')}" autocomplete="off">
      <div class="chips"><button class="chip ${s.f === 'good' ? 'on' : ''}" data-s="pf" data-v="good">Buenas</button><button class="chip ${s.f === 'rb' ? 'on' : ''}" data-s="pf" data-v="rb">Arcoíris</button><button class="chip ${s.f === 'bad' ? 'on' : ''}" data-s="pf" data-v="bad">Negativas</button></div></div>
    <div class="body"><div id="pl">${passiveRows(s.q, s.f, s.sel)}</div></div>
    <div class="foot"><button class="btn full" data-s="pdone">Listo · ${s.sel.length}/${s.max}</button></div></div>`;
  SHEETS.pas.after = (s) => { $('#pq').oninput = (e) => { s.q = e.target.value; $('#pl').innerHTML = passiveRows(s.q, s.f, s.sel); }; };
  function passiveRows(q, f, sel) {
    const k = norm((q || '').trim());
    const list = D.passives.filter((p) => (!k || norm(p.n + ' ' + p.ne + ' ' + p.d).includes(k)) && (!f || (f === 'good' ? p.r >= 3 : f === 'rb' ? p.r >= 4 : p.r < 0)))
      .sort((a, b) => (sel.includes(b.k) - sel.includes(a.k)) || b.r - a.r || a.n.localeCompare(b.n));
    return list.map((p) => `<button class="pas ${sel.includes(p.k) ? 'on' : ''}" data-s="ptoggle" data-k="${p.k}"><span class="tick">${sel.includes(p.k) ? IC.check : ''}</span><span class="t"><b>${pname(p.k)}</b><span>${p.d}</span></span><span class="rt ${rcls(p.r)}">${p.r > 0 ? '+' + p.r : p.r}</span></button>`).join('') || '<div class="empty">Sin resultados</div>';
  }
  SHEETS.can = (s) => {
    const cb = canBreed();
    const ids = Object.keys(cb).map(Number).filter((c) => s.all || !have(c)).sort((x, y) => x - y);
    return `<div class="panel">${head('Qué puedo criar ahora')}<div class="tools"><div class="chips"><button class="chip ${s.all ? '' : 'on'}" data-s="cantgl">Solo especies nuevas</button></div><div class="hint">${ids.length} resultado${ids.length === 1 ? '' : 's'}</div></div><div class="body">${ids.map((c) => {
      const prs = cb[c].slice().sort((x, y) => OWN[y.a] + OWN[y.b] - (OWN[x.a] + OWN[x.b]));
      return `<div class="card" style="padding:12px"><button class="row" style="width:100%;text-align:left" data-s="detail" data-i="${c}">${imgs(c, 46)}<div class="sp"><b>${nm(c)}</b><div class="hint">#${P[c].no} · ${have(c) ? 'ya tienes ×' + OWN[c] : 'nueva'}</div></div><span class="op">›</span></button><div class="chips">${prs.slice(0, 4).map((e) => `<button class="chip" data-s="usepair" data-a="${e.a}" data-b="${e.b}">${nm(e.a)} + ${nm(e.b)}</button>`).join('')}${prs.length > 4 ? `<span class="hint" style="align-self:center">+${prs.length - 4} más</span>` : ''}</div></div>`;
    }).join('') || `<div class="empty">${st.box.length ? 'No hay crías nuevas con tus Pals actuales.' : 'Tu Palbox está vacío.'}</div>`}</div></div>`;
  };
  SHEETS.best = (s) => {
    const k = s.w, un = [];
    Object.keys(OWN).forEach((key) => { const i = +key; if (visible(i) && P[i].w[k] > 0) un.push(i); });
    un.sort((a, b) => P[b].w[k] - P[a].w[k] || P[b].cs - P[a].cs || a - b);
    const bo = P.map((_, i) => i).filter((i) => P[i].boost === k && visible(i));
    const hasB = bo.some(have);
    return `<div class="panel">${head('Mejores Pals para la base')}<div class="tools"><div class="chips scroll">${SU.map((x, j) => `<button class="chip ${j === k ? 'on' : ''}" data-s="bw" data-v="${j}"><img src="${src('icons/su/' + x + '.webp')}" alt="">${SUN[st.lang][j]}</button>`).join('')}</div></div><div class="body">
      <div class="card"><h3>De tu Palbox</h3>${un.length ? un.slice(0, 12).map((i) => `<button class="row" style="width:100%;text-align:left;padding:7px 0" data-s="detail" data-i="${i}">${imgs(i, 42)}<div class="sp"><b>${nm(i)}</b><div class="hint">×${OWN[i]} · velocidad de trabajo ${P[i].cs}</div></div><b style="color:var(--gold)">Nv. ${P[i].w[k]}${hasB ? ' → ' + (P[i].w[k] + 1) : ''}</b></button>`).join('') : `<p class="hint" style="margin:0">Ningún Pal de tu Palbox tiene aptitud de ${SUN[st.lang][k].toLowerCase()}.</p>`}</div>
      <div class="card"><h3>Potenciadores de este trabajo</h3>${bo.length ? bo.map((i) => `<button class="row" style="width:100%;text-align:left;padding:7px 0" data-s="detail" data-i="${i}">${imgs(i, 42)}<div class="sp"><b>${nm(i)}</b><div class="hint">${P[i].sk.t}</div></div><span class="tagp ${have(i) ? 'ok' : 'no'}">${have(i) ? 'Lo tienes' : 'No lo tienes'}</span></button>`).join('') + '<div class="note info">En la base suben +1 el nivel de este trabajo de todos los Pals (no acumulable). La flecha → muestra el nivel con un potenciador que ya tienes.</div>' : '<p class="hint" style="margin:0">Ningún Pal potencia este trabajo.</p>'}</div></div></div>`;
  };
  SHEETS.best.after = () => sheet.querySelectorAll('.chip.on').forEach((c) => c.scrollIntoView({ inline: 'center', block: 'nearest' }));
  const askPassives = (title, sel, max, done) => openSheet({ t: 'pas', title, sel: sel.slice(), max, done });

  sheet.addEventListener('click', (e) => {
    if (e.target === sheet) return popSheet();
    const a = e.target.closest('[data-s]'); if (!a) return;
    const s = stack[stack.length - 1], d = a.dataset;
    switch (d.s) {
      case 'close': return popSheet();
      case 'only': s.only = !s.only; return drawSheet();
      case 'cantgl': s.all = !s.all; return drawSheet();
      case 'bw': s.w = +d.v; return drawSheet();
      case 'detail': return openSheet({ t: 'detail', i: +d.i });
      case 'goal': { const g = +d.i, x = st.goals.indexOf(g); if (x >= 0) st.goals.splice(x, 1); else st.goals.push(g); save(); return drawSheet(); }
      case 'usepair': stack.length = 0; sheet.hidden = true; sheet.innerHTML = ''; st.f = +d.a; st.m = +d.b; pushRecent(); save(); return go('cria');
      case 'pick': { const cb = s.onPick; stack.length = 0; sheet.hidden = true; sheet.innerHTML = ''; cb(+d.i); return; }
      case 'route': stack.length = 0; sheet.hidden = true; st.target = +d.i; ui.all = false; return go('ruta');
      case 'asfather': stack.length = 0; sheet.hidden = true; st.f = +d.i; pushRecent(); save(); return go('cria');
      case 'asmother': stack.length = 0; sheet.hidden = true; st.m = +d.i; pushRecent(); save(); return go('cria');
      case 'add': st.box.push({ id: ++st.seq, i: +d.i, g: null, ps: [] }); recount(); save(); toast('Añadido a tu Palbox'); if (s.t === 'box') return drawSheet(); return openSheet({ t: 'box', i: +d.i });
      case 'box': return openSheet({ t: 'box', i: +d.i });
      case 'g': { const b = st.box.find((x) => x.id === +d.id); b.g = b.g === d.v ? null : d.v; save(); return drawSheet(); }
      case 'del': { st.box = st.box.filter((x) => x.id !== +d.id); recount(); save(); if (!OWN[s.i]) return popSheet(); return drawSheet(); }
      case 'rmp': { const b = st.box.find((x) => x.id === +d.id); b.ps = b.ps.filter((k) => k !== d.k); save(); return drawSheet(); }
      case 'addp': { const b = st.box.find((x) => x.id === +d.id); return askPassives('Pasivas del ejemplar', b.ps, 4, (sel) => { b.ps = sel; save(); }); }
      case 'pf': s.f = s.f === d.v ? null : d.v; return drawSheet();
      case 'ptoggle': { const k = d.k, j = s.sel.indexOf(k); if (j >= 0) s.sel.splice(j, 1); else if (s.sel.length >= s.max) return toast('Máximo ' + s.max + ' pasivas'); else s.sel.push(k); return drawSheet(); }
      case 'pdone': { const done = s.done, sel = s.sel; stack.pop(); done(sel); if (stack.length) drawSheet(); else { sheet.hidden = true; sheet.innerHTML = ''; render(true); } return; }
    }
  });

  const pickPal = (title, onPick, opt) => openSheet(Object.assign({ t: 'pick', title, onPick }, opt || {}));

  /* ---------- piezas ---------- */
  const imgs = (i, px) => img(i, 'p').replace('class="p"', `class="p" style="width:${px}px;height:${px}px"`);
  const pc = (i, cls, tg) => `<span class="pc ${cls || ''}">${img(i, 'p')}<span>${nm(i)}${tg ? `<small>${tg}</small>` : ''}</span></span>`;
  const slot = (i, which, label, cls) => i == null
    ? `<button class="slot" data-act="pick-${which}"><span class="lab ${cls}">${label}</span><span class="plus">${IC.plus}</span><span class="hint">Toca para elegir</span></button>`
    : `<button class="slot full" data-act="pick-${which}"><span class="lab ${cls}">${label}</span>${img(i)}<span class="nm">${nm(i)}</span>${els(i)}${have(i) ? `<span class="hint">Tienes ×${OWN[i]}</span>` : ''}</button>`;

  /* ---------- 1. CRÍA ---------- */
  function vCria() {
    const { f, m } = st;
    let h = `<h2>Calculadora de cría</h2><p class="lead">Elige al padre y a la madre para ver qué Pal nace.</p><div class="pair">${slot(f, 'f', '♂ Padre', 'm')}<button class="swap" data-act="swap" aria-label="Intercambiar">${IC.swap}</button>${slot(m, 'm', '♀ Madre', 'f')}</div>`;
    if (f != null && m != null) {
      const r = C.breed(f, m), c = r.child;
      h += `<div style="height:14px"></div><div class="card res">${img(c, 'p kid')}<div class="big">${nm(c)}</div><div class="sub">#${P[c].no} · ${els(c)}</div>
        <div class="sub" style="margin-top:8px"><span class="m">♂</span> ${nm(f)} <span style="opacity:.5">+</span> <span class="f">♀</span> ${nm(m)}</div>
        ${f === m ? '<div class="note info">Misma especie: el huevo siempre sale de esa especie.</div>' : ''}
        ${r.genderNote ? '<div class="note">Este cruce depende del género. Si inviertes macho y hembra el resultado cambia: prueba con el botón de intercambio.</div>' : ''}
        <div class="row" style="margin-top:14px;justify-content:center;gap:8px"><button class="btn" data-act="goto-route" data-i="${c}">Cómo conseguirlo</button><button class="btn ghost" data-act="detail" data-i="${c}">Ver ficha</button></div></div>${inheritCard(f, m)}`;
    } else h += '<p class="hint mid">Aún falta elegir ' + (f == null && m == null ? 'padre y madre' : f == null ? 'el padre' : 'la madre') + '.</p>';
    if (st.recent.length) h += `<h3 style="margin-top:22px">Recientes</h3><div class="chips">${st.recent.map((r, k) => `<button class="chip" data-act="recent" data-k="${k}">${nm(r[0])} + ${nm(r[1])}</button>`).join('')}</div>`;
    const cb = canBreed(), nuevas = Object.keys(cb).filter((c) => !have(+c)).length;
    h += `<h3 style="margin-top:22px">Con tu Palbox</h3><button class="card" data-act="can"><div class="row"><div class="sp"><b>¿Qué puedo criar ahora?</b><div class="hint">${st.box.length ? `${nuevas} especie${nuevas === 1 ? '' : 's'} nueva${nuevas === 1 ? '' : 's'} posible${nuevas === 1 ? '' : 's'}` : 'Añade Pals a tu Palbox para ver las crías posibles.'}</div></div><span class="op">›</span></div></button>`;
    view.innerHTML = h;
    const sf = $('#sf'), sm = $('#sm');
    if (sf) sf.onchange = (e) => { ui.fi = +e.target.value; render(true); };
    if (sm) sm.onchange = (e) => { ui.mi = +e.target.value; render(true); };
  }
  function canBreed() {
    const male = (i) => st.box.some((b) => b.i === i && b.g !== 'f'), fem = (i) => st.box.some((b) => b.i === i && b.g !== 'm');
    const res = {};
    for (const e of C.EDGES) {
      if (!OWN[e.a] || !OWN[e.b] || !visible(e.a) || !visible(e.b) || !visible(e.c)) continue;
      if (e.fa && !(male(e.a) && fem(e.b))) continue;
      (res[e.c] = res[e.c] || []).push(e);
    }
    return res;
  }
  function inheritCard(f, m) {
    let h = '<div class="card"><h3>Pasivas posibles del hijo</h3>';
    const all = (i) => st.box.filter((b) => b.i === i);
    const fl = all(f).filter((b) => b.g !== 'f'), ml = all(m).filter((b) => b.g !== 'm');
    if (!fl.length || !ml.length || (f === m && all(f).length < 2)) {
      const falta = [!fl.length ? `un ${nm(f)} (♂ o sin género)` : '', !ml.length ? `un ${nm(m)} (♀ o sin género)` : '', f === m && all(f).length < 2 ? 'dos ejemplares de esa especie' : ''].filter(Boolean).join(' y ');
      return h + `<p class="hint" style="margin:0">Añade a tu Palbox ${falta} para ver qué pasivas podría heredar.</p></div>`;
    }
    const fx = fl.find((b) => b.id === ui.fi) || fl[0];
    const mx = ml.find((b) => b.id === ui.mi && b !== fx) || ml.find((b) => b !== fx);
    const lab = (b) => `Pal #${all(b.i).indexOf(b) + 1}${b.g === 'm' ? ' ♂' : b.g === 'f' ? ' ♀' : ''} · ${b.ps.length} pasiva${b.ps.length === 1 ? '' : 's'}`;
    const opts = (l, sel) => l.map((b) => `<option value="${b.id}" ${b === sel ? 'selected' : ''} ${b === (sel === fx ? mx : fx) ? 'disabled' : ''}>${lab(b)}</option>`).join('');
    const pool = fx.ps.concat(mx.ps.filter((k) => !fx.ps.includes(k)));
    h += `<div class="row" style="gap:8px;margin-bottom:12px"><label class="sp"><span class="hint">Padre ♂</span><select class="sel" id="sf" style="width:100%">${opts(fl, fx)}</select></label><label class="sp"><span class="hint">Madre ♀</span><select class="sel" id="sm" style="width:100%">${opts(ml, mx)}</select></label></div>`;
    h += pool.length ? `<div>${pool.map((k) => tag(k)).join('')}</div>` : '<p class="hint" style="margin:0">Estos ejemplares no tienen pasivas registradas.</p>';
    if (pool.length) h += `<div class="note info">${pool.length > 4 ? `Hay ${pool.length} posibles; el hijo hereda como máximo 4, al azar.` : 'El hijo puede heredar algunas de estas, al azar (máximo 4).'}</div>`;
    return h + '</div>';
  }
  function pushRecent() {
    if (st.f == null || st.m == null) return;
    st.recent = [[st.f, st.m]].concat(st.recent.filter((r) => !(r[0] === st.f && r[1] === st.m))).slice(0, 8);
  }

  /* ---------- 2. RUTA ---------- */
  function vRuta() {
    const t = st.target;
    let h = `<h2>Ruta de cría</h2><p class="lead">Calculada solo con los Pals de tu Palbox.</p>${goalsCard()}
      <div class="card"><h3>Pal objetivo</h3>${t == null
        ? '<button class="btn full" data-act="pick-t">Elegir Pal</button>'
        : `<button class="pc" style="width:100%" data-act="pick-t">${img(t)}<span><b>${nm(t)}</b><small>#${P[t].no} · toca para cambiar</small></span></button>`}
      <div class="chips" style="margin-top:12px"><button class="chip ${st.mode === 'gen' ? 'on' : ''}" data-act="mode" data-v="gen">Menos generaciones</button><button class="chip ${st.mode === 'steps' ? 'on' : ''}" data-act="mode" data-v="steps">Menos cruces</button></div>${t == null ? '' : `<button class="btn ghost sm" style="margin-top:6px" data-act="tgl-goal" data-i="${t}">${st.goals.includes(t) ? '★ En tus objetivos' : '☆ Agregar a objetivos'}</button>`}</div>`;
    if (st.passiveRoute) {
      const ks = st.passives.filter((k) => PAS[k]);
      h += `<div class="card"><div class="row"><h3 class="sp" style="margin:0">Pasivas deseadas <span style="text-transform:none;letter-spacing:0;font-weight:400">(opcional)</span></h3><button class="btn ghost sm" data-act="pick-pas">${ks.length ? 'Editar' : 'Elegir'}</button></div>
        <div style="margin-top:10px">${ks.length ? ks.map((k) => `<span class="tagp ${rcls(PAS[k].r)}">${pname(k)}<button data-act="rm-pas" data-k="${k}">✕</button></span>`).join('') : '<span class="hint">Sin pasivas: solo se calcula la especie.</span>'}</div></div>`;
    }
    if (t == null) { view.innerHTML = h + '<p class="hint mid">Elige el Pal que quieres conseguir.</p>'; return; }
    const r = C.route(t, OWN, st.terraria, st.mode);
    const nOwned = Object.keys(OWN).filter((k) => visible(+k)).length;
    h += '<div class="card"><h3>Tu ruta</h3>';
    if (r.have) h += `<p style="margin:0">Ya tienes <b>${nm(t)}</b> en tu Palbox.</p>`;
    else if (r.steps) {
      const nd = r.steps.filter((s) => st.done[s.a + '-' + s.b + '-' + s.c]).length;
      h += `<div class="row" style="margin:0 0 8px"><p class="hint sp" style="margin:0">${r.steps.length} cruce${r.steps.length === 1 ? '' : 's'} · ${r.depth} ${r.depth === 1 ? 'generación' : 'generaciones'} · <b style="color:var(--ok)">${nd} hecho${nd === 1 ? '' : 's'}</b></p>${nd ? '<button class="btn ghost sm" data-act="stepreset">Reiniciar</button>' : ''}</div>`;
      if (r.steps.length > 1) h += '<p class="hint" style="margin:0 0 6px">Toca el número de un cruce al terminarlo.</p>';
      h += r.steps.map((s, k) => {
        const a = s.a, b = s.b;
        const ta = have(a) ? `Tienes ×${OWN[a]}` : 'Del paso anterior', tb = have(b) ? `Tienes ×${OWN[b]}` : 'Del paso anterior';
        const key = a + '-' + b + '-' + s.c, dn = !!st.done[key];
        return `<div class="step ${dn ? 'done' : ''}"><button class="n" data-act="stepdone" data-k="${key}" aria-pressed="${dn}" aria-label="Marcar cruce ${k + 1} como hecho">${dn ? IC.check : k + 1}</button><div><div class="eq">${pc(a, have(a) ? 'own' : 'new', (s.fa ? '♂ ' : '') + ta)}<span class="op">+</span>${pc(b, have(b) ? 'own' : 'new', (s.fa ? '♀ ' : '') + tb)}</div><div class="eq" style="margin-top:7px"><span class="op">→</span>${pc(s.c, 'res2')}</div></div></div>`;
      }).join('');
      h += '<div class="note info">Cada cruce necesita un macho y una hembra. Si el huevo no sale con el género que buscas, repite el cruce.</div>';
    } else {
      if (P[t].excl) h += `<div class="note">${nm(t)} es de especie exclusiva: solo se obtiene cruzando dos de su misma especie o capturándolo.</div>`;
      else if (!nOwned) h += '<p class="hint" style="margin:0">Tu Palbox está vacío. Añade Pals en «Mis Pals» para calcular la ruta.</p>';
      else h += '<p style="margin:0">Con tus Pals actuales no hay ruta. Captura más especies y añádelas a tu Palbox.</p>';
    }
    h += '</div>';
    if (st.passiveRoute && st.passives.length) h += passiveCards(t, r);

    const dir = C.direct(t, st.terraria).map((e) => ({ e, sc: (have(e.a) ? 1 : 0) + (have(e.b) ? 1 : 0) })).sort((x, y) => y.sc - x.sc);
    h += `<div class="card"><h3>Combinaciones directas (${dir.length})</h3>`;
    if (!dir.length) h += `<p class="hint" style="margin:0">${P[t].excl ? 'Solo se obtiene cruzando dos de la misma especie.' : 'No hay combinaciones directas.'}</p>`;
    const shown = ui.all ? dir : dir.slice(0, 12);
    h += shown.map(({ e, sc }) => `<div class="step" style="grid-template-columns:1fr"><div class="eq">${pc(e.a, have(e.a) ? 'own' : '', e.fa ? '♂' : '')}<span class="op">+</span>${pc(e.b, have(e.b) ? 'own' : '', e.fa ? '♀' : '')}${sc === 2 ? '<span class="tagp ok">Ya puedes</span>' : ''}</div></div>`).join('');
    if (dir.length > 12) h += `<button class="btn ghost sm full" style="margin-top:10px" data-act="more">${ui.all ? 'Ver menos' : 'Ver todas'}</button>`;
    h += '</div>';
    view.innerHTML = h;
  }

  function goalsCard() {
    if (!st.goals.length) return '';
    return `<div class="card"><h3>Mis objetivos</h3>${st.goals.map((g) => {
      const r = C.route(g, OWN, st.terraria, st.mode);
      let sub, ok = false;
      if (r.have) { sub = 'Ya lo tienes'; ok = true; }
      else if (r.steps) { const nx = r.steps.find((s) => have(s.a) && have(s.b)); sub = `${nx ? 'Ahora: ' + nm(nx.a) + ' + ' + nm(nx.b) + ' · ' : ''}${r.steps.length} cruce${r.steps.length === 1 ? '' : 's'}`; }
      else sub = P[g].excl ? 'Solo de su misma especie' : 'Sin ruta con tus Pals';
      return `<div class="goal"><button class="row sp" style="text-align:left;min-width:0" data-act="goal" data-i="${g}">${imgs(g, 42)}<div class="sp" style="min-width:0"><b>${nm(g)}</b><div class="hint" style="${ok ? 'color:var(--ok)' : ''}">${sub}</div></div></button><button class="ibtn" data-act="rm-goal" data-i="${g}" aria-label="Quitar">${IC.x}</button></div>`;
    }).join('')}</div>`;
  }

  /* ---------- pasivas en la ruta ---------- */
  function bestUnion(t, ks) {
    const cands = C.direct(t, st.terraria).slice();
    if ((OWN[t] || 0) >= 2) cands.push({ a: t, b: t, c: t, fa: 0 });
    let best = null;
    for (const e of cands) {
      const A = st.box.filter((b) => b.i === e.a), B = st.box.filter((b) => b.i === e.b);
      for (const x of A) for (const y of B) {
        if (x === y) continue;
        const ok = e.fa ? x.g !== 'f' && y.g !== 'm' : !(x.g && y.g && x.g === y.g);
        if (!ok) continue;
        const cov = ks.filter((k) => x.ps.includes(k) || y.ps.includes(k));
        const sc = cov.length * 10 + (x.g && y.g ? 1 : 0);
        if (!best || sc > best.sc) best = { x, y, e, cov, sc };
      }
    }
    return best;
  }
  function passiveCards(t, r) {
    const ks = st.passives.filter((k) => PAS[k]);
    let h = '';
    // Pals de origen
    h += `<div class="card"><h3>Pals de origen</h3>${ks.map((k) => {
      const l = st.box.filter((b) => b.ps.includes(k)).sort((a, b) => b.ps.length - a.ps.length).slice(0, 5);
      return `<div style="margin:0 0 12px"><div>${tag(k)}</div><div class="eq" style="margin-top:6px">${l.length ? l.map((b) => pc(b.i, 'own', (b.g ? (b.g === 'm' ? '♂ ' : '♀ ') : '') + b.ps.length + ' pasiva' + (b.ps.length === 1 ? '' : 's'))).join('') : '<span class="hint">No tienes ningún Pal con esta pasiva. Captura o cría uno y regístralo en tu Palbox.</span>'}</div></div>`;
    }).join('')}</div>`;
    // Unión
    const u = bestUnion(t, ks);
    h += '<div class="card plan"><h3>Unión de pasivas</h3>';
    if (u) {
      const miss = ks.filter((k) => !u.cov.includes(k)), kid = u.e.c;
      h += `<div class="union"><div class="uc">${img(u.x.i)}<b>${nm(u.x.i)}</b><span>${gsym(u.x.g || (u.e.fa ? 'm' : null))}</span></div><span class="dna">+</span><div class="uc">${img(u.y.i)}<b>${nm(u.y.i)}</b><span>${gsym(u.y.g || (u.e.fa ? 'f' : null))}</span></div><span class="dna">→</span><div class="uc kid">${img(kid)}<b>${nm(kid)}</b></div></div>
        <div style="margin-top:8px">${u.cov.map((k) => tag(k, 'ok')).join('')}${miss.map((k) => tag(k, 'no')).join('')}</div>`;
      h += miss.length ? `<div class="note">Con tus ejemplares actuales faltan: ${miss.map(pname).join(', ')}. Consíguelos en otro ejemplar de ${nm(u.x.i)} o ${nm(u.y.i)} y vuelve a calcular.</div>` : '<div class="note info">Esta pareja reúne todas las pasivas deseadas. El hijo hereda al azar un máximo de 4 de las pasivas de ambos padres, así que puede necesitar varios huevos.</div>';
    } else {
      let SA, SB;
      if (r.have) SA = SB = t; else if (r.steps && r.steps.length) { const l = r.steps[r.steps.length - 1]; SA = l.a; SB = l.b; }
      if (SA == null) h += `<p class="hint" style="margin:0">Primero necesitas una ruta hacia ${nm(t)}.</p>`;
      else {
        const ga = ks.slice(0, Math.ceil(ks.length / 2)), gb = ks.slice(Math.ceil(ks.length / 2));
        const line = (S, g) => (!g.length ? '' : g.length === 1 ? `<li>Consigue un <b>${nm(S)}</b> con ${tag(g[0])}.</li>` : `<li>Consigue un <b>${nm(S)}</b> con ${tag(g[0])} y otro con ${tag(g[1])}; críalos entre sí hasta que uno tenga ambas.</li>`);
        h += `<p class="hint" style="margin:0">Aún no tienes ejemplares registrados que formen una pareja válida. Plan sugerido:</p><ol>${line(SA, ga)}${line(SB, gb)}<li>Cruza ese <b>${nm(SA)}</b> con ese <b>${nm(SB)}</b> para obtener <b>${nm(t)}</b>.</li></ol>
          <div class="note info">El hijo hereda al azar un máximo de 4 pasivas de las de ambos padres; pueden aparecer extras no deseadas.</div>`;
      }
    }
    return h + '</div>';
  }

  /* ---------- 3. HABILIDADES ---------- */
  function vHab() {
    const n = st.passives.length;
    view.innerHTML = `<h2>Habilidades pasivas</h2><p class="lead">Elige hasta 4. Se usan en la pestaña Ruta (puedes apagarlas en Ajustes).</p>
      <div class="card"><div>${n ? st.passives.map((k) => tag(k)).join('') : '<span class="hint">Ninguna seleccionada</span>'}</div>
      ${n ? '<button class="btn ghost sm" style="margin-top:10px" data-act="clear-pas">Quitar todas</button>' : ''}</div>
      <input class="search" id="hq" placeholder="Buscar pasiva…" value="${esc(ui.hq)}">
      <div class="chips"><button class="chip ${ui.hf === 'all' ? 'on' : ''}" data-act="hf" data-v="all">Todas</button><button class="chip ${ui.hf === 'good' ? 'on' : ''}" data-act="hf" data-v="good">Buenas</button><button class="chip ${ui.hf === 'rb' ? 'on' : ''}" data-act="hf" data-v="rb">Arcoíris</button><button class="chip ${ui.hf === 'bad' ? 'on' : ''}" data-act="hf" data-v="bad">Negativas</button></div>
      <div class="card" id="plist" style="padding:4px 14px"></div>`;
    drawHab();
    $('#hq').oninput = (e) => { ui.hq = e.target.value; drawHab(); };
  }
  function drawHab() {
    const f = ui.hf === 'all' ? null : ui.hf;
    $('#plist').innerHTML = passiveRows(ui.hq, f, st.passives).replace(/data-s="ptoggle"/g, 'data-act="pas"');
  }

  /* ---------- 4. MIS PALS ---------- */
  function vMis() {
    const t = ui.misT;
    let h = `<h2>Mis Pals</h2><p class="lead">Explora el Paldex y registra los ejemplares que tienes.</p>
      <div class="seg"><button class="${t === 'all' ? 'on' : ''}" data-act="mt" data-v="all">Todos los Pals</button><button class="${t === 'box' ? 'on' : ''}" data-act="mt" data-v="box">Mi Palbox<i>${st.box.length}</i></button></div>`;
    if (t === 'all') {
      h += `<div class="toolbar"><input class="search" id="mq" placeholder="Buscar Pal…" value="${esc(ui.q)}" style="flex:1"><select class="sel" id="ms"><option value="no" ${ui.sort === 'no' ? 'selected' : ''}>Nº Paldex</option><option value="nm" ${ui.sort === 'nm' ? 'selected' : ''}>Nombre</option></select></div>
        <div class="chips scroll"><button class="chip el ${ui.el === 'all' ? 'on' : ''}" data-act="fel" data-v="all">Todos</button>${ELS.map((e) => `<button class="chip el ${ui.el === e ? 'on' : ''}" data-act="fel" data-v="${e}" aria-label="${ELN[st.lang][e]}"><img src="${src('icons/el/' + e + '.webp')}" alt=""></button>`).join('')}</div>
        <div class="chips scroll">${SU.map((s, k) => `<button class="chip ${ui.work === k ? 'on' : ''}" data-act="fw" data-v="${k}"><img src="${src('icons/su/' + s + '.webp')}" alt="">${SUN[st.lang][k]}</button>`).join('')}</div>
        <div class="hint" style="margin:8px 2px 0">Habilidad de compañero</div>
        <div class="chips scroll"><button class="chip ${ui.skill === 'all' ? 'on' : ''}" data-act="fs" data-v="all">Todas</button>${SKC.map((c) => `<button class="chip ${ui.skill === c[0] ? 'on' : ''}" data-act="fs" data-v="${c[0]}">${c[1]}</button>`).join('')}</div>
        <div class="chips"><button class="chip ${ui.own === 'all' ? 'on' : ''}" data-act="fo" data-v="all">Todos</button><button class="chip ${ui.own === 'have' ? 'on' : ''}" data-act="fo" data-v="have">Capturados</button><button class="chip ${ui.own === 'miss' ? 'on' : ''}" data-act="fo" data-v="miss">Me faltan</button></div>
        <div class="hint" id="mc" style="margin:6px 2px 10px"></div><div class="grid" id="mlist"></div>`;
      view.innerHTML = h;
      view.querySelectorAll('.chips.scroll .chip.on').forEach((c) => c.scrollIntoView({ inline: 'center', block: 'nearest' }));
      drawAll();
      $('#mq').oninput = (e) => { ui.q = e.target.value; drawAll(); };
      $('#ms').onchange = (e) => { ui.sort = e.target.value; drawAll(); };
    } else {
      const sp = Object.keys(OWN).length, rb = st.box.filter(rainbow).length;
      h += `<div class="card"><div class="row"><div class="sp"><b style="font-size:18px">${st.box.length}</b> <span class="hint">guardados · ${sp} especie${sp === 1 ? '' : 's'}</span>${rb ? `<div class="hint">${rb} con pasivas arcoíris</div>` : ''}</div><button class="btn sm" data-act="addbox">${IC.plus} Añadir</button></div><button class="btn ghost sm full" style="margin-top:12px" data-act="best">Mejores Pals para la base</button></div>
        <div class="toolbar"><input class="search" id="bq" placeholder="Buscar en tu Palbox…" value="${esc(ui.bq)}" style="flex:1"><select class="sel" id="bs"><option value="no" ${ui.bsort === 'no' ? 'selected' : ''}>Nº Paldex</option><option value="nm" ${ui.bsort === 'nm' ? 'selected' : ''}>Nombre</option><option value="cn" ${ui.bsort === 'cn' ? 'selected' : ''}>Cantidad</option></select></div>
        <div class="grid" id="blist" style="margin-top:10px"></div>
        ${st.box.length ? '<button class="btn ghost danger sm" style="margin-top:16px" data-act="clearbox">' + IC.trash + ' Eliminar todos</button>' : ''}`;
      view.innerHTML = h;
      drawBox();
      $('#bq').oninput = (e) => { ui.bq = e.target.value; drawBox(); };
      $('#bs').onchange = (e) => { ui.bsort = e.target.value; drawBox(); };
    }
  }
  function drawAll() {
    const k = norm(ui.q.trim());
    let ids = [];
    for (let i = 0; i < N; i++) {
      const p = P[i];
      if (!visible(i) || (k && !p.key.includes(k))) continue;
      if (ui.el !== 'all' && !p.el.includes(ui.el)) continue;
      if (ui.work >= 0 && !p.w[ui.work]) continue;
      if (ui.skill !== 'all' && !p.sc.includes(ui.skill)) continue;
      if (ui.own === 'have' && !have(i)) continue;
      if (ui.own === 'miss' && have(i)) continue;
      ids.push(i);
    }
    if (ui.work >= 0) ids.sort((a, b) => P[b].w[ui.work] - P[a].w[ui.work] || a - b);
    else if (ui.sort === 'nm') ids.sort((a, b) => nm(a).localeCompare(nm(b)));
    const total = P.filter((_, i) => visible(i)).length, got = Object.keys(OWN).filter((i) => visible(+i)).length;
    $('#mc').textContent = `${ids.length} Pals · ${got} de ${total} especies capturadas`;
    $('#mlist').innerHTML = ids.map((i) => `<button class="cell ${have(i) ? 'have' : ''}" data-act="detail" data-i="${i}">${img(i)}<span class="no">#${P[i].no}</span><span class="nm">${nm(i)}</span>${ui.skill !== 'all' && P[i].sk && P[i].sk.t ? `<span class="sk-s">${P[i].sk.t}</span>` : els(i)}${have(i) ? `<span class="cnt">×${OWN[i]}</span>` : ''}${ui.work >= 0 ? `<span class="lv">${P[i].w[ui.work]}</span>` : ''}</button>`).join('') || '<div class="empty" style="grid-column:1/-1">Sin resultados</div>';
  }
  function drawBox() {
    const k = norm(ui.bq.trim());
    let ids = Object.keys(OWN).map(Number).filter((i) => visible(i) && (!k || P[i].key.includes(k)));
    if (ui.bsort === 'nm') ids.sort((a, b) => nm(a).localeCompare(nm(b)));
    else if (ui.bsort === 'cn') ids.sort((a, b) => OWN[b] - OWN[a] || a - b);
    else ids.sort((a, b) => a - b);
    $('#blist').innerHTML = ids.map((i) => {
      const rb = st.box.some((b) => b.i === i && rainbow(b));
      return `<button class="cell have" data-act="boxsp" data-i="${i}">${img(i)}<span class="no">#${P[i].no}</span><span class="nm">${nm(i)}</span><span class="cnt">×${OWN[i]}</span>${rb ? '<span class="rb">★</span>' : ''}</button>`;
    }).join('') || `<div class="empty" style="grid-column:1/-1">${st.box.length ? 'Sin resultados' : 'Tu Palbox está vacío. Añade los Pals que ya tienes y marca su género y pasivas.'}</div>`;
  }

  /* ---------- 5. AJUSTES ---------- */
  const sw = (act, on, t, d) => `<button class="sw" data-act="${act}"><span class="t"><b>${t}</b><span>${d}</span></span><span class="tg ${on ? 'on' : ''}"></span></button>`;
  function vAj() {
    view.innerHTML = `<h2>Ajustes</h2><p class="lead">Apariencia, datos y copia de seguridad.</p>
      <div class="card"><h3>Apariencia</h3><div class="seg" style="margin:0"><button class="${st.theme === 'auto' ? 'on' : ''}" data-act="theme" data-v="auto">Sistema</button><button class="${st.theme === 'light' ? 'on' : ''}" data-act="theme" data-v="light">Claro</button><button class="${st.theme === 'dark' ? 'on' : ''}" data-act="theme" data-v="dark">Oscuro</button></div>
      ${sw('tgl-sp', st.splash, 'Pantalla de inicio', 'Muestra la ilustración al abrir la app.')}</div>
      <div class="card" style="padding:4px 16px">
      ${sw('tgl-t', st.terraria, 'Mostrar Pals de Terraria', 'Slimes, murciélagos y jefes del cruce con Terraria. Ocultos por defecto.')}
      ${sw('tgl-pr', st.passiveRoute, 'Pasivas en la ruta', 'Muestra la elección de pasivas y su plan en la pestaña Ruta.')}
      <div class="sw"><span class="t"><b>Idioma de nombres</b><span>Pals y pasivas.</span></span><select class="sel" id="lg"><option value="es" ${st.lang === 'es' ? 'selected' : ''}>Español</option><option value="en" ${st.lang === 'en' ? 'selected' : ''}>English</option></select></div></div>
      <div class="card"><h3>Copia de seguridad</h3><div class="hint">Guarda tu Palbox y ajustes. Para restaurar, pega aquí la copia y toca Importar.</div>
        <div class="row" style="margin-top:12px;gap:8px;flex-wrap:wrap"><button class="btn ghost sm" data-act="exp">Exportar</button><button class="btn ghost sm" data-act="imp">Importar</button><button class="btn ghost danger sm" data-act="reset">Borrar todo</button></div>
        <textarea class="box" id="bk" placeholder="Copia de seguridad…"></textarea></div>
      <div class="card"><img class="cover" src="${src('art/portada.webp')}" alt="Cría Palworld"><h3>Acerca de</h3><div class="about">Datos de cría de Palworld <b>1.0</b> (${D.n} Pals, ${(D.n * (D.n + 1)) / 2} combinaciones). Matriz de cría: PalBreedPlanner. Habilidades de compañero: OP.GG (op.gg/es/palworld). Iconos, nombres, elementos, estadísticas, aptitudes y pasivas: Palworld-Pal-Editor (KrisCris, GPLv3). Palworld y sus imágenes son de Pocketpair, Inc.; esta app es de fans y no está afiliada. Los cruces que dependen del género (Katress/Wixen) están incluidos; otros casos podrían faltar.</div></div>`;
    $('#lg').onchange = (e) => { st.lang = e.target.value; save(); toast('Idioma actualizado'); };
  }

  /* ---------- render + eventos ---------- */
  const views = { cria: vCria, ruta: vRuta, hab: vHab, mis: vMis, aj: vAj };
  const DAY3 = 3 * 864e5;
  function backupText() { return JSON.stringify({ v: 2, goals: st.goals, done: st.done, box: st.box, passives: st.passives, terraria: st.terraria, passiveRoute: st.passiveRoute, lang: st.lang, theme: st.theme }); }
  function bkBanner() {
    if (!st.box.length && !st.goals.length) return '';
    const now = Date.now();
    if (!st.bk) { st.bk = now; save(); return ''; }
    if (now - Math.max(st.bk, st.bkSnooze) < DAY3) return '';
    const d = Math.floor((now - st.bk) / 864e5);
    return `<div class="note bk"><div><b>Hace ${d} días sin respaldo.</b><div class="hint">Guarda una copia de tu Palbox por si borras los datos del navegador.</div></div><div class="row" style="gap:8px;margin-top:8px"><button class="btn sm" data-act="bkdl">Respaldar ahora</button><button class="btn ghost sm" data-act="bklater">Luego</button></div></div>`;
  }
  function render(keepScroll) {
    const y = view.scrollTop;
    document.querySelectorAll('#nav button').forEach((b) => b.classList.toggle('on', b.dataset.tab === st.tab));
    views[st.tab]();
    if (st.tab !== 'aj') view.insertAdjacentHTML('afterbegin', bkBanner());
    view.scrollTop = keepScroll ? y : 0;
  }
  function go(tab) { st.tab = tab; save(); render(); }

  $('#themebtn').onclick = () => {
    const cur = document.documentElement.getAttribute('data-theme');
    st.theme = cur === 'dark' ? 'light' : 'dark'; save(); applyTheme(); if (st.tab === 'aj') render(true);
  };

  document.addEventListener('click', (e) => {
    const nav = e.target.closest('#nav button');
    if (nav) return go(nav.dataset.tab);
    const a = e.target.closest('[data-act]');
    if (!a || !view.contains(a)) return;
    const act = a.dataset.act, d = a.dataset;
    switch (act) {
      case 'pick-f': return pickPal('Elegir padre (♂)', (i) => { st.f = i; pushRecent(); save(); render(true); }, { ownedFilter: true });
      case 'pick-m': return pickPal('Elegir madre (♀)', (i) => { st.m = i; pushRecent(); save(); render(true); }, { ownedFilter: true });
      case 'pick-t': return pickPal('Pal objetivo', (i) => { st.target = i; ui.all = false; save(); render(); });
      case 'swap': [st.f, st.m] = [st.m, st.f]; save(); return render(true);
      case 'recent': { const r = st.recent[+d.k]; st.f = r[0]; st.m = r[1]; save(); return render(true); }
      case 'goto-route': st.target = +d.i; ui.all = false; return go('ruta');
      case 'detail': return openSheet({ t: 'detail', i: +d.i });
      case 'mode': st.mode = d.v; save(); return render(true);
      case 'more': ui.all = !ui.all; return render(true);
      case 'stepdone': if (st.done[d.k]) delete st.done[d.k]; else st.done[d.k] = 1; save(); return render(true);
      case 'stepreset': { const r = C.route(st.target, OWN, st.terraria, st.mode); (r.steps || []).forEach((s) => delete st.done[s.a + '-' + s.b + '-' + s.c]); save(); return render(true); }
      case 'bkdl': { const j = backupText(); try { const u = URL.createObjectURL(new Blob([j], { type: 'application/json' })), l = document.createElement('a'); l.href = u; l.download = 'respaldo-cria-palworld.json'; document.body.appendChild(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); } catch (e) {} if (navigator.clipboard) navigator.clipboard.writeText(j).catch(() => {}); st.bk = Date.now(); save(); toast('Respaldo guardado'); return render(true); }
      case 'bklater': st.bkSnooze = Date.now(); save(); return render(true);
      case 'can': return openSheet({ t: 'can', all: false });
      case 'best': return openSheet({ t: 'best', w: 7 });
      case 'tgl-goal': { const g = +d.i, x = st.goals.indexOf(g); if (x >= 0) st.goals.splice(x, 1); else st.goals.push(g); save(); return render(true); }
      case 'goal': st.target = +d.i; ui.all = false; save(); return render();
      case 'rm-goal': st.goals = st.goals.filter((g) => g !== +d.i); save(); return render(true);
      case 'pick-pas': return askPassives('Pasivas deseadas', st.passives, 4, (sel) => { st.passives = sel; save(); });
      case 'rm-pas': st.passives = st.passives.filter((k) => k !== d.k); save(); return render(true);
      case 'tgl-pr': st.passiveRoute = !st.passiveRoute; save(); return render(true);
      case 'tgl-t': st.terraria = !st.terraria; save(); return render(true);
      case 'tgl-sp': st.splash = !st.splash; save(); return render(true);
      case 'theme': st.theme = d.v; save(); applyTheme(); return render(true);
      case 'mt': ui.misT = d.v; return render();
      case 'fel': ui.el = d.v; return render(true);
      case 'fw': ui.work = ui.work === +d.v ? -1 : +d.v; return render(true);
      case 'fo': ui.own = d.v; return render(true);
      case 'fs': ui.skill = d.v; return render(true);
      case 'boxsp': return openSheet({ t: 'box', i: +d.i });
      case 'addbox': return pickPal('Añadir a tu Palbox', (i) => { st.box.push({ id: ++st.seq, i, g: null, ps: [] }); recount(); save(); render(true); openSheet({ t: 'box', i }); });
      case 'clearbox': if (confirm('¿Eliminar todos los Pals de tu Palbox?')) { st.box = []; recount(); save(); render(true); } return;
      case 'hf': ui.hf = d.v; return render(true);
      case 'pas': {
        const i = st.passives.indexOf(d.k);
        if (i >= 0) st.passives.splice(i, 1);
        else if (st.passives.length >= 4) return toast('Máximo 4 pasivas');
        else st.passives.push(d.k);
        save(); return render(true);
      }
      case 'clear-pas': st.passives = []; save(); return render(true);
      case 'exp': {
        const txt = backupText(); st.bk = Date.now(); save();
        $('#bk').value = txt;
        if (navigator.clipboard) navigator.clipboard.writeText(txt).then(() => toast('Copia lista y copiada'), () => toast('Copia lista: cópiala del cuadro'));
        else toast('Copia lista: cópiala del cuadro');
        return;
      }
      case 'imp': try {
        const j = JSON.parse($('#bk').value);
        if (j.box) { st.box = j.box.filter((b) => b && P[b.i]).map((b) => ({ id: 0, i: b.i, g: b.g || null, ps: (b.ps || []).filter((k) => PAS[k]).slice(0, 4) })); }
        else if (j.owned) { st.box = []; Object.keys(j.owned).forEach((k) => { for (let n = 0; n < Math.min(j.owned[k], 99); n++) st.box.push({ id: 0, i: +k, g: null, ps: [] }); }); }
        st.box.forEach((b) => (b.id = ++st.seq));
        if (j.done) st.done = j.done;
        if (j.goals) st.goals = j.goals.filter((g) => P[g]);
        if (j.passives) st.passives = j.passives.filter((k) => PAS[k]).slice(0, 4);
        ['terraria', 'passiveRoute', 'lang', 'theme'].forEach((k) => j[k] !== undefined && (st[k] = j[k]));
        recount(); save(); applyTheme(); render(true); return toast('Importado');
      } catch (er) { return toast('Copia no válida'); }
      case 'reset': if (confirm('¿Borrar tu Palbox y ajustes?')) { st = Object.assign({}, def, { box: [], goals: [], done: {}, passives: [], recent: [] }); recount(); save(); applyTheme(); render(); } return;
    }
  });

  /* ---------- pantalla de inicio ---------- */
  function splash() {
    let seen = false; try { seen = sessionStorage.getItem('palcria.splash'); } catch (e) {}
    if (!st.splash || seen) return;
    const sp = $('#splash'); $('#spimg').src = src('art/inicio.webp'); sp.hidden = false;
    const close = () => {
      try { sessionStorage.setItem('palcria.splash', '1'); } catch (e) {}
      sp.classList.add('out'); setTimeout(() => (sp.hidden = true), 500);
    };
    sp.onclick = close; sp.onkeydown = (e) => (e.key === 'Enter' || e.key === ' ') && close();
  }

  applyTheme();
  render();
  splash();
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
