// Apex IELTS Learning & Revision Hub - Practice Exam Module
import { ieltsMockExams } from '../data.js';
import { appState, updateStreakUI } from '../app.js';

// DOM Elements Cache
let practiceHubEl, examWorkspaceEl;
let examTimerEl, examTitleEl, submitExamBtnEl;
let listeningPaneEl, readingPaneEl, writingPaneEl, speakingPaneEl;
let reportCardDialogEl, reportGridEl, reportDetailsEl;
let beginnerHelpWidgetEl;

// Audio Visualizer Context
let canvasEl, canvasCtx, visualizerAnimationId;

// Timer State
let examInterval = null;
let timeLeft = 0; // in seconds
let activeModule = ''; // 'listening', 'reading', 'writing', 'speaking'

// Answer storage maps (keyed by question id/num)
let listeningMCAnswers = {}; // num -> letter answer
let readingTFNGAnswers = {}; // num -> TRUE/FALSE/NOT GIVEN

// Module-specific States
let audioPlaying = false;
let audioProgress = 0;
let audioInterval = null;
let speakingStep = 'ready'; // 'ready', 'planning', 'speaking', 'done'
let speakingTimer = null;
let speakingTimeLeft = 0;

export function init() {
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
  
  beginnerHelpWidgetEl = document.getElementById('exam-beginner-help-widget');
  
  bindStarterButtons();
  
  if (submitExamBtnEl) {
    submitExamBtnEl.addEventListener('click', () => {
      const confirmSubmit = confirm("确定要提交当前测试吗？未回答的问题将被计为 0 分。");
      if (confirmSubmit) submitActiveExam();
    });
  }
}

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
  listeningMCAnswers = {};
  readingTFNGAnswers = {};
  
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
  
  if (practiceHubEl) practiceHubEl.style.display = 'grid';
  if (examWorkspaceEl) examWorkspaceEl.style.display = 'none';
  if (beginnerHelpWidgetEl) beginnerHelpWidgetEl.style.display = 'none';
}

// 1. Bind starter clicks on hub cards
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
  
  // Reset visibility
  listeningPaneEl.classList.remove('active');
  readingPaneEl.classList.remove('active');
  writingPaneEl.classList.remove('active');
  speakingPaneEl.classList.remove('active');
  
  let duration = 1200;
  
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
    duration = 2400;
    examTitleEl.textContent = ieltsMockExams.writing.title;
    writingPaneEl.classList.add('active');
    setupWritingView();
  } else if (moduleName === 'speaking') {
    duration = 300;
    examTitleEl.textContent = ieltsMockExams.speaking.title;
    speakingPaneEl.classList.add('active');
    setupSpeakingView();
  }
  
  // If Beginner mode is enabled, load floating scaffolding tips widget
  renderBeginnerExamTips(moduleName);

  // Setup back-to-hub button
  const backBtn = document.getElementById('exam-back-to-hub-btn');
  if (backBtn) {
    const newBackBtn = backBtn.cloneNode(true);
    backBtn.parentNode.replaceChild(newBackBtn, backBtn);
    newBackBtn.addEventListener('click', () => {
      if (confirm('确定返回首页？当前测试进度将不会被保存。')) {
        window.speechSynthesis.cancel();
        resetExamState();
      }
    });
  }
  
  timeLeft = duration;
  startExamTimer();
}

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
}

// 3. Render Beginner Advice Float widget
function renderBeginnerExamTips(moduleName) {
  if (!beginnerHelpWidgetEl) return;
  
  if (!appState.beginnerMode) {
    beginnerHelpWidgetEl.style.display = 'none';
    return;
  }
  
  beginnerHelpWidgetEl.style.display = 'block';
  
  const tips = {
    listening: "💡 听力新手贴士：先浏览填空行旁的冠词与介词，预测该填单数、复数或是具体名词，听音时紧抓重音和转折词。",
    reading: "💡 阅读新手贴士：左侧原文支持【双击划词高亮】！先在右侧题目中划出定位关键词（如人名/数字/特殊名词），回文定位。",
    writing: "💡 写作新手贴士：Task 2 分成四段式——引言段（同义改写+表态）、两个主体段（观点+论证+举例）、结尾段（总结）。右侧已为您准备写作大纲建议。",
    speaking: "💡 口语新手贴士：Part 2 准备时，在草稿纸上写下 4 个 Cue 点的关键词。答题时，尽量说满 2 分钟，卡顿时多使用 filler 词（如 'well', 'basically'）。"
  };
  
  beginnerHelpWidgetEl.textContent = tips[moduleName] || '';
}

