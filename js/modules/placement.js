// Apex IELTS Learning & Revision Hub - Placement Test Module
import { ieltsPlacementTest } from '../data.js';
import { appState, switchView, updateStreakUI } from '../app.js';

// DOM Cache
let placementBoxEl, placementProgressEl, placementBodyEl, placementSubmitEl;
let placementResultEl, resultGridEl, resultDetailsEl, startLearningBtnEl;

// Module State
let currentStepIndex = 0;
let answers = {}; // Maps question ID to user answer
let diagnosticResults = null;

export function init() {
  placementBoxEl = document.getElementById('placement-workspace-box');
  placementProgressEl = document.getElementById('placement-step-indicator');
  placementBodyEl = document.getElementById('placement-question-body');
  placementSubmitEl = document.getElementById('placement-submit-step-btn');
  
  placementResultEl = document.getElementById('placement-result-report-card');
  resultGridEl = document.getElementById('placement-result-grid');
  resultDetailsEl = document.getElementById('placement-result-details');
  startLearningBtnEl = document.getElementById('placement-start-learning-btn');
  
  if (placementSubmitEl) {
    placementSubmitEl.addEventListener('click', handleNextStep);
  }
  
  if (startLearningBtnEl) {
    startLearningBtnEl.addEventListener('click', completePlacementProcess);
  }
}

// Activation hook
export function onActivate() {
  currentStepIndex = 0;
  answers = {};
  diagnosticResults = null;
  
  if (placementBoxEl) placementBoxEl.style.display = 'block';
  if (placementResultEl) placementResultEl.style.display = 'none';
  
  renderStep();
}

