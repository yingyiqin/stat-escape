/* score.js — 知识计分 / 雷达图 / 成绩单数据装配 */
(function (global) {

  /* ---------- 工具 ---------- */
  function pad(n) { return n < 10 ? '0' + n : '' + n; }

  global.fmtDuration = function (sec) {
    sec = Math.max(0, Math.floor(sec || 0));
    var h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    return h > 0 ? (h + ' 小时 ' + m + ' 分') : (m + ' 分 ' + pad(s) + ' 秒');
  };

  global.hashCode = function (str) {
    var h1 = 0x811c9dc5, h2 = 0x01000193;
    for (var i = 0; i < str.length; i++) {
      var c = str.charCodeAt(i);
      h1 = (h1 ^ c) * 16777619 >>> 0;
      h2 = (h2 + c * (i + 7)) >>> 0;
    }
    var out = (h1 >>> 0).toString(16).toUpperCase() + (h2 >>> 0).toString(16).toUpperCase();
    return out.slice(0, 8);
  };

  global.gradeOf = function (score) {
    if (score >= 90) return 'S';
    if (score >= 80) return 'A';
    if (score >= 70) return 'B';
    if (score >= 60) return 'C';
    return 'D';
  };

  /* ---------- 关卡得分 ---------- */
  /* save.q: { '1-2': {earned:1, tries:0, ok:true} } */
  global.levelScore = function (scene, q) {
    var earned = 0, max = 0, answered = 0;
    scene.questions.forEach(function (item) {
      max += 1;
      var rec = q[item.id];
      if (rec) { earned += rec.earned || 0; answered++; }
    });
    return {
      earned: earned, max: max, answered: answered,
      score: max ? Math.round(earned / max * 100) : 0
    };
  };

  /* ---------- 成绩单数据 ---------- */
  global.buildReport = function (save, ending) {
    var played = (save.played || []).slice();
    var levels = [], weightSum = 0, weighted = 0;
    global.LEVELS.forEach(function (meta) {
      var scene = global.SCENES[meta.id];
      var isPlayed = played.indexOf(meta.index) !== -1;
      var ls = global.levelScore(scene, save.q);
      var row = {
        idx: meta.index, id: meta.id, title: meta.title, kp: meta.kp, kpKey: meta.kpKey,
        played: isPlayed, earned: ls.earned, max: ls.max,
        score: isPlayed ? ls.score : null
      };
      levels.push(row);
      if (isPlayed) { weightSum += meta.weight; weighted += ls.score * meta.weight; }
    });

    var total = weightSum > 0 ? Math.round(weighted / weightSum) : 0;

    /* 雷达：每个知识点一轴，未实测记为 null */
    var radarLabels = [], radarValues = [];
    global.KPS.forEach(function (kp) {
      radarLabels.push(kp.label);
      var hit = levels.filter(function (l) { return l.kpKey === kp.key; })[0];
      radarValues.push(hit && hit.played ? hit.score : null);
    });

    /* 错题清单 */
    var wrong = [];
    Object.keys(save.q).forEach(function (qid) {
      var rec = save.q[qid];
      if (!rec || rec.ok) return;
      var idx = global.QINDEX[qid];
      if (!idx) return;
      var q = idx.q, correct = null;
      q.options.forEach(function (o) { if (o.correct) correct = o; });
      wrong.push({
        qid: qid,
        level: idx.level,
        stem: q.stem,
        answer: correct ? (correct.key + '. ' + correct.text) : '',
        chapter: idx.chapter
      });
    });
    wrong.sort(function (a, b) { return a.level - b.level; });

    /* 关键决策回放 */
    var replay = (save.decisions || []).map(function (d) {
      var f = global.FLAGS[d.flag];
      var st = save.flags[d.flag];
      return {
        lv: '第 ' + d.level + ' 关',
        label: d.label,
        choice: d.choice,
        ok: d.ok,
        flag: d.flag,
        sev: f ? f.sev : '',
        corrected: !!(st && st.corrected)
      };
    });

    return {
      nick: save.nick || '匿名',
      gender: save.gender || 'm',
      mode: save.mode,
      modeLabel: save.modeLabel,
      dateStr: save.dateStr || new Date().toLocaleDateString('zh-CN'),
      durationStr: global.fmtDuration(save.elapsed),
      levels: levels,
      total: total,
      grade: global.gradeOf(total),
      radarLabels: radarLabels,
      radarValues: radarValues,
      wrong: wrong,
      replay: replay,
      ending: ending || null,
      hash: '',
      flagCount: Object.keys(save.flags || {}).length,
      correctedCount: Object.keys(save.flags || {}).filter(function (k) { return save.flags[k].corrected; }).length
    };
  };

  /* ---------- 雷达图 ---------- */
  global.drawRadar = function (canvas, values, labels, opt) {
    opt = opt || {};
    var size = opt.size || 320;
    var dpr = Math.min(global.devicePixelRatio || 1, 2);
    canvas.width = size * dpr; canvas.height = size * dpr;
    canvas.style.width = '100%'; canvas.style.height = 'auto';
    canvas.style.aspectRatio = '1 / 1';
    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);

    var cx = size / 2, cy = size / 2, R = size * 0.32;
    var n = labels.length;
    var ink = opt.ink || 'rgba(28,36,34,.75)';
    var faint = opt.faint || 'rgba(28,36,34,.14)';
    var accent = opt.accent || '#2f7f74';

    function pt(i, r) {
      var a = -Math.PI / 2 + i * 2 * Math.PI / n;
      return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
    }

    /* 网格 */
    for (var ring = 1; ring <= 5; ring++) {
      ctx.beginPath();
      for (var i = 0; i < n; i++) {
        var p = pt(i, R * ring / 5);
        i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]);
      }
      ctx.closePath();
      ctx.strokeStyle = ring === 5 ? 'rgba(28,36,34,.34)' : faint;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    /* 轴线 */
    for (var j = 0; j < n; j++) {
      var q = pt(j, R);
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(q[0], q[1]);
      ctx.strokeStyle = faint; ctx.stroke();
    }

    /* 数据多边形 */
    var pts = [];
    for (var k = 0; k < n; k++) {
      var v = values[k];
      pts.push(pt(k, R * (v == null ? 0 : Math.max(4, v) / 100)));
    }
    ctx.beginPath();
    pts.forEach(function (p, i) { i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); });
    ctx.closePath();
    ctx.fillStyle = 'rgba(47,127,116,.20)';
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    /* 数据点 */
    pts.forEach(function (p) {
      ctx.beginPath(); ctx.arc(p[0], p[1], 2.4, 0, Math.PI * 2);
      ctx.fillStyle = accent; ctx.fill();
    });

    /* 标签 */
    ctx.font = '10.5px "Microsoft YaHei", sans-serif';
    ctx.textBaseline = 'middle';
    for (var m = 0; m < n; m++) {
      var lp = pt(m, R + 20);
      var cos = Math.cos(-Math.PI / 2 + m * 2 * Math.PI / n);
      ctx.textAlign = Math.abs(cos) < 0.25 ? 'center' : (cos > 0 ? 'left' : 'right');
      ctx.fillStyle = values[m] == null ? 'rgba(28,36,34,.35)' : ink;
      ctx.fillText(labels[m] + (values[m] == null ? ' *' : ''), lp[0], lp[1]);
    }
    return canvas;
  };

})(window);
