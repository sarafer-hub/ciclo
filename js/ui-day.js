(function () {
  const FLUJO = ['Seco', 'Pegajoso', 'Cremoso', 'Clara de huevo', 'Acuoso'];
  const EMOCIONES = 'Felicidad,Energía,Tranquilidad,Aburrimiento,Nostalgia,Distracción,Enfoque,Estrés,Cansancio,Tristeza,Irritabilidad,Ansiedad'.split(',');
  const SINTOMAS = 'Hambre,Dolor muscular,Dolor de espalda,Dolor de cabeza,Malestar estomacal,Gases,Náuseas,Fiebre,Tos,Insomnio,Dolor de estómago,Cansancio general,Acné,Caída de cabello,Cólicos,Hinchazón'.split(',');
  let store;
  try { localStorage.getItem('x'); store = Ciclo.crear(localStorage); }
  catch { store = Ciclo.crear({ getItem() { throw 0; }, setItem() {} }); }
  Ciclo.store = store;

  const $ = id => document.getElementById(id);
  const ficha = $('ficha'), campos = $('campos');
  let fecha;
  const opciones = (lista, base) => `<option value="">${base}</option>` + lista.map((t, i) => `<option value="${i + 1}">${t}</option>`).join('');
  const grupo = (nombre, titulo, lista) => `<fieldset><legend>${titulo}</legend>${lista.map(t => `<label class="op"><input type="checkbox" name="${nombre}" value="${t}">${t}</label>`).join('')}</fieldset>`;

  campos.innerHTML =
    `<div class="dos"><fieldset><legend>Sangrado</legend><select id="sangrado" aria-label="Sangrado">${opciones(Ciclo.SANGRADO.slice(1), Ciclo.SANGRADO[0])}</select></fieldset>` +
    `<fieldset><legend>Flujo</legend><select id="flujo" aria-label="Flujo"><option value="">Sin dato</option>${FLUJO.map(t => `<option>${t}</option>`).join('')}</select></fieldset></div>` +
    grupo('emociones', 'Emociones', EMOCIONES) + grupo('sintomas', 'Síntomas', SINTOMAS) +
    '<div class="dos"><fieldset><legend>Actividad sexual</legend>' + [['relaciones','Sexo'],['masturbacion','Masturbación'],['orgasmo','Orgasmo']].map(([id, t]) =>
      `<div class="conteo"><label class="op"><input type="checkbox" data-para="${id}">${t}</label><span><button type="button" data-id="${id}" data-n="-1" aria-label="Restar ${t}">−</button><output id="${id}">0</output><button type="button" data-id="${id}" data-n="1" aria-label="Sumar ${t}">+</button></span></div>`).join('') + '</fieldset>' +
    grupo('proteccion', 'Protección', ['Condón', 'Píldora del día después', 'Sin protección']) + '</div>' +
    '<fieldset><legend>Notas</legend><textarea id="notas" rows="2" aria-label="Notas"></textarea></fieldset>';

  const SEXO = ['relaciones', 'masturbacion', 'orgasmo'];
  const marcados = n => [...campos.querySelectorAll(`[name=${n}]:checked`)].map(c => c.value);
  const actual = () => ({
    sangrado: Number($('sangrado').value), flujo: $('flujo').value,
    emociones: marcados('emociones'), sintomas: marcados('sintomas'), proteccion: marcados('proteccion'), notas: $('notas').value,
    ...Object.fromEntries(SEXO.map(id => [id, Number($(id).value)]))
  });
  let inicial;
  const cambiado = () => JSON.stringify(actual()) !== inicial;
  function contar(id, n) {
    $(id).value = Math.max(0, Math.min(99, n));
    campos.querySelector(`[data-para=${id}]`).checked = Number($(id).value) > 0;
  }
  campos.addEventListener('change', e => { const id = e.target.dataset.para; if (id) contar(id, e.target.checked ? 1 : 0); });
  campos.addEventListener('click', e => { const { id, n } = e.target.dataset; if (n) contar(id, Number($(id).value) + Number(n)); });
  // «Sin protección» excluye las demás opciones
  campos.addEventListener('change', e => {
    if (e.target.name !== 'proteccion' || !e.target.checked) return;
    const sin = e.target.value === 'Sin protección';
    campos.querySelectorAll('[name=proteccion]').forEach(c => { if ((c.value === 'Sin protección') !== sin) c.checked = false; });
  });
  Ciclo.avisar = ok => {
    if (ok && !store.bloqueado) return true;
    const a = $('aviso');
    a.hidden = false;
    a.textContent = 'No se pudo leer o guardar en este navegador. Los cambios no quedarán guardados.';
    return false;
  };

  function llenar() {
    const d = store.leer(fecha);
    poblar(d);
  }
  function poblar(d) {
    $('sangrado').value = d.sangrado || '';
    $('flujo').value = d.flujo;
    $('notas').value = d.notas;
    SEXO.forEach(id => contar(id, d[id]));
    campos.querySelectorAll('[name]').forEach(c => c.checked = d[c.name].includes(c.value));
  }
  Ciclo.abrirDia = dia => {
    fecha = Ciclo.clave(dia);
    $('fecha').textContent = dia.toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    llenar();
    inicial = JSON.stringify(actual());
    ficha.showModal();
    ficha.scrollTop = 0;
  };
  const vacia = { sangrado: 0, flujo: '', emociones: [], sintomas: [], proteccion: [], notas: '', relaciones: 0, masturbacion: 0, orgasmo: 0 };
  $('limpiar').onclick = () => poblar(vacia);
  $('guardar').onclick = () => {
    if (Ciclo.avisar(store.poner(fecha, actual()))) ficha.close();
    else $('fecha').textContent = 'No se pudo guardar';
  };
  const cancelar = () => cambiado() ? $('confirmar').showModal() : ficha.close();
  $('cancelar').onclick = cancelar;
  ficha.addEventListener('cancel', e => { e.preventDefault(); cancelar(); });
  $('seguir').onclick = () => $('confirmar').close();
  $('descartar').onclick = () => { $('confirmar').close(); ficha.close(); };
})();
