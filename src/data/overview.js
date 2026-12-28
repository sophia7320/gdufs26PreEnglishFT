export const examInfo = {
  format: '闭卷笔试',
  duration: '90 分钟',
  total: 100,
  weight: '占总成绩 40%',
  timePlan: '客观题约 30 分钟 · 写作约 60 分钟',
  note: '先完成客观题，再写两篇作文；写作优先保证切题、结构完整、字数充分。',
};

export const questionTypes = [
  {
    id: 'tf',
    name: '判断题',
    count: '10 题',
    per: '1 分 / 题',
    score: 10,
    desc: '判断正误（T / F），覆盖基础知识与高频文化误区。写 T / F，不打勾叉。',
    trick: '底层概念要熟：九＝帝王数字、墙不承重、清明按阳历。',
    href: '#/practice/tf',
    tone: 'jade',
  },
  {
    id: 'mc',
    name: '单项选择',
    count: '15 题',
    per: '2 分 / 题',
    score: 30,
    desc: '四选一，选最优；题干和选项较长，考查文化与术语的准确理解。',
    trick: '圈出 NOT / conflicts / needs correction；只选一个，不写成多选。',
    href: '#/practice/mc',
    tone: 'indigo',
  },
  {
    id: 'cloze',
    name: '选词填空',
    count: '10 空',
    per: '1 分 / 空',
    score: 10,
    desc: '12 个词库选 10 空，填字母；原词填字母，不改词形。',
    trick: '词来自课文黑体与专名，可能跨单元混合主题。',
    href: '#/practice/cloze',
    tone: 'gold',
  },
  {
    id: 'writing',
    name: '写作题',
    count: '三选二',
    per: '25 分 / 篇',
    score: 50,
    desc: '题目一介绍文化现象（120–150 词）；题目二跨文化对比或思辨论述（150–180 词）。',
    trick: '把 2–3 个小问整合成一篇「总—分—总」小作文，得分更高。',
    href: '#/writing',
    tone: 'cinnabar',
  },
];

export const scope = [
  {
    unit: '2',
    title: '中国饮食文化',
    required: 'Text A / B / C 全考',
    boundary: '—',
    priority: 3,
    priorityLabel: '第三优先级',
  },
  {
    unit: '5',
    title: '中国建筑与园林',
    required: 'Text A / B / C 全考',
    boundary: '—',
    priority: 1,
    priorityLabel: '第一优先级',
  },
  {
    unit: '7',
    title: '中国传统节日',
    required: '只考 Text A',
    boundary: 'Text B 民俗、Text C 送礼、Text D 春晚不考',
    priority: 2,
    priorityLabel: '第二优先级',
  },
  {
    unit: '9',
    title: '中国绘画与书法',
    required: 'Text A 绘画 / Text B 书法',
    boundary: 'Text C 文房四宝不考',
    priority: 2,
    priorityLabel: '第二优先级',
  },
  {
    unit: '12',
    title: '中国哲学',
    required: 'Text A 儒家 / Text B 道家（一）',
    boundary: 'Text C 庄子、Text D 墨子、Text E 韩非不考',
    priority: 1,
    priorityLabel: '第一优先级',
  },
  {
    unit: '11',
    title: '中医',
    required: '作文例证背景',
    boundary: '客观题不单独考，不列入必背篇目',
    priority: 4,
    priorityLabel: '写作例证',
  },
];

export const priorityNote = [
  { rank: 1, label: '第一优先级', units: ['5', '12'], text: '全书最难、考点最密；作文最高频区。先啃硬骨头。' },
  { rank: 2, label: '第二优先级', units: ['7', '9'], text: '双历法与节俗、书画象征与七体演变，选择题配对主场。' },
  { rank: 3, label: '第三优先级', units: ['2'], text: '较易掌握，重写作词汇：灵活性、适应性、饮食与礼。' },
  { rank: 4, label: '写作例证', units: ['11'], text: '不做客观题，只作思辨素材：医者仁心 + 阴阳平衡，一例双用。' },
];

