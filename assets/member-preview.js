(() => {
  const panel = document.querySelector('[data-directory]');
  if (!panel) return;
  const find = selector => panel.querySelector(selector);
  const people = Array.from(panel.querySelectorAll('[data-name]'));
  const search = find('[type="search"]');
  const prev = find('[data-prev]');
  const next = find('[data-next]');
  const clear = find('[data-reset]');
  const zh = document.body.dataset.lang === 'zh';
  const size = 2;
  let page = 1;

  function render() {
    const query = search.value.trim();
    const role = find('[name="role"]:checked').value;
    const params = new URLSearchParams();
    if (query) params.set('q', query);
    if (role) params.set('role', role);
    params.set('page', page);
    params.set('pageSize', size);

    const matches = people.filter(({dataset}) =>
      (!role || dataset.role === role) && dataset.name.toLowerCase().includes(query.toLowerCase())
    );
    const start = (page - 1) * size;
    const visible = matches.slice(start, start + size);
    const count = matches.length;
    const ids = visible.map(person => person.dataset.id).join(', ');
    const names = visible.map(person => person.dataset.name).join(zh ? '、' : ', ');
    people.forEach(person => { person.hidden = !visible.includes(person); });
    find('.dir-empty').hidden = count !== 0;
    prev.disabled = page === 1;
    next.disabled = start + size >= count;
    clear.disabled = !search.value && !role && page === 1;
    find('[data-page]').textContent = count ? page + ' / ' + Math.ceil(count / size) : '–';
    find('[data-url]').textContent = '/members?' + params;
    find('[data-result]').textContent = 'total=' + count + '   items[].id → [' + ids + ']';
    find('[role="status"]').textContent = zh
      ? '共 ' + count + ' 人，第 ' + page + ' 页。' + names
      : count + ' matches. Page ' + page + '. ' + names;
  }

  function filter() { page = 1; render(); }
  search.addEventListener('input', filter);
  panel.querySelector('fieldset').addEventListener('change', filter);
  prev.addEventListener('click', () => { page--; render(); });
  next.addEventListener('click', () => { page++; render(); });
  clear.addEventListener('click', () => {
    search.value = '';
    find('[name="role"][value=""]').checked = true;
    filter();
    search.focus({preventScroll: true});
  });
  render();
  panel.hidden = false;
  panel.nextElementSibling.open = false;
})();
