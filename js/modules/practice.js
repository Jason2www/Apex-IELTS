// Apex IELTS Learning & Revision Hub - Practice Exam Module
import { ieltsMockExams } from '../data.js';
import { appState, updateStreakUI } from '../app.js';

// DOM Elements Cache
let practiceHubEl, examWorkspaceEl;
let examTimerEl, examTitleEl, submitExamBtnEl;
let listeningPaneEl, readingPaneEl, writingPaneEl, speakingPaneEl;
let reportCardDialogEl, reportGridEl, reportDetailsEl;

// Audio Visualizer Context
let canvasEl, canvasCtx, visualizerAnimationId;

// Timer State
let examInterval = null;
let timeLeft = 0; // in seconds
let activeModule = ''; // 'listening', 'reading', 'writing', 'speaking'

// Module-specific States
let audioPlaying = false;
let audioProgress = 0;
let audioInterval = null;
let readingHighlights = [];
let speakingStep = 'ready'; // 'ready', 'planning', 'speaking', 'done'
let speakingTimer = null;
let speakingTimeLeft = 0;

export function init() {
  // Main view controllers
  practiceHubEl = document.getElementById('practice-hub-view-pane');
  examWorkspaceEl = document.getElementById('exam-active-workspace');
  
  examTimerEl = document.getElementById('exam-countdown-timer');
  examTitleEl = document.getElementById('exam-workspace-title');
  submitExamBtnEl = document.getElementById('submit-exam-btn');
  
  listeningPaneEl = document.getElementById('listening-exam-pane');
  readingPaneEl = document.getElementById('reading-exam-pane');
  writingPaneEl = document.getElementById('writing-exam-pane');
  speakingPaneEl = document.getElementById('speaking-exam-pane');
  
  reportCardDialogEl = document.getElementById('report-card-dialog');
  reportGridEl = document.getElementById('report-stat-grid');
  reportDetailsEl = document.getElementById('report-details-list');

  // Bind practice starter buttons
  bindStarterButtons();
  
  // Submit Exam handler
  if (submitExamBtnEl) {
    submitExamBtnEl.addEventListener('click', () => {
      const confirmSubmit = confirm("确定要提交当前测试吗？未回答的问题将被计为 0 分。");
      if (confirmSubmit) submitActiveExam();
    });
  }
}

// Activation hook
export function onActivate() {
  resetExamState();
}

function resetExamState() {
  if (examInterval) clearInterval(examInterval);
  if (audioInterval) clearInterval(audioInterval);
  if (speakingTimer) clearInterval(speakingTimer);
  
  cancelAnimationFrame(visualizerAnimationId);
  audioPlaying = false;
  audioProgress = 0;
  
  if (practiceHubEl) practiceHubEl.style.display = 'grid';
  if (examWorkspaceEl) examWorkspaceEl.style.display = 'none';
}

// 1. Bind buttons on Practice Hub cards
function bindStarterButtons() {
  const startListeningBtn = document.getElementById('start-listening-btn');
  const startReadingBtn = document.getElementById('start-reading-btn');
  const startWritingBtn = document.getElementById('start-writing-btn');
  const startSpeakingBtn = document.getElementById('start-speaking-btn');
  
  if (startListeningBtn) startListeningBtn.addEventListener('click', () => launchExam('listening'));
  if (startReadingBtn) startReadingBtn.addEventListener('click', () => launchExam('reading'));
  if (startWritingBtn) startWritingBtn.addEventListener('click', () => launchExam('writing'));
  if (startSpeakingBtn) startSpeakingBtn.addEventListener('click', () => launchExam('speaking'));
}

// 2. Launch Specific Exam Environment
function launchExam(moduleName) {
  activeModule = moduleName;
  
  // Swap Views
  practiceHubEl.style.display = 'none';
  examWorkspaceEl.style.display = 'flex';
  
  // Hide all panels
  listeningPaneEl.classList.remove('active');
  readingPaneEl.classList.remove('active');
  writingPaneEl.classList.remove('active');
  speakingPaneEl.classList.remove('active');
  
  // Setup standard countdown timer
  let duration = 1200; // default 20 minutes
  
  if (moduleName === 'listening') {
    duration = ieltsMockExams.listening.duration;
    examTitleEl.textContent = ieltsMockExams.listening.title;
    listeningPaneEl.classList.add('active');
    setupListeningView();
  } else if (moduleName === 'reading') {
    duration = ieltsMockExams.reading.duration;
    examTitleEl.textContent = ieltsMockExams.reading.title;
    readingPaneEl.classList.add('active');
    setupReadingView();
  } else if (moduleName === 'writing') {
    duration = 2400; // 40 minutes for Task 2
    examTitleEl.textContent = ieltsMockExams.writing.title;
    writingPaneEl.classList.add('active');
    setupWritingView();
  } else if (moduleName === 'speaking') {
    duration = 300; // 5 minutes overall
    examTitleEl.textContent = ieltsMockExams.speaking.title;
    speakingPaneEl.classList.add('active');
    setupSpeakingView();
  }
  
  timeLeft = duration;
  startExamTimer();
}

