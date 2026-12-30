(function () {
  const $ = id => document.getElementById(id);
  $('info').onclick = () => $('dinfo').showModal();
  $('ajustes').onclick = () => {
    const a = Ciclo.store.ajustes();
    $('metodo').value = a.metodo; $('predicciones').checked = a.predicciones;
    $('dajustes').showModal();
  };
  $('aguardar').onclick = () => {
    if (Ciclo.avisar(Ciclo.store.ponerAjustes({ metodo: $('metodo').value, predicciones: $('predicciones').checked }))) $('dajustes').close();
  };
  $('acancelar').onclick = () => $('dajustes').close();
})();
