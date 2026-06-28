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

  // Cloud Sync properties
  syncKey: null,
  isSyncing: false,

  // Save state to LocalStorage and trigger async Cloud Save
  save(skipCloud = false) {
    const serialized = {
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
    };
    
    localStorage.setItem('apex_ielts_state', JSON.stringify(serialized));
    
    // Asynchronous Cloud backup
    if (this.syncKey && !skipCloud) {
      this.saveToCloud(serialized);
    }
  },

  // Load state from LocalStorage
  load() {
    this.syncKey = localStorage.getItem('apex_ielts_sync_key');
    const raw = localStorage.getItem('apex_ielts_state');
    if (raw) {
      this.applyStateJson(raw);
    } else {
      // Default: Initialize vocabulary states with Box 1 (New)
      ieltsVocabulary.forEach(word => {
        this.vocabularyStates[word.id] = 1; 
      });
      this.save();
    }
  },

  applyStateJson(jsonString) {
    try {
      const parsed = JSON.parse(jsonString);
      this.theme = parsed.theme || 'dark';
      this.streak = parsed.streak || 0;
      this.lastStudyDate = parsed.lastStudyDate || null;
      this.completedDays = parsed.completedDays || [];
      this.vocabularyStates = parsed.vocabularyStates || {};
      this.targetBand = parsed.targetBand || 7.5;
      this.examHistory = parsed.examHistory || [];
      this.placementComplete = parsed.placementComplete !== undefined ? parsed.placementComplete : false;
      this.beginnerMode = parsed.beginnerMode !== undefined ? parsed.beginnerMode : false;
      this.startingBand = parsed.startingBand || 5.0;
      this.currentVocabLevel = parsed.currentVocabLevel || 'foundation';
    } catch (err) {
      console.error("Failed to parse and apply loaded JSON state:", err);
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
      const diffDays = Math.ceil(todayDate - lastDate) / (1000 * 60 * 60 * 24);
      
      // Allow +/- 1 day leeway for streak calculations
      if (diffDays >= 0.8 && diffDays <= 1.8) {
        this.streak += 1;
      } else if (diffDays > 1.8) {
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
  },

  // --------------------------------------------------------------------------
  // Cloud Synchronizer Methods
  // --------------------------------------------------------------------------
  async initCloudSync() {
    if (this.isSyncing) return;
    this.isSyncing = true;
    
    updateSyncIndicator("正在连接云端...");
    
    if (!this.syncKey) {
      // Fetch a new unique device key from the anonymous server
      try {
        const res = await fetch("https://keyvalue.immanuel.co/api/KeyVal/GetAppKey");
        const keyWithQuotes = await res.text();
        this.syncKey = keyWithQuotes.replace(/"/g, '').trim();
        localStorage.setItem('apex_ielts_sync_key', this.syncKey);
        
        // Push initial state up to server
        await this.saveToCloudDirectly();
        updateSyncIndicator(`同步码: ${this.syncKey}`);
      } catch (err) {
        console.error("Cloud synchronization token generation failed:", err);
        updateSyncIndicator("离线备用模式 (Offline)");
      }
    } else {
      // Pull existing state from cloud
      try {
        const res = await fetch(`https://keyvalue.immanuel.co/api/KeyVal/GetValue/${this.syncKey}/appState`);
        const valWithQuotes = await res.text();
        const val = valWithQuotes.replace(/^"|"$/g, '').trim();
        
        if (val && val !== "" && val !== "null" && !val.includes("error")) {
          const decoded = decodeURIComponent(val);
          this.applyStateJson(decoded);
          this.save(true); // write locally, bypass redundant save push
          updateSyncIndicator(`同步码: ${this.syncKey}`);
        } else {
          // If cloud state was blank, populate it with current local state
          await this.saveToCloudDirectly();
          updateSyncIndicator(`同步码: ${this.syncKey}`);
        }
      } catch (err) {
        console.error("Failed to retrieve progress state from cloud server:", err);
        updateSyncIndicator(`同步码: ${this.syncKey} (本地暂存)`);
      }
    }
    
    this.isSyncing = false;
  },

  async saveToCloud(stateObject) {
    try {
      const stateStr = JSON.stringify(stateObject);
      const encoded = encodeURIComponent(stateStr);
      
      // Async post back to bucket key
      fetch(`https://keyvalue.immanuel.co/api/KeyVal/UpdateValue/${this.syncKey}/appState/${encoded}`, {
        method: 'POST',
        headers: { 'Content-Length': '0' }
      });
    } catch (err) {
      console.warn("Unable to sync progress state to cloud server:", err);
    }
  },

  async saveToCloudDirectly() {
    const serialized = {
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
    };
    await this.saveToCloud(serialized);
  },

  async connectSyncCode(newCode) {
    if (!newCode || newCode.trim() === "") return false;
    const sanitized = newCode.replace(/"/g, '').trim();
    
    updateSyncIndicator("验证同步码...");
    
    try {
      const res = await fetch(`https://keyvalue.immanuel.co/api/KeyVal/GetValue/${sanitized}/appState`);
      const valWithQuotes = await res.text();
      const val = valWithQuotes.replace(/^"|"$/g, '').trim();
      
      if (val && val !== "" && val !== "null" && !val.includes("error")) {
        const decoded = decodeURIComponent(val);
        this.syncKey = sanitized;
        localStorage.setItem('apex_ielts_sync_key', this.syncKey);
        this.applyStateJson(decoded);
        this.save(true); // save locally
        
        updateSyncIndicator(`同步码: ${this.syncKey}`);
        return true;
      } else {
        alert("此同步码在云端暂无有效备份数据，请确认代码是否输入正确！");
        return false;
      }
    } catch (err) {
      console.error("Failed to connect device using sync code:", err);
      alert("连接同步码失败，请检查您的网络连接是否顺畅！");
      return false;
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
// Cloud Sync Dialog Bindings
// ==========================================================================
function setupCloudSyncEvents() {
  const syncTrigger = document.getElementById('sidebar-sync-trigger');
  const syncDialog = document.getElementById('cloud-sync-dialog');
  const copyBtn = document.getElementById('sync-copy-code-btn');
  const connectBtn = document.getElementById('sync-connect-submit-btn');
  
  if (syncTrigger && syncDialog) {
    syncTrigger.addEventListener('click', () => {
      // Update displayed key
      const codeDisplay = document.getElementById('sync-code-display');
      if (codeDisplay) {
        codeDisplay.textContent = appState.syncKey || "正在生成...";
      }
      syncDialog.showModal();
    });
  }
  
  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      if (appState.syncKey) {
        navigator.clipboard.writeText(appState.syncKey);
        copyBtn.textContent = "✅ 已复制 Copied!";
        setTimeout(() => {
          copyBtn.textContent = "📋 复制同步码 Copy";
        }, 1500);
      }
    });
  }
  
  if (connectBtn) {
    connectBtn.addEventListener('click', async () => {
      const input = document.getElementById('sync-input-code');
      const val = input ? input.value.trim() : "";
      if (val === "") {
        alert("请输入有效的同步码！");
        return;
      }
      
      const success = await appState.connectSyncCode(val);
      if (success) {
        alert("🎉 设备进度连接成功！正在刷新页面以加载同步进度...");
        syncDialog.close();
        window.location.reload();
      }
    });
  }
}

// ==========================================================================
// App Bootstrapper
// ==========================================================================
document.addEventListener('DOMContentLoaded', async () => {
  // 1. Load data state (instantly loads cache from local storage)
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

  // 7. Bind Cloud Sync actions
  setupCloudSyncEvents();
  
  // 8. Router boot: Load default home view
  if (!appState.placementComplete) {
    await switchView('placement');
  } else {
    await switchView('dashboard');
  }

  // 9. Load cloud progress in the background (hot swaps the modules once pulled)
  appState.initCloudSync().then(() => {
    // Re-activate active view to populate loaded cloud states
    const activePane = document.querySelector('.view-pane.active');
    if (activePane) {
      const activeView = activePane.id.replace('-view', '');
      if (modules[activeView] && modules[activeView].onActivate) {
        modules[activeView].onActivate();
      }
    }
  });
});

export function updateStreakUI() {
  const streakText = document.getElementById('streak-count-text');
  if (streakText) {
    streakText.textContent = `${appState.streak} 天`;
  }
}

export function updateSyncIndicator(statusStr) {
  const sidebarText = document.getElementById('sidebar-sync-status-text');
  if (sidebarText) {
    sidebarText.textContent = statusStr;
  }
}
