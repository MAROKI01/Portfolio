// Progressive enhancement: existing category/filter, animation and drawer logic remains in script.js.
(() => {
  const gallery = document.querySelector('[data-gallery-view]');
  const search = document.querySelector('#project-search');
  const select = document.querySelector('#project-filter');
  const chips = gallery?.querySelector('[data-mobile-filters]');
  const count = document.querySelector('#result-count');
  if (!gallery || !search || !select || !chips || !count) return;
  const panel = () => gallery.querySelector('[data-gallery-panel="' + gallery.dataset.current + '"]');
  const rows = () => [...panel().querySelectorAll('.project-row')];
  const normalize = value => value.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g, '');
  const matchQuery = row => normalize(search.value.trim()).split(/\s+/).filter(Boolean)
      .every(term => {
        // Single-letter languages must not match every word containing "c".
        if (term === 'c') return /(?:^|[^a-z0-9+])c(?:$|[^a-z0-9+])/i.test(row.querySelector('.stack')?.textContent || '');
        if (term === 'c++') return /(?:^|[^a-z0-9])c\+\+/i.test(row.querySelector('.stack')?.textContent || '');
        return normalize(row.dataset.search).includes(term);
      });

  // Add a view control without duplicating rows or drawer links.
  const group = document.createElement('div');
  group.className = 'gallery-view-toggle';
  group.setAttribute('role', 'group');
  group.setAttribute('aria-label', 'Project display mode');
  const modes = ['grid', 'index'];
  const buttons = modes.map(mode => {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.galleryMode = mode;
    button.setAttribute('aria-pressed', 'false');
    const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    icon.setAttribute('viewBox', '0 0 20 20');
    icon.setAttribute('fill', 'none'); icon.setAttribute('stroke', 'currentColor');
    icon.setAttribute('stroke-width', '1.5'); icon.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS(icon.namespaceURI, 'path');
    path.setAttribute('d', mode === 'grid' ? 'M3 3h5v5H3zM12 3h5v5h-5zM3 12h5v5H3zM12 12h5v5h-5z' : 'M3 4h14M3 10h14M3 16h14');
    path.setAttribute('stroke-linecap', 'round'); icon.append(path);
    button.append(icon, mode === 'grid' ? 'Grid' : 'Index');
    button.addEventListener('click', () => { setMode(mode); writeURL(); });
    return button;
  });
  group.append(...buttons);
  count.before(group);
  gallery.dataset.refined = 'true';
  let restoring = false;
  let mode = 'grid';
  function loadVisibleCovers() {
    if (mode !== 'grid') return;
    for (const row of rows()) {
      if (row.hidden) continue;
      const picture = row.querySelector('.mobile-project-cover picture');
      const source = picture?.querySelector('source');
      const image = picture?.querySelector('img');
      if (!image || !row.dataset.previewSrc) continue;
      if (image.getAttribute('src') !== row.dataset.previewSrc) {
        image.src = row.dataset.previewSrc;
        if (source) source.media = 'all';
      }
    }
  }
  function setMode(next) {
    mode = modes.includes(next) ? next : 'grid';
    gallery.dataset.galleryMode = mode;
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.galleryMode === mode)));
    loadVisibleCovers();
  }

  function refreshChips() {
    const candidates = rows().filter(matchQuery);
    const matching = new Set(candidates.filter(row => !select.value || row.dataset.projectFilter === select.value));
    // Mirror the base filter, with precise short-language matching.
    for (const row of rows()) row.hidden = !matching.has(row);
    const result = matching.size + (matching.size === 1 ? ' project' : ' projects');
    if (count.textContent !== result) count.textContent = result;
    const empty = document.querySelector('#no-projects');
    if (empty) empty.hidden = matching.size !== 0;
    for (const chip of chips.querySelectorAll('button')) {
      const value = chip.dataset.discipline;
      const n = candidates.filter(row => !value || row.dataset.projectFilter === value).length;
      const label = value || 'All';
      const display = label + ' (' + n + ')';
      if (chip.textContent !== display) chip.textContent = display;
      chip.setAttribute('aria-label', label + ', ' + n + (n === 1 ? ' project' : ' projects'));
    }
    loadVisibleCovers();
  }
  function writeURL() {
    if (restoring) return;
    const url = new URL(location.href);
    const q = search.value.trim();
    if (q) url.searchParams.set('q', q); else url.searchParams.delete('q');
    if (select.value) url.searchParams.set('discipline', select.value); else url.searchParams.delete('discipline');
    if (mode !== 'grid') url.searchParams.set('view', mode); else url.searchParams.delete('view');
    if (url.href !== location.href) history.replaceState(history.state, '', url);
  }
  function readURL() {
    restoring = true;
    const params = new URL(location.href).searchParams;
    search.value = params.get('q') || '';
    const discipline = params.get('discipline') || '';
    select.value = [...select.options].some(option => option.value === discipline) ? discipline : '';
    setMode(params.get('view') || 'grid');
    search.dispatchEvent(new Event('input', { bubbles: true }));
    select.dispatchEvent(new Event('change', { bubbles: true }));
    refreshChips();
    restoring = false;
  }
  function update() { refreshChips(); writeURL(); }
  search.addEventListener('input', update);
  select.addEventListener('change', update);
  // The existing chip handler runs on the button, before this delegated event.
  chips.addEventListener('click', event => {
    if (event.target.closest('button')) update();
  });
  new MutationObserver(update).observe(gallery, { attributes: true, attributeFilter: ['data-current'] });
  addEventListener('popstate', readURL);
  readURL();
})();
