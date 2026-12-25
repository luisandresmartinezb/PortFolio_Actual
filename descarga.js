// Centraliza los nombres de descarga. Para el CV, la fecha se calcula en
// cada clic con el reloj local del dispositivo, nunca al cargar la página.
function nombreDescargaCv(fecha = new Date()) {
  const dia = String(fecha.getDate()).padStart(2, '0');
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const anio = String(fecha.getFullYear()).padStart(4, '0');
  return `CV-Luis-Andres-Martinez-Berraquero ${dia}-${mes}-${anio}.pdf`;
}

function nombreDescarga(button, fecha = new Date()) {
  if (button.dataset.download === 'CV') return nombreDescargaCv(fecha);
  const dia = String(fecha.getDate()).padStart(2, '0');
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const prefijo = button.dataset.filename || `Luis_Andres_Martinez-${button.dataset.download}`;
  return `${prefijo}_${dia}-${mes}-${fecha.getFullYear()}.pdf`;
}

function actualizarTitulo(button) {
  document.title = nombreDescarga(button);
}

document.querySelectorAll('[data-download]').forEach(button => {
  button.addEventListener('click', () => {
    // Construir ahora el nombre evita fechas obsoletas en pestañas abiertas.
    const link = document.createElement('a');
    link.href = button.dataset.pdf;
    link.download = nombreDescarga(button);
    document.body.appendChild(link);
    link.click();
    link.remove();
  });
  if (button.dataset.download === 'CV') {
    button.addEventListener('focus', () => actualizarTitulo(button));
    button.addEventListener('mouseenter', () => actualizarTitulo(button));
  }
});

document.querySelectorAll('[data-print]').forEach(button => {
  button.addEventListener('click', () => {
    const cvButton = document.querySelector('[data-download="CV"]');
    if (cvButton) actualizarTitulo(cvButton);
    window.print();
  });
});

window.addEventListener('beforeprint', () => {
  const cvButton = document.querySelector('[data-download="CV"]');
  if (cvButton) actualizarTitulo(cvButton);
});
