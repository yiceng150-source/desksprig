(() => {
  const studio = byId('studio');
  const thumbnails = [...document.querySelectorAll('[data-open]')];
  const projects = [...studio.querySelectorAll('[data-work]')];
  let opener = null;
  const translated = root => root.querySelector('[lang="' + html.lang + '"]').textContent;

  function showProject(button) {
    const project = button.dataset.open;
    opener = button;
    for (const view of projects) view.hidden = view.dataset.work !== project;
    byId('work-title').textContent = translated(button.querySelector('strong'));
    byId('work-intro').textContent = translated(byId('intro-' + project));
    const art = studio.querySelector('.demo-object');
    for (const key of ['--col','--row']) art.style.setProperty(key, button.style.getPropertyValue(key));
    if (project === 'voice') setRescued(false);
    if (project === 'split') {
      isTiled = false;
      offset = 0;
      arrange();
    }
    if (project === 'files') {
      byId('query').value = '';
      origin = 'all';
      filter();
    }
    if (project === 'snap') resetShot();
    if (project === 'focus') selectDuration(25);
    if (project === 'lightload') replay();
    studio.showModal();
    studio.scrollTop = 0;
  }
  for (const button of thumbnails) button.addEventListener('click', () => showProject(button));
  studio.querySelector('.dismiss').addEventListener('click', () => studio.close());
  studio.addEventListener('click', event => {
    if (event.target === studio) studio.close();
  });
  studio.addEventListener('close', () => {
    stopDistraction();
    resetShot();
    byId('query').value = '';
    if (opener) opener.focus({preventScroll:true});
  });

  function setRescued(recovered) {
    byId('voice-empty').hidden = recovered;
    byId('voice-present').hidden = !recovered;
    byId('rescue').textContent = recovered
      ? local('重新演示','Try again')
      : local('找回上一段文字','Recover last entry');
  }
  byId('rescue').addEventListener('click', () => setRescued(byId('voice-present').hidden));

  const stage = document.querySelector('.window-stage');
  const windows = [...stage.children];
  let isTiled = false;
  let offset = 0;
  function arrange() {
    stage.classList.toggle('tiled', isTiled);
    windows.forEach((win,i) => win.style.setProperty('--n', (i+offset) % windows.length));
    byId('tile-windows').textContent = isTiled ? local('恢复重叠','Stack windows') : local('一键三分屏','Tile windows');
    byId('reorder').disabled = !isTiled;
    const names = windows.map(w=>w.querySelector('b').textContent);
    const ordered = names.map((_,i)=>names[(i+windows.length-offset)%windows.length]);
    byId('window-status').textContent = isTiled
      ? local('从左到右依次是 ','From left to right: ') + ordered.join(' · ')
      : local('三个窗口重叠','Three windows overlap');
  }
  byId('tile-windows').addEventListener('click', () => {
    isTiled = !isTiled;
    arrange();
  });
  byId('reorder').addEventListener('click', () => {
    offset = (offset+1) % windows.length;
    arrange();
  });

  let origin = 'all';
  const sources = [...studio.querySelectorAll('[data-origin]')];
  const rows = [...studio.querySelectorAll('.file-row')];
  function filter() {
    const term = byId('query').value.trim().toLowerCase();
    for (const button of sources) button.setAttribute('aria-pressed', String(origin === button.dataset.origin));
    for (const row of rows) {
      const file = translated(row.querySelector('b')) + '.' + row.querySelector('small').textContent;
      const matches = file.toLowerCase().includes(term);
      row.hidden = !matches || (origin !== 'all' && row.dataset.source !== origin);
    }
    byId('no-files').hidden = rows.some(row=>!row.hidden);
  }
  byId('query').addEventListener('input', filter);
  for (const button of sources) button.addEventListener('click', () => {
    origin = button.dataset.origin;
    filter();
  });

  let hiddenCount = 0;
  const focusDesk = studio.querySelector('.focus-desk');
  const distraction = byId('distraction');
  let hideDelay;
  function stopDistraction() {
    clearTimeout(hideDelay);
    focusDesk.classList.remove('interrupted');
    distraction.disabled = false;
  }
  const lengths = [...studio.querySelectorAll('[data-minutes]')];
  function selectDuration(minutes) {
    stopDistraction();
    hiddenCount = 0;
    lengths.forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.minutes) === minutes)));
    byId('minutes').textContent = minutes + ':00';
    byId('focus-outcome').textContent = local('模拟工作中 · 已收起 0 次','Working · 0 windows hidden');
  }
  lengths.forEach(button => button.addEventListener('click', () => selectDuration(Number(button.dataset.minutes))));
  distraction.addEventListener('click', () => {
    focusDesk.classList.add('interrupted');
    distraction.disabled = true;
    byId('focus-outcome').textContent = local('切到了娱乐应用…','A distraction appeared…');
    hideDelay = setTimeout(() => {
      stopDistraction();
      hiddenCount++;
      byId('focus-outcome').textContent = local(
        '已切回工作窗口 · 收起 ' + hiddenCount + ' 次',
        'Back at work · ' + hiddenCount + (hiddenCount === 1 ? ' window hidden' : ' windows hidden'));
    }, 850);
  });

  const view = studio.querySelector('.viewfinder');
  const still = byId('take-photo');
  const clip = byId('take-video');
  const review = byId('look-back');
  const status = byId('shot-state');
  let timer;
  let started = 0;
  let captured = '';
  let reviewing = false;
  function showCapture() {
    const recording = Boolean(timer);
    view.classList.toggle('recording', recording);
    view.classList.toggle('reviewing', reviewing);
    still.disabled = recording;
    clip.textContent = recording ? local('停止计时','Stop timer') : local('模拟录像','Simulate clip');
    review.hidden = !captured || recording;
    view.classList.toggle('still-view', reviewing && !captured.includes(':'));
    review.textContent = reviewing ? local('回到取景','Back to view') : local('回看示例','Review');
    byId('shot-preview').hidden = !captured || reviewing || recording;
    if (!recording) status.textContent = reviewing ? captured : local('取景示例','Sample view');
  }
  function resetShot() {
    clearInterval(timer);
    timer = undefined;
    reviewing = false;
    captured = '';
    showCapture();
  }
  still.addEventListener('click', () => {
    captured = local('照片示例','Sample photo');
    reviewing = true;
    showCapture();
  });
  function elapsed() {
    const time = Math.floor((Date.now()-started)/1000);
    return String(Math.floor(time/60)).padStart(2,'0') + ':' + String(time%60).padStart(2,'0');
  }
  clip.addEventListener('click', () => {
    if (timer) {
      captured = local('录像示例 ','Sample clip ') + elapsed();
      clearInterval(timer);
      timer = undefined;
    } else {
      reviewing = false;
      started = Date.now();
      const tick = () => status.textContent = local('模拟录像 ','Simulating ') + elapsed();
      tick();
      timer = setInterval(tick, 1000);
    }
    showCapture();
  });
  review.addEventListener('click', () => {
    reviewing = !reviewing;
    showCapture();
  });
  const deepLink = location.hash.slice(1);
  const target = thumbnails.find(button => button.dataset.open === deepLink);
  if (target) showProject(target);
})();
