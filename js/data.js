// Apex IELTS Learning & Revision Hub - Curated Data Bank
// This file serves as the database containing premium preparation and revision content.

// --------------------------------------------------------------------------
// 1. IELTS FOUNDATION VOCABULARY (雅思筑基词库 - Band 5.0 - 6.0)
// --------------------------------------------------------------------------
export const ieltsFoundationVocab = [
  {
    id: "f_vocab_1",
    word: "Beneficial",
    phonetic: "/ˌben.ɪˈfɪʃ.əl/",
    pos: "adj.",
    meaning: "Helpful, useful, or good.",
    translation: "有益的；有好处的",
    example: "Regular mock tests are highly beneficial for IELTS beginners.",
    category: "Education",
    band: 5,
    memoryTip: "💡 联想记忆：bene- 前缀表示“好”，fit 表示“合适”，有益的事情都很合适！",
    svgIcon: `<svg viewBox="0 0 100 100" class="bcz-svg-icon">
      <circle cx="50" cy="50" r="40" fill="none" stroke="var(--accent-success)" stroke-width="4" stroke-dasharray="6,4" />
      <path d="M35 50 L47 62 L65 38" fill="none" stroke="var(--accent-success)" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" />
    </svg>`,
    options: [
      { text: "有益的；有好处的", correct: true, detail: "Beneficial - 💡 积极向上的有益之事" },
      { text: "有害的；不利的", correct: false, detail: "Detrimental - 💡 Deleterious 有害的" },
      { text: "平庸的；微不足道的", correct: false, detail: "Trivial - 💡 琐碎平庸的事物" },
      { text: "古怪的；异常的", correct: false, detail: "Eccentric - 💡 行为古怪的人" }
    ]
  },
  {
    id: "f_vocab_2",
    word: "Essential",
    phonetic: "/ɪˈsen.ʃəl/",
    pos: "adj.",
    meaning: "Necessary or needed; extremely important.",
    translation: "必不可少的；极其重要的",
    example: "Time management is essential during the IELTS writing exam.",
    category: "Society",
    band: 5,
    memoryTip: "💡 联想记忆：es-sen 拼音像“一生”，一生中必不可少、极其重要的东西！",
    svgIcon: `<svg viewBox="0 0 100 100" class="bcz-svg-icon">
      <path d="M50 15 L85 80 L15 80 Z" fill="none" stroke="var(--accent-primary)" stroke-width="4" />
      <path d="M50 35 L50 60 M50 70 L50 72" fill="none" stroke="var(--accent-danger)" stroke-width="6" stroke-linecap="round" />
    </svg>`,
    options: [
      { text: "可有可无的；次要的", correct: false, detail: "Redundant - 💡 冗余的多余的" },
      { text: "必不可少的；极其重要的", correct: true, detail: "Essential - 💡 拼图最核心的一块" },
      { text: "暂时的；转瞬即逝的", correct: false, detail: "Transient - 💡 短暂飞逝的" },
      { text: "模糊的；不确定的", correct: false, detail: "Vague - 💡 难以看清的细节" }
    ]
  },
  {
    id: "f_vocab_3",
    word: "Acquire",
    phonetic: "/əˈkwaɪər/",
    pos: "v.",
    meaning: "To get or obtain something.",
    translation: "获得；习得；购得",
    example: "Children acquire languages much faster than adults.",
    category: "Education",
    band: 5.5,
    memoryTip: "💡 联想记忆：ac- 去，quire- 寻求，努力寻求最终“获得”了它！",
    svgIcon: `<svg viewBox="0 0 100 100" class="bcz-svg-icon">
      <path d="M30 70 L50 40 L70 70 M50 40 L50 15 M50 15 L40 25 M50 15 L60 25" fill="none" stroke="var(--accent-secondary)" stroke-width="4" stroke-linecap="round" />
      <rect x="25" y="70" width="50" height="15" rx="5" fill="none" stroke="var(--accent-secondary)" stroke-width="4" />
    </svg>`,
    options: [
      { text: "失去；丢弃", correct: false, detail: "Forfeit - 💡 失去或没收" },
      { text: "获得；习得", correct: true, detail: "Acquire - 💡 比如技能的习得" },
      { text: "拒绝；谢绝", correct: false, detail: "Decline - 💡 委婉的拒绝" },
      { text: "阻碍；防碍", correct: false, detail: "Hinder - 💡 阻挡前进" }
    ]
  },
  {
    id: "f_vocab_4",
    word: "Sufficient",
    phonetic: "/səˈfɪʃ.ənt/",
    pos: "adj.",
    meaning: "Enough for a particular purpose.",
    translation: "充足的；足够的",
    example: "Make sure you have sufficient evidence to support your argument.",
    category: "Science",
    band: 6,
    memoryTip: "💡 联想记忆：suf- 在...下面，fici- 做，在底下做足了准备，自然很“充足”！",
    svgIcon: `<svg viewBox="0 0 100 100" class="bcz-svg-icon">
      <rect x="20" y="30" width="60" height="40" rx="6" fill="none" stroke="var(--accent-success)" stroke-width="4" />
      <line x1="30" y1="50" x2="70" y2="50" stroke="var(--accent-success)" stroke-width="6" stroke-linecap="round" />
      <circle cx="50" cy="50" r="12" fill="var(--bg-base)" stroke="var(--accent-success)" stroke-width="4" />
    </svg>`,
    options: [
      { text: "匮乏的；稀缺的", correct: false, detail: "Scarce - 💡 资源极度稀缺" },
      { text: "充足的；足够的", correct: true, detail: "Sufficient - 💡 满足要求的数量" },
      { text: "过剩的；多余的", correct: false, detail: "Superfluous - 💡 溢出多余的水" },
      { text: "有限的；受限的", correct: false, detail: "Restricted - 💡 被条框限制的" }
    ]
  },
  {
    id: "f_vocab_5",
    word: "Consequences",
    phonetic: "/ˈkɒn.sɪ.kwəns.ɪz/",
    pos: "n.",
    meaning: "Results of a particular action, often bad.",
    translation: "后果；影响（常指坏的）",
    example: "Deforestation leads to severe ecological consequences.",
    category: "Environment",
    band: 6,
    memoryTip: "💡 联想记忆：con- 共同，sequence- 顺序，按顺序共同发生的一系列“后果”！",
    svgIcon: `<svg viewBox="0 0 100 100" class="bcz-svg-icon">
      <rect x="15" y="65" width="20" height="20" rx="3" fill="none" stroke="var(--text-secondary)" stroke-width="3" />
      <rect x="40" y="45" width="20" height="40" rx="3" fill="none" stroke="var(--text-secondary)" stroke-width="3" />
      <rect x="65" y="25" width="20" height="60" rx="3" fill="none" stroke="var(--accent-danger)" stroke-width="3" />
      <path d="M15 25 L45 45 L75 80" fill="none" stroke="var(--accent-danger)" stroke-width="4" stroke-dasharray="4,4" />
    </svg>`,
    options: [
      { text: "原因；动机", correct: false, detail: "Catalyst - 💡 触发的引子" },
      { text: "后果；影响（常指坏的）", correct: true, detail: "Consequences - 💡 行为导致的结果" },
      { text: "巧合；偶然", correct: false, detail: "Coincidence - 💡 碰巧发生在一起" },
      { text: "前兆；预兆", correct: false, detail: "Harbinger - 💡 预示未来的来临" }
    ]
  }
];