// 1. Render active question card
function renderStep() {
  if (!placementProgressEl || !placementBodyEl) return;
  
  const qList = ieltsPlacementTest.questions;
  placementProgressEl.textContent = `诊断测试进度: 第 ${currentStepIndex + 1} 题 / 共 ${qList.length} 题`;
  
  const q = qList[currentStepIndex];
  placementBodyEl.innerHTML = '';
  
  // Set section title badge
  const sectionBadge = document.createElement('span');
  sectionBadge.className = 'badge badge-tech';
  sectionBadge.style.marginBottom = '12px';
  sectionBadge.textContent = q.section;
  placementBodyEl.appendChild(sectionBadge);

  // Setup prompt description
  const promptEl = document.createElement('h3');
  promptEl.style.marginBottom = '16px';
  promptEl.style.lineHeight = '1.5';
  promptEl.textContent = q.question;
  placementBodyEl.appendChild(promptEl);

  // Render question types
  if (q.type === 'audio_transcription') {
    // Simulated Audio Play button
    const audioCard = document.createElement('div');
    audioCard.className = 'glass-card';
    audioCard.style.display = 'flex';
    audioCard.style.alignItems = 'center';
    audioCard.style.gap = '15px';
    audioCard.style.padding = '15px';
    audioCard.style.marginBottom = '20px';
    audioCard.innerHTML = `
      <button class="audio-play-btn" id="placement-play-audio-btn" style="width:44px; height:44px;">
        <svg viewBox="0 0 24 24" style="width:18px; height:18px; fill:#fff;"><path d="M8 5v14l11-7z"/></svg>
      </button>
      <div style="font-size:0.85rem; color:var(--text-secondary);">
        <strong>听力音频 (Listening Track)</strong><br>
        点击左侧按钮播放音频，根据听到的词汇进行拼写。
      </div>
    `;
    placementBodyEl.appendChild(audioCard);
    
    // Bind speech synthesiser
    const audioBtn = audioCard.querySelector('#placement-play-audio-btn');
    audioBtn.addEventListener('click', () => {
      speakText(q.audioSimText);
    });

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
    // If reading question has a passage
    if (q.passage) {
      const passageCard = document.createElement('div');
      passageCard.className = 'glass-card';
      passageCard.style.padding = '16px';
      passageCard.style.fontSize = '0.9rem';
      passageCard.style.lineHeight = '1.6';
      passageCard.style.color = 'var(--text-secondary)';
      passageCard.style.marginBottom = '20px';
      passageCard.style.borderLeft = '4px solid var(--accent-success)';
      passageCard.innerHTML = `<strong>Passage:</strong><br>${q.passage}`;
      placementBodyEl.appendChild(passageCard);
    }

    const optionsBox = document.createElement('div');
    optionsBox.className = 'quiz-options-list';
    
    q.options.forEach(opt => {
      const btn = document.createElement('button');
      btn.className = `quiz-option-btn ${answers[q.id] === opt.substring(0, 1) ? 'selected' : ''}`;
      btn.innerHTML = `
        <span style="font-weight: 700; color: var(--accent-primary); margin-right: 6px;">${opt.substring(0, 2)}</span>
        <span>${opt.substring(3)}</span>
      `;
      btn.addEventListener('click', () => {
        optionsBox.querySelectorAll('.quiz-option-btn').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        answers[q.id] = opt.substring(0, 1);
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
      countRow.querySelector('#placement-word-count').textContent = count;
      answers[q.id] = textarea.value;
    });
    
    placementBodyEl.appendChild(textarea);
    placementBodyEl.appendChild(countRow);
    
    // Trigger initial input check if value exists
    if (answers[q.id]) {
      setTimeout(() => {
        textarea.dispatchEvent(new Event('input'));
      }, 50);
    }
  }

  // Update submit button text
  if (currentStepIndex === qList.length - 1) {
    placementSubmitEl.textContent = '完成评测 Submit Assessment';
  } else {
    placementSubmitEl.textContent = '下一题 Next Question';
  }
}

// 2. TTS Voice simulation
function speakText(text) {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = 'en-GB';
  utter.rate = 0.9;
  
  const voices = window.speechSynthesis.getVoices();
  const gbVoice = voices.find(v => v.lang === 'en-GB' || v.lang.includes('GB')) ||
                  voices.find(v => v.lang.startsWith('en'));
  if (gbVoice) utter.voice = gbVoice;
  
  window.speechSynthesis.speak(utter);
}

// 3. Coordinate navigation
function handleNextStep() {
  const qList = ieltsPlacementTest.questions;
  const q = qList[currentStepIndex];
  
  // Validate if answered
  if (q.type === 'audio_transcription' || q.type === 'writing_diagnostic') {
    const input = document.getElementById(`placement_input_${q.id}`);
    if (input) answers[q.id] = input.value.trim();
  }
  
  if (!answers[q.id] || answers[q.id] === '') {
    alert("请在进入下一步之前回答当前评估题目！");
    return;
  }

  if (currentStepIndex < qList.length - 1) {
    currentStepIndex++;
    renderStep();
  } else {
    // Finished all! Run grading engine.
    evaluateTest();
  }
}

// 4. Rigorous evaluation algorithm
function evaluateTest() {
  const qList = ieltsPlacementTest.questions;
  let correctSelectionsCount = 0;
  let textResults = [];
  
  // Grade multiple choices and listening transcription
  qList.forEach(q => {
    if (q.type === 'audio_transcription') {
      const ans = answers[q.id] || '';
      const isCorrect = q.answer.toLowerCase().replace(/[^a-z0-9]/g, '') === ans.toLowerCase().replace(/[^a-z0-9]/g, '') ||
                        q.alternatives.some(alt => alt.toLowerCase().replace(/[^a-z0-9]/g, '') === ans.toLowerCase().replace(/[^a-z0-9]/g, ''));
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
        name: q.section + '选择题',
        status: isCorrect ? 'correct' : 'incorrect',
        text: `您的选择："${ans}" • 参考答案："${q.answer}"`
      });
    }
  });

  // Grade WRITING DIAGNOSTIC paragraph
  const writingAns = answers['p_w1'] || '';
  const words = writingAns === '' ? [] : writingAns.split(/\s+/);
  const wordCount = words.length;
  
  // Lexical Resource: count occurrences of academic linkers
  let linkersUsed = [];
  ieltsPlacementTest.academicLinkers.forEach(link => {
    const regex = new RegExp(`\\b${link}\\b`, 'i');
    if (regex.test(writingAns)) linkersUsed.push(link);
  });

  // Grammatical Range: check for complex structures
  let structuresUsed = [];
  ieltsPlacementTest.complexSentences.forEach(struct => {
    const regex = new RegExp(`\\b${struct}\\b`, 'i');
    if (regex.test(writingAns)) structuresUsed.push(struct);
  });

  // Score writing metrics
  let writingScore = 4.0;
  let writingFeedback = '';
  
  if (wordCount < 20) {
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
  
  // Combine MCQ count + Writing score to find starting band
  // Max selections = 6. Let's weigh: MCQ makes up 60%, Writing 40%
  // Selections score out of 9.0: 6 correct = 9.0, 5 = 8.0, 4 = 7.0, 3 = 6.0, 2 = 5.0, 1 = 4.0, 0 = 3.0
  const mcqBands = { 6: 9.0, 5: 8.0, 4: 7.0, 3: 6.0, 2: 5.0, 1: 4.0, 0: 3.0 };
  const mcqBand = mcqBands[correctSelectionsCount] || 3.0;
  
  // Average both
  let finalBand = Math.round(((mcqBand * 0.6) + (writingScore * 0.4)) * 2) / 2;
  if (finalBand < 4.0) finalBand = 4.0;
  if (finalBand > 9.0) finalBand = 9.0;
  
  // Save results locally
  diagnosticResults = {
    band: finalBand,
    mcq: `${correctSelectionsCount} / 6 正确`,
    writingWords: wordCount,
    writingLinkers: linkersUsed,
    writingStructures: structuresUsed,
    writingFeedback: writingFeedback,
    details: textResults
  };
  
  renderReportCard();
}

// 4. Render result report card
function renderReportCard() {
  if (!placementBoxEl || !placementResultEl || !resultGridEl || !resultDetailsEl) return;
  
  placementBoxEl.style.display = 'none';
  placementResultEl.style.display = 'block';
  
  const res = diagnosticResults;
  
  // Set Score details
  resultGridEl.innerHTML = `
    <div class="report-stat-box" style="border-color: var(--accent-primary); box-shadow: var(--shadow-glow);">
      <h5>推荐初始带宽 Recommended Band</h5>
      <p style="color:var(--accent-primary); font-size:2.2rem;">${res.band.toFixed(1)}</p>
    </div>
    <div class="report-stat-box" style="border-color: var(--accent-success);">
      <h5>客观选择题正确率 MCQ</h5>
      <p style="color:var(--accent-success)">${res.mcq}</p>
    </div>
  `;
  
  // Set detailed analytical feedback
  let html = `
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
  
  // Set toggle recommendation
  const needBeginner = res.band <= 5.5;
  html += `
    <div class="report-detail-item feedback" style="border-left-color: var(--accent-success); background: rgba(16, 185, 129, 0.04);">
      <h4>🎓 初学者脚手架模式推荐 (Beginner Scaffolding)</h4>
      <p style="line-height:1.5;">系统检测到您的雅思评估分数为 <strong>Band ${res.band.toFixed(1)}</strong>。为了帮助您平稳起跑，我们建议您<strong>${needBeginner ? '【开启】' : '【选择性开启】'}</strong>初学者脚手架模式。这将在背词页推送最简易记忆法，并解锁真题模考的汉译和框架指引贴士。</p>
      <div style="margin-top:10px; display:flex; align-items:center; gap:10px;">
        <label style="font-weight:600; cursor:pointer; display:flex; align-items:center; gap:6px;">
          <input type="checkbox" id="placement-toggle-beginner-cb" ${needBeginner ? 'checked' : ''} style="width:16px; height:16px;"> 开启初学者脚手架模式
        </label>
      </div>
    </div>
  `;
  
  resultDetailsEl.innerHTML = html;
}

// 5. Complete Placement process, save state and route to dashboard
function completePlacementProcess() {
  const res = diagnosticResults;
  if (!res) return;
  
  const cb = document.getElementById('placement-toggle-beginner-cb');
  const enableBeginner = cb ? cb.checked : false;
  
  // Write to app state
  appState.placementComplete = true;
  appState.beginnerMode = enableBeginner;
  appState.startingBand = res.band;
  
  // Set initial estimated bands on dashboard
  appState.examHistory.push({
    id: `placement_${Date.now()}`,
    date: new Date().toISOString().split('T')[0],
    type: 'Diagnostic',
    score: res.band,
    details: `诊断题成绩: MCQ ${res.mcq}, 写作 ${res.writingWords}字`
  });
  
  // Set starting target band based on initial band (+1.5 band target is a standard expectation)
  let target = Math.round((res.band + 1.5) * 2) / 2;
  if (target > 9.0) target = 9.0;
  appState.targetBand = target;

  // Auto set vocabulary level:
  // Band <= 5.5: Foundation, Band 6.0-7.0: Advanced, Band >= 7.5: HighScore
  if (res.band <= 5.5) {
    appState.currentVocabLevel = 'foundation';
  } else if (res.band <= 7.0) {
    appState.currentVocabLevel = 'advanced';
  } else {
    appState.currentVocabLevel = 'highscore';
  }

  // Register study activity today to trigger streaks
  appState.recordStudyToday();
  updateStreakUI();
  
  // Save state
  appState.save();
  
  // Switch to main dashboard view pane
  switchView('dashboard');
  
  alert(`评估打卡成功！已为您定制初始目标分数 Band ${target.toFixed(1)}，并已为您自动配置 [${appState.currentVocabLevel === 'foundation' ? '雅思筑基' : appState.currentVocabLevel === 'advanced' ? '雅思腾飞' : '雅思冲刺'}] 核心词库！`);
}
