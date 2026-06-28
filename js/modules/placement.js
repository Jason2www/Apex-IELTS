// Apex IELTS Learning & Revision Hub - Placement Test Module
import { ieltsPlacementTest } from '../data.js';
import { appState, switchView, updateStreakUI } from '../app.js';

// DOM Cache
let placementBoxEl, placementProgressEl, placementBodyEl, placementSubmitEl;
let placementResultEl, resultGridEl, resultDetailsEl, startLearningBtnEl;
let levelSelectorEl;

// Module State
let currentStepIndex = 0;
let answers = {}; // Maps question ID to user answer
let diagnosticResults = null;
let selectedPresetBand = null; // null means user wants the test

export function init() {
  placementBoxEl = document.getElementById('placement-workspace-box');
  placementProgressEl = document.getElementById('placement-step-indicator');
  placementBodyEl = document.getElementById('placement-question-body');
  placementSubmitEl = document.getElementById('placement-submit-step-btn');
  
  placementResultEl = document.getElementById('placement-result-report-card');
  resultGridEl = document.getElementById('placement-result-grid');
  resultDetailsEl = document.getElementById('placement-result-details');
  startLearningBtnEl = document.getElementById('placement-start-learning-btn');
  levelSelectorEl = document.getElementById('placement-level-selector-box');
  
  if (placementSubmitEl) {
    placementSubmitEl.addEventListener('click', handleNextStep);
  }
  
  if (startLearningBtnEl) {
    startLearningBtnEl.addEventListener('click', completePlacementProcess);
  }

  // Level selector card buttons
  bindLevelSelectorButtons();
}

// Activation hook
export function onActivate() {
  currentStepIndex = 0;
  answers = {};
  diagnosticResults = null;
  selectedPresetBand = null;
  
  // Show level selector first, hide quiz and results
  if (levelSelectorEl) levelSelectorEl.style.display = 'block';
  if (placementBoxEl) placementBoxEl.style.display = 'none';
  if (placementResultEl) placementResultEl.style.display = 'none';
}

// ============================================================
// LEVEL SELECTOR PRE-SCREEN
// ============================================================
function bindLevelSelectorButtons() {
  // "Take the test" button
  const takeTestBtn = document.getElementById('placement-take-test-btn');
  if (takeTestBtn) {
    takeTestBtn.addEventListener('click', () => {
      selectedPresetBand = null;
      showQuizScreen();
    });
  }

  // Preset level buttons
  document.querySelectorAll('.placement-level-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const band = parseFloat(btn.getAttribute('data-band'));
      const level = btn.getAttribute('data-level');
      selectedPresetBand = { band, level };
      
      // Build a fake result object and skip to report
      diagnosticResults = {
        band: band,
        mcq: '已自选',
        writingWords: 0,
        writingLinkers: [],
        writingStructures: [],
        writingFeedback: '您选择了预设水平，系统已直接为您匹配对应词库层级。建议在学习一段时间后，点击侧边栏重置水平以重新进行详细诊断。',
        details: [],
        isPreset: true
      };

      if (levelSelectorEl) levelSelectorEl.style.display = 'none';
      if (placementBoxEl) placementBoxEl.style.display = 'none';
      renderReportCard();
      if (placementResultEl) placementResultEl.style.display = 'block';
    });
  });
}

function showQuizScreen() {
  if (levelSelectorEl) levelSelectorEl.style.display = 'none';
  if (placementBoxEl) placementBoxEl.style.display = 'block';
  if (placementResultEl) placementResultEl.style.display = 'none';
  renderStep();
}

