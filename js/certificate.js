/* certificate.js — 成绩单 PNG（Canvas 绘制，本地下载，不上传） */
(function (global) {

  var W = 900, H = 1340;

  function wrapText(ctx, text, x, y, maxW, lh) {
    var line = '', lines = [];
    for (var i = 0; i < text.length; i++) {
      var test = line + text[i];
      if (ctx.measureText(test).width > maxW && line) {
        lines.push(line); line = text[i];
      } else { line = test; }
    }
    if (line) lines.push(line);
    lines.forEach(function (l, i) { ctx.fillText(l, x, y + i * lh); });
    return y + (lines.length - 1) * lh;
  }

  function section(ctx, label, y) {
    ctx.fillStyle = 'rgba(28,36,34,.55)';
    ctx.font = '11px "Cascadia Mono", Consolas, monospace';
    ctx.textAlign = 'left';
    ctx.fillText(label.toUpperCase(), 60, y);
    var tw = ctx.measureText(label.toUpperCase()).width;
    ctx.strokeStyle = 'rgba(28,36,34,.2)';
    ctx.beginPath(); ctx.moveTo(60 + tw + 12, y - 4); ctx.lineTo(840, y - 4); ctx.stroke();
  }

  function drawRadar(ctx, cx, cy, R, values, labels) {
    var n = labels.length;
    function pt(i, r) {
      var a = -Math.PI / 2 + i * 2 * Math.PI / n;
      return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
    }
    for (var ring = 1; ring <= 5; ring++) {
      ctx.beginPath();
      for (var i = 0; i < n; i++) {
        var p = pt(i, R * ring / 5);
        i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]);
      }
      ctx.closePath();
      ctx.strokeStyle = ring === 5 ? 'rgba(28,36,34,.3)' : 'rgba(28,36,34,.1)';
      ctx.lineWidth = 1; ctx.stroke();
    }
    for (var j = 0; j < n; j++) {
      var q = pt(j, R);
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(q[0], q[1]);
      ctx.strokeStyle = 'rgba(28,36,34,.1)'; ctx.stroke();
    }
    var pts = [];
    for (var k = 0; k < n; k++) {
      var v = values[k];
      pts.push(pt(k, R * (v == null ? 0 : Math.max(5, v) / 100)));
    }
    ctx.beginPath();
    pts.forEach(function (p, i) { i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); });
    ctx.closePath();
    ctx.fillStyle = 'rgba(47,127,116,.18)'; ctx.fill();
    ctx.strokeStyle = '#2f7f74'; ctx.lineWidth = 1.6; ctx.stroke();
    pts.forEach(function (p) {
      ctx.beginPath(); ctx.arc(p[0], p[1], 2.2, 0, Math.PI * 2);
      ctx.fillStyle = '#2f7f74'; ctx.fill();
    });
    ctx.font = '10px "Microsoft YaHei", sans-serif';
    ctx.textBaseline = 'middle';
    for (var m = 0; m < n; m++) {
      var lp = pt(m, R + 17);
      var cos = Math.cos(-Math.PI / 2 + m * 2 * Math.PI / n);
      ctx.textAlign = Math.abs(cos) < 0.25 ? 'center' : (cos > 0 ? 'left' : 'right');
      ctx.fillStyle = values[m] == null ? 'rgba(28,36,34,.3)' : 'rgba(28,36,34,.78)';
      ctx.fillText(labels[m] + (values[m] == null ? '*' : ''), lp[0], lp[1]);
    }
  }

  global.renderCertificate = function (r, save) {
    var c = document.createElement('canvas');
    var dpr = 2;
    c.width = W * dpr; c.height = H * dpr;
    var ctx = c.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    /* 纸面 */
    ctx.fillStyle = '#f3ecdd';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(28,36,34,.045)';
    for (var yy = 0; yy < H; yy += 32) {
      ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(W, yy); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(28,36,34,.5)';
    ctx.lineWidth = 1;
    ctx.strokeRect(28, 28, W - 56, H - 56);

    /* 抬头 */
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = 'rgba(28,36,34,.55)';
    ctx.font = '11px "Cascadia Mono", Consolas, monospace';
    ctx.fillText('疾控中心 · 应急档案 · 编号 YQ-0917', 60, 72);

    ctx.fillStyle = '#1c2422';
    ctx.font = '700 34px "Songti SC", "SimSun", serif';
    ctx.fillText('暴发事件统计分析报告', 60, 118);

    ctx.font = '12.5px "Microsoft YaHei", sans-serif';
    ctx.fillStyle = 'rgba(28,36,34,.7)';
    ctx.fillText(r.modeLabel + '　|　' + r.nick + '　|　' + r.dateStr + '　|　用时 ' + r.durationStr, 60, 148);

    ctx.strokeStyle = '#1c2422'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(60, 160); ctx.lineTo(840, 160); ctx.stroke();

    /* 疫情结局 */
    section(ctx, '疫情结局 / OUTCOME', 196);
    var toneColor = r.ending && r.ending.tone === 'clean' ? '#2f7d54'
                  : r.ending && r.ending.tone === 'fail' ? '#b8402c' : '#a97c22';
    ctx.fillStyle = toneColor;
    ctx.font = '700 30px "Songti SC", "SimSun", serif';
    ctx.fillText('《' + (r.ending ? r.ending.name : '—') + '》', 60, 234);
    ctx.font = '13px "Microsoft YaHei", sans-serif';
    ctx.fillStyle = 'rgba(28,36,34,.72)';
    ctx.fillText(r.ending ? r.ending.tagline : '', 60, 260);

    /* 结局回放 */
    ctx.font = '12px "Microsoft YaHei", sans-serif';
    var ry = 292;
    if (!r.replay.length) {
      ctx.fillStyle = 'rgba(28,36,34,.5)';
      ctx.fillText('本次未涉及关键决策点（专项演练不写旗标）。', 60, ry);
      ry += 24;
    } else {
      r.replay.slice(0, 8).forEach(function (d) {
        ctx.fillStyle = d.ok ? '#2f7d54' : '#b8402c';
        ctx.font = '13px "Cascadia Mono", Consolas, monospace';
        ctx.fillText(d.ok ? '✔' : '✘', 62, ry);
        ctx.fillStyle = 'rgba(28,36,34,.6)';
        ctx.font = '11px "Cascadia Mono", Consolas, monospace';
        ctx.fillText(d.lv, 82, ry);
        ctx.fillStyle = '#1c2422';
        ctx.font = '12px "Microsoft YaHei", sans-serif';
        var txt = d.label + '：' + d.choice;
        ctx.fillText(txt, 132, ry);
        if (d.flag && !d.ok) {
          var tw = ctx.measureText(txt).width;
          ctx.fillStyle = d.corrected ? '#a97c22' : '#b8402c';
          ctx.font = '10.5px "Microsoft YaHei", sans-serif';
          ctx.fillText(d.corrected ? '［论证会已纠正］' : '［未纠正］', 132 + tw + 8, ry);
        }
        ry += 24;
      });
    }

    /* 双栏：左 关卡得分 / 右 雷达 */
    var colY = Math.max(ry + 26, 430);
    section(ctx, '知识评分 / KNOWLEDGE', colY);

    ctx.fillStyle = '#1c2422';
    ctx.font = '400 54px "Cascadia Mono", Consolas, monospace';
    ctx.fillText(String(r.total), 60, colY + 66);
    var sw = ctx.measureText(String(r.total)).width;
    ctx.font = '11px "Microsoft YaHei", sans-serif';
    ctx.fillStyle = 'rgba(28,36,34,.6)';
    ctx.fillText('总分 / 100', 60 + sw + 10, colY + 42);

    /* 评级章 */
    ctx.save();
    ctx.translate(60 + sw + 78, colY + 52);
    ctx.rotate(-0.05);
    ctx.strokeStyle = '#b8402c'; ctx.lineWidth = 1.6;
    ctx.strokeRect(-20, -20, 40, 40);
    ctx.fillStyle = '#b8402c';
    ctx.font = '700 22px "Songti SC", "SimSun", serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(r.grade, 0, 1);
    ctx.restore();
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';

    /* 关卡列表 */
    var ly = colY + 92;
    ctx.font = '11.5px "Microsoft YaHei", sans-serif';
    r.levels.forEach(function (l) {
      ctx.fillStyle = l.played ? 'rgba(28,36,34,.82)' : 'rgba(28,36,34,.32)';
      ctx.fillText(l.title.replace(' · ', '·'), 60, ly);
      ctx.textAlign = 'right';
      ctx.font = '11.5px "Cascadia Mono", Consolas, monospace';
      ctx.fillStyle = l.played ? '#1c2422' : 'rgba(28,36,34,.3)';
      ctx.fillText(l.played ? String(l.score) : '未实测', 300, ly);
      ctx.textAlign = 'left';
      ctx.font = '11.5px "Microsoft YaHei", sans-serif';
      ly += 21;
    });

    /* 雷达 */
    drawRadar(ctx, 650, colY + 130, 112, r.radarValues, r.radarLabels);
    ctx.fillStyle = 'rgba(28,36,34,.45)';
    ctx.font = '10px "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('* 未实测项不计入总分', 650, colY + 268);
    ctx.textAlign = 'left';

    /* 错题 */
    var wy = Math.max(ly, colY + 290) + 34;
    section(ctx, '错题与教材定位 / REVIEW LIST', wy);
    wy += 26;
    ctx.textAlign = 'left';
    if (!r.wrong.length) {
      ctx.fillStyle = '#2f7d54';
      ctx.font = '12.5px "Microsoft YaHei", sans-serif';
      ctx.fillText('本次无错题。', 60, wy);
      wy += 22;
    } else {
      r.wrong.slice(0, 5).forEach(function (w) {
        ctx.fillStyle = '#b8402c';
        ctx.font = '11.5px "Cascadia Mono", Consolas, monospace';
        ctx.fillText(w.qid, 60, wy);
        ctx.fillStyle = '#1c2422';
        ctx.font = '12px "Microsoft YaHei", sans-serif';
        var endY = wrapText(ctx, w.stem, 104, wy, 700, 18);
        ctx.fillStyle = 'rgba(28,36,34,.72)';
        ctx.font = '11.5px "Microsoft YaHei", sans-serif';
        ctx.fillText('正确结论：' + w.answer, 104, endY + 18);
        ctx.fillStyle = 'rgba(28,36,34,.45)';
        ctx.font = '10.5px "Microsoft YaHei", sans-serif';
        ctx.fillText(w.chapter, 104, endY + 34);
        wy = endY + 50;
      });
      if (r.wrong.length > 5) {
        ctx.fillStyle = 'rgba(28,36,34,.5)';
        ctx.font = '10.5px "Microsoft YaHei", sans-serif';
        ctx.fillText('（另有 ' + (r.wrong.length - 5) + ' 题未列出，见网页版成绩单）', 60, wy);
        wy += 20;
      }
    }

    /* 页脚 */
    ctx.strokeStyle = 'rgba(28,36,34,.35)';
    ctx.beginPath(); ctx.moveTo(60, H - 88); ctx.lineTo(840, H - 88); ctx.stroke();
    ctx.fillStyle = 'rgba(28,36,34,.6)';
    ctx.font = '11px "Microsoft YaHei", sans-serif';
    ctx.fillText('本成绩单由浏览器本地生成，数据未上传任何服务器。', 60, H - 62);
    ctx.textAlign = 'right';
    ctx.font = '12px "Cascadia Mono", Consolas, monospace';
    ctx.fillStyle = '#b8402c';
    ctx.fillText('防伪编号 ' + r.hash, 840, H - 62);
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(28,36,34,.42)';
    ctx.font = '10px "Microsoft YaHei", sans-serif';
    ctx.fillText('统计密室：疫线 72 小时 · v2.1　|　成绩单定位为自测工具，建议不直接计入课程考核', 60, H - 42);

    return c;
  };

  global.downloadCertificate = function (r, save) {
    var canvas = global.renderCertificate(r, save);
    var url = canvas.toDataURL('image/png');
    var a = document.createElement('a');
    a.href = url;
    a.download = '统计密室成绩单_' + (r.nick || '匿名') + '_' + r.hash + '.png';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

})(window);