// --------------------------------------------------------------------------
// 2. IELTS ADVANCED VOCABULARY (雅思腾飞词库 - Band 6.5 - 7.5)
// --------------------------------------------------------------------------
export const ieltsAdvancedVocab = [
  {
    id: "a_vocab_1",
    word: "Mitigate",
    phonetic: "/ˈmɪt.ɪ.ɡeɪt/",
    pos: "v.",
    meaning: "To make something less harmful, unpleasant, or bad.",
    translation: "缓解；减轻；平息",
    example: "Governments must implement carbon taxes to mitigate climate change.",
    category: "Environment",
    band: 7,
    memoryTip: "💡 联想记忆：miti- 词根表示“温和”，gate- 门，将愤怒挡在门外，使其“缓解”！",
    svgIcon: `<svg viewBox="0 0 100 100" class="bcz-svg-icon">
      <path d="M20 30 L50 15 L80 30 L80 65 C80 80 50 90 50 90 C50 90 20 80 20 65 Z" fill="none" stroke="var(--accent-success)" stroke-width="4" />
      <path d="M35 55 L47 67 L65 42" fill="none" stroke="var(--accent-success)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" />
    </svg>`,
    options: [
      { text: "加剧；使恶化", correct: false, detail: "Exacerbate - 💡 使坏情况变得更坏" },
      { text: "缓解；减轻；平息", correct: true, detail: "Mitigate - 💡 减轻灾难带来的负面" },
      { text: "忽视；不理会", correct: false, detail: "Disregard - 💡 当作没看见" },
      { text: "推翻；否决", correct: false, detail: "Overturn - 💡 彻底颠覆决定" }
    ]
  },
  {
    id: "a_vocab_2",
    word: "Ubiquitous",
    phonetic: "/juːˈbɪk.wɪ.təs/",
    pos: "adj.",
    meaning: "Seeming to be everywhere.",
    translation: "无处不在的；普遍存在的",
    example: "Smartphones have become ubiquitous in modern lecture halls.",
    category: "Technology",
    band: 7,
    memoryTip: "💡 联想记忆：ubi- 哪里，quitus- 快速，到处都在快速出现，真是“无处不在”！",
    svgIcon: `<svg viewBox="0 0 100 100" class="bcz-svg-icon">
      <circle cx="50" cy="50" r="28" fill="none" stroke="var(--accent-secondary)" stroke-width="3" />
      <circle cx="50" cy="50" r="8" fill="var(--accent-secondary)" />
      <line x1="50" y1="10" x2="50" y2="90" stroke="var(--accent-secondary)" stroke-width="2" />
      <line x1="10" y1="50" x2="90" y2="50" stroke="var(--accent-secondary)" stroke-width="2" />
      <circle cx="15" cy="50" r="4" fill="var(--accent-secondary)" />
      <circle cx="85" cy="50" r="4" fill="var(--accent-secondary)" />
      <circle cx="50" cy="15" r="4" fill="var(--accent-secondary)" />
      <circle cx="50" cy="85" r="4" fill="var(--accent-secondary)" />
    </svg>`,
    options: [
      { text: "无处不在的；普遍存在的", correct: true, detail: "Ubiquitous - 💡 像空气般到处都是" },
      { text: "极其罕见的", correct: false, detail: "Sparse - 💡 稀松散乱的存在" },
      { text: "局部的；区域性的", correct: false, detail: "Localized - 💡 局限在某一个小角落" },
      { text: "绝迹的；灭绝的", correct: false, detail: "Extinct - 💡 已经彻底消失的" }
    ]
  },
  {
    id: "a_vocab_3",
    word: "Detrimental",
    phonetic: "/ˌdet.rɪˈmen.təl/",
    pos: "adj.",
    meaning: "Causing harm or damage.",
    translation: "有害的；不利的",
    example: "Excessive screen time has a highly detrimental impact on sleep.",
    category: "Health",
    band: 7,
    memoryTip: "💡 联想记忆：detri- 词根表示“磨损、毁坏”，ment-名词，有磨损毁坏作用的“有害物”！",
    svgIcon: `<svg viewBox="0 0 100 100" class="bcz-svg-icon">
      <circle cx="50" cy="50" r="40" fill="none" stroke="var(--accent-danger)" stroke-width="4" />
      <line x1="25" y1="25" x2="75" y2="75" stroke="var(--accent-danger)" stroke-width="6" />
      <path d="M42 35 L58 35 M50 35 L50 55 M44 58 L56 58" fill="none" stroke="var(--accent-danger)" stroke-width="4" stroke-linecap="round" />
    </svg>`,
    options: [
      { text: "健康的；有益的", correct: false, detail: "Salubrious - 💡 对身体大有脾益的" },
      { text: "中立的；无害的", correct: false, detail: "Innocuous - 💡 温和且无毒的" },
      { text: "有害的；不利的", correct: true, detail: "Detrimental - 💡 带来实质损害的" },
      { text: "微弱的；不明显的", correct: false, detail: "Subtle - 💡 难以察觉的波动" }
    ]
  },
  {
    id: "a_vocab_4",
    word: "Foster",
    phonetic: "/ˈfɒs.tər/",
    pos: "v.",
    meaning: "To encourage the development of something.",
    translation: "培养；促进；抚育",
    example: "Interactive classroom activities foster collaborative learning.",
    category: "Education",
    band: 7,
    memoryTip: "💡 联想记忆：foster 读音像“扶持”，扶持学生，就是“培养”和“促进”！",
    svgIcon: `<svg viewBox="0 0 100 100" class="bcz-svg-icon">
      <path d="M50 25 C35 5 15 30 50 75 C85 30 65 5 50 25 Z" fill="none" stroke="var(--accent-danger)" stroke-width="4" />
      <path d="M50 75 L50 90 M30 85 L70 85" fill="none" stroke="var(--accent-primary)" stroke-width="4" stroke-linecap="round" />
    </svg>`,
    options: [
      { text: "扼杀；阻碍", correct: false, detail: "Stifle - 💡 掐断火苗，令人窒息" },
      { text: "培养；促进；抚育", correct: true, detail: "Foster - 💡 像扶持小苗一样培养" },
      { text: "放弃；遗弃", correct: false, detail: "Abandon - 💡 中途彻底放弃" },
      { text: "批判；谴责", correct: false, detail: "Denounce - 💡 公开斥责或揭发" }
    ]
  },
  {
    id: "a_vocab_5",
    word: "Exacerbate",
    phonetic: "/ɪɡˈzæs.ə.beɪt/",
    pos: "v.",
    meaning: "To make something that is already bad even worse.",
    translation: "加剧；使恶化",
    example: "Unplanned urbanization is likely to exacerbate local drainage issues.",
    category: "Environment",
    band: 7.5,
    memoryTip: "💡 联想记忆：ex- 加强，acerb- 词根表示“酸辣、刻薄”，变得越来越酸辣刻薄，情况“加剧恶化”！",
    svgIcon: `<svg viewBox="0 0 100 100" class="bcz-svg-icon">
      <path d="M15 80 L35 60 L50 70 L85 25" fill="none" stroke="var(--accent-danger)" stroke-width="4" stroke-linecap="round" />
      <path d="M85 25 L65 23 M85 25 L83 45" fill="none" stroke="var(--accent-danger)" stroke-width="4" stroke-linecap="round" />
      <line x1="15" y1="50" x2="85" y2="50" stroke="var(--border-color)" stroke-width="2" stroke-dasharray="4,4" />
    </svg>`,
    options: [
      { text: "好转；改善", correct: false, detail: "Ameliorate - 💡 使坏情况转好" },
      { text: "平静；缓和", correct: false, detail: "Alleviate - 💡 平复痛苦与紧张" },
      { text: "加剧；使恶化", correct: true, detail: "Exacerbate - 💡 伤口撒盐，雪上加霜" },
      { text: "预防；阻止", correct: false, detail: "Preclude - 💡 提前排除可能" }
    ]
  }
];

