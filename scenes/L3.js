/* 第 3 关 · 单样本 t 检验（决策点 F3） */
window.SCENES = window.SCENES || {};
window.SCENES.L3 = {
  sceneId:'L3', index:3,
  title:'第 3 关 · 与人群比一比',
  chapter:'教材第 7 章第 1、5 节',
  kp:'单样本 t 检验', kpKey:'t1', weight:0.08,
  bg:'lab', art:'lab',
  recap:{
    default:'健康人群血钠 95% 参考值范围 (135.2, 147.8) mmol/L；患者康复期日补液量总体均数 95%CI (2.70, 3.02) L。现在比较患者入院血钠与正常人群。',
    F2:'血钠参考值范围上一版算错了，复核后重新给出 (135.2, 147.8) mmol/L。这次比较，基准重新来。'
  },
  intro:[
    { who:'chen', expr:'normal', text:'患者入院时的血钠，和正常人群比，一样吗？正常人群 μ₀ = 141.5 mmol/L。' },
    { who:'narr', text:'你把 60 份血钠报告摞齐，最上面那张写着 x̄=136.8，S=8.2。数字比 141.5 小，但小得够不够"算数"，得让统计说话。' },
    { who:'chen', expr:'think', text:'一位患者血钠 137，你不敢说他异常——因为个体本来就有波动。我们要问的是：这 60 个人的平均水平，是否偏离了 141.5。' }
  ],
  data:[
    { type:'table', title:'患者入院血钠 · 描述统计',
      head:['n','x̄ (mmol/L)','S (mmol/L)','正态性 P','已知总体均数 μ₀'],
      rows:[['60','136.8','8.2','0.180','141.5']],
      note:'正态性 P=0.180>0.10，未拒绝正态性；已知正常人群血钠总体均数为 141.5 mmol/L。' }
  ],
  questions:[
    {
      id:'3-1',
      decision:true,
      flag:{ id:'F3', severity:'minor' },
      stem:'用一个样本的均数与已知总体均数 μ₀=141.5 比较，应选？',
      options:[
        { key:'A', text:'单样本 t 检验', correct:true },
        { key:'B', text:'配对 t 检验', coach:'配对要有"同一批人测两次"或配对的两个对象，这里只有一次测量。' },
        { key:'C', text:'两独立样本 t 检验', coach:'没有第二组数据可供比较。' },
        { key:'D', text:'Wilcoxon 符号秩检验', branch:'F3' }
      ],
      result:'输出 t=−4.44，ν=59，P<0.001。',
      explain:'研究目的：比较一个样本所代表的总体的均数 μ 与已知总体均数 μ₀。这正是单样本 t 检验的适用场合，统计量 t = (x̄ − μ₀)/(S/√n)，ν = n − 1。'
    },
    {
      id:'3-2',
      stem:'输出 t = −4.44，ν = 59，P < 0.001。结论正确的是？',
      options:[
        { key:'A', text:'按 α=0.05 拒绝 H₀，可认为患者血钠总体均数低于正常人群', correct:true },
        { key:'B', text:'P<0.001 说明差异很大，且有重要临床意义', coach:'P 小只说明"不太可能仅由抽样误差造成"，不直接等于差异大或临床意义大。' },
        { key:'C', text:'接受 H₀', coach:'P<0.001，远小于 0.05，应拒绝 H₀。' },
        { key:'D', text:'需重做实验', coach:'资料满足条件，结论已经可以下。' }
      ],
      explain:'t 为负值表示样本均数低于 μ₀；P<0.001<α=0.05，拒绝 H₀，接受 H₁：患者血钠总体均数低于正常人群。差值的临床意义要看 4.7 mmol/L 这个绝对量，不能只看 P。'
    },
    {
      id:'3-3',
      stem:'该检验的 H₀ 正确写法是？',
      options:[
        { key:'A', text:'H₀：μ = μ₀ = 141.5', correct:true },
        { key:'B', text:'H₀：x̄ = μ₀', coach:'假设检验针对总体参数，不能拿样本统计量当假设。' },
        { key:'C', text:'H₀：μ ≠ μ₀', coach:'不等号属于 H₁。' },
        { key:'D', text:'H₀：μ < μ₀', coach:'这是单侧 H₁ 的写法；H₀ 必须包含等号。' }
      ],
      explain:'H₀ 是"待检验的、通常代表无差异/无关联"的假设，必须含等号；H₁ 是与 H₀ 对立的假设。本例若做双侧检验，H₁：μ ≠ μ₀。'
    }
  ],
  branches:{
    F3:{
      flag:'F3', severity:'minor',
      scenes:[
        { who:'zhou', expr:'normal', text:'符号秩检验跑完了：Z = −3.98，P < 0.001。' },
        { who:'chen', expr:'think', text:'结论方向一样，都是低于正常人群。可资料是正态的，t 检验效能更高——同样的差异，它更容易被抓出来。下次优先 t。' },
        { who:'narr', text:'报告照常发出。旗标 F3 写入：方法选择留下了一处瑕疵，结论未受影响。' }
      ],
      rejoin:'报告第一页定稿了，页码从 1 开始。'
    }
  },
  outro:[
    { who:'lin', expr:'normal', text:'低钠确认了，补液方案跟着调整。联合疗法那边开始试用了——30 个人，治疗前后各测一次体温。' },
    { who:'chen', expr:'normal', text:'同一批人测两次。想一想，这跟刚才的数据结构一样吗？' }
  ],
  next:'L4'
};
