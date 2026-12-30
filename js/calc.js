(function (g) {
  const num = f => Date.parse(f + 'T00:00:00Z') / 864e5;
  const fecha = n => new Date(n * 864e5).toISOString().slice(0, 10);
  const HORMONAL = ['pastillas', 'diu-hormonal', 'inyeccion', 'anillo', 'parche', 'implante'];
  // Periodo: racha de días con sangrado que incluye alguno más fuerte que manchado
  function periodos(dias) {
    const rachas = [];
    for (const f of Object.keys(dias).filter(f => dias[f].sangrado > 0).sort()) {
      const n = num(f), r = rachas.at(-1), s = dias[f].sangrado;
      if (r && n === r.ini + r.dias) { r.dias++; r.max = Math.max(r.max, s); }
      else rachas.push({ ini: n, dias: 1, max: s });
    }
    const p = rachas.filter(r => r.max > 1);
    return p.map((r, i) => ({ inicio: fecha(r.ini), dias: r.dias, max: r.max, ciclo: p[i + 1] ? p[i + 1].ini - r.ini : null }));
  }
  function resumen(lista) {
    const c = lista.map(p => p.ciclo).filter(Boolean);
    return c.length ? { promedio: Math.round(c.reduce((a, b) => a + b) / c.length), corto: Math.min(...c), largo: Math.max(...c) } : null;
  }
  // Devuelve {fecha: 'ovu' | 'fertil'}
  function fertilidad(dias, hoy, { metodo = '', predicciones = false } = {}) {
    const marcas = {}, hormonal = HORMONAL.includes(metodo);
    const p = periodos(dias), valido = c => c >= 21 && c <= 45;
    const marcar = (ovu, desde) => {
      for (let n = ovu - 5; n <= ovu + 1; n++) if (n >= desde && marcas[fecha(n)] !== 'ovu') marcas[fecha(n)] = n === ovu ? 'ovu' : 'fertil';
    };
    if (!hormonal) p.forEach(x => valido(x.ciclo) && marcar(num(x.inicio) + x.ciclo - 14, -Infinity));
    if (predicciones && p.length) {
      const c = p.map(x => x.ciclo).filter(valido).slice(-6);
      const largo = c.length ? Math.round(c.reduce((a, b) => a + b) / c.length) : 28;
      const dur = Math.round(p.slice(-6).reduce((a, x) => a + x.dias, 0) / Math.min(p.length, 6));
      for (let i = 1; i <= 6; i++) {
        const ini = num(p.at(-1).inicio) + i * largo;
        if (!hormonal) marcar(ini - 14, num(hoy));
        for (let n = Math.max(ini, num(hoy)); n < ini + dur; n++) marcas[fecha(n)] = 'pred';
      }
    }
    return marcas;
  }
  g.Ciclo = Object.assign(g.Ciclo || {}, { periodos, resumen, fertilidad, HORMONAL });
})(globalThis);
