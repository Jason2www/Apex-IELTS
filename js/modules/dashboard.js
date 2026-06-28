// Apex IELTS Learning & Revision Hub - Dashboard Module
import { appState, switchView, updateStreakUI } from '../app.js';
import { ieltsVocabulary } from '../data.js';

// Elements Cache
let welcomeTitleEl, welcomeMsgEl, targetBandTextEl;
let lCircleValEl, rCircleValEl, wCircleValEl, sCircleValEl;
let lTextEl, rTextEl, wTextEl, sTextEl;
let calendarTitleEl, calendarGridEl;
let revisionListEl;
let dashboardScaffoldingContainerEl;

export function init() {
  // Cache DOM elements
  welcomeTitleEl = document.getElementById('welcome-title');
  welcomeMsgEl = document.getElementById('welcome-msg');
  targetBandTextEl = document.getElementById('target-band-text');
  
  lCircleValEl = document.getElementById('l-circle-val');
  rCircleValEl = document.getElementById('r-circle-val');
  wCircleValEl = document.getElementById('w-circle-val');
  sCircleValEl = document.getElementById('s-circle-val');
  
  lTextEl = document.getElementById('l-band-text');
  rTextEl = document.getElementById('r-band-text');
  wTextEl = document.getElementById('w-band-text');
  sTextEl = document.getElementById('s-band-text');
  
  calendarTitleEl = document.getElementById('calendar-month-title');
  calendarGridEl = document.getElementById('calendar-days-grid');
  revisionListEl = document.getElementById('quick-revision-list');
  dashboardScaffoldingContainerEl = document.getElementById('dashboard-scaffolding-container');
  
  // Setup editable Target Band
  const editTargetBtn = document.getElementById('edit-target-btn');
  if (editTargetBtn) {
    editTargetBtn.addEventListener('click', handleTargetBandEdit);
  }

  // Bind vocabulary call-to-action button
  const startRevBtn = document.getElementById('widget-start-revision-btn');
  if (startRevBtn) {
    startRevBtn.addEventListener('click', () => {
      switchView('vocabulary');
    });
  }
}

// Triggered when view switches to Dashboard
export function onActivate() {
  updateGreeting();
  updateProgressStats();
  renderCalendar();
  renderRevisionAlerts();
  renderBeginnerSupportUI();
}

// 1. Dynamic Greeting based on current time
function updateGreeting() {
  if (!welcomeTitleEl) return;
  
  const hour = new Date().getHours();
  let greeting = '你好，学术达人！';
  let message = '今天又是攻克雅思的高能一天，准备好突破你的目标了吗？';
  
  if (hour >= 5 && hour < 12) {
    greeting = '早安，学者！🌅';
    message = '清晨的大脑记忆力最强，来组高频雅思词汇卡片唤醒一天吧！';
  } else if (hour >= 12 && hour < 18) {
    greeting = '午安，奋斗者！☕';
    message = '保持学习状态，做一套阅读分屏真题或听力单项，积蓄实力。';
  } else if (hour >= 18 && hour < 22) {
    greeting = '晚上好，追梦人！✨';
    message = '温故而知新，复习错词、梳理高级倒装句，为今天的努力画上圆满句号。';
  } else {
    greeting = '夜深了，坚持者！🌙';
    message = '深夜静谧适合沉淀，写篇 Task 2 范文对比或整理今日心得，早点休息哦。';
  }
  
  welcomeTitleEl.textContent = greeting;
  welcomeMsgEl.textContent = message;
}