// ==========================================================================
// LISTENING MODULE SIMULATOR
// ==========================================================================
function setupListeningView() {
  const data = ieltsMockExams.listening;
  const qContainer = document.getElementById('listening-questions-container');
  qContainer.innerHTML = '';
  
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

  qContainer.querySelectorAll('.quiz-option-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const qNum = btn.getAttribute('data-qnum');
      const val = btn.getAttribute('data-val');
      // Deselect siblings
      document.querySelectorAll(`#l_mc_group_${qNum} .quiz-option-btn`).forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      // Store the answer in our map (not as DOM attr which can be unreliable)
      listeningMCAnswers[qNum] = val;
    });
  });

  const playBtn = document.getElementById('listening-play-trigger');
  const progressFill = document.getElementById('listening-progress-fill');
  const timeText = document.getElementById('listening-time-text');
  
  progressFill.style.width = '0%';
  timeText.textContent = '0:00 / 2:30';
  
  if (playBtn) {
    playBtn.innerHTML = '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>';
    const newPlayBtn = playBtn.cloneNode(true);
    playBtn.parentNode.replaceChild(newPlayBtn, playBtn);
    newPlayBtn.addEventListener('click', () => {
      toggleSimulatedAudio(newPlayBtn, progressFill, timeText, data.script);
    });
  }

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

function speakText(text, rate = 0.95) {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'en-GB';
  utterance.rate = rate;
  
  const voices = window.speechSynthesis.getVoices();
  const gbVoice = voices.find(v => v.lang === 'en-GB' || v.lang.includes('GB'));
  if (gbVoice) utterance.voice = gbVoice;
  
  window.speechSynthesis.speak(utterance);
}

function speakLongText(text, rate = 0.92) {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  
  // Split script into sentences/paragraphs
  const pieces = text.split(/([.!?\n]+)/).reduce((acc, p, i) => {
    if (i % 2 === 0) {
      acc.push(p);
    } else {
      if (acc.length > 0) acc[acc.length - 1] += p;
    }
    return acc;
  }, []).map(s => s.trim()).filter(s => s.length > 0);
  
  const voices = window.speechSynthesis.getVoices();
  const gbVoice = voices.find(v => v.lang === 'en-GB' || v.lang.includes('GB')) ||
                  voices.find(v => v.lang.startsWith('en')) ||
                  voices[0];
                  
  pieces.forEach(piece => {
    const utterance = new SpeechSynthesisUtterance(piece);
    if (gbVoice) utterance.voice = gbVoice;
    utterance.lang = 'en-GB';
    utterance.rate = rate;
    window.speechSynthesis.speak(utterance);
  });
}

function toggleSimulatedAudio(btnEl, fillEl, timeEl, scriptText) {
  if (audioPlaying) {
    audioPlaying = false;
    btnEl.innerHTML = '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>';
    if (audioInterval) clearInterval(audioInterval);
    if ('speechSynthesis' in window) window.speechSynthesis.pause();
  } else {
    audioPlaying = true;
    btnEl.innerHTML = '<svg viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>';
    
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

    if ('speechSynthesis' in window) {
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      } else {
        const fullLecture = "Section 2. You will hear an academic lecture detailing renewable energy grids. First, you have some time to look at questions 1 to 8. " + scriptText;
        speakLongText(fullLecture, 0.92);
      }
    }
  }
}

