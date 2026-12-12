(() => {
  const image = document.getElementById('face');
  const next = document.getElementById('next-portrait');
  const status = document.getElementById('portrait-status');
  const paths = JSON.parse(document.getElementById('portraits').textContent);
  if (!image || !paths.length) return;

  let current = -1;
  function showNext() {
    // Skip the current index without looping, even when only one file exists.
    const options = current < 0 ? paths.length : paths.length - 1;
    if (!options) return;
    let index = Math.floor(Math.random() * options);
    if (current >= 0 && index >= current) index += 1;
    current = index;
    next.disabled = true;
    const candidate = new Image();
    candidate.onload = () => {
      image.src = candidate.src;
      status.textContent = `Portrait ${index + 1} sur ${paths.length}`;
      next.disabled = false;
    };
    candidate.onerror = () => {
      status.textContent = 'Chargement impossible. Essaie un autre portrait.';
      next.disabled = false;
    };
    candidate.src = paths[index];
  }

  next.hidden = paths.length < 2;
  next.addEventListener('click', showNext);
  showNext();
})();
