(function (g) {
  const CLAVE = 'ciclo:v1';
  const SANGRADO = ['Sin sangrado', 'Manchado', 'Ligero', 'Moderado', 'Abundante'];
  const vacio = d => !d.sangrado && !d.flujo && !d.emociones?.length && !d.sintomas?.length && !d.notas?.trim() &&
    !d.proteccion?.length && !d.relaciones && !d.masturbacion && !d.orgasmo;

  // memoria: cualquier objeto con getItem/setItem (localStorage o uno de prueba)
  function crear(memoria) {
    let dias = {}, ajustes = {}, bloqueado = false;
    try {
      const txt = memoria.getItem(CLAVE);
      if (txt) ({ dias = {}, ajustes = {} } = JSON.parse(txt));
    } catch { bloqueado = true; } // no sobrescribir datos que no se pudieron leer
    function guardar() {
      if (bloqueado) return false;
      try { memoria.setItem(CLAVE, JSON.stringify({ version: 1, dias, ajustes })); return true; }
      catch { return false; }
    }
    return {
      get bloqueado() { return bloqueado; },
      leer: f => ({ sangrado: 0, flujo: '', emociones: [], sintomas: [], proteccion: [], notas: '', relaciones: 0, masturbacion: 0, orgasmo: 0, ...dias[f] }),
      todos: () => dias,
      ajustes: () => ({ metodo: '', predicciones: true, ...ajustes }),
      ponerAjustes(a) { ajustes = a; return guardar(); },
      reemplazar(x) { dias = x.dias; ajustes = x.ajustes; bloqueado = false; return guardar(); },
      hay: f => f in dias,
      poner(f, d) { if (vacio(d)) delete dias[f]; else dias[f] = d; return guardar(); },
      borrar(f) { delete dias[f]; return guardar(); }
    };
  }
  const clave = d => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-');
  // Revisa una copia importada y solo deja pasar campos conocidos
  function validar(x) {
    const mal = () => { throw new Error('copia no válida'); };
    if (x?.app !== 'ciclo' || typeof x.dias !== 'object' || !x.dias) mal();
    const dias = {};
    for (const [f, d] of Object.entries(x.dias)) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(f) || !d) mal();
      const n = (v, max) => Number.isInteger(v) && v >= 0 && v <= max ? v : v === undefined ? 0 : mal();
      const l = v => v === undefined ? [] : Array.isArray(v) && v.every(t => typeof t === 'string') ? v : mal();
      dias[f] = { sangrado: n(d.sangrado, 4), flujo: String(d.flujo || ''), notas: String(d.notas || ''),
        emociones: l(d.emociones), sintomas: l(d.sintomas), proteccion: l(d.proteccion),
        relaciones: n(d.relaciones, 99), masturbacion: n(d.masturbacion, 99), orgasmo: n(d.orgasmo, 99) };
    }
    return { dias, ajustes: { metodo: String(x.ajustes?.metodo || ''), predicciones: x.ajustes?.predicciones !== false } };
  }
  g.Ciclo = Object.assign(g.Ciclo || {}, { crear, clave, validar, SANGRADO });
})(globalThis);
