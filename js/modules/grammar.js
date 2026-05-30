// Apex IELTS Learning & Revision Hub - Grammar Revision Module
import { ieltsMockExams } from '../data.js';
import { appState, updateStreakUI } from '../app.js';

// DOM Cache
let grammarCardsListEl, quizContainerEl;
let quizTitleEl, quizQuestionTextEl, quizOptionsListEl, quizFeedbackEl, quizNextBtnEl;

// Module State
let activeGuideIndex = 0;
let currentQuestionIndex = 0;
let score = 0;
let selectedOption = null;
let isAnswered = false;

export function init() {
  grammarCardsListEl = document.getElementById('grammar-guides-list');
  quizContainerEl = document.getElementById('grammar-quiz-card');
  
  quizTitleEl = document.getElementById('quiz-topic-title');
  quizQuestionTextEl = document.getElementById('quiz-question-text');
  quizOptionsListEl = document.getElementById('quiz-options-list');
  quizFeedbackEl = document.getElementById('quiz-feedback-box');
  quizNextBtnEl = document.getElementById('quiz-next-question-btn');
  
  if (quizNextBtnEl) {
    quizNextBtnEl.addEventListener('click', handleNextQuestion);
  }
}

// Activation hook
export function onActivate() {
  activeGuideIndex = 0;
  currentQuestionIndex = 0;
  score = 0;
  isAnswered = false;
  
  renderGuidesList();
  renderActiveQuiz();
}

// 1. Render left-hand guide selector list
function renderGuidesList() {
  if (!grammarCardsListEl) return;
  
  grammarCardsListEl.innerHTML = '';
  const guides = ieltsMockExams.grammar.guides;
  
  guides.forEach((guide, index) => {
    const card = document.createElement('div');
    card.className = `glass-card grammar-card ${index === activeGuideIndex ? 'active' : ''}`;
    
    // Custom style active card outline
    if (index === activeGuideIndex) {
      card.style.borderColor = 'var(--accent-secondary)';
      card.style.background = 'linear-gradient(135deg, rgba(6, 182, 212, 0.08) 0%, rgba(124, 58, 237, 0.02) 100%)';
    }
    
    card.innerHTML = `
      <div class="grammar-card-header">
        <h3>${guide.title}</h3>
        <span class="badge badge-tech">雅思高分句式</span>
      </div>
      <div class="grammar-card-body">
        <p>${guide.description}</p>
        <div class="grammar-formula">句式公式: ${guide.formula}</div>
        <p style="font-size: 0.85rem; font-style: italic; color: var(--text-secondary);">
          <strong>范例:</strong> "${guide.example}"
        </p>
      </div>
    `;
    
    card.addEventListener('click', () => {
      activeGuideIndex = index;
      currentQuestionIndex = 0;
      score = 0;
      isAnswered = false;
      renderGuidesList();
      renderActiveQuiz();
    });
    
    grammarCardsListEl.appendChild(card);
  });
}