// 2. Compute progress scores and animate circle rings
function updateProgressStats() {
  if (!targetBandTextEl) return;
  
  targetBandTextEl.textContent = appState.targetBand.toFixed(1);
  
  // Calculate average scores from history (fallback to typical initial levels if empty)
  let listeningScore = 5.0;
  let readingScore = 5.0;
  let writingScore = 5.0;
  let speakingScore = 5.0;
  
  const listeningExams = appState.examHistory.filter(h => h.type === 'Listening');
  const readingExams = appState.examHistory.filter(h => h.type === 'Reading');
  const writingExams = appState.examHistory.filter(h => h.type === 'Writing');
  const speakingExams = appState.examHistory.filter(h => h.type === 'Speaking');
  const diagnosticExams = appState.examHistory.filter(h => h.type === 'Diagnostic');
  
  // If there is diagnostic history, use it as initial baseline
  if (diagnosticExams.length > 0) {
    const dScore = diagnosticExams[0].score;
    listeningScore = dScore;
    readingScore = dScore;
    writingScore = dScore;
    speakingScore = dScore;
  }
  
  if (listeningExams.length > 0) {
    listeningScore = listeningExams.reduce((acc, h) => acc + h.score, 0) / listeningExams.length;
  }
  if (readingExams.length > 0) {
    readingScore = readingExams.reduce((acc, h) => acc + h.score, 0) / readingExams.length;
  }
  if (writingExams.length > 0) {
    writingScore = writingExams.reduce((acc, h) => acc + h.score, 0) / writingExams.length;
  }
  if (speakingExams.length > 0) {
    speakingScore = speakingExams.reduce((acc, h) => acc + h.score, 0) / speakingExams.length;
  }
  
  // Set Text labels
  lTextEl.textContent = listeningScore.toFixed(1);
  rTextEl.textContent = readingScore.toFixed(1);
  wTextEl.textContent = writingScore.toFixed(1);
  sTextEl.textContent = speakingScore.toFixed(1);
  
  // Update SVGs circular strokes: dasharray = 226
  const setCircleVal = (el, score) => {
    if (!el) return;
    const offset = 226 - (226 * score) / 9;
    el.style.strokeDashoffset = offset;
  };
  
  setTimeout(() => {
    setCircleVal(lCircleValEl, listeningScore);
    setCircleVal(rCircleValEl, readingScore);
    setCircleVal(wCircleValEl, writingScore);
    setCircleVal(sCircleValEl, speakingScore);
  }, 100);
}

// 3. Edit Target Band dialog trigger
function handleTargetBandEdit() {
  const current = appState.targetBand;
  const raw = prompt("请输入您的雅思目标分数 (5.0 - 9.0):", current.toFixed(1));
  if (raw) {
    const val = parseFloat(raw);
    if (!isNaN(val) && val >= 5.0 && val <= 9.0) {
      const rounded = Math.round(val * 2) / 2;
      appState.targetBand = rounded;
      appState.save();
      updateProgressStats();
    } else {
      alert("请输入 5.0 到 9.0 之间的有效数字！");
    }
  }
}

// 4. Render study calendar grid (dynamic month view)
function renderCalendar() {
  if (!calendarTitleEl || !calendarGridEl) return;
  
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();
  
  const monthNames = [
    '一月 January', '二月 February', '三月 March', '四月 April', 
    '五月 May', '六月 June', '七月 July', '八月 August', 
    '九月 September', '十月 October', '十一月 November', '十二月 December'
  ];
  
  calendarTitleEl.textContent = `${currentYear}年 ${monthNames[currentMonth]}`;
  calendarGridEl.innerHTML = '';
  
  const daysOfWeek = ['日', '一', '二', '三', '四', '五', '六'];
  daysOfWeek.forEach(day => {
    const el = document.createElement('div');
    el.className = 'calendar-day-label';
    el.textContent = day;
    calendarGridEl.appendChild(el);
  });
  
  const firstDayIndex = new Date(currentYear, currentMonth, 1).getDay();
  const totalDays = new Date(currentYear, currentMonth + 1, 0).getDate();
  
  for (let i = 0; i < firstDayIndex; i++) {
    const el = document.createElement('div');
    calendarGridEl.appendChild(el);
  }
  
  const todayStr = now.toISOString().split('T')[0];
  
  for (let day = 1; day <= totalDays; day++) {
    const dayEl = document.createElement('div');
    dayEl.className = 'calendar-day';
    dayEl.textContent = day;
    
    const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    
    if (dateStr === todayStr) {
      dayEl.classList.add('today');
    }
    
    if (appState.completedDays.includes(dateStr)) {
      dayEl.classList.add('completed');
    }
    
    dayEl.addEventListener('click', () => {
      handleDayClick(dateStr, day);
    });
    
    calendarGridEl.appendChild(dayEl);
  }
}

