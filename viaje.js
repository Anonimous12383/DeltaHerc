const menu = document.querySelector('#menu');
for (const link of menu.querySelectorAll('a')) {
  if (link.pathname === location.pathname) link.setAttribute('aria-current','page');
}
document.addEventListener('click', e => {
  if (!menu.contains(e.target)) menu.open = false;
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.open) {
    menu.open = false;
    menu.querySelector('summary').focus();
  }
});
menu.addEventListener('focusout', e => {
  if (e.relatedTarget && !menu.contains(e.relatedTarget)) menu.open = false;
});
