const searchBox = document.getElementById('global-search-box');

if (searchBox) {
  const input = searchBox.querySelector('#global-search');
  const results = searchBox.querySelector('#global-search-results');
  const indexUrl = new URL(searchBox.dataset.index, location.href);
  const searchIndexUrl = new URL('search-index.json', indexUrl);
  let items = [];

  const applySearch = (value) => {
    const query = value.trim().toLocaleLowerCase('ru');
    if (query.length < 2) {
      results.style.display = 'none';
      results.replaceChildren();
      return;
    }
    const terms = query.split(/\s+/);
    const hits = items
      .map((item) => {
        const title = item.title.toLocaleLowerCase('ru');
        const tags = item.tags.toLocaleLowerCase('ru');
        const text = item.text.toLocaleLowerCase('ru');
        const score = terms.reduce((sum, term) => sum + (title.includes(term) ? 5 : 0) + (tags.includes(term) ? 3 : 0) + (text.includes(term) ? 1 : 0), 0);
        return { item, score };
      })
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 12);

    results.replaceChildren();
    if (!hits.length) {
      results.textContent = 'Ничего не найдено';
    } else {
      for (const { item } of hits) {
        const target = new URL(item.url, indexUrl);
        if (target.origin !== location.origin) continue;
        const link = document.createElement('a');
        link.href = target.href;
        link.textContent = item.title;
        const tags = document.createElement('small');
        tags.textContent = item.tags;
        link.append(tags);
        results.append(link);
      }
    }
    results.style.display = 'block';
  };

  input.addEventListener('input', () => applySearch(input.value));
  input.addEventListener('focus', () => {
    if (input.value.trim().length >= 2) applySearch(input.value);
  });
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      results.style.display = 'none';
      input.blur();
    }
    if (event.key === 'Enter') {
      const first = results.querySelector('a');
      if (first) {
        event.preventDefault();
        location.href = first.href;
      }
    }
  });
  document.addEventListener('click', (event) => {
    if (!event.target.closest('.global-search')) results.style.display = 'none';
  });

  fetch(searchIndexUrl)
    .then((response) => response.json())
    .then((data) => {
      items = data;
      const params = new URLSearchParams(location.hash.slice(1));
      const query = params.get('q') || params.get('tag');
      if (!query) return;
      input.value = query;
      applySearch(query);
      input.focus({ preventScroll: true });
    })
    .catch(() => { items = []; });
}
