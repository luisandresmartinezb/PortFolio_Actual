/**
 * Portfolio profesional - JavaScript principal
 * ---------------------------------------------
 * Responsabilidades:
 * - Navegación e interacciones de la interfaz.
 * - Cambio de tema.
 * - Comportamiento responsive.
 * - Mejoras de experiencia de usuario.
 *
 * El código se mantiene sin minificar para que pueda revisarse
 * y estudiarse directamente desde GitHub.
 */

(() => {
  const root = document.documentElement;
  // Si el navegador bloquea el almacenamiento, se usa la preferencia del sistema.
  let saved;
  try { saved = localStorage.getItem('portfolio-theme'); } catch {}
  const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
  root.dataset.theme = ['light', 'dark'].includes(saved) ? saved : (prefersLight ? 'light' : 'dark');

  // El icono indica el tema al que se puede cambiar.
  const themeToggle = document.getElementById('themeToggle');
  const updateThemeIcon = () => { if(themeToggle) themeToggle.textContent = root.dataset.theme === 'dark' ? '☀' : '◐'; };
  updateThemeIcon();
  themeToggle?.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('portfolio-theme', root.dataset.theme); } catch {}
    updateThemeIcon();
  });

  // Sincronizamos la visibilidad del menú con el estado que leen los lectores de pantalla.
  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');
  const spanish = root.lang === 'es';
  const setMenu = (open) => {
    navLinks?.classList.toggle('open', open);
    menuToggle?.setAttribute('aria-expanded', String(open));
    menuToggle?.setAttribute('aria-label', spanish
      ? (open ? 'Cerrar menú' : 'Abrir menú')
      : (open ? 'Close menu' : 'Open menu'));
  };
  setMenu(false);
  menuToggle?.addEventListener('click', () => setMenu(!navLinks?.classList.contains('open')));
  navLinks?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && navLinks?.classList.contains('open')) {
      setMenu(false);
      menuToggle?.focus();
    }
  });
})();
// Los dos idiomas comparten identificadores para conservar la sección al cambiar de página.
document.querySelectorAll('.language-switch a, .mobile-language-switch a').forEach(link => {
  link.addEventListener('click', () => {
    if (window.location.hash) link.href = link.getAttribute('href').split('#')[0] + window.location.hash;
  });
});

// El clic revela el teléfono y solicita al sistema abrir la aplicación de llamadas.
const telefono = document.getElementById("telefono");
const botonTelefono = document.getElementById("mostrarTelefono");
if (telefono && botonTelefono) {
  botonTelefono.addEventListener("click", () => {
    telefono.innerHTML = '<a href="tel:+34643903560">+34 643 903 560</a>';
    window.location.href = "tel:+34643903560";
  });
}

// El diálogo nativo gestiona el foco y Escape. La imagen se carga al abrirlo.
const certModal = document.getElementById('certModal');
const certModalImage = document.getElementById('certModalImage');
if (certModal && certModalImage) {
  document.querySelectorAll('[data-cert]').forEach(button => {
    button.addEventListener('click', () => {
      certModalImage.src = button.dataset.cert;
      certModalImage.alt = button.querySelector('img')?.alt || button.textContent.trim();
      certModal.showModal();
    });
  });
  document.getElementById('closeCert')?.addEventListener('click', () => certModal.close());
  certModal.addEventListener('click', event => {
    if (event.target === certModal) certModal.close();
  });
}