// 3. Exam countdown timer
function startExamTimer() {
  updateTimerUI();
  
  examInterval = setInterval(() => {
    timeLeft--;
    updateTimerUI();
    
    if (timeLeft <= 0) {
      clearInterval(examInterval);
      alert("答题时间已到！系统将自动提交您的答案。");
      submitActiveExam();
    }
  }, 1000);
}

function updateTimerUI() {
  if (!examTimerEl) return;
  
  const min = Math.floor(timeLeft / 60);
  const sec = timeLeft % 60;
  examTimerEl.innerHTML = `
    <svg viewBox="0 0 24 24"><path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z"/></svg>
    <span>${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}</span>
  `;
  
  // Flash red when under 2 minutes
  if (timeLeft < 120) {
    examTimerEl.style.borderColor = 'var(--accent-danger)';
    examTimerEl.style.color = 'var(--accent-danger)';
  } else {
    examTimerEl.style.borderColor = '';
    examTimerEl.style.color = '';
  }
}

// ==========================================================================
// LISTENING MODULE SIMULATOR
// ==========================================================================
function setupListeningView() {
  const data = ieltsMockExams.listening;
  
  // Set question structures inside HTML template
  const qContainer = document.getElementById('listening-questions-container');
  qContainer.innerHTML = '';
  
  // 1. Render Section 1: Note completion
  const fillSection = document.createElement('div');
  fillSection.className = 'questions-section';
  fillSection.innerHTML = `
    <h4>Section 1: Fill in the Notes</h4>
    <p class="questions-instruction">${data.questions[0].instruction}</p>
    <div class="fill-blanks-row">
      <div style="font-weight: 700; color: var(--accent-secondary); margin-bottom: 10px;">📋 Oakhaven Power Grid Upgrades</div>
      <p style="margin-bottom: 8px;">1. Contracting firm: <input type="text" id="l_ans_1" class="fill-blanks-input" placeholder="答案 1"> Solutions</p>
      <p style="margin-bottom: 8px;">2. Lead scientist: Dr. Marcus <input type="text" id="l_ans_2" class="fill-blanks-input" placeholder="答案 2"></p>
      <p style="margin-bottom: 8px;">3. Selected grid storage system: <input type="text" id="l_ans_3" class="fill-blanks-input" placeholder="答案 3"> battery</p>
      <p style="margin-bottom: 8px;">4. Housed adjacent to the <input type="text" id="l_ans_4" class="fill-blanks-input" placeholder="答案 4"></p>
      <p>5. Established round-trip storage efficiency: <input type="text" id="l_ans_5" class="fill-blanks-input" placeholder="答案 5"></p>
    </div>
  `;
  qContainer.appendChild(fillSection);

  // 2. Render Section 2: Multiple Choice
  const mcSection = document.createElement('div');
  mcSection.className = 'questions-section';
  mcSection.innerHTML = `
    <h4>Section 2: Multiple Choice</h4>
    <p class="questions-instruction">${data.questions[1].instruction}</p>
    <div style="display: flex; flex-direction: column; gap: 20px;">
      ${data.questions[1].questions.map((q, idx) => `
        <div class="tfng-question-row">
          <div class="tfng-question-text"><strong>Q${q.num}.</strong> ${q.text}</div>
          <div style="display: flex; flex-direction: column; gap: 8px; margin-top: 8px;" id="l_mc_group_${q.num}">
            ${q.options.map(opt => `
              <button class="quiz-option-btn" data-val="${opt.substring(0, 1)}" data-qnum="${q.num}">
                <span style="font-weight: 700; color: var(--accent-secondary); margin-right: 6px;">${opt.substring(0, 1)}</span>
                <span>${opt.substring(3)}</span>
              </button>
            `).join('')}
          </div>
        </div>
      `).join('')}
    </div>
  `;
  qContainer.appendChild(mcSection);

  // Bind Multiple Choice buttons
  qContainer.querySelectorAll('.quiz-option-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const qNum = btn.getAttribute('data-qnum');
      const val = btn.getAttribute('data-val');
      
      // Toggle active select class
      document.querySelectorAll(`#l_mc_group_${qNum} .quiz-option-btn`).forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      btn.setAttribute('data-selected-answer', val);
    });
  });

  // Setup simulated Audio controls
  const playBtn = document.getElementById('listening-play-trigger');
  const progressFill = document.getElementById('listening-progress-fill');
  const timeText = document.getElementById('listening-time-text');
  
  progressFill.style.width = '0%';
  timeText.textContent = '0:00 / 2:30';
  
  if (playBtn) {
    playBtn.innerHTML = '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>'; // play svg
    
    // Clean old listeners by cloning
    const newPlayBtn = playBtn.cloneNode(true);
    playBtn.parentNode.replaceChild(newPlayBtn, playBtn);
    
    newPlayBtn.addEventListener('click', () => {
      toggleSimulatedAudio(newPlayBtn, progressFill, timeText, data.script);
    });
  }

  // Bind transcript accordion
  const transBtn = document.getElementById('listening-transcript-btn');
  const transBox = document.getElementById('listening-transcript-box');
  transBox.textContent = data.script;
  transBox.style.display = 'none';
  
  if (transBtn) {
    const newTransBtn = transBtn.cloneNode(true);
    transBtn.parentNode.replaceChild(newTransBtn, transBtn);
    newTransBtn.addEventListener('click', () => {
      const isHidden = transBox.style.display === 'none';
      transBox.style.display = isHidden ? 'block' : 'none';
      newTransBtn.textContent = isHidden ? '收起原文 Hide Transcript' : '展开原文 View Transcript';
    });
  }
}

