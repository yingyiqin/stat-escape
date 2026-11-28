/* report.js — 成绩上报的唯一改动点
   本期无后台：函数为空实现，只在控制台留一条记录。
   未来接入 LeanCloud / Cloudflare / 问卷星时，只需在此处填实现，
   其余代码不需要改动。 */
(function (global) {

  /**
   * @param {Object} payload
   * @param {string} payload.nick      昵称
   * @param {string} payload.mode      模式
   * @param {number} payload.score     知识总分
   * @param {string} payload.ending    结局 key
   * @param {string} payload.hash      防伪编号
   * @param {Object} payload.detail    答题明细
   */
  global.submitScore = function (payload) {
    // 空实现：不发送任何网络请求，不收集任何数据。
    if (global.console && console.info) {
      console.info('[submitScore] 本期未接入上报接口，数据仅保存在本机。', payload && payload.hash);
    }
    return Promise.resolve({ ok: false, reason: 'not-configured' });
  };

})(window);