export const reintroduce = [
  '先看《复习总纲》与录音整理，明确题型、范围与分值。',
  '按优先级逐单元过中文背景、必考词、出题示例和记忆钩子。',
  '对照课文全文与逐句译文，做每篇中英自测，理解出题原句。',
  '背高频词、核心术语与 CET-4+ 词汇；用闪卡反复筛出错词。',
  '用判断题、单选、选词填空专项训练，再对照答案解析。',
  '整理 10 篇写作范文：三类节日素材 + 儒道/阴阳思辨素材。',
  '考前只看：12 组易错、5 单元速记清单、古文名言与考场提醒。',
];

export const scopeNote = {
  title: '范围口径：以最新书面复习资料为准',
  body: '录音提到「11 篇必读课文」并强调哲学与节日是重点；最新书面资料（复习资料与期末备考手册）把必考范围收敛为 Unit 2、5、7A、9A/B、12A/B，Unit 11 只作写作例证。冲突处以书面资料为准。',
  conflict: '资料内部个别细节有不同表述（如现代宴席主宾在左/右、中秋与秋分是否固定重合）。本网站优先采用分单元核心知识与考前速记的口径；遇到歧义，以老师最终口径与教材原文为准。',
};

export const examRules = [
  { title: '判断题', icon: 'check', items: ['写 T 或 F，不要打勾叉。', '多为复习后的常识判断，不考过细枝节，但底层知识要熟。'] },
  { title: '单项选择', icon: 'list', items: ['四选一，题干与选项普遍较长，需熟悉课文内容。', '先圈出 NOT / conflicts / needs correction 等关键词。'] },
  { title: '选词填空', icon: 'fill', items: ['12 词选 10 空，只填字母；不需要加 -s / -ing。', '词来自课文黑体与专名，可能出现跨单元混合主题。'] },
  { title: '主观题', icon: 'pen', items: ['三选二（部分卷面写作提示为选两道），每篇 25 分。', '含 2–3 个小问时，整合成一个整体观点写成小作文，不逐问分开答。', '至少 150–200 词；先保证切题、结构完整，再追求句式变化。'] },
  { title: '时间分配', icon: 'clock', items: ['先完成客观题，再写作文；客观题约 30 分钟，写作约 60 分钟。', '开考前核对考场与时间；手写卷面保持字迹清晰、段落分明。'] },
];

export const writingPreparation = [
  { title: '素材 A · 节日价值', body: '选一个节日（春节、清明、端午、中秋等）和一个核心价值（团圆、孝道、纪念先贤、家庭和谐），准备一篇可套用的小文章。' },
  { title: '素材 B · 哲学理念', body: '选儒家或道家一个理念（中庸、仁礼、无为、顺其自然等），结合现代生活例子准备素材。' },
];

