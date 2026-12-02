/* Lógica pura de cría: sin DOM, para poder probarla aparte. */
(function (g) {
  const D = g.PALDATA, N = D.n, P = D.pals;
  const idxOf = {};
  P.forEach((p, i) => (idxOf[p.en] = i));
  const KAT = idxOf['Katress'], WIX = idxOf['Wixen'];

  const isGenderPair = (a, b) => (a === KAT && b === WIX) || (a === WIX && b === KAT);

  // hijo según matriz (sin género)
  const child = (a, b) => D.matrix[a * N + b];

  // hijo con padre (macho) y madre (hembra); respeta combos que dependen del género
  function breed(father, mother) {
    for (const [x, y, z] of D.gender) if (x === father && y === mother) return { child: z, genderNote: true };
    return { child: child(father, mother), genderNote: isGenderPair(father, mother) };
  }

  // Aristas para la ruta: cada una es un cruce a(padre) + b(madre) -> hijo.
  // fa: 1 si a debe ser macho y b hembra (solo combos con género), 0 si da igual.
  const EDGES = [];
  for (let a = 0; a < N; a++)
    for (let b = a + 1; b < N; b++) {
      if (isGenderPair(a, b)) {
        for (const [x, y, z] of D.gender) if ((x === a && y === b) || (x === b && y === a)) EDGES.push({ a: x, b: y, c: z, fa: 1 });
        continue;
      }
      const c = child(a, b);
      if (c === a || c === b) continue; // no aporta una especie nueva
      EDGES.push({ a, b, c, fa: 0 });
    }

  // ¿Qué se puede usar? (Pals de Terraria ocultos salvo que se activen)
  const allowed = (i, allowT) => allowT || !P[i].terraria;

  // Combinaciones directas que dan `target`
  function direct(target, allowT) {
    return EDGES.filter((e) => e.c === target && allowed(e.a, allowT) && allowed(e.b, allowT));
  }

  // Ruta más corta (primero menos generaciones, luego menos cruces) usando solo lo que tienes.
  function route(target, counts, allowT, mode) {
    const better = (d, c, cur) => !cur || (mode === 'steps' ? c < cur.c || (c === cur.c && d < cur.d) : d < cur.d || (d === cur.d && c < cur.c));
    const best = new Array(N).fill(null);
    for (const k in counts) {
      const i = +k;
      if (counts[k] > 0 && allowed(i, allowT)) best[i] = { d: 0, c: 0, e: null };
    }
    if (best[target]) return { have: true, steps: [], depth: 0 };
    let changed = true, guard = 0;
    while (changed && guard++ < 40) {
      changed = false;
      for (const e of EDGES) {
        if (!allowed(e.a, allowT) || !allowed(e.b, allowT) || !allowed(e.c, allowT)) continue;
        const A = best[e.a], B = best[e.b];
        if (!A || !B) continue;
        const d = Math.max(A.d, B.d) + 1, c = A.c + B.c + 1, cur = best[e.c];
        if (better(d, c, cur)) {
          best[e.c] = { d, c, e };
          changed = true;
        }
      }
    }
    const t = best[target];
    if (!t) return { have: false, steps: null };
    const steps = [], seen = new Set();
    (function walk(i) {
      const b = best[i];
      if (!b || b.d === 0 || seen.has(i)) return;
      seen.add(i);
      walk(b.e.a);
      walk(b.e.b);
      steps.push({ a: b.e.a, b: b.e.b, c: i, fa: b.e.fa });
    })(target);
    return { have: false, steps, depth: t.d };
  }

  g.PalCore = { P, N, idxOf, child, breed, direct, route, isGenderPair, EDGES };
})(typeof window !== 'undefined' ? window : globalThis);
