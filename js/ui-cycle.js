// Rueda del ciclo. atras = 0 es el ciclo actual; devuelve el título y cuántos ciclos hay
Ciclo.pintarCiclo = (cal, atras) => {
  const periodos = Ciclo.periodos(Ciclo.store.todos());
  const i = periodos.length - 1 - atras, p = periodos[i];
  if (!p) { cal.textContent = 'Registra el sangrado de un periodo para ver tu ciclo.'; return { titulo: 'Ciclo', total: 0 }; }
  const [y, m, d] = p.inicio.split('-').map(Number);
  const dia = n => new Date(y, m - 1, d + n);
  const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
  const actual = Math.round((hoy - dia(0)) / 864e5) + 1;
  const validos = periodos.map(x => x.ciclo).filter(c => c >= 21 && c <= 45).slice(-6);
  const estimado = validos.length ? Math.round(validos.reduce((a, b) => a + b) / validos.length) : 28;
  const largo = p.ciclo || estimado;
  const total = p.ciclo || Math.min(60, Math.max(estimado, actual));
  // Cada día es un sector anular (dovela) dibujado en SVG
  const NS = 'http://www.w3.org/2000/svg';
  const crear = (tipo, atr, texto) => {
    const e = document.createElementNS(NS, tipo);
    for (const k in atr) e.setAttribute(k, atr[k]);
    if (texto !== undefined) e.textContent = texto;
    return e;
  };
  const svg = crear('svg', { viewBox: '0 0 400 400' });
  const punto = (r, a) => `${(200 + r * Math.cos(a)).toFixed(1)} ${(200 + r * Math.sin(a)).toFixed(1)}`;
  const paso = 2 * Math.PI / total, borde = 0.0075;
  let deHoy;
  for (let n = 0; n < total; n++) {
    const fecha = dia(n), c = Ciclo.celda(fecha, '');
    const a1 = -Math.PI / 2 + (n - .5) * paso + borde, a2 = -Math.PI / 2 + (n + .5) * paso - borde;
    const medio = -Math.PI / 2 + n * paso, x = 200 + 155 * Math.cos(medio), y = 200 + 155 * Math.sin(medio);
    const g = crear('g', { class: c.className, role: 'button', tabindex: 0, 'aria-label': c.title });
    g.append(crear('title', {}, c.title),
      crear('path', { d: `M${punto(197, a1)}A197 197 0 0 1 ${punto(197, a2)}L${punto(115, a2)}A115 115 0 0 0 ${punto(115, a1)}Z` }),
      crear('text', { x, y: y + 4, class: 'num' }, n + 1));
    if (c.classList.contains('punto')) g.append(crear('circle', { cx: 200 + 128 * Math.cos(medio), cy: 200 + 128 * Math.sin(medio), r: 3 }));
    g.onclick = c.onclick;
    g.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); c.onclick(); } };
    if (c.classList.contains('hoy')) deHoy = g;
    svg.append(g);
  }
  if (deHoy) svg.append(deHoy); // al final, para que su borde quede encima
  cal.append(svg);
  const faltan = largo - actual + 1;
  const centro = document.createElement('p');
  centro.className = 'centro';
  centro.innerHTML = p.ciclo ? `<b>${p.ciclo} días</b>duró este ciclo`
    : `<b>Día ${actual}</b>` + (!Ciclo.store.ajustes().predicciones ? 'de tu ciclo'
      : faltan > 0 ? `Próximo periodo en ${faltan} ${faltan === 1 ? 'día' : 'días'}` : 'Periodo esperado');
  if (!p.ciclo) centro.querySelector('b').after(Object.assign(document.createElement('span'), { textContent: hoy.toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' }) }));
  cal.append(centro);
  const corta = f => f.toLocaleDateString('es', { day: 'numeric', month: 'short' });
  return { titulo: `${corta(dia(0))} – ${corta(dia(total - 1))}`, total: periodos.length };
};
