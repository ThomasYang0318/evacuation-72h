
(() => {
  const touchLayout = matchMedia('(max-width: 740px), (pointer: coarse) and (max-width: 1100px)');
  const shortLandscape = matchMedia('(max-height: 540px) and (orientation: landscape)');
  const stage = document.querySelector('.game-stage');
  const map = stage.querySelector('.mapwrap');
  const rail = document.createElement('div');
  rail.className = 'touch-rail';

  // Move the live controls to a scrollable rail only when a landscape phone needs it.
  const railParts = Array.from(stage.children).filter(part => part !== map).map(part => {
    const anchor = document.createComment('HUD');
    part.before(anchor);
    return {part, anchor};
  });
  function layoutStage() {
    const wide = touchLayout.matches && shortLandscape.matches;
    if (wide === stage.classList.contains('touch-wide')) return;
    stage.classList.toggle('touch-wide', wide);
    if (wide) {
      map.after(rail);
      rail.append(...railParts.map(({part}) => part));
    } else {
      for (const {part, anchor} of railParts) anchor.after(part);
      rail.remove();
    }
  }

  const drawer = document.getElementById('touchDrawer');
  const body = document.getElementById('drawerBody');
  const overlay = document.getElementById('overlay');
  const side = document.querySelector('.side');
  const [bag, people, log] = side.querySelectorAll(':scope > section');
  const panels = {
    touchBag: ['緊急避難包', bag],
    touchJournal: ['手帳', people, log],
    touchMenu: ['遊戲選單', document.querySelector('.top-actions'), document.querySelector('.footer')]
  };
  const drawerTimer = document.getElementById('drawerTimer');
  let openedPhase;
  function syncTimer() {
    if (!drawer.open) return;
    if (openedPhase === 'prep' && S.phase === 'evacuate') {
      closeDrawer();
      return;
    }
    drawerTimer.hidden = S.phase !== 'prep';
    if (!drawerTimer.hidden) drawerTimer.textContent = document.getElementById('timer').textContent;
  }
  new MutationObserver(syncTimer).observe(document.getElementById('timer'), {childList:true});
  drawer.addEventListener('keydown', event => {
    // Arrow keys can scroll the panel without moving the player behind it.
    event.stopPropagation();
  });
  const homes = new Map();
  for (const [, ...parts] of Object.values(panels)) {
    for (const part of parts) {
      const anchor = document.createComment('Panel');
      part.before(anchor);
      homes.set(part, anchor);
    }
  }
  function closeDrawer() {
    if (drawer.open) drawer.close();
    for (const part of Array.from(body.children)) homes.get(part).after(part);
  }
  for (const [id, [title, ...parts]] of Object.entries(panels)) {
    document.getElementById(id).addEventListener('click', () => {
      if (!touchLayout.matches || !overlay.hidden || drawer.open) return;
      // Stop any queued movement when the player opens a panel.
      path = [];
      target = null;
      keys = {};
      document.getElementById('drawerTitle').textContent = title;
      body.append(...parts);
      openedPhase = S.phase;
      if (id === 'touchBag') playCue('bag');
      gameAudio.stopTalk();
      drawer.showModal();
      document.getElementById("drawerTitle").focus({preventScroll:true});
      syncTimer();
      body.scrollTop = 0;
    });
  }
  // The game's item, journal and settings handlers can open another modal.
  // Close the native sheet first so the game dialog receives touches and focus.
  body.addEventListener('click', event => {
    if (event.target.closest('[data-bag], #peopleJournal, #reset, #help, #sound, #achievementBook')) closeDrawer();
  }, true);
  document.getElementById('closeTouchDrawer').addEventListener('click', closeDrawer);
  drawer.addEventListener('close', () => { if (!drawer.open) closeDrawer(); });
  drawer.addEventListener('click', event => {
    if (event.target !== drawer) return;
    const r = drawer.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) closeDrawer();
  });
  new MutationObserver(() => {
    if (!overlay.hidden && drawer.open) {
      closeDrawer();
      document.getElementById('dialog').focus({preventScroll:true});
    }
  }).observe(overlay, {attributes:true, attributeFilter:['hidden']});
  touchLayout.addEventListener('change', () => { closeDrawer(); layoutStage(); });
  shortLandscape.addEventListener('change', layoutStage);
  layoutStage();
})();

