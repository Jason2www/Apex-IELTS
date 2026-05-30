// Apex IELTS Learning & Revision Hub - Vocabulary Flashcard Module
import { appState, updateStreakUI } from '../app.js';
import { ieltsVocabulary } from '../data.js';

// DOM Elements Cache
let cardWrapperEl, cardEl;
let cardFrontCategoryEl, cardFrontBandEl, cardFrontWordEl, cardFrontPhoneticEl;
let cardBackWordEl, cardBackPosEl, cardBackMeaningEl, cardBackTranslationEl, cardBackExampleEl, cardBackSynonymsEl;
let ttsBtnEl, nextBtnEl;
let box1BtnEl, box2BtnEl, box3BtnEl;
let categoryListEl, statsBox1El, statsBox2El, statsBox3El, statsSvgContainerEl;

// Module State
let activeCategory = 'All';
let filteredVocabulary = [];
let currentIndex = 0;
let currentWord = null;

export function init() {
  // Cache DOM nodes
  cardWrapperEl = document.getElementById('flashcard-wrapper');
  cardEl = document.getElementById('flashcard-node');
  
  cardFrontCategoryEl = document.getElementById('card-front-category');
  cardFrontBandEl = document.getElementById('card-front-band');
  cardFrontWordEl = document.getElementById('card-front-word');
  cardFrontPhoneticEl = document.getElementById('card-front-phonetic');
  
  cardBackWordEl = document.getElementById('card-back-word');
  cardBackPosEl = document.getElementById('card-back-pos');
  cardBackMeaningEl = document.getElementById('card-back-meaning');
  cardBackTranslationEl = document.getElementById('card-back-translation');
  cardBackExampleEl = document.getElementById('card-back-example');
  cardBackSynonymsEl = document.getElementById('card-back-synonyms');
  
  ttsBtnEl = document.getElementById('card-tts-btn');
  
  box1BtnEl = document.getElementById('vocab-box-1-btn');
  box2BtnEl = document.getElementById('vocab-box-2-btn');
  box3BtnEl = document.getElementById('vocab-box-3-btn');
  
  categoryListEl = document.getElementById('vocab-category-list');
  
  statsBox1El = document.getElementById('stats-box-1-count');
  statsBox2El = document.getElementById('stats-box-2-count');
  statsBox3El = document.getElementById('stats-box-3-count');
  statsSvgContainerEl = document.getElementById('stats-svg-container');

  // Setup Flipping Interaction (Click on card front/back face triggers 3D flip)
  if (cardWrapperEl) {
    cardWrapperEl.addEventListener('click', (event) => {
      // Ignore click events that originate from utility buttons inside back-face
      if (event.target.closest('button') || event.target.closest('.tts-btn')) {
        return;
      }
      cardWrapperEl.classList.toggle('is-flipped');
    });
  }

  // Bind Leitner Box classification buttons
  if (box1BtnEl) box1BtnEl.addEventListener('click', () => handleBoxClassification(1));
  if (box2BtnEl) box2BtnEl.addEventListener('click', () => handleBoxClassification(2));
  if (box3BtnEl) box3BtnEl.addEventListener('click', () => handleBoxClassification(3));

  // Bind TTS pronunciation button
  if (ttsBtnEl) {
    ttsBtnEl.addEventListener('click', (e) => {
      e.stopPropagation(); // Avoid triggering card flip
      speakCurrentWord();
    });
  }

  // Setup category list filters
  setupCategorySidebar();
}

// Module Activation hook
export function onActivate() {
  currentIndex = 0;
  cardWrapperEl.classList.remove('is-flipped');
  filterDeck();
  renderCurrentCard();
  renderStatsChart();
}

