(() => {
  const switcher = document.querySelector('.stack-language');
  if (!switcher) return;
  const target = new URL(switcher.href);
  function update() {
    switcher.href = target.pathname + location.search + location.hash;
  }
  update();
  window.addEventListener('hashchange', update);
  switcher.addEventListener('focus', update);
  switcher.addEventListener('pointerdown', update);
})();
