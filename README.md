# Apex IELTS (Apex 雅思智学备考中心)

[![Language](https://img.shields.io/badge/Language-HTML5%20%7C%20CSS3%20%7C%20ES6%20JavaScript-orange.svg)](https://developer.mozilla.org/en-US/)
[![License](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Theme](https://img.shields.io/badge/Theme-Dark%20%2F%20Light-purple.svg)](#-视觉设计与设计系统)

**Apex IELTS (Apex 雅思智学备考中心)** 是一款高保真、沉浸式、极具现代设计美感的单页 Web 应用程序 (SPA)，旨在为雅思学术类（IELTS Academic）备考考生提供全方位的智能复习与模拟实战平台。

系统完全基于纯原生前端生态构建，零外部框架依赖，提供毫秒级极其流畅的交互体验，并集成了 **Leitner 智能遗忘记忆算法**、**双栏分屏读写真题模考**、**Canvas 音频波形视听分析**、**智能评分评估报告卡**等硬核考点功能。

---

## 🌟 核心功能特色

### 1. 📊 智能备考仪表盘 (Dynamic Dashboard)
* **雅思估计带宽估计**：根据考生的真实模考答题数据，动态计算听、说、读、写单项评估得分，以极富科技感的 SVG 圆环动画呈现。
* **自定义目标分**：可编辑的目标分数卡片，辅助考生规划学习方向。
* **交互式学习月历**：基于 CSS Grid 的动态打卡月历，记录每日学习进度。点击日期即可自定义打卡备注，自动计算并维持您的**连续学习天数 (Study Streaks)**。
* **智能遗忘复习提醒**：每日提取 Leitner 记忆盒中待复习词汇，以快捷小组件形式提示，一键即可跳转专项词汇卡片。

### 2. 🎴 Leitner 3D 词汇记忆卡 (Leitner 3D Flashcard Deck)
* **3D 物理翻转动效**：基于 CSS 3D 空间的透视（perspective）和翻转（rotateY）动画，点击卡片即平滑翻转，查看详细释义。
* **Spaced Repetition 记忆盒机制**：交互按钮支持分类为 "新词 (Box 1)"、"复习中 (Box 2)"、"已掌握 (Box 3)"，配合 LocalStorage 实现记忆曲线算法的持久化。
* **英音/美音 TTS 发音**：调用浏览器原生 `SpeechSynthesis` API，实现地道听力发音训练，支持多语速自适应。
* **掌握图谱可视化**：纯 SVG 构建的**层叠进度堆叠图表**，实时直观显示当前词汇库的熟练度分布占比。

### 3. 📖 分屏阅读真题模考 (Split-screen Reading Practice)
* **左右分屏考场布局**：完美还原雅思机考系统。左侧原文，右侧题目，独立滑轨滚动，互不干扰。
* **划词高亮记忆**：双击或鼠标划定左侧 Passage 段落，系统自动生成精美发光的**霓虹高亮标记**；双击高亮标记即可清除，极大地便利了阅读精读（Intensive Reading）。
* **经典学术题型精练**：包含 Matching Headings (小标题匹配)、True / False / Not Given、以及 Sentence Completion (句子填空) 自带边界判定的真题输入。

### 4. 🎧 音频听力专项模考 (Simulated Audio Listening Practice)
* **高质听力音轨控制器**：高度拟真机考听力音频进度条，带平滑加载缓冲动效。
* **折叠式听力原文**：支持收折的 Section 1-2 听力原文，用于精听听写（Dictation）与复盘。
* **真题答案即时判定**：包含笔记填空（Notes Completion）与单项多选题组，严密过滤多余空格与大小写字符校验。

### 5. ✍️ 写作 Essay 空间 (Writing Task 2 Workspace)
* **实时字数追踪**：大容量文本输入区，实时计算输入字数，未达 250 字时予以暖色提示，满足标准字数时智能高亮。
* **段落逻辑指导**：侧栏浮窗列出 Task 2 官方学术论文写作大纲与段落衔接词建议。
* **双向满分范文比对 (Band 9 Compare)**：提交文章后，解锁对应真题的官方 Band 9 满分范文。范文中的高分学术词汇和替换 collocations 均支持**悬浮/点击批注**，指引改写方向。

### 6. 🎤 口语波形视听沙盒 (Speaking Part 2 Sandbox)
* **备考计时器**：Part 2 Cue Card 精准还原 60s 脑图准备与 120s 独白答题倒计时。
* **Canvas 音频波动阻尼波形**：模拟答题时，在 `<canvas>` 画布上动态渲染彩色重叠的**阻尼正弦波（Sine Wave）动画**，提供逼真的录音视觉反馈。
* **智能评估指标**：提供流利度、语法丰富度、词汇替换维度的专家诊断说明与满分朗读范本。

### 7. 💡 高级语法结构微精练 (Advanced Grammar Worksheet & Quiz)
* **提分句式大纲**：深入解析否定倒装句（Inversion）、强调分裂句（Cleft Sentences）、虚拟条件倒装句等高分句型，带公式与典型例句。
* **即时反馈选择题组**：配备即时判定的 grammar quiz 模块。答题后显示**彩色高亮成功/错误反馈板，并附带详尽的语法原理解释**，支持一键重试。

### 8. 📊 原生 HTML5 Dialog 评分系统 (Automated Scorecards)
* **自动阅卷判定**：提交任意测试后，系统自动对比标准答案，并映射为官方 1.0 - 9.0 雅思带宽估分。
* ** starting-style 平滑过渡**：报告卡采用原生 `<dialog>` 及 `closedby="any"` (light-dismiss 点击外部关闭) 标准，配合 modern CSS 离散属性过渡动画，使模态框优雅地缩放淡入。

---

## 🎨 视觉设计与设计系统

* **Futuristic Dark Theme (暗黑毛玻璃风)**：采用深邃曜石黑为背景，配合半透明毛玻璃 (`backdrop-filter: blur(16px)`) 面板，细微的冷灰边框，搭配电光青（Electric Cyan）与霓虹紫（Neon Purple）的渐变荧光，充满极客范。
* **Seamless Light Theme (明亮柔和风)**：点击顶部一键切换至柔和云白主题，确保全天候复习眼部舒适度，边框、投影与背景文字均经过了无缝无闪烁的过渡适配 (`transition: 0.4s ease`)。
* **高级排版系统**：引入 Google Fonts 中的 *Inter* (正文，高易读性) 和 *Outfit* (标题，前卫优雅) 打造 premium 视觉。

---

## 🛠 技术栈与底层实现

* **UI 结构**: HTML5 语义化结构 (`<dialog>`, `<aside>`, `<main>`, `<rect>`)
* **样式表现**: Vanilla CSS3 (原生 CSS 变量, Flexbox/Grid 布局, 3D 变换, `@starting-style` 离散属性过渡)
* **逻辑控制**: 模块化 ES6+ JavaScript (ESM 模块导入化, 全局状态响应式调度, 词汇 Leitner 状态机)
* **硬件交互**: Web Speech Synthesis API (提供语音发音), Canvas API (正弦波实时动画)
* **数据持久化**: `window.localStorage` (自动保存学习天数, 连续打卡 Streak, 估计分数及词汇箱位置)
* **高兼容性 Polyfill**: 自动特征检测 `HTMLButtonElement.prototype` 属性，在旧版浏览器中异步从 CDN 载入 `invokers-polyfill` 等必要垫片。

---

## 📂 项目文件目录结构

```
IELTS/
├── index.html                  # 核心单页 HTML 视图层
├── README.md                   # 交付项目使用手册 (本文件)
├── .gitignore                  # Git 版本控制忽略项
├── css/
│   └── style.css               # 统领全局的设计系统与核心 CSS 样式表
└── js/
    ├── app.js                  # 全局状态调度器、LocalStorage 同步、主题与弹窗 Fallback 逻辑
    ├── data.js                 # 核心备考数据库（包含词汇卡片、听力、阅读、写作、口语与语法素材）
    └── modules/
        ├── dashboard.js        # 仪表盘控制：估计分数、Calendar打卡算法、遗忘错词过滤
        ├── vocabulary.js       # 词汇卡控制：3D 翻转、Leitner 状态转换、TTS 朗读、SVG分布图
        ├── grammar.js          # 语法练习控制：句式展示卡、精练微测试逻辑
        └── practice.js         # 模考系统控制：计时器、听力播放进度、阅读划词高亮、作文比对、Speaking Canvas 波形
```

---

## 🚀 本地运行与部署

由于应用采用了原生 ES Module (ESM) 的模块化结构，为了避免本地浏览器因 CORS 同源策略拦截脚本，您需要通过一个轻量级的本地 HTTP 服务器运行此项目：

### 方式 A：使用 Python 快速启动 (推荐，无需安装依赖)
如果您的电脑安装了 Python，请直接在项目根目录下运行：
```bash
python3 -m http.server 8080
```
运行后在浏览器中访问：**`http://localhost:8080`**

### 方式 B：使用 Node.js 模块启动
如果您本地安装了 Node.js 环境，可以直接利用 `npx` 免安装启动：
```bash
npx -y http-server -p 8080
```
运行后在浏览器中访问：**`http://localhost:8080`**

---

## 📝 贡献与许可

* 该项目遵从 **[MIT License](LICENSE)** 开源协议。
* 所有内容和听力、阅读、写作、Speaking 模考数据均精心参照官方雅思考纲进行模块化配置，严禁恶意抓取数据。
* 欢迎各位 IELTS 备考学者提交 Issue 或 Pull Request 进行高分句式与核心学术词汇的共建！