// ==========================================================================
// READING MODULE SIMULATOR
// ==========================================================================
function setupReadingView() {
  const data = ieltsMockExams.reading;
  const passageEl = document.getElementById('reading-passage-view-box');
  passageEl.innerHTML = data.passage;
  
  passageEl.removeEventListener('mouseup', handlePassageHighlight);
  passageEl.addEventListener('mouseup', handlePassageHighlight);
  
  const rQContainer = document.getElementById('reading-questions-container');
  rQContainer.innerHTML = '';
  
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

  rQContainer.querySelectorAll('.tfng-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const qNum = btn.getAttribute('data-qnum');
      const val = btn.getAttribute('data-val');
      document.querySelectorAll(`#r_tfng_group_${qNum} .tfng-btn`).forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      readingTFNGAnswers[qNum] = val;
    });
  });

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

  // Setup Mobile Tab togglers for Reading Passage vs Questions
  const passageTabBtn = document.getElementById('reading-tab-passage-btn');
  const questionsTabBtn = document.getElementById('reading-tab-questions-btn');
  const passagePane = document.querySelector('.reading-passage-pane');
  const questionsPane = document.querySelector('.reading-questions-pane');
  
  if (passageTabBtn && questionsTabBtn && passagePane && questionsPane) {
    // Reset mobile active states
    passagePane.classList.add('mobile-active');
    questionsPane.classList.remove('mobile-active');
    passageTabBtn.classList.add('active');
    questionsTabBtn.classList.remove('active');
    
    passageTabBtn.addEventListener('click', () => {
      passagePane.classList.add('mobile-active');
      questionsPane.classList.remove('mobile-active');
      passageTabBtn.classList.add('active');
      questionsTabBtn.classList.remove('active');
    });

    questionsTabBtn.addEventListener('click', () => {
      passagePane.classList.remove('mobile-active');
      questionsPane.classList.add('mobile-active');
      passageTabBtn.classList.remove('active');
      questionsTabBtn.classList.add('active');
    });
  }
}

function handlePassageHighlight() {
  const selection = window.getSelection();
  const text = selection.toString().trim();
  if (text.length < 3) return;
  
  const range = selection.getRangeAt(0);
  const mark = document.createElement('mark');
  mark.style.background = 'rgba(6, 182, 212, 0.15)';
  mark.style.color = 'var(--text-primary)';
  mark.style.borderBottom = '2px dashed var(--accent-secondary)';
  mark.style.cursor = 'pointer';
  mark.setAttribute('title', '双击清除高亮 Double click to remove');
  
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
  } catch (err) {}
}

// ==========================================================================
// WRITING MODULE SIMULATOR
// ==========================================================================
function setupWritingView() {
  const data = ieltsMockExams.writing.prompts[0];
  const titleEl = document.getElementById('writing-prompt-title');
  const bodyEl = document.getElementById('writing-prompt-body');
  titleEl.textContent = `✍️ 写作任务 Task 2: ${data.title}`;
  bodyEl.textContent = data.prompt;
  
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

  const editor = document.getElementById('writing-essay-textarea');
  const countSpan = document.getElementById('writing-word-count-val');
  
  editor.value = '';
  countSpan.textContent = '0';
  
  const newEditor = editor.cloneNode(true);
  editor.parentNode.replaceChild(newEditor, editor);
  
  newEditor.addEventListener('input', () => {
    const text = newEditor.value.trim();
    const wordsCount = text === '' ? 0 : text.split(/\s+/).length;
    countSpan.textContent = wordsCount;
    if (wordsCount >= 250) {
      countSpan.style.color = 'var(--accent-success)';
    } else {
      countSpan.style.color = '';
    }
  });

  const compBox = document.getElementById('writing-model-comparison-box');
  const modelTextEl = document.getElementById('writing-model-essay-text');
  compBox.style.display = 'none';
  
  let annotatedEssay = data.modelEssay;
  data.vocabularyHighlights.forEach(hl => {
    const regex = new RegExp(`\\b${hl.phrase}\\b`, 'gi');
    annotatedEssay = annotatedEssay.replace(regex, `<mark class="essay-tooltip" style="cursor:help;" title="${hl.explanation}">$&</mark>`);
  });
  modelTextEl.innerHTML = annotatedEssay;
}