// Log study sessions manually via Calendar Click
function handleDayClick(dateStr, dayNum) {
  const isFuture = new Date(dateStr) > new Date();
  if (isFuture) {
    alert("不能记录未来的学习日程哦！请专注今天的任务。");
    return;
  }
  
  if (appState.completedDays.includes(dateStr)) {
    const remove = confirm(`您已于该日期完成过学习记录。是否清除该日的打卡记录？`);
    if (remove) {
      appState.completedDays = appState.completedDays.filter(d => d !== dateStr);
      if (appState.lastStudyDate === dateStr) {
        const sorted = [...appState.completedDays].sort((a,b) => new Date(b) - new Date(a));
        appState.lastStudyDate = sorted[0] || null;
        appState.streak = sorted.length > 0 ? 1 : 0;
      }
      appState.save();
      renderCalendar();
      updateStreakUI();
    }
  } else {
    const activity = prompt(`记录您在 ${dateStr} 的打卡活动：`, "复习核心词汇及写作精练");
    if (activity !== null) {
      appState.completedDays.push(dateStr);
      appState.updateStreak(dateStr);
      appState.save();
      renderCalendar();
      updateStreakUI();
    }
  }
}

// 5. Select vocabulary words requiring immediate review
function renderRevisionAlerts() {
  if (!revisionListEl) return;
  
  revisionListEl.innerHTML = '';
  
  const needsReview = ieltsVocabulary.filter(word => {
    const box = appState.vocabularyStates[word.id] || 1;
    return box === 1 || box === 2;
  });
  
  const displayWords = needsReview.slice(0, 3);
  
  if (displayWords.length === 0) {
    revisionListEl.innerHTML = `
      <div style="text-align: center; color: var(--accent-success); font-weight: 500; font-size: 0.9rem; padding: 15px 0;">
        🎉 恭喜！您已全部掌握了当前阶段的核心词汇！
      </div>
    `;
    return;
  }
  
  displayWords.forEach(word => {
    const boxNum = appState.vocabularyStates[word.id] || 1;
    const boxLabel = boxNum === 1 ? '新词' : '复习中';
    const badgeClass = boxNum === 1 ? 'badge-edu' : 'badge-soc';
    
    const item = document.createElement('div');
    item.className = 'widget-item';
    item.style.cursor = 'pointer';
    item.innerHTML = `
      <div class="widget-word">
        <h4>${word.word}</h4>
        <p>${word.phonetic} • ${word.translation}</p>
      </div>
      <span class="badge ${badgeClass}">${boxLabel}</span>
    `;
    
    item.addEventListener('click', () => {
      switchView('vocabulary');
    });
    
    revisionListEl.appendChild(item);
  });
}

