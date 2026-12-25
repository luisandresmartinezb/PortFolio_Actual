// Mide la hoja con las reglas de papel antes de abrir el diálogo de impresión.
const printStyles = document.querySelector('#print-layout');
const sheet = document.querySelector('.cv');
function fitA4() {
  printStyles.media = 'all';
  sheet.style.zoom = '1';
  const available = 275 * 96 / 25.4;
  const height = sheet.getBoundingClientRect().height;
  if (height > available) sheet.style.zoom = String(available / height);
}
window.addEventListener('beforeprint', fitA4);
window.addEventListener('afterprint', () => {
  printStyles.media = 'print';
  sheet.style.removeProperty('zoom');
});

// Tema claro/oscuro compartido con portfolio y carta.
(() => {
  const root = document.documentElement;
  // La clave compartida mantiene el mismo tema al navegar entre documentos.
  const saved = localStorage.getItem('portfolio-theme');
  const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
  root.dataset.theme = saved || (prefersLight ? 'light' : 'dark');
  const btn = document.querySelector('[data-theme-toggle]');
  const paint = () => { if (btn) btn.textContent = root.dataset.theme === 'dark' ? '☀' : '☾'; };
  paint();
  // Guardamos la selección y actualizamos el icono del botón.
  btn?.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('portfolio-theme', root.dataset.theme);
    paint();
  });
})();