// 2. Render right-hand quiz workspace
function renderActiveQuiz() {
  if (!quizContainerEl || !quizTitleEl) return;
  
  const guide = ieltsMockExams.grammar.guides[activeGuideIndex];
  const quiz = guide.quiz;
  
  // Set Topic Title
  quizTitleEl.textContent = `🎯 精练挑战: ${guide.title}`;
  
  // Reset elements
  quizFeedbackEl.className = 'quiz-feedback-overlay';
  quizFeedbackEl.style.display = 'none';
  quizNextBtnEl.style.display = 'none';
  isAnswered = false;
  selectedOption = null;
  
  if (currentQuestionIndex >= quiz.length) {
    showQuizResults(quiz.length);
    return;
  }
  
  const q = quiz[currentQuestionIndex];
  quizQuestionTextEl.innerHTML = `
    <div style="font-size: 0.85rem; color: var(--text-secondary); margin-bottom: 8px;">
      第 ${currentQuestionIndex + 1} 题 / 共 ${quiz.length} 题
    </div>
    <h4>${q.question}</h4>
  `;
  
  // Render multiple choice options (A, B, C)
  quizOptionsListEl.innerHTML = '';
  q.options.forEach((opt, idx) => {
    const btn = document.createElement('button');
    btn.className = 'quiz-option-btn';
    btn.innerHTML = `
      <span style="font-weight: 700; color: var(--accent-primary); margin-right: 6px;">${opt.substring(0, 2)}</span>
      <span>${opt.substring(3)}</span>
    `;
    
    btn.addEventListener('click', () => {
      if (isAnswered) return;
      
      // Select option
      document.querySelectorAll('.quiz-option-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      selectedOption = opt;
      
      // Auto-evaluate immediately upon choice
      evaluateAnswer(opt, btn, q);
    });
    
    quizOptionsListEl.appendChild(btn);
  });
}

// 3. Evaluate selected option, render beautiful feedback
function evaluateAnswer(chosenOption, buttonEl, questionData) {
  isAnswered = true;
  const correctPrefix = questionData.answer; // 'A', 'B', or 'C'
  const isCorrect = chosenOption.startsWith(correctPrefix);
  
  // Visual feedback on choices
  if (isCorrect) {
    score++;
    buttonEl.className = 'quiz-option-btn correct';
    quizFeedbackEl.textContent = `🎉 回答正确！${questionData.explanation}`;
    quizFeedbackEl.className = 'quiz-feedback-overlay correct';
  } else {
    buttonEl.className = 'quiz-option-btn incorrect';
    quizFeedbackEl.textContent = `❌ 回答错误。正确答案是 ${correctPrefix}。${questionData.explanation}`;
    quizFeedbackEl.className = 'quiz-feedback-overlay incorrect';
    
    // Highlight correct button
    Array.from(quizOptionsListEl.children).forEach(btn => {
      if (btn.textContent.trim().startsWith(correctPrefix)) {
        btn.className = 'quiz-option-btn correct';
      }
    });
  }
  
  // Log study session today to increment streaks
  appState.recordStudyToday();
  updateStreakUI();
  
  // Show Next question/results controller
  quizFeedbackEl.style.display = 'block';
  quizNextBtnEl.style.display = 'inline-flex';
  
  const guide = ieltsMockExams.grammar.guides[activeGuideIndex];
  if (currentQuestionIndex === guide.quiz.length - 1) {
    quizNextBtnEl.textContent = '查看挑战报告';
  } else {
    quizNextBtnEl.textContent = '下一题 Next Question';
  }
}

// 4. Progress or finalise challenge
function handleNextQuestion() {
  currentQuestionIndex++;
  renderActiveQuiz();
}

// 5. Render Quiz summary report
function showQuizResults(totalQuestions) {
  quizQuestionTextEl.innerHTML = `
    <div style="text-align: center; padding: 20px 0;">
      <svg style="width: 64px; height: 64px; fill: var(--accent-success); filter: drop-shadow(0 0 8px var(--shadow-glow)); margin-bottom: 20px;" viewBox="0 0 24 24">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
      </svg>
      <h3 font-family="var(--font-display)" style="font-size: 1.4rem; font-weight: 700; margin-bottom: 8px;">句式微精练已完成！</h3>
      <p style="color: var(--text-secondary); font-size: 0.95rem;">
        本次挑战得分：<strong>${score}</strong> / ${totalQuestions} 题
      </p>
    </div>
  `;
  
  // Draw summary action buttons
  quizOptionsListEl.innerHTML = '';
  
  const retryBtn = document.createElement('button');
  retryBtn.className = 'btn-primary';
  retryBtn.style.width = '100%';
  retryBtn.style.justifyContent = 'center';
  retryBtn.innerHTML = `
    <svg style="width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 2.5;" viewBox="0 0 24 24">
      <path d="M4 4v5h.582m15.356 2A8.001 8.001 0 1 1 21.27 15" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
    <span>再次挑战 Retry</span>
  `;
  retryBtn.addEventListener('click', () => {
    currentQuestionIndex = 0;
    score = 0;
    isAnswered = false;
    renderActiveQuiz();
  });
  
  quizOptionsListEl.appendChild(retryBtn);
}
