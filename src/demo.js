const html = document.documentElement;
const byId = id => document.getElementById(id);
const local = (zh, en) => html.lang === 'en' ? en : zh;
const controls = [...document.querySelectorAll('.choice select')];
const scenarios = [...document.querySelectorAll('.modes button')];
const presets = ['100', '010', '001', '101'];
const advice = {
  compare: {
    heading: ['先试两个平常能打开的网站', 'Try two familiar websites'],
    prompt: ['分别打开两个常用网页，看看是不是都慢。选好普通网页这一项，再看下一步。', 'See whether both sites are slow. Update Web browsing above to narrow down the next check.']
  },
  mixed: {
    heading: ['先等电脑负载回落', 'Recheck after the load drops'],
    prompt: ['电脑和连接都有异常。保持网络不变，等 Mac 空闲后重试刚才的操作。', 'Both the Mac and the connection show trouble. Keep the same network and retry the stalled task once the Mac is idle.'],
    same: ['电脑空闲后仍慢，先把 Mac 改为“平稳”。按刚才的实测情况更新网页和 AI 两项。', 'If the Mac is idle now, set it to Stable and update the two connection results from your retry.']
  },
  web: {
    heading: ['先对照另一个网站', 'Compare another website'],
    prompt: ['打开另一个常用网站，看它是否也慢，或者是否出现网络登录页。', 'Open a second familiar website. Look for a similar delay or a network sign-in page.'],
    same: ['若两个网站都慢，先确认当前网络已完成登录。只有一个慢时，换个网站作对照。', 'If both are slow, check that you are signed in to the network. If only one is slow, use a different site as a reference.']
  },
  ai: {
    heading: ['先查 AI 服务状态', 'Check the AI service status'],
    prompt: ['网页打开顺畅，但 AI 连接超时。查看这项服务的官方状态页，有没有正在处理的故障。', 'Web pages load normally, but the AI connection timed out. Look for an active incident on the service’s status page.'],
    same: ['如果状态页正常，看同一服务的新对话能否打开。只有旧对话慢时，先保留原对话，再用短问题比较。', 'If no incident is listed, try a new chat on the same service. Keep the old chat and compare a short question in both.']
  },
  mac: {
    heading: ['先看哪个应用持续占用资源', 'Check for sustained load'],
    prompt: ['在 Mac 自带的“活动监视器”里点 CPU，看看哪个应用持续忙碌。等任务结束，再试同一段对话。', 'Open Activity Monitor on your Mac and select CPU. Look for sustained load, then retry the chat when the task finishes.'],
    same: ['负载恢复后仍慢，就把 Mac 改成“平稳”，再比较普通网页和 AI 连接。', 'If the load has dropped, set the Mac to Stable and compare browsing with AI connectivity.']
  },
  checkAI: {
    heading: ['再查 AI 能否连接', 'Try connecting to the AI service'],
    prompt: ['普通网页顺畅。打开同一 AI 服务的新对话，看看能否正常连接。', 'Browsing looks normal. Open a fresh chat on the same AI service to see if it connects.']
  },
  checkMac: {
    heading: ['还差电脑负载这一项', 'Check the Mac’s load'],
    prompt: ['两项连接都正常。打开 Mac 的“活动监视器”，看看 CPU 使用率或“内存”里的内存压力是否持续偏高。', 'Both connections look normal. In Activity Monitor, check CPU usage and the Memory Pressure graph on the Memory tab.']
  },
  clear: {
    heading: ['三项都正常，试一段新对话', 'Compare a fresh chat'],
    prompt: ['用同一个模型新开一段对话，问相同的短问题，比较第一个字出现前等了多久。', 'Start a new chat with the same model. Ask the same short question and compare the time to the first word.'],
    same: ['目前还分不出原因。记下等待时间，稍后用同样的问题复查一次，看看慢的情况能否重现。', 'The cause is still unclear. Note the wait time and retry the same question later to check if the delay repeats.']
  }
};