// ============================================================
// QUIZ RENDERING
// ============================================================
function renderStep() {
  if (!placementProgressEl || !placementBodyEl) return;
  
  const qList = ieltsPlacementTest.questions;
  placementProgressEl.textContent = `诊断测试进度: 第 ${currentStepIndex + 1} 题 / 共 ${qList.length} 题`;
  
  const q = qList[currentStepIndex];
  placementBodyEl.innerHTML = '';
  
  // Section badge
  const sectionBadge = document.createElement('span');
  sectionBadge.className = 'badge badge-tech';
  sectionBadge.style.marginBottom = '12px';
  sectionBadge.textContent = q.section;
  placementBodyEl.appendChild(sectionBadge);

  // Prompt
  const promptEl = document.createElement('h3');
  promptEl.style.marginBottom = '16px';
  promptEl.style.lineHeight = '1.5';
  promptEl.style.fontSize = '0.95rem';
  promptEl.style.fontWeight = '600';
  promptEl.textContent = q.question;
  placementBodyEl.appendChild(promptEl);

  // Render question types
  if (q.type === 'audio_transcription') {
    appendAudioCard(q.audioSimText);

    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'editor-textarea';
    input.style.height = '48px';
    input.style.padding = '10px 16px';
    input.placeholder = '在此输入听到的单词或短语...';
    input.id = `placement_input_${q.id}`;
    if (answers[q.id]) input.value = answers[q.id];
    placementBodyEl.appendChild(input);
    
  } else if (q.type === 'multiple_choice') {
    // If it has an audio sim text, add audio player first
    if (q.audioSimText) {
      appendAudioCard(q.audioSimText);
    }
    
    // If it has a reading passage
    if (q.passage) {
      const passageCard = document.createElement('div');
      passageCard.className = 'glass-card';
      passageCard.style.padding = '16px';
      passageCard.style.fontSize = '0.88rem';
      passageCard.style.lineHeight = '1.65';
      passageCard.style.color = 'var(--text-secondary)';
      passageCard.style.marginBottom = '20px';
      passageCard.style.borderLeft = '4px solid var(--accent-success)';
      passageCard.innerHTML = `<strong style="display:block; margin-bottom:8px; color:var(--text-primary);">📖 Passage:</strong>${q.passage}`;
      placementBodyEl.appendChild(passageCard);
    }

    const optionsBox = document.createElement('div');
    optionsBox.className = 'quiz-options-list';
    
    q.options.forEach(opt => {
      const letter = opt.substring(0, 1);
      const btn = document.createElement('button');
      btn.className = `quiz-option-btn ${answers[q.id] === letter ? 'selected' : ''}`;
      btn.innerHTML = `
        <span style="font-weight: 700; color: var(--accent-primary); margin-right: 6px;">${opt.substring(0, 2)}</span>
        <span>${opt.substring(3)}</span>
      `;
      btn.addEventListener('click', () => {
        optionsBox.querySelectorAll('.quiz-option-btn').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        answers[q.id] = letter;
      });
      optionsBox.appendChild(btn);
    });
    
    placementBodyEl.appendChild(optionsBox);
    
  } else if (q.type === 'writing_diagnostic') {
    const topicCard = document.createElement('div');
    topicCard.className = 'glass-card';
    topicCard.style.padding = '18px';
    topicCard.style.borderLeft = '4px solid var(--accent-warning)';
    topicCard.style.marginBottom = '15px';
    topicCard.innerHTML = `
      <div style="font-weight: 700; color: var(--accent-warning); font-size: 0.85rem; margin-bottom: 4px;">雅思 Task 2 核心话题 (Topic)</div>
      <p style="font-size:0.9rem; line-height:1.5; font-style:italic;">"${q.topic}"</p>
    `;
    placementBodyEl.appendChild(topicCard);

    const textarea = document.createElement('textarea');
    textarea.className = 'editor-textarea';
    textarea.style.minHeight = '140px';
    textarea.placeholder = '用英文写下您对上述话题的看法观点 (50-100字左右)...';
    textarea.id = `placement_input_${q.id}`;
    if (answers[q.id]) textarea.value = answers[q.id];
    
    const countRow = document.createElement('div');
    countRow.style.fontSize = '0.8rem';
    countRow.style.color = 'var(--text-muted)';
    countRow.style.marginTop = '8px';
    countRow.innerHTML = `已输入 Word Count: <span id="placement-word-count" style="font-weight:700;">0</span> / 100`;
    
    textarea.addEventListener('input', () => {
      const text = textarea.value.trim();
      const count = text === '' ? 0 : text.split(/\s+/).length;
      const wcEl = countRow.querySelector('#placement-word-count');
      if (wcEl) wcEl.textContent = count;
      answers[q.id] = textarea.value;
    });
    
    placementBodyEl.appendChild(textarea);
    placementBodyEl.appendChild(countRow);
    
    if (answers[q.id]) {
      setTimeout(() => textarea.dispatchEvent(new Event('input')), 50);
    }
  }

  // Update submit button text
  if (currentStepIndex === ieltsPlacementTest.questions.length - 1) {
    placementSubmitEl.textContent = '完成评测 Submit Assessment';
  } else {
    placementSubmitEl.textContent = '下一题 Next Question';
  }
}

