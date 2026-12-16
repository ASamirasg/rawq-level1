/* ============================================================
   مكتبة رواق الأزهر · المرحلة التمهيدية · المستوى الأول
   منطق الصفحات: مسارات الهاش (#/) بدون أي مكتبات خارجية.
   ============================================================ */
(function () {
  'use strict';

  var D = window.RAWQ || { brand: {}, subjects: [], application: {} };
  var B = D.brand;
  var SUBS = D.subjects || [];
  var KINDS = [['lectures', 'المحاضرات'], ['summaries', 'الملخصات'], ['exams', 'الامتحانات']];
  var HINTS = {
    lectures: 'محاضرات المقرر وشرح الشيخ',
    summaries: 'ملخصات ومذكرات المادة',
    exams: 'امتحانات ونماذج أسئلة'
  };
  var AR = '٠١٢٣٤٥٦٧٨٩';

  function ar(x) { return String(x).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  /* ---------- التفضيلات المحفوظة ---------- */
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  var doneSet = lsGet('rawq.done', {});
  function isDone(id) { return !!doneSet[id]; }
  function toggleDone(id) { if (doneSet[id]) delete doneSet[id]; else doneSet[id] = 1; lsSet('rawq.done', doneSet); }

  var theme = lsGet('rawq.theme', 'light');
  var scale = lsGet('rawq.scale', 100);
  function applyPrefs() {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.style.setProperty('--fs', scale + '%');
    var b = document.getElementById('theme');
    if (b) {
      b.textContent = theme === 'dark' ? '☀' : '☾';
      b.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
    }
  }

  /* ---------- عدّاد المادة ---------- */
  function itemsOf(sub, kind) { return (sub.material && sub.material[kind]) || []; }
  function totalOf(sub) {
    return KINDS.reduce(function (a, k) { return a + itemsOf(sub, k[0]).length; }, 0);
  }
  function doneOf(sub) {
    var n = 0;
    KINDS.forEach(function (k) {
      itemsOf(sub, k[0]).forEach(function (it, i) { if (isDone(sub.id + '-' + k[0] + '-' + i)) n++; });
    });
    return n;
  }
  function booksCount() { return SUBS.reduce(function (a, s) { return a + (s.books || []).length; }, 0); }
  function subById(id) { for (var i = 0; i < SUBS.length; i++) if (SUBS[i].id === id) return SUBS[i]; return null; }
  function numOf(sub) {
    var i = SUBS.indexOf(sub) + 1;
    return i < 10 ? '٠' + ar(i) : ar(i);
  }

  /* ---------- الهيكل الثابت ---------- */
  function hero() {
    document.getElementById('hero').innerHTML =
      '<div class="wrap">' +
        '<div class="hero-bar">' +
          '<span>مكتبة دراسية · ' + esc(B.stage) + '</span>' +
          '<span class="tools">' +
            '<button class="tbtn" id="font-down" type="button" aria-label="تصغير الخط">أ−</button>' +
            '<button class="tbtn" id="font-up" type="button" aria-label="تكبير الخط">أ+</button>' +
            '<button class="tbtn" id="theme" type="button" aria-label="الوضع الليلي">☾</button>' +
          '</span>' +
        '</div>' +
        '<div class="hero-top">' +
          '<div class="brand">' +
            '<span class="brand-mark">' +
              '<svg viewBox="0 0 100 100" aria-hidden="true">' +
                '<g fill="#d9b271">' +
                  '<rect x="8" y="72" width="84" height="12" rx="1.5"/>' +
                  '<rect x="34" y="54" width="32" height="20"/>' +
                  '<path d="M32 55 C32 36 40 27 50 20 C60 27 68 36 68 55 Z"/>' +
                  '<rect x="48.7" y="9" width="2.6" height="12"/>' +
                  '<circle cx="50" cy="7.5" r="3"/>' +
                  '<path d="M12 72 C12 62 17 56 23 53 C29 56 34 62 34 72 Z"/>' +
                  '<path d="M88 72 C88 62 83 56 77 53 C71 56 66 62 66 72 Z"/>' +
                  '<rect x="10" y="40" width="6" height="32"/>' +
                  '<path d="M9 41 C9 35 11.5 31 13 28 C14.5 31 17 35 17 41 Z"/>' +
                  '<circle cx="13" cy="25.5" r="1.8"/>' +
                  '<rect x="84" y="40" width="6" height="32"/>' +
                  '<path d="M83 41 C83 35 85.5 31 87 28 C88.5 31 91 35 91 41 Z"/>' +
                  '<circle cx="87" cy="25.5" r="1.8"/>' +
                '</g>' +
              '</svg>' +
            '</span>' +
            '<div><div class="brand-name">' + esc(B.name) + '</div>' +
            '<div class="brand-sub">' + esc(B.tagline) + '</div></div>' +
          '</div>' +
          '<div class="hero-branch">' + esc(B.governorate) + ' · ' + esc(B.branch) + '</div>' +
        '</div>' +
        '<h1>' + esc(B.stage) + ' · ' + esc(B.level) + '</h1>' +
        '<p class="lead">مكتبة المقرر الدراسي للمستوى الأول، مرتبة على المواد والكتب، ومكان كل محاضرة وملخص وامتحان.</p>' +
        '<div class="stage-line">' +
          '<span class="pill solid">' + esc(B.stage) + '</span>' +
          '<span class="pill">' + esc(B.level) + '</span>' +
          '<span class="pill">' + esc(B.branch) + '</span>' +
        '</div>' +
      '</div>';
  }

  var NAV = [
    ['#/', 'الرئيسية'],
    ['#/map', 'خريطة المقرر'],
    ['#/books', 'الكتب المقررة'],
    ['#/apply', 'التقديم'],
    ['#/about', 'عن المكتبة']
  ];
  function nav() {
    var h = location.hash || '#/';
    document.getElementById('nav').innerHTML = NAV.map(function (n) {
      var on = (n[0] === '#/' && h === '#/') || (n[0] !== '#/' && h.indexOf(n[0]) === 0);
      return '<a href="' + n[0] + '"' + (on ? ' class="on"' : '') + '>' + n[1] + '</a>';
    }).join('');
  }

  function topbar() { return ''; }

  function foot() {
    var A = D.application || {};
    var ph = (A.phones || []).map(function (p) {
      return '<a href="tel:' + esc(p) + '">' + esc(p) + '</a>';
    }).join('<span class="sep">·</span>');
    document.getElementById('foot').innerHTML =
      '<div><div class="who">' + esc(B.preparedBy) + '</div>' +
      '<div>' + esc(B.name) + ' · ' + esc(B.governorate) + '، ' + esc(B.branch) + ' · ' + esc(B.stage) + '، ' + esc(B.level) + '</div>' +
      (ph ? '<div class="foot-phones"><span class="lbl">' + esc(A.phonesLabel || 'أرقام التواصل') + ':</span> ' + ph + '</div>' : '') +
      (A.groupUrl ? '<div class="foot-phones"><a class="grp" href="' + esc(A.groupUrl) + '" target="_blank" rel="noopener noreferrer">' + esc(A.groupLabel || 'جروب الواتساب') + '</a></div>' : '') +
      '</div>' +
      '<div class="ver">' + esc(B.version) + '</div>';
  }

  /* ---------- قطع مشتركة ---------- */
  function booksMini(sub) {
    if (!sub.books || !sub.books.length) return '';
    return '<ul class="books-mini">' + sub.books.map(function (b) {
      return '<li><span><b>' + esc(b.title) + '</b>' +
        (b.author ? ' · ' + esc(b.author) : '') +
        (b.tag ? ' <span style="color:var(--gold)">(' + esc(b.tag) + ')</span>' : '') +
        '</span></li>';
    }).join('') + '</ul>';
  }

  function progressBox(sub) {
    var t = totalOf(sub), d = doneOf(sub);
    if (!t) {
      return '<div class="progress"><div class="lbl">لم يُضف محتوى هذه المادة بعد</div></div>';
    }
    var pct = Math.round(d / t * 100);
    return '<div class="progress"><div class="bar"><div class="fill" style="width:' + pct + '%"></div></div>' +
      '<div class="lbl">تمّ ' + ar(d) + ' من ' + ar(t) + (d === t ? ' · أنهيت المادة ✓' : '') + '</div></div>';
  }

  function roadmap() {
    return '<div class="roadmap">' + SUBS.map(function (s) {
      var t = totalOf(s);
      return '<div class="node">' +
        '<div class="node-num">' + numOf(s) + '</div>' +
        '<div class="card">' +
          '<div class="node-top"><h3><a href="#/s/' + s.id + '">' + esc(s.name) + '</a></h3>' +
          '<span class="badge ' + (t ? 'ready' : 'wait') + '">' + (t ? 'المحتوى متاح' : 'بانتظار المادة') + '</span></div>' +
          booksMini(s) +
          (s.memo ? '<div class="memo-line">' + esc(s.memo) + '</div>' : '') +
          '<div class="node-foot">' + progressBox(s) +
          '<a class="go" href="#/s/' + s.id + '">افتح المادة</a></div>' +
        '</div></div>';
    }).join('') + '</div>';
  }

  /* ---------- الصفحات ---------- */
  function home() {
    var stats = [
      [ar(SUBS.length), 'مواد المستوى'],
      [ar(booksCount()), 'كتابًا مقررًا'],
      ['٢٩–٣٠', 'الجزءان المحفوظان'],
      [ar((D.application.items || []).length), 'أوراق للتقديم']
    ];
    return topbar() +
      '<div class="stats">' + stats.map(function (s) {
        return '<div class="stat"><b>' + s[0] + '</b><span>' + s[1] + '</span></div>';
      }).join('') + '</div>' +
      '<section class="section" style="margin-top:26px">' +
        '<div class="section-head"><div><div class="eyebrow">نظرة عامة</div><h2>خريطة المستوى الأول</h2></div>' +
        '<span class="hint">' + ar(SUBS.length) + ' مواد · ' + ar(booksCount()) + ' كتب</span></div>' +
        '<div class="note-box">المادة العلمية (المحاضرات والملخصات والامتحانات) تُضاف تباعًا داخل كل مادة. ' +
        'الخانات المعلَّمة <b>«مكان شاغر»</b> هي مواضع الملفات، وتُملأ أول ما تصل.</div>' +
        roadmap() +
      '</section>' +
      '<section class="section">' +
        '<div class="section-head"><h2>روابط سريعة</h2></div>' +
        '<div class="quick">' +
          '<a href="#/books"><b>الكتب المقررة</b><span>كل كتب المستوى الأول في جدول واحد</span></a>' +
          '<a href="#/apply"><b>أوراق التقديم</b><span>المستندات المطلوبة وأرقام الاستفسار</span></a>' +
          '<a href="#/about"><b>عن المكتبة</b><span>ما هذه المكتبة ولمن</span></a>' +
        '</div>' +
      '</section>';
  }

  function mapPage() {
    return topbar() +
      '<div class="page-head"><div class="crumb"><a href="#/">الرئيسية</a> › خريطة المقرر</div>' +
      '<h1>خريطة المقرر</h1><div class="sub">' + esc(B.stage) + ' · ' + esc(B.level) + ' · ست مواد، كل مادة بكتبها ومحتواها.</div></div>' +
      roadmap() +
      '<div class="note-box">ترتيب المواد كما ورد في مقرر الرواق. اضغط على أي مادة لتفتح صفحتها وكتبها ومحاضراتها.</div>';
  }

  function subjectPage(id) {
    var s = subById(id);
    if (!s) return notFound();
    var t = totalOf(s);
    return topbar() +
      '<div class="page-head">' +
        '<div class="crumb"><a href="#/">الرئيسية</a> › <a href="#/map">خريطة المقرر</a> › ' + esc(s.name) + '</div>' +
        '<h1>' + esc(s.name) + '</h1>' +
        '<div class="sub">' + esc(B.stage) + ' · ' + esc(B.level) + ' · المادة ' + numOf(s) + ' من ' + ar(SUBS.length) + '</div>' +
      '</div>' +
      '<section class="section">' +
        '<div class="section-head"><h2>' + (s.books.length > 1 ? 'الكتب المقررة' : 'الكتاب المقرر') + '</h2></div>' +
        '<div class="book-grid">' + s.books.map(function (b) {
          return '<div class="book">' + (b.tag ? '<span class="tag">' + esc(b.tag) + '</span>' : '') +
            '<b>' + esc(b.title) + '</b>' + (b.author ? '<span class="author">' + esc(b.author) + '</span>' : '') + '</div>';
        }).join('') + '</div>' +
        (s.memo ? '<div class="callout">' + esc(s.memo) + '</div>' : '') +
      '</section>' +
      '<section class="section">' +
        '<div class="section-head"><div><div class="eyebrow">المحتوى</div><h2>مادة ' + esc(s.name) + '</h2></div>' +
        '<span class="hint">' + (t ? 'تمّ ' + ar(doneOf(s)) + ' من ' + ar(t) : 'لا يوجد محتوى بعد') + '</span></div>' +
        '<div class="tabs" id="tabs">' + KINDS.map(function (k, i) {
          return '<button class="tab' + (i === 0 ? ' on' : '') + '" type="button" data-kind="' + k[0] + '">' + k[1] + '</button>';
        }).join('') + '</div>' +
        '<div id="items"></div>' +
      '</section>' +
      '<div class="note-box">' +
        'الخانة المعلَّمة <b>«مكان شاغر»</b> تعني أن ملفات هذا القسم لم تُضف بعد. ' +
        'عند وصولها تُضاف في ملف <code>data.js</code> داخل المادة نفسها، فتظهر هنا مباشرة.' +
      '</div>' +
      '<p><a class="go" href="#/map">رجوع إلى خريطة المقرر</a></p>';
  }

  function renderItems(kind) {
    var s = subById(location.hash.slice(4));
    if (!s) return;
    var items = itemsOf(s, kind);
    var box = document.getElementById('items');
    if (!items.length) {
      box.innerHTML = '<div class="placeholder">' +
        '<div><div class="ph-title">' + esc(HINTS[kind]) + ' · لم تُضف بعد</div>' +
        '<div style="font-size:.76rem;color:var(--muted)">هذا موضع ملفات قسم «' +
        KINDS.filter(function (k) { return k[0] === kind; })[0][1] + '» في مادة ' + esc(s.name) + '.</div></div>' +
        '<span class="ph-badge">مكان شاغر</span></div>';
      return;
    }
    box.innerHTML = items.map(function (it, i) {
      var id = s.id + '-' + kind + '-' + i;
      var done = isDone(id);
      return '<div class="item' + (done ? ' done' : '') + '">' +
        '<div><b>' + (it.url ? '<a href="' + esc(it.url) + '" target="_blank" rel="noopener noreferrer">' + esc(it.title) + '</a>' : esc(it.title)) + '</b>' +
        (it.detail ? '<span class="detail">' + esc(it.detail) + '</span>' : '') + '</div>' +
        '<button class="tbtn' + (done ? ' on' : '') + '" type="button" data-done="' + esc(id) + '" aria-pressed="' + done + '">' +
        (done ? '✓ تم' : 'علّم تم') + '</button></div>';
    }).join('');
  }

  function booksPage() {
    var rows = '';
    SUBS.forEach(function (s) {
      s.books.forEach(function (b, i) {
        rows += '<tr>' + (i === 0 ? '<td class="t" rowspan="' + s.books.length + '">' + esc(s.name) + '</td>' : '') +
          '<td class="t">' + esc(b.title) +
          (b.tag ? ' <span style="font-family:Kufi,sans-serif;font-size:.7rem;color:var(--gold)">(' + esc(b.tag) + ')</span>' : '') +
          '</td>' +
          '<td>' + (b.author ? esc(b.author) : 'غير مذكور') + '</td></tr>';
      });
    });
    return topbar() +
      '<div class="page-head"><div class="crumb"><a href="#/">الرئيسية</a> › الكتب المقررة</div>' +
      '<h1>الكتب المقررة</h1><div class="sub">' + ar(booksCount()) + ' كتابًا على ' + ar(SUBS.length) + ' مواد، كما وردت في مقرر المستوى الأول.</div></div>' +
      '<table class="books-table"><thead><tr><th>المادة</th><th>الكتاب</th><th>المؤلف</th></tr></thead><tbody>' +
      rows + '</tbody></table>' +
      '<div class="note-box">نسخ الكتب المطبوعة أو ملفاتها تُضاف على صفحة كل مادة عند توفرها.</div>';
  }

  function applyPage() {
    var A = D.application;
    return topbar() +
      '<div class="page-head"><div class="crumb"><a href="#/">الرئيسية</a> › التقديم</div>' +
      '<h1>' + esc(A.title) + '</h1><div class="sub">' + esc(A.subtitle) + ' · ' + esc(B.stage) + ' · ' + esc(B.level) + '</div></div>' +
      '<ol class="ol">' + (A.items || []).map(function (x, i) {
        var h = (A.hints || {})[String(i + 1)];
        return '<li>' + esc(x) + (h ? '<span class="hint">' + esc(h) + '</span>' : '') + '</li>';
      }).join('') + '</ol>' +
      '<div class="callout">' + esc(A.note) + '</div>' +
      (A.groupUrl ? '<section class="section">' +
        '<div class="section-head"><h2>' + esc(A.groupLabel || 'جروب الواتساب') + '</h2></div>' +
        '<div class="card"><p style="margin:0 0 10px">كل الإعلانات ومتابعة المواعيد على جروب الواتساب.</p>' +
        '<a class="go" href="' + esc(A.groupUrl) + '" target="_blank" rel="noopener noreferrer">افتح جروب الواتساب</a></div>' +
      '</section>' : '') +
      '<section class="section">' +
        '<div class="section-head"><h2>' + esc(A.phonesLabel) + '</h2></div>' +
        '<div class="phones">' + (A.phones || []).map(function (p) {
          return '<a href="tel:' + esc(p) + '">' + esc(p) + '</a>';
        }).join('') + '</div>' +
      '</section>' +
      '<section class="section">' +
        '<div class="section-head"><h2>مكان الرواق</h2></div>' +
        '<div class="card">' +
          '<b style="font-family:Amiri,serif;font-size:1.1rem">' + esc(B.venue.name) + '</b>' +
          '<div style="color:var(--muted);font-size:.85rem;margin-top:2px">' + esc(B.venue.address) + '</div>' +
          '<p style="margin:10px 0 0"><a class="go" href="' + esc(B.venue.mapUrl) + '" target="_blank" rel="noopener noreferrer">افتح الموقع على الخريطة</a></p>' +
        '</div>' +
      '</section>';
  }

  function aboutPage() {
    return topbar() +
      '<div class="page-head"><div class="crumb"><a href="#/">الرئيسية</a> › عن المكتبة</div>' +
      '<h1>عن المكتبة</h1><div class="sub">' + esc(B.name) + ' · ' + esc(B.governorate) + '، ' + esc(B.branch) + '</div></div>' +
      '<section class="section"><div class="card">' +
        '<p>هذه مكتبة دراسية تجمع مقرر <b>' + esc(B.stage) + ' · ' + esc(B.level) + '</b> في مكان واحد: ' +
        'المواد الست، وكتب كل مادة، ثم المحاضرات والملخصات والامتحانات كلٌّ في قسمه.</p>' +
        '<p>الغرض أن يعرف الدارس ماذا عليه في كل مادة، وأن يجد الملف في موضعه بدل أن يبحث بين روابط متفرقة.</p>' +
        '<p style="margin-bottom:0">المحتوى العلمي يُضاف تباعًا، والمرجع في المقرر هو الرواق نفسه.</p>' +
      '</div></section>' +
      '<section class="section"><div class="section-head"><h2>المواد</h2></div>' + roadmap() + '</section>';
  }

  function notFound() {
    return topbar() + '<div class="empty-page"><h1>الصفحة غير موجودة</h1><p><a class="go" href="#/">الرئيسية</a></p></div>';
  }

  /* ---------- التوجيه ---------- */
  function render() {
    var h = location.hash || '#/';
    var app = document.getElementById('app');
    var page = '';
    if (h === '#/' || h === '#') page = home();
    else if (h === '#/map') page = mapPage();
    else if (h === '#/books') page = booksPage();
    else if (h === '#/apply') page = applyPage();
    else if (h === '#/about') page = aboutPage();
    else if (h.indexOf('#/s/') === 0) page = subjectPage(h.slice(4));
    else page = notFound();
    app.innerHTML = page;
    nav();
    wire();
    window.scrollTo(0, 0);
  }

  function wire() {
    var t = document.getElementById('theme');
    if (t) t.onclick = function () {
      theme = theme === 'dark' ? 'light' : 'dark';
      lsSet('rawq.theme', theme); applyPrefs();
    };
    var dn = document.getElementById('font-down');
    if (dn) dn.onclick = function () {
      scale = Math.max(85, scale - 8); lsSet('rawq.scale', scale); applyPrefs();
    };
    var up = document.getElementById('font-up');
    if (up) up.onclick = function () {
      scale = Math.min(135, scale + 8); lsSet('rawq.scale', scale); applyPrefs();
    };
    var tabs = document.getElementById('tabs');
    if (tabs) {
      Array.prototype.forEach.call(tabs.querySelectorAll('.tab'), function (b) {
        b.onclick = function () {
          Array.prototype.forEach.call(tabs.querySelectorAll('.tab'), function (x) { x.classList.remove('on'); });
          b.classList.add('on');
          renderItems(b.getAttribute('data-kind'));
        };
      });
      renderItems('lectures');
    }
    Array.prototype.forEach.call(document.querySelectorAll('[data-done]'), function (b) {
      b.onclick = function () {
        toggleDone(b.getAttribute('data-done'));
        renderItems(document.querySelector('.tab.on').getAttribute('data-kind'));
      };
    });
  }

  hero(); foot(); applyPrefs();
  window.addEventListener('hashchange', render);
  render();
})();
