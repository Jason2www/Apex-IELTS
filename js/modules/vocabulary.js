// Apex IELTS Learning & Revision Hub - Vocabulary Flashcard Module
import { appState, updateStreakUI } from '../app.js';
import { ieltsFoundationVocab, ieltsAdvancedVocab, ieltsHighScoreVocab } from '../data.js';

// DOM Elements Cache
let cardWrapperEl, cardEl;
let box1BtnEl, box2BtnEl, box3BtnEl;
let categoryListEl, statsBox1El, statsBox2El, statsBox3El, statsSvgContainerEl;

// Module State
let activeVocabList = [];
let currentIndex = 0;
let currentWord = null;
let bczAnswered = false;

export function init() {
  cardWrapperEl = document.getElementById('flashcard-wrapper');
  cardEl = document.getElementById('flashcard-node');
  
  box1BtnEl = document.getElementById('vocab-box-1-btn');
  box2BtnEl = document.getElementById('vocab-box-2-btn');
  box3BtnEl = document.getElementById('vocab-box-3-btn');
  
  categoryListEl = document.getElementById('vocab-category-list');
  
  statsBox1El = document.getElementById('stats-box-1-count');
  statsBox2El = document.getElementById('stats-box-2-count');
  statsBox3El = document.getElementById('stats-box-3-count');
  statsSvgContainerEl = document.getElementById('stats-svg-container');
}

// Module Activation hook
export function onActivate() {
  currentIndex = 0;
  bczAnswered = false;
  
  setupVocabSidebar();
  loadVocabList();
  renderCurrentBczCard();
  renderStatsChart();
}

// 1. Sidebar Vocabulary Levels & Categories Loader
function setupVocabSidebar() {
  if (!categoryListEl) return;
  
  categoryListEl.innerHTML = '';
  
  // Levels description mapping
  const levels = [
    { id: 'foundation', name: '筑基 Foundation', emoji: '🌱', list: ieltsFoundationVocab },
    { id: 'advanced', name: '腾飞 Advanced', emoji: '🦅', list: ieltsAdvancedVocab },
    { id: 'highscore', name: '冲刺 HighScore', emoji: '👑', list: ieltsHighScoreVocab }
  ];
  
  // Section 1: Levels Header
  const title = document.createElement('h4');
  title.style.fontSize = '0.85rem';
  title.style.color = 'var(--text-muted)';
  title.style.margin = '10px 0 5px 0';
  title.textContent = '选择当前词库等级';
  categoryListEl.appendChild(title);

  levels.forEach(lvl => {
    const btn = document.createElement('button');
    btn.className = `vocab-category-btn ${appState.currentVocabLevel === lvl.id ? 'active' : ''}`;
    btn.innerHTML = `
      <span>${lvl.emoji} ${lvl.name}</span>
      <span class="vocab-category-count">${lvl.list.length}</span>
    `;
    
    // Custom style active level
    if (appState.currentVocabLevel === lvl.id) {
      btn.style.borderLeft = '4px solid var(--accent-primary)';
      btn.style.background = 'linear-gradient(90deg, rgba(124, 58, 237, 0.12), transparent)';
    }

    btn.addEventListener('click', () => {
      appState.currentVocabLevel = lvl.id;
      appState.save();
      
      currentIndex = 0;
      bczAnswered = false;
      
      setupVocabSidebar();
      loadVocabList();
      renderCurrentBczCard();
      renderStatsChart();
    });
    
    categoryListEl.appendChild(btn);
  });
}

// 2. Select Vocabulary Deck depending on levels
function loadVocabList() {
  if (appState.currentVocabLevel === 'foundation') {
    activeVocabList = [...ieltsFoundationVocab];
  } else if (appState.currentVocabLevel === 'advanced') {
    activeVocabList = [...ieltsAdvancedVocab];
  } else {
    activeVocabList = [...ieltsHighScoreVocab];
  }
  
  // If Beginner Support Mode is active, prioritize cards with Band <= 6.5 first
  if (appState.beginnerMode) {
    activeVocabList.sort((a, b) => a.band - b.band);
  }
}