// 6. Render Onboarding controls & Beginner Guide Card
function renderBeginnerSupportUI() {
  if (!dashboardScaffoldingContainerEl) return;
  
  dashboardScaffoldingContainerEl.innerHTML = '';
  
  // Create dashboard widget showing onboarding settings
  const controlCard = document.createElement('div');
  controlCard.className = 'glass-card';
  controlCard.style.padding = '20px';
  controlCard.style.marginBottom = '20px';
  controlCard.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px;">
      <div>
        <h4 font-family="var(--font-display)" style="font-size:1rem; font-weight:700; margin-bottom:2px;">🎓 学习模式管理 Student Scaffolding</h4>
        <p style="font-size:0.8rem; color:var(--text-secondary);">初始诊断分段: <strong>Band ${appState.startingBand.toFixed(1)}</strong> | 当前词库: <strong>${appState.currentVocabLevel === 'foundation' ? '筑基级 Foundation' : appState.currentVocabLevel === 'advanced' ? '腾飞级 Advanced' : '冲刺级 HighScore'}</strong></p>
      </div>
      <div style="display:flex; gap:15px; align-items:center;">
        <label style="font-size:0.85rem; font-weight:600; cursor:pointer; display:flex; align-items:center; gap:6px;">
          <input type="checkbox" id="dashboard-beginner-mode-cb" ${appState.beginnerMode ? 'checked' : ''} style="width:16px; height:16px;"> 开启初学者脚手架
        </label>
        <button class="btn-secondary" id="dashboard-retest-btn" style="padding:6px 12px; font-size:0.75rem; border-radius:8px;">重新评测 Retest</button>
      </div>
    </div>
  `;

  // Bind checkbox and retest buttons
  const cb = controlCard.querySelector('#dashboard-beginner-mode-cb');
  cb.addEventListener('change', () => {
    appState.beginnerMode = cb.checked;
    appState.save();
    renderBeginnerSupportUI(); // Rerender to show/hide guide
  });

  const retestBtn = controlCard.querySelector('#dashboard-retest-btn');
  retestBtn.addEventListener('click', () => {
    const ok = confirm("确定要清除当前学习记录并重新进行前置自测评测吗？");
    if (ok) {
      appState.placementComplete = false;
      appState.save();
      // Reload page to reset router routing
      window.location.reload();
    }
  });

  dashboardScaffoldingContainerEl.appendChild(controlCard);

  // If beginner mode is active, inject a beautiful "Beginner Guide Card"
  if (appState.beginnerMode) {
    const guideCard = document.createElement('div');
    guideCard.className = 'glass-panel';
    guideCard.style.padding = '24px';
    guideCard.style.background = 'linear-gradient(135deg, rgba(124, 58, 237, 0.04) 0%, rgba(6, 182, 212, 0.02) 100%)';
    guideCard.style.border = '1px solid var(--border-neon)';
    guideCard.innerHTML = `
      <h3 font-family="var(--font-display)" style="font-size:1.15rem; font-weight:700; margin-bottom:12px; color:var(--accent-secondary); display:flex; align-items:center; gap:8px;">
        <svg viewBox="0 0 24 24" style="width:20px; height:20px; fill:var(--accent-secondary);"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/></svg>
        雅思初学新手起跑线核心攻略 (Beginner Quick-Start Guide)
      </h3>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px; font-size:0.85rem; line-height:1.5; color:var(--text-secondary);">
        <div>
          <h4 style="font-weight:700; color:var(--text-primary); margin-bottom:6px;">📈 雅思学术听力与阅读技巧 (L & R Skimming)</h4>
          <p>• <strong>听力：</strong>注意大小写及拼写。在音频播放前，花10秒钟审题，预测填空处所填词汇的词性（如名词/数字/日期）。</p>
          <p>• <strong>阅读：</strong>不要逐字精读。先阅读小标题 (Matching Headings) 或问题，通过定位词 (Keywords) 快速在段落首尾句中进行扫读 (Scanning)。</p>
        </div>
        <div>
          <h4 style="font-weight:700; color:var(--text-primary); margin-bottom:6px;">✍️ 雅思学术写作与口语要领 (W & S Outlines)</h4>
          <p>• <strong>写作：</strong>Task 2 字数必须超过 250 字。首段进行题目改写并陈述 thesis，中间段采取『观点-论证-范例』经典三步法展开。</p>
          <p>• <strong>口语：</strong>Part 2 独白必须说满 2 分钟。好好利用 60 秒备考时间草拟逻辑线索，答题时多运用连接过渡词提升连贯性分值。</p>
        </div>
      </div>
    `;
    dashboardScaffoldingContainerEl.appendChild(guideCard);
  }
}
