const test = require('node:test'), assert = require('node:assert');
require('../js/store.js');
const falsa = (ini) => { const m = new Map(ini); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), m }; };
test('guarda y recupera', () => {
  const m = falsa();
  Ciclo.crear(m).poner('2026-12-30', { sangrado: 3, flujo: '', emociones: [], sintomas: [], notas: '' });
  assert.equal(Ciclo.crear(m).leer('2026-12-30').sangrado, 3);
});
test('un día vacío no se guarda', () => {
  const s = Ciclo.crear(falsa());
  s.poner('2026-12-30', { sangrado: 0, flujo: '', emociones: [], sintomas: [], notas: '  ' });
  assert.equal(s.hay('2026-12-30'), false);
});
test('no sobrescribe datos dañados', () => {
  const m = falsa([['ciclo:v1', '{mal']]);
  assert.equal(Ciclo.crear(m).borrar('x'), false);
  assert.equal(m.m.get('ciclo:v1'), '{mal');
});
test('fecha local', () => assert.equal(Ciclo.clave(new Date(2026, 0, 5)), '2026-01-05'));
