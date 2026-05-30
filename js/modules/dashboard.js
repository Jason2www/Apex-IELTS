// Apex IELTS Learning & Revision Hub - Dashboard Module
import { appState, switchView, updateStreakUI } from '../app.js';
import { ieltsVocabulary } from '../data.js';

// Elements Cache
let welcomeTitleEl, welcomeMsgEl, targetBandTextEl;
let lCircleValEl, rCircleValEl, wCircleValEl, sCircleValEl;
let lTextEl, rTextEl, wTextEl, sTextEl;
let calendarTitleEl, calendarGridEl;
let revisionListEl;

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
  let listeningScore = 6.0;
  let readingScore = 5.5;
  let writingScore = 6.0;
  let speakingScore = 5.0;
  
  const listeningExams = appState.examHistory.filter(h => h.type === 'Listening');
  const readingExams = appState.examHistory.filter(h => h.type === 'Reading');
  const writingExams = appState.examHistory.filter(h => h.type === 'Writing');
  const speakingExams = appState.examHistory.filter(h => h.type === 'Speaking');
  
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
  
  // Update SVGs circular strokes: dasharray = 226 (2 * PI * R where R is 36)
  const setCircleVal = (el, score) => {
    if (!el) return;
    const offset = 226 - (226 * score) / 9;
    el.style.strokeDashoffset = offset;
  };
  
  // Animate strokes shortly after activation to give a premium slide-up transition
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
      // Round to nearest 0.5 according to standard IELTS increments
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
  const currentMonth = now.getMonth(); // 0-indexed
  
  const monthNames = [
    '一月 January', '二月 February', '三月 March', '四月 April', 
    '五月 May', '六月 June', '七月 July', '八月 August', 
    '九月 September', '十月 October', '十一月 November', '十二月 December'
  ];
  
  calendarTitleEl.textContent = `${currentYear}年 ${monthNames[currentMonth]}`;
  calendarGridEl.innerHTML = '';
  
  // Days of week header labels
  const daysOfWeek = ['日', '一', '二', '三', '四', '五', '六'];
  daysOfWeek.forEach(day => {
    const el = document.createElement('div');
    el.className = 'calendar-day-label';
    el.textContent = day;
    calendarGridEl.appendChild(el);
  });
  
  // Calculate first day and count of days in month
  const firstDayIndex = new Date(currentYear, currentMonth, 1).getDay();
  const totalDays = new Date(currentYear, currentMonth + 1, 0).getDate();
  
  // Pad preceding empty spaces
  for (let i = 0; i < firstDayIndex; i++) {
    const el = document.createElement('div');
    calendarGridEl.appendChild(el);
  }
  
  // Render calendar day elements
  const todayStr = now.toISOString().split('T')[0];
  
  for (let day = 1; day <= totalDays; day++) {
    const dayEl = document.createElement('div');
    dayEl.className = 'calendar-day';
    dayEl.textContent = day;
    
    // Construct Date format: YYYY-MM-DD
    const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    
    // Check states
    if (dateStr === todayStr) {
      dayEl.classList.add('today');
    }
    
    if (appState.completedDays.includes(dateStr)) {
      dayEl.classList.add('completed');
    }
    
    // Add Click listener to manually log a study task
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
    // Session already logged. Offer to view history details or remove.
    const remove = confirm(`您已于该日期完成过学习记录。是否清除该日的打卡记录？`);
    if (remove) {
      appState.completedDays = appState.completedDays.filter(d => d !== dateStr);
      // Re-evaluate streak
      if (appState.lastStudyDate === dateStr) {
        // Simple recalculation: find previous completed day
        const sorted = [...appState.completedDays].sort((a,b) => new Date(b) - new Date(a));
        appState.lastStudyDate = sorted[0] || null;
        appState.streak = sorted.length > 0 ? 1 : 0;
      }
      appState.save();
      renderCalendar();
      updateStreakUI();
    }
  } else {
    // Log new session
    const activity = prompt(`记录您在 ${dateStr} 的打卡活动：`, "复习核心词汇及写作精练");
    if (activity !== null) {
      appState.completedDays.push(dateStr);
      
      // Compute streak logically
      const todayStr = new Date().toISOString().split('T')[0];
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
  
  // Find words that are in Box 1 (New) or Box 2 (Review)
  const needsReview = ieltsVocabulary.filter(word => {
    const box = appState.vocabularyStates[word.id] || 1;
    return box === 1 || box === 2;
  });
  
  // Slice top 3 words
  const displayWords = needsReview.slice(0, 3);
  
  if (displayWords.length === 0) {
    // Mastered all!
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
    item.innerHTML = `
      <div class="widget-word">
        <h4>${word.word}</h4>
        <p>${word.phonetic} • ${word.translation}</p>
      </div>
      <span class="badge ${badgeClass}">${boxLabel}</span>
    `;
    
    // Click item to go to vocabulary deck directly
    item.addEventListener('click', () => {
      switchView('vocabulary');
    });
    
    revisionListEl.appendChild(item);
  });
}