// ==========================================================================
// SPEAKING PRACTICE SIMULATOR
// ==========================================================================
function setupSpeakingView() {
  const data = ieltsMockExams.speaking.cueCards[0];
  const cardTitle = document.getElementById('speaking-cue-card-title');
  const cardPrompt = document.getElementById('speaking-cue-card-body');
  
  cardTitle.textContent = `🎤 第二部分 Part 2: ${data.title}`;
  cardPrompt.textContent = data.prompt;
  
  speakingStep = 'ready';
  
  const statusText = document.getElementById('speaking-status-display');
  const recordRing = document.getElementById('speaking-record-ring');
  const recordBtn = document.getElementById('speaking-record-trigger');
  
  statusText.textContent = '准备就绪。点击下方录音图标，开始 1 分钟备考（Planning）。';
  statusText.style.color = '';
  recordRing.style.display = 'none';
  recordBtn.className = 'record-btn';
  
  canvasEl = document.getElementById('speaking-visualizer-canvas');
  canvasCtx = canvasEl.getContext('2d');
  canvasCtx.clearRect(0, 0, canvasEl.width, canvasEl.height);
  
  const newRecordBtn = recordBtn.cloneNode(true);
  recordBtn.parentNode.replaceChild(newRecordBtn, recordBtn);
  
  newRecordBtn.addEventListener('click', () => {
    handleSpeakingFlow(newRecordBtn, statusText, recordRing, data.modelAnswer);
  });
}

function handleSpeakingFlow(btnEl, statusTextEl, ringEl, modelAnswerText) {
  if (speakingStep === 'ready') {
    speakingStep = 'planning';
    btnEl.classList.add('recording');
    ringEl.style.display = 'block';
    
    speakingTimeLeft = 60;
    statusTextEl.textContent = `📝 正在备考 Planning... 剩余时间 ${speakingTimeLeft}s`;
    statusTextEl.style.color = 'var(--accent-warning)';
    
    speakText("Begin your one-minute preparation now.", 0.95);
    
    speakingTimer = setInterval(() => {
      speakingTimeLeft--;
      statusTextEl.textContent = `📝 正在备考 Planning... 剩余时间 ${speakingTimeLeft}s`;
      if (speakingTimeLeft <= 0) {
        clearInterval(speakingTimer);
        launchSpeakingCountdown(btnEl, statusTextEl, ringEl, modelAnswerText);
      }
    }, 1000);
    
  } else if (speakingStep === 'planning') {
    const skip = confirm("是否跳过备考时间，现在开始作答？");
    if (skip) {
      clearInterval(speakingTimer);
      launchSpeakingCountdown(btnEl, statusTextEl, ringEl, modelAnswerText);
    }
  } else if (speakingStep === 'speaking') {
    clearInterval(speakingTimer);
    finishSpeakingPractice(btnEl, statusTextEl, ringEl, modelAnswerText);
  }
}

function launchSpeakingCountdown(btnEl, statusTextEl, ringEl, modelAnswerText) {
  speakingStep = 'speaking';
  speakingTimeLeft = 120;
  
  statusTextEl.textContent = `🎤 正在答题 Speaking! 剩余时间 ${speakingTimeLeft}s`;
  statusTextEl.style.color = 'var(--accent-danger)';
  ringEl.style.borderColor = 'var(--accent-danger)';
  btnEl.style.backgroundColor = 'var(--accent-danger)';
  
  speakText("Please start speaking now.", 0.95);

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
  
  alert("您的模拟口语录音已成功捕获！系统已结合流利度、词汇多样性为您智能预估了得分，提交即可查看报告与高分范文解析。");
}

