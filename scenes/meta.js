/* =========================================================
   meta.js — 关卡注册表 / 知识点定义 / 前情提要素材
   ========================================================= */
window.LEVELS = [
  { id:'L0', index:0, num:'序', title:'研究设计', scene:'L0', kp:'研究设计', kpKey:'design',
    weight:0.08, art:'campus', brief:'观察性研究 · 抽样方法 · 资料类型' },
  { id:'L1', index:1, num:'01', title:'数据的面貌', scene:'L1', kp:'统计描述', kpKey:'desc',
    weight:0.12, art:'ward', brief:'集中趋势 · 离散程度 · 分布型' },
  { id:'L2', index:2, num:'02', title:'两个区间', scene:'L2', kp:'参数估计与参考值范围', kpKey:'est', mapKp:'参数估计',
    weight:0.12, art:'lab', brief:'标准误 · 置信区间 · 参考值范围' },
  { id:'L3', index:3, num:'03', title:'与人群比一比', scene:'L3', kp:'单样本 t 检验', kpKey:'t1',
    weight:0.08, art:'lab', brief:'单样本 t · 假设检验逻辑' },
  { id:'L4', index:4, num:'04', title:'同一批人的两次测量', scene:'L4', kp:'配对样本 t 检验', kpKey:'t2', mapKp:'配对 t', mapTitle:'两次测量',
    weight:0.08, art:'ward', brief:'配对设计 · 差值正态性' },
  { id:'L5', index:5, num:'05', title:'两种疗法的对决', scene:'L5', kp:'两独立样本 t 检验', kpKey:'t3', mapKp:'两独立 t',
    weight:0.12, art:'fax', brief:'正态性与方差齐性 · t 与 t′' },
  { id:'L6', index:6, num:'06', title:'三种方案', scene:'L6', kp:'方差分析与多重比较', kpKey:'anova', mapKp:'方差分析',
    weight:0.12, art:'chart', brief:'变异分解 · F 检验 · SNK / Dunnett' },
  { id:'L7', index:7, num:'07', title:'一线的四格表', scene:'L7', kp:'卡方检验', kpKey:'chi',
    weight:0.12, art:'fax', brief:'Pearson · 连续性校正 · Fisher' },
  { id:'L8', index:8, num:'08', title:'四级疗效', scene:'L8', kp:'秩和检验（非参数）', kpKey:'nonp', mapKp:'非参数检验',
    weight:0.08, art:'meeting', brief:'编秩 · Wilcoxon · Kruskal-Wallis' },
  { id:'L9', index:9, num:'09', title:'最后一份附件', scene:'L9', kp:'相关与回归', kpKey:'corr',
    weight:0.08, art:'chart', brief:'Pearson / Spearman · 回归系数解读' }
];

window.KPS = [
  { key:'design', label:'研究设计' },
  { key:'desc',   label:'统计描述' },
  { key:'est',    label:'参数估计' },
  { key:'t1',     label:'单样本 t' },
  { key:'t2',     label:'配对 t' },
  { key:'t3',     label:'两独立 t' },
  { key:'anova',  label:'方差分析' },
  { key:'chi',    label:'卡方检验' },
  { key:'nonp',   label:'非参数' },
  { key:'corr',   label:'相关回归' }
];

/* 章节行动进入时的「档案速览」：按标准答案产生的既有结论 */
window.ARCHIVE = {
  1: '9 月 14 日午餐后 6 小时起，阳光中学陆续有学生出现腹痛腹泻，三日内累及 86 人，食堂 2 号窗口某批次食品已封存。调查组已完成研究设计：本次为观察性研究，按年级整群抽样，资料分计量、计数与等级三类整理完毕。',
  2: '86 名患者的基线资料已完成描述：年龄近似正态（W=0.978，P=0.213），用 x̄±S 描述；潜伏期明显右偏（W=0.912，P=0.003），用中位数（四分位数间距）描述，M（P25～P75）=24（18～36）小时。性别构成比与罹患率已分别整理。',
  3: '健康人群血钠 n=150，x̄=141.5，S=3.2 mmol/L，95% 医学参考值范围 (135.2, 147.8) mmol/L；患者康复期日补液量 n=86，x̄=2.86 L，S=0.74 L，总体均数 95% 置信区间 (2.70, 3.02) L。',
  4: '患者入院血钠 n=60，x̄=136.8，S=8.2 mmol/L，与正常人群 μ₀=141.5 比较：单样本 t 检验 t=−4.44，ν=59，P<0.001，可认为患者血钠总体均数低于正常人群。',
  5: '30 名接受联合疗法的患者，治疗前后 24 小时体温差值 d̄=−1.24℃，S_d=1.16℃，差值正态（P=0.320）；配对 t 检验 t=−5.85，ν=29，P<0.001，治疗后体温平均下降 1.24℃。',
  6: '60 名患者随机分组：常规组（n=30）退热时间 x̄=38.5 h、S=9.8 h；联合组（n=30）x̄=33.1 h、S=10.4 h。两组正态性 P=0.356 / 0.218，Levene F=0.85、P=0.360；两独立样本 t 检验 t=2.07，ν=58，P=0.043，联合组退热更快。',
  7: '三组（常规 / 联合 / 联合+锌，各 n=20）退热时间比较：单因素方差分析 F=4.47，P=0.016；SNK-q 多重比较显示联合+锌组退热时间短于常规组（P=0.012），其余两两比较差异无统计学意义。',
  8: '两批四格表资料已完成：n=82 的一批最小理论频数 T=7.8，用 Pearson χ²（χ²=5.47，P=0.019）；n=45 的一批最小 T=4.89，用连续性校正 χ²（χ²=2.78，P=0.095），尚不能认为两组有效率有差别。',
  9: '两组四级疗效（治愈/显效/好转/无效）比较：两独立样本秩和检验 Z=−2.16，P=0.031，可认为联合疗法疗效等级更高。专家组要求在报告末尾补一份相关与回归的附件。'
};