// Digits describe the three controls, in order. Unknown is distinct from normal.
function nextCheck([mac, web, ai]) {
  if (mac === '1' && (web === '1' || ai === '1')) return 'mixed';
  if (web === '1') return 'web';
  if (mac === '1') return 'mac';
  if (web !== '0') return 'compare';
  if (ai === '1') return 'ai';
  if (ai !== '0') return 'checkAI';
  if (mac !== '0') return 'checkMac';
  return 'clear';
}

const followButtons = [...document.querySelectorAll('[data-answer]')];
let manual = false;
let followUp = '';
function update() {
  const selection = controls.map(input => input.value || '2').join('');
  const key = nextCheck(selection);
  const check = advice[key];
  byId('check').dataset.check = key;
  byId('origin').textContent = manual ? local('手动选择', 'Manual') : local('模拟数据', 'Sample data');
  byId('conclusion').textContent = local(...check.heading);
  const alsoAI = key === 'web' && selection[2] === '1';
  byId('advice').textContent = alsoAI
      ? local('网页慢，AI 也超时。另开一个常用网站，看是否同样很慢或出现网络登录页。', 'Browsing is slow and AI timed out. Check a second website for a delay or a sign-in screen.')
      : local(...check.prompt);
  controls.forEach(input => input.dataset.state = input.value);
  scenarios.forEach((button,i) => button.setAttribute('aria-pressed', String(!manual && selection === presets[i])));
  byId('manual-hint').hidden = !manual || !selection.includes('2');
  const showFollow = Boolean(check.same);
  document.querySelector('.follow').hidden = !showFollow;
  followButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.answer === followUp)));
  const review = byId('review');
  review.hidden = !showFollow || !followUp;
  review.textContent = '';
  if (review.hidden) return;
  review.textContent = followUp === 'better'
    ? local('先按现在的状态继续使用。一次好转还不足以确定原因。', 'Keep the current setup for now. One improvement does not establish the cause.')
    : local(...check.same);
}
function choose(values, byHand) {
  controls.forEach((control, i) => control.value = values[i]);
  manual = byHand;
  followUp = '';
  update();
}
controls.forEach(input => input.addEventListener('change', () => {
  // A preset describes a fictional case. Don't carry its readings into a real check.
  if (!manual) {
    for (const other of controls) {
      if (other !== input) other.value = '2';
    }
  }
  manual = true;
  followUp = '';
  update();
}));
scenarios.forEach((button, i) => button.addEventListener('click', () => choose(presets[i], false)));
followButtons.forEach(button => button.addEventListener('click', () => {
  const result = button.dataset.answer;
  followUp = result === followUp ? '' : result;
  update();
}));
byId('next').addEventListener('click', () => {
  if (!manual) choose('222', true);
  controls[0].focus({preventScroll:true});
  byId('check').scrollIntoView({block:'nearest'});
});