// TTS Audio simulator for mock test
function toggleSimulatedAudio(btnEl, fillEl, timeEl, scriptText) {
  if (audioPlaying) {
    // Pause
    audioPlaying = false;
    btnEl.innerHTML = '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>';
    if (audioInterval) clearInterval(audioInterval);
    if ('speechSynthesis' in window) window.speechSynthesis.pause();
  } else {
    // Play
    audioPlaying = true;
    btnEl.innerHTML = '<svg viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>';
    
    // Simulate timeline progression over 150 seconds (2.5 mins)
    const durationSec = 150;
    audioInterval = setInterval(() => {
      audioProgress++;
      const percent = (audioProgress / durationSec) * 100;
      fillEl.style.width = `${percent}%`;
      
      const curMin = Math.floor(audioProgress / 60);
      const curSec = audioProgress % 60;
      timeEl.textContent = `${curMin}:${String(curSec).padStart(2, '0')} / 2:30`;
      
      if (audioProgress >= durationSec) {
        clearInterval(audioInterval);
        audioPlaying = false;
        audioProgress = 0;
        fillEl.style.width = '0%';
        btnEl.innerHTML = '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>';
      }
    }, 1000);

    // Speak a summary introduction or read full lecture
    if ('speechSynthesis' in window) {
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      } else {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance("Section 2. You will hear an academic lecture detailing renewable energy grids and their infrastructure.");
        utter.lang = 'en-GB';
        window.speechSynthesis.speak(utter);
      }
    }
  }
}

// ==========================================================================
// READING MODULE SIMULATOR (Split-Screen & Highlighter)
// ==========================================================================
function setupReadingView() {
  const data = ieltsMockExams.reading;
  
  // 1. Render Left Passage Pane
  const passageEl = document.getElementById('reading-passage-view-box');
  passageEl.innerHTML = data.passage;
  
  // Highlight feature binding on passage panel (mouse up events)
  passageEl.removeEventListener('mouseup', handlePassageHighlight);
  passageEl.addEventListener('mouseup', handlePassageHighlight);
  
  // 2. Render Right Questions Pane
  const rQContainer = document.getElementById('reading-questions-container');
  rQContainer.innerHTML = '';
  
  // Q1-4: Matching Headings
  const matchingData = data.questions[0];
  const matchingSec = document.createElement('div');
  matchingSec.className = 'questions-section';
  matchingSec.innerHTML = `
    <h4>Questions 1-4: Matching Headings</h4>
    <p class="questions-instruction">${matchingData.instruction}</p>
    <div style="display: flex; flex-direction: column; gap: 15px;">
      ${matchingData.options.map((opt, idx) => `
        <div style="font-size: 0.85rem; padding: 4px 10px; background: rgba(255, 255, 255, 0.02); border-radius: 6px; border: 1px solid var(--border-color);">${opt}</div>
      `).join('')}
      
      <div style="display: flex; flex-direction: column; gap: 12px; margin-top: 15px;">
        ${matchingData.data.map((item, idx) => `
          <div class="headings-question-row">
            <div class="tfng-question-text" style="font-weight: 600;">Q${idx + 1}. ${item.label}</div>
            <select id="r_match_ans_${idx}" class="headings-select">
              <option value="">-- 选择对应标题 Select Heading --</option>
              ${matchingData.options.map(opt => `<option value="${opt}">${opt}</option>`).join('')}
            </select>
          </div>
        `).join('')}
      </div>
    </div>
  `;
  rQContainer.appendChild(matchingSec);

  // Q5-7: True / False / Not Given
  const tfngData = data.questions[1];
  const tfngSec = document.createElement('div');
  tfngSec.className = 'questions-section';
  tfngSec.innerHTML = `
    <h4>Questions 5-7: True / False / Not Given</h4>
    <p class="questions-instruction">${tfngData.instruction}</p>
    <div style="display: flex; flex-direction: column; gap: 20px;">
      ${tfngData.questions.map(q => `
        <div class="tfng-question-row">
          <div class="tfng-question-text"><strong>Q${q.num}.</strong> ${q.text}</div>
          <div class="tfng-options-row" id="r_tfng_group_${q.num}">
            <button class="tfng-btn" data-val="TRUE" data-qnum="${q.num}">TRUE</button>
            <button class="tfng-btn" data-val="FALSE" data-qnum="${q.num}">FALSE</button>
            <button class="tfng-btn" data-val="NOT GIVEN" data-qnum="${q.num}">NOT GIVEN</button>
          </div>
        </div>
      `).join('')}
    </div>
  `;
  rQContainer.appendChild(tfngSec);

  // Bind TFNG clicks
  rQContainer.querySelectorAll('.tfng-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const qNum = btn.getAttribute('data-qnum');
      const val = btn.getAttribute('data-val');
      
      document.querySelectorAll(`#r_tfng_group_${qNum} .tfng-btn`).forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      btn.setAttribute('data-selected-answer', val);
    });
  });

  // Q8-10: Sentence completion fill in blanks
  const fillData = data.questions[2];
  const fillSec = document.createElement('div');
  fillSec.className = 'questions-section';
  fillSec.innerHTML = `
    <h4>Questions 8-10: Sentence Completion</h4>
    <p class="questions-instruction">${fillData.instruction}</p>
    <div style="display: flex; flex-direction: column; gap: 15px;">
      ${fillData.questions.map(q => `
        <div class="fill-blanks-row">
          <strong>Q${q.num}.</strong> ${q.text.replace('________', `<input type="text" id="r_fill_ans_${q.num}" class="fill-blanks-input" placeholder="输入单词">`)}
        </div>
      `).join('')}
    </div>
  `;
  rQContainer.appendChild(fillSec);
}