// Helper: create and append the audio player card
function appendAudioCard(simText) {
  const audioCard = document.createElement('div');
  audioCard.className = 'glass-card';
  audioCard.style.cssText = 'display:flex; align-items:center; gap:15px; padding:15px; margin-bottom:16px;';
  
  const uid = `pla-audio-${Date.now()}`;
  audioCard.innerHTML = `
    <button class="audio-play-btn" id="${uid}" style="width:44px; height:44px; flex-shrink:0;">
      <svg viewBox="0 0 24 24" style="width:18px; height:18px; fill:#fff;"><path d="M8 5v14l11-7z"/></svg>
    </button>
    <div style="font-size:0.85rem; color:var(--text-secondary);">
      <strong>🎧 听力音频 (Listening Track)</strong><br>
      点击左侧按钮播放听力，根据内容回答下方问题。
    </div>
  `;
  placementBodyEl.appendChild(audioCard);

  audioCard.querySelector(`#${uid}`).addEventListener('click', (e) => {
    speakText(simText, e.currentTarget);
  });
}

// ============================================================
// TTS Helper — loads voices safely even on mobile Safari
// ============================================================
function speakText(text, btnEl) {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();

  const doSpeak = () => {
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'en-GB';
    utter.rate = 0.88;
    utter.pitch = 1.05;

    const voices = window.speechSynthesis.getVoices();
    const gbVoice = voices.find(v => v.lang === 'en-GB') ||
                    voices.find(v => v.lang.startsWith('en-GB')) ||
                    voices.find(v => v.lang.startsWith('en'));
    if (gbVoice) utter.voice = gbVoice;

    // Update button icon to show speaking state
    if (btnEl) {
      btnEl.innerHTML = '<svg viewBox="0 0 24 24" style="width:18px;height:18px;fill:#fff;"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>';
    }
    utter.onend = () => {
      if (btnEl) btnEl.innerHTML = '<svg viewBox="0 0 24 24" style="width:18px;height:18px;fill:#fff;"><path d="M8 5v14l11-7z"/></svg>';
    };
    utter.onerror = () => {
      if (btnEl) btnEl.innerHTML = '<svg viewBox="0 0 24 24" style="width:18px;height:18px;fill:#fff;"><path d="M8 5v14l11-7z"/></svg>';
    };

    window.speechSynthesis.speak(utter);
  };

  const voices = window.speechSynthesis.getVoices();
  if (voices.length > 0) {
    doSpeak();
  } else {
    // Mobile browsers fire voiceschanged async
    window.speechSynthesis.addEventListener('voiceschanged', doSpeak, { once: true });
  }
}

// ============================================================
// NAVIGATION
// ============================================================
function handleNextStep() {
  const qList = ieltsPlacementTest.questions;
  const q = qList[currentStepIndex];
  
  // Collect text input values
  if (q.type === 'audio_transcription' || q.type === 'writing_diagnostic') {
    const input = document.getElementById(`placement_input_${q.id}`);
    if (input) answers[q.id] = input.value.trim();
  }
  
  if (!answers[q.id] || answers[q.id] === '') {
    // Warn but allow skipping writing if truly stuck
    if (q.type === 'writing_diagnostic') {
      const skip = confirm("您的诊断写作内容为空，确定跳过吗？（这将影响写作评估分数）");
      if (!skip) return;
      answers[q.id] = '';
    } else {
      alert("请在进入下一步之前回答当前评估题目！");
      return;
    }
  }

  if (currentStepIndex < qList.length - 1) {
    currentStepIndex++;
    renderStep();
  } else {
    window.speechSynthesis.cancel();
    evaluateTest();
  }
}

