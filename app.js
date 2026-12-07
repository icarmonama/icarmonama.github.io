document.querySelectorAll('[data-filter]').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelectorAll('[data-filter]').forEach(item => {
      const active = item === button;
      item.classList.toggle('active', active);
      item.setAttribute('aria-pressed', String(active));
    });
    document.querySelectorAll('[data-category]').forEach(card => {
      card.hidden = button.dataset.filter !== 'all' && card.dataset.category !== button.dataset.filter;
    });
  });
});

if (location.protocol === 'file:') {
  const notice = document.createElement('p');
  notice.className = 'local-notice';
  notice.textContent = 'Para jugar a Crystal Escape (Godot), extrae el ZIP y abre START-WINDOWS.bat o START-MAC-LINUX.command (requiere Python 3). El juego de cartas también se puede abrir directamente desde la carpeta extraída.';
  document.body.prepend(notice);
}