// --------------------------------------------------------------------------
// 3. IELTS HIGH-SCORE VOCABULARY (雅思冲刺词库 - Band 8.0 - 9.0)
// --------------------------------------------------------------------------
export const ieltsHighScoreVocab = [
  {
    id: "h_vocab_1",
    word: "Anachronistic",
    phonetic: "/əˌnæk.rəˈnɪs.tɪk/",
    pos: "adj.",
    meaning: "Existing in the wrong historical period; out of date.",
    translation: "时代错误的；落后于时代的",
    example: "Relying purely on rote-memorization is increasingly viewed as anachronistic.",
    category: "Society",
    band: 9,
    memoryTip: "💡 联想记忆：ana- 错误反向，chron- 词根时间（如 Chronicle 编年史），时间轴反了，即“时代错误”！",
    svgIcon: `<svg viewBox="0 0 100 100" class="bcz-svg-icon">
      <circle cx="50" cy="50" r="35" fill="none" stroke="var(--accent-primary)" stroke-width="4" />
      <line x1="50" y1="50" x2="50" y2="25" stroke="var(--accent-primary)" stroke-width="4" stroke-linecap="round" />
      <line x1="50" y1="50" x2="70" y2="60" stroke="var(--accent-danger)" stroke-width="4" stroke-linecap="round" />
      <path d="M25 50 A 25 25 0 0 1 75 50" fill="none" stroke="var(--accent-warning)" stroke-width="4" stroke-dasharray="4,4" />
    </svg>`,
    options: [
      { text: "时代错误的；落后于时代的", correct: true, detail: "Anachronistic - 💡 与时代格格不入的古董" },
      { text: "与时俱进的；现代的", correct: false, detail: "Contemporary - 💡 同属一个时代的潮流" },
      { text: "富有远见的；超前的", correct: false, detail: "Visionary - 💡 跨越时代，指明未来的路" },
      { text: "怀旧的；怀古的", correct: false, detail: "Nostalgic - 💡 留恋过去，伤怀旧日" }
    ]
  },
  {
    id: "h_vocab_2",
    word: "Acquiesce",
    phonetic: "/ˌæk.wiˈes/",
    pos: "v.",
    meaning: "To accept something reluctantly but without protest.",
    translation: "默许；勉强同意",
    example: "Local councils often acquiesce to large developers.",
    category: "Society",
    band: 9,
    memoryTip: "💡 联想记忆：ac- 去，quie- 安静，默默安静下来，虽然不愿意但也只能“默许同意”了！",
    svgIcon: `<svg viewBox="0 0 100 100" class="bcz-svg-icon">
      <path d="M20 40 Q50 20 80 40" fill="none" stroke="var(--text-secondary)" stroke-width="4" />
      <path d="M20 70 Q50 85 80 70" fill="none" stroke="var(--accent-secondary)" stroke-width="4" stroke-linecap="round" />
      <circle cx="50" cy="50" r="6" fill="var(--accent-secondary)" />
    </svg>`,
    options: [
      { text: "公开抗议；强烈反对", correct: false, detail: "Protest - 💡 游行呐喊，坚决抵制" },
      { text: "默许；勉强同意", correct: true, detail: "Acquiesce - 💡 虽不情愿，但默不作声地顺从" },
      { text: "积极倡导；极力推荐", correct: false, detail: "Advocate - 💡 摇旗呐喊，极力主张" },
      { text: "彻底澄清；洗脱罪名", correct: false, detail: "Vindicate - 💡 事实证明其清白无辜" }
    ]
  },
  {
    id: "h_vocab_3",
    word: "Procrastinate",
    phonetic: "/prəˈkræs.tɪ.neɪt/",
    pos: "v.",
    meaning: "To delay doing something until a later time.",
    translation: "拖延；延迟行动",
    example: "Academic procrastinators struggle with scheduled IELTS revision plans.",
    category: "Education",
    band: 8.5,
    memoryTip: "💡 联想记忆：pro- 向前投，crastin- 词根表示“明天”，总是把事情扔到明天做，这就是“拖延”！",
    svgIcon: `<svg viewBox="0 0 100 100" class="bcz-svg-icon">
      <circle cx="50" cy="50" r="38" fill="none" stroke="var(--accent-warning)" stroke-width="4" />
      <path d="M50 20 L50 50 L75 50" fill="none" stroke="var(--accent-warning)" stroke-width="4" stroke-linecap="round" />
      <path d="M20 80 L80 80" stroke="var(--accent-danger)" stroke-width="5" stroke-linecap="round" />
      <circle cx="20" cy="80" r="4" fill="var(--accent-danger)" />
      <circle cx="80" cy="80" r="4" fill="var(--accent-danger)" />
    </svg>`,
    options: [
      { text: "雷厉风行；立即执行", correct: false, detail: "Expedite - 💡 加速推进进程" },
      { text: "拖延；延迟行动", correct: true, detail: "Procrastinate - 💡 雅思新手最致命的明日复明日" },
      { text: "持之以恒；坚持不懈", correct: false, detail: "Persevere - 💡 迎难而上，咬牙坚持" },
      { text: "放弃抵抗；妥协屈服", correct: false, detail: "Succumb - 💡 终究向诱惑或压力低头" }
    ]
  },
  {
    id: "h_vocab_4",
    word: "Egalitarian",
    phonetic: "/ɪˌɡæl.ɪˈteə.ri.ən/",
    pos: "adj.",
    meaning: "Based on the principle that all people are equal.",
    translation: "平等主义的",
    example: "An egalitarian education system ensures equal opportunities for all.",
    category: "Society",
    band: 8.5,
    memoryTip: "💡 联想记忆：egal- 词根源自 equal（平等），itarian- 主义的，崇尚人人均等的“平等主义”！",
    svgIcon: `<svg viewBox="0 0 100 100" class="bcz-svg-icon">
      <line x1="20" y1="50" x2="80" y2="50" stroke="var(--accent-success)" stroke-width="6" stroke-linecap="round" />
      <line x1="20" y1="65" x2="80" y2="65" stroke="var(--accent-success)" stroke-width="6" stroke-linecap="round" />
      <circle cx="50" cy="30" r="10" fill="none" stroke="var(--accent-success)" stroke-width="4" />
    </svg>`,
    options: [
      { text: "平等主义的", correct: true, detail: "Egalitarian - 💡 追求教育资源绝对均等分配" },
      { text: "精英主义的；特权的", correct: false, detail: "Elitist - 💡 少数金字塔尖享有特权" },
      { text: "威权主义的；独裁的", correct: false, detail: "Authoritarian - 💡 强权压制，绝对服从命令" },
      { text: "自由放任的", correct: false, detail: "Anarchic - 💡 无序无政府的绝对自由状态" }
    ]
  },
  {
    id: "h_vocab_5",
    word: "Paradigm",
    phonetic: "/ˈpær.ə.daɪm/",
    pos: "n.",
    meaning: "A typical example or pattern of something; a model.",
    translation: "范式；典范；典型样板",
    example: "The shift toward remote learning represents a major educational paradigm change.",
    category: "Education",
    band: 8,
    memoryTip: "💡 联想记忆：para- 平行侧边，digm- 显示，平列展示的参考标准，这就是“范式典范”！",
    svgIcon: `<svg viewBox="0 0 100 100" class="bcz-svg-icon">
      <rect x="20" y="20" width="60" height="60" rx="10" fill="none" stroke="var(--accent-secondary)" stroke-width="4" />
      <circle cx="38" cy="38" r="6" fill="var(--accent-secondary)" />
      <circle cx="62" cy="38" r="6" fill="var(--accent-secondary)" />
      <circle cx="38" cy="62" r="6" fill="var(--accent-secondary)" />
      <circle cx="62" cy="62" r="6" fill="var(--accent-secondary)" />
      <line x1="50" y1="20" x2="50" y2="80" stroke="var(--accent-secondary)" stroke-width="2" stroke-dasharray="4,4" />
    </svg>`,
    options: [
      { text: "反例；异类", correct: false, detail: "Anomaly - 💡 偏离轨道的异常反例" },
      { text: "范式；典范；典型样板", correct: true, detail: "Paradigm - 💡 成为行业公认的基础框架和参照物" },
      { text: "预言；臆测", correct: false, detail: "Conjecture - 💡 缺乏凭据的主观猜测" },
      { text: "副产品；衍生物", correct: false, detail: "Byproduct - 💡 主干流程意外带来的附加物" }
    ]
  }
];

