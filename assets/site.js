(() => {
  'use strict';
  document.documentElement.classList.add('js');
  const zh = document.body.dataset.lang === 'zh';
  const text = (en, cn) => zh ? cn : en;

  const language = document.querySelector('.language-link[data-shared-anchors]');
  const sections = new Map();
  if (language) {
    const peer = language.getAttribute('href');
    const anchors = new Set(language.dataset.sharedAnchors.split(' '));
    for (const id of anchors) sections.set(id, id);
    // Kramdown wraps an explicit link preceding a heading in an empty paragraph.
    for (const heading of document.querySelectorAll('.prose h2[id], .prose h3[id]')) {
      const prev = heading.previousElementSibling;
      if (!prev || prev.textContent.trim()) continue;
      const ids = prev.matches('a[id]') ? [prev] : [...prev.querySelectorAll('a[id]')];
      const common = ids.find(a => anchors.has(a.id));
      if (common) sections.set(encodeURIComponent(heading.id), common.id);
    }
    const syncSection = () => {
      const id = sections.get(location.hash.slice(1));
      language.setAttribute('href', id ? peer + '#' + id : peer);
    };
    syncSection();
    window.addEventListener('hashchange', syncSection);
  }

  document.querySelectorAll('[data-badge-src]').forEach(link => {
    const badge = new Image();
    badge.alt = link.textContent.trim();
    badge.height = 20;
    badge.addEventListener('load', () => link.replaceChildren(badge), {once: true});
    badge.src = link.dataset.badgeSrc;
  });

  const reel = document.querySelector('.launch-reel');
  if (reel) {
    const video = reel.querySelector('video');
    const overlay = reel.querySelector('.launch-play');
    const showPoster = () => {
      video.controls = false;
      overlay.hidden = false;
    };
    const showControls = () => {
      overlay.hidden = true;
      video.controls = true;
    };
    const playFilm = () => {
      showControls();
      video.focus({preventScroll: true});
      video.play().catch(error => {
        if (error.name !== 'AbortError') showControls();
      });
    };
    overlay.addEventListener('click', playFilm);
    video.addEventListener('play', showControls);
    video.addEventListener('ended', () => { video.load(); showPoster(); });
    showPoster();
  }

  const menu = document.getElementById('docs-menu-button');
  const sidebar = document.getElementById('docs-sidebar');
  if (menu && sidebar) {
    // Keep the current page in view without scrolling the article or its anchor.
    const current = sidebar.querySelector('[aria-current="page"]');
    if (current) {
      const revealCurrent = () => {
        if (!sidebar.clientHeight) return;
        const item = current.getBoundingClientRect();
        const bounds = sidebar.getBoundingClientRect();
        if (item.top < bounds.top || item.bottom > bounds.bottom)
          sidebar.scrollTop += item.top - bounds.top - (bounds.height - item.height) / 2;
      };
      revealCurrent();
      window.addEventListener('resize', revealCurrent);
    }
    menu.hidden = false;
    menu.addEventListener('click', () => {
      const open = menu.getAttribute('aria-expanded') !== 'true';
      menu.setAttribute('aria-expanded', String(open));
      sidebar.classList.toggle('is-open', open);
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && sidebar.classList.contains('is-open')) {
        menu.setAttribute('aria-expanded', 'false');
        sidebar.classList.remove('is-open');
        menu.focus();
      }
    });
  }

  document.querySelectorAll('.prose table').forEach(table => {
    const wrap = document.createElement('div');
    wrap.className = 'table-scroll';
    wrap.tabIndex = 0;
    wrap.setAttribute('role', 'region');
    wrap.setAttribute('aria-label', text('Scrollable table', '可横向滚动的表格'));
    const headings = [...table.querySelectorAll('thead th')];
    if (table.closest('.manual') && headings.length === 3 && headings[0].textContent.trim() !== 'ID') {
      table.classList.add('guide-rows');
      // Use the existing column names as labels when the rows stack on small screens.
      for (const cell of table.querySelectorAll('tbody td:not(:first-child)')) {
        cell.dataset.heading = headings[cell.cellIndex].textContent.trim();
      }
    }
    table.before(wrap);
    // Keep flags with their values and preserve literal spaces when copying.
    for (const code of table.querySelectorAll('td code')) {
      if (code.children.length) continue;
      // A qualified API name can wrap at a dot without changing the copied code.
      if (code.textContent.length > 24 && /^\w+(?:\.\w+){2,}$/.test(code.textContent)) {
        const parts = code.textContent.split('.');
        code.replaceChildren(...parts.flatMap((part, i) =>
          i ? ['.', document.createElement('wbr'), part] : [part]));
        continue;
      }
      if (!code.textContent.includes('-')) continue;
      if (!/\s/.test(code.textContent)) {
        code.classList.add('code-token');
        continue;
      }
      const words = code.textContent.split(/(--[\w-]+ (?!-)(?:"[^"]+"|\S+)|\s+)/).map(word => {
        if (!word.includes('-')) return word;
        const span = document.createElement('span');
        span.className = 'code-token';
        span.textContent = word;
        return span;
      });
      code.replaceChildren(...words);
    }
    wrap.append(table);
  });

  document.querySelectorAll('.prose pre, .launch-setup pre').forEach(pre => {
    const target = pre.querySelector('code') || pre;
    const content = target.textContent;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'copy-button';
    button.textContent = text('Copy', '复制');
    button.setAttribute('aria-label', pre.closest('.launch-setup') ? text('Copy command', '复制命令') : text('Copy example', '复制示例'));
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(content);
        button.textContent = text('Copied', '已复制');
      } catch {
        const selection = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(target);
        selection.removeAllRanges();
        selection.addRange(range);
        button.textContent = text('Select & copy', '请复制选中文本');
      }
      setTimeout(() => { button.textContent = text('Copy', '复制'); }, 2000);
    });
    pre.append(button);
  });

  const toc = document.getElementById('page-toc-links');
  if (toc) {
    const headings = [...document.querySelectorAll('.prose h2[id], .prose h3[id]')];
    headings.forEach(heading => {
      const label = heading.textContent;
      const link = document.createElement('a');
      const id = encodeURIComponent(heading.id);
      link.href = '#' + (sections.get(id) || id);
      link.textContent = label;
      if (heading.tagName === 'H3') link.className = 'toc-subheading';
      toc.append(link);
      const anchor = link.cloneNode();
      anchor.className = 'anchor-link';
      anchor.textContent = '#';
      anchor.setAttribute('aria-label', text('Link to ', '链接到：') + label);
      heading.append(anchor);
    });
    const rail = toc.closest('aside');
    rail.hidden = headings.length === 0;
    if (headings.length) {
      const links = Array.from(toc.children);
      let active;
      function highlightSection() {
        if (!rail.offsetHeight) return;
        let index = 0;
        while (index + 1 < headings.length && headings[index + 1].getBoundingClientRect().top <= 150) index++;
        if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) index = headings.length - 1;
        if (active === links[index]) return;
        if (active) active.removeAttribute('aria-current');
        active = links[index];
        active.setAttribute('aria-current','location');
        const box = active.getBoundingClientRect(), bounds = rail.getBoundingClientRect();
        if (box.bottom > bounds.bottom || box.top < bounds.top)
          rail.scrollTop += box.top - bounds.top - rail.clientHeight / 3;
      }
      window.addEventListener('scroll',highlightSection,{passive:true});
      window.addEventListener('resize',highlightSection);
      window.addEventListener('load',highlightSection);
      highlightSection();
    }
  }

  const dialog = document.getElementById('search-dialog');
  const input = document.getElementById('search-input');
  const results = document.getElementById('search-results');
  const status = document.getElementById('search-status');
  let indexPromise;
  let searchRequest = 0;
  function loadIndex() {
    if (!indexPromise) {
      indexPromise = fetch(document.body.dataset.searchUrl)
        .then(response => {
          if (!response.ok) throw new Error('Search index unavailable');
          return response.json();
        })
        .then(items => items.filter(item => item.lang === document.body.dataset.lang))
        .catch(error => { indexPromise = undefined; throw error; });
    }
    return indexPromise;
  }
  async function search() {
    const request = ++searchRequest;
    const query = input.value.trim().toLocaleLowerCase().replace(/^[$\/](?=mini-trellis-)/, '');
    results.replaceChildren();
    if (!query) {
      status.textContent = text('Search commands, platforms, or questions.', '输入命令、平台名称或问题关键词。');
      return;
    }
    status.textContent = text('Searching…', '搜索中…');
    try {
      const items = await loadIndex();
      if (request !== searchRequest) return;
      const terms = query.split(/\s+/);
      const ranked = items.map(item => {
        const title = item.title.toLocaleLowerCase();
        const body = item.text.toLocaleLowerCase();
        const combined = title + ' ' + body;
        const alias = item.aliases && item.aliases.includes(query);
        if (!alias && !terms.every(term => combined.includes(term))) return null;
        const exactTitle = title.split(' · ').includes(query) || title === query
          || title.replace(/^v(?=\d)/, '') === query;
        const phrase = alias ? 4 : exactTitle ? 3 : title.includes(query) ? 2 : body.includes(query) ? 1 : 0;
        const inTitle = terms.filter(term => title.includes(term)).length;
        const archive = item.url.includes('/releases/');
        return {item, phrase, inTitle, archive};
      }).filter(Boolean).sort((a, b) => b.phrase - a.phrase || b.inTitle - a.inTitle || a.archive - b.archive);
      // An alias and a full page can lead to the same URL. Keep distinct sections.
      const matches = [];
      const seen = new Set();
      for (const result of ranked) {
        if (seen.has(result.item.url)) continue;
        seen.add(result.item.url);
        matches.push(result);
        if (matches.length === 10) break;
      }
      status.textContent = matches.length ? text(`${matches.length} results`, `${matches.length} 条结果`) : text('No matching documents. Try a command or another keyword.', '未找到匹配文档，试试命令名称或其他关键词。');
      matches.forEach(({item}) => {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = item.url;
        a.addEventListener('click', () => dialog.close());
        const title = document.createElement('strong');
        title.textContent = item.title;
        const snippet = document.createElement('p');
        const body = item.text.toLocaleLowerCase();
        const at = body.includes(query) ? body.indexOf(query) : body.indexOf(terms[0]);
        const start = Math.max(0, at - 35);
        snippet.textContent = (start ? '…' : '') + item.text.slice(start, start + 155) + (item.text.length > start + 155 ? '…' : '');
        a.append(title, snippet);
        li.append(a);
        results.append(li);
      });
    } catch {
      if (request === searchRequest) status.textContent = text('Search could not load. Try again or use the documentation navigation.', '搜索索引加载失败，请重试或使用文档目录。');
    }
  }
  if (dialog && typeof dialog.showModal === 'function') {
    function openSearch() {
      if (!dialog.open) dialog.showModal();
      input.focus();
      search();
    }
    document.querySelectorAll('[data-search-open]').forEach(button => {
      button.hidden = false;
      button.addEventListener('click', openSearch);
    });
    document.querySelector('[data-search-close]').addEventListener('click', () => dialog.close());
    input.addEventListener('input', search);
    input.addEventListener('keydown', event => {
      if (event.isComposing || event.key !== 'Enter') return;
      const first = results.querySelector('a');
      if (!first) return;
      event.preventDefault();
      first.click();
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && dialog.open) {
        event.preventDefault();
        dialog.close();
        return;
      }
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        openSearch();
      }
    });
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    });
  }
})();