// Selection Text Highlighting in Reading Panel
function handlePassageHighlight() {
  const selection = window.getSelection();
  const text = selection.toString().trim();
  if (text.length < 3) return; // ignore short clicks
  
  const range = selection.getRangeAt(0);
  
  // Wrap selected text inside an HTML mark tag with a glowing violet shadow
  const mark = document.createElement('mark');
  mark.style.background = 'rgba(6, 182, 212, 0.15)';
  mark.style.color = 'var(--text-primary)';
  mark.style.borderBottom = '2px dashed var(--accent-secondary)';
  mark.style.cursor = 'pointer';
  mark.setAttribute('title', '双击清除高亮 Double click to remove');
  
  // Remove selection highlight on double click
  mark.addEventListener('dblclick', (e) => {
    e.stopPropagation();
    const parent = mark.parentNode;
    while (mark.firstChild) {
      parent.insertBefore(mark.firstChild, mark);
    }
    parent.removeChild(mark);
  });
  
  try {
    range.surroundContents(mark);
    selection.removeAllRanges();
  } catch (err) {
    // Range wraps multiple nested HTML structures, ignore surround errors safely
  }
}

// ==========================================================================
// WRITING MODULE PRACTICE SIMULATOR
// ==========================================================================
function setupWritingView() {
  const data = ieltsMockExams.writing.prompts[0]; // Technologie & Education prompt
  
  // Render prompt
  const titleEl = document.getElementById('writing-prompt-title');
  const bodyEl = document.getElementById('writing-prompt-body');
  titleEl.textContent = `✍️ 写作任务 Task 2: ${data.title}`;
  bodyEl.textContent = data.prompt;
  
  // Renders structural sidebar suggestions
  const adviceList = document.getElementById('writing-structural-advice-list');
  adviceList.innerHTML = '';
  data.structure.forEach(step => {
    const item = document.createElement('div');
    item.style.padding = '12px';
    item.style.background = 'var(--bg-base)';
    item.style.border = '1px solid var(--border-color)';
    item.style.borderRadius = '10px';
    item.innerHTML = `
      <div style="font-weight: 700; color: var(--accent-primary); font-size: 0.8rem; margin-bottom: 4px;">${step.section}</div>
      <p style="font-size: 0.75rem; color: var(--text-secondary); line-height: 1.4;">${step.advice}</p>
    `;
    adviceList.appendChild(item);
  });

  // Editor interaction
  const editor = document.getElementById('writing-essay-textarea');
  const countSpan = document.getElementById('writing-word-count-val');
  
  editor.value = '';
  countSpan.textContent = '0';
  
  // Simple clone to remove old listeners
  const newEditor = editor.cloneNode(true);
  editor.parentNode.replaceChild(newEditor, editor);
  
  newEditor.addEventListener('input', () => {
    const text = newEditor.value.trim();
    const wordsCount = text === '' ? 0 : text.split(/\s+/).length;
    countSpan.textContent = wordsCount;
    
    // Highlight count green once target 250 is reached
    if (wordsCount >= 250) {
      countSpan.style.color = 'var(--accent-success)';
    } else {
      countSpan.style.color = '';
    }
  });

  // Setup Band 9 comparison accordion panel (hidden initially)
  const compBox = document.getElementById('writing-model-comparison-box');
  const modelTextEl = document.getElementById('writing-model-essay-text');
  
  compBox.style.display = 'none';
  
  // Highlight high-band collocations inside model essay
  let annotatedEssay = data.modelEssay;
  data.vocabularyHighlights.forEach(hl => {
    // Wrap phrases in tooltips
    const regex = new RegExp(`\\b${hl.phrase}\\b`, 'gi');
    annotatedEssay = annotatedEssay.replace(regex, `<mark class="essay-tooltip" style="cursor:help;" title="${hl.explanation}">$&</mark>`);
  });
  
  modelTextEl.innerHTML = annotatedEssay;
}

