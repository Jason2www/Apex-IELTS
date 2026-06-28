// Apex IELTS Learning & Revision Hub - Main Application Orchestrator
import { ieltsVocabulary } from './data.js';

// ==========================================================================
// Global Application State Manager
// ==========================================================================
export const appState = {
  theme: 'dark',
  streak: 0,
  lastStudyDate: null,
  completedDays: [], // Array of date strings "YYYY-MM-DD"
  vocabularyStates: {}, // Map of vocab_id -> boxNumber (1: New, 2: Review, 3: Mastered)
  targetBand: 7.5,
  examHistory: [], // Array of { id, date, type, score, details }
  
  // Placement/Beginner Settings
  placementComplete: false,
  beginnerMode: false,
  startingBand: 5.0,
  currentVocabLevel: 'foundation', // 'foundation', 'advanced', 'highscore'

  // Save state to LocalStorage
  save() {
    localStorage.setItem('apex_ielts_state', JSON.stringify({
      theme: this.theme,
      streak: this.streak,
      lastStudyDate: this.lastStudyDate,
      completedDays: this.completedDays,
      vocabularyStates: this.vocabularyStates,
      targetBand: this.targetBand,
      examHistory: this.examHistory,
      placementComplete: this.placementComplete,
      beginnerMode: this.beginnerMode,
      startingBand: this.startingBand,
      currentVocabLevel: this.currentVocabLevel
    }));
  },

  // Load state from LocalStorage
  load() {
    const raw = localStorage.getItem('apex_ielts_state');
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        this.theme = parsed.theme || 'dark';
        this.streak = parsed.streak || 0;
        this.lastStudyDate = parsed.lastStudyDate || null;
        this.completedDays = parsed.completedDays || [];
        this.vocabularyStates = parsed.vocabularyStates || {};
        this.targetBand = parsed.targetBand || 7.5;
        this.examHistory = parsed.examHistory || [];
        
        // Placement / Beginner mode fields loading
        this.placementComplete = parsed.placementComplete !== undefined ? parsed.placementComplete : false;
        this.beginnerMode = parsed.beginnerMode !== undefined ? parsed.beginnerMode : false;
        this.startingBand = parsed.startingBand || 5.0;
        this.currentVocabLevel = parsed.currentVocabLevel || 'foundation';
      } catch (err) {
        console.error("Failed to load local storage state, using defaults:", err);
      }
    } else {
      // Default: Initialize vocabulary states with Box 1 (New)
      ieltsVocabulary.forEach(word => {
        this.vocabularyStates[word.id] = 1; 
      });
      this.save();
    }
  },

  // Record a study session for today
  recordStudyToday() {
    const today = new Date().toISOString().split('T')[0];
    if (!this.completedDays.includes(today)) {
      this.completedDays.push(today);
      this.updateStreak(today);
      this.save();
      return true;
    }
    return false;
  },

  // Update study streak calculation
  updateStreak(todayStr) {
    if (!this.lastStudyDate) {
      this.streak = 1;
    } else {
      const lastDate = new Date(this.lastStudyDate);
      const todayDate = new Date(todayStr);
      const diffTime = Math.abs(todayDate - lastDate);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays === 1) {
        this.streak += 1;
      } else if (diffDays > 1) {
        this.streak = 1;
      }
    }
    this.lastStudyDate = todayStr;
  },

  // Check and upgrade vocabulary deck level based on estimated score
  evaluateVocabUpgrade(newScore) {
    let nextLevel = this.currentVocabLevel;
    
    if (newScore <= 5.5) {
      nextLevel = 'foundation';
    } else if (newScore <= 7.0) {
      nextLevel = 'advanced';
    } else {
      nextLevel = 'highscore';
    }

    if (nextLevel !== this.currentVocabLevel) {
      this.currentVocabLevel = nextLevel;
      this.save();
      
      // Notify user about level up
      const lvlLabel = nextLevel === 'foundation' ? '【雅思筑基】' : nextLevel === 'advanced' ? '【雅思腾飞】' : '【雅思冲刺】';
      alert(`🎉 恭喜！检测到您的雅思评估分数发生变化，系统已为您动态匹配并升级至 ${lvlLabel} 词库！`);
    }
  }
};

// ==========================================================================
// View Routing & Sub-module Loading
// ==========================================================================
const modules = {
  dashboard: null,
  vocabulary: null,
  grammar: null,
  practice: null,
  placement: null // Added Placement module
};

