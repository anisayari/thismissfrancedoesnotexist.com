(() => {
  const image = document.getElementById('face');
  const next = document.getElementById('next-portrait');
  const status = document.getElementById('portrait-status');
  const paths = JSON.parse(document.getElementById('portraits').textContent);
  if (!image || !paths.length) return;

  const indices = Array.from(paths.keys());
  const failed = new Set();
  let current = -1;

  function alternatives() {
    return indices.filter(index => index !== current && !failed.has(index));
  }

  function showNext() {
    if (next.disabled) return;
    let options = alternatives();
    if (!options.length) {
      // Retry unavailable URLs only after an explicit click, never in a loop.
      failed.clear();
      options = alternatives();
    }
    if (!options.length) return;
    const index = options[Math.floor(Math.random() * options.length)];
    next.disabled = true;
    const candidate = new Image();
    candidate.onload = () => {
      current = index;
      failed.clear();
      image.src = candidate.src;
      status.textContent = `Portrait ${index + 1} sur ${paths.length}`;
      next.textContent = 'Autre portrait';
      next.hidden = paths.length < 2;
      next.disabled = false;
    };
    candidate.onerror = () => {
      // The static fallback may already be visible during the first request.
      if (paths.length > 1 && current < 0 && image.naturalWidth) current = 0;
      failed.add(index);
      const retry = !alternatives().length;
      status.textContent = retry ? 'Chargement impossible. Réessaie plus tard.'
                                 : 'Chargement impossible. Essaie un autre portrait.';
      next.textContent = retry ? 'Réessayer' : 'Autre portrait';
      next.hidden = false;
      next.disabled = false;
    };
    candidate.src = paths[index];
  }

  next.hidden = paths.length < 2;
  next.addEventListener('click', showNext);
  showNext();
})();