(() => {
  const player = document.querySelector('.mt-replay');
  if (!player) return;
  const zh = document.body.dataset.lang === 'zh';
  const tr = (en, cn) => zh ? cn : en;
  const el = name => player.querySelector('.mt-' + name);
  const out = el('output'), captions = [...el('captions').children];
  const rows = [...out.children], steps = [...el('steps').children];
  const track = el('track'), slider = track.querySelector('input');
  const play = el('play'), speed = el('speed'), time = el('time');
  const meter = el('usage'), usage = JSON.parse(meter.dataset.usage);
  const mini = matchMedia('(max-width: 460px)');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const length = Number(slider.max), rates = [1, 1.5, 2, .75];
  const clock = t => '0:' + String(Math.floor(t)).padStart(2, '0');
  const starts = steps.map(s => Number(s.dataset.second));
  const times = rows.map(r => Number(r.dataset.second));
  const tokens = usage.map(e => e[0]);
  let at = 0, rate = 0, playing = false, previous, frame;
  let stage = -1, last = -1, sample = -1, drag = null;
  let scrolling = null;

  function setPlayButton() {
    const state = playing ? 'pause' : at === length ? 'repeat' : 'play';
    const label = playing ? tr('Pause','暂停') : at === length ? tr('Replay','重播') :
      at ? tr('Resume','继续') : tr('Play','播放');
    play.dataset.state = state;
    play.setAttribute('aria-label',label);
    play.title = label;
  }
  function updateScroll(now) {
    if (!scrolling) return;
    const fraction = Math.min(1, Math.max(0, now - scrolling.start) / 320);
    out.scrollTop = scrolling.to + (scrolling.from - scrolling.to) * (1 - fraction) ** 3;
    if (fraction === 1) scrolling = null;
  }
  function follow(animate) {
    const bottom = Math.max(0, out.scrollHeight - out.clientHeight);
    if (animate && bottom > out.scrollTop) {
      scrolling = {start:performance.now(), from:out.scrollTop, to:bottom};
    } else {
      scrolling = null;
      out.scrollTop = bottom;
    }
  }
  mini.addEventListener('change', () => { sample = -1; draw(true); });
  function draw(jump = false) {
    const active = list => list.findLastIndex(t => t <= at);
    const chapter = active(starts), index = active(times), usageIndex = active(tokens);
    const animate = !jump && playing && !motion.matches;
    if (chapter !== stage) {
      steps.forEach((button,i) => {
        button.classList.toggle('mt-complete',i < chapter);
        if (i === chapter) button.setAttribute('aria-current','step');
        else button.removeAttribute('aria-current');
        captions[i].setAttribute('aria-hidden', String(i !== chapter));
      });
      stage = chapter;
    }
    if (index !== last || jump) {
      rows.forEach((row,i) => {
        row.hidden = i > index;
        if (jump) row.classList.remove('mt-enter');
        if (animate && i > last && i <= index) row.classList.add('mt-enter');
        row.classList.toggle('mt-writing',i === index && animate && row.classList.contains('mt-request'));
      });
      follow(animate && last >= 0);
      last = index;
    }
    if (sample !== usageIndex) {
      const [, requests, input, output] = usage[usageIndex];
      meter.textContent = requests + tr(mini.matches ? ' req' : requests === 1 ? ' request' : ' requests',' 次请求') +
        ' · ↑ ' + input + ' ↓ ' + output + ' tokens';
      meter.setAttribute('aria-label', requests + tr(' requests, input ', ' 次请求，输入 ') +
        input + tr(' tokens, output ', ' tokens，输出 ') + output + ' tokens');
      sample = usageIndex;
    }
    slider.value = at;
    track.style.setProperty('--progress', (at / length * 100) + '%');
    if (time.textContent !== clock(at) || jump) {
      time.textContent = clock(at);
      slider.setAttribute('aria-valuetext', clock(at) + ' · ' + steps[stage].textContent);
    }
  }
  function stop() {
    cancelAnimationFrame(frame);
    playing = false;
    scrolling = null;
    player.classList.remove('is-playing');
    setPlayButton();
  }
  function tick(now) {
    at = Math.min(length, at + Math.max(0, now - previous) * rates[rate] / 1000);
    previous = now;
    draw();
    updateScroll(now);
    if (at === length) stop();
    else frame = requestAnimationFrame(tick);
  }
  function start() {
    if (playing) return;
    if (at === length) at = 0;
    previous = performance.now();
    playing = true;
    player.classList.add('is-playing');
    draw(true);
    setPlayButton();
    frame = requestAnimationFrame(tick);
  }
  function seek(value) {
    at = Math.min(length, Math.max(0, value));
    if (at === length) stop();
    previous = performance.now();
    draw(true);
    setPlayButton();
  }
  play.onclick = () => playing ? stop() : start();
  steps.forEach((button, i) => {
    button.onclick = () => seek(starts[i]);
    button.setAttribute('aria-label',clock(starts[i]) + ' ' + button.textContent);
    button.firstElementChild.dataset.time = clock(starts[i]);
  });
  // Keep the native range keyboard semantics. Pointer drags also work on chapter dots.
  function position(event) {
    const rect = track.getBoundingClientRect();
    return length * (event.clientX - rect.left) / rect.width;
  }
  track.addEventListener('pointerdown', event => {
    if (event.button !== 0 || drag) return;
    const marker = event.target.closest('button');
    drag = {id:event.pointerId, resume:playing, x:event.clientX, marker, moved:false};
    stop();
    event.preventDefault();
    track.setPointerCapture(event.pointerId);
    if (!marker) seek(position(event));
  });
  track.addEventListener('pointermove',event => {
    if (!drag || event.pointerId !== drag.id) return;
    if (Math.abs(event.clientX - drag.x) > 3) drag.moved = true;
    if (drag.moved) seek(position(event));
  });
  function release(event) {
    if (!drag || event.pointerId !== drag.id) return;
    const {marker,moved,resume} = drag;
    drag = null;
    if (event.type === 'pointerup') seek(marker && !moved ? Number(marker.dataset.second) : position(event));
    if (resume && at < length && !document.hidden) start();
  }
  track.addEventListener('pointerup',release);
  track.addEventListener('lostpointercapture',release);
  slider.oninput = () => { stop(); seek(Number(slider.value)); };
  speed.title = tr('Playback speed','播放速度');
  speed.onclick = () => {
    rate = (rate + 1) % rates.length;
    speed.textContent = rates[rate] + '×';
  };
  out.addEventListener('scroll', () => out.classList.toggle('has-history',out.scrollTop > 1),{passive:true});
  for (const name of ['wheel','touchstart']) out.addEventListener(name, () => {
    if (playing) stop();
  }, {passive:true});
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  motion.addEventListener('change', () => { if (motion.matches) stop(); });
  el('status').hidden = false;
  el('pilot').hidden = false;
  if (motion.matches || document.hidden) seek(0);
  else start();
})();