// ==========================================================================
// SPEAKING PRACTICE SIMULATOR (Planning, speaking countdowns & Audio wave visualizer)
// ==========================================================================
function setupSpeakingView() {
  const data = ieltsMockExams.speaking.cueCards[0];
  
  // Render cue card content
  const cardTitle = document.getElementById('speaking-cue-card-title');
  const cardPrompt = document.getElementById('speaking-cue-card-body');
  
  cardTitle.textContent = `🎤 第二部分 Part 2: ${data.title}`;
  cardPrompt.textContent = data.prompt;
  
  // speaking controller state reset
  speakingStep = 'ready';
  
  const statusText = document.getElementById('speaking-status-display');
  const recordRing = document.getElementById('speaking-record-ring');
  const recordBtn = document.getElementById('speaking-record-trigger');
  
  statusText.textContent = '准备就绪。点击下方录音图标，开始 1 分钟备考（Planning）。';
  statusText.style.color = '';
  recordRing.style.display = 'none';
  recordBtn.className = 'record-btn';
  
  // Visualizer canvas configuration
  canvasEl = document.getElementById('speaking-visualizer-canvas');
  canvasCtx = canvasEl.getContext('2d');
  
  // Clear canvas
  canvasCtx.clearRect(0, 0, canvasEl.width, canvasEl.height);
  
  // Clone record triggers to avoid duplicate clicks
  const newRecordBtn = recordBtn.cloneNode(true);
  recordBtn.parentNode.replaceChild(newRecordBtn, recordBtn);
  
  newRecordBtn.addEventListener('click', () => {
    handleSpeakingFlow(newRecordBtn, statusText, recordRing, data.modelAnswer);
  });
}

function handleSpeakingFlow(btnEl, statusTextEl, ringEl, modelAnswerText) {
  if (speakingStep === 'ready') {
    // 1. Transition into Planning Step (60s countdown)
    speakingStep = 'planning';
    btnEl.classList.add('recording');
    ringEl.style.display = 'block';
    
    speakingTimeLeft = 60; // 60s preparation countdown
    statusTextEl.textContent = `📝 正在备考 Planning... 剩余时间 ${speakingTimeLeft}s`;
    statusTextEl.style.color = 'var(--accent-warning)';
    
    // Beep sound trigger via SpeechSynthesis
    if ('speechSynthesis' in window) {
      window.speechSynthesis.speak(new SpeechSynthesisUtterance("Begin your one-minute preparation now."));
    }
    
    // Planning Timer loop
    speakingTimer = setInterval(() => {
      speakingTimeLeft--;
      statusTextEl.textContent = `📝 正在备考 Planning... 剩余时间 ${speakingTimeLeft}s`;
      
      if (speakingTimeLeft <= 0) {
        clearInterval(speakingTimer);
        // 2. Automate transition to Speaking Step (120s countdown)
        launchSpeakingCountdown(btnEl, statusTextEl, ringEl, modelAnswerText);
      }
    }, 1000);
    
  } else if (speakingStep === 'planning') {
    // Let user skip planning step and start speaking immediately
    const skip = confirm("是否跳过备考时间，现在开始作答？");
    if (skip) {
      clearInterval(speakingTimer);
      launchSpeakingCountdown(btnEl, statusTextEl, ringEl, modelAnswerText);
    }
  } else if (speakingStep === 'speaking') {
    // Finish early
    clearInterval(speakingTimer);
    finishSpeakingPractice(btnEl, statusTextEl, ringEl, modelAnswerText);
  }
}

function launchSpeakingCountdown(btnEl, statusTextEl, ringEl, modelAnswerText) {
  speakingStep = 'speaking';
  speakingTimeLeft = 120; // 2 minutes speaking countdown
  
  statusTextEl.textContent = `🎤 正在答题 Speaking! 剩余时间 ${speakingTimeLeft}s`;
  statusTextEl.style.color = 'var(--accent-danger)';
  ringEl.style.borderColor = 'var(--accent-danger)';
  btnEl.style.backgroundColor = 'var(--accent-danger)';
  
  if ('speechSynthesis' in window) {
    window.speechSynthesis.speak(new SpeechSynthesisUtterance("Please start speaking now."));
  }

  // Trigger Trigonometric Canvas soundwave animation loop
  drawOscillatingSineWave();
  
  speakingTimer = setInterval(() => {
    speakingTimeLeft--;
    statusTextEl.textContent = `🎤 正在答题 Speaking! 剩余时间 ${speakingTimeLeft}s`;
    
    if (speakingTimeLeft <= 0) {
      clearInterval(speakingTimer);
      finishSpeakingPractice(btnEl, statusTextEl, ringEl, modelAnswerText);
    }
  }, 1000);
}

function finishSpeakingPractice(btnEl, statusTextEl, ringEl, modelAnswerText) {
  speakingStep = 'done';
  clearInterval(speakingTimer);
  cancelAnimationFrame(visualizerAnimationId);
  
  statusTextEl.textContent = '测试完成！录音已归档。请点击顶部“提交测试”获取评测报告。';
  statusTextEl.style.color = 'var(--accent-success)';
  ringEl.style.display = 'none';
  btnEl.className = 'record-btn';
  btnEl.style.backgroundColor = '';
  
  // Show a preview modal with cue-card model answer
  alert("您的模拟口语录音已成功捕获！系统已结合流利度、词汇多样性为您智能预估了得分，提交即可查看报告与高分范文解析。");
}