// ============================================================
// GRADING ENGINE
// ============================================================
function evaluateTest() {
  const qList = ieltsPlacementTest.questions;
  let correctSelectionsCount = 0;
  let textResults = [];
  
  qList.forEach(q => {
    if (q.type === 'audio_transcription') {
      const ans = (answers[q.id] || '').trim();
      const normalize = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
      const isCorrect = normalize(ans) === normalize(q.answer) ||
                        q.alternatives.some(alt => normalize(alt) === normalize(ans));
      if (isCorrect) correctSelectionsCount++;
      textResults.push({
        name: '听力听写 - ' + q.section,
        status: isCorrect ? 'correct' : 'incorrect',
        text: `您的输入："${ans}" • 标准答案："${q.answer}"`
      });
    } else if (q.type === 'multiple_choice') {
      const ans = answers[q.id] || '';
      const isCorrect = ans === q.answer;
      if (isCorrect) correctSelectionsCount++;
      textResults.push({
        name: q.section + ' 选择题',
        status: isCorrect ? 'correct' : 'incorrect',
        text: `您的选择："${ans || '(未选择)'}" • 参考答案："${q.answer}"`
      });
    }
  });

  // Writing
  const writingAns = answers['p_w1'] || '';
  const words = writingAns.trim() === '' ? [] : writingAns.trim().split(/\s+/);
  const wordCount = words.length;
  
  let linkersUsed = [];
  ieltsPlacementTest.academicLinkers.forEach(link => {
    if (new RegExp(`\\b${link}\\b`, 'i').test(writingAns)) linkersUsed.push(link);
  });

  let structuresUsed = [];
  ieltsPlacementTest.complexSentences.forEach(struct => {
    if (new RegExp(`\\b${struct}\\b`, 'i').test(writingAns)) structuresUsed.push(struct);
  });

  let writingScore = 4.0;
  let writingFeedback = '';
  
  if (wordCount === 0) {
    writingScore = 3.5;
    writingFeedback = '您没有提交写作内容，写作维度评分最低。';
  } else if (wordCount < 20) {
    writingScore = 3.5;
    writingFeedback = '字数极少，无法评估逻辑连贯性，请在平时重点积累论证句式。';
  } else if (wordCount < 40) {
    writingScore = 4.5;
    writingFeedback = '已具备初级词汇组织，但论据单薄。建议扩充词数以符合雅思字数规范。';
  } else if (wordCount < 60) {
    writingScore = 5.5;
    writingFeedback = '段落组织尚可。发现了较好连接词：' + (linkersUsed.join(', ') || '暂无') + '。建议在主从句丰富度上多加练习。';
  } else {
    writingScore = 6.5;
    writingFeedback = '论证完整，字数充足！成功使用了连接词 (' + (linkersUsed.join(', ') || '未检出') + ') 和复杂句式 (' + (structuresUsed.join(', ') || '未检出') + ')。';
  }

  // Max MCQ = 6 questions (1 audio_transcription + 5 multiple_choice)
  const totalMCQ = qList.filter(q => q.type !== 'writing_diagnostic').length;
  const mcqBands = [3.0, 4.0, 5.0, 6.0, 7.0, 8.0, 9.0]; // index = correct count
  const mcqBand = mcqBands[Math.min(correctSelectionsCount, totalMCQ)] || 3.0;
  
  let finalBand = Math.round(((mcqBand * 0.6) + (writingScore * 0.4)) * 2) / 2;
  if (finalBand < 4.0) finalBand = 4.0;
  if (finalBand > 9.0) finalBand = 9.0;
  
  diagnosticResults = {
    band: finalBand,
    mcq: `${correctSelectionsCount} / ${totalMCQ} 正确`,
    writingWords: wordCount,
    writingLinkers: linkersUsed,
    writingStructures: structuresUsed,
    writingFeedback,
    details: textResults,
    isPreset: false
  };
  
  renderReportCard();
}