// 3. Render BaiCiZhan interactive card matching layout
function renderCurrentBczCard() {
  if (!cardWrapperEl) return;
  
  cardWrapperEl.classList.remove('is-flipped'); // disable old flipping trigger
  bczAnswered = false;
  
  if (activeVocabList.length === 0) {
    currentWord = null;
    showEmptyBczState();
    return;
  }
  
  currentWord = activeVocabList[currentIndex];
  
  // We reconstruct cardWrapperEl's HTML inner container to host BaiCiZhan multiple choice layout
  cardWrapperEl.innerHTML = `
    <div class="glass-card" style="width:100%; height:100%; display:flex; flex-direction:column; gap:20px; padding:30px; position:relative; overflow:visible;">
      <!-- Word header -->
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid var(--border-color); padding-bottom:12px;">
        <div style="display:flex; align-items:center; gap:10px;">
          <h2 id="bcz-target-word" font-family="var(--font-display)" style="font-size:2.4rem; font-weight:800; letter-spacing:-0.5px; transition: all 0.4s ease;">
            ${currentWord.word}
          </h2>
          <span style="font-size:0.8rem; font-weight:600; background:rgba(6, 182, 212, 0.1); border:1px solid rgba(6, 182, 212, 0.25); color:var(--accent-secondary); padding:2px 8px; border-radius:10px;">
            Band ${currentWord.band}
          </span>
        </div>
        
        <!-- Speech synthesis sound trigger -->
        <button class="tts-btn" id="bcz-tts-play-btn" style="width:40px; height:40px;" title="听力朗读">
          <svg viewBox="0 0 24 24" style="width:18px; height:18px; stroke:var(--text-primary); fill:none; stroke-width:2;"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>
        </button>
      </div>
      
      <!-- Phonics & contextual hints -->
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <span style="font-size:1.05rem; font-weight:500; color:var(--accent-secondary);">${currentWord.phonetic}  •  <span style="font-style:italic; font-size:0.9rem; color:var(--text-muted);">${currentWord.pos}</span></span>
        <button class="btn-secondary" id="bcz-hint-btn" style="padding:4px 10px; font-size:0.75rem; border-radius:8px;">💡 例句提示 Hint</button>
      </div>
      
      <!-- Hint Context sentence block (hidden initially) -->
      <div id="bcz-hint-box" style="display:none; padding:12px; background:rgba(255, 255, 255, 0.03); border-left:3px solid var(--accent-warning); border-radius:0 8px 8px 0; font-size:0.85rem; line-height:1.4; color:var(--text-secondary);">
        <strong>例句:</strong> "${currentWord.example.replace(new RegExp(currentWord.word, 'gi'), '_______')}"
      </div>
      
      <!-- Beginner Memory Scaffold Tips (Only shows when beginner mode is active) -->
      ${appState.beginnerMode ? `
        <div style="padding:10px 14px; background:rgba(16, 185, 129, 0.04); border:1px dashed var(--accent-success); border-radius:10px; font-size:0.8rem; line-height:1.4; color:var(--accent-success);">
          ${currentWord.memoryTip}
        </div>
      ` : ''}
      
      <!-- 4 choice cards container -->
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px; flex-grow:1;" id="bcz-choices-grid">
        ${currentWord.options.map((opt, idx) => `
          <button class="bcz-choice-card" data-idx="${idx}" style="background:var(--bg-base); border:1px solid var(--border-color); border-radius:14px; padding:12px; display:flex; align-items:center; gap:12px; text-align:left; cursor:pointer; transition:all 0.25s;">
            <!-- Render custom inline SVG icon -->
            <div class="bcz-svg-icon-wrapper" style="width:40px; height:40px; flex-shrink:0;">
              ${opt.correct ? currentWord.svgIcon : getOptionDummySvg(idx)}
            </div>
            <div>
              <div style="font-weight:700; font-size:0.9rem; margin-bottom:2px;">${opt.text}</div>
              <div style="font-size:0.7rem; color:var(--text-muted);">${opt.correct ? '雅思核心语义' : '混淆选项'}</div>
            </div>
          </button>
        `).join('')}
      </div>
      
      <!-- Mastered slash controls overlay (hidden initially) -->
      <div id="bcz-slash-panel" style="display:none; position:absolute; bottom:20px; left:20px; right:20px; justify-content:center; align-items:center; gap:20px;">
        <button class="btn-primary" id="bcz-slash-btn" style="width:100%; height:50px; justify-content:center; font-size:1.1rem; border-radius:14px; background:linear-gradient(135deg, var(--accent-danger), var(--accent-primary)); box-shadow:0 6px 20px rgba(239,68,68,0.3);">
          ⚡ 斩！ 移出词库 (Chop & Master)
        </button>
      </div>
      
    </div>
  `;

  // Bind Events
  const playBtn = cardWrapperEl.querySelector('#bcz-tts-play-btn');
  playBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    speakText(currentWord.word);
  });

  const hintBtn = cardWrapperEl.querySelector('#bcz-hint-btn');
  const hintBox = cardWrapperEl.querySelector('#bcz-hint-box');
  hintBtn.addEventListener('click', () => {
    hintBox.style.display = hintBox.style.display === 'none' ? 'block' : 'none';
  });

  // Choice Selection
  const choiceGrid = cardWrapperEl.querySelector('#bcz-choices-grid');
  const choices = choiceGrid.querySelectorAll('.bcz-choice-card');
  
  choices.forEach(card => {
    card.addEventListener('click', () => {
      if (bczAnswered) return;
      
      const idx = parseInt(card.getAttribute('data-idx'));
      const opt = currentWord.options[idx];
      
      if (opt.correct) {
        // Correct Choice
        card.style.borderColor = 'var(--accent-success)';
        card.style.background = 'rgba(16, 185, 129, 0.08)';
        speakText(currentWord.word); // auto read
        revealSlashControls();
      } else {
        // Incorrect choice - vibrates card red
        card.style.borderColor = 'var(--accent-danger)';
        card.style.background = 'rgba(239, 68, 68, 0.08)';
        card.style.transform = 'translateX(4px)';
        setTimeout(() => card.style.transform = 'translateX(-4px)', 80);
        setTimeout(() => card.style.transform = 'translateX(2px)', 160);
        setTimeout(() => card.style.transform = 'translateX(0)', 240);
        
        // Highlight correct card green
        choices.forEach(c => {
          const cIdx = parseInt(c.getAttribute('data-idx'));
          if (currentWord.options[cIdx].correct) {
            c.style.borderColor = 'var(--accent-success)';
            c.style.background = 'rgba(16, 185, 129, 0.04)';
          }
        });
        
        // Let review but require mastering Box 1
        appState.vocabularyStates[currentWord.id] = 1;
        appState.save();
        
        revealSlashControls();
      }
      bczAnswered = true;
    });
  });

  // Pronounce word on load automatically
  setTimeout(() => {
    speakText(currentWord.word);
  }, 150);
}

