/* ============================================================
   Sweet Toast v2 — main.js (의존성 없는 바닐라 JS)
   ① 콘텐츠 렌더  ② 탭 필터 / 작업물 카드 → 상세 팝업  ③ 스크롤 등장 · 상단 메뉴 표시 · 히어로 토스트가 서서히 구워짐
   ============================================================ */
(function () {
  'use strict';

  var D = window.SITE_DATA;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  /* 본문 속 일본어(가나·한자·「」)를 자동으로 <span lang="ja">로 감싸 일본어 폰트가 적용되게 함 */
  var escJ = function (s) { return esc(s).replace(/[぀-ヿ㐀-鿿「-』・]+/g, function (m) { return '<span lang="ja">' + m + '</span>'; }); };
  var ic = function (id) { return '<svg class="ic" viewBox="0 0 24 24"><use href="#' + id + '"/></svg>'; };

  /* ============================================================
     1) 썸네일 일러스트 (이미지가 없을 때 쓰는 목업)
     ============================================================ */
  function thumb(w) {
    var pal = { web: ['#F8D9D6', '#D94646'], ui: ['#D8DAF2', '#5E5FB0'], promotion: ['#FFD08A', '#E58E1E'], other: ['#CFE5D6', '#55785A'] }[w.cat];
    var alt = /2$/.test(w.id);
    var a = alt ? '#FBE9B7' : pal[0], b = alt ? '#1F4A3A' : pal[1];
    var head = '<svg viewBox="0 0 480 300" preserveAspectRatio="xMidYMid meet" style="background:' + a + '" xmlns="http://www.w3.org/2000/svg"><rect width="480" height="300" fill="' + a + '"/>';
    var body = '';
    if (w.cat === 'web') {
      var cols = ['#F27B8B', '#F6C75E', '#8DB07A'], cards = '';
      for (var i = 0; i < 3; i++) cards += '<rect x="' + (80 + i * 110) + '" y="174" width="100" height="70" rx="10" fill="#F6EBD3"/><circle cx="' + (100 + i * 110) + '" cy="196" r="9" fill="' + cols[i] + '"/><rect x="' + (116 + i * 110) + '" y="190" width="54" height="7" rx="3.5" fill="#D9C6A0"/><rect x="' + (116 + i * 110) + '" y="204" width="38" height="7" rx="3.5" fill="#E5D6B8"/>';
      body = '<rect x="64" y="38" width="352" height="224" rx="14" fill="#FFFBF0" stroke="#4A2B1E" stroke-width="3"/><circle cx="86" cy="58" r="5" fill="#F27B8B"/><circle cx="104" cy="58" r="5" fill="#F6C75E"/><circle cx="122" cy="58" r="5" fill="#8DB07A"/>' +
        '<rect x="80" y="76" width="320" height="84" rx="10" fill="' + b + '"/><rect x="96" y="92" width="130" height="12" rx="6" fill="#FFF6E6"/><rect x="96" y="112" width="90" height="8" rx="4" fill="#FFF6E6" opacity=".7"/><rect x="96" y="132" width="64" height="18" rx="9" fill="#FFD98A"/>' + cards +
        '<use href="#i-cherry" x="388" y="18" width="46" height="52"/>';
    } else if (w.cat === 'ui') {
      var ph = function (x, y, col) {
        return '<rect x="' + x + '" y="' + y + '" width="124" height="236" rx="22" fill="#FFFBF0" stroke="#4A2B1E" stroke-width="3"/><rect x="' + (x + 44) + '" y="' + (y + 10) + '" width="36" height="7" rx="3.5" fill="#E5D6B8"/><rect x="' + (x + 12) + '" y="' + (y + 32) + '" width="100" height="62" rx="12" fill="' + col + '"/>' +
          [0, 1, 2].map(function (j) { return '<rect x="' + (x + 12) + '" y="' + (y + 108 + j * 40) + '" width="100" height="30" rx="10" fill="#F6EBD3"/><circle cx="' + (x + 28) + '" cy="' + (y + 123 + j * 40) + '" r="7" fill="#FFD98A"/>'; }).join('');
      };
      body = ph(112, 32, b) + ph(246, 52, alt ? '#F6C75E' : '#F27B8B') + '<use href="#i-daisy" x="62" y="40" width="34" height="34" style="color:#fff"/><use href="#i-sparkle" x="404" y="226" width="24" height="24" style="color:#FFF6D8"/>';
    } else if (w.cat === 'promotion') {
      body = '<rect x="168" y="26" width="144" height="248" rx="8" fill="#FFFBF0" stroke="#4A2B1E" stroke-width="3"/><circle cx="240" cy="96" r="42" fill="' + b + '"/><text x="240" y="104" text-anchor="middle" font-size="22" font-weight="800" fill="#FFF6E6" font-family="Fredoka,sans-serif">EVENT</text>' +
        '<rect x="188" y="156" width="104" height="10" rx="5" fill="#4A2B1E"/><rect x="200" y="174" width="80" height="8" rx="4" fill="#C9B193"/><rect x="194" y="214" width="92" height="30" rx="15" fill="#F2A03D"/><text x="240" y="236" text-anchor="middle" font-size="16" font-weight="700" fill="#fff" font-family="Fredoka,sans-serif">JOIN</text>' +
        '<circle cx="98" cy="86" r="42" fill="#fff"/><text x="98" y="86" text-anchor="middle" font-size="26" font-weight="800" fill="#D94646" font-family="Fredoka,sans-serif">20%</text><text x="98" y="108" text-anchor="middle" font-size="15" font-weight="700" fill="#D94646" font-family="Fredoka,sans-serif">SALE</text>' +
        '<use href="#i-cherry" x="352" y="168" width="70" height="78"/><use href="#i-sparkle" x="60" y="200" width="26" height="26" style="color:#FFF6D8"/><use href="#i-sparkle" x="404" y="60" width="22" height="22" style="color:#FFF6D8"/>';
    } else {
      body = '<circle cx="150" cy="120" r="66" fill="#FFFBF0" stroke="#4A2B1E" stroke-width="3"/><text x="150" y="134" text-anchor="middle" font-size="40" font-weight="800" fill="#D94646" font-family="Fredoka,sans-serif">logo</text>' +
        [['#B0322B'], ['#1F4A3A'], ['#F2A03D'], ['#4A3226']].map(function (c, i) { return '<rect x="' + (66 + i * 52) + '" y="214" width="42" height="42" rx="11" fill="' + c[0] + '"/>'; }).join('') +
        '<use href="#i-cup" x="266" y="104" width="170" height="134"/><use href="#i-daisy" x="270" y="40" width="40" height="40" style="color:#fff"/>';
    }
    return head + body + '</svg>';
  }

  function thumbOf(w) { return w.img ? '<img src="' + esc(w.img) + '" alt="' + esc(w.title) + ' 썸네일" loading="lazy">' : thumb(w); }

  /* ============================================================
     2) 콘텐츠 렌더
     ============================================================ */
  function renderHero() {
    var h = D.hero;
    $('#hero-kick').textContent = D.name + ' · ' + D.role;
    $('#hero-title').innerHTML = '<span>' + esc(h.title[0]) + '</span><span>' + esc(h.title[1]) + '</span>';
    $('#hero-sub').textContent = h.sub;
    $('#hero-role').textContent = h.role;
  }

  function renderAbout() {
    var p = D.profile;
    var photo = p.photo ? '<img src="' + esc(p.photo) + '" alt="' + esc(D.name) + ' 프로필 사진">' : '<svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice" role="img" aria-label="프로필 사진 자리"><use href="#i-avatar"/></svg>';
    var career = D.career.map(function (c) {
      return '<li><span class="dot"></span><b class="per">' + esc(c.period) + '</b><strong>' + esc(c.title) + '</strong><p>' + esc(c.desc) + '</p></li>';
    }).join('');
    var certs = D.certs.map(function (c) {
      return '<div class="ticket"><span class="ck">' + ic('i-check') + '</span><div><strong>' + esc(c.name) + '</strong><span>' + esc(c.org) + '</span></div><time>' + esc(c.date) + '</time></div>';
    }).join('');
    var hobbies = D.hobbies.map(function (h) {
      var ph = h.photo ? '<img src="' + esc(h.photo) + '" alt="' + esc(h.name) + ' 사진" loading="lazy">' : '<svg viewBox="0 0 64 64" aria-hidden="true"><use href="#' + h.icon + '"/></svg>';
      return '<li><span class="h-ph">' + ph + '</span><b>' + esc(h.name) + '<em>' + esc(h.stat) + '</em></b><p>' + esc(h.desc) + '</p></li>';
    }).join('');
    var kws = p.keywords.map(function (x, i) { return '<li><i>' + ('0' + (i + 1)).slice(-2) + '</i><b>' + esc(x.k) + '</b><span>' + esc(x.d) + '</span></li>'; }).join('');
    var BR = [['i-b-loaf', '식빵'], ['i-b-croi', '크루아상'], ['i-b-melon', '멜론빵'], ['i-b-anpan', '단팥빵'], ['i-b-bag', '바게트']];
    var shelf = '<div class="shelf rv" style="--d:4" aria-hidden="true"><div class="bread-row">' + BR.map(function (b, i) {
      return '<div class="b" style="--i:' + i + '"><svg viewBox="0 0 100 80"><use href="#' + b[0] + '"/></svg><i class="pl"></i></div>';
    }).join('') + '</div></div>';
    $('#about').innerHTML = '<svg class="furin" viewBox="0 0 80 222" aria-hidden="true"><circle cx="40" cy="6" r="5" fill="none" stroke="#44281C" stroke-width="2"/><path d="M40 11 V100" stroke="#44281C" stroke-width="2"/><rect x="35" y="96" width="10" height="7" rx="2" fill="#44281C"/><path d="M14 130 C14 112 26 102 40 102 C54 102 66 112 66 130 Z" fill="#BFE3EA" fill-opacity=".9" stroke="#44281C" stroke-width="2.6" stroke-linejoin="round"/><path d="M22 122 C22 115 27 109 33 107" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".85"/><path d="M24 120 q4 -4 8 0 t8 0 t8 0" fill="none" stroke="#6FA8B8" stroke-width="2" stroke-linecap="round"/><path d="M10 131 H70" stroke="#B8814F" stroke-width="4.5" stroke-linecap="round"/><path d="M40 103 V137" stroke="#44281C" stroke-width="1.6"/><circle cx="40" cy="138" r="3.2" fill="#B8814F" stroke="#44281C" stroke-width="1.6"/><g class="fz"><path d="M40 141 V151" stroke="#44281C" stroke-width="1.6"/><rect x="28" y="151" width="24" height="66" rx="2.5" fill="#FFFCF6" stroke="#44281C" stroke-width="2.2"/><rect x="28" y="151" width="24" height="7" fill="#B5593A" stroke="#44281C" stroke-width="2.2"/><text lang="ja" font-size="13" font-weight="700" fill="#44281C" text-anchor="middle"><tspan x="40" y="174">よ</tspan><tspan x="40" y="188">う</tspan><tspan x="40" y="202">こ</tspan><tspan x="40" y="216">そ</tspan></text></g></svg>' + '<div class="wrap">' +
      '<header class="sec-head rv"><span class="eyebrow">No.01 — About me</span><h2>안녕하세요, 함께하는 즐거움을 구워내는 <em>' + esc(D.name) + '</em>입니다</h2></header>' +
      '<div class="about-grid">' +
        '<div class="about-main">' +
        '<article class="card profile rv" style="--d:1">' +
          '<div class="pf-photo">' + photo + '</div>' +
          '<div class="pf-intro"><h3>' + esc(D.name) + '<small>' + esc(D.role) + '</small></h3>' +
            p.bio.map(function (b) { return '<p class="bio">' + esc(b) + '</p>'; }).join('') +
            (D.resume ? '<a class="btn sm" href="' + esc(D.resume) + '" download>이력서 PDF ' + ic('i-down') + '</a>' : '') + '</div>' +
          '<div class="kw"><h4>Keywords <small>성격 키워드</small></h4><ul>' + kws + '</ul></div>' +
        '</article>' +
        '<article class="card hobby-card rv" style="--d:2"><h3 class="t">Hobby <small>취미</small></h3><ul class="hb">' + hobbies + '</ul></article>' +
        '</div>' +
        '<div class="about-side">' +
          '<article class="card career rv" style="--d:2"><h3 class="t">Career <small>경력</small></h3><ul class="timeline">' + career + '</ul></article>' +
          '<article class="card certs rv" style="--d:3"><h3 class="t">Certificate <small>자격증</small></h3>' + certs + '</article>' +
          shelf +
        '</div>' +
      '</div></div>';
  }

  function renderSkills() {
    var k = 0;
    var skills = D.skills.map(function (g, gi) {
      var rows = g.items.map(function (it) {
        var icon = it[2] ? '<img src="' + esc(it[2]) + '" alt="">' : '<span>' + esc(it[0].charAt(0)) + '</span>';
        return '<div class="sk"><i class="sk-ic">' + icon + '</i><div class="sk-body"><div class="sk-top"><span>' + esc(it[0]) + '</span><em>' + it[1] + '%</em></div><div class="bar" style="--v:' + (it[1] / 100) + ';--k:' + (k++ % 5) + '"><b></b></div></div></div>';
      }).join('');
      return '<article class="card skill-col rv" style="--d:' + gi + '"><h3><i>' + ic(g.icon) + '</i><span>' + esc(g.title) + '<small>' + esc(g.sub) + '</small></span></h3>' + rows + '</article>';
    }).join('');
    $('#skills').innerHTML = '<div class="wrap">' +
      '<header class="sec-head rv"><span class="eyebrow">No.02 — Skill</span><h2>다루는 <em>재료들</em></h2></header>' +
      '<div class="skill-grid">' + skills + '</div></div>';
  }

  var TABS = [['all', 'ALL'], ['web', 'WEB'], ['ui', 'UI'], ['promotion', 'PROMOTION'], ['other', 'OTHER']];
  var curCat = 'all';

  function cardHTML(w, i) {
    var n = D.works.indexOf(w);
    return '<li><button class="w-card rv" style="--d:' + (i % 2) + '" type="button" data-id="' + w.id + '" aria-haspopup="dialog">' +
      '<span class="w-thumb">' + thumbOf(w) + '<span class="w-no">No.' + ('0' + (n + 1)).slice(-2) + '</span></span>' +
      '<span class="w-body"><span class="w-meta"><span class="chip c-' + w.cat + '">' + w.cat.toUpperCase() + '</span>' + esc(w.year) + '</span>' +
      '<h3>' + esc(w.title) + '</h3><p>' + esc(w.summary) + '</p>' +
      '<span class="w-more">자세히 보기 ' + ic('i-arrow') + '</span></span></button></li>';
  }

  function renderWork() {
    var tabs = TABS.filter(function (t) { return t[0] === 'all' || D.works.some(function (w) { return w.cat === t[0]; }); }).map(function (t, i) {
      var cnt = t[0] === 'all' ? D.works.length : D.works.filter(function (w) { return w.cat === t[0]; }).length;
      return '<button class="tab" role="tab" type="button" data-cat="' + t[0] + '" aria-selected="' + (i === 0) + '">' + t[1] + ' <span class="n">' + cnt + '</span></button>';
    }).join('');
    $('#work').innerHTML = '<div class="wrap">' +
      '<header class="sec-head rv"><span class="eyebrow">No.03 — Work</span><h2>구워낸 <em>작업물</em></h2></header>' +
      '<div class="tabs" role="tablist" aria-label="포트폴리오 카테고리">' + tabs + '</div>' +
      '<ul class="work-grid" id="work-grid"></ul></div>';
    applyFilter();
  }

  function applyFilter() {
    var list = D.works.filter(function (w) { return curCat === 'all' || w.cat === curCat; });
    var g = $('#work-grid');
    g.innerHTML = list.map(cardHTML).join('');
    $$('.rv', g).forEach(function (el) { el.classList.add('in'); });   // 탭 전환 시에는 바로 보이게
  }

  /* 연락처 오른쪽 장식 : 완전히 구워진 토스트 + 토핑 + 커피 · 푸딩 (첫 화면의 토스트와 이어지는 마무리) */
  var TOP = [   // [symbol, viewBox, x%, y%, width%, rotate]  — 토스트 기준 위치
    ['f-kiwi', '0 0 84 84', 69, 80, 15, 10], ['f-kiwi', '0 0 84 84', 24, 72, 13, -14],
    ['f-orange', '0 0 96 56', 49, 84, 18, 4], ['f-orange', '0 0 96 56', 79, 66, 15, -26],
    ['f-berry', '0 0 84 94', 23, 42, 14, -22], ['f-berry', '0 0 84 94', 77, 42, 14, 20],
    ['f-cream', '0 0 130 110', 42, 31, 26, -4], ['f-cream', '0 0 130 110', 58, 30, 26, 5],
    ['f-blue', '0 0 44 44', 30, 24, 5.5, 0], ['f-blue', '0 0 44 44', 70, 25, 5.5, 20],
    ['f-mint', '0 0 76 50', 44, 17.5, 11, -32], ['f-mint', '0 0 76 50', 57, 17.5, 11, 24],
    ['f-cherry', '0 0 64 84', 50.5, 15.5, 10, -4]
  ];
  function serveHTML() {
    var fx = TOP.map(function (t, i) {
      return '<svg class="fx pop" viewBox="' + t[1] + '" style="left:' + t[2] + '%;top:' + t[3] + '%;width:' + t[4] + '%;--r:' + t[5] + 'deg;--i:' + i + '"><use href="#' + t[0] + '"/></svg>';
    }).join('');
    return '<div class="serve rv" style="--d:2" aria-hidden="true"><div class="plate"></div>' +
      '<svg class="s-bag" viewBox="0 0 140 160"><use href="#i-bag"/></svg>' +
      '<svg class="s-pud" viewBox="0 0 140 130"><use href="#i-pudding"/></svg>' +
      '<div class="toast-s"><img src="assets/toast-toasted.png" alt="" draggable="false">' +
      '<svg class="face" viewBox="0 0 1280 1167"><g transform="translate(0 -70) rotate(5 640 620)"><g fill="#3A2014"><ellipse cx="500" cy="618" rx="25" ry="35"/><ellipse cx="780" cy="618" rx="25" ry="35"/><circle cx="492" cy="604" r="9" fill="#fff"/><circle cx="772" cy="604" r="9" fill="#fff"/></g><ellipse cx="402" cy="700" rx="52" ry="30" fill="#E8836F" opacity=".55"/><ellipse cx="878" cy="700" rx="52" ry="30" fill="#E8836F" opacity=".55"/><path d="M588 688 Q640 742 692 688" fill="none" stroke="#3A2014" stroke-width="15" stroke-linecap="round"/></g></svg>' +
      fx + '</div><div class="bubble">Let\'s bake<br>together!</div></div>';
  }

  function renderContact() {
    var c = D.contact;
    var rows = [['EMAIL', c.email, 'i-mail', 'copy'], ['PHONE', c.phone, 'i-phone', 'tel:' + String(c.phone || '').replace(/[^0-9+]/g, '')]];
    if (c.blog && !/yourname/.test(c.blog)) rows.push(['BLOG', c.blog, 'i-blog', 'https://' + c.blog]);
    var info = rows.map(function (r) {
      var inner = '<i>' + ic(r[2]) + '</i><div><small>' + r[0] + '</small><strong>' + esc(r[1]) + '</strong></div>';
      return r[3] === 'copy' ? '<button type="button" class="c-card" data-copy="' + esc(r[1]) + '" aria-label="이메일 주소 복사">' + inner + '<span class="cp">TAKE OUT</span></button>'
        : '<a class="c-card" href="' + esc(r[3]) + '" target="_blank" rel="noopener">' + inner + '</a>';
    }).join('');
    var title = esc(c.title);
    if (title.indexOf('\n') < 0) title = title.replace(/,\s+/, ',\n');          // 쉼표 뒤에서 문단 나누기
    title = title.replace(/\n/g, '<br>').replace('프로젝트', '<em>프로젝트</em>').replace('토스트', '<em>토스트</em>');
    $('#contact').innerHTML = '<div class="wrap"><div class="contact-grid"><div>' +
      '<header class="sec-head rv"><span class="eyebrow">No.04 — Contact me</span><h2>' + title + '</h2><p>' + esc(c.copy) + '</p></header>' +
      '<div class="contact-cards rv" style="--d:1">' + info + '</div></div>' + serveHTML() + '</div>' +
      '<div class="foot"><span><strong>' + esc(D.name) + '</strong> · ' + esc(D.role) + '</span><span>© ' + new Date().getFullYear() + ' ' + esc(D.name) + '. All rights reserved.</span></div></div>';
  }

  /* ============================================================
     3) 작업물 상세 팝업
     ============================================================ */
  var curRecipe = null;
  function updateRecipeHint() {
    var dlg = $('#recipe'), rcIn = dlg.querySelector('.rc-in'), rcBox = dlg.querySelector('.rc');
    if (!rcIn || !rcBox) return;
    rcBox.classList.toggle('more', rcIn.scrollHeight - rcIn.scrollTop - rcIn.clientHeight > 28);
  }

  function openRecipe(id, noHash) {
    var w = D.works.filter(function (x) { return x.id === id; })[0];
    if (!w) return;
    curRecipe = id;
    var idx = D.works.indexOf(w), n = idx + 1, N = D.works.length;
    var dlg = $('#recipe');
    var sec = function (no, ko, en, body) { return '<section class="cs"><h4><b>' + no + '</b>' + ko + '<small>' + en + '</small></h4>' + body + '</section>'; };
    var chips = function (arr) { return '<span class="chips">' + arr.map(function (t) { return '<span class="chip">' + esc(t) + '</span>'; }).join('') + '</span>'; };
    var roleArr = String(w.role || '').split(/\s*·\s*/).filter(Boolean);
    var facts = [['기간', w.period && esc(w.period), ''], ['팀', w.team && esc(w.team), ''],
                 ['역할', roleArr.length && chips(roleArr), ' wide'], ['툴', w.tools && w.tools.length && chips(w.tools), ' wide']].filter(function (f) { return f[1]; })
      .map(function (f) { return '<div class="' + f[2].trim() + '"><small>' + f[0] + '</small>' + (f[2] ? f[1] : '<b>' + f[1] + '</b>') + '</div>'; }).join('');
    var steps = (w.steps || []).map(function (s) { return '<li><b>' + escJ(s[0]) + '</b><span>' + escJ(s[1]) + '</span></li>'; }).join('');
    var kpis = (w.metrics && w.metrics.length) ? '<ul class="kpis">' + w.metrics.map(function (m) { return '<li><b>' + esc(m[1]) + '</b><span>' + esc(m[0]) + '</span></li>'; }).join('') + '</ul>' : '';
    /* 결과물 목록 : w.items = [['제목','연도','기여도(예: 80%)','링크','한 줄 설명(선택)'], …] */
    var safe = function (u) { return /^(https?:\/\/|assets\/|\.\/|#)/i.test(u || '') ? u : ''; };
    /* ---- 확장 섹션 : issues / parts(흐름·말투·전후) / copy(한↔일 비교표) / rights ---- */
    var ja = function (s) { return '<span lang="ja">' + esc(s) + '</span>'; };
    var arrowI = '<svg class="ic" viewBox="0 0 24 24"><use href="#i-arrow"/></svg>';
    var issues = (w.issues && w.issues.length) ? '<ul class="issues">' + w.issues.map(function (t) { return '<li>' + escJ(t) + '</li>'; }).join('') + '</ul>' : '';
    var flowHTML = function (f) {
      return '<div class="flow">' + f.map(function (s, i) {
        var u = safe(s[2]);
        return (i ? '<span class="fl-ar" aria-hidden="true">' + arrowI + '</span>' : '') +
          '<div class="fl"><span class="fl-img">' + (u ? '<img src="' + esc(u) + '" alt="' + esc(s[0]) + ' 화면" loading="lazy">' : '<span class="fl-ph">' + esc(s[0]) + '</span>') + '</span>' +
          '<b><i>' + (i + 1) + '</i>' + escJ(s[0]) + '</b>' + (s[1] ? '<small>' + escJ(s[1]) + '</small>' : '') + '</div>';
      }).join('') + '</div>';
    };
    var partBody = function (p) {
      var h = '';
      if (p.lead) h += '<p class="lead">' + escJ(p.lead) + '</p>';
      if (p.flow && p.flow.length) h += flowHTML(p.flow);
      if (p.tones && p.tones.length) h += '<div class="tones">' + p.tones.map(function (t) {
        return '<div class="tone"><small>' + esc(t[0]) + '</small><em lang="ja">' + esc(t[1]) + '</em><q lang="ja">' + esc(t[2]) + '</q>' + (t[3] ? '<span>' + esc(t[3]) + '</span>' : '') + '</div>';
      }).join('') + '</div>';
      if (p.ba && p.ba.length === 2) h += '<div class="ba"><div><small>' + esc(p.ba[0][0]) + '</small><b>' + esc(p.ba[0][1]) + '</b></div>' + '<span class="fl-ar" aria-hidden="true">' + arrowI + '</span>' + '<div class="on"><small>' + esc(p.ba[1][0]) + '</small><b>' + esc(p.ba[1][1]) + '</b></div></div>';
      if (p.highlight) h += '<p class="hl"><b>POINT</b>' + escJ(p.highlight) + '</p>';
      if (p.points && p.points.length) h += '<ul class="res">' + p.points.map(function (t) { return '<li><svg class="ic" viewBox="0 0 24 24"><use href="#i-check"/></svg>' + escJ(t) + '</li>'; }).join('') + '</ul>';
      return h;
    };
    var copyTab = (w.copy && w.copy.rows && w.copy.rows.length) ? '<div class="cmp"><div class="row hd"><span>원문(한)</span><span>직역(일)</span><span>최종 카피</span><span>선택 이유</span></div>' + w.copy.rows.map(function (r) {
      return '<div class="row"><span data-l="원문">' + esc(r[0]) + '</span><span data-l="직역">' + ja(r[1]) + '</span><b data-l="최종">' + ja(r[2]) + '</b><span data-l="이유">' + esc(r[3] || '') + '</span></div>';
    }).join('') + '</div>' : '';
    var rights = w.rights ? '<p class="rights">' + escJ(w.rights) + '</p>' : '';
    var deliv = (w.items && w.items.length) ? '<ul class="deliv">' + w.items.map(function (it) {
      var href = safe(it[3]);
      return '<li><span class="dv-y">' + esc(it[1] || '') + '</span><span class="dv-t"><b>' + escJ(it[0]) + '</b>' + (it[4] ? '<small>' + escJ(it[4]) + '</small>' : '') + '</span>' +
        (it[2] ? '<span class="dv-s"><small>기여도</small>' + esc(it[2]) + '</span>' : '<span></span>') +
        (href ? '<a class="dv-l" href="' + esc(href) + '" target="_blank" rel="noopener">보기 <svg class="ic" viewBox="0 0 24 24"><use href="#i-arrow"/></svg></a>' : '<span class="dv-l off">준비 중</span>') + '</li>';
    }).join('') + '</ul>' : '';
    /* 하단 버튼 : links:[['버튼 글자','주소','primary|secondary'], …] 가 있으면 그것들을, 없으면 link 하나를 사용 (둘 다 비면 버튼 없음) */
    var arrow = ' <svg class="ic" viewBox="0 0 24 24"><use href="#i-arrow"/></svg>';
    var linkList = (w.links && w.links.length) ? w.links : (w.link ? [['프로젝트 보러가기', w.link, 'primary']] : []);
    var actionBtns = linkList.map(function (l) {
      var u = safe(l[1]); if (!u) return '';
      return '<a class="btn' + (l[2] === 'secondary' ? ' ghost' : '') + '" href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(l[0]) + arrow + '</a>';
    }).join('');
    var no = 1, nn = function () { return ('0' + (no++)).slice(-2); };
    dlg.innerHTML =
      '<div class="rc"><div class="rc-bar">' +
        '<div class="rc-pn"><button class="rc-pb" type="button" data-step="-1" aria-label="이전 프로젝트">' + '<svg class="ic" viewBox="0 0 24 24" style="transform:scaleX(-1)"><use href="#i-arrow"/></svg><span>이전</span></button>' +
        '<span class="rc-cnt" aria-live="polite"><b>' + ('0' + n).slice(-2) + '</b> / ' + ('0' + N).slice(-2) + '</span>' +
        '<button class="rc-pb" type="button" data-step="1" aria-label="다음 프로젝트"><span>다음</span><svg class="ic" viewBox="0 0 24 24"><use href="#i-arrow"/></svg></button></div>' +
        (actionBtns ? '<div class="rc-acts">' + actionBtns + '</div>' : '') +
        '<button class="rc-close" type="button" aria-label="닫기"><svg class="ic" viewBox="0 0 24 24"><use href="#i-x"/></svg></button></div><div class="rc-in">' +
      '<p class="no">CASE STUDY No.' + ('0' + n).slice(-2) + ' · ' + w.cat.toUpperCase() + ' · ' + esc(w.year) + '</p><h3>' + escJ(w.title) + '</h3><p class="sub">' + escJ(w.summary) + '</p>' +
      '<div class="thumb">' + thumbOf(w) + '</div>' +
      '<div class="facts">' + facts + '</div>' +
      sec(nn(), '문제', 'PROBLEM', '<p class="lead">' + escJ(w.problem || '') + '</p>' + issues + (w.goal ? '<p class="goal"><b>목표</b>' + escJ(w.goal) + '</p>' : '')) +
      (w.parts && w.parts.length ? w.parts.map(function (p) { return sec(nn(), p.title, p.en || '', partBody(p)); }).join('') : sec(nn(), '과정', 'PROCESS', '<ol class="steps">' + steps + '</ol>')) +
      (copyTab ? sec(nn(), (w.copy.title || '한↔일 카피 비교'), 'COPY', copyTab) : '') +
      (deliv ? sec(nn(), '결과물', 'DELIVERABLES', deliv) : '') +
      sec(nn(), '결과', 'RESULT', kpis + '<ul class="res">' + w.result.map(function (r) { return '<li><svg class="ic" viewBox="0 0 24 24"><use href="#i-check"/></svg>' + escJ(r) + '</li>'; }).join('') + '</ul>') +
      (w.learned ? '<p class="note"><b>배운 점</b>' + escJ(w.learned) + '</p>' : '') + rights +
      '</div>' +
      '<button class="rc-hint" type="button" aria-label="아래로 스크롤"><span>아래로 스크롤</span><svg class="ic" viewBox="0 0 24 24"><use href="#i-arrow"/></svg></button></div>';
    var rcIn = dlg.querySelector('.rc-in');
    rcIn.scrollTop = 0;
    rcIn.addEventListener('scroll', updateRecipeHint, { passive: true });
    rcIn.addEventListener('load', updateRecipeHint, true);
    if (!dlg.open) { if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', ''); }
    rcIn.setAttribute('tabindex', '-1'); rcIn.focus({ preventScroll: true });
    updateRecipeHint();
    requestAnimationFrame(updateRecipeHint);
    if (!noHash && history.replaceState) history.replaceState(null, '', '#recipe-' + id);
  }

  var noteT = 0;
  function notice(t) {
    var el = $('#notice'); if (!el) { el = document.createElement('div'); el.id = 'notice'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
    el.textContent = t; el.classList.add('on'); clearTimeout(noteT); noteT = setTimeout(function () { el.classList.remove('on'); }, 1900);
  }

  /* ============================================================
     4) 인터랙션
     ============================================================ */
  function bindUI() {
    $('#work').addEventListener('click', function (e) {
      var t = e.target.closest('.tab');
      if (t) {
        curCat = t.dataset.cat;
        $$('.tab').forEach(function (x) { x.setAttribute('aria-selected', x === t); });
        applyFilter(); return;
      }
      var c = e.target.closest('.w-card'); if (c) openRecipe(c.dataset.id);
    });
    var dlg = $('#recipe');
    dlg.addEventListener('click', function (e) {
      if (e.target === dlg || e.target.closest('.rc-close')) { dlg.close(); return; }
      if (e.target.closest('.rc-hint')) {
        var rcIn = dlg.querySelector('.rc-in');
        rcIn.scrollBy({ top: rcIn.clientHeight * 0.8, behavior: reduce ? 'auto' : 'smooth' });
        return;
      }
      var st = e.target.closest('[data-step]');
      if (st) { var N = D.works.length, i = (D.works.findIndex(function (x) { return x.id === curRecipe; }) + (+st.dataset.step) + N) % N; openRecipe(D.works[i].id); }
    });
    window.addEventListener('resize', updateRecipeHint);
    dlg.addEventListener('close', function () { curRecipe = null; if (history.replaceState) history.replaceState(null, '', location.pathname + location.search); });
    document.addEventListener('click', function (e) {
      var cp = e.target.closest('[data-copy]');
      if (!cp) return;
      var v = cp.dataset.copy;
      (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).then(function () { notice('이메일 주소를 포장했어요 (복사 완료) ✓'); }, function () { window.location.href = 'mailto:' + v; });
    });
  }

  /* 스크롤 등장 · 현재 섹션 표시 · 맨 위로 · 히어로 토스트가 스크롤에 따라 서서히 구워짐 */
  function bindScroll() {
    var io = ('IntersectionObserver' in window) ? new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }) : null;
    $$('.rv').forEach(function (el) { io ? io.observe(el) : el.classList.add('in'); });

    var links = $$('.nav a.lk'), map = { about: 'about', skills: 'about', work: 'work', contact: 'contact' };
    if ('IntersectionObserver' in window) {
      var so = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          var key = map[e.target.id];
          links.forEach(function (a) { a.classList.toggle('on', a.dataset.sec === key); });
        });
      }, { rootMargin: '-45% 0px -50% 0px' });
      ['about', 'skills', 'work', 'contact'].forEach(function (id) { var s = document.getElementById(id); if (s) so.observe(s); });
    }

    var art = $('#hero-art'), top = $('#totop'), ticking = false;
    function onScroll() {
      ticking = false;
      var y = window.pageYOffset, vh = window.innerHeight;
      if (art && !reduce) art.style.setProperty('--heat', (clamp(y / (vh * 0.85), 0, 1) * 0.95).toFixed(3));
      top.classList.toggle('on', y > 700);
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
    top.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });
    onScroll();
  }

  function init() {
    renderHero(); renderAbout(); renderSkills(); renderWork(); renderContact();
    bindUI(); bindScroll();
    var hm = /^#recipe-(\w+)/.exec(location.hash); if (hm) openRecipe(hm[1], true);
  }
  init();
})();
