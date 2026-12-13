(() => {
  const zh = document.documentElement.lang.startsWith('zh');
  const papers = Array.from(document.querySelectorAll('#publications tr[data-tags]'));
  const board = document.querySelector('.publication-tag-board');
  const topics = board.querySelector('.filter-topics');
  const dates = board.querySelector('.filter-years');
  const mode = board.querySelector('.filter-mode');
  const expand = document.getElementById('publicationToggle');
  const status = document.querySelector('.result-count');
  const tags = new Set();
  const years = new Set();
  let yearFilterUsed = false;
  const limit = 6;
  let expanded = false;
  let matchMode = null;

  const labels = { '': zh ? '全部主题' : 'All Topics', ...JSON.parse(topics.dataset.labels) };
  const chips = document.querySelectorAll('#publications .pub-chip');
  const topicButtons = new Map();
  function button(row, title, count, click, active) {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'tag-btn';
    el.textContent = title;
    if (count !== null) {
      const badge = document.createElement('span');
      badge.className = 'tag-count';
      badge.textContent = count;
      el.append(badge);
    }
    el.onclick = () => { click(); expanded = false; render(); };
    el.isSelected = active;
    row.append(el);
    return el;
  }
  function toggle(set, value) {
    if (set.has(value)) set.delete(value);
    else set.add(value);
  }
  const hasTag = (paper, tag) => paper.dataset.tags.split(' ').includes(tag);
  Object.entries(labels).forEach(([tag, label]) => {
    const count = papers.filter(p => !tag || hasTag(p, tag)).length;
    if (!count) return;
    if (!tag) {
      button(topics, label, count, () => {
        tags.clear();
        matchMode = null;
      }, () => tags.size === 0);
      return;
    }
    const filter = button(topics, label, count, () => {
      toggle(tags, tag);
      if (!tags.size) matchMode = null;
      else if (tags.size > 1 && !matchMode) matchMode = 'any';
    }, () => tags.has(tag));
    topicButtons.set(tag, filter);
  });
  chips.forEach(chip => {
    const filter = topicButtons.get(chip.dataset.tagId);
    chip.onclick = () => {
      filter.click();
      filter.focus({ preventScroll: true });
      board.scrollIntoView({ block: 'nearest' });
    };
  });
  const yearList = [...new Set(papers.map(p => p.dataset.year))].sort().reverse();
  function selectYear(year) {
    yearFilterUsed = true;
    if (year) toggle(years, year);
    else years.clear();
  }
  button(dates, zh ? '全部年份' : 'All Years', papers.length,
    () => selectYear(), () => yearFilterUsed && years.size === 0);
  yearList.forEach(year => button(dates, year, papers.filter(p => p.dataset.year === year).length,
    () => selectYear(year), () => years.has(year)));
  button(mode, zh ? '任一' : 'Any', null, () => { matchMode = 'any'; }, () => matchMode === 'any');
  button(mode, zh ? '全部' : 'All', null, () => { matchMode = 'all'; }, () => matchMode === 'all');

  function render() {
    board.querySelectorAll('.tag-btn').forEach(el => {
      el.setAttribute('aria-pressed', String(el.isSelected()));
    });
    chips.forEach(chip => chip.setAttribute('aria-pressed', String(tags.has(chip.dataset.tagId))));
    let total = 0;
    const selectedTopics = [...tags];
    papers.forEach(p => {
      const matchesYear = !years.size || years.has(p.dataset.year);
      const matchesTopics = !tags.size || (matchMode === 'all'
        ? selectedTopics.every(tag => hasTag(p, tag))
        : selectedTopics.some(tag => hasTag(p, tag)));
      const matches = matchesYear && matchesTopics;
      if (matches) total++;
      p.hidden = !matches || (!expanded && total > limit);
    });
    status.textContent = zh ? '匹配 ' + total + ' 篇，共 ' + papers.length + ' 篇'
      : total + ' of ' + papers.length + ' papers match';
    expand.hidden = total <= limit;
    expand.setAttribute('aria-expanded', String(expanded));
    expand.textContent = expanded ? (zh ? '收起论文' : 'Show fewer papers')
      : (zh ? '查看全部 ' + total + ' 篇论文' : 'Show all ' + total + ' papers');
  }
  expand.onclick = () => {
    expanded = !expanded;
    render();
    if (!expanded) document.getElementById('research-heading').scrollIntoView();
  };
  render();
  board.hidden = false;
})();