// Generate stylized placeholder SVG for distractors
function getOptionDummySvg(index) {
  const colors = ["var(--accent-primary-glow)", "var(--accent-secondary-glow)", "var(--text-muted)"];
  const color = colors[index % colors.length];
  return `<svg viewBox="0 0 100 100" class="bcz-svg-icon" opacity="0.6">
    <rect x="25" y="25" width="50" height="50" rx="6" fill="none" stroke="${color}" stroke-width="3" />
    <circle cx="50" cy="50" r="10" fill="none" stroke="${color}" stroke-width="2" />
  </svg>`;
}

function showEmptyBczState() {
  cardWrapperEl.innerHTML = `
    <div class="glass-card" style="width:100%; height:100%; display:flex; flex-direction:column; justify-content:center; align-items:center; text-align:center; padding:40px; gap:20px;">
      <svg style="width:80px; height:80px; fill:var(--accent-success); filter:drop-shadow(0 0 10px var(--shadow-glow));" viewBox="0 0 24 24">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
      </svg>
      <h3 font-family="var(--font-display)" style="font-size:1.6rem; font-weight:700;">背词任务已搞定！</h3>
      <p style="color:var(--text-secondary); max-width:400px; font-size:0.95rem; line-height:1.5;">
        当前级词汇库 [${appState.currentVocabLevel === 'foundation' ? '筑基词库' : appState.currentVocabLevel === 'advanced' ? '腾飞词库' : '冲刺词库'}] 中已没有待学习单词。您可以前往侧边栏更换词库，或者开启模拟模考检验成果。
      </p>
    </div>
  `;
}

// 4. Reveal "斩 (Mastered/Slash)" button
function revealSlashControls() {
  const choicesGrid = cardWrapperEl.querySelector('#bcz-choices-grid');
  const slashPanel = cardWrapperEl.querySelector('#bcz-slash-panel');
  
  if (choicesGrid && slashPanel) {
    choicesGrid.style.opacity = '0.35';
    slashPanel.style.display = 'flex';
    
    const slashBtn = slashPanel.querySelector('#bcz-slash-btn');
    slashBtn.addEventListener('click', triggerSlashCutAnimation);
  }
}

