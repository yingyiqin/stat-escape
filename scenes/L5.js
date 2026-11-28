/* 第 5 关 · 两独立样本 t 检验（核心决策点 F5） */
window.SCENES = window.SCENES || {};
window.SCENES.L5 = {
  sceneId:'L5', index:5,
  title:'第 5 关 · 两种疗法的对决',
  chapter:'教材第 7 章第 3、4、5 节',
  kp:'两独立样本 t 检验', kpKey:'t3', weight:0.12,
  bg:'lab', art:'fax',
  recap:{
    default:'联合疗法治疗 24 小时体温平均下降 1.24℃（配对 t，P<0.001）；现开展随机分组对照，比较两组退热时间。',
    F4:'退热改善曾被误判为无效（P=0.093），团队压力山大；现重新组织随机分组比较，两队都盯着这份报告。'
  },
  intro:[
    { who:'narr', text:'60 名患者随机分组：常规治疗 30 人，联合治疗 30 人。观察指标是退热时间，单位小时。' },
    { who:'zhou', expr:'normal', text:'正态性、方差齐性都做了。两套输出都在这儿——你要哪套，取决于你选什么方法。' },
    { who:'chen', expr:'firm', text:'选方法之前先看条件。别看哪个结果好看就挑哪个。' }
  ],
  data:[
    { type:'table', title:'两组退热时间 · 描述统计与前提检验',
      head:['组别','n','x̄ (h)','S (h)','正态性 P','Levene F','Levene P'],
      rows:[
        ['常规治疗组','30','38.5','9.8','0.356','0.85','0.360'],
        ['联合治疗组','30','33.1','10.4','0.218','','']
      ],
      note:'两组正态性 P 均>0.10；Levene 方差齐性检验 F=0.85，P=0.360>0.10，可认为两总体方差相等。' },
    { type:'table', title:'检验科传真 · 输出 A（节选）', mono:true,
      head:['','t','df','Sig.(2-tailed)','Mean Difference','95% CI'],
      rows:[
        ['Equal variances assumed','2.07','58','0.043','5.40','0.17 ～ 10.63'],
        ['Equal variances not assumed','2.07','57.5','0.043','5.40','0.17 ～ 10.63']
      ],
      note:'输出 A：参数检验路线（t 检验）。' },
    { type:'table', title:'检验科传真 · 输出 B（节选）', mono:true,
      head:['','Z','Asymp. Sig.(2-tailed)','结论方向'],
      rows:[['Mann-Whitney U','−1.80','0.072','联合组秩和略低，未达显著']],
      note:'输出 B：非参数路线（Wilcoxon 秩和检验）。' }
  ],
  questions:[
    {
      id:'5-1',
      decision:true,
      flag:{ id:'F5', severity:'critical' },
      stem:'两组退热时间的比较，应选？',
      options:[
        { key:'A', text:'两独立样本 t 检验', correct:true },
        { key:'B', text:'两独立样本秩和检验', branch:'F5' },
        { key:'C', text:'配对 t 检验', coach:'两组是不同的人，不存在配对关系。' },
        { key:'D', text:'单样本 t 检验', coach:'这里没有已知的总体均数可供比较。' }
      ],
      result:'输出 t=2.07，ν=58，P=0.043。联合疗法被正式采用。',
      explain:'两组独立样本、结局为计量资料、正态性满足、方差齐——四个条件都指向两独立样本 t 检验。此时 t 检验的效能高于秩和检验，能用参数方法就不该退到非参数。'
    },
    {
      id:'5-2',
      stem:'你选择该方法的依据是？',
      options:[
        { key:'A', text:'两组正态性 P 均>0.10，且 Levene 检验 P=0.360>0.10', correct:true },
        { key:'B', text:'两组样本量相等', coach:'样本量相等不是选用 t 检验的前提条件。' },
        { key:'C', text:'两均数相差较大', coach:'"差异大"是结果，不是选方法的依据——先选方法，再看结果。' },
        { key:'D', text:'只要随机分组就必须用 t 检验', coach:'随机化解决分组偏倚，不改变资料分布与方差的前提要求。' }
      ],
      explain:'两独立样本 t 检验的两个前提：各样本来自正态总体（可用正态性检验或经验判断）、两总体方差相等（Levene 检验）。随机化与样本量属于设计层面，不能替代前提检验。'
    },
    {
      id:'5-3',
      stem:'按 t 检验输出：t = 2.07，ν = 58，P = 0.043。正确结论是？',
      options:[
        { key:'A', text:'按 α=0.05 拒绝 H₀，可认为联合组退热时间总体均数低于常规组', correct:true },
        { key:'B', text:'P 接近 0.05，应认为无差异', coach:'判断只看 P 与 α 的大小关系，不看"接近"与否。' },
        { key:'C', text:'差异无统计学意义', coach:'0.043<0.05，差异有统计学意义。' },
        { key:'D', text:'两组完全相同', coach:'拒绝 H₀ 正是说明两组不同。' }
      ],
      explain:'P=0.043<0.05，拒绝 H₀，接受 H₁：两组退热时间总体均数不等。由均数大小可知联合组更短（38.5 h vs 33.1 h）。P 刚过线，结论要谨慎表述，但统计判断本身是明确的。'
    },
    {
      id:'5-4',
      stem:'若 Levene 检验 P=0.02，SPSS 输出中应读取哪一行？',
      options:[
        { key:'A', text:'方差齐性那一行（Equal variances assumed）', coach:'P=0.02<0.10，说明方差不齐，不能读齐性行。' },
        { key:'B', text:'方差不齐那一行（Equal variances not assumed，即 t′ 检验）', correct:true },
        { key:'C', text:'看哪一行 P 值更小就报哪一行', coach:'按结果挑方法就是选择性报告；方法必须在看结果之前，由前提检验定下来。' },
        { key:'D', text:'改做卡方检验', coach:'计量资料两组比较不会因为方差不齐就改用卡方。' }
      ],
      explain:'方差不齐时用校正 t 检验（t′，即 Welch 法），SPSS 输出中读"Equal variances not assumed"一行，其自由度不再是 n₁+n₂−2，而是校正后的近似自由度。'
    },
    {
      id:'5-5',
      stem:'P=0.043 的确切含义是？',
      options:[
        { key:'A', text:'H₀ 为真的概率是 4.3%', coach:'这是最常见的误读。P 不是"H₀ 为真的概率"。' },
        { key:'B', text:'若 H₀ 成立，出现当前及更极端结果的概率为 4.3%', correct:true },
        { key:'C', text:'有 95.7% 的把握认为新疗法有效', coach:'1−P 不是"把握度"，把握度属于 H₁ 成立时拒绝 H₀ 的概率（效能）。' },
        { key:'D', text:'犯Ⅱ型错误的概率', coach:'Ⅱ型错误 β 与 P 值不是一回事。' }
      ],
      explain:'P 值是在 H₀ 成立的假定下，得到当前或更极端样本结果的概率。它不告诉你 H₀ 为真的概率，也不告诉你效应大小——效应大小看均数差与置信区间（5.40 h，95%CI 0.17～10.63）。'
    }
  ],
  branches:{
    F5:{
      flag:'F5', severity:'critical',
      scenes:[
        { who:'zhou', expr:'normal', text:'按 Wilcoxon 秩和检验：Z = −1.80，P = 0.072。' },
        { who:'narr', text:'报告写下"联合疗法退热效果与常规疗法差异无统计学意义"。当天下午的会上，林队宣布：联合疗法暂停，资源转向常规支持治疗。' },
        { who:'narr', text:'接下来一周，病房里退热慢的患者越积越多，走廊加了床；家长投诉一天比一天多，指挥部每天要接三次电话。' },
        { who:'chen', expr:'worry', text:'正态性够、方差齐、样本量也够——满足参数条件却用秩和，效能是要吃亏的。这一周，本来不该耽误。' },
        { who:'narr', text:'旗标 F5 写入：一次方法选择，改变了一个临床决策。' }
      ],
      rejoin:'手头的分析报告还得写完。你把两份输出并排放在桌上，左边那份的 P 值是 0.043。'
    }
  },
  outro:[
    { who:'lin', expr:'normal', text:'第三种方案到了：联合 + 锌。三组数据齐了，我要一个"哪种退热最快"的答案。' },
    { who:'narr', text:'你在纸上写下三个 t 检验，笔尖刚碰到第二行——老陈伸手把笔按住了。' }
  ],
  next:'L6'
};