// Load modules dynamically to promote modularity
async function initModule(moduleName) {
  if (modules[moduleName]) return modules[moduleName];
  
  try {
    const mod = await import(`./modules/${moduleName}.js`);
    modules[moduleName] = mod;
    mod.init();
    return mod;
  } catch (err) {
    console.error(`Failed to load module ${moduleName}:`, err);
  }
}

// Router function to switch active view panes
export async function switchView(targetView) {
  // If placement test is not completed, lock them in the placement view
  if (!appState.placementComplete && targetView !== 'placement') {
    targetView = 'placement';
  }

  const activePane = document.querySelector('.view-pane.active');
  const targetPane = document.getElementById(`${targetView}-view`);
  
  if (!targetPane) return;
  
  // Transition out active view
  if (activePane) {
    activePane.classList.remove('active');
  }
  
  // Load and bootstrap targeted sub-module
  await initModule(targetView);
  
  // Highlight navigation item in Sidebar
  document.querySelectorAll('.nav-item').forEach(item => {
    item.classList.remove('active');
    if (item.getAttribute('data-view') === targetView) {
      item.classList.add('active');
    }
  });

  // Transition in target view
  targetPane.classList.add('active');
  
  // Run specific module updates when view becomes visible
  if (modules[targetView] && modules[targetView].onActivate) {
    modules[targetView].onActivate();
  }
  
  // Scroll to top of main workspace
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ==========================================================================
// Theme Toggler Controller
// ==========================================================================
function setupTheme() {
  const toggleBtn = document.getElementById('theme-toggle-btn');
  const sunIcon = document.getElementById('theme-sun-icon');
  const moonIcon = document.getElementById('theme-moon-icon');
  
  const applyTheme = (theme) => {
    document.documentElement.setAttribute('data-theme', theme);
    appState.theme = theme;
    appState.save();
    
    if (theme === 'light') {
      sunIcon.style.display = 'none';
      moonIcon.style.display = 'block';
    } else {
      sunIcon.style.display = 'block';
      moonIcon.style.display = 'none';
    }
  };

  applyTheme(appState.theme);

  toggleBtn.addEventListener('click', () => {
    const nextTheme = appState.theme === 'dark' ? 'light' : 'dark';
    applyTheme(nextTheme);
  });
}

// ==========================================================================
// Native dialog Light-Dismiss Fallbacks
// ==========================================================================
function setupDialogFallbacks() {
  document.addEventListener('click', (event) => {
    if (event.target.tagName !== 'DIALOG') return;
    const dialog = event.target;
    
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const rect = dialog.getBoundingClientRect();
      const clickInside = (
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width
      );
      
      if (!clickInside) {
        dialog.close();
      }
    }
  });

  document.querySelectorAll('dialog').forEach(dialog => {
    const closeBtn = dialog.querySelector('.dialog-close-btn');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        dialog.close();
      });
    }
  });
}

// ==========================================================================
// Mobile Hamburger & Drawer Sidebar controller
// ==========================================================================
function setupMobileDrawer() {
  const sidebar = document.querySelector('.app-sidebar');
  const burgerBtn = document.getElementById('mobile-menu-burger-btn');
  
  if (burgerBtn && sidebar) {
    burgerBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      sidebar.classList.toggle('drawer-open');
    });

    // Close when clicking outside of drawer on mobile view
    document.addEventListener('click', (e) => {
      if (sidebar.classList.contains('drawer-open') && !sidebar.contains(e.target) && e.target !== burgerBtn) {
        sidebar.classList.remove('drawer-open');
      }
    });

    // Close menu when navigation item is clicked
    document.querySelectorAll('.nav-item').forEach(item => {
      item.addEventListener('click', () => {
        sidebar.classList.remove('drawer-open');
      });
    });
  }
}

// ==========================================================================
// App Bootstrapper
// ==========================================================================
document.addEventListener('DOMContentLoaded', async () => {
  // 1. Load data state
  appState.load();
  
  // 2. Setup theme engine
  setupTheme();
  
  // 3. Setup polyfills / fallbacks
  setupDialogFallbacks();

  // 4. Setup mobile sidebar hamburger
  setupMobileDrawer();
  
  // 5. Bind Sidebar Navigation Items
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', () => {
      const targetView = item.getAttribute('data-view');
      switchView(targetView);
    });
  });

  // 6. Initialize streak interface on top header
  updateStreakUI();
  
  // 7. Router boot: Load default home view
  if (!appState.placementComplete) {
    await switchView('placement');
  } else {
    await switchView('dashboard');
  }
});

export function updateStreakUI() {
  const streakText = document.getElementById('streak-count-text');
  if (streakText) {
    streakText.textContent = `${appState.streak} 天`;
  }
}
