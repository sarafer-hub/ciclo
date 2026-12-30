(function () {
  const $ = id => document.getElementById(id);
  let ref = new Date();
  let vista = 'mes', marcas = {}, atras = 0, ciclos = 0;
  Ciclo.celda = (dia, texto) => {
    const f = Ciclo.clave(dia), d = Ciclo.store.leer(f);
    const b = document.createElement('button');
    b.textContent = texto;
    b.className = 'dia';
    const lista = [...d.emociones, ...d.sintomas];
    for (const [k, t] of [['relaciones', 'Sexo'], ['masturbacion', 'Masturbación'], ['orgasmo', 'Orgasmo']]) if (d[k]) lista.push(`${t}: ${d[k]}`);
    if (d.proteccion.length) lista.push('Protección: ' + d.proteccion.join(', '));
    if (d.flujo) lista.unshift('Flujo: ' + d.flujo);
    if (d.notas.trim()) lista.push(d.notas.trim());
    const registrado = lista.length > 0;
    if (d.sangrado) b.classList.add('s' + d.sangrado);
    else if (marcas[f]) { b.classList.add(marcas[f]); lista.unshift({ ovu: 'Ovulación estimada', fertil: 'Ventana fértil estimada', pred: 'Periodo previsto' }[marcas[f]]); }
    if (registrado) b.classList.add('punto');
    if (f === Ciclo.clave(new Date())) b.classList.add('hoy');
    const resumen = [dia.toLocaleDateString('es', { day: 'numeric', month: 'long' }), Ciclo.SANGRADO[d.sangrado], ...lista].join('\n');
    b.title = resumen;
    b.setAttribute('aria-label', resumen);
    b.onclick = () => Ciclo.abrirDia(dia);
    return b;
  };
  function pintar() {
    const y = ref.getFullYear(), m = ref.getMonth(), cal = $('calendario'), a = Ciclo.store.ajustes();
    marcas = Ciclo.fertilidad(Ciclo.store.todos(), Ciclo.clave(new Date()), a);
    for (const v of ['mes', 'anio', 'ciclo', 'resumen']) $('v' + v).setAttribute('aria-pressed', vista === v);
    cal.className = { mes: 'rejilla', anio: 'anio', ciclo: 'rueda', resumen: 'resumen' }[vista];
    cal.innerHTML = '';
    $('mes').textContent = vista === 'mes' ? new Date(y, m, 1).toLocaleDateString('es', { month: 'long', year: 'numeric' }) : y;
    $('leyenda').textContent = Ciclo.HORMONAL.includes(a.metodo)
      ? 'Azul: periodo previsto. Con un método hormonal no se estima la ovulación.'
      : 'Azul: periodo previsto. Amarillo: ventana fértil estimada; más oscuro: ovulación. No sirve como anticonceptivo.';
    $('pdf').hidden = vista !== 'resumen';
    $('pdf').onclick = () => Ciclo.descargar(`ciclo-reporte-${y}.pdf`, Ciclo.reporte(y, Ciclo.store.todos(), a, Ciclo.clave(new Date())), 'application/pdf');
    if (vista === 'ciclo') {
      const r = Ciclo.pintarCiclo(cal, atras);
      $('mes').textContent = r.titulo; ciclos = r.total;
      return;
    }
    if (vista === 'anio') return Ciclo.pintarAnio(cal, y);
    if (vista === 'resumen') return pintarResumen(cal, y);
    cal.innerHTML = ['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(d => `<span class="cab">${d}</span>`).join('');
    const huecos = (new Date(y, m, 1).getDay() + 6) % 7;
    for (let i = 0; i < huecos; i++) cal.append(document.createElement('span'));
    for (let n = 1; n <= new Date(y, m + 1, 0).getDate(); n++) cal.append(Ciclo.celda(new Date(y, m, n), n));
  }
  function pintarResumen(cal, y) {
    const lista = Ciclo.periodos(Ciclo.store.todos()).filter(p => p.inicio.startsWith(y + '-'));
    if (!lista.length) { cal.textContent = 'No hay periodos en este año. Registra el sangrado en el calendario.'; return; }
    const r = Ciclo.resumen(lista);
    const filas = lista.map(p => `<tr><td>${new Date(p.inicio + 'T12:00').toLocaleDateString('es', { day: 'numeric', month: 'short' })}</td><td>${p.dias}</td><td>${Ciclo.SANGRADO[p.max]}</td><td>${p.ciclo ?? '—'}</td></tr>`).join('');
    cal.innerHTML = `<p>${r ? `Ciclo promedio: <b>${r.promedio} días</b>. Más corto: ${r.corto}. Más largo: ${r.largo}.` : 'Se necesitan dos periodos para calcular ciclos.'}</p>
      <table><tr><th>Inicio</th><th>Días de sangrado</th><th>Máximo</th><th>Días del ciclo</th></tr>${filas}</table>`;
  }
  const mover = n => { if (vista === 'ciclo') atras = Math.max(0, Math.min(ciclos - 1, atras - n)); else ref = vista === 'mes' ? new Date(ref.getFullYear(), ref.getMonth() + n, 1) : new Date(ref.getFullYear() + n, ref.getMonth(), 1); pintar(); };
  for (const v of ['mes', 'anio', 'ciclo', 'resumen']) $('v' + v).onclick = () => { vista = v; pintar(); };
  $('dajustes').addEventListener('close', pintar);
  $('ant').onclick = () => mover(-1);
  $('sig').onclick = () => mover(1);
  $('hoy').onclick = () => { ref = new Date(); atras = 0; pintar(); };
  $('ficha').addEventListener('close', pintar);
  pintar();
  Ciclo.avisar(true);
  navigator.storage?.persist?.();
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js');
})();