(() => {
  const es = document.documentElement.lang === 'es';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  // Cada posición del listado corresponde a una tarjeta y a sus etiquetas de tecnología.
  const cards = [...document.querySelectorAll('.featured-project, .projects-grid .project-card')];
  const filters = document.createElement('div');
  filters.className = 'filters';
  filters.setAttribute('role', 'group');
  filters.setAttribute('aria-label', es ? 'Filtrar por tecnología' : 'Filter by technology');
  const status = document.createElement('output');
  const stacks = cards.map(card => [...card.querySelectorAll('.tags span')].map(tag => tag.textContent.trim()));
  const technologies = ['Angular', 'React', '.NET', 'Python'];
  // El valor vacío representa todos los proyectos. Se omiten tecnologías sin resultados.
  for (const tech of ['', ...technologies]) {
    const matches = stacks.map(tags => !tech || tags.includes(tech));
    const count = matches.filter(Boolean).length;
    if (!count) continue;
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = tech || (es ? 'Todos' : 'All');
    button.setAttribute('aria-pressed', String(!tech));
    // El filtro conserva el orden original y actualiza el contador y el botón seleccionado.
    button.onclick = () => {
      filters.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
      cards.forEach((card, i) => { card.hidden = !matches[i]; });
      status.textContent = count + ' / ' + cards.length;
    };
    filters.append(button);
  }
  status.textContent = cards.length + ' / ' + cards.length;
  filters.append(status);
  cards[0]?.before(filters);

  // La barra y el menú reflejan la posición de lectura de la página.
  const bar = document.createElement('div');
  bar.className = 'read-progress';
  document.body.append(bar);
  const links = [...document.querySelectorAll('.nav-links > a[href^="#"]')];
  const sections = links.map(a => document.querySelector(a.hash));
  let pending = false;
  function update() {
    pending = false;
    // La distancia desplazable excluye el alto de la ventana. Evitamos dividir por cero.
    const distance = document.documentElement.scrollHeight - innerHeight;
    const progress = Math.min(1, Math.max(0, scrollY / Math.max(distance, 1)));
    bar.style.transform = 'scaleX(' + progress + ')';
    // Se activa la última sección que ha alcanzado el tercio superior de la ventana.
    let active = 0;
    sections.forEach((section, i) => {
      if (section && (section.getBoundingClientRect().top <= innerHeight * .34 || progress >= .999)) active = i;
    });
    links.forEach((link, i) => {
      if (i === active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  // Agrupamos los eventos de desplazamiento y tamaño en una actualización por fotograma.
  function schedule() {
    if (!pending) requestAnimationFrame(update);
    pending = true;
  }
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  // Al filtrar tarjetas cambia la altura del documento aunque la ventana conserve su tamaño.
  if ('ResizeObserver' in window) new ResizeObserver(schedule).observe(document.body);
  update();

  // Cada bloque se anima una sola vez. Sin esta API el contenido sigue visible.
  if ('IntersectionObserver' in window && Element.prototype.animate) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(({target, isIntersecting}) => {
        if (!isIntersecting) return;
        observer.unobserve(target);
        if (!reduced.matches && !target.matches(':focus-within')) {
          target.animate([{opacity: 0, translate: '0 22px'}, {opacity: 1, translate: '0 0'}],
            {duration: 580, easing: 'cubic-bezier(.2,.8,.2,1)'});
        }
      });
    });
    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
  }
})();

// Acciones disponibles en ambos idiomas. Los enlaces a GitHub siguen siendo independientes.
(() => {
  const es = document.documentElement.lang === 'es';
  const dialog = document.querySelector('#preview');
  const title = dialog.querySelector('h2');
  const image = dialog.querySelector('img');
  const repo = dialog.querySelector('a');
  document.querySelectorAll('.project-image').forEach(figure => {
    const card = figure.closest('article');
    const heading = card.querySelector('h3').textContent.trim();
    const button = document.createElement('button');
    button.className = 'zoom';
    button.setAttribute('aria-label', (es ? 'Ampliar captura de ' : 'Enlarge screenshot of ') + heading);
    button.setAttribute('aria-haspopup', 'dialog');
    button.onclick = () => {
      const screenshot = figure.querySelector('img');
      title.textContent = heading;
      image.src = screenshot.dataset.full || screenshot.src;
      image.alt = screenshot.alt;
      dialog.querySelector('p').textContent = card.querySelector('.project-description, .project-card-body > p:not(.project-type)').textContent.trim();
      repo.href = card.querySelector('a[href*="github.com"]').href;
      repo.textContent = es ? 'Ver código en GitHub ↗' : 'View code on GitHub ↗';
      dialog.showModal();
    };
    figure.append(button);
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });

  // Si el navegador bloquea el portapapeles, dejamos la dirección seleccionada.
  const email = document.querySelector('.email-address');
  const copy = document.createElement('button');
  const label = es ? 'Copiar correo' : 'Copy email';
  copy.className = 'copy-mail';
  copy.textContent = label;
  copy.setAttribute('aria-live', 'polite');
  email.after(copy);
  let reset;
  copy.onclick = async () => {
    clearTimeout(reset);
    try {
      await navigator.clipboard.writeText(email.textContent.trim());
      copy.textContent = es ? 'Correo copiado ✓' : 'Email copied ✓';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(email);
      const selection = getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      copy.textContent = es ? 'Correo seleccionado para copiar' : 'Email selected for copying';
    }
    reset = setTimeout(() => { copy.textContent = label; }, 3000);
  };
  const top = document.querySelector('.up');
  const toggleTop = () => { top.hidden = scrollY < innerHeight; };
  addEventListener('scroll', toggleTop, {passive:true});
  toggleTop();
})();