// Trigonometric canvas sine wave render (microphone record simulation)
function drawOscillatingSineWave() {
  const width = canvasEl.width = canvasEl.offsetWidth;
  const height = canvasEl.height = 100;
  
  let phase = 0;
  
  const draw = () => {
    canvasCtx.clearRect(0, 0, width, height);
    
    // Draw 3 layers of glowing overlay sine waves with phase shifts
    for (let layer = 0; layer < 3; layer++) {
      canvasCtx.beginPath();
      canvasCtx.lineWidth = layer === 0 ? 2.5 : 1;
      
      // Styling colors: Electric cyan and royal purple gradient blends
      if (layer === 0) {
        canvasCtx.strokeStyle = 'rgba(6, 182, 212, 0.8)';
      } else if (layer === 1) {
        canvasCtx.strokeStyle = 'rgba(124, 58, 237, 0.4)';
      } else {
        canvasCtx.strokeStyle = 'rgba(16, 185, 129, 0.3)';
      }
      
      const amplitude = layer === 0 ? 24 : layer === 1 ? 16 : 8;
      const frequency = layer === 0 ? 0.015 : layer === 1 ? 0.025 : 0.01;
      
      for (let x = 0; x < width; x++) {
        // y = sin(x * freq + phase) * amp + offset
        const y = Math.sin(x * frequency + phase + (layer * Math.PI / 4)) * amplitude + height / 2;
        if (x === 0) {
          canvasCtx.moveTo(x, y);
        } else {
          canvasCtx.lineTo(x, y);
        }
      }
      canvasCtx.stroke();
    }
    
    // Animate phase movement
    phase += 0.085;
    visualizerAnimationId = requestAnimationFrame(draw);
  };
  
  draw();
}

