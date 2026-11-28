/* =========================================================
   art.js — 视觉小说版美术层
   · sceneBg(name)  整屏场景插画（内联 SVG，漫画描边 + 网点）
   · sprite(role,e) 角色立绘（半身，多表情）
   · 图表与结局印章沿用
   ========================================================= */
(function (global) {

  var INK = '#20262b';

  function uid() { return 'g' + Math.random().toString(36).slice(2, 8); }

  /* ================= 立绘 ================= */
  var PRESET = {
    player_m: { skin:'#f7dcc0', shade:'#e6bb9b', hair:'#232a33', coat:'#2f5c58', coat2:'#254a47',
                shirt:'#f2ece0', shirt2:'#ddd5c5', style:'short', coatStyle:'jacket', badge:true },
    player_f: { skin:'#f9e0c6', shade:'#e9c1a1', hair:'#2a2220', coat:'#2f5c58', coat2:'#254a47',
                shirt:'#f2ece0', shirt2:'#ddd5c5', style:'bob', coatStyle:'jacket', badge:true },
    chen:     { skin:'#eed3b6', shade:'#dcb794', hair:'#b9bfc0', coat:'#f7f4ec', coat2:'#ded9cb',
                shirt:'#dde5e8', shirt2:'#c6d0d4', style:'gray', coatStyle:'lab', glasses:true, age:true },
    lin:      { skin:'#f3d7b8', shade:'#e0b894', hair:'#1e252c', coat:'#22384a', coat2:'#182b3a',
                shirt:'#dbe4e8', shirt2:'#c2ced3', style:'short', coatStyle:'uniform', collar:'#b8402c' },
    zhou:     { skin:'#f8dfc4', shade:'#e7bf9c', hair:'#2a2320', coat:'#f7f4ec', coat2:'#ded9cb',
                shirt:'#d8e6e3', shirt2:'#bfd0cc', style:'messy', coatStyle:'lab', mask:true }
  };

  function eyes(expr) {
    var e = '';
    var lx = 176, rx = 244, ey = 172;
    if (expr === 'smile') {
      return '<path d="M158 ' + ey + ' q18 -14 36 0" stroke="' + INK + '" stroke-width="4.2" fill="none" stroke-linecap="round"/>' +
             '<path d="M226 ' + ey + ' q18 -14 36 0" stroke="' + INK + '" stroke-width="4.2" fill="none" stroke-linecap="round"/>';
    }
    var h = (expr === 'firm') ? 0.76 : 1;
    var w = (expr === 'surprise') ? 1.08 : 1;
    var pupil = (expr === 'surprise') ? 4 : 5.6;
    [lx, rx].forEach(function (cx) {
      e += '<g transform="translate(' + cx + ',' + ey + ') scale(' + w + ',' + h + ')">' +
           '<path d="M-18 0 q18 -17 36 0 q-18 15 -36 0 z" fill="#fffdf8" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round"/>' +
           '<circle cx="0" cy="-1" r="8.6" fill="#4f5c60"/>' +
           '<circle cx="0" cy="-1" r="' + pupil + '" fill="#1d2429"/>' +
           '<circle cx="-3" cy="-4.4" r="2.3" fill="#fff"/>' +
           '<path d="M-18 0 q18 -17 36 0" stroke="' + INK + '" stroke-width="4.2" fill="none" stroke-linecap="round"/>' +
           '</g>';
    });
    return e;
  }

  function brows(expr) {
    var s = 'stroke="' + INK + '" stroke-width="4" fill="none" stroke-linecap="round"';
    if (expr === 'surprise') return '<path d="M160 146 q18 -11 36 -4" ' + s + '/><path d="M224 142 q18 -7 36 4" ' + s + '/>';
    if (expr === 'firm')     return '<path d="M158 150 l38 7" ' + s + '/><path d="M262 150 l-38 7" ' + s + '/>';
    if (expr === 'worry')    return '<path d="M160 144 l34 9" ' + s + '/><path d="M260 144 l-34 9" ' + s + '/>';
    if (expr === 'think')    return '<path d="M160 150 q18 -7 36 0" ' + s + '/><path d="M224 142 q18 -9 36 2" ' + s + '/>';
    return '<path d="M160 148 q18 -9 36 -2" ' + s + '/><path d="M224 146 q18 -7 36 2" ' + s + '/>';
  }

  function mouth(expr) {
    var c = '#a5563f';
    if (expr === 'surprise') return '<ellipse cx="210" cy="220" rx="9" ry="11" fill="' + c + '" stroke="' + INK + '" stroke-width="2.4"/>';
    if (expr === 'firm')     return '<path d="M198 220 q12 3 24 -1" stroke="' + INK + '" stroke-width="3.2" fill="none" stroke-linecap="round"/>';
    if (expr === 'smile')    return '<path d="M195 216 q15 12 30 0" stroke="' + INK + '" stroke-width="3.2" fill="none" stroke-linecap="round"/>';
    if (expr === 'worry')    return '<path d="M197 223 q13 -8 26 0" stroke="' + INK + '" stroke-width="3" fill="none" stroke-linecap="round"/>';
    if (expr === 'think')    return '<path d="M198 220 q12 4 24 -3" stroke="' + INK + '" stroke-width="3" fill="none" stroke-linecap="round"/>';
    return '<path d="M197 218 q13 6 26 -1" stroke="' + INK + '" stroke-width="3" fill="none" stroke-linecap="round"/>';
  }

  function hairFront(style, color, dark) {
    if (style === 'bob') {
      return '<path d="M210 82 c-52 0 -82 30 -82 74 c0 40 4 74 12 98 l24 -9 c-9 -27 -11 -55 -9 -78 c3 -27 24 -44 55 -44 c31 0 52 17 55 44 c2 23 0 51 -9 78 l24 9 c8 -24 12 -58 12 -98 c0 -44 -30 -74 -82 -74 z" fill="' + color + '" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/>' +
             '<path d="M146 124 q42 -34 82 -20 q-34 8 -50 26 q-16 16 -32 -6 z" fill="' + dark + '" opacity=".38"/>';
    }
    if (style === 'gray') {
      return '<path d="M210 82 c-46 0 -74 26 -76 62 c-1 10 0 18 2 24 l14 -6 c-2 -10 -2 -20 0 -28 c8 12 20 18 34 18 c10 0 18 -2 26 -6 c8 4 16 6 26 6 c14 0 26 -6 34 -18 c2 8 2 18 0 28 l14 6 c2 -6 3 -14 2 -24 c-2 -36 -30 -62 -74 -62 z" fill="' + color + '" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/>' +
             '<path d="M158 122 q26 -22 56 -22 q-20 12 -30 26 q-12 14 -26 -4 z" fill="#ffffff" opacity=".22"/>' +
             '<path d="M148 100 q16 -12 34 -14" stroke="#eef2f2" stroke-width="3" fill="none" opacity=".35" stroke-linecap="round"/>';
    }
    if (style === 'messy') {
      return '<path d="M210 82 c-52 0 -80 30 -80 72 l0 16 l15 -10 l5 16 l14 -18 l7 15 l12 -20 l9 16 l10 -18 l10 18 l9 -16 l12 20 l7 -15 l14 18 l5 -16 l15 10 l0 -16 c0 -42 -28 -72 -80 -72 z" fill="' + color + '" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/>';
    }
    return '<path d="M210 84 c-46 0 -74 26 -76 60 c-1 12 0 22 2 28 l16 -6 c-2 -10 -2 -20 0 -28 c10 12 28 19 52 18 c22 -1 38 -8 46 -18 c2 8 2 18 0 28 l16 6 c2 -6 3 -16 2 -28 c-2 -34 -30 -60 -58 -60 z" fill="' + color + '" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/>' +
           '<path d="M150 128 q36 -30 76 -24 q-30 8 -44 24 q-14 14 -32 0 z" fill="' + dark + '" opacity=".32"/>';
  }

  function coat(p) {
    var s = '';
    /* 身体轮廓 */
    s += '<path d="M210 288 c-34 0 -66 8 -88 26 c-22 18 -34 54 -38 112 L 92 620 L 328 620 L 326 426 c-4 -58 -16 -94 -38 -112 c-22 -18 -54 -26 -88 -26 z" fill="' + p.coat + '" stroke="' + INK + '" stroke-width="4.4" stroke-linejoin="round"/>';
    /* 体积阴影 */
    s += '<path d="M268 300 c22 18 34 54 38 112 l4 208 l-26 0 l-6 -206 c-4 -58 -12 -94 -24 -114 z" fill="#000" opacity=".07"/>';
    s += '<path d="M152 300 c-22 18 -34 54 -38 112 l-4 208 l26 0 l6 -206 c4 -58 12 -94 24 -114 z" fill="#000" opacity=".04"/>';
    /* 手臂分隔线 */
    s += '<path d="M148 344 q-14 84 -16 200" stroke="' + INK + '" stroke-width="2.6" fill="none" opacity=".22"/>';
    s += '<path d="M272 344 q14 84 16 200" stroke="' + INK + '" stroke-width="2.6" fill="none" opacity=".22"/>';
    /* 内衬 */
    s += '<path d="M184 290 L236 290 L233 366 L187 366 Z" fill="' + p.shirt + '" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>';

    if (p.coatStyle === 'lab') {
      /* 翻领 */
      s += '<path d="M210 290 L170 304 L178 372 L210 340 Z" fill="' + p.coat2 + '" stroke="' + INK + '" stroke-width="3.6" stroke-linejoin="round"/>';
      s += '<path d="M210 290 L250 304 L242 372 L210 340 Z" fill="' + p.coat2 + '" stroke="' + INK + '" stroke-width="3.6" stroke-linejoin="round"/>';
      /* 门襟与扣子 */
      s += '<path d="M210 360 L210 600" stroke="' + INK + '" stroke-width="2.4" opacity=".24"/>';
      s += '<circle cx="218" cy="470" r="3.4" fill="' + INK + '" opacity=".35"/>';
      s += '<circle cx="218" cy="520" r="3.4" fill="' + INK + '" opacity=".35"/>';
      /* 口袋 */
      s += '<path d="M138 486 h46 v38 h-46 z" fill="none" stroke="' + INK + '" stroke-width="2.8" opacity=".35"/>';
      s += '<path d="M276 470 h34 v9 h-34 z" fill="none" stroke="' + INK + '" stroke-width="2.2" opacity=".3"/>';
    } else if (p.coatStyle === 'uniform') {
      s += '<path d="M210 318 l-14 28 l14 34 l14 -34 z" fill="' + p.collar + '" stroke="' + INK + '" stroke-width="2.8" stroke-linejoin="round"/>';
      s += '<path d="M210 290 L170 304 L176 352 L210 332 Z" fill="' + p.coat2 + '" stroke="' + INK + '" stroke-width="3.4" stroke-linejoin="round"/>';
      s += '<path d="M210 290 L250 304 L244 352 L210 332 Z" fill="' + p.coat2 + '" stroke="' + INK + '" stroke-width="3.4" stroke-linejoin="round"/>';
      /* 肩章 */
      s += '<path d="M120 348 l46 -12 l4 13 l-46 12 z" fill="' + p.collar + '" stroke="' + INK + '" stroke-width="2.4"/>';
      s += '<path d="M300 348 l-46 -12 l-4 13 l46 12 z" fill="' + p.collar + '" stroke="' + INK + '" stroke-width="2.4"/>';
      s += '<circle cx="282" cy="420" r="6.5" fill="' + p.collar + '" stroke="' + INK + '" stroke-width="2"/>';
      s += '<path d="M130 500 h44 v10 h-44 z" fill="none" stroke="' + INK + '" stroke-width="2.4" opacity=".3"/>';
    } else {
      /* 夹克：拉链 + 立领 */
      s += '<path d="M210 290 L174 304 L180 388 L210 360 Z" fill="' + p.coat2 + '" stroke="' + INK + '" stroke-width="3.6" stroke-linejoin="round"/>';
      s += '<path d="M210 290 L246 304 L240 388 L210 360 Z" fill="' + p.coat2 + '" stroke="' + INK + '" stroke-width="3.6" stroke-linejoin="round"/>';
      s += '<path d="M210 360 L210 600" stroke="' + INK + '" stroke-width="3.4" opacity=".55"/>';
      for (var i = 0; i < 4; i++) {
        s += '<path d="M206 ' + (392 + i * 40) + ' h8" stroke="' + INK + '" stroke-width="2.2" opacity=".5"/>';
      }
    }

    if (p.badge) {
      s += '<rect x="136" y="424" width="36" height="48" rx="3" fill="#e9e4d4" stroke="' + INK + '" stroke-width="2.4"/>';
      s += '<path d="M136 440 h36" stroke="' + INK + '" stroke-width="2.2"/>';
      s += '<text x="154" y="460" font-family="monospace" font-size="8" fill="#8a8378" text-anchor="middle">CDC</text>';
    }
    if (p.mask) {
      s += '<path d="M180 286 q30 14 60 0 q4 18 -5 27 q-25 10 -50 0 q-9 -9 -5 -27 z" fill="#cfe3e0" stroke="' + INK + '" stroke-width="2.8" stroke-linejoin="round"/>';
      s += '<path d="M180 297 q30 11 60 0" stroke="#8fb3ae" stroke-width="2.2" fill="none"/>';
    }
    return s;
  }

  function sprite(role, expr) {
    expr = expr || 'normal';
    var p = PRESET[role] || PRESET.player_m;
    var gid = uid();
    var s = '<svg viewBox="0 0 420 620" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMax meet">';
    s += '<defs><pattern id="ht' + gid + '" width="7" height="7" patternUnits="userSpaceOnUse">' +
         '<circle cx="2" cy="2" r="1.2" fill="#000" opacity=".15"/></pattern></defs>';

    if (p.style === 'bob') {
      s += '<path d="M210 80 c-56 0 -88 32 -88 78 c0 44 5 80 14 106 l28 -10 c-10 -30 -12 -60 -10 -84 c0 -30 24 -48 56 -48 c32 0 56 18 56 48 c2 24 0 54 -10 84 l28 10 c9 -26 14 -62 14 -106 c0 -46 -32 -78 -88 -78 z" fill="' + p.hair + '" stroke="' + INK + '" stroke-width="4"/>';
    }

    s += '<path d="M182 230 h56 v66 q-28 16 -56 0 z" fill="' + p.shade + '" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>';
    s += coat(p);
    s += '<path d="M210 84 c-40 0 -68 28 -70 66 c-2 30 4 58 18 78 c10 14 28 24 52 24 c24 0 42 -10 52 -24 c14 -20 20 -48 18 -78 c-2 -38 -30 -66 -70 -66 z" fill="' + p.skin + '" stroke="' + INK + '" stroke-width="4.2" stroke-linejoin="round"/>';
    s += '<ellipse cx="140" cy="180" rx="9" ry="15" fill="' + p.shade + '" stroke="' + INK + '" stroke-width="2.8"/>';
    s += '<ellipse cx="280" cy="180" rx="9" ry="15" fill="' + p.shade + '" stroke="' + INK + '" stroke-width="2.8"/>';
    s += '<path d="M256 120 q18 40 2 82 q16 -18 16 -44 q0 -24 -18 -38 z" fill="#000" opacity=".06"/>';
    s += '<path d="M182 232 q28 16 56 0 q-6 22 -28 24 q-22 -2 -28 -24 z" fill="#000" opacity=".10"/>';
    s += hairFront(p.style, p.hair, p.hair);
    s += brows(expr) + eyes(expr) + mouth(expr);
    s += '<path d="M216 186 q4 12 -3 17" stroke="' + INK + '" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
    s += '<path d="M211 203 q3 3 7 1" stroke="' + INK + '" stroke-width="2" fill="none" stroke-linecap="round" opacity=".55"/>';

    if (p.age) {
      s += '<path d="M164 198 q7 9 2 18" stroke="#c9a684" stroke-width="2.2" fill="none"/>';
      s += '<path d="M256 198 q-7 9 -2 18" stroke="#c9a684" stroke-width="2.2" fill="none"/>';
      s += '<path d="M258 152 q9 6 11 13" stroke="#c9a684" stroke-width="2" fill="none"/>';
    }
    if (p.glasses) {
      s += '<g fill="#e8f2f2" fill-opacity=".16" stroke="' + INK + '" stroke-width="3.2">';
      s += '<rect x="152" y="154" width="50" height="38" rx="11"/>';
      s += '<rect x="218" y="154" width="50" height="38" rx="11"/>';
      s += '<path d="M202 168 q8 -6 16 0" fill="none"/>';
      s += '<path d="M152 164 l-11 -4" fill="none"/><path d="M268 164 l11 -4" fill="none"/>';
      s += '</g>';
    }

    s += '<path d="M112 380 c-10 44 -14 130 -14 240 l40 0 c0 -110 4 -196 16 -240 z" fill="url(#ht' + gid + ')" opacity=".5"/>';
    s += '<path d="M146 112 q-16 44 6 92" stroke="#fff" stroke-width="6" opacity=".26" fill="none" stroke-linecap="round"/>';
    s += '<path d="M118 380 q-12 100 -12 240" stroke="#fff" stroke-width="7" opacity=".2" fill="none" stroke-linecap="round"/>';
    s += '</svg>';
    return s;
  }

  /* ================= 场景 ================= */
  function frame(inner, sky) {
    var k = uid();
    inner = inner.replace(/url\(#(sky|glow|vig|dots)\)/g, function (m, n) { return 'url(#' + n + k + ')'; });
    return '<svg viewBox="0 0 1600 900" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">' +
      '<defs>' +
        '<linearGradient id="sky' + k + '" x1="0" y1="0" x2="0" y2="1">' + sky + '</linearGradient>' +
        '<pattern id="dots' + k + '" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.3" fill="#ffffff" opacity=".05"/></pattern>' +
        '<radialGradient id="vig' + k + '" cx="50%" cy="46%" r="72%"><stop offset="58%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity=".6"/></radialGradient>' +
        '<linearGradient id="glow' + k + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd79a" stop-opacity=".55"/><stop offset="1" stop-color="#ffd79a" stop-opacity="0"/></linearGradient>' +
      '</defs>' +
      inner +
      '<rect width="1600" height="900" fill="url(#dots' + k + ')"/>' +
      '<rect width="1600" height="900" fill="url(#vig' + k + ')"/>' +
      '</svg>';
  }

  function rain(n, op) {
    var s = '<g stroke="#cfe6ef" stroke-width="2" opacity="' + (op || .12) + '" stroke-linecap="round">';
    for (var i = 0; i < (n || 40); i++) {
      var x = (i * 137) % 1600, y = (i * 97) % 820;
      s += '<path d="M' + x + ' ' + y + ' l-14 46"/>';
    }
    return s + '</g>';
  }

  var BG = {
    campus: function () {
      var s = '';
      s += '<rect width="1600" height="900" fill="url(#sky)"/>';
      s += '<circle cx="1260" cy="140" r="70" fill="#dfe8d8" opacity=".12"/>';
      s += '<circle cx="1260" cy="140" r="46" fill="#eef3e2" opacity=".2"/>';
      s += '<g fill="#132430">';
      s += '<rect x="-40" y="330" width="260" height="300"/><rect x="230" y="290" width="180" height="340"/>';
      s += '<rect x="1220" y="300" width="240" height="330"/><rect x="1470" y="340" width="200" height="290"/>';
      s += '</g>';
      s += '<g fill="#f0c46a" opacity=".32">';
      for (var i = 0; i < 12; i++) {
        s += '<rect x="' + (10 + (i % 4) * 54) + '" y="' + (370 + Math.floor(i / 4) * 62) + '" width="20" height="26"/>';
      }
      for (var j = 0; j < 10; j++) {
        s += '<rect x="' + (1240 + (j % 4) * 52) + '" y="' + (350 + Math.floor(j / 4) * 66) + '" width="20" height="26"/>';
      }
      s += '</g>';
      s += '<rect x="420" y="180" width="760" height="470" fill="#284a5a" stroke="#101e26" stroke-width="6"/>';
      s += '<rect x="420" y="180" width="760" height="24" fill="#3d6b7b"/>';
      s += '<g fill="#f3ca76">';
      for (var r = 0; r < 4; r++) {
        for (var c = 0; c < 8; c++) {
          var lit = (r * 8 + c) % 5 !== 0 && (r * 8 + c) % 7 !== 3;
          s += '<rect x="' + (452 + c * 88) + '" y="' + (226 + r * 96) + '" width="52" height="62" fill="' + (lit ? '#ffd98a' : '#1b3340') + '" opacity="' + (lit ? .95 : .95) + '"/>';
        }
      }
      s += '</g>';
      s += '<rect x="600" y="600" width="400" height="60" fill="#1d3644"/>';
      s += '<g stroke="#0d181e" stroke-width="6" fill="#233b45">';
      s += '<rect x="330" y="520" width="60" height="260"/>';
      s += '<rect x="1180" y="520" width="60" height="260"/>';
      s += '</g>';
      s += '<rect x="330" y="480" width="910" height="54" fill="#1a2e37" stroke="#0d181e" stroke-width="6"/>';
      s += '<text x="785" y="519" font-family="Songti SC, SimSun, serif" font-size="34" fill="#cfe0d8" text-anchor="middle" letter-spacing="14">阳光中学</text>';
      s += '<g transform="translate(1080,620)">';
      s += '<rect x="0" y="0" width="230" height="96" rx="10" fill="#eef2ee" stroke="#0d181e" stroke-width="6"/>';
      s += '<rect x="0" y="26" width="230" height="20" fill="#b8402c"/>';
      s += '<rect x="60" y="10" width="54" height="24" fill="#9dc0c8" stroke="#0d181e" stroke-width="4"/>';
      s += '<circle cx="52" cy="102" r="22" fill="#141d22" stroke="#0d181e" stroke-width="4"/>';
      s += '<circle cx="182" cy="102" r="22" fill="#141d22" stroke="#0d181e" stroke-width="4"/>';
      s += '<path d="M0 -8 l10 -22 l10 22 z" fill="#b8402c"/>';
      s += '</g>';
      s += '<g><rect x="280" y="330" width="12" height="450" fill="#0e1a20"/>';
      s += '<path d="M286 330 q40 -20 60 6" stroke="#0e1a20" stroke-width="12" fill="none"/>';
      s += '<ellipse cx="350" cy="336" rx="26" ry="12" fill="#ffe6ae"/>';
      s += '<path d="M324 340 L210 900 L500 900 L376 340 z" fill="url(#glow)" opacity=".42"/></g>';
      s += '<rect x="0" y="780" width="1600" height="120" fill="#132229"/>';
      s += '<path d="M0 780 h1600" stroke="#3a5c69" stroke-width="3"/>';
      s += '<g fill="#f3ca76" opacity=".09">';
      s += '<rect x="470" y="790" width="40" height="80"/><rect x="700" y="790" width="40" height="80"/><rect x="930" y="790" width="40" height="80"/>';
      s += '</g>';
      s += rain(46, .12);
      return frame(s, '<stop offset="0" stop-color="#122438"/><stop offset=".5" stop-color="#1e4155"/><stop offset="1" stop-color="#2a5464"/>');
    },

    archive: function () {
      var s = '';
      s += '<rect width="1600" height="900" fill="url(#sky)"/>';
      s += '<rect x="0" y="0" width="1600" height="700" fill="#1d2a2c"/>';
      s += '<g fill="#243436" stroke="#121c1e" stroke-width="4">';
      for (var sh = 0; sh < 3; sh++) {
        s += '<rect x="60" y="' + (60 + sh * 200) + '" width="620" height="170"/>';
        s += '<rect x="920" y="' + (60 + sh * 200) + '" width="620" height="170"/>';
      }
      s += '</g>';
      var colors = ['#8c7a5e', '#7a6a52', '#9a8564', '#6d5f49'];
      for (var r = 0; r < 9; r++) {
        var yy = 72 + r * 66;
        if (yy > 220 && yy < 270) continue;
        if (yy > 420 && yy < 470) continue;
        for (var c = 0; c < 9; c++) {
          var x = 74 + c * 66;
          s += '<rect x="' + x + '" y="' + yy + '" width="56" height="52" fill="' + colors[(r + c) % 4] + '" opacity=".85"/>';
          s += '<rect x="' + (x + 8) + '" y="' + (yy + 14) + '" width="40" height="6" fill="#d9cfb4" opacity=".5"/>';
          var x2 = 934 + c * 66;
          s += '<rect x="' + x2 + '" y="' + yy + '" width="56" height="52" fill="' + colors[(r + c + 2) % 4] + '" opacity=".85"/>';
          s += '<rect x="' + (x2 + 8) + '" y="' + (yy + 14) + '" width="40" height="6" fill="#d9cfb4" opacity=".5"/>';
        }
      }
      s += '<rect x="0" y="700" width="1600" height="30" fill="#3a2b21"/>';
      s += '<rect x="0" y="730" width="1600" height="170" fill="#241a14"/>';
      s += '<path d="M0 700 h1600" stroke="#0f0b08" stroke-width="5"/>';
      s += '<g><rect x="1180" y="600" width="10" height="100" fill="#151d1f"/>';
      s += '<path d="M1140 600 h90 l-18 -50 h-54 z" fill="#2f4640" stroke="#0f1a19" stroke-width="4"/>';
      s += '<path d="M1120 602 L900 900 L1420 900 L1222 602 z" fill="url(#glow)" opacity=".45"/></g>';
      s += '<g transform="rotate(-4 420 740)"><rect x="250" y="700" width="330" height="120" fill="#efe7d2" stroke="#b9ae93" stroke-width="2"/>';
      s += '<g stroke="#c9bfa5" stroke-width="4"><path d="M280 736 h250"/><path d="M280 762 h270"/><path d="M280 788 h200"/></g></g>';
      s += '<g transform="translate(700,80)"><rect width="200" height="240" fill="#0f2029" stroke="#0b1418" stroke-width="6"/>';
      s += '<path d="M100 0 v240 M0 120 h200" stroke="#0b1418" stroke-width="5"/>' + rain(14, .18) + '</g>';
      return frame(s, '<stop offset="0" stop-color="#111a1b"/><stop offset="1" stop-color="#1b2a2b"/>');
    },

    ward: function () {
      var s = '';
      s += '<rect width="1600" height="900" fill="url(#sky)"/>';
      s += '<path d="M0 0 h1600 v180 L1120 330 L480 330 L0 180 z" fill="#1a2b30"/>';
      s += '<g fill="#e8f2ee" opacity=".85">';
      s += '<rect x="640" y="150" width="320" height="18" rx="9"/>';
      s += '<rect x="420" y="176" width="240" height="14" rx="7" opacity=".7"/>';
      s += '<rect x="940" y="176" width="240" height="14" rx="7" opacity=".7"/>';
      s += '</g>';
      s += '<rect x="480" y="330" width="640" height="570" fill="#24383c"/>';
      s += '<rect x="0" y="180" width="480" height="720" fill="#1c2c30"/>';
      s += '<rect x="1120" y="180" width="480" height="720" fill="#1c2c30"/>';
      s += '<path d="M0 900 L480 620 L1120 620 L1600 900 z" fill="#162427"/>';
      s += '<g stroke="#2a444a" stroke-width="3" opacity=".55">';
      s += '<path d="M480 640 L0 900"/><path d="M640 640 L360 900"/><path d="M800 640 L800 900"/><path d="M960 640 L1240 900"/><path d="M1120 640 L1600 900"/>';
      s += '</g>';
      function bed(x, y, sc) {
        return '<g transform="translate(' + x + ',' + y + ') scale(' + sc + ')">' +
          '<rect x="0" y="60" width="300" height="18" rx="8" fill="#cfdad6" stroke="#0f1a1d" stroke-width="4"/>' +
          '<rect x="0" y="78" width="300" height="40" fill="#9fb2ad" stroke="#0f1a1d" stroke-width="4"/>' +
          '<rect x="8" y="30" width="60" height="36" rx="12" fill="#eef2ee" stroke="#0f1a1d" stroke-width="4"/>' +
          '<rect x="0" y="118" width="8" height="46" fill="#6d807c"/><rect x="292" y="118" width="8" height="46" fill="#6d807c"/>' +
          '<rect x="0" y="10" width="10" height="60" fill="#6d807c"/><rect x="290" y="10" width="10" height="60" fill="#6d807c"/>' +
          '</g>';
      }
      s += bed(120, 560, 1);
      s += bed(1220, 560, 1);
      s += bed(420, 620, .82);
      s += bed(980, 620, .82);
      s += '<g><rect x="700" y="380" width="6" height="280" fill="#8ea09c"/><rect x="672" y="380" width="62" height="8" fill="#8ea09c"/>';
      s += '<rect x="686" y="392" width="34" height="62" rx="10" fill="#e2ece8" opacity=".8" stroke="#8ea09c" stroke-width="3"/></g>';
      s += '<g><rect x="1180" y="420" width="6" height="240" fill="#8ea09c"/><rect x="1152" y="420" width="62" height="8" fill="#8ea09c"/>';
      s += '<rect x="1166" y="432" width="34" height="62" rx="10" fill="#e2ece8" opacity=".7" stroke="#8ea09c" stroke-width="3"/></g>';
      s += '<rect x="520" y="300" width="120" height="320" fill="#1a2a2e" stroke="#0d1618" stroke-width="5"/>';
      s += '<rect x="960" y="300" width="120" height="320" fill="#1a2a2e" stroke="#0d1618" stroke-width="5"/>';
      return frame(s, '<stop offset="0" stop-color="#0f2026"/><stop offset="1" stop-color="#20363b"/>');
    },

    lab: function () {
      var s = '';
      s += '<rect width="1600" height="900" fill="url(#sky)"/>';
      s += '<rect x="0" y="0" width="1600" height="620" fill="#16262b"/>';
      s += '<g transform="translate(80,80)"><rect width="560" height="300" fill="#0d1c22" stroke="#0a1216" stroke-width="8"/>';
      s += '<path d="M280 0 v300 M0 150 h560" stroke="#0a1216" stroke-width="6"/>' + rain(26, .16) + '</g>';
      s += '<path d="M640 80 L1600 400 L1600 900 L640 900 z" fill="#1d3137"/>';
      s += '<g fill="#22383d" stroke="#0f1c20" stroke-width="4">';
      s += '<rect x="700" y="120" width="380" height="150"/><rect x="1120" y="120" width="380" height="150"/>';
      s += '</g>';
      s += '<g stroke="#0f1c20" stroke-width="3" opacity=".6"><path d="M700 195 h380"/><path d="M1120 195 h380"/></g>';
      s += '<rect x="0" y="620" width="1600" height="26" fill="#cfd8d4"/>';
      s += '<rect x="0" y="646" width="1600" height="254" fill="#26383d"/>';
      s += '<path d="M0 620 h1600" stroke="#0c171a" stroke-width="6"/>';
      s += '<g transform="translate(980,500)">';
      s += '<rect width="220" height="120" rx="10" fill="#dfe6e2" stroke="#0c171a" stroke-width="5"/>';
      s += '<rect x="20" y="16" width="120" height="40" fill="#b9c6c2" stroke="#0c171a" stroke-width="3"/>';
      s += '<rect x="150" y="20" width="50" height="30" rx="4" fill="#8ea09c" stroke="#0c171a" stroke-width="3"/>';
      s += '<rect x="16" y="70" width="188" height="10" fill="#9fb0ac"/>';
      s += '<g transform="translate(30,-70) rotate(-6)"><rect width="120" height="80" fill="#efe7d2" stroke="#b9ae93" stroke-width="2"/>' +
           '<g stroke="#c9bfa5" stroke-width="3"><path d="M12 22 h96"/><path d="M12 38 h96"/><path d="M12 54 h70"/></g></g>';
      s += '</g>';
      s += '<g transform="translate(300,470)">';
      s += '<path d="M30 150 h120 l-10 -20 h-100 z" fill="#2c3f45" stroke="#0c171a" stroke-width="4"/>';
      s += '<rect x="62" y="60" width="18" height="76" fill="#3d545a" stroke="#0c171a" stroke-width="3"/>';
      s += '<path d="M58 60 q22 -40 54 -18 l-14 20 q-18 -10 -26 8 z" fill="#3d545a" stroke="#0c171a" stroke-width="3"/>';
      s += '<rect x="100" y="94" width="54" height="10" fill="#556e74"/>';
      s += '</g>';
      s += '<g transform="translate(560,540)">';
      s += '<rect width="200" height="16" fill="#8fa3a0" stroke="#0c171a" stroke-width="3"/>';
      for (var i = 0; i < 5; i++) {
        s += '<rect x="' + (14 + i * 38) + '" y="-56" width="20" height="64" rx="9" fill="#cfe6e2" opacity=".8" stroke="#0c171a" stroke-width="2.5"/>';
        s += '<rect x="' + (14 + i * 38) + '" y="-24" width="20" height="30" rx="9" fill="#63c3b7" opacity=".55"/>';
      }
      s += '</g>';
      s += '<path d="M760 500 L560 900 L1000 900 L860 500 z" fill="url(#glow)" opacity=".24"/>';
      return frame(s, '<stop offset="0" stop-color="#0b171c"/><stop offset="1" stop-color="#182c31"/>');
    },

    meeting: function () {
      var s = '';
      s += '<rect width="1600" height="900" fill="url(#sky)"/>';
      s += '<rect x="0" y="0" width="1600" height="640" fill="#1a2426"/>';
      s += '<g fill="#f4e3b8" opacity=".8"><rect x="600" y="60" width="400" height="16" rx="8"/><rect x="180" y="90" width="240" height="12" rx="6" opacity=".6"/><rect x="1180" y="90" width="240" height="12" rx="6" opacity=".6"/></g>';
      s += '<g transform="translate(980,150)">';
      s += '<rect width="520" height="330" fill="#e9e5d8" stroke="#0c1416" stroke-width="6"/>';
      s += '<g stroke="#8d8674" stroke-width="3"><path d="M60 290 h400"/><path d="M60 90 v200"/></g>';
      s += '<g fill="#2f7f74">';
      s += '<rect x="100" y="210" width="46" height="80"/><rect x="170" y="170" width="46" height="120"/>';
      s += '<rect x="240" y="190" width="46" height="100"/><rect x="310" y="130" width="46" height="160"/>';
      s += '</g>';
      s += '<path d="M100 150 l90 -40 l80 26 l80 -54" stroke="#b8402c" stroke-width="5" fill="none"/>';
      s += '</g>';
      s += '<path d="M120 620 L1480 620 L1600 900 L0 900 z" fill="#3a2a20"/>';
      s += '<path d="M120 620 L1480 620" stroke="#0e0a07" stroke-width="6"/>';
      s += '<path d="M60 700 L1540 700" stroke="#4d382a" stroke-width="3" opacity=".7"/>';
      s += '<g fill="#101a1c">';
      s += '<circle cx="300" cy="560" r="46"/><rect x="240" y="600" width="120" height="80" rx="20"/>';
      s += '<circle cx="620" cy="548" r="46"/><rect x="560" y="588" width="120" height="90" rx="20"/>';
      s += '<circle cx="940" cy="556" r="46"/><rect x="880" y="596" width="120" height="82" rx="20"/>';
      s += '<circle cx="1260" cy="548" r="46"/><rect x="1200" y="588" width="120" height="90" rx="20"/>';
      s += '</g>';
      s += '<g transform="rotate(-3 420 760)"><rect x="300" y="720" width="260" height="120" fill="#efe7d2" opacity=".9"/></g>';
      s += '<rect x="820" y="730" width="150" height="16" rx="4" fill="#cfd8d4" opacity=".7"/>';
      return frame(s, '<stop offset="0" stop-color="#101a1c"/><stop offset="1" stop-color="#1e2b2c"/>');
    },

    dawn: function () {
      var s = '';
      s += '<rect width="1600" height="900" fill="url(#sky)"/>';
      s += '<circle cx="1180" cy="300" r="120" fill="#fff2c9" opacity=".5"/>';
      s += '<circle cx="1180" cy="300" r="70" fill="#fffaf0" opacity=".75"/>';
      s += '<g fill="#fff6e2" opacity=".3"><ellipse cx="380" cy="220" rx="220" ry="34"/><ellipse cx="520" cy="250" rx="160" ry="26"/><ellipse cx="1100" cy="180" rx="200" ry="30"/></g>';
      s += '<g fill="#8f7f74" opacity=".5">';
      s += '<rect x="-40" y="380" width="240" height="300"/><rect x="220" y="330" width="170" height="350"/><rect x="1240" y="350" width="220" height="330"/>';
      s += '</g>';
      s += '<rect x="420" y="220" width="760" height="460" fill="#a99280" stroke="#5d4c40" stroke-width="6"/>';
      s += '<g fill="#7d6a5c" opacity=".5">';
      for (var r = 0; r < 4; r++) for (var c = 0; c < 8; c++) {
        s += '<rect x="' + (452 + c * 88) + '" y="' + (260 + r * 96) + '" width="52" height="62"/>';
      }
      s += '</g>';
      s += '<g stroke="#5d4c40" stroke-width="6" fill="#c2a58c">';
      s += '<rect x="330" y="540" width="60" height="240"/><rect x="1180" y="540" width="60" height="240"/>';
      s += '</g>';
      s += '<rect x="330" y="500" width="910" height="52" fill="#b99b83" stroke="#5d4c40" stroke-width="6"/>';
      s += '<text x="785" y="537" font-family="Songti SC, SimSun, serif" font-size="32" fill="#4a3b31" text-anchor="middle" letter-spacing="14">阳光中学</text>';
      s += '<rect x="0" y="780" width="1600" height="120" fill="#6f6459"/>';
      s += '<path d="M0 780 h1600" stroke="#5d5348" stroke-width="2" opacity=".5"/>';
      s += '<g fill="#4e463d" opacity=".22"><path d="M330 780 l-120 120 h80 z"/><path d="M1240 780 l120 120 h-80 z"/></g>';
      s += '<g stroke="#6b5a4c" stroke-width="3" fill="none" opacity=".5"><path d="M980 150 q12 -10 24 0"/><path d="M1030 176 q10 -8 20 0"/></g>';
      return frame(s, '<stop offset="0" stop-color="#f7d9a8"/><stop offset=".5" stop-color="#f3c48f"/><stop offset="1" stop-color="#d9a97a"/>');
    }
  };

  /* 真实背景：img/bg_*.webp；缺失时回退到 SVG */
  var BG_IMG = {
    campus: 'img/bg_campus.webp',
    archive: 'img/bg_archive.webp',
    ward: 'img/bg_ward.webp',
    lab: 'img/bg_lab.webp',
    meeting: 'img/bg_meeting.webp',
    dawn: 'img/bg_dawn.webp'
  };

  function sceneBg(name) {
    var src = BG_IMG[name];
    if (src) return '<img class="bg-img" src="' + src + '" alt="">';
    var f = BG[name] || BG.campus;
    return f();
  }

  /* ================= 图表 ================= */
  function fit(canvas, w, h) {
    var dpr = Math.min(global.devicePixelRatio || 1, 2);
    canvas.width = w * dpr; canvas.height = h * dpr;
    canvas.style.width = '100%'; canvas.style.height = 'auto';
    canvas.style.aspectRatio = w + ' / ' + h;
    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    return ctx;
  }

  function drawHist(canvas, groups) {
    var W = Math.max(300, Math.min(720, canvas.parentElement ? canvas.parentElement.clientWidth - 24 : 560));
    var H = Math.round(W * 0.36) + 20, padL = 26, padR = 10, padT = 34, padB = 28;
    var ctx = fit(canvas, W, H);
    var colors = ['#2f7f74', '#b8402c'];
    var max = 0;
    groups.forEach(function (g) { g.data.forEach(function (v) { if (v > max) max = v; }); });
    max = max || 1;
    var gw = (W - padL - padR) / groups.length;
    ctx.strokeStyle = 'rgba(32,38,43,.14)'; ctx.lineWidth = 1;
    for (var i = 0; i <= 3; i++) {
      var y = padT + (H - padT - padB) * i / 3;
      ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(W - padR, y); ctx.stroke();
    }
    groups.forEach(function (g, gi) {
      var ox = padL + gw * gi + 16;
      var bw = (gw - 32) / g.data.length;
      ctx.fillStyle = colors[gi % colors.length];
      g.data.forEach(function (v, i) {
        var bh = (H - padT - padB) * (v / max);
        ctx.globalAlpha = .82;
        ctx.fillRect(ox + i * bw + 1, H - padB - bh, bw - 3, bh);
        ctx.globalAlpha = 1;
      });
      ctx.fillStyle = colors[gi % colors.length];
      ctx.font = '600 12px "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(g.name, padL + gw * gi + 10, 20);
      ctx.fillStyle = 'rgba(32,38,43,.7)';
      ctx.font = '10px ui-monospace, Consolas, monospace';
      ctx.textAlign = 'center';
      if (g.labels) g.labels.forEach(function (lb, i) {
        if (g.data.length > 5 && i % 2 === 1) return;
        ctx.fillText(lb, ox + i * bw + bw / 2, H - padB + 13);
      });
    });
    ctx.strokeStyle = 'rgba(32,38,43,.5)';
    ctx.beginPath(); ctx.moveTo(padL, H - padB); ctx.lineTo(W - padR, H - padB); ctx.stroke();
    return canvas;
  }

  function drawScatter(canvas, cfg) {
    var W = Math.max(280, Math.min(720, canvas.parentElement ? canvas.parentElement.clientWidth - 24 : 520));
    var H = Math.round(W * 0.46) + 18, padL = 40, padR = 16, padT = 16, padB = 32;
    var ctx = fit(canvas, W, H);
    var xs = cfg.points.map(function (p) { return p[0]; });
    var ys = cfg.points.map(function (p) { return p[1]; });
    var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs);
    var y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
    var px = function (v) { return padL + (v - x0) / (x1 - x0 || 1) * (W - padL - padR); };
    var py = function (v) { return H - padB - (v - y0) / (y1 - y0 || 1) * (H - padT - padB); };
    ctx.strokeStyle = 'rgba(32,38,43,.14)';
    for (var i = 0; i <= 3; i++) {
      var y = padT + (H - padT - padB) * i / 3;
      ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(W - padR, y); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(32,38,43,.5)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(padL, padT); ctx.lineTo(padL, H - padB); ctx.lineTo(W - padR, H - padB); ctx.stroke();
    if (cfg.trend) {
      var n = cfg.points.length;
      var mx = xs.reduce(function (a, b) { return a + b; }, 0) / n;
      var my = ys.reduce(function (a, b) { return a + b; }, 0) / n;
      var num = 0, den = 0;
      for (var k = 0; k < n; k++) { num += (xs[k] - mx) * (ys[k] - my); den += Math.pow(xs[k] - mx, 2); }
      var b1 = den ? num / den : 0, b0 = my - b1 * mx;
      ctx.strokeStyle = 'rgba(184,64,44,.55)'; ctx.setLineDash([5, 4]); ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(px(x0), py(b0 + b1 * x0)); ctx.lineTo(px(x1), py(b0 + b1 * x1)); ctx.stroke();
      ctx.setLineDash([]);
    }
    cfg.points.forEach(function (p) {
      ctx.beginPath(); ctx.arc(px(p[0]), py(p[1]), 3.2, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(47,127,116,.85)'; ctx.fill();
    });
    ctx.fillStyle = 'rgba(32,38,43,.65)';
    ctx.font = '10px "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(cfg.xLabel || '', (padL + W - padR) / 2, H - 8);
    ctx.save(); ctx.translate(12, (padT + H - padB) / 2); ctx.rotate(-Math.PI / 2);
    ctx.fillText(cfg.yLabel || '', 0, 0); ctx.restore();
    return canvas;
  }

  /* ================= 结局印章 ================= */
  function seal(kind) {
    var map = {
      clean: { c: '#4fae7c', t: '清零', sub: 'CONTROLLED', extra: '14 天无新发病例' },
      doubt: { c: '#d9a441', t: '存疑', sub: 'PENDING', extra: '补充分析后重新上报' },
      fail:  { c: '#c05a44', t: '第二波', sub: 'REJECTED', extra: '第二代病例暴发' }
    };
    var m = map[kind] || map.doubt;
    return '<svg viewBox="0 0 220 220" xmlns="http://www.w3.org/2000/svg">' +
      '<circle cx="110" cy="110" r="96" fill="none" stroke="' + m.c + '" stroke-width="3.4" opacity=".95"/>' +
      '<circle cx="110" cy="110" r="86" fill="none" stroke="' + m.c + '" stroke-width="1" opacity=".55"/>' +
      '<circle cx="110" cy="110" r="96" fill="' + m.c + '" opacity=".08"/>' +
      '<path d="M110 26 l4.5 9.2 10.1 1.4 -7.3 7.2 1.7 10.1 -9-4.8 -9 4.8 1.7 -10.1 -7.3 -7.2 10.1 -1.4 z" fill="' + m.c + '" opacity=".75"/>' +
      '<text x="110" y="112" font-family="Songti SC, SimSun, serif" font-size="50" font-weight="700" fill="' + m.c + '" text-anchor="middle" letter-spacing="6">' + m.t + '</text>' +
      '<text x="110" y="140" font-family="monospace" font-size="11" fill="' + m.c + '" text-anchor="middle" letter-spacing="3" opacity=".85">' + m.sub + '</text>' +
      '<path d="M56 152 h108" stroke="' + m.c + '" stroke-width="1" opacity=".45"/>' +
      '<text x="110" y="170" font-family="Microsoft YaHei, sans-serif" font-size="9" fill="' + m.c + '" text-anchor="middle" opacity=".8" letter-spacing=".5">' + m.extra + '</text>' +
      '</svg>';
  }

  /* 真实立绘：img/char_*.webp（透明底）。缺失时回退到 SVG 版。 */
  var SPRITE_IMG = {
    player_m: 'img/char_player_m.webp',
    player_f: 'img/char_player_f.webp',
    chen: 'img/char_chen.webp',
    lin: 'img/char_lin.webp',
    zhou: 'img/char_zhou.webp'
  };

  function spriteHTML(role, expr) {
    var src = SPRITE_IMG[role];
    if (!src) return sprite(role, expr);
    return '<img class="sprite-img tone-' + (expr || 'normal') + '" src="' + src + '" alt="" draggable="false">';
  }

  global.Art = {
    sprite: sprite,
    spriteHTML: spriteHTML,
    sceneBg: sceneBg,
    drawHist: drawHist,
    drawScatter: drawScatter,
    seal: seal
  };
})(window);