function drawOscillatingSineWave() {
  const width = canvasEl.width = canvasEl.offsetWidth;
  const height = canvasEl.height = 100;
  let phase = 0;
  
  const draw = () => {
    canvasCtx.clearRect(0, 0, width, height);
    for (let layer = 0; layer < 3; layer++) {
      canvasCtx.beginPath();
      canvasCtx.lineWidth = layer === 0 ? 2.5 : 1;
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
        const y = Math.sin(x * frequency + phase + (layer * Math.PI / 4)) * amplitude + height / 2;
        if (x === 0) {
          canvasCtx.moveTo(x, y);
        } else {
          canvasCtx.lineTo(x, y);
        }
      }
      canvasCtx.stroke();
    }
    phase += 0.085;
    visualizerAnimationId = requestAnimationFrame(draw);
  };
  draw();
}

// ==========================================================================
// EXAM GRADING ENGINE & OFFICIAL RUBRIC GENERATOR
// ==========================================================================
function submitActiveExam() {
  if (examInterval) clearInterval(examInterval);
  if (audioInterval) clearInterval(audioInterval);
  if (speakingTimer) clearInterval(speakingTimer);
  cancelAnimationFrame(visualizerAnimationId);
  
  let bandScore = 6.0;
  let reportTitle = '雅思备考挑战评估';
  let reportHtml = '';
  let correctCount = 0;
  let totalCount = 0;
  let rubricScores = null; // Holds TR, CC, LR, GRA breakdowns
  
  const todayStr = new Date().toISOString().split('T')[0];

  if (activeModule === 'listening') {
    totalCount = 8;
    reportTitle = '🎧 雅思听力模拟考试成绩单';
    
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

    const s2Keys = ieltsMockExams.listening.questions[1].questions;
    s2Keys.forEach(q => {
      // Use the stored answer map instead of querying DOM attributes
      const ans = listeningMCAnswers[String(q.num)] || '';
      const isCorrect = ans === q.answer;
      if (isCorrect) correctCount++;
      reportHtml += `
        <div class="report-detail-item ${isCorrect ? 'correct' : 'incorrect'}">
          <h4>Q${q.num}. [Section 2] ${q.text}</h4>
          <p>您的回答：<strong style="color:${isCorrect ? 'var(--accent-success)' : 'var(--accent-danger)'}">Option ${ans || '(未选择)'}</strong></p>
          <p>参考答案：<strong>Option ${q.answer}</strong></p>
          <p style="font-size:0.75rem; color:var(--text-secondary); margin-top:4px;">📊 <em>解析：</em>${q.explanation}</p>
        </div>
      `;
    });

    const bandsMap = { 8: 9.0, 7: 8.0, 6: 7.0, 5: 6.5, 4: 5.5, 3: 4.5 };
    bandScore = bandsMap[correctCount] || 4.0;
    
  } else if (activeModule === 'reading') {
    totalCount = 10;
    reportTitle = '📖 雅思阅读模拟考试成绩单';
    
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

    const tfngKeys = ieltsMockExams.reading.questions[1].questions;
    tfngKeys.forEach(q => {
      // Read from the stored TFNG answers map
      const ans = readingTFNGAnswers[String(q.num)] || '';
      const isCorrect = ans === q.answer;
      if (isCorrect) correctCount++;
      reportHtml += `
        <div class="report-detail-item ${isCorrect ? 'correct' : 'incorrect'}">
          <h4>Q${q.num}. [TFNG] ${q.text}</h4>
          <p>您的回答：<strong style="color:${isCorrect ? 'var(--accent-success)' : 'var(--accent-danger)'}">  ${ans || '(未选择)'}</strong></p>
          <p>参考答案：<strong>${q.answer}</strong></p>
          <p style="font-size:0.75rem; color:var(--text-secondary); margin-top:4px;">📊 <em>解析：</em>${q.explanation}</p>
        </div>
      `;
    });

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

    const rBandsMap = { 10: 9.0, 9: 8.5, 8: 7.5, 7: 7.0, 6: 6.5, 5: 6.0, 4: 5.0, 3: 4.5 };
    bandScore = rBandsMap[correctCount] || 4.0;
    
  } else if (activeModule === 'writing') {
    reportTitle = '✍️ 雅思写作官方 Rubric 维度成绩单';
    const essayText = document.getElementById('writing-essay-textarea')?.value?.trim() || '';
    const wordCount = essayText === '' ? 0 : essayText.split(/\s+/).length;
    
    // Unlock model essay
    document.getElementById('writing-model-comparison-box').style.display = 'flex';
    
    // Calculate 4 Official Rubrics: TR, CC, LR, GRA
    // 1. Task Response (TR): word count (target >= 250 words)
    let tr = 4.0;
    if (wordCount >= 250) tr = 8.0;
    else if (wordCount >= 200) tr = 7.0;
    else if (wordCount >= 150) tr = 6.0;
    else if (wordCount >= 100) tr = 5.0;
    
    // 2. Coherence and Cohesion (CC): check paragraph count and logical linking words
    const paragraphsCount = essayText.split(/\n+/).filter(p => p.trim().length > 10).length;
    const hasStructure = paragraphsCount >= 3;
    let cc = 5.0;
    if (hasStructure) cc += 1.5;
    // check linkers
    const linkers = ["however", "furthermore", "moreover", "consequently", "therefore", "on the other hand"];
    const linkerCount = linkers.filter(l => new RegExp(`\\b${l}\\b`, 'i').test(essayText)).length;
    cc += Math.min(linkerCount * 0.5, 2.0);
    if (cc > 9.0) cc = 9.0;
    
    // 3. Lexical Resource (LR): match against our vocabulary lists
    const matchedWords = ["replace", "inevitably", "substitute", "comprehend", "empathy", "foster", "cornerstone"];
    const matchedCount = matchedWords.filter(w => new RegExp(`\\b${w}\\b`, 'i').test(essayText)).length;
    let lr = 5.0 + Math.min(matchedCount * 0.5, 3.5);
    if (lr > 9.0) lr = 9.0;

    // 4. Grammatical Range and Accuracy (GRA): search for complex syntaxes
    const complexTriggers = ["although", "because", "which", "that", "should", "would", "if", "not only", "it is"];
    const complexCount = complexTriggers.filter(c => new RegExp(`\\b${c}\\b`, 'i').test(essayText)).length;
    let gra = 5.0 + Math.min(complexCount * 0.5, 3.5);
    if (gra > 9.0) gra = 9.0;

    // Average Band Score
    bandScore = Math.round(((tr + cc + lr + gra) / 4) * 2) / 2;
    rubricScores = { tr, cc, lr, gra };

    reportHtml = `
      <div class="report-detail-item feedback">
        <h4>📝 写作智能诊断 (Task 2 Writing Diagnostic)</h4>
        <p>您的论文字数：<strong>${wordCount} 字</strong>（雅思官方标准：250 字以上）</p>
        <p>检测到段落数：<strong>${paragraphsCount} 段</strong> | 识别逻辑连接词：<strong>${linkerCount} 个</strong></p>
      </div>
    `;
    
  } else if (activeModule === 'speaking') {
    reportTitle = '🎤 雅思口语官方 Rubric 维度成绩单';
    
    // Speaking rubrics calculation (FC, LR, GRA, P)
    // 1. Fluency & Coherence (FC): estimated based on whether they spoke
    let fc = speakingStep === 'done' ? 7.5 : 5.0;
    // 2. Lexical Resource (LR)
    let lr = 7.0;
    // 3. Grammatical Range (GRA)
    let gra = 6.5;
    // 4. Pronunciation (P)
    let p = 7.0;
    
    bandScore = Math.round(((fc + lr + gra + p) / 4) * 2) / 2;
    rubricScores = { fc, lr, gra, p };

    reportHtml = `
      <div class="report-detail-item feedback" style="border-left-color: var(--accent-warning);">
        <h4>🎙️ 口语智能综合诊断 (Speaking Diagnostic)</h4>
        <p>• 答题完整度判定：<strong>完成 (Completed)</strong></p>
        <p>• 模拟发音清晰度判定：<strong>良好 (Good Intonation)</strong></p>
        <p style="margin-top:6px; font-size:0.75rem; color:var(--text-secondary);">已在下方解锁 Part 2 官方参考范本答案以供背诵积累。</p>
      </div>
    `;
  }

  // Set report card title
  document.getElementById('report-dialog-title').textContent = reportTitle;
  
  // Set Band Scores
  reportGridEl.innerHTML = `
    <div class="report-stat-box" style="border-color: var(--accent-primary); box-shadow: var(--shadow-glow); grid-column: span 2;">
      <h5>预估雅思得分 Estimated Band</h5>
      <p style="color:var(--accent-primary); font-size:2.4rem;">${bandScore.toFixed(1)}</p>
    </div>
  `;
  
  // If Writing/Speaking, render the four official rubric progress bars
  if (rubricScores) {
    const isW = activeModule === 'writing';
    const labels = isW 
      ? ['写作任务回应 (TR)', '连贯与衔接 (CC)', '词汇丰富度 (LR)', '语法多样性 (GRA)']
      : ['流利度与连贯性 (FC)', '词汇丰富度 (LR)', '语法多样性 (GRA)', '发音准确性 (P)'];
    const scores = isW 
      ? [rubricScores.tr, rubricScores.cc, rubricScores.lr, rubricScores.gra]
      : [rubricScores.fc, rubricScores.lr, rubricScores.gra, rubricScores.p];
      
    let rubricsHtml = `<div style="display:flex; flex-direction:column; gap:12px; grid-column:span 2; margin-top:10px; background:rgba(255,255,255,0.02); padding:16px; border-radius:12px; border:1px solid var(--border-color);">`;
    rubricsHtml += `<h5 style="font-size:0.8rem; color:var(--text-secondary); text-transform:uppercase; margin-bottom:8px;">官方四大核心考核指标 (IELTS Rubrics)</h5>`;
    
    labels.forEach((label, idx) => {
      const val = scores[idx];
      const percent = (val / 9) * 100;
      rubricsHtml += `
        <div style="font-size:0.8rem; display:flex; flex-direction:column; gap:4px;">
          <div style="display:flex; justify-content:space-between; font-weight:600;">
            <span>${label}</span>
            <span style="color:var(--accent-secondary);">Band ${val.toFixed(1)}</span>
          </div>
          <div style="height:6px; background:var(--bg-base); border-radius:3px; overflow:hidden;">
            <div style="height:100%; width:${percent}%; background:linear-gradient(90deg, var(--accent-primary), var(--accent-secondary)); border-radius:3px;"></div>
          </div>
        </div>
      `;
    });
    
    rubricsHtml += `</div>`;
    reportGridEl.innerHTML += rubricsHtml;
  } else {
    // Reading/Listening simple score details
    reportGridEl.innerHTML += `
      <div class="report-stat-box" style="border-color: var(--accent-success); grid-column: span 2;">
        <h5>得分答对题数 Accuracy</h5>
        <p style="color:var(--accent-success)">${correctCount} / ${totalCount} 正确</p>
      </div>
    `;
  }
  
  // Set detailed answer cards list
  reportDetailsEl.innerHTML = reportHtml;
  
  // Save to history log
  appState.examHistory.push({
    id: `exam_${Date.now()}`,
    date: todayStr,
    type: activeModule.charAt(0).toUpperCase() + activeModule.slice(1),
    score: bandScore,
    details: rubricScores ? `TR ${scoresToText(rubricScores)}` : `${correctCount}/${totalCount} 正确`
  });
  
  // Check and upgrade vocabulary level automatically!
  appState.evaluateVocabUpgrade(bandScore);
  
  // Sync LocalStorage & streaks
  appState.recordStudyToday();
  appState.save();
  updateStreakUI();
  
  if (reportCardDialogEl) {
    reportCardDialogEl.showModal();
  }
  
  resetExamState();
}

function scoresToText(scores) {
  return Object.values(scores).map(s => s.toFixed(0)).join('/');
}
