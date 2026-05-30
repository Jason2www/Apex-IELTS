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
  
  // Save state to LocalStorage
  save() {
    localStorage.setItem('apex_ielts_state', JSON.stringify({
      theme: this.theme,
      streak: this.streak,
      lastStudyDate: this.lastStudyDate,
      completedDays: this.completedDays,
      vocabularyStates: this.vocabularyStates,
      targetBand: this.targetBand,
      examHistory: this.examHistory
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
      } catch (err) {
        console.error("Failed to load local storage state, using defaults:", err);
      }
    } else {
      // Initialize vocabulary states with Leitner Box 1 (New) by default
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
        // Consecutive day
        this.streak += 1;
      } else if (diffDays > 1) {
        // Streak broken
        this.streak = 1;
      }
    }
    this.lastStudyDate = todayStr;
  }
};

// ==========================================================================
// View Routing & Sub-module Loading
// ==========================================================================
const modules = {
  dashboard: null,
  vocabulary: null,
  grammar: null,
  practice: null
};

// Load modules dynamically to avoid circular dependencies and promote modularity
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
    
    // Toggle SVG icons inside theme button
    if (theme === 'light') {
      sunIcon.style.display = 'none';
      moonIcon.style.display = 'block';
    } else {
      sunIcon.style.display = 'block';
      moonIcon.style.display = 'none';
    }
  };

  // Initial application
  applyTheme(appState.theme);

  // Toggle Listener
  toggleBtn.addEventListener('click', () => {
    const nextTheme = appState.theme === 'dark' ? 'light' : 'dark';
    applyTheme(nextTheme);
  });
}

// ==========================================================================
// Native dialog Light-Dismiss Fallbacks
// ==========================================================================
function setupDialogFallbacks() {
  // Listen to clicks on all dialog nodes for light-dismiss (clicking outside the dialog content box)
  document.addEventListener('click', (event) => {
    if (event.target.tagName !== 'DIALOG') return;
    
    const dialog = event.target;
    
    // Fallback for browsers that do not natively support closedby="any"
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

  // Bind close buttons dynamically on all dialog elements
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
// App Bootstrapper
// ==========================================================================
document.addEventListener('DOMContentLoaded', async () => {
  // 1. Load data state
  appState.load();
  
  // 2. Setup theme engine
  setupTheme();
  
  // 3. Setup polyfills / fallbacks
  setupDialogFallbacks();
  
  // 4. Bind Sidebar Navigation Items
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', () => {
      const targetView = item.getAttribute('data-view');
      switchView(targetView);
    });
  });

  // 5. Initialize streak interface on top header
  updateStreakUI();
  
  // 6. Router boot: Load default home view (dashboard)
  await switchView('dashboard');
});

// Update top header study streak UI
export function updateStreakUI() {
  const streakText = document.getElementById('streak-count-text');
  if (streakText) {
    streakText.textContent = `${appState.streak} 天`;
  }
}
