(() => {
  const image = document.getElementById('face');
  const next = document.getElementById('next-portrait');
  const status = document.getElementById('portrait-status');
  const paths = JSON.parse(document.getElementById('portraits').textContent);
  if (!image || !paths.length) return;

  const indices = Array.from(paths.keys());
  const attempted = new Set();
  let current = -1;
  let loading = false;

  function alternatives() {
    return indices.filter(index => index !== current && !attempted.has(index));
  }

  function showNext() {
    if (loading) return;
    let options = alternatives();
    if (!options.length) {
      // Start a new round only on request, never retry a broken URL in a loop.
      attempted.clear();
      options = alternatives();
    }
    if (!options.length) return;
    const index = options[Math.floor(Math.random() * options.length)];
    attempted.add(index);
    loading = true;
    // Keep keyboard focus while preventing repeat activations.
    next.setAttribute('aria-disabled', 'true');
    status.textContent = 'Chargement du portrait…';

    const candidate = new Image();
    let settled = false;
    function finish(loaded) {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      candidate.onload = candidate.onerror = null;
      loading = false;
      next.removeAttribute('aria-disabled');
      if (loaded) {
        current = index;
        image.src = candidate.src;
        status.textContent = `Portrait ${index + 1} sur ${paths.length}`;
        next.textContent = 'Autre portrait';
        next.hidden = paths.length < 2;
      } else {
        // The static fallback may already be visible during the first request.
        if (paths.length > 1 && current < 0 && image.naturalWidth) {
          current = 0;
          attempted.add(current);
        }
        const retry = !alternatives().length;
        status.textContent = retry ? 'Chargement impossible. Réessaie plus tard.'
                                   : 'Chargement impossible. Essaie un autre portrait.';
        next.textContent = retry ? 'Réessayer' : 'Autre portrait';
        next.hidden = false;
      }
    }

    const timeout = setTimeout(() => {
      finish(false);
      candidate.removeAttribute('src');
    }, 15000);
    candidate.onload = () => finish(true);
    candidate.onerror = () => finish(false);
    candidate.src = paths[index];
  }

  next.hidden = paths.length < 2;
  next.addEventListener('click', showNext);
  showNext();
})();
