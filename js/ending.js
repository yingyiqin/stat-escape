/* ending.js — 结局判定与演出 */
(function (global) {

  global.computeEnding = function (save) {
    var res = global.outcomeScore(save.flags);
    var rule = global.ENDING_RULES.filter(function (r) { return res.score >= r.min; })[0]
            || global.ENDING_RULES[global.ENDING_RULES.length - 1];
    var end = global.ENDINGS[rule.key];
    var notes = [];
    var table = (global.ENDING_NOTES || {})[rule.key] || {};
    Object.keys(save.flags || {}).forEach(function (id) {
      if (table[id]) notes.push(table[id]);
    });
    return {
      key: rule.key, score: res.score, items: res.items,
      name: end.name, title: end.title, tagline: end.tagline, tone: end.tone,
      desc: end.desc.slice(), notes: notes
    };
  };

  global.renderEnding = function (host, save, result, handlers) {
    handlers = handlers || {};
    var nick = save.nick || '你';
    var desc = result.desc.map(function (p) { return p.replace(/\{nick\}/g, nick); });
    var html = '';
    html += '<div class="ending-wrap">';
    html += '<div class="ending-kicker">' + result.title + '</div>';
    html += '<div class="ending-seal">' + global.Art.seal(result.tone) + '</div>';
    html += '<h1 class="ending-name ' + result.tone + '">《' + result.name + '》</h1>';
    html += '<p style="color:#93a8a4;font-size:13.5px;letter-spacing:.06em;margin:6px 0 0;">' + result.tagline + '</p>';
    html += '<div class="ending-desc">';
    desc.forEach(function (p) { html += '<p style="margin:0 0 12px;">' + p + '</p>'; });
    result.notes.forEach(function (n) {
      html += '<p style="margin:0 0 6px;opacity:.72;font-size:13px;">· ' + n + '</p>';
    });
    html += '</div>';
    html += '<div class="ending-stats">';
    html += '<div><b>' + result.score + '</b><span>疫情结局分</span></div>';
    html += '<div><b>' + result.items.length + '</b><span>关键决策失分项</span></div>';
    html += '<div><b>' + result.items.filter(function (i) { return i.corrected; }).length + '</b><span>论证会已纠正</span></div>';
    html += '</div>';
    html += '<div class="ending-actions">';
    html += '<button class="btn primary" id="btn-to-report">查看成绩单</button>';
    html += '<button class="btn on-dark" id="btn-to-title">返回主菜单</button>';
    html += '</div>';
    html += '</div>';
    host.innerHTML = html;
    host.classList.remove('active');
    void host.offsetWidth;
    host.classList.add('active');

    var b1 = host.querySelector('#btn-to-report');
    var b2 = host.querySelector('#btn-to-title');
    if (b1 && handlers.onReport) b1.onclick = handlers.onReport;
    if (b2 && handlers.onTitle) b2.onclick = handlers.onTitle;
  };

})(window);