// ============================================================
// RESULT REPORT CARD
// ============================================================
function renderReportCard() {
  if (!placementResultEl || !resultGridEl || !resultDetailsEl) return;
  
  if (placementBoxEl) placementBoxEl.style.display = 'none';
  placementResultEl.style.display = 'block';
  
  const res = diagnosticResults;
  
  resultGridEl.innerHTML = `
    <div class="report-stat-box" style="border-color: var(--accent-primary); box-shadow: var(--shadow-glow);">
      <h5>推荐初始带宽 Recommended Band</h5>
      <p style="color:var(--accent-primary); font-size:2.2rem;">${res.band.toFixed(1)}</p>
    </div>
    <div class="report-stat-box" style="border-color: var(--accent-success);">
      <h5>客观题正确率 MCQ Accuracy</h5>
      <p style="color:var(--accent-success)">${res.mcq}</p>
    </div>
  `;
  
  let html = '';

  if (!res.isPreset) {
    html += `
      <div class="report-detail-item feedback" style="border-left-color: var(--accent-warning);">
        <h4>✍️ 写作自测诊断报告 (Task 2 Mini Essay)</h4>
        <p>• <strong>诊断论文字数：</strong>${res.writingWords} 字（推荐目标：50-100字）</p>
        <p>• <strong>捕获学术连接词：</strong>${res.writingLinkers.length > 0 ? res.writingLinkers.map(l => `<span class="badge badge-tech" style="text-transform:none; margin-right:4px;">${l}</span>`).join('') : '<span style="color:var(--text-muted);">暂无</span>'}</p>
        <p>• <strong>捕获复杂句型结构：</strong>${res.writingStructures.length > 0 ? res.writingStructures.map(s => `<span class="badge badge-edu" style="text-transform:none; margin-right:4px;">${s}</span>`).join('') : '<span style="color:var(--text-muted);">暂无</span>'}</p>
        <p style="margin-top:8px; line-height:1.5;">💡 <em>专家诊断反馈：</em>${res.writingFeedback}</p>
      </div>
    `;
    
    res.details.forEach(item => {
      html += `
        <div class="report-detail-item ${item.status === 'correct' ? 'correct' : 'incorrect'}">
          <h4>${item.name}</h4>
          <p>${item.text}</p>
        </div>
      `;
    });
  } else {
    html += `
      <div class="report-detail-item feedback" style="border-left-color: var(--accent-secondary);">
        <h4>ℹ️ 自选水平说明</h4>
        <p style="line-height:1.5;">${res.writingFeedback}</p>
      </div>
    `;
  }

  const needBeginner = res.band <= 5.5;
  html += `
    <div class="report-detail-item feedback" style="border-left-color: var(--accent-success); background: rgba(16, 185, 129, 0.04);">
      <h4>🎓 初学者脚手架模式推荐 (Beginner Scaffolding)</h4>
      <p style="line-height:1.5;">系统检测到您的雅思评估分数为 <strong>Band ${res.band.toFixed(1)}</strong>。${needBeginner ? '建议【开启】' : '您可以酌情开启'}初学者脚手架模式，这将在背词页推送记忆技巧提示，并解锁真题模考的汉译指引和框架贴士。</p>
      <div style="margin-top:10px; display:flex; align-items:center; gap:10px;">
        <label style="font-weight:600; cursor:pointer; display:flex; align-items:center; gap:6px;">
          <input type="checkbox" id="placement-toggle-beginner-cb" ${needBeginner ? 'checked' : ''} style="width:16px; height:16px;"> 开启初学者脚手架模式
        </label>
      </div>
    </div>
  `;
  
  resultDetailsEl.innerHTML = html;
}

// ============================================================
// COMPLETE PLACEMENT → DASHBOARD
// ============================================================
function completePlacementProcess() {
  const res = diagnosticResults;
  if (!res) return;
  
  const cb = document.getElementById('placement-toggle-beginner-cb');
  const enableBeginner = cb ? cb.checked : false;
  
  appState.placementComplete = true;
  appState.beginnerMode = enableBeginner;
  appState.startingBand = res.band;
  
  appState.examHistory.push({
    id: `placement_${Date.now()}`,
    date: new Date().toISOString().split('T')[0],
    type: 'Diagnostic',
    score: res.band,
    details: res.isPreset ? `自选水平: Band ${res.band}` : `MCQ ${res.mcq}, 写作 ${res.writingWords}字`
  });
  
  let target = Math.round((res.band + 1.5) * 2) / 2;
  if (target > 9.0) target = 9.0;
  appState.targetBand = target;

  if (res.band <= 5.5) {
    appState.currentVocabLevel = 'foundation';
  } else if (res.band <= 7.0) {
    appState.currentVocabLevel = 'advanced';
  } else {
    appState.currentVocabLevel = 'highscore';
  }

  appState.recordStudyToday();
  updateStreakUI();
  appState.save();
  
  switchView('dashboard');
  
  const lvlLabel = appState.currentVocabLevel === 'foundation' ? '雅思筑基' : appState.currentVocabLevel === 'advanced' ? '雅思腾飞' : '雅思冲刺';
  alert(`🎉 评估完成！已为您定制初始目标分数 Band ${target.toFixed(1)}，并配置【${lvlLabel}】核心词库！`);
}