const groups = [...document.querySelectorAll('[data-start]')];
const toolButtons = [...document.querySelectorAll('[data-tool]')];
const toolNotes = [...byId('tool-result').querySelectorAll('article')];
function showTool(index) {
  const row = Math.floor(index / 3);
  groups.forEach((button, i) => button.setAttribute('aria-pressed', String(row === i)));
  toolButtons.forEach(button => {
    const item = Number(button.dataset.tool);
    if (button.closest('.tool-choices')) button.hidden = Math.floor(item / 3) !== row;
    button.setAttribute('aria-pressed', String(index === item));
  });
  toolNotes.forEach((article,i) => article.hidden = i !== index);
}
groups.forEach(button => button.addEventListener('click', () => showTool(Number(button.dataset.start))));
toolButtons.forEach(button => button.addEventListener('click', () => {
  showTool(Number(button.dataset.tool));
  const result = byId('tool-result');
  if (result.getBoundingClientRect().top < 0) result.scrollIntoView({block:'center'});
}));
showTool(0);
const dialog = byId('screenshot');
document.querySelector('.inspect').addEventListener('click', () => {
  dialog.querySelector('img').src = document.querySelector('.app-screen').src;
  dialog.showModal();
  dialog.querySelector('.large').scrollTo(0,0);
});
dialog.querySelector('.close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});

// Play back the unmodified LightLoad 1.2 rule engine's output for three synthetic traces.
const series = JSON.parse(document.querySelector('.replay').dataset.readings);
const seriesButtons = [...document.querySelectorAll('[data-series]')];
const bars = [...byId('bars').children];
const position = byId('position');
const phases = {
  steady: ['平稳', 'Stable'],
  watch: ['观察中', 'Watching'],
  warn: ['常规提醒', 'Warning'],
  critical: ['升级提醒', 'High alert']
};
let selectedSeries = 'burst';
function replay() {
  const readings = series[selectedSeries];
  const index = Number(position.value);
  const {seconds, percent, condition} = readings[index];
  seriesButtons.forEach(button => button.setAttribute('aria-pressed', String(selectedSeries === button.dataset.series)));
  bars.forEach((bar,i) => {
    bar.style.height = readings[i].percent + '%';
    bar.dataset.level = readings[i].condition;
    bar.classList.toggle('future', i>index);
    bar.classList.toggle('selected', i===index);
  });
  const phase = local(...phases[condition]);
  byId('phase').textContent = phase;
  byId('phase').dataset.level = condition;
  byId('usage').textContent = percent + '%';
  byId('elapsed').textContent = local('第 ' + seconds + ' 秒', seconds + ' seconds');
  position.setAttribute('aria-valuetext', byId('elapsed').textContent + ' · CPU ' + percent + '% · ' + phase);
  let message;
  if (selectedSeries === 'burst' && index >= 4) {
    message = local('这次冲到 99% 后很快回落，整段记录都没有触发 CPU 提醒。', 'The 99% peak passed quickly. This trace never triggered a CPU alert.');
  } else if (condition === 'steady') {
    message = local('负载平稳，当前没有 CPU 提醒。','Load is stable. No CPU alert is active.');
  } else if (condition === 'watch') {
    message = local('先观察。达到 85% 持续 60 秒，或达到 95% 持续 30 秒，才会触发相应提醒。','Watching for 60 seconds at 85% or more, or 30 seconds at 95% or more.');
  } else if ((condition === 'warn' && percent < 85) || (condition === 'critical' && percent < 95)) {
    message = local('占用已下降。轻负荷会再观察一段时间，确认持续回落后再解除提醒。','CPU use has dropped. LightLoad waits for sustained recovery before clearing the alert.');
  } else if (condition === 'critical') {
    message = local('整机 CPU 使用率连续 30 秒不低于 95%，触发升级提醒。','CPU usage has stayed at or above 95% for at least 30 seconds. The alert escalates.');
  } else {
    message = local('整机 CPU 使用率连续 60 秒不低于 85%，触发常规提醒。','CPU usage has stayed at or above 85% for at least 60 seconds. A warning is triggered.');
  }
  byId('explanation').textContent = message;
}
position.addEventListener('input', replay);
for (const button of seriesButtons) {
  button.addEventListener('click', () => {
    selectedSeries = button.dataset.series;
    const peak = {burst:3, load:7, intense:5};
    position.value = peak[selectedSeries];
    replay();
  });
}

function translate() {
  const lang = html.lang === 'en' ? 'en' : 'zh';
  document.title = local('电脑百宝箱 · DeskSprig 的 Mac 工具集','DeskSprig · Mac utilities');
  for (const option of document.querySelectorAll('option[data-zh]')) option.textContent = option.dataset[lang];
  const query = byId('query');
  query.placeholder = local('试试“课程”或 PDF', query.dataset.en);
  for (const element of document.querySelectorAll('[aria-label][data-en], img[data-en]')) {
    const attribute = element.tagName === 'IMG' ? 'alt' : 'aria-label';
    element.dataset.zh ??= element.getAttribute(attribute);
    element.setAttribute(attribute, element.dataset[lang]);
  }
  update();
  replay();
}
document.querySelector('.language').addEventListener('click', () => {
  html.lang = html.lang === 'en' ? 'zh-CN' : 'en';
  translate();
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.set('lang', html.lang === 'en' ? 'en' : 'zh');
    history.replaceState(null, '', url);
  }
});
translate();