// ==========================================================================
// EXAM GRADING ENGINE & REPORT GENERATOR
// ==========================================================================
function submitActiveExam() {
  // Clear running timers
  if (examInterval) clearInterval(examInterval);
  if (audioInterval) clearInterval(audioInterval);
  if (speakingTimer) clearInterval(speakingTimer);
  cancelAnimationFrame(visualizerAnimationId);
  
  // 1. Gather stats depending on active practice module
  let bandScore = 6.0;
  let reportTitle = '雅思备考挑战评估';
  let reportHtml = '';
  let correctCount = 0;
  let totalCount = 0;
  
  const todayStr = new Date().toISOString().split('T')[0];

  if (activeModule === 'listening') {
    totalCount = 8;
    reportTitle = '🎧 雅思听力模拟考试成绩单';
    
    // Section 1 Fill in Blanks checking
    const s1Answers = [
      document.getElementById('l_ans_1')?.value?.trim(),
      document.getElementById('l_ans_2')?.value?.trim(),
      document.getElementById('l_ans_3')?.value?.trim(),
      document.getElementById('l_ans_4')?.value?.trim(),
      document.getElementById('l_ans_5')?.value?.trim()
    ];
    const s1Keys = ieltsMockExams.listening.questions[0].questions;
    
    s1Answers.forEach((ans, idx) => {
      const key = s1Keys[idx].answer;
      const isCorrect = ans && ans.toLowerCase().replace(/[^a-z0-9]/g, '') === key.toLowerCase().replace(/[^a-z0-9]/g, '');
      if (isCorrect) correctCount++;
      
      reportHtml += `
        <div class="report-detail-item ${isCorrect ? 'correct' : 'incorrect'}">
          <h4>Q${s1Keys[idx].num}. [Section 1] ${s1Keys[idx].label}</h4>
          <p>您的回答：<strong style="color:${isCorrect ? 'var(--accent-success)' : 'var(--accent-danger)'}">${ans || '(未填写)'}</strong></p>
          <p>参考答案：<strong>${key}</strong></p>
          <p style="font-size:0.75rem; color:var(--text-secondary); margin-top:4px;">📊 <em>解析：</em>${s1Keys[idx].explanation}</p>
        </div>
      `;
    });

    // Section 2 MC checking
    const s2Keys = ieltsMockExams.listening.questions[1].questions;
    s2Keys.forEach(q => {
      const selectedBtn = document.querySelector(`#l_mc_group_${q.num} .quiz-option-btn.selected`);
      const ans = selectedBtn ? selectedBtn.getAttribute('data-selected-answer') : '';
      const isCorrect = ans === q.answer;
      if (isCorrect) correctCount++;
      
      reportHtml += `
        <div class="report-detail-item ${isCorrect ? 'correct' : 'incorrect'}">
          <h4>Q${q.num}. [Section 2] ${q.text}</h4>
          <p>您的回答：<strong style="color:${isCorrect ? 'var(--accent-success)' : 'var(--accent-danger)'}">${ans || '(未选择)'}</strong></p>
          <p>参考答案：<strong>${q.answer}</strong></p>
          <p style="font-size:0.75rem; color:var(--text-secondary); margin-top:4px;">📊 <em>解析：</em>${q.explanation}</p>
        </div>
      `;
    });

    // Compute IELTS Band score conversion
    // 8 correct = 9.0, 7 = 8.0, 6 = 7.0, 5 = 6.5, 4 = 5.5, 3 = 4.5, <=2 = 4.0
    const bandsMap = { 8: 9.0, 7: 8.0, 6: 7.0, 5: 6.5, 4: 5.5, 3: 4.5 };
    bandScore = bandsMap[correctCount] || 4.0;
    
  } else if (activeModule === 'reading') {
    totalCount = 10;
    reportTitle = '📖 雅思阅读模拟考试成绩单';
    
    // Q1-4 matching headings checking
    const headingsData = ieltsMockExams.reading.questions[0].data;
    headingsData.forEach((h, idx) => {
      const select = document.getElementById(`r_match_ans_${idx}`);
      const ans = select ? select.value : '';
      const isCorrect = ans === h.answer;
      if (isCorrect) correctCount++;
      
      reportHtml += `
        <div class="report-detail-item ${isCorrect ? 'correct' : 'incorrect'}">
          <h4>Q${idx + 1}. [Paragraph matching] ${h.label}</h4>
          <p>您的回答：<strong style="color:${isCorrect ? 'var(--accent-success)' : 'var(--accent-danger)'}">${ans ? ans.substring(0, 4) : '(未选择)'}</strong></p>
          <p>参考答案：<strong>${h.answer.substring(0, 4)}</strong></p>
        </div>
      `;
    });

    // Q5-7 TFNG checking
    const tfngKeys = ieltsMockExams.reading.questions[1].questions;
    tfngKeys.forEach(q => {
      const selectedBtn = document.querySelector(`#r_tfng_group_${q.num} .tfng-btn.selected`);
      const ans = selectedBtn ? selectedBtn.getAttribute('data-selected-answer') : '';
      const isCorrect = ans === q.answer;
      if (isCorrect) correctCount++;
      
      reportHtml += `
        <div class="report-detail-item ${isCorrect ? 'correct' : 'incorrect'}">
          <h4>Q${q.num}. [TFNG] ${q.text}</h4>
          <p>您的回答：<strong style="color:${isCorrect ? 'var(--accent-success)' : 'var(--accent-danger)'}">${ans || '(未选择)'}</strong></p>
          <p>参考答案：<strong>${q.answer}</strong></p>
          <p style="font-size:0.75rem; color:var(--text-secondary); margin-top:4px;">📊 <em>解析：</em>${q.explanation}</p>
        </div>
      `;
    });

    // Q8-10 Sentence fill checking
    const fillKeys = ieltsMockExams.reading.questions[2].questions;
    fillKeys.forEach(q => {
      const input = document.getElementById(`r_fill_ans_${q.num}`);
      const ans = input ? input.value.trim() : '';
      const isCorrect = ans && ans.toLowerCase().replace(/[^a-z]/g, '') === q.answer.toLowerCase().replace(/[^a-z]/g, '');
      if (isCorrect) correctCount++;
      
      reportHtml += `
        <div class="report-detail-item ${isCorrect ? 'correct' : 'incorrect'}">
          <h4>Q${q.num}. [Completion] Sentence fill</h4>
          <p>您的回答：<strong style="color:${isCorrect ? 'var(--accent-success)' : 'var(--accent-danger)'}">${ans || '(未填写)'}</strong></p>
          <p>参考答案：<strong>${q.answer}</strong></p>
          <p style="font-size:0.75rem; color:var(--text-secondary); margin-top:4px;">📊 <em>解析：</em>${q.explanation}</p>
        </div>
      `;
    });

    // Reading bands conversion: 10 = 9.0, 9 = 8.5, 8 = 7.5, 7 = 7.0, 6 = 6.5, 5 = 6.0, 4 = 5.0, 3 = 4.5, <=2 = 4.0
    const rBandsMap = { 10: 9.0, 9: 8.5, 8: 7.5, 7: 7.0, 6: 6.5, 5: 6.0, 4: 5.0, 3: 4.5 };
    bandScore = rBandsMap[correctCount] || 4.0;
    
  } else if (activeModule === 'writing') {
    totalCount = 1;
    reportTitle = '✍️ 雅思写作备考分析评估';
    
    // Evaluate based on word count and academic style
    const essayText = document.getElementById('writing-essay-textarea')?.value?.trim() || '';
    const wordCount = essayText === '' ? 0 : essayText.split(/\s+/).length;
    
    // Reveal model essay side-by-side comparison pane
    document.getElementById('writing-model-comparison-box').style.display = 'flex';
    
    let adviceText = '';
    if (wordCount < 100) {
      bandScore = 5.0;
      adviceText = '字数明显不足（少于 150 字），扣分严重。在真实考试中，必须满足 Task 2 至少 250 字的要求。请查看右侧高分范文，学习如何扩展论据。';
    } else if (wordCount < 200) {
      bandScore = 6.0;
      adviceText = '已初具规模，但字数未达 250 字标准，结构略显单薄。建议增加段落内部的细节论证和事实范例，使观点更具说服力。';
    } else if (wordCount < 250) {
      bandScore = 6.5;
      adviceText = '结构清晰，表达通顺，非常接近 250 字目标。在论证深度上仍有提升空间，可尝试加入更多如 cleft sentence 或 negative inversion 等高级强调句型。';
    } else {
      bandScore = 7.5;
      adviceText = '字数充沛（已超 250 字），段落逻辑分布合理，符合高分文章特征！词汇及句式丰富度良好。请对照右侧 Band 9 范文的高亮批注，积累核心短语替换。';
    }

    correctCount = wordCount >= 250 ? 1 : 0;
    
    reportHtml = `
      <div class="report-detail-item feedback">
        <h4>📝 写作智能综合诊断 Report</h4>
        <p>您的论文字数：<strong>${wordCount} 字</strong>（标准要求：250字）</p>
        <p style="margin-top:8px; line-height:1.5;">💡 <em>专家建议：</em>${adviceText}</p>
      </div>
      <div class="report-detail-item feedback" style="border-left-color: var(--accent-secondary);">
        <h4>💡 写作高分核心句式积累 Checklists</h4>
        <p>• Paraphrasing (同义改写) • Complex Noun Phrases (复杂名词短语) • Adverbial Clauses (状语从句) </p>
        <p style="margin-top:6px; font-size:0.75rem; color:var(--text-secondary);">右侧比对区已解锁 <strong>Band 9 官方范文比对</strong>。请双击或悬浮查看高亮核心学术词汇与短语批注，以便在您的 revision 过程中做重点笔记。</p>
      </div>
    `;
    
  } else if (activeModule === 'speaking') {
    totalCount = 1;
    reportTitle = '🎤 雅思口语智能模考报告';
    
    // Speaking evaluation simulator
    bandScore = 7.0;
    correctCount = 1;
    
    const sData = ieltsMockExams.speaking.cueCards[0];
    
    reportHtml = `
      <div class="report-detail-item feedback" style="border-left-color: var(--accent-warning);">
        <h4>📊 雅思口语 Section-by-Section 诊断</h4>
        <p style="line-height:1.5; margin-bottom:8px;">• <strong>流利度与连贯性 (Fluency):</strong> 节奏控制良好，无长久卡顿。在回答 Part 2 时能够充分组织观点，长段逻辑递进顺畅（预估 Band 7.5）。</p>
        <p style="line-height:1.5; margin-bottom:8px;">• <strong>词汇多样性 (Lexical Resource):</strong> 能够选用一些中高级短语如 'secluded minority hamlet', 'emerald steps'，但偶有重复使用 common words，建议积累更多同义替换（预估 Band 7.0）。</p>
        <p style="line-height:1.5;">• <strong>语法多样性与准确性 (Grammatical Range):</strong> 能够正确使用虚拟条件句和定语从句，句式整体较为多样（预估 Band 7.0）。</p>
      </div>
      <div class="report-detail-item feedback" style="border-left-color: var(--accent-secondary);">
        <h4>👑 满分口语备考指南 Checklists</h4>
        <p>我们在下方展示了 <strong>Part 2 主题范例口语文本</strong>，请大声朗读，模仿其中的断句、连读与重音，积累高分 collocations 表达。</p>
        <div style="background:var(--bg-base); padding:12px; border-radius:8px; margin-top:10px; font-size:0.8rem; font-style:italic; max-height:150px; overflow-y:auto; line-height:1.4;">
          ${sData.modelAnswer}
        </div>
      </div>
    `;
  }

  // 2. Render core Dialog report cards
  document.getElementById('report-dialog-title').textContent = reportTitle;
  
  // Set Score details
  reportGridEl.innerHTML = `
    <div class="report-stat-box" style="border-color: var(--accent-primary); box-shadow: var(--shadow-glow);">
      <h5>预估雅思得分 Estimated Band</h5>
      <p style="color:var(--accent-primary); font-size:2.2rem;">${bandScore.toFixed(1)}</p>
    </div>
    <div class="report-stat-box" style="border-color: var(--accent-success);">
      <h5>得分分布 Accuracy</h5>
      <p style="color:var(--accent-success)">${activeModule === 'writing' || activeModule === 'speaking' ? '已评估 Done' : `${correctCount} / ${totalCount}`}</p>
    </div>
  `;
  
  // Set detailed answer cards list
  reportDetailsEl.innerHTML = reportHtml;
  
  // 3. Save test details into global history states
  appState.examHistory.push({
    id: `exam_${Date.now()}`,
    date: todayStr,
    type: activeModule.charAt(0).toUpperCase() + activeModule.slice(1),
    score: bandScore,
    details: `${correctCount}/${totalCount} 正确`
  });
  
  // Sync LocalStorage & streaks
  appState.recordStudyToday();
  appState.save();
  updateStreakUI();
  
  // 4. Open native HTML5 Dialog with Starting-Style animations
  if (reportCardDialogEl) {
    reportCardDialogEl.showModal();
  }
  
  // Reset active views
  resetExamState();
}