export const planStages = [
  {
    id: 'units',
    num: '01',
    title: '搭建知识骨架',
    time: '2–3 天',
    desc: '按优先级过六个单元：先中文背景，再核心术语，最后用「出题示例」和自测检验。',
    href: '#/unit/5',
    links: [
      { label: 'Unit 5 建筑与园林', href: '#/unit/5' },
      { label: 'Unit 12 中国哲学', href: '#/unit/12' },
      { label: '全部知识单元', href: '#/units' },
    ],
    tip: '第一优先级 Unit 5、12 先啃；Unit 11 只看写作例证。',
  },
  {
    id: 'vocab',
    num: '02',
    title: '攻克词汇与搭配',
    time: '2–3 天',
    desc: '核心术语管选择题，高频搭配管选词填空，CET-4+ 词汇补足 Text A/B 阅读。',
    href: '#/flashcards',
    links: [
      { label: '高频词闪卡', href: '#/flashcards?deck=high' },
      { label: '60 词搭配总表', href: '#/vocab?tab=high' },
      { label: 'CET-4+ 165 词', href: '#/vocab?tab=cet4' },
    ],
    tip: '用闪卡筛出错词，只背「不认识」的那一摞。',
  },
  {
    id: 'reading',
    num: '03',
    title: '回归课文全文',
    time: '2 天',
    desc: '11 篇课文的英文全文、逐行双语与中英自测，重点看每篇的细节与课后判断原句。',
    href: '#/reading',
    links: [
      { label: '课文精读总览', href: '#/reading' },
      { label: 'Unit 5A 古建筑', href: '#/reading/5A' },
      { label: 'Unit 12A 儒家', href: '#/reading/12A' },
    ],
    tip: '先读中文顺懂逻辑，再回头认英文原句。',
  },
  {
    id: 'practice',
    num: '04',
    title: '客观题实战',
    time: '2–3 天',
    desc: '判断 50 + 单选 75 + 选词 12 篇，再加甲/乙两套限时模拟卷。',
    href: '#/practice',
    links: [
      { label: '判断题专项', href: '#/practice/tf' },
      { label: '单项选择专项', href: '#/practice/mc' },
      { label: '选词填空专项', href: '#/practice/cloze' },
    ],
    tip: '错题看解析后回到对应单元，把「为什么错」补上。',
  },
  {
    id: 'writing',
    num: '05',
    title: '写作工坊',
    time: '2–3 天',
    desc: '背 10 篇范文的可迁移段落，掌握两种结构、对比矩阵和现场改题句式。',
    href: '#/writing',
    links: [
      { label: '范文总览', href: '#/writing' },
      { label: '躺平与无为', href: '#/writing/01' },
      { label: '五味调和与中庸', href: '#/writing/02' },
      { label: '写作素材矩阵', href: '#/writing?to=matrix' },
    ],
    tip: '重点准备「一个节日价值 + 一个哲学理念」两类素材。',
  },
  {
    id: 'final',
    num: '06',
    title: '考前最后一眼',
    time: '考前 1 天',
    desc: '只看最容易写反的 12 组、5 个单元速记清单、古话俗语与考场提醒。',
    href: '#/quick',
    links: [
      { label: '考前速记', href: '#/quick' },
      { label: '12 组易错', href: '#/quick?to=pitfalls' },
      { label: '古话与名言', href: '#/quick?to=classics' },
    ],
    tip: '不再开新题；把已经会的写对，就是提分。',
  },
];

export const writingGuide = [
  {
    title: '题目一：介绍一种文化现象',
    words: '120–150 词',
    steps: [
      '定义／定位：一句话说明它是什么，相当于什么。',
      '细节：时间、地点、食物、习俗、代表物件或关键特征，选 2–3 个。',
      '意义：它体现的价值观（家庭、和谐、平衡、修身、秩序）。',
      '收束：一句总结，不用空泛口号。',
    ],
  },
  {
    title: '题目二：对比／思辨',
    words: '150–180 词',
    steps: [
      '立场：先说明二者互补／并存，不是简单对立。',
      '对比维度：习俗、食物、价值；或秩序／自然、对称／不对称。',
      '例证：至少两个不同单元的例子，每个例子都回扣论点。',
      '结论：回到「平衡／和谐／互补」，避免只列事实。',
    ],
  },
];

export const writingExpressions = {
  opening: '___ is a distinctive part of Chinese culture.',
  body: [
    'food is also medicine',
    'emphasis on the horizontal',
    'shun symmetry',
    'unity of Heaven and man',
    'Ren and Li',
    'wuwei',
    'art is not to repeat, but to create',
  ],
  ending: 'It shows a balance between… and… / This is why it still shapes the way Chinese people live today.',
};

export const planTips = [
  '先难后易：Unit 5 与 Unit 12 值得投入最多时间。',
  '输出倒逼输入：每读完一个单元，用「自测」和题库检查，而不是反复划线。',
  '写作优先保证切题和完整：哪怕句子简单，也要有立场、例证、回扣。',
  '考前不贪多：12 组易错 + 5 页速记，反复看到能条件反射。',
];
