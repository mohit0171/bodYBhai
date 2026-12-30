// Keeps the focused field visible when the on-screen keyboard is open.
(() => {
  const isField = el => !!el && el.matches('input:not([type=checkbox],[type=radio],[type=range],[type=file],[type=button]),textarea');
  const sync = () => document.body.classList.toggle('kb-open', isField(document.activeElement) && matchMedia('(pointer: coarse)').matches);
  const reveal = () => { sync(); const el = document.activeElement; if (isField(el)) el.scrollIntoView({ block: 'center' }); };
  addEventListener('focusin', sync);
  addEventListener('focusout', () => setTimeout(sync, 100));
  window.visualViewport?.addEventListener('resize', reveal);
})();