// Fallback legacy array so that any other scripts importing ieltsVocabulary do not break.
export const ieltsVocabulary = [...ieltsFoundationVocab, ...ieltsAdvancedVocab, ...ieltsHighScoreVocab];

// --------------------------------------------------------------------------
// 4. IELTS MOCK PRACTICE EXAMS (听、读、写、说真题素材库)
// --------------------------------------------------------------------------
export const ieltsMockExams = {
  reading: {
    title: "IELTS Reading Academic: The Revolution of Precision Agriculture",
    duration: 1200, // 20 minutes for a single passage simulation
    passage: `
      <h2>THE REVOLUTION OF PRECISION AGRICULTURE</h2>
      
      <p><strong>A.</strong> The concept of farming has remained largely unchanged for millennia: seeds are sown, crops are watered, and harvests are gathered. However, the global agricultural sector is currently undergoing a structural transformation driven by digital technology. This shift, widely referred to as 'precision agriculture,' integrates satellite imagery, sensor networks, and robotic machinery to optimize crop yields and reduce resource waste. By transitioning from a blanket management style to a highly customized, site-specific treatment protocol, farmers can now monitor individual plants and manage micro-climates within a single field.</p>
      
      <p><strong>B.</strong> At the heart of this technological revolution is the Internet of Things (IoT). Microscopic soil sensors can now measure soil chemistry, temperature, and moisture levels in real time. These data points are instantly uploaded via cellular networks to cloud-based algorithms, which compute the exact volume of water and fertilizer required for each segment of land. Consequently, water wastage has plummeted by up to 40% in experimental farms. Furthermore, automated tractors guided by global positioning systems (GPS) can plant rows of seeds with sub-centimeter accuracy, preventing spatial overlapping and maximizing the arable surface area.</p>
      
      <p><strong>C.</strong> While the environmental advantages are obvious, the financial barriers to entry represent a substantial hurdle for smallholder farmers. The capital required to equip a medium-sized farm with advanced autonomous drones, soil monitoring arrays, and analytical software licenses can run into hundreds of thousands of dollars. Agronomists warn that without government subsidies or low-interest cooperative loans, precision agriculture could widen the socioeconomic divide between wealthy industrial agricultural firms and struggling family-owned smallholders, particularly in developing economies.</p>
      
      <p><strong>D.</strong> Looking forward, the marriage of artificial intelligence and agricultural robotics is set to deepen. Engineers are currently prototyping autonomous weeding robots that utilize advanced machine-learning vision systems to distinguish between weed foliage and cash crop sprouts in milliseconds. Once identified, the weeds are targeted and destroyed using concentrated micro-doses of organic herbicides or thermal lasers. This level of automated precision virtually eliminates the need for broadcasting synthetic chemical pesticides across massive fields, thus safeguarding neighboring ecosystems and maintaining the integrity of local water tables.</p>
    `,
    questions: [
      {
        id: "r_q1",
        type: "headings",
        instruction: "Paragraphs A-D are lettered. Select the most suitable heading for each paragraph from the list of headings below.",
        options: [
          "i. Financial implications and the risk of inequality",
          "ii. Future technologies and synthetic chemical reduction",
          "iii. The historical stagnation of farming practices",
          "iv. Technical mechanisms of precision soil and water monitoring",
          "v. A broad conceptual overview of precision agriculture"
        ],
        data: [
          { label: "Paragraph A", answer: "v. A broad conceptual overview of precision agriculture" },
          { label: "Paragraph B", answer: "iv. Technical mechanisms of precision soil and water monitoring" },
          { label: "Paragraph C", answer: "i. Financial implications and the risk of inequality" },
          { label: "Paragraph D", answer: "ii. Future technologies and synthetic chemical reduction" }
        ]
      },
      {
        id: "r_q2",
        type: "tfng",
        instruction: "Do the following statements agree with the information given in the Reading Passage? Choose TRUE, FALSE, or NOT GIVEN.",
        questions: [
          {
            num: 5,
            text: "Precision farming allows for highly customized treatments within a single field.",
            answer: "TRUE",
            explanation: "Paragraph A states: 'By transitioning from a blanket management style to a highly customized, site-specific treatment protocol, farmers can now monitor individual plants...'"
          },
          {
            num: 6,
            text: "Global positioning systems (GPS) are too expensive to be integrated into standard tractors.",
            answer: "NOT GIVEN",
            explanation: "Paragraph B mentions GPS-guided tractors and Paragraph C mentions financial barriers generally, but the passage never states whether GPS specifically is 'too expensive' for standard tractors."
          },
          {
            num: 7,
            text: "Autonomous weeding robots rely on pre-programmed coordinates rather than real-time visual recognition.",
            answer: "FALSE",
            explanation: "Paragraph D states that the weeding robots 'utilize advanced machine-learning vision systems to distinguish between weed foliage and cash crop sprouts in milliseconds' rather than pre-programmed coordinates."
          }
        ]
      },
      {
        id: "r_q3",
        type: "fill_blanks",
        instruction: "Complete the sentences below. Write NO MORE THAN TWO WORDS from the passage for each answer.",
        questions: [
          {
            num: 8,
            text: "By using soil sensors to transmit data, experimental farms recorded up to 40% reduction in ___________.",
            answer: "water wastage",
            explanation: "Paragraph B states: 'Consequently, water wastage has plummeted by up to 40% in experimental farms.'"
          },
          {
            num: 9,
            text: "Agronomists caution that precision agriculture might expand the ___________ unless policy makers offer financial support.",
            answer: "socioeconomic divide",
            explanation: "Paragraph C states: '...precision agriculture could widen the socioeconomic divide between wealthy industrial agricultural firms and struggling family-owned smallholders...'"
          },
          {
            num: 10,
            text: "Future robotic weed-clearers will utilize thermal lasers or selective doses of ___________ to destroy weeds.",
            answer: "organic herbicides",
            explanation: "Paragraph D states: '...the weeds are targeted and destroyed using concentrated micro-doses of organic herbicides or thermal lasers.'"
          }
        ]
      }
    ]
  },
  listening: {
    title: "IELTS Listening Academic: Academic Lecture on Renewable Infrastructure",
    duration: 900, // 15 minutes simulation
    script: `
      Welcome back, everyone. Today we are exploring the planning dynamics of renewable energy grids. 
      To understand this, we must look at a case study in the northern city of Oakhaven. 
      In 2024, the municipal council of Oakhaven contracted a development firm called Vertex Power Solutions—that's V-E-R-T-E-X Solutions—to reconstruct their downtown power grid.
      
      Now, the project lead was Dr. Marcus Sterling. He spearheaded the project and wanted to address the issue of energy storage. 
      The primary obstacle was Oakhaven's highly unpredictable wind patterns. On gusty days, turbines spun rapidly, creating a massive energy surplus, whereas in calm winter months, output dropped to near zero.
      
      To counter this, Dr. Sterling's team did not rely on standard lithium batteries, which have short lifespans and heavy recycling penalties. 
      Instead, they pioneered a liquid metal battery system housed in an underground warehouse located next to the old railway terminal. This location was perfect because it allowed easy delivery of materials.
      
      By June 2025, the facility was fully operational, achieving an average round-trip storage efficiency of 87%. 
      This exceeded the council's baseline expectation of 80% and successfully stabilized Oakhaven's electricity grid. 
      The capital outlay was high, roughly 4.2 million dollars, but the long-term benefits are projected to offset this initial expense within six years.
    `,
    questions: [
      {
        id: "l_q1",
        type: "fill_blanks",
        instruction: "Complete the notes below. Write NO MORE THAN TWO WORDS AND/OR A NUMBER for each answer.",
        questions: [
          {
            num: 1,
            label: "Oakhaven Grid Project Details",
            text: "Name of contracting firm: ___________ Solutions",
            answer: "Vertex Solutions",
            explanation: "The transcript says: 'the municipal council of Oakhaven contracted a development firm called Vertex Power Solutions—that's V-E-R-T-E-X Solutions'"
          },
          {
            num: 2,
            label: "Project Leadership",
            text: "Lead scientist on the project: Dr. Marcus ___________",
            answer: "Sterling",
            explanation: "The transcript says: 'Now, the project lead was Dr. Marcus Sterling.'"
          },
          {
            num: 3,
            label: "Technical Solutions",
            text: "Sterling opted to construct a ___________ battery system.",
            answer: "liquid metal",
            explanation: "The transcript says: 'Instead, they pioneered a liquid metal battery system...'"
          },
          {
            num: 4,
            label: "Location Details",
            text: "The storage facility is located adjacent to the ___________.",
            answer: "old railway terminal",
            explanation: "The transcript says: 'housed in an underground warehouse located next to the old railway terminal.'"
          },
          {
            num: 5,
            label: "Performance Metrics",
            text: "Calculated round-trip storage efficiency was established at ___________.",
            answer: "87%",
            explanation: "The transcript says: 'achieving an average round-trip storage efficiency of 87%.'"
          }
        ]
      },
      {
        id: "l_q2",
        type: "multiple_choice",
        instruction: "Choose the correct letter, A, B, or C.",
        questions: [
          {
            num: 6,
            text: "What was the main reason Oakhaven suffered from grid instability before the upgrade?",
            options: [
              "A. Heavy consumer electricity demands in the industrial zone",
              "B. Unpredictable wind currents and seasonal turbine fluctuations",
              "C. Technical faults in the overhead transmission lines"
            ],
            answer: "B",
            explanation: "The transcript mentions: 'The primary obstacle was Oakhaven's highly unpredictable wind patterns... creating a massive energy surplus, whereas in calm winter months, output dropped to near zero.'"
          },
          {
            num: 7,
            text: "Why did Dr. Marcus Sterling reject lithium battery systems?",
            options: [
              "A. They are dangerous when installed underground.",
              "B. They suffer from high acquisition costs in northern climates.",
              "C. They suffer from limited operational lifetimes and environmental recycling costs."
            ],
            answer: "C",
            explanation: "The transcript states: 'did not rely on standard lithium batteries, which have short lifespans and heavy recycling penalties.'"
          },
          {
            num: 8,
            text: "What was the total capital expenditure of the storage grid project?",
            options: [
              "A. 4.2 million dollars",
              "B. 8.7 million dollars",
              "C. 6.0 million dollars"
            ],
            answer: "A",
            explanation: "The transcript states: 'The capital outlay was high, roughly 4.2 million dollars...'"
          }
        ]
      }
    ]
  },
  writing: {
    title: "IELTS Writing Academic: Task 2 Essay Practice",
    prompts: [
      {
        id: "w_p1",
        title: "Technology & Education",
        prompt: "Some people believe that artificial intelligence will eventually replace human teachers in the classroom. To what extent do you agree or disagree?",
        minWords: 250,
        structure: [
          {
            section: "Introduction (30-50 words)",
            advice: "Hook, paraphrase the prompt, and clearly state your thesis (e.g., completely disagree, agree, or partial agreement)."
          },
          {
            section: "Body Paragraph 1 (80-100 words)",
            advice: "Discuss the advantages of AI (data processing, personalizing learning speeds) but highlight its mechanical limitations."
          },
          {
            section: "Body Paragraph 2 (80-100 words)",
            advice: "Highlight the indispensable qualities of human teachers: emotional intelligence, moral mentoring, motivational support, and interactive guidance."
          },
          {
            section: "Conclusion (30-40 words)",
            advice: "Summarize major points and restate your final position, asserting that AI will remain a supplement rather than a complete replacement."
          }
        ],
        modelEssay: `It is widely argued that the rapid evolution of artificial intelligence will inevitably culminate in the total replacement of human educators. Although AI systems possess unmatched capacity for processing information, I completely disagree with the notion that machines can fully substitute human teachers, as education encompasses emotional and interpersonal aspects that algorithms cannot replicate.

On the one hand, AI tools are undeniably superior in performing technical pedagogical duties. Algorithms can analyze a student's past academic data in milliseconds to draft highly personalized learning pathways, catering perfectly to their individual strengths and weaknesses. For instance, intelligent tutoring systems can adjust vocabulary quizzes dynamically to suit a learner's exact level, minimizing cognitive fatigue. However, these applications are inherently limited to transactional instruction and lack the ability to comprehend the underlying frustrations or mental blocks of a student.

On the other hand, the primary role of a teacher extends far beyond the mere transmission of facts; it relies on emotional intelligence, moral mentorship, and motivational encouragement. Humans are uniquely equipped with empathy, enabling them to recognize subtle behavioral shifts in children who may be struggling with personal issues or low self-esteem. A human teacher can offer reassuring praise or alter their tone of voice to foster a supportive and warm classroom climate. By contrast, a robotic interface is incapable of genuine emotional connection, meaning it cannot inspire students or guide their moral and social development.

In conclusion, although artificial intelligence will undoubtedly revolutionize education by automating administrative chores and customized practice, the human touch remains irreplaceable. Because teaching is fundamentally a social enterprise dependent on emotional intelligence, human educators will always remain the cornerstone of the classroom.`,
        vocabularyHighlights: [
          { phrase: "culminate in", explanation: "Reach a climax or point of highest development (Band 8+)." },
          { phrase: "pedagogical duties", explanation: "Relating to teaching or education methods (Band 8+)." },
          { phrase: "cognitive fatigue", explanation: "Mental tiredness from intensive reasoning tasks (Band 7+)." },
          { phrase: "transactional instruction", explanation: "Instruction focused solely on exchanging information (Band 9)." },
          { phrase: "moral mentorship", explanation: "Guiding the ethical and character development of a person (Band 8+)." }
        ]
      }
    ]
  },
  speaking: {
    title: "IELTS Speaking Academic: Part 2 Cue Card Simulator",
    cueCards: [
      {
        id: "s_c1",
        title: "A Memorable Journey",
        prompt: `
          Describe a journey you took that you remember well.
          You should say:
          - Where you went
          - How you travelled there
          - Who you went with
          - And explain why this journey was so memorable to you.
        `,
        modelAnswer: `
          "I would like to describe a highly memorable journey I embarked on two years ago, when I traveled to the remote mountainous region of Yunnan, located in southwestern China. I went there with three of my closest university peers immediately after our graduation examinations. 

          To reach our destination, we opted for an overnight sleeper train rather than a standard commercial flight. Although the rail journey spanned nearly fifteen hours, it was exceptionally charming, allowing us to witness the progressive transition of the landscape from busy urban high-rises to pristine, mist-shrouded green terraces. Once we arrived at the base station, we hired an off-road utility vehicle to navigate the winding, gravel paths up to a secluded ethnic minority hamlet.

          This journey remains deeply etched in my memory for several reasons. Firstly, the geographical beauty of the region was absolutely breathtaking; the steep, terraced rice paddies seemed to cascade down the mountainside like giant emerald steps. Secondly, it was our final trip together as a cohesive student group before we dispersed into our respective professional careers. The long, deep conversations we had under the clear, star-studded sky fostered a profound sense of camaraderie. Ultimately, this voyage was not merely an aesthetic escape, but a symbolic rite of passage that marked the transition into our adult lives."
        `,
        analysis: [
          { bandCriteria: "Fluency & Coherence", text: "The candidate utilizes logical discourse markers ('I would like to describe...', 'To reach our...', 'Ultimately...') to transition smoothly without long hesitations." },
          { bandCriteria: "Lexical Resource", text: "Advanced collocations like 'embarked on', 'pristine, mist-shrouded', 'deeply etched in my memory', and 'symbolic rite of passage' raise the vocabulary score to a solid Band 8.5+." },
          { bandCriteria: "Grammatical Range", text: "Uses complex structures such as relative clauses ('journey I embarked on...', 'who were...') and adverbial clauses ('Although the rail journey...')." }
        ]
      }
    ]
  },
  grammar: {
    title: "IELTS Advanced Grammar Revision",
    guides: [
      {
        id: "g_1",
        title: "Negative Inversion (倒装句)",
        description: "Moving a negative adverb or adverbial phrase to the beginning of the sentence for dramatic emphasis. This is highly valued in IELTS Writing and Speaking as a complex structure.",
        formula: "Negative Adverb + Auxiliary Verb (do/does/did/has/have/is) + Subject + Main Verb",
        commonPhrases: ["Not only... but also", "Seldom", "Rarely", "Hardly... when", "Under no circumstances", "On no account"],
        example: "Not only do electric cars reduce carbon emissions, but they also cut down urban noise pollution.",
        quiz: [
          {
            question: "Choose the correct inverted sentence for: 'People rarely witness such levels of ecological destruction.'",
            options: [
              "A. Rarely people witness such levels of ecological destruction.",
              "B. Rarely do people witness such levels of ecological destruction.",
              "C. Rarely people do witness such levels of ecological destruction."
            ],
            answer: "B",
            explanation: "Inversion requires the auxiliary verb 'do' to precede the subject 'people' when the negative adverb 'Rarely' starts the sentence."
          }
        ]
      },
      {
        id: "g_2",
        title: "Cleft Sentences (强调句/分裂句)",
        description: "Splitting a sentence into two parts to highlight a specific element (like the subject, object, or reason) that is the core point.",
        formula: "It + is/was + [emphasized element] + that/who + [rest of the sentence]",
        example: "It is the lack of public funding, rather than low motivation, that hampers educational reforms.",
        quiz: [
          {
            question: "Convert this sentence to an 'It-cleft' sentence: 'Rapid industrialization caused this ecological crisis.'",
            options: [
              "A. Rapid industrialization was it that caused this ecological crisis.",
              "B. It was rapid industrialization that caused this ecological crisis.",
              "C. It caused this ecological crisis because of rapid industrialization."
            ],
            answer: "B",
            explanation: "The formula 'It was + [rapid industrialization] + that + [caused...]' correctly emphasizes the subject."
          }
        ]
      }
    ]
  }
};

