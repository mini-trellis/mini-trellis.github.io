(() => {
  'use strict';
  document.documentElement.classList.add('js');
  const zh = document.body.dataset.lang === 'zh';
  const text = (en, cn) => zh ? cn : en;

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

  function updateTable(wrap) {
    if (wrap.scrollWidth > wrap.clientWidth + 1) {
      wrap.tabIndex = 0;
      wrap.setAttribute('role', 'region');
      wrap.setAttribute('aria-label', text('Scrollable table', '可横向滚动的表格'));
    } else {
      wrap.removeAttribute('tabindex');
      wrap.removeAttribute('role');
      wrap.removeAttribute('aria-label');
    }
  }
  const tables = 'ResizeObserver' in window && new ResizeObserver(entries => {
    for (const entry of entries) updateTable(entry.target);
  });
  document.querySelectorAll('.prose table').forEach(table => {
    const wrap = document.createElement('div');
    wrap.className = 'table-scroll';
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
    if (tables) tables.observe(wrap);
    else updateTable(wrap);
  });

  document.querySelectorAll('.prose pre, .launch-setup pre').forEach(pre => {
    const target = pre.querySelector('code') || pre;
    const content = target.textContent;
    const group = target.closest('[class*="language-"]');
    if (group) {
      const lang = [...group.classList].find(name => name.startsWith('language-')).slice(9);
      const labels = {
        text: text('Prompt', '提示词'), bash: text('Terminal', '终端'), shell: text('Terminal', '终端'),
        plaintext: text('Plain text', '纯文本'), markdown: 'Markdown', js: 'JavaScript',
        python: 'Python', diff: 'Diff', json: 'JSON', yaml: 'YAML'
      };
      pre.dataset.label = labels[lang] || lang.toUpperCase();
    }
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'copy-button';
    let reset;
    button.textContent = text('Copy', '复制');
    button.setAttribute('aria-label', pre.closest('.launch-setup') ? text('Copy command', '复制命令') : text('Copy example', '复制示例'));
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(content);
        button.textContent = text('Copied', '已复制');
        button.dataset.copied = '';
      } catch {
        const selection = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(target);
        selection.removeAllRanges();
        selection.addRange(range);
        button.textContent = text('Select & copy', '请复制选中文本');
      }
      clearTimeout(reset);
      reset = setTimeout(() => {
        delete button.dataset.copied;
        button.textContent = text('Copy', '复制');
      }, 2000);
    });
    pre.append(button);
  });

  const toc = document.getElementById('page-toc-links');
  if (toc) {
    const rail = toc.closest('aside');
    const headings = [...document.querySelectorAll('.prose h2[id], .prose h3[id]')];
    const language = document.querySelector('.language-link[data-shared-anchors]');
    const shared = new Set(language ? language.dataset.sharedAnchors.split(' ') : []);
    const peer = language && language.getAttribute('href');
    const positions = new Map();
    const links = headings.map((heading, index) => {
      // Kramdown wraps explicit section links in an otherwise empty paragraph.
      const before = heading.previousElementSibling;
      const aliases = before && !before.textContent.trim()
        ? [...before.querySelectorAll('a[id]')] : [];
      if (aliases.length) {
        heading.prepend(...aliases);
        // Keep sibling positions stable for the browser's Back and Forward navigation.
        before.hidden = true;
      }
      const common = aliases.find(a => shared.has(a.id));
      const id = common ? common.id : encodeURIComponent(heading.id);
      for (const el of [heading, ...aliases]) positions.set(encodeURIComponent(el.id), index);
      const link = document.createElement('a');
      link.href = '#' + id;
      link.textContent = heading.textContent;
      if (heading.tagName === 'H3') link.className = 'toc-subheading';
      toc.append(link);
      const anchor = link.cloneNode();
      anchor.className = 'anchor-link';
      anchor.textContent = '#';
      anchor.setAttribute('aria-label', text('Link to ', '链接到') + link.textContent);
      heading.append(anchor);
      return link;
    });

    rail.hidden = !links.length;
    let active;
    function highlightSection() {
      const hash = location.hash.slice(1);
      const target = positions.get(hash);
      const bottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      const line = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      const targetTop = target === undefined ? -Infinity : headings[target].getBoundingClientRect().top;
      // At the end of a page, several headings can share the same scroll position.
      const atTarget = targetTop >= line - 12 && (bottom || targetTop <= line + 48);
      let index = -1;
      if (atTarget) index = target;
      else if (bottom && window.scrollY > 0) index = headings.length - 1;
      else if (window.scrollY > 0) {
        while (index + 1 < headings.length && headings[index + 1].getBoundingClientRect().top <= line + 48) index++;
      }
      const current = links[index];
      if (language) {
        const id = (atTarget || target === undefined) && shared.has(hash)
          ? hash : current && current.hash.slice(1);
        const href = id && shared.has(id) ? peer + '#' + id : peer;
        if (language.getAttribute('href') !== href) language.setAttribute('href', href);
      }
      if (active === current) return;
      if (active) active.removeAttribute('aria-current');
      active = current;
      if (!active) return;
      active.setAttribute('aria-current', 'location');
      if (rail.offsetHeight) {
        const box = active.getBoundingClientRect(), bounds = rail.getBoundingClientRect();
        if (box.bottom > bounds.bottom || box.top < bounds.top)
          rail.scrollTop += box.top - bounds.top - rail.clientHeight / 3;
      }
    }
    if (headings.length) {
      window.addEventListener('scroll', highlightSection, {passive: true});
      window.addEventListener('hashchange', highlightSection);
      window.addEventListener('resize', highlightSection);
      window.addEventListener('load', highlightSection);
      highlightSection();
    }
  }

  const viewer = document.getElementById('diagram-viewer');
  if (viewer && typeof viewer.showModal === 'function') {
    for (const image of document.querySelectorAll('.prose p > img:only-child')) {
      const show = () => {
        viewer.querySelector('.diagram-frame').replaceChildren(image.cloneNode());
        viewer.querySelector('a').href = image.src;
        viewer.showModal();
      };
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'diagram-preview';
      button.setAttribute('aria-label', text('Enlarge figure. ', '查看大图。') + image.alt);
      button.title = text('Enlarge figure', '查看大图');
      button.setAttribute('aria-haspopup', 'dialog');
      image.before(button);
      button.append(image);
      button.addEventListener('click', show);
      for (const link of document.querySelectorAll('.prose a[href]')) {
        if (link.href === image.src) link.addEventListener('click', event => {
          if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          show();
        });
      }
    }
    viewer.addEventListener('click', event => {
      if (event.target === viewer || event.target.tagName === 'IMG') viewer.close();
    });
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
        .then(items => items.filter(item => item.lang === document.body.dataset.lang).map(item => ({
          ...item, titleKey: key(item.title), bodyKey: key(item.text),
          primaryTitleKey: key(item.title.split(' · ', 1)[0]),
          names: (item.aliases || []).map(key)
        })))
        .catch(error => { indexPromise = undefined; throw error; });
    }
    return indexPromise;
  }
  // Keep CLI punctuation and version numbers. Ignore optional spaces around CJK text.
  function key(value) {
    return value.normalize('NFKC').trim().toLowerCase()
      .replace(/^[$/](?=mini-trellis-)/, '')
      .replace(/[？?。!！]+$/, '').replace(/\s+/g, ' ')
      .replace(/([\u3400-\u9fff]) | (?=[\u3400-\u9fff])| (?=#\d)/g, '$1');
  }
  function rank(items, query) {
    const versionQuestion = /^(?:从)?(?:哪个|什么|哪一)版本(?:开始)?(?:支持|加入|有了?|引入)|^(?:which|what) version (?:added|introduced|supports?) /;
    const asksForRelease = versionQuestion.test(query) || /\b(v?\d+\.\d+|release|changelog)\b|版本记录|更新日志/.test(query);
    const words = query.replace(versionQuestion, '').split(' ').filter(word =>
      word && !/^(?:how|to|do|i|my|the|an|a|can|please)$/.test(word));
    const terms = words.length ? words : [query];
    const phrase = terms.join(' ');

    const ranked = [];
    for (const item of items) {
      const title = item.titleKey;
      const archive = item.url.includes('/releases/');
      const exact = item.primaryTitleKey === query || title.split(' · ').includes(query) || title === query
        || title.replace(/^v(?=\d)/, '') === query;
      let score = exact ? 90 : 0;
      for (const name of item.names) {
        if (name === query) { score = 100; break; }
        if (name === phrase) score = Math.max(score, 85);
        // Prefer a specific matching phrase such as "join a team" over a generic verb.
        if (name.length >= 2 && (/[一-鿿]/.test(name)
          ? query.includes(name) : (' ' + query + ' ').includes(' ' + name + ' ')))
          score = Math.max(score, 48 + Math.min(24, name.length));
      }
      if (score < 48) {
        const body = item.bodyKey;
        const source = title + ' ' + body;
        if (!terms.every(term => source.includes(term))) continue;
        score = title.includes(query) ? 36 : body.includes(query) ? 22 : 12;
        score += Math.min(8, terms.filter(term => title.includes(term)).length * 2);
      }
      if (archive && !asksForRelease) score -= 40;
      if (archive && versionQuestion.test(query)) score += 80;
      ranked.push({item, score});
    }
    return ranked.sort((a, b) => b.score - a.score);
  }

  async function search() {
    const request = ++searchRequest;
    const query = key(input.value);
    dialog.querySelector('.search-suggestions').hidden = Boolean(query);

    results.replaceChildren();
    if (!query) {
      status.textContent = text('Search commands, platforms, or questions.', '输入命令、平台名称或问题关键词。');
      return;
    }
    status.textContent = text('Searching…', '搜索中…');
    try {
      const items = await loadIndex();
      if (request !== searchRequest) return;
      const ranked = rank(items, query);

      // An alias and a full page can lead to the same URL. Keep distinct sections.
      const matches = [];
      const seen = new Set();
      for (const result of ranked) {
        if (seen.has(result.item.url)) continue;
        seen.add(result.item.url);
        matches.push(result);
        if (matches.length === 10) break;
      }
      status.textContent = matches.length
        ? text('Showing ' + matches.length + (matches.length === 1 ? ' result' : ' results'), '显示 ' + matches.length + ' 条结果')
        : text('No matches. Try a command or another keyword.', '未找到匹配文档。试试命令名称或其他关键词。');

      matches.forEach(({item}) => {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = item.url;
        a.addEventListener('click', () => dialog.close());
        const title = document.createElement('strong');
        title.textContent = item.title;
        const snippet = document.createElement('p');
        const body = item.text.toLocaleLowerCase();
        const at = body.includes(query) ? body.indexOf(query) : body.indexOf(query.split(' ')[0]);
        let start = Math.max(0, at - (zh ? 20 : 36));
        let end = start + (zh ? 84 : 155);
        if (!zh) {
          // Prefer whole words, leaving long paths and commands intact when possible.
          const left = body.indexOf(' ', start);
          const right = body.indexOf(' ', end);
          if (start && left >= 0 && left < at) start = left + 1;
          if (right > 0 && right < end + 24) end = right;
        }
        snippet.textContent = (start ? '…' : '') + item.text.slice(start, end) + (body.length > end ? '…' : '');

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
      input.select();
      search();
    }
    document.querySelectorAll('[data-search-open]').forEach(button => {
      const shortcut = button.querySelector('kbd');
      if (shortcut && !/Mac|iPhone|iPad/.test(navigator.platform)) shortcut.textContent = 'Ctrl K';
      button.hidden = false;
      button.addEventListener('click', openSearch);
    });
    document.querySelector('[data-search-close]').addEventListener('click', () => dialog.close());
    dialog.querySelector('.search-suggestions').addEventListener('click', event => {
      const choice = event.target.closest('button');
      if (!choice) return;
      input.value = choice.textContent;
      input.focus();
      search();
    });
    input.addEventListener('input', search);
    dialog.addEventListener('keydown', event => {
      if (event.isComposing || !['ArrowUp', 'ArrowDown'].includes(event.key)) return;
      const links = [input, ...results.querySelectorAll('a')];
      const index = links.indexOf(event.target);
      if (links.length === 1 || index === -1) return;
      event.preventDefault();
      const move = event.key === 'ArrowDown' ? 1 : -1;
      links[(index + move + links.length) % links.length].focus();
    });
    input.addEventListener('keydown', event => {
      if (event.isComposing || event.key !== 'Enter') return;
      const first = results.querySelector('a');
      if (!first) return;
      event.preventDefault();
      first.click();
    });
    document.addEventListener('keydown', event => {
      if (event.isComposing || document.querySelector('dialog[open]:not(#search-dialog)')) return;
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
  const log = el('log'), transcript = el('transcript');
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
  let visible = false;
  let resumeWhenVisible = !motion.matches;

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
      player.style.setProperty('--scene', 100 * chapter / Math.max(1, steps.length - 1) + '%');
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
    slider.value = Math.floor(at);
    track.style.setProperty('--progress', (at / length * 100) + '%');
    if (time.textContent !== clock(at) || jump) {
      time.textContent = clock(at);
      slider.setAttribute('aria-valuetext', clock(at) + ' · ' + steps[stage].textContent);
    }
  }
  function stop() {
    resumeWhenVisible = false;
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
    resumeWhenVisible = false;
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
  function showRate() {
    speed.textContent = rates[rate] + '×';
    speed.setAttribute('aria-label', speed.title + ' ' + speed.textContent);
  }
  showRate();
  speed.onclick = () => {
    rate = (rate + 1) % rates.length;
    showRate();
  };
  out.addEventListener('scroll', () => out.classList.toggle('has-history',out.scrollTop > 1),{passive:true});
  // Pause only for a reader moving through earlier output.
  out.addEventListener('wheel', event => {
    if (playing && event.deltaY < 0 && out.scrollTop > 1) stop();
  }, {passive:true});
  out.addEventListener('touchstart', () => { if (playing) stop(); }, {passive:true});
  out.addEventListener('keydown', event => {
    if (['ArrowUp','PageUp','Home'].includes(event.key)) stop();
  });
  if (typeof transcript.showModal === 'function') {
    log.hidden = false;
    log.addEventListener('click', () => {
      stop();
      const history = el('history');
      if (!history.childElementCount) {
        rows.forEach((row, i) => {
          const entry = document.createElement('div');
          const stamp = document.createElement('time');
          stamp.dateTime = 'PT' + times[i] + 'S';
          stamp.textContent = clock(times[i]);
          const line = row.cloneNode(true);
          line.hidden = false;
          line.classList.remove('mt-enter', 'mt-writing');
          entry.append(stamp, line);
          history.append(entry);
        });
      }
      transcript.showModal();
    });
    transcript.addEventListener('click', event => {
      if (event.target === transcript) transcript.close();
    });
  }

  // Keep a manual pause when changing tabs or reading the walkthrough below.
  function onVisibility() {
    if (!visible || document.hidden) {
      if (playing) {
        stop();
        resumeWhenVisible = !motion.matches;
      }
    } else if (resumeWhenVisible && !drag && !transcript.open) start();
  }
  document.addEventListener('visibilitychange', onVisibility);
  motion.addEventListener('change', () => { if (motion.matches) stop(); });
  el('status').hidden = false;
  el('pilot').hidden = false;
  seek(0);
  new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= .4;
    onVisibility();
  }, {threshold:.4}).observe(el('console'));
})();