// 1. Sidebar Category Filters
function setupCategorySidebar() {
  if (!categoryListEl) return;
  
  // Clean first
  categoryListEl.innerHTML = '';
  
  // Extract unique categories in our dataset
  const categories = ['All', ...new Set(ieltsVocabulary.map(v => v.category))];
  
  categories.forEach(cat => {
    // Count words in category
    const count = cat === 'All' 
      ? ieltsVocabulary.length 
      : ieltsVocabulary.filter(v => v.category === cat).length;
      
    const btn = document.createElement('button');
    btn.className = `vocab-category-btn ${cat === activeCategory ? 'active' : ''}`;
    btn.setAttribute('data-category', cat);
    btn.innerHTML = `
      <span>${cat === 'All' ? '🗂 全部核心词汇' : getCategoryEmoji(cat) + ' ' + cat}</span>
      <span class="vocab-category-count">${count}</span>
    `;
    
    btn.addEventListener('click', () => {
      document.querySelectorAll('.vocab-category-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeCategory = cat;
      currentIndex = 0;
      cardWrapperEl.classList.remove('is-flipped');
      filterDeck();
      renderCurrentCard();
    });
    
    categoryListEl.appendChild(btn);
  });
}

function getCategoryEmoji(cat) {
  const emojis = {
    'Technology': '💻',
    'Education': '📚',
    'Environment': '🌱',
    'Society': '🤝',
    'Health': '🍎',
    'Science': '🔬'
  };
  return emojis[cat] || '📝';
}

// 2. Filter active vocabulary based on category
function filterDeck() {
  if (activeCategory === 'All') {
    filteredVocabulary = [...ieltsVocabulary];
  } else {
    filteredVocabulary = ieltsVocabulary.filter(word => word.category === activeCategory);
  }
}

// 3. Render Card Front/Back elements
function renderCurrentCard() {
  if (filteredVocabulary.length === 0) {
    currentWord = null;
    showEmptyDeckState();
    return;
  }
  
  currentWord = filteredVocabulary[currentIndex];
  
  // Set Front Elements
  cardFrontCategoryEl.textContent = currentWord.category;
  cardFrontCategoryEl.className = `badge card-category-badge badge-${currentWord.category.toLowerCase().substring(0, 3)}`;
  cardFrontBandEl.textContent = `Band ${currentWord.band}`;
  cardFrontWordEl.textContent = currentWord.word;
  cardFrontPhoneticEl.textContent = currentWord.phonetic;
  
  // Set Back Elements
  cardBackWordEl.textContent = currentWord.word;
  cardBackPosEl.textContent = currentWord.pos;
  cardBackMeaningEl.innerHTML = `<strong>Def:</strong> ${currentWord.meaning}`;
  cardBackTranslationEl.innerHTML = `<strong>释义:</strong> ${currentWord.translation}`;
  cardBackExampleEl.innerHTML = `<p>"${currentWord.example}"</p>`;
  
  // Render Synonyms List
  cardBackSynonymsEl.innerHTML = '<h4>同义替换:</h4>';
  currentWord.synonyms.forEach(syn => {
    const tag = document.createElement('span');
    tag.className = 'synonym-tag';
    tag.textContent = syn;
    cardBackSynonymsEl.appendChild(tag);
  });
}

function showEmptyDeckState() {
  cardFrontCategoryEl.textContent = 'None';
  cardFrontBandEl.textContent = '';
  cardFrontWordEl.textContent = '已复习完毕！';
  cardFrontPhoneticEl.textContent = '请选择其他分类进行学习';
  
  cardBackWordEl.textContent = '空空如也';
  cardBackPosEl.textContent = '';
  cardBackMeaningEl.textContent = '当前分类下没有需要学习的单词。';
  cardBackTranslationEl.textContent = '';
  cardBackExampleEl.textContent = '';
  cardBackSynonymsEl.innerHTML = '';
}

// 4. Handle spaced-repetition card classifications
function handleBoxClassification(boxNumber) {
  if (!currentWord) return;
  
  // Update Leitner box mapping in our global state
  appState.vocabularyStates[currentWord.id] = boxNumber;
  
  // Automatically increment streak and record study activity today
  appState.recordStudyToday();
  updateStreakUI();
  
  // Perform smooth card transition (slide-left/slide-right fade)
  cardEl.style.transform = 'translateX(-50px) rotateY(90deg)';
  cardEl.style.opacity = '0';
  
  setTimeout(() => {
    // Save data state
    appState.save();
    
    // Cycle to next card
    currentIndex = (currentIndex + 1) % filteredVocabulary.length;
    cardWrapperEl.classList.remove('is-flipped');
    
    renderCurrentCard();
    renderStatsChart();
    
    // Revert visual transform
    cardEl.style.transform = '';
    cardEl.style.opacity = '1';
  }, 300);
}

// 5. Speech Pronunciation using Web Speech API
function speakCurrentWord() {
  if (!currentWord || !('speechSynthesis' in window)) return;
  
  // Cancel active speech
  window.speechSynthesis.cancel();
  
  const utterance = new SpeechSynthesisUtterance(currentWord.word);
  utterance.lang = 'en-GB'; // British Accent preferred for IELTS
  
  // Search available British Voices
  const voices = window.speechSynthesis.getVoices();
  const gbVoice = voices.find(v => v.lang === 'en-GB' || v.lang.includes('GB'));
  if (gbVoice) {
    utterance.voice = gbVoice;
  }
  
  window.speechSynthesis.speak(utterance);
}

// 6. Draw dynamic SVG Spaced-Repetition Analytics Chart
function renderStatsChart() {
  if (!statsBox1El || !statsBox2El || !statsBox3El || !statsSvgContainerEl) return;
  
  // Gather overall Leitner stats
  let b1 = 0, b2 = 0, b3 = 0;
  ieltsVocabulary.forEach(word => {
    const box = appState.vocabularyStates[word.id] || 1;
    if (box === 1) b1++;
    if (box === 2) b2++;
    if (box === 3) b3++;
  });
  
  // Set Text numbers
  statsBox1El.textContent = b1;
  statsBox2El.textContent = b2;
  statsBox3El.textContent = b3;
  
  const total = b1 + b2 + b3;
  if (total === 0) return;
  
  // Draw premium horizontal stacked bar progress visualization inside SVG container
  const w1 = (b1 / total) * 100;
  const w2 = (b2 / total) * 100;
  const w3 = (b3 / total) * 100;
  
  statsSvgContainerEl.innerHTML = `
    <svg width="100%" height="160" viewBox="0 0 300 160">
      <!-- 1. Grid Lines / Accents -->
      <g stroke="var(--border-color)" stroke-width="0.5">
        <line x1="10" y1="90" x2="290" y2="90" />
      </g>
      
      <!-- 2. Circular / Stacked indicator bar -->
      <!-- Box 3 Mastered (Green) -->
      <rect x="10" y="45" width="${(w3 * 280) / 100}" height="14" rx="7" fill="var(--accent-success)" opacity="0.85" />
      <!-- Box 2 Reviewing (Orange) -->
      <rect x="${10 + (w3 * 280) / 100}" y="45" width="${(w2 * 280) / 100}" height="14" rx="7" fill="var(--accent-warning)" opacity="0.85" />
      <!-- Box 1 New (Purple) -->
      <rect x="${10 + ((w3 + w2) * 280) / 100}" y="45" width="${(w1 * 280) / 100}" height="14" rx="7" fill="var(--accent-primary)" opacity="0.85" />
      
      <!-- 3. Labels and Percentages -->
      <text x="10" y="28" fill="var(--text-secondary)" font-size="10" font-weight="600" font-family="var(--font-sans)">掌握进度 Overall Mastery</text>
      <text x="290" y="28" fill="var(--accent-success)" font-size="11" font-weight="700" text-anchor="end" font-family="var(--font-display)">${Math.round(w3)}%</text>
      
      <!-- 4. Text legend breakdown circles -->
      <circle cx="20" cy="100" r="5" fill="var(--accent-success)" />
      <text x="32" y="104" fill="var(--text-secondary)" font-size="9" font-family="var(--font-sans)">已掌握 Mastered (${b3})</text>
      
      <circle cx="160" cy="100" r="5" fill="var(--accent-warning)" />
      <text x="172" y="104" fill="var(--text-secondary)" font-size="9" font-family="var(--font-sans)">复习中 Review (${b2})</text>
      
      <circle cx="20" cy="125" r="5" fill="var(--accent-primary)" />
      <text x="32" y="129" fill="var(--text-secondary)" font-size="9" font-family="var(--font-sans)">未开始/新词 New (${b1})</text>
      
      <!-- 5. Total word indicators -->
      <text x="290" y="129" fill="var(--text-muted)" font-size="9" text-anchor="end" font-family="var(--font-sans)">总计 Total: ${total} 词</text>
    </svg>
  `;
}
// Trigger voice reload in SpeechSynthesis (highly required in Chrome)
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  window.speechSynthesis.getVoices();
}
