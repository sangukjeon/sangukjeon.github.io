/* 전상욱 포트폴리오 · 공통 스크립트
   - 테마 고르기, 프로젝트·이력 필터, 기술 칩 숫자, 기여 점 그래프, 자세히 창, 메일 복사, 메뉴 위치 표시
   - innerHTML·eval을 쓰지 않는다. 브라우저 저장은 테마 하나뿐. */
(function () {
  "use strict";

  var root = document.documentElement;
  function $(sel, el) { return (el || document).querySelector(sel); }
  function $$(sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); }
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 0. 줄 넘김 다듬기 ----------
     " · " · " — " 같은 구분 기호로 줄이 시작하지 않게 앞 낱말에 붙이고,
     "2019 – 2021" · "-2 ~ +2" 같은 범위는 한 줄에 둔다. 글자 자체는 바꾸지 않는다. */
  var NBSP = " ", WJ = "⁠";
  function tidy(s) {
    return s
      .replace(/ ([·—→]) /g, NBSP + "$1 ")
      .replace(/(\S) ([–~]) (?=\S)/g, "$1" + NBSP + "$2" + NBSP)
      .replace(/([^\s ⁠])·/g, "$1" + WJ + "·");
  }
  function tidyTree(node) {
    var w = document.createTreeWalker(node, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        return n.parentNode.closest("script, style, code, pre, textarea") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
      }
    });
    var n, t;
    while ((n = w.nextNode())) { t = tidy(n.nodeValue); if (t !== n.nodeValue) n.nodeValue = t; }
  }
  tidyTree(document.body);

  var store = {
    get: function (k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { window.localStorage.setItem(k, v); } catch (e) { /* 저장 못 해도 화면은 그대로 */ } }
  };

  /* ---------- 1. 테마 ---------- */
  var THEME_KEY = "sj-theme";
  var themeBtn = $("#theme-toggle");
  var darkQuery = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

  function currentTheme() {
    var t = root.getAttribute("data-theme");
    if (t === "dark" || t === "light") return t;
    return darkQuery && darkQuery.matches ? "dark" : "light";
  }
  function syncThemeButton() {
    if (!themeBtn) return;
    var dark = currentTheme() === "dark";
    themeBtn.setAttribute("data-mode", dark ? "dark" : "light");
    themeBtn.setAttribute("aria-label", dark ? "밝은 화면으로 바꾸기" : "어두운 화면으로 바꾸기");
  }
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = currentTheme() === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      store.set(THEME_KEY, next);
      syncThemeButton();
    });
  }
  if (darkQuery && darkQuery.addEventListener) darkQuery.addEventListener("change", syncThemeButton);
  // 다른 곳(뷰어 등)에서 data-theme을 바꿔도 버튼 모양을 맞춘다
  if (window.MutationObserver) new MutationObserver(syncThemeButton).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  syncThemeButton();

  /* ---------- 2. 프로젝트 필터 ---------- */
  var items = $$("[data-project]");
  var catChips = $$("[data-filter-cat]");
  var techChips = $$("[data-tech-filter]");
  var statusText = $("#filter-status-text");
  var clearBtn = $("#filter-clear");
  var featuredEmpty = $("#featured-empty");
  var state = { cat: "all", tech: null };
  var catNames = {};
  catChips.forEach(function (c) { catNames[c.getAttribute("data-filter-cat")] = c.textContent.trim(); });
  var techNames = {};
  techChips.forEach(function (c) { techNames[c.getAttribute("data-tech-filter")] = c.getAttribute("data-label"); });

  function words(el, attr) { return (el.getAttribute(attr) || "").split(/\s+/).filter(Boolean); }
  function matches(el) {
    var catOk = state.cat === "all" || words(el, "data-cat").indexOf(state.cat) !== -1;
    var techOk = !state.tech || words(el, "data-tech").indexOf(state.tech) !== -1;
    return catOk && techOk;
  }
  function applyFilter() {
    var shown = 0;
    items.forEach(function (el) {
      var ok = matches(el);
      el.hidden = !ok;
      if (ok) shown++;
    });
    catChips.forEach(function (c) { c.setAttribute("aria-pressed", String(c.getAttribute("data-filter-cat") === state.cat)); });
    techChips.forEach(function (c) { c.setAttribute("aria-pressed", String(c.getAttribute("data-tech-filter") === state.tech)); });
    if (featuredEmpty) featuredEmpty.hidden = shown > 0;
    // 큰 카드 묶음 · 다른 프로젝트 묶음에 보이는 카드가 없으면 묶음(제목 포함)을 숨긴다
    $$("[data-project-group]").forEach(function (g) { g.hidden = !$("[data-project]:not([hidden])", g); });

    var label = [];
    if (state.cat !== "all") label.push(catNames[state.cat]);
    if (state.tech) label.push((techNames[state.tech] || state.tech) + " 사용");
    if (statusText) statusText.textContent = tidy((label.length ? label.join(" · ") + " — " : "") + "프로젝트 " + shown + "개");
    if (clearBtn) clearBtn.hidden = state.cat === "all" && !state.tech;
  }
  catChips.forEach(function (c) {
    c.addEventListener("click", function () {
      state.cat = c.getAttribute("data-filter-cat");
      applyFilter();
    });
  });
  if (clearBtn) clearBtn.addEventListener("click", function () {
    state.cat = "all"; state.tech = null; applyFilter();
    var first = catChips[0]; if (first) first.focus();
  });

  /* ---------- 3. 기술 칩: 프로젝트 수 세고, 누르면 그 기술만 ---------- */
  techChips.forEach(function (chip) {
    var slug = chip.getAttribute("data-tech-filter");
    var n = items.filter(function (el) { return words(el, "data-tech").indexOf(slug) !== -1; }).length;
    var out = $(".count", chip);
    if (out) out.textContent = n ? String(n) : "–";
    if (!n) {
      chip.disabled = true;
      chip.setAttribute("title", "이 페이지에 올린 프로젝트는 아직 없어요");
      return;
    }
    chip.setAttribute("aria-pressed", "false");
    chip.setAttribute("aria-label", (chip.getAttribute("data-label") || slug) + ", 프로젝트 " + n + "개 보기");
    chip.addEventListener("click", function () {
      state.tech = slug;
      state.cat = "all";
      applyFilter();
      var target = $("#projects");
      if (target) target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    });
  });
  applyFilter();

  /* ---------- 3-1. 더 보기 / 접기 (문제 해결 기록 4~6번 · 2019~2021 이력) ----------
     스크립트가 없으면 전부 펼친 채로 보이도록, 숨기기는 여기서만 한다. */
  var moreSetters = {};
  $$("[data-more-toggle]").forEach(function (btn) {
    var key = btn.getAttribute("data-more-toggle");
    var targets = $$('[data-more="' + key + '"]');
    var label = $(".more-label", btn);
    if (!targets.length || !label) return;
    var countSel = btn.getAttribute("data-count");
    var n = countSel ? targets.reduce(function (sum, t) { return sum + $$(countSel, t).length; }, 0) : targets.length;
    var openText = tidy((btn.getAttribute("data-open-text") || "더 보기").replace("{n}", String(n)));
    var closeText = tidy(btn.getAttribute("data-close-text") || "접기");
    function set(open) {
      targets.forEach(function (t) { t.hidden = !open; });
      btn.setAttribute("aria-expanded", String(open));
      label.textContent = open ? closeText : openText;
    }
    set(false);
    btn.hidden = false;
    btn.addEventListener("click", function () {
      var open = btn.getAttribute("aria-expanded") !== "true";
      set(open);
      if (!open) btn.scrollIntoView({ block: "nearest" });
    });
    moreSetters[key] = set;
  });

  /* ---------- 4. 이력 필터 ---------- */
  var typeChips = $$("[data-filter-type]");
  var events = $$(".event[data-type]");
  var years = $$(".year");
  function applyTimeline(type) {
    // 종류를 고르면 예전 이력도 펼쳐서, 그 종류를 빠짐없이 보여 준다
    if (type !== "all" && moreSetters.history) moreSetters.history(true);
    events.forEach(function (ev) { ev.hidden = !(type === "all" || words(ev, "data-type").indexOf(type) !== -1); });
    years.forEach(function (y) { y.hidden = !$(".event[data-type]:not([hidden])", y); });
    typeChips.forEach(function (c) { c.setAttribute("aria-pressed", String(c.getAttribute("data-filter-type") === type)); });
  }
  typeChips.forEach(function (c) {
    c.addEventListener("click", function () { applyTimeline(c.getAttribute("data-filter-type")); });
  });

  /* ---------- 4-1. 맨 위로: 첫 화면을 지나면 보여 준다 ---------- */
  var toTop = $("[data-to-top]");
  var heroEl = $(".hero");
  if (toTop && heroEl && "IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      toTop.classList.toggle("is-shown", !entries[0].isIntersecting);
    }).observe(heroEl);
  }

  /* ---------- 5. 기여 점 그래프 (아래 값은 data/github.json 을 못 읽을 때 쓰는 2026-11-26 값) ---------- */
  var CONTRIB = {
    start: "2025-11-23",
    counts: "0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,4,0,0,0,0,0,7,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,27,12,5,0,1,18,0,0,0,0,8,0,33,80,91,60,42,0,0,0,0,1,10,10"
  };
  var SVG_NS = "http://www.w3.org/2000/svg";
  function svgEl(tag, attrs) {
    var el = document.createElementNS(SVG_NS, tag);
    Object.keys(attrs).forEach(function (k) { el.setAttribute(k, attrs[k]); });
    return el;
  }
  function level(c) { return c === 0 ? 0 : c < 4 ? 1 : c < 10 ? 2 : c < 30 ? 3 : 4; }
  var RADIUS = [2.2, 3.6, 4.4, 5.1, 5.8];
  function pad(n) { return n < 10 ? "0" + n : String(n); }

  // 가장 많이 기여한 달과 하루 최다
  function contribSummary(counts, start) {
    var byMonth = {}, max = 0, total = 0;
    counts.forEach(function (c, i) {
      var d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
      var k = d.getFullYear() + "-" + (d.getMonth() + 1);
      byMonth[k] = (byMonth[k] || 0) + c;
      if (c > max) max = c;
      total += c;
    });
    var best = Object.keys(byMonth).sort(function (a, b) { return byMonth[b] - byMonth[a]; })[0] || "0-0";
    var ym = best.split("-").map(Number);
    return { total: total, max: max, top: { y: ym[0], m: ym[1], count: byMonth[best] || 0,
      pct: total ? Math.round((byMonth[best] / total) * 100) : 0 } };
  }

  function drawContrib() {
    var host = $("#contrib");
    if (!host) return;
    while (host.firstChild) host.removeChild(host.firstChild);
    var counts = CONTRIB.counts.split(",").map(Number);
    var p = CONTRIB.start.split("-").map(Number);
    var start = new Date(p[0], p[1] - 1, p[2]);
    var startDow = start.getDay();
    var left = 26, top = 20;
    var weeks = Math.ceil((counts.length + startDow) / 7);
    // 칸 크기: 넓은 화면에서는 폭에 맞춰 키우고(최대 20), 좁으면 12로 두고 옆으로 넘긴다
    var cell = Math.max(12, Math.min(20, Math.floor((host.clientWidth - left - 4) / weeks)));
    var scale = cell / 14;
    var w = left + weeks * cell + 2, h = top + 7 * cell + 2;
    var total = counts.reduce(function (a, b) { return a + b; }, 0);

    var sum = contribSummary(counts, start);
    var svg = svgEl("svg", { viewBox: "0 0 " + w + " " + h, width: w, height: h, role: "img",
      "aria-label": "최근 1년 GitHub 기여 " + total + "회." +
        (sum.top.pct >= 50 ? " 대부분 " + sum.top.y + "년 " + sum.top.m + "월에 몰려 있어요." : "") });

    [["월", 1], ["수", 3], ["금", 5]].forEach(function (d) {
      var t = svgEl("text", { x: 0, y: top + d[1] * cell + cell / 2 + 3.5, "class": "c-label" });
      t.textContent = d[0];
      svg.appendChild(t);
    });

    var lastLabelWeek = -10;
    counts.forEach(function (c, i) {
      var idx = i + startDow;
      var wk = Math.floor(idx / 7), dow = idx % 7;
      var d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
      if (d.getDate() === 1 && wk - lastLabelWeek >= 3) {
        var m = d.getMonth() + 1;
        var label = (m === 1 ? String(d.getFullYear()).slice(2) + "년 " : "") + m + "월";
        var t = svgEl("text", { x: left + wk * cell, y: 11, "class": "c-label" });
        t.textContent = label;
        svg.appendChild(t);
        lastLabelWeek = wk;
      }
      var lv = level(c);
      var dot = svgEl("circle", {
        cx: left + wk * cell + cell / 2, cy: top + dow * cell + cell / 2,
        r: (RADIUS[lv] * scale).toFixed(2), "class": "c-dot lv" + lv
      });
      var title = svgEl("title", {});
      title.textContent = d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) + " · 기여 " + c + "회";
      dot.appendChild(title);
      svg.appendChild(dot);
    });
    host.appendChild(svg);
    // 최근(오른쪽 끝)이 먼저 보이게
    host.scrollLeft = host.scrollWidth;
  }
  drawContrib();

  /* ---------- 5-1. data/github.json (GitHub Actions가 매일 갱신)이 있으면 그 숫자로 바꾼다 ---------- */
  function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); }
  function setText(sel, v) { $$(sel).forEach(function (el) { el.textContent = String(v); }); }

  function renderCaption(s) {
    var p = $("#gh-caption");
    if (!p) return;
    clear(p);
    p.appendChild(document.createTextNode(s.total + "회 중 "));
    var strong = document.createElement("strong");
    strong.textContent = s.top.count + "회(" + s.top.pct + "%)";
    p.appendChild(strong);
    var tail = "가 " + s.top.y + "년 " + s.top.m + "월이에요. ";
    tail += (s.top.y === 2026 && s.top.m === 11 ? "펠로바 배포, DOTCI 학술제, 코디세이 입학연수가 한 달에 겹쳤고, 하루 최다는 " : "하루 최다는 ") + s.max + "회였어요.";
    p.appendChild(document.createTextNode(tail));
  }

  function renderLanguages(langs) {
    var bar = $("#langbar"), list = $("#lang-list");
    if (!bar || !list || !langs.length) return;
    clear(bar); clear(list);
    langs.slice(0, 6).forEach(function (l, i) {
      var cls = "o" + (i + 1);
      var seg = document.createElement("span");
      seg.className = cls;
      seg.style.flex = String(l.pct);
      bar.appendChild(seg);
      var li = document.createElement("li");
      var dot = document.createElement("i");
      dot.className = cls;
      var pct = document.createElement("b");
      pct.textContent = l.pct + "%";
      li.appendChild(dot);
      li.appendChild(document.createTextNode(tidy(l.name + (l.names && l.names.length ? " (" + l.names.join(" · ") + ")" : ""))));
      li.appendChild(pct);
      list.appendChild(li);
    });
    bar.setAttribute("aria-label", langs.slice(0, 6).map(function (l) { return l.name + " " + l.pct + "%"; }).join(", "));
  }

  function applyGithub(j) {
    if (!j || !Array.isArray(j.counts) || !j.counts.length || !/^\d{4}-\d{2}-\d{2}$/.test(j.start || "")) return;
    CONTRIB.start = j.start;
    CONTRIB.counts = j.counts.map(Number).join(",");
    drawContrib();
    var p = j.start.split("-").map(Number);
    var start = new Date(p[0], p[1] - 1, p[2]);
    var end = new Date(p[0], p[1] - 1, p[2] + j.counts.length - 1);
    var s = contribSummary(j.counts.map(Number), start);
    setText('[data-gh="total"]', s.total);
    if (j.publicRepos) setText('[data-gh="repos"]', j.publicRepos);
    if (j.sinceYear) setText('[data-gh="since"]', j.sinceYear);
    setText("#gh-range", tidy(start.getFullYear() + "." + pad(start.getMonth() + 1) + " – " + end.getFullYear() + "." + pad(end.getMonth() + 1) + " 기여"));
    renderCaption(s);
    if (Array.isArray(j.languages)) renderLanguages(j.languages);
    if (j.updated) setText("#gh-updated", j.updated);
    var priv = $("#gh-private-line");
    if (priv) {
      priv.hidden = !(j.privateContrib > 0);
      if (j.privateContrib > 0) setText("#gh-private", j.privateContrib);
    }
  }

  if (window.fetch) {
    fetch("data/github.json", { cache: "no-cache" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(applyGithub)
      .catch(function () { /* 파일이 없으면 위의 2026-11-26 값을 그대로 둔다 */ });
  }

  var lastWidth = window.innerWidth, resizeTimer = null;
  window.addEventListener("resize", function () {
    if (window.innerWidth === lastWidth) return;
    lastWidth = window.innerWidth;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(drawContrib, 150);
  });

  /* ---------- 6. 프로젝트 자세히 창 ---------- */
  var lastTrigger = null;
  $$("[data-open]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var dlg = document.getElementById(btn.getAttribute("data-open"));
      if (!dlg) return;
      lastTrigger = btn;
      if (typeof dlg.showModal === "function") dlg.showModal(); else dlg.setAttribute("open", "");
    });
  });
  $$("dialog.pd").forEach(function (dlg) {
    function close() { if (typeof dlg.close === "function") dlg.close(); else dlg.removeAttribute("open"); }
    dlg.addEventListener("click", function (e) { if (e.target === dlg) close(); });
    $$("[data-close]", dlg).forEach(function (b) { b.addEventListener("click", close); });
    dlg.addEventListener("close", function () {
      $$("video", dlg).forEach(function (v) { v.pause(); });
      if (lastTrigger) lastTrigger.focus();
    });
  });

  /* ---------- 7. 메일 주소 복사 ---------- */
  var copyBtn = $("#copy-email");
  var emailText = $("#email-text");
  var copyStatus = $("#copy-status");
  function selectEmail() {
    var range = document.createRange();
    range.selectNodeContents(emailText);
    var sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
  }
  if (copyBtn && emailText) {
    copyBtn.addEventListener("click", function () {
      var value = emailText.textContent.trim();
      var done = function () { copyStatus.textContent = "메일 주소를 복사했어요: " + value; };
      var fallback = function () { selectEmail(); copyStatus.textContent = "주소를 선택해 두었어요. Ctrl+C(맥은 ⌘+C)로 복사하세요."; };
      try {
        navigator.clipboard.writeText(value).then(done, fallback);
      } catch (e) { fallback(); }
    });
  }

  /* ---------- 8. 지금 보고 있는 구역을 메뉴에 표시 ---------- */
  var navLinks = $$(".nav a");
  var sections = navLinks.map(function (a) { return document.getElementById(a.getAttribute("href").slice(1)); });
  var ticking = false;
  function markCurrent() {
    ticking = false;
    var line = window.innerHeight * 0.35;
    var current = -1;
    sections.forEach(function (s, i) { if (s && s.getBoundingClientRect().top <= line) current = i; });
    // 맨 아래까지 내렸으면 마지막 구역
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = sections.length - 1;
    navLinks.forEach(function (a, i) {
      if (i === current) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
    });
  }
  if (navLinks.length) {
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(markCurrent); }
    }, { passive: true });
    window.addEventListener("resize", markCurrent);
    markCurrent();
  }
})();
