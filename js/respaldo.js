(function () {
  const $ = id => document.getElementById(id);
  Ciclo.descargar = (nombre, contenido, tipo) => {
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([contenido], { type: tipo })), download: nombre });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  };
  const hoy = () => Ciclo.clave(new Date());
  $('exportar').onclick = () => Ciclo.descargar(`ciclo-copia-${hoy()}.json`, JSON.stringify({ app: 'ciclo', version: 1, dias: Ciclo.store.todos(), ajustes: Ciclo.store.ajustes() }), 'application/json');
  $('csv').onclick = () => {
    const col = ['sangrado', 'flujo', 'emociones', 'sintomas', 'proteccion', 'relaciones', 'masturbacion', 'orgasmo', 'notas'];
    const celda = v => { let t = Array.isArray(v) ? v.join('; ') : String(v ?? ''); if (/^[=+\-@]/.test(t)) t = "'" + t; return `"${t.replace(/"/g, '""')}"`; };
    const filas = Object.keys(Ciclo.store.todos()).sort().map(f => { const d = Ciclo.store.leer(f); return [f, ...col.map(c => celda(c === 'sangrado' ? Ciclo.SANGRADO[d[c]] : d[c]))].join(','); });
    Ciclo.descargar(`ciclo-${hoy()}.csv`, '\ufeff' + ['fecha', ...col].join(',').replace('relaciones', 'sexo') + '\n' + filas.join('\n'), 'text/csv');
  };
  $('importar').onchange = async e => {
    const archivo = e.target.files[0];
    e.target.value = '';
    if (!archivo) return;
    let datos;
    try { datos = Ciclo.validar(JSON.parse(await archivo.text())); }
    catch { return alert('Ese archivo no es una copia de Ciclo válida.'); }
    if (confirm(`Se reemplazarán tus datos por los ${Object.keys(datos.dias).length} días de la copia. ¿Continuar?`) && Ciclo.avisar(Ciclo.store.reemplazar(datos))) $('dajustes').close();
  };
  $('borrartodo').onclick = () => {
    if (confirm('¿Borrar TODOS tus datos? No se puede deshacer.') && Ciclo.avisar(Ciclo.store.reemplazar({ dias: {}, ajustes: {} }))) $('dajustes').close();
  };
})();
