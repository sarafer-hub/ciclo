Ciclo.pintarAnio = (cal, y) => {
  const texto = t => Object.assign(document.createElement('span'), { className: 'cab', textContent: t });
  cal.append(texto(''), ...[...'EFMAMJJASOND'].map(texto));
  for (let n = 1; n <= 31; n++) {
    cal.append(texto(n));
    for (let m = 0; m < 12; m++) {
      const dia = new Date(y, m, n);
      cal.append(dia.getMonth() === m ? Ciclo.celda(dia, '') : Object.assign(document.createElement('span'), { className: 'nada' }));
    }
  }
};
