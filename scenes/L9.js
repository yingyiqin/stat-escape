/* 第 9 关 · 相关与回归（决策点 F8） */
window.SCENES = window.SCENES || {};
window.SCENES.L9 = {
  sceneId:'L9', index:9,
  title:'第 9 关 · 最后一份附件',
  chapter:'教材第 11 章第 1～4 节',
  kp:'相关与回归', kpKey:'corr', weight:0.08,
  bg:'archive', art:'chart',
  recap:{
    default:'疗效评价完成（按第 8 关支线状态给出）。专家组要求在报告末尾补一份相关与回归的附件。',
    F8:'上一份报告的措辞被专家退回："相关不等于因果"。这份附件要重新斟酌每一句话。'
  },
  intro:[
    { who:'chen', expr:'normal', text:'收尾了。年龄、就诊延迟、病程，有没有关系？能不能预测？' },
    { who:'narr', text:'两张散点图铺在桌上：一张像被尺子压过，一条直线向上；一张弯着往上爬，越往右越散。' },
    { who:'chen', expr:'think', text:'看散点图再选方法。别一上来就算 Pearson——先问：这两张图，形状一样吗？' }
  ],
  data:[
    { type:'chart', chartType:'scatter', title:'图 1 · 年龄（岁）与住院天数（天）',
      points:[[13,4.2],[13,4.6],[14,4.4],[14,5.1],[14,5.4],[15,5.0],[15,5.6],[16,5.9],[16,6.2],[17,6.4],[17,6.0],[18,6.9]],
      xLabel:'年龄（岁）', yLabel:'住院天数（天）', note:'双变量近似正态，散点呈直线趋势。' },
    { type:'chart', chartType:'scatter', title:'图 2 · 潜伏期（小时）与病情评分',
      points:[[8,2.1],[12,2.6],[16,3.2],[20,3.6],[24,4.1],[30,4.9],[38,5.6],[46,6.1],[56,6.4],[68,6.5],[80,6.8],[92,6.7]],
      xLabel:'潜伏期（小时）', yLabel:'病情评分', note:'潜伏期明显右偏，关系单调但明显非线性。' }
  ],
  questions:[
    {
      id:'9-1',
      stem:'年龄与住院天数（双变量正态、散点呈直线趋势）宜计算？',
      options:[
        { key:'A', text:'Pearson 相关系数', correct:true },
        { key:'B', text:'Spearman 等级相关系数', coach:'资料满足双变量正态与线性关系时，Pearson 利用了全部数值信息，更合适。' },
        { key:'C', text:'χ² 检验', coach:'两个计量变量之间谈相关，与分类资料的 χ² 无关。' },
        { key:'D', text:'t 值', coach:'t 是对均数做检验的统计量，不是相关强度的指标。' }
      ],
      explain:'Pearson 相关要求：两变量均为计量资料、服从双变量正态分布、关系为线性。三者满足时用它；本例 r 约为 0.97。'
    },
    {
      id:'9-2',
      decision:true,
      flag:{ id:'F8', severity:'minor' },
      stem:'潜伏期与病情评分（偏态、单调但非线性）宜选？',
      options:[
        { key:'A', text:'Pearson 相关', branch:'F8' },
        { key:'B', text:'Spearman 等级相关', correct:true }
      ],
      result:'小周按秩相关算出：r_s = 0.62，P < 0.001，可认为两者存在正相关。',
      explain:'资料偏态、关系单调但非线性时，用 Spearman 秩相关：它只看顺序，不看具体数值。r_s=0.62，P<0.001——P 小只说明"相关确实存在"，相关强弱要看 |r| 的绝对值：0.62 属于中等强度。'
    },
    {
      id:'9-3',
      stem:'回归方程 ŷ=2.13+0.08x（y 为住院天数，x 为年龄），b=0.08 的含义是？',
      options:[
        { key:'A', text:'年龄每增加 1 岁，住院天数平均增加 0.08 天', correct:true },
        { key:'B', text:'住院天数决定年龄', coach:'回归方程的方向是"用 x 解释 y"，不能反过来说 y 决定 x。' },
        { key:'C', text:'相关系数 r = 0.08', coach:'b 是回归系数（有量纲），r 是相关系数（无量纲），两者不是一回事。' },
        { key:'D', text:'截距是 0.08', coach:'截距是 2.13，0.08 是斜率。' }
      ],
      explain:'斜率 b 表示 x 每变化一个单位，y 平均变化 b 个单位。注意"平均"二字：它描述的是总体趋势，不保证个体一定如此。'
    },
    {
      id:'9-4',
      decision:true,
      flag:{ id:'F8', severity:'minor' },
      stem:'报告结论的措辞，正确的是？',
      options:[
        { key:'A', text:'就诊延迟时间与病程呈正相关', correct:true },
        { key:'B', text:'就诊延迟导致病程延长', setsFlag:true, coach:'相关分析不能证明因果：可能存在第三个因素同时影响就诊延迟与病程，例如病情本身较重的人更早就医。' },
        { key:'C', text:'缩短就诊延迟即可缩短病程', coach:'相关关系推不出干预效果；要证明“缩短延迟能缩短病程”，需要干预性研究，而不是相关分析。' },
        { key:'D', text:'相关分析证明了因果关系', coach:'相关只说明"同向变化"，方向与机制需要专门的研究设计来回答。' }
      ],
      explain:'相关不等于因果。判断因果至少需要：时间先后、剂量反应、控制混杂、以及（最有力的）随机对照试验。观察性资料的相关分析只能作为线索。'
    }
  ],
  branches:{
    F8:{
      flag:'F8', severity:'minor',
      scenes:[
        { who:'narr', text:'报告被退回，专家批注只有一行："相关不等于因果，请修改措辞。"' },
        { who:'chen', expr:'think', text:'两个东西一起变，可能是第三个东西让它们一起变。措辞上留一分余地，结论才站得住。' },
        { who:'narr', text:'旗标 F8 写入：结论表述被驳回过一次。' }
      ],
      rejoin:'附件改完，天快亮了。论证会的通知贴在电梯口。'
    }
  },
  outro:[
    { who:'lin', expr:'firm', text:'明天上午九点，专家论证会。你来讲。' },
    { who:'chen', expr:'normal', text:'把每次选择都说清楚——包括那些你后来后悔的。' }
  ],
  next:'REVIEW'
};
