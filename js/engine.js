/* =========================================================
   engine.js — 视觉小说版引擎
   整屏场景 + 立绘进场 + 底部对话框 + 题目面板 + 档案浮层
   逻辑层（旗标 / 支线 / 复核 / 计分）与 v2 一致
   ========================================================= */
(function (global) {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var NAME = { chen: '老陈', lin: '林队', zhou: '小周', you: '你' };
  var POS = { chen: 'left', lin: 'right', zhou: 'center', you: 'center' };
  var TAIL = { left: '21%', center: '50%', right: '79%' };
  /* 答错时由谁提醒（按题目指定，缺省老陈） */
  var HINT_WHO = {
    '0-1':'lin','0-2':'lin','0-3':'lin','0-4':'chen',
    '1-3':'zhou','1-5':'zhou',
    '2-1':'zhou','2-4':'zhou',
    '4-2':'zhou',
    '5-3':'zhou','5-4':'zhou',
    '6-3':'lin','6-5':'lin',
    '7-2':'zhou','7-4':'lin','7-5':'zhou',
    '8-4':'lin',
    '9-4':'lin'
  };
  var HINT_LEAD = {
    chen: '先别急着填。',
    lin: '等一下——先想清楚这一步在做什么。',
    zhou: '我插一句，'
  };

  var App = {
    mode: 'full',
    player: { nick: '', gender: 'm' },
    save: null,
    scene: null,
    steps: [],
    cursor: 0,
    pending: [],
    elapsed: 0,
    tick: null,
    teacher: false,
    cast: {},
    history: [],
    typing: false,
    typeTimer: null,
    fullText: '',
    qOpen: false,
    docOpen: false,
    inReview: false,
    reviewPhase: 'line',
    reviewQueue: [],
    reviewIdx: 0,
    reviewLines: [],
    reviewLineIdx: 0,
    lastReport: null,
    lastEnding: null,
    pendingMode: null,
    bgName: '',
    hintMode: false,
    hintCb: null
  };

  /* ---------------- 基础 ---------------- */
  function show(id) {
    $$('.screen').forEach(function (s) { s.classList.remove('active'); });
    var el = $('#screen-' + id);
    if (el) el.classList.add('active');
    if (id === 'game') startClock(); else stopClock();
  }

  function toast(msg) {
    var t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._tid);
    t._tid = setTimeout(function () { t.classList.remove('show'); }, 2200);
  }

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c];
    });
  }

  function startClock() {
    if (App.tick) return;
    App.tick = setInterval(function () {
      App.elapsed++;
      var m = Math.floor(App.elapsed / 60), ss = App.elapsed % 60;
      var el = $('#hud-clock');
      if (el) el.textContent = (m < 10 ? '0' + m : m) + ':' + (ss < 10 ? '0' + ss : ss);
      if (App.save && App.elapsed % 15 === 0) { App.save.elapsed = App.elapsed; Store.save(App.save); }
    }, 1000);
  }
  function stopClock() { if (App.tick) { clearInterval(App.tick); App.tick = null; } }

  function buildIndex() {
    global.QINDEX = {};
    global.LEVELS.forEach(function (meta) {
      var sc = global.SCENES[meta.id];
      if (!sc) return;
      sc.questions.forEach(function (q) {
        global.QINDEX[q.id] = { q: q, level: meta.index, chapter: sc.chapter, scene: sc };
      });
    });
  }

  /* ---------------- 存档 ---------------- */
  function newSave(mode, opts) {
    var label = '完整行动';
    if (mode === 'chapter') label = '章节行动（自第 ' + LEVELS[opts.startIndex].num + ' 关进入）';
    if (mode === 'drill') label = '专项演练（第 ' + opts.drill.map(function (i) { return LEVELS[i].num; }).join('、') + ' 关）';
    return {
      v: 2, nick: App.player.nick, gender: App.player.gender,
      mode: mode, modeLabel: label,
      startIndex: opts.startIndex || 0, drill: opts.drill || [],
      level: opts.startIndex || 0,
      q: {}, flags: {}, decisions: [], review: {}, played: [],
      elapsed: 0, dateStr: new Date().toLocaleDateString('zh-CN'),
      finished: false, ending: null, createdAt: Date.now()
    };
  }

  function persist() {
    if (!App.save) return;
    App.save.elapsed = App.elapsed;
    Store.save(App.save);
  }

  /* ---------------- 开局 ---------------- */
  function startGame(mode, opts) {
    App.mode = mode;
    App.save = newSave(mode, opts);
    App.elapsed = 0;
    if (mode === 'drill') {
      App.save.drillCursor = 0;
      enterLevel(App.save.drill[0], { storyCard: true });
    } else {
      enterLevel(opts.startIndex || 0, { recapCard: mode === 'chapter' });
    }
  }

  function resumeGame() {
    var s = Store.load();
    if (!s) { toast('没有找到可继续的存档'); return; }
    App.save = s; App.mode = s.mode;
    App.player.nick = s.nick; App.player.gender = s.gender;
    App.elapsed = s.elapsed || 0;
    enterLevel(s.level, { resumed: true });
  }

  function pickIntro(scene) {
    if (scene.introIf) {
      var keys = Object.keys(scene.introIf);
      for (var i = 0; i < keys.length; i++) {
        if (App.save.flags[keys[i]]) return scene.introIf[keys[i]];
      }
    }
    return scene.intro || [];
  }

  function pickRecap(scene) {
    var r = scene.recap || {};
    var keys = Object.keys(r);
    for (var i = 0; i < keys.length; i++) {
      if (keys[i] !== 'default' && App.save.flags[keys[i]]) return r[keys[i]];
    }
    return r.default || '';
  }

  /* ---------------- 关卡 ---------------- */
  function enterLevel(idx, opt) {
    opt = opt || {};
    App.scene = global.SCENES[global.LEVELS[idx].id];
    App.save.level = idx;
    if (App.save.played.indexOf(idx) === -1) App.save.played.push(idx);

    App.inReview = false;
    App.qOpen = false;
    closeDoc(true);
    hideQ();
    clearCast();
    setBg(App.scene.bg || 'campus');

    var steps = [];
    if (opt.recapCard) steps.push({ kind: 'recap', text: global.ARCHIVE[idx] || '', sub: '档案速览 · 前情提要' });
    if (opt.storyCard) steps.push({ kind: 'recap', text: pickRecap(App.scene), sub: '情境卡 · 本关背景' });

    pickIntro(App.scene).forEach(function (b) { steps.push({ kind: 'beat', beat: b }); });
    if (App.scene.data) {
      App.scene.data.forEach(function (blk) { steps.push({ kind: 'data', data: [blk] }); });
    }
    App.scene.questions.forEach(function (q) { steps.push({ kind: 'q', q: q }); });
    (App.scene.outro || []).forEach(function (b) { steps.push({ kind: 'beat', beat: b }); });
    steps.push({ kind: 'levelEnd' });

    App.steps = steps;
    App.cursor = 0;
    App.pending = [];
    App.history = [];

    if (opt.resumed) {
      var firstOpen = -1;
      for (var i = 0; i < steps.length; i++) {
        if (steps[i].kind === 'q' && !App.save.q[steps[i].q.id]) { firstOpen = i; break; }
      }
      if (firstOpen > 0) {
        steps.splice(firstOpen, 0, { kind: 'beat', beat: { who: 'narr', text: '（本关已进行到中途，从上次未完成处继续。剧情与旗标均已恢复。）' } });
        App.cursor = firstOpen;
      } else if (firstOpen === -1) {
        App.cursor = steps.length - 1;
      }
    }

    $('#hud-level').textContent = App.scene.title;
    $('#hud-review').classList.add('hidden');
    $('#branch-tag').classList.add('hidden');
    renderDots();
    $('#dialog-wrap').classList.remove('hide');
    show('game');
    showLevelCard(global.LEVELS[idx], App.scene);

    if (opt.resumed && idx > 0) { ensureChar('chen'); ensureChar('lin'); }

    renderStep(App.steps[App.cursor]);
    persist();
  }

  function showLevelCard(meta, scene) {
    var el = $('#level-card');
    var num = meta.index === 0 ? '序 章' : ('第 ' + meta.num + ' 关');
    el.innerHTML = '<div class="lc"><div class="lc-num">' + num + '</div>' +
      '<div class="lc-title">' + esc(meta.title) + '</div>' +
      '<div class="lc-line"></div>' +
      '<div class="lc-sub">' + esc(scene.chapter || '') + '</div></div>';
    el.classList.add('show');
    clearTimeout(el._t);
    el._t = setTimeout(function () { el.classList.remove('show'); }, 1650);
  }

  function flash() {
    var f = $('#flash-layer');
    f.classList.remove('on'); void f.offsetWidth; f.classList.add('on');
  }
  function shake() {
    var st = $('#vn-stage');
    st.classList.remove('shake'); void st.offsetWidth; st.classList.add('shake');
  }

  function renderDots() {
    var host = $('#hud-dots');
    host.innerHTML = '';
    global.LEVELS.forEach(function (l) {
      var i = document.createElement('i');
      if (App.save.played.indexOf(l.index) !== -1) i.className = 'on';
      if (l.index === App.save.level) i.className = 'cur';
      host.appendChild(i);
    });
  }

  /* ---------------- 舞台 ---------------- */
  function setBg(name) {
    if (App.bgName === name) return;
    App.bgName = name;
    var host = $('#bg-layer');
    host.innerHTML = global.Art.sceneBg(name);
    // 重播入场缩放
    var svg = host.querySelector('svg');
    if (svg) { svg.style.animation = 'none'; void svg.offsetWidth; svg.style.animation = ''; }
  }

  function ensureChar(role) {
    if (!POS[role]) return null;
    if (App.cast[role]) return App.cast[role];
    var el = document.createElement('div');
    el.className = 'char ' + POS[role];
    el.dataset.role = role;
    el.innerHTML = global.Art.spriteHTML(role === 'you' ? ('player_' + (App.save.gender || 'm')) : role, 'normal');
    $('#cast').appendChild(el);
    App.cast[role] = el;
    void el.offsetWidth;
    el.classList.add('in');
    return el;
  }

  function updateExpr(role, expr) {
    var el = ensureChar(role);
    if (!el) return;
    if (el.dataset.expr === expr) return;
    el.dataset.expr = expr;
    el.innerHTML = global.Art.spriteHTML(role === 'you' ? ('player_' + (App.save.gender || 'm')) : role, expr);
  }

  function setActive(who) {
    Object.keys(App.cast).forEach(function (k) {
      App.cast[k].classList.toggle('active', k === who);
      App.cast[k].classList.toggle('dim', who !== 'narr' && k !== who);
    });
  }

  function clearCast() {
    Object.keys(App.cast).forEach(function (k) {
      var el = App.cast[k];
      el.classList.remove('in');
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 260);
    });
    App.cast = {};
  }

  function setTail(who) {
    var d = $('#dialog');
    if (!who || !POS[who]) { d.classList.add('narr'); return; }
    d.classList.remove('narr');
    d.style.setProperty('--tail-x', TAIL[POS[who]] || '50%');
  }

  /* ---------------- 打字机 ---------------- */
  function typeText(html) {
    var el = $('#dialog-text');
    App.fullText = html;
    var plain = String(html).replace(/<[^>]+>/g, '');
    App.typing = true;
    $('#next-hint').classList.add('hidden');
    clearInterval(App.typeTimer);
    var i = 0;
    el.textContent = '';
    if (plain.length === 0) { finishTyping(); return; }
    App.typeTimer = setInterval(function () {
      i++;
      el.textContent = plain.slice(0, i);
      if (i >= plain.length) finishTyping();
    }, 24);
  }

  function finishTyping() {
    clearInterval(App.typeTimer);
    App.typeTimer = null;
    App.typing = false;
    $('#dialog-text').innerHTML = App.fullText;
    $('#next-hint').classList.remove('hidden');
  }

  /* ---------------- 剧情帧 ---------------- */
  function showBeat(beat) {
    $('#dialog-wrap').classList.remove('hide');
    var who = beat.who;
    if (who === 'narr') {
      setActive('narr');
      setTail(null);
      $('#name-plate').className = 'name-plate hidden';
      typeText(beat.text);
      pushHistory('', beat.text, true);
      return;
    }
    var name = who === 'you' ? (App.save.nick || '你') : (NAME[who] || who);
    var plate = $('#name-plate');
    plate.className = 'name-plate who-' + who;
    plate.textContent = name;
    plate.classList.remove('hidden');
    updateExpr(who, beat.expr || 'normal');
    setActive(who);
    setTail(who);
    typeText(beat.text);
    pushHistory(name, beat.text, false);
  }

  function pushHistory(name, text, narr) {
    App.history.push({ name: name, text: text, narr: narr });
    if (App.history.length > 200) App.history.shift();
    if ($('#history-panel').classList.contains('show')) renderHistory();
  }

  function renderHistory() {
    var host = $('#history-panel');
    var h = '<h4>已读台词 · 回顾</h4>';
    App.history.slice(-80).forEach(function (it) {
      h += '<div class="h-item' + (it.narr ? ' narr' : '') + '">' +
        (it.name ? '<span class="h-who">' + esc(it.name) + '</span>' : '') +
        esc(it.text.replace(/<[^>]+>/g, '')) + '</div>';
    });
    host.innerHTML = h;
    host.scrollTop = host.scrollHeight;
  }

  /* ---------------- 档案浮层 ---------------- */
  function openDoc(cfg) {
    App.docOpen = true;
    var layer = $('#doc-layer');
    var body = '';
    if (cfg.html) body = cfg.html;
    layer.innerHTML = '<div class="doc-sheet">' +
      '<div class="doc-head"><span class="doc-title">' + esc(cfg.title || '档案') + '</span>' +
      '<span class="doc-sub">' + esc(cfg.sub || '') + '</span></div>' +
      '<div class="doc-body">' + body + '</div>' +
      '<div class="doc-foot"><button class="primary-btn" id="doc-next">' + esc(cfg.btn || '收起档案') + '</button></div>' +
      '</div>';
    layer.classList.add('show');
    layer.onclick = function (e) {
      if (e.target === layer) { /* 点击遮罩不关闭，避免误触 */ }
    };
    $('#doc-next').onclick = function () {
      closeDoc();
      if (cfg.onClose) cfg.onClose();
    };
    if (cfg.after) cfg.after(layer);
  }

  function closeDoc(silent) {
    var layer = $('#doc-layer');
    layer.classList.remove('show');
    if (!silent) setTimeout(function () { if (!layer.classList.contains('show')) layer.innerHTML = ''; }, 200);
    App.docOpen = false;
  }

  function tableHTML(b) {
    var h = '<table class="doc-table"><thead><tr>';
    b.head.forEach(function (t) { h += '<th>' + esc(t) + '</th>'; });
    h += '</tr></thead><tbody>';
    b.rows.forEach(function (r) {
      h += '<tr>';
      r.forEach(function (c, i) {
        h += '<td class="' + (b.mono || i > 0 ? 'num' : '') + '">' + esc(c) + '</td>';
      });
      h += '</tr>';
    });
    h += '</tbody></table>';
    if (b.note) h += '<div class="doc-note">' + b.note + '</div>';
    return h;
  }

  function docBlockHTML(b) {
    if (b.type === 'table') return tableHTML(b);
    if (b.type === 'chart') {
      return '<div class="doc-chart"><canvas data-chart="' + b.chartType + '"></canvas></div>' +
        (b.note ? '<div class="doc-note">' + b.note + '</div>' : '');
    }
    return '';
  }

  function paintCharts(host, blocks) {
    var cs = $$('canvas[data-chart]', host);
    var i = 0;
    blocks.forEach(function (b) {
      if (b.type !== 'chart') return;
      var c = cs[i++];
      if (!c) return;
      try {
        if (b.chartType === 'hist') global.Art.drawHist(c, b.groups);
        else if (b.chartType === 'scatter') global.Art.drawScatter(c, b);
      } catch (e) {}
    });
  }

  function openDataStep(blocks) {
    var b = blocks[0];
    openDoc({
      title: b.title || (b.type === 'table' ? '数据表' : '图表'),
      sub: '现场资料 · ' + global.LEVELS[App.save.level].title,
      html: docBlockHTML(b),
      btn: '收好，继续',
      after: function (layer) {
        var host = layer.querySelector('.doc-body');
        if (global.requestAnimationFrame) global.requestAnimationFrame(function () { paintCharts(host, blocks); });
        else paintCharts(host, blocks);
      },
      onClose: function () { next(); }
    });
  }

  /* ---------------- 题目 ---------------- */
  function panelHead(id, decision, extra) {
    return '<div class="q-head"><span class="q-id">' + esc(id) + '</span>' +
      (extra || '') +
      (decision ? '<span class="q-stamp">关键决策 · 影响剧情走向</span>' : '') + '</div>';
  }

  function showQuestion(q) {
    $('#dialog-wrap').classList.add('hide');
    $('#vn-stage').classList.add('q-open');
    App.qOpen = true;
    var panel = $('#qpanel');
    var rec0 = App.save.q[q.id] || {};
    var excluded = (rec0.wrongKeys || []).length;
    var h = panelHead(q.id, q.decision, excluded ? '<span class="q-hint-chip">已排除 ' + excluded + ' 项 · 再试一次</span>' : '');
    h += '<div class="q-stem">' + q.stem + '</div><div class="q-opts" id="q-opts"></div><div class="q-fb" id="q-fb" style="display:none"></div>';
    panel.innerHTML = h;
    panel.classList.add('show');
    panel.scrollTop = 0;

    var host = $('#q-opts');
    q.options.forEach(function (o) {
      var btn = document.createElement('button');
      btn.className = 'q-opt';
      btn.type = 'button';
      btn.dataset.key = o.key;
      btn.innerHTML = '<span class="k">' + o.key + '</span><span class="t">' + o.text + '</span>' +
        (App.teacher && o.correct ? '<span class="star">★</span>' : '');
      if (excluded && rec0.wrongKeys.indexOf(o.key) !== -1) {
        btn.classList.add('wrong');
        btn.disabled = true;
      }
      btn.onclick = function () { answer(q, o, btn); };
      host.appendChild(btn);
    });
  }

  function hideQ() {
    $('#vn-stage').classList.remove('q-open');
    var panel = $('#qpanel');
    panel.classList.remove('show');
    App.qOpen = false;
    setTimeout(function () { if (!panel.classList.contains('show')) panel.innerHTML = ''; }, 320);
  }

  function fbHTML(kind, head, body, why) {
    return '<div class="' + (kind === 'good' ? 'good' : 'bad') + '">' +
      '<div class="fb-h">' + head + '</div><div>' + body + '</div>' +
      (why ? '<div class="fb-w">' + why + '</div>' : '') + '</div>';
  }

  function qContinue(label, fn) {
    var panel = $('#qpanel');
    var foot = document.createElement('div');
    foot.className = 'q-foot';
    foot.innerHTML = '<button class="primary-btn" id="q-next">' + label + '</button>';
    panel.appendChild(foot);
    $('#q-next').onclick = fn;
    panel.scrollTop = panel.scrollHeight;
  }

  function answer(q, o, btn) {
    var rec = App.save.q[q.id] || (App.save.q[q.id] = { tries: 0, earned: 0, ok: false, done: false });
    if (rec.done) return;
    var fb = $('#q-fb');
    var isBranch = !!(o.branch && App.scene.branches && App.scene.branches[o.branch]);

    if (o.correct) {
      var earn = rec.tries > 0 ? 0.5 : 1;
      rec.earned = earn; rec.ok = true; rec.done = true; rec.tries++;
      btn.classList.add('correct');
      $$('#q-opts .q-opt').forEach(function (b) { b.disabled = true; if (b !== btn) b.classList.add('dim'); });
      if (q.flag) recordDecision(q, o, true);
      flash();
      fb.style.display = 'block';
      fb.innerHTML = fbHTML('good', '答对 · ' + (earn === 1 ? '满分' : '半分（经过一次解析）'),
        '你选择了 <b>' + o.key + '. ' + o.text + '</b>。' + (q.result ? '<br>' + q.result : ''),
        q.explain || '');
      qContinue('继续', function () { hideQ(); next(); });
      persist();
      return;
    }

    if (isBranch || o.setsFlag) {
      rec.earned = 0; rec.ok = false; rec.done = true; rec.tries++;
      btn.classList.add('wrong');
      $$('#q-opts .q-opt').forEach(function (b) { b.disabled = true; if (b !== btn) b.classList.add('dim'); });
      if (q.flag) setFlag(q.flag);
      recordDecision(q, o, false);
      fb.style.display = 'block';
      fb.innerHTML = fbHTML('bad', '已写入剧情后果',
        '你选择了 <b>' + o.key + '. ' + o.text + '</b>。' + (o.coach ? '<br>' + o.coach : ''),
        q.explain || '');

      if (isBranch) {
        var br = App.scene.branches[o.branch];
        App.pending = br.scenes.map(function (s) { return { kind: 'beat', beat: s, branch: true }; });
        if (br.rejoin) App.pending.push({ kind: 'beat', beat: { who: 'narr', text: br.rejoin } });
      }
      qContinue(isBranch ? '跟着这条时间线走' : '继续', function () { hideQ(); next(); });
      persist();
      return;
    }

    rec.tries = (rec.tries || 0) + 1;
    rec.wrongKeys = rec.wrongKeys || [];
    if (rec.wrongKeys.indexOf(o.key) === -1) rec.wrongKeys.push(o.key);
    btn.classList.add('wrong');
    btn.disabled = true;
    shake();

    if (rec.tries >= 3) {
      rec.done = true; rec.earned = 0;
      $$('#q-opts .q-opt').forEach(function (b) {
        b.disabled = true;
        if (b.dataset.key !== o.key) {
          var opt = q.options.filter(function (x) { return x.key === b.dataset.key; })[0];
          if (opt && opt.correct) b.classList.add('correct');
          else b.classList.add('dim');
        }
      });
      fb.style.display = 'block';
      fb.innerHTML = fbHTML('bad', '本题不得分 · 正确答案已标出',
        '连着几次都没踩中要点，老陈把这一步讲了一遍。', q.explain || '');
      qContinue('继续', function () { hideQ(); next(); });
    } else {
      /* 不揭晓答案：由另一个角色给提醒，再回到题目重答 */
      hideQ();
      showHint(q, o, function () { showQuestion(q); });
    }
    persist();
  }

  function showHint(q, o, cb) {
    var who = q.hintWho || HINT_WHO[q.id] || 'chen';
    var lead = HINT_LEAD[who] || '';
    var body = o.coach || '这一步的前提条件不对，回到题干再看看。';
    var text = lead + body;
    App.hintMode = true;
    App.hintCb = cb;

    ensureChar(who);
    updateExpr(who, 'think');
    setActive(who);
    setTail(who);
    $('#dialog-wrap').classList.remove('hide');
    var plate = $('#name-plate');
    plate.className = 'name-plate who-' + who;
    plate.textContent = NAME[who] || who;
    plate.classList.remove('hidden');
    typeText(text);
    pushHistory(NAME[who] || who, text, false);
  }

  function setFlag(flag) {
    if (!flag || !flag.id) return;
    if (App.save.flags[flag.id]) return;
    App.save.flags[flag.id] = {
      level: global.LEVELS[App.save.level].index,
      sev: flag.severity || (global.FLAGS[flag.id] && global.FLAGS[flag.id].sev) || 'minor',
      corrected: false
    };
  }

  function recordDecision(q, o, ok) {
    if (!q.flag) return;
    var id = q.flag.id;
    var exists = App.save.decisions.filter(function (d) { return d.flag === id; })[0];
    if (exists) {
      if (ok && !exists.ok) { exists.ok = true; exists.choice = o.text; exists.qid = q.id; }
      return;
    }
    var meta = global.FLAGS[id] || {};
    App.save.decisions.push({
      level: global.LEVELS[App.save.level].index,
      qid: q.id, flag: id,
      label: meta.short || meta.label || id,
      choice: o.text, ok: ok
    });
  }

  /* ---------------- 步骤渲染 ---------------- */
  function renderStep(step) {
    if (!step) return;
    if (!step.branch) $('#branch-tag').classList.add('hidden');

    if (step.kind === 'recap') {
      openDoc({
        title: '档案速览',
        sub: step.sub || '前情提要',
        html: '<div class="doc-note" style="font-size:13.5px;line-height:2;color:#3b4038;">' + esc(step.text) + '</div>',
        btn: '进入现场',
        onClose: function () { next(); }
      });
      return;
    }

    if (step.kind === 'beat') {
      if (step.branch) $('#branch-tag').classList.remove('hidden');
      showBeat(step.beat);
      return;
    }

    if (step.kind === 'data') {
      openDataStep(step.data);
      return;
    }

    if (step.kind === 'q') {
      showQuestion(step.q);
      return;
    }

    if (step.kind === 'levelEnd') {
      finishLevel();
      return;
    }
  }

  function next() {
    if (App.pending.length) { renderStep(App.pending.shift()); return; }
    App.cursor++;
    if (App.cursor >= App.steps.length) { finishLevel(); return; }
    renderStep(App.steps[App.cursor]);
    persist();
  }

  function advance() {
    if (App.typing) { finishTyping(); return; }
    if (App.hintMode) {
      App.hintMode = false;
      var cb = App.hintCb; App.hintCb = null;
      if (cb) cb();
      return;
    }
    if (App.docOpen || App.qOpen) return;
    if (App.inReview) {
      if (App.reviewPhase === 'line') { nextReviewLine(); return; }
      return;
    }
    next();
  }

  /* ---------------- 关卡收尾 ---------------- */
  function finishLevel() {
    persist();
    var idx = App.save.level;
    var isLast = idx >= global.LEVELS.length - 1;

    if (App.mode === 'drill') {
      var cur = App.save.drillCursor || 0;
      if (cur + 1 < App.save.drill.length) {
        App.save.drillCursor = cur + 1;
        enterLevel(App.save.drill[cur + 1], { storyCard: true });
        return;
      }
      toReport(true);
      return;
    }

    if (!isLast) { enterLevel(idx + 1, {}); return; }

    var needReview = Object.keys(App.save.flags).filter(function (k) {
      var f = App.save.flags[k];
      return f.sev === 'critical' || f.sev === 'moderate';
    });
    if (needReview.length) startReview();
    else toEnding();
  }

  /* ---------------- 复核 ---------------- */
  function startReview() {
    App.inReview = true;
    App.qOpen = false;
    App.docOpen = false;
    hideQ();
    closeDoc(true);
    clearCast();
    setBg('meeting');
    $('#hud-level').textContent = '终幕 · 专家论证会';
    $('#hud-review').classList.remove('hidden');
    $('#branch-tag').classList.add('hidden');
    $('#dialog-wrap').classList.remove('hide');

    App.reviewQueue = global.REVIEW_ORDER.filter(function (id) { return App.save.flags[id]; });
    App.reviewIdx = 0;
    App.reviewPhase = 'line';
    App.reviewLines = [
      '上午九点，专家论证会。长桌一圈人，你的报告摊在中间。',
      '主持人：「我们按你做的每一次方法选择，过一遍。」'
    ];
    App.reviewLineIdx = 0;
    showBeat({ who: 'narr', text: App.reviewLines[0] });
    App.reviewLineIdx = 1;
  }

  function nextReviewLine() {
    if (App.reviewLineIdx < App.reviewLines.length) {
      var t = App.reviewLines[App.reviewLineIdx++];
      showBeat({ who: 'narr', text: t });
      return;
    }
    App.reviewPhase = 'q';
    renderReview();
  }

  function renderReview() {
    if (App.reviewIdx >= App.reviewQueue.length) { toEnding(); return; }
    var id = App.reviewQueue[App.reviewIdx];
    var item = global.REVIEW[id];
    if (!item) { App.reviewIdx++; renderReview(); return; }

    ensureChar('chen');
    updateExpr('chen', 'firm');
    setActive('chen');
    setTail('chen');
    $('#dialog-wrap').classList.add('hide');

    App.qOpen = true;
    var panel = $('#qpanel');
    var h = panelHead('复核 ' + (App.reviewIdx + 1) + ' / ' + App.reviewQueue.length, false,
      '<span class="q-id" style="margin-left:6px;">' + esc(item.lv) + '</span>');
    h += '<div class="q-stem">专家：' + item.question + '</div><div class="q-opts" id="q-opts"></div><div class="q-fb" id="q-fb" style="display:none"></div>';
    panel.innerHTML = h;
    panel.classList.add('show');
    panel.scrollTop = 0;

    var host = $('#q-opts');
    item.options.forEach(function (o, i) {
      var btn = document.createElement('button');
      btn.className = 'q-opt';
      btn.type = 'button';
      btn.innerHTML = '<span class="k">' + 'ABC'[i] + '</span><span class="t">' + o.text + '</span>' +
        (App.teacher && o.correct ? '<span class="star">★</span>' : '');
      btn.onclick = function () { answerReview(id, item, o, btn); };
      host.appendChild(btn);
    });
  }

  function answerReview(id, item, o, btn) {
    if (App.save.review[id]) return;
    var fb = $('#q-fb');
    $$('#q-opts .q-opt').forEach(function (b) {
      b.disabled = true;
      if (b !== btn) b.classList.add('dim');
    });
    btn.classList.add(o.correct ? 'correct' : 'wrong');
    fb.style.display = 'block';
    if (o.correct) {
      App.save.flags[id].corrected = true;
      App.save.review[id] = { ok: true };
      fb.innerHTML = fbHTML('good', '已纠正 · 记录更新', item.ok, '');
    } else {
      App.save.review[id] = { ok: false };
      fb.innerHTML = fbHTML('bad', '维持原判', item.no || (o.coach || ''), '');
    }
    qContinue(App.reviewIdx + 1 >= App.reviewQueue.length ? '结束论证会' : '下一位专家', function () {
      hideQ();
      App.reviewIdx++;
      App.reviewPhase = 'q';
      renderReview();
    });
    persist();
  }

  /* ---------------- 结局 ---------------- */
  function toEnding() {
    var result = global.computeEnding(App.save);
    App.lastEnding = result;
    App.save.ending = result.key;
    App.save.finished = true;
    persist();
    show('ending');
    var bg = $('#ending-bg');
    bg.innerHTML = global.Art.sceneBg(result.key === 'fail' ? 'campus' : 'dawn');

    var html = '';
    html += '<div class="ending-kicker">' + result.title + '</div>';
    html += '<div class="ending-seal">' + global.Art.seal(result.tone) + '</div>';
    html += '<h1 class="ending-name ' + result.tone + '">《' + result.name + '》</h1>';
    html += '<p style="color:#a9b6b0;font-size:13px;letter-spacing:.08em;margin:2px 0 0;">' + result.tagline + '</p>';
    html += '<div class="ending-desc">';
    result.desc.forEach(function (p) { html += '<p>' + p.replace(/\{nick\}/g, App.save.nick || '你') + '</p>'; });
    result.notes.forEach(function (n) { html += '<p class="ending-note">· ' + n + '</p>'; });
    html += '</div>';
    html += '<div class="ending-stats">';
    html += '<div><b>' + result.score + '</b><span>疫情结局分</span></div>';
    html += '<div><b>' + result.items.length + '</b><span>失分决策</span></div>';
    html += '<div><b>' + result.items.filter(function (i) { return i.corrected; }).length + '</b><span>论证会已纠正</span></div>';
    html += '</div>';
    html += '<div class="ending-actions">' +
      '<button class="primary-btn" id="btn-to-report">查看成绩单</button>' +
      '<button class="ghost-btn" id="btn-to-title">返回主菜单</button></div>';
    $('#ending-inner').innerHTML = html;
    $('#btn-to-report').onclick = function () { toReport(false); };
    $('#btn-to-title').onclick = function () { goTitle(); };
  }

  /* ---------------- 成绩单 ---------------- */
  function toReport(drillOnly) {
    var ending = App.lastEnding;
    if (!ending && App.save.ending) { ending = global.computeEnding(App.save); App.lastEnding = ending; }
    if (drillOnly) ending = null;
    var r = global.buildReport(App.save, ending);
    r.hash = global.hashCode(r.nick + '|' + r.total + '|' + JSON.stringify(App.save.q) + '|' + App.save.createdAt);
    App.lastReport = r;
    App.save.finished = true;
    renderReport(r);
    show('report');
    persist();
    try { global.submitScore({ nick: r.nick, mode: r.mode, score: r.total, ending: r.ending ? r.ending.key : '', hash: r.hash, detail: App.save.q }); } catch (e) {}
  }

  function renderReport(r) {
    var nick = esc(r.nick);
    var h = '';
    h += '<div class="rc-head"><div><h2>暴发事件统计分析报告</h2>' +
      '<div class="meta">' + esc(r.modeLabel) + '　|　' + nick + '　|　' + esc(r.dateStr) + '　|　用时 ' + r.durationStr + '</div></div>' +
      '<div class="avatar">' + global.Art.sprite('player_' + r.gender, 'smile') + '</div></div>';
    h += '<div class="rc-grid"><div>';

    h += '<div class="rc-block"><h3>疫情结局</h3>';
    if (r.ending) {
      h += '<div style="font-family:var(--serif);font-size:22px;letter-spacing:.06em;">《' + r.ending.name + '》</div>' +
        '<div style="font-size:12.5px;color:#4b5148;margin-top:4px;">' + esc(r.ending.tagline) + '</div>' +
        '<div style="font-size:12px;color:#8a806d;margin-top:6px;">结局分 ' + r.ending.score + ' / 100（旗标扣分 ' +
        r.ending.items.length + ' 项，已纠正 ' + r.ending.items.filter(function (i) { return i.corrected; }).length + ' 项）</div>';
    } else {
      h += '<div style="font-size:13px;color:#8a806d;">专项演练不结算疫情结局，只出知识点报告。</div>';
    }
    h += '</div>';

    h += '<div class="rc-block"><h3>关键决策回放</h3>';
    if (!r.replay.length) {
      h += '<div style="font-size:12.5px;color:#8a806d;">本次未触发关键决策点（专项演练不写旗标）。</div>';
    } else {
      h += '<ul class="replay-list">';
      r.replay.forEach(function (d) {
        h += '<li><span class="mark ' + (d.ok ? 'ok' : 'no') + '">' + (d.ok ? '✔' : '✘') + '</span>' +
          '<span class="lv">' + d.lv + '</span><span>' + esc(d.label) + '：' + esc(d.choice) +
          (!d.ok && d.flag ? '<span class="fix">' + (d.corrected ? '［已纠正］' : '［未纠正］') + '</span>' : '') +
          '</span></li>';
      });
      h += '</ul>';
    }
    h += '</div>';

    h += '<div class="rc-block"><h3>错题与教材定位</h3>';
    if (!r.wrong.length) h += '<div style="font-size:12.5px;color:#2f7d54;">本次无错题。</div>';
    else {
      h += '<ul class="wrong-list">';
      r.wrong.forEach(function (w) {
        h += '<li><b>' + w.qid + '</b>　' + esc(w.stem) + '<span class="src">正确结论：' + esc(w.answer) + '　·　' + esc(w.chapter) + '</span></li>';
      });
      h += '</ul>';
    }
    h += '</div>';

    h += '</div><div>';
    h += '<div class="rc-block"><h3>知识评分</h3><div class="score-big"><b>' + r.total + '</b>' +
      '<span style="font-size:12px;color:#8a806d;">/ 100</span><span class="grade">' + r.grade + '</span></div></div>';
    h += '<div class="rc-block"><h3>知识点雷达</h3><div class="radar-box"><canvas id="radar-canvas"></canvas></div>' +
      '<div style="font-size:10.5px;color:#8a806d;margin-top:6px;">* 未实测项不计入总分</div></div>';
    h += '<div class="rc-block"><h3>各关得分</h3><table class="doc-table"><tbody>';
    r.levels.forEach(function (l) {
      h += '<tr><td style="font-size:12px;' + (l.played ? '' : 'color:#a9a294;') + '">' + esc(l.title) + '</td>' +
        '<td class="num" style="text-align:right;' + (l.played ? '' : 'color:#a9a294;') + '">' +
        (l.played ? l.score : '未实测') + '</td></tr>';
    });
    h += '</tbody></table></div>';
    h += '</div></div>';

    h += '<div class="rc-foot"><span>本成绩单由浏览器本地生成，数据未上传任何服务器</span>' +
      '<span>防伪编号 <span class="hash">' + r.hash + '</span></span></div>';

    $('#report-card').innerHTML = h;
    var cv = $('#radar-canvas');
    if (cv) global.drawRadar(cv, r.radarValues, r.radarLabels, { size: 320 });
  }

  /* ---------------- 导航 ---------------- */
  function goTitle() {
    persist();
    var s = Store.load();
    var b = $('#btn-resume');
    if (s && !s.finished) {
      b.classList.remove('hidden');
      b.textContent = '继续上次进度 · ' + (global.LEVELS[s.level] ? global.LEVELS[s.level].num : '') + ' 关';
    } else b.classList.add('hidden');
    $('#title-bg').innerHTML = global.Art.sceneBg('campus');
    show('title');
  }

  function openRole(mode) {
    App.pendingMode = mode;
    $('#input-nick').value = App.player.nick || '';
    show('role');
  }

  function openMap(mode) {
    App.mode = mode;
    var host = $('#timeline');
    host.innerHTML = '';
    var selected = [];
    if (mode === 'chapter') {
      $('#map-kicker').textContent = '章节行动 · 选择进入的关卡';
      $('#map-note').textContent = '未玩的关卡按标准答案处理，不会向结局注入错误旗标；进入时先播一张档案速览，把前几关的关键结论补齐。';
      $('#btn-map-start').textContent = '从该关卡开始';
      selected = [1];
    } else {
      $('#map-kicker').textContent = '专项演练 · 任选 1～N 个关卡';
      $('#map-note').textContent = '只做题，不写旗标，不看结局；结束后出知识点报告。可多选。';
      $('#btn-map-start').textContent = '开始演练';
    }
    var s = Store.load();

    global.LEVELS.forEach(function (l) {
      var b = document.createElement('button');
      b.className = 'node';
      b.dataset.idx = l.index;
      b.innerHTML = '<span class="num">' + l.num + '</span><span class="dot"></span>' +
        '<span class="nm">' + esc(l.mapTitle || l.title) + '</span>' +
        '<span class="kp">' + esc(l.mapKp || l.kp) + '</span>';
      if (s && s.played && s.played.indexOf(l.index) !== -1) b.classList.add('done');
      b.onclick = function () {
        if (mode === 'chapter') {
          $$('.node', host).forEach(function (n) { n.classList.remove('selected'); });
          b.classList.add('selected');
          selected = [l.index];
        } else {
          var k = selected.indexOf(l.index);
          if (k === -1) selected.push(l.index); else selected.splice(k, 1);
          b.classList.toggle('selected', selected.indexOf(l.index) !== -1);
        }
      };
      if (mode === 'chapter' && l.index === 1) b.classList.add('selected');
      host.appendChild(b);
    });

    $('#btn-map-start').onclick = function () {
      if (mode === 'chapter') startGame('chapter', { startIndex: selected[0] || 1 });
      else {
        if (!selected.length) { toast('至少选择 1 个关卡'); return; }
        selected.sort(function (a, b) { return a - b; });
        startGame('drill', { drill: selected, startIndex: selected[0] });
      }
    };
    show('map');
  }

  /* ---------------- 事件 ---------------- */
  function bind() {
    $$('.menu-btn').forEach(function (b) {
      b.onclick = function () {
        var mode = b.dataset.mode;
        if (!App.player.nick) { openRole(mode); return; }
        if (mode === 'full') startGame('full', { startIndex: 0 });
        else openMap(mode);
      };
    });

    $('#btn-role-ok').onclick = function () {
      var nick = ($('#input-nick').value || '').trim().slice(0, 12);
      if (!nick) { toast('给报告写个称呼吧'); $('#input-nick').focus(); return; }
      App.player.nick = nick;
      var mode = App.pendingMode || 'full';
      if (mode === 'full') startGame('full', { startIndex: 0 });
      else openMap(mode);
    };
    $('#input-nick').addEventListener('keydown', function (e) { if (e.key === 'Enter') $('#btn-role-ok').click(); });

    $$('.gender-card').forEach(function (c) {
      c.onclick = function () {
        $$('.gender-card').forEach(function (x) { x.classList.remove('active'); });
        c.classList.add('active');
        App.player.gender = c.dataset.gender;
      };
    });

    $('#btn-resume').onclick = resumeGame;
    $('#btn-save-quit').onclick = function () {
      persist();
      toast('已存档，下次可从本关未答处继续');
      goTitle();
    };
    $$('[data-back]').forEach(function (b) { b.onclick = goTitle; });
    $('#btn-help').onclick = function () { show('help'); };
    $('#btn-report-back').onclick = goTitle;
    $('#btn-print').onclick = function () { global.print(); };
    $('#btn-png').onclick = function () {
      if (!App.lastReport) return;
      try { global.downloadCertificate(App.lastReport, App.save); toast('成绩单已生成，请查看浏览器下载'); }
      catch (e) { toast('生成失败：' + e.message); }
    };

    $('#btn-history').onclick = function (e) {
      e.stopPropagation();
      var p = $('#history-panel');
      if (p.classList.contains('show')) p.classList.remove('show');
      else { renderHistory(); p.classList.add('show'); }
    };

    $('#vn-stage').addEventListener('click', function (e) {
      if (e.target.closest('.hud, .qpanel, .doc-layer, .history-panel, button')) return;
      advance();
    });

    document.addEventListener('keydown', function (e) {
      if (document.activeElement && document.activeElement.tagName === 'INPUT') return;
      if (e.key === ' ' || e.key === 'Enter') {
        if (App.qOpen) {
          var n = $('#q-next');
          if (n) { e.preventDefault(); n.click(); }
          return;
        }
        if (App.docOpen) {
          var d = $('#doc-next');
          if (d) { e.preventDefault(); d.click(); }
          return;
        }
        e.preventDefault();
        advance();
        return;
      }
      if (['1', '2', '3', '4', '5'].indexOf(e.key) !== -1) {
        var idx = parseInt(e.key, 10) - 1;
        var opts = $$('#q-opts .q-opt');
        if (opts[idx] && !opts[idx].disabled) opts[idx].click();
      }
      if (e.key === 'Escape') $('#history-panel').classList.remove('show');
    });
  }

  function initMotes() {
    var host = $('#motes');
    if (!host) return;
    var h = '';
    for (var i = 0; i < 18; i++) {
      var l = (Math.random() * 100).toFixed(1);
      var d = (9 + Math.random() * 11).toFixed(1);
      var dl = (-Math.random() * 14).toFixed(1);
      var sz = (2 + Math.random() * 2.4).toFixed(1);
      h += '<i style="left:' + l + '%; bottom:-10vh; width:' + sz + 'px; height:' + sz +
           'px; animation-duration:' + d + 's; animation-delay:' + dl + 's;"></i>';
    }
    host.innerHTML = h;
  }

  function init() {
    buildIndex();
    initMotes();
    App.teacher = /[?&]teacher=1/.test(location.search);
    $$('[data-avatar]').forEach(function (el) { el.innerHTML = global.Art.spriteHTML(el.dataset.avatar, 'smile'); });
    $('#title-bg').innerHTML = global.Art.sceneBg('campus');
    var stage = $('#vn-stage');
    if (stage) {
      stage.addEventListener('mousemove', function (e) {
        var r = stage.getBoundingClientRect();
        var dx = (e.clientX - r.left) / r.width - .5;
        var dy = (e.clientY - r.top) / r.height - .5;
        var bg = $('#bg-layer');
        if (bg) bg.style.transform = 'translate3d(' + (dx * -10).toFixed(1) + 'px,' + (dy * -7).toFixed(1) + 'px,0) scale(1.01)';
      });
    }
    bind();
    goTitle();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  global.App = App;
})(window);