// --------------------------------------------------------------------------
// 5. RIGOROUS PLACEMENT / DIAGNOSTIC ASSESSMENT DATA
// --------------------------------------------------------------------------
export const ieltsPlacementTest = {
  duration: 600, // 10 minutes diagnostic
  questions: [
    {
      id: "p_l1",
      section: "Listening (听力评估)",
      type: "audio_transcription",
      audioSimText: "The academic conference was rescheduled to the fourth of September.",
      question: "🎧 点击下方语音按钮听取录音，并写出您听到的会议重新安排的具体日期 (请用英文书写日期，例如 '1st of October' 或 'first of October'):",
      tip: "提示：注意序数词拼写和介词搭配。",
      answer: "fourth of September",
      alternatives: ["4th of September", "September the fourth", "September the 4th"]
    },
    {
      id: "p_l2",
      section: "Listening (听力评估)",
      type: "multiple_choice",
      audioSimText: "Due to solar storms, the satellite telemetry data fluctuated periodically.",
      question: "🎧 听取录音，选择 satellite telemetry data 发生周期性波动的原因 (What caused the data fluctuation?):",
      options: [
        "A. Technical faults in the ground radar receivers",
        "B. Solar storms disrupting cosmic telemetry",
        "C. Fluctuations in localized wind currents"
      ],
      answer: "B"
    },
    {
      id: "p_r1",
      section: "Reading (阅读评估)",
      type: "multiple_choice",
      passage: "The rapid dispersal of synthetic microfibers into marine food webs has long eluded chemical monitoring. These tiny synthetic filaments, originating mostly from laundered domestic apparel, pass undetected through wastewater filtration grids, eventually accumulating in the tissues of key filter-feeding organisms.",
      question: "📖 阅读上方学术段落，指出 synthetic microfibers (合成微纤维) 是如何进入海洋食物网的 (How do microfibers enter the food webs?):",
      options: [
        "A. They are directly discharged by cruise ships in deep waters.",
        "B. They bypass municipal filtration networks after clothes washing.",
        "C. They are synthesized naturally by filter-feeding marine organisms."
      ],
      answer: "B"
    },
    {
      id: "p_r2",
      section: "Reading (阅读评估)",
      type: "multiple_choice",
      passage: "In tertiary education, the implementation of peer-evaluation arrays often meets institutional skepticism. Faculty members argue that novices lack the rubrics calibration necessary to score colleagues fairly, whereas proponents assert that evaluating peers enhances the evaluator's own analytical skills.",
      question: "📖 阅读上方学术段落，指出反对者 (Faculty members) 质疑同伴互评的主要原因是什么 (Why are skeptics concerned?):",
      options: [
        "A. It takes too much classroom time to calibrate scores.",
        "B. Students are biased toward close friends.",
        "C. Students lack the training/standards to grade peers fairly."
      ],
      answer: "C"
    },
    {
      id: "p_g1",
      section: "Grammar (语法评估)",
      type: "multiple_choice",
      question: "✍️ 选择正确且符合学术高分标准的倒装句 (Choose the correct inverted sentence):",
      options: [
        "A. Seldom the administration has encountered such strong student resistance.",
        "B. Seldom has the administration encountered such strong student resistance.",
        "C. Seldom the administration encountered did such strong student resistance."
      ],
      answer: "B"
    },
    {
      id: "p_g2",
      section: "Grammar (语法评估)",
      type: "multiple_choice",
      question: "✍️ 将下列句子改写为强调分裂句，选择最完美的一项 (Select the correct cleft sentence for: 'Inadequate public funding, rather than low motivation, limits educational reforms.'):",
      options: [
        "A. It is inadequate public funding, rather than low motivation, that limits educational reforms.",
        "B. Educational reforms was limited by inadequate public funding not low motivation.",
        "C. What limited educational reforms it was rather than low motivation but inadequate public funding."
      ],
      answer: "A"
    },
    {
      id: "p_w1",
      section: "Writing (写作能力诊断评估)",
      type: "writing_diagnostic",
      question: "✍️ 诊断写作任务 (Task 2 Mini Essay): 请围绕以下雅思考生高频写作话题，撰写一段 50 - 100 字左右的论点陈述 (请使用英语作答，系统将分析您的学术连词和句式多样性):",
      topic: "Prompt: Some people believe that mobile phones should be completely banned in primary schools. To what extent do you agree or disagree?",
      targetWords: "50-100 words"
    }
  ],
  // Diagnostic scoring dictionaries
  academicLinkers: [
    "however", "therefore", "moreover", "furthermore", "consequently", "nevertheless", 
    "on the other hand", "in contrast", "as a result", "in addition", "thus", "hence", "conversely"
  ],
  complexSentences: [
    "although", "even though", "because", "since", "while", "whereas", "which", "that", "who", "whom",
    "if", "unless", "provided that", "had the", "should you", "were to", "not only", "but also", "it is"
  ]
};
