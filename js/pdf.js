(function (g) {
  const COLOR = { 1: 'F4CCCC', 2: 'EA9999', 3: 'E06666', 4: 'CC0000', pred: 'BFE0FF', fertil: 'FFE98A', ovu: 'FFCF3F' };
  const rgb = h => [0, 2, 4].map(i => (parseInt(h.slice(i, i + 2), 16) / 255).toFixed(3)).join(' ');
  const limpio = t => String(t).replace(/[^\x20-\x7e\xa0-\xff]/g, '?').replace(/[\\()]/g, '\\$&');
  const texto = (x, y, t, s = 10) => `0 0 0 rg BT /F1 ${s} Tf ${x} ${y} Td (${limpio(t)}) Tj ET\n`;
  const caja = (x, y, w, h, c) => `${rgb(c)} rg 0.6 G ${x} ${y} ${w} ${h} re B\n`;

  function reporte(anio, dias, ajustes, hoy) {
    const marcas = Ciclo.fertilidad(dias, hoy, ajustes);
    let p1 = texto(40, 560, `Ciclo - Vista anual ${anio}`, 16);
    [...'EFMAMJJASOND'].forEach((l, m) => p1 += texto(80 + m * 58, 540, l));
    for (let n = 1; n <= 31; n++) {
      p1 += texto(45, 529 - n * 15, n, 8);
      for (let m = 0; m < 12; m++) {
        const d = new Date(anio, m, n);
        if (d.getMonth() !== m) continue;
        const f = Ciclo.clave(d), c = dias[f]?.sangrado || marcas[f];
        p1 += caja(62 + m * 58, 526 - n * 15, 54, 13, COLOR[c] || 'FFFFFF');
      }
    }
    [[1, 'Manchado'], [2, 'Ligero'], [3, 'Moderado'], [4, 'Abundante'], ['pred', 'Periodo previsto'], ['fertil', 'Fértil'], ['ovu', 'Ovulación']]
      .forEach(([c, t], i) => p1 += caja(40 + i * 108, 30, 12, 10, COLOR[c]) + texto(56 + i * 108, 31, t, 9));

    const lista = Ciclo.periodos(dias).filter(p => p.inicio.startsWith(anio + '-')), r = Ciclo.resumen(lista);
    let p2 = texto(40, 550, `Periodos de ${anio}`, 16), y = 525;
    const fila = c => { c.forEach((t, i) => p2 += texto(40 + i * 150, y, t)); y -= 16; };
    fila(['Inicio', 'Días de sangrado', 'Intensidad máxima', 'Días hasta el siguiente']);
    lista.forEach(p => fila([p.inicio, p.dias, Ciclo.SANGRADO[p.max], p.ciclo ?? '-']));
    y -= 10;
    p2 += texto(40, y, r ? `Ciclo promedio: ${r.promedio} días. Más corto: ${r.corto}. Más largo: ${r.largo}.` : 'Aún no hay datos para calcular ciclos.');
    for (const [k, t] of [['emociones', 'Emociones'], ['sintomas', 'Síntomas']]) {
      const n = {};
      for (const f in dias) if (f.startsWith(anio + '-')) for (const v of dias[f][k] || []) n[v] = (n[v] || 0) + 1;
      y -= 24; p2 += texto(40, y, `${t} más registrados`, 12);
      Object.entries(n).sort((a, b) => b[1] - a[1]).slice(0, 5).forEach(([v, c]) => { y -= 15; p2 += texto(50, y, `${v}: ${c}`); });
    }
    p2 += texto(40, 30, 'Estimación, no es un diagnóstico. No sirve como anticonceptivo.', 9);

    const pagina = c => `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 842 595] /Resources << /Font << /F1 3 0 R >> >> /Contents ${c} 0 R >>`;
    const flujo = s => `<< /Length ${s.length} >>\nstream\n${s}endstream`;
    const obj = ['<< /Type /Catalog /Pages 2 0 R >>', '<< /Type /Pages /Kids [4 0 R 5 0 R] /Count 2 >>',
      '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>', pagina(6), pagina(7), flujo(p1), flujo(p2)];
    let pdf = '%PDF-1.4\n';
    const pos = obj.map((o, i) => { const at = pdf.length; pdf += `${i + 1} 0 obj\n${o}\nendobj\n`; return at; });
    const x = pdf.length;
    pdf += `xref\n0 ${obj.length + 1}\n0000000000 65535 f \n` + pos.map(n => String(n).padStart(10, '0') + ' 00000 n \n').join('') +
      `trailer\n<< /Size ${obj.length + 1} /Root 1 0 R >>\nstartxref\n${x}\n%%EOF`;
    return Uint8Array.from(pdf, c => c.charCodeAt(0));
  }
  g.Ciclo.reporte = reporte;
})(globalThis);
