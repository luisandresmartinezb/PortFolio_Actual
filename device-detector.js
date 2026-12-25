// Se ejecuta en el head antes de aplicar el CSS. Solo necesita el elemento raíz.
// El lado menor mantiene la clasificación al girar el teléfono.
(() => {
  const { width, height } = window.screen || {};
  const shortSide = Math.min(width || Infinity, height || Infinity);
  if (navigator.maxTouchPoints > 0 && shortSide <= 700) {
    document.documentElement.classList.add('is-phone');
  }
})();

// Conservamos las clases auxiliares del diseño anterior. También contemplan
// navegadores que identifican el dispositivo mediante el agente de usuario.
(function applyPhoneDeviceMode() {
  const root = document.documentElement;
  const ua = navigator.userAgent || '';
  const uaDataMobile = navigator.userAgentData && navigator.userAgentData.mobile === true;
  const android = /Android/i.test(ua);
  const iphone = /iPhone|iPod/i.test(ua);
  const touchPhone = navigator.maxTouchPoints > 0 && Math.min(screen.width || 9999, screen.height || 9999) <= 700;
  const isPhone = uaDataMobile || android || iphone || touchPhone;
  root.classList.toggle('phone-device', isPhone);
  root.classList.toggle('compact-device', isPhone);
})();
