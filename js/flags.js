/* flags.js — 旗标定义 / 结局扣分 / 结局分计算 */
(function (global) {

  /* 8 面旗：severity 描述后果量级 */
  global.FLAGS = {
    F1: { id:'F1', level:1, sev:'minor',    short:'潜伏期描述方式', label:'潜伏期用均数±标准差描述', chapter:'第 2、3 章',
          consequence:'超长潜伏期判定失真，一次虚惊的二次暴露排查' },
    F2: { id:'F2', level:2, sev:'moderate', short:'参考值范围类型', label:'参考值范围误用标准误', chapter:'第 4 章第 1 节',
          consequence:'健康学生被大量误判异常，过度隔离' },
    F3: { id:'F3', level:3, sev:'minor',    short:'单样本比较方法', label:'该用单样本 t 却用符号秩检验', chapter:'第 7 章第 1、5 节',
          consequence:'结论方向一致，但检验效能受损' },
    F4: { id:'F4', level:4, sev:'moderate', short:'配对资料方法', label:'配对资料误用两独立样本 t 检验', chapter:'第 7 章第 2 节',
          consequence:'有效的退热改善被判"无统计学意义"（P=0.093）' },
    F5: { id:'F5', level:5, sev:'critical', short:'两独立样本方法', label:'正态方差齐却选秩和检验', chapter:'第 7 章第 3、4、5 节',
          consequence:'联合疗法被判无效并叫停一周，疫情拖延' },
    F6: { id:'F6', level:7, sev:'moderate', short:'四格表公式选择', label:'该连续性校正却用 Pearson 公式', chapter:'第 9 章第 1～4 节',
          consequence:'有效率差异被夸大，推广依据被撤回' },
    F7: { id:'F7', level:8, sev:'critical', short:'等级资料方法', label:'等级资料误用 R×C 卡方', chapter:'第 10 章第 1、3、4、6 节',
          consequence:'等级信息丢失，联合疗法第二次被否定' },
    F8: { id:'F8', level:9, sev:'minor',    short:'相关方法与措辞', label:'相关当作因果 / 偏态资料用 Pearson', chapter:'第 11 章第 1～4 节',
          consequence:'报告措辞被专家驳回并要求修改' }
  };

  /* 结局扣分表：未纠正 / 已纠正 */
  global.FLAG_DEDUCT = {
    critical: { raw: 30, fixed: 10 },
    moderate: { raw: 15, fixed: 5 },
    minor:    { raw: 5,  fixed: 5 }   /* minor 不复核，纠正与否同价 */
  };

  /* flags: { F5:{sev:'critical', corrected:false}, ... } */
  global.outcomeScore = function (flags, onlyLevels) {
    var score = 100, list = [];
    Object.keys(flags || {}).forEach(function (id) {
      var f = flags[id];
      if (onlyLevels && onlyLevels.indexOf(f.level) === -1) return;
      var table = global.FLAG_DEDUCT[f.sev] || global.FLAG_DEDUCT.minor;
      var cut = f.corrected ? table.fixed : table.raw;
      score -= cut;
      list.push({ id: id, sev: f.sev, corrected: !!f.corrected, cut: cut });
    });
    return { score: Math.max(0, score), items: list };
  };

  global.flagOf = function (id) { return global.FLAGS[id] || null; };

})(window);
