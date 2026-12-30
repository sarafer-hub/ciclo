const test = require('node:test'), assert = require('node:assert');
require('../js/calc.js');
const dias = {};
for (const f of ['2026-01-01', '2026-01-02', '2026-01-29', '2026-01-30']) dias[f] = { sangrado: 3 };
dias['2026-01-15'] = { sangrado: 1 };
test('periodos y ciclos; el manchado suelto no cuenta', () => {
  const p = Ciclo.periodos(dias);
  assert.deepEqual(p.map(x => [x.inicio, x.dias, x.ciclo]), [['2026-01-01', 2, 28], ['2026-01-29', 2, null]]);
  assert.equal(Ciclo.resumen(p).promedio, 28);
});
test('ovulación 14 días antes del siguiente inicio', () => {
  const m = Ciclo.fertilidad(dias, '2026-01-30');
  assert.equal(m['2026-01-15'], 'ovu'); assert.equal(m['2026-01-10'], 'fertil'); assert.equal(m['2026-02-12'], undefined);
});
test('predicción y método hormonal', () => {
  assert.equal(Ciclo.fertilidad(dias, '2026-01-30', { predicciones: true })['2026-02-12'], 'ovu');
  assert.deepEqual(Ciclo.fertilidad(dias, '2026-01-30', { metodo: 'pastillas' }), {});
});