// 5. Trigger diagonal cut animation
function triggerSlashCutAnimation() {
  const wordText = document.getElementById('bcz-target-word');
  if (!wordText) {
    proceedNextBczWord();
    return;
  }

  // Play a cool slash sound
  speakText("Slash");
  
  // Add a class that splits the text in half, scales it, and fades it
  wordText.classList.add('slash-active');
  
  // Set Mastered Box 3
  appState.vocabularyStates[currentWord.id] = 3;
  
  // Log study session today
  appState.recordStudyToday();
  updateStreakUI();
  
  setTimeout(() => {
    appState.save();
    proceedNextBczWord();
  }, 400); // matches animation length
}

function proceedNextBczWord() {
  currentIndex = (currentIndex + 1) % activeVocabList.length;
  renderCurrentBczCard();
  renderStatsChart();
}

// 6. Speech Pronunciation
function speakText(text) {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'en-GB';
  
  const voices = window.speechSynthesis.getVoices();
  const gbVoice = voices.find(v => v.lang === 'en-GB' || v.lang.includes('GB'));
  if (gbVoice) utterance.voice = gbVoice;
  
  window.speechSynthesis.speak(utterance);
}

// 7. Render dynamic SVG Spaced-Repetition Analytics Chart
function renderStatsChart() {
  if (!statsBox1El || !statsBox2El || !statsBox3El || !statsSvgContainerEl) return;
  
  let b1 = 0, b2 = 0, b3 = 0;
  activeVocabList.forEach(word => {
    const box = appState.vocabularyStates[word.id] || 1;
    if (box === 1) b1++;
    if (box === 2) b2++;
    if (box === 3) b3++;
  });
  
  statsBox1El.textContent = b1;
  statsBox2El.textContent = b2;
  statsBox3El.textContent = b3;
  
  const total = b1 + b2 + b3;
  if (total === 0) return;
  
  const w1 = (b1 / total) * 100;
  const w2 = (b2 / total) * 100;
  const w3 = (b3 / total) * 100;
  
  statsSvgContainerEl.innerHTML = `
    <svg width="100%" height="160" viewBox="0 0 300 160">
      <g stroke="var(--border-color)" stroke-width="0.5">
        <line x1="10" y1="90" x2="290" y2="90" />
      </g>
      
      <!-- Progress Bar -->
      <rect x="10" y="45" width="${(w3 * 280) / 100}" height="14" rx="7" fill="var(--accent-success)" opacity="0.85" />
      <rect x="${10 + (w3 * 280) / 100}" y="45" width="${(w2 * 280) / 100}" height="14" rx="7" fill="var(--accent-warning)" opacity="0.85" />
      <rect x="${10 + ((w3 + w2) * 280) / 100}" y="45" width="${(w1 * 280) / 100}" height="14" rx="7" fill="var(--accent-primary)" opacity="0.85" />
      
      <text x="10" y="28" fill="var(--text-secondary)" font-size="10" font-weight="600" font-family="var(--font-sans)">词库掌握进度 Progress</text>
      <text x="290" y="28" fill="var(--accent-success)" font-size="11" font-weight="700" text-anchor="end" font-family="var(--font-display)">${Math.round(w3)}%</text>
      
      <circle cx="20" cy="100" r="5" fill="var(--accent-success)" />
      <text x="32" y="104" fill="var(--text-secondary)" font-size="9" font-family="var(--font-sans)">已斩/掌握 Mastered (${b3})</text>
      
      <circle cx="160" cy="100" r="5" fill="var(--accent-warning)" />
      <text x="172" y="104" fill="var(--text-secondary)" font-size="9" font-family="var(--font-sans)">复习中 Review (${b2})</text>
      
      <circle cx="20" cy="125" r="5" fill="var(--accent-primary)" />
      <text x="32" y="129" fill="var(--text-secondary)" font-size="9" font-family="var(--font-sans)">新词 New (${b1})</text>
      
      <text x="290" y="129" fill="var(--text-muted)" font-size="9" text-anchor="end" font-family="var(--font-sans)">总计 Total: ${total} 词</text>
    </svg>
  `;
}
