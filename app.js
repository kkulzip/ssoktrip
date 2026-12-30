/* 쏙여행 (@ssok.trip) — 감성 숙소 모음
   숙소는 data/stays.json 하나만 고치면 목록에 반영됩니다. */

(function () {
  'use strict';

  var DATA_URL = 'data/stays.json';
  var ALL = '전체';
  // 쿠팡 파트너스 대가성 문구 (예약 링크가 붙은 카드의 버튼 바로 아래에 표시)
  var DISCLOSURE = '이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.';

  var state = {
    stays: [],
    themes: [],
    theme: ALL,
    query: '',
    loaded: false
  };

  var el = {
    chips: document.getElementById('chips'),
    input: document.getElementById('search-input'),
    clear: document.getElementById('search-clear'),
    count: document.getElementById('result-count'),
    list: document.getElementById('stay-list'),
    soon: document.getElementById('soon-card'),
    empty: document.getElementById('empty-state'),
    emptyTitle: document.getElementById('empty-title'),
    emptyDesc: document.getElementById('empty-desc'),
    emptyReset: document.getElementById('empty-reset'),
    error: document.getElementById('load-error'),
    retry: document.getElementById('error-retry'),
    toast: document.getElementById('toast')
  };

  /* ---------- 유틸 ---------- */
  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function normalize(text) {
    return String(text || '').toLowerCase().replace(/\s+/g, '');
  }

  var toastTimer = null;
  function showToast(message) {
    el.toast.textContent = message;
    el.toast.classList.add('is-show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      el.toast.classList.remove('is-show');
    }, 2400);
  }

  /* ---------- 데이터 ---------- */
  function load() {
    el.error.hidden = true;
    el.count.textContent = '숙소를 불러오는 중…';

    fetch(DATA_URL, { cache: 'no-cache' })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (data) {
        state.stays = Array.isArray(data.stays) ? data.stays : [];
        state.themes = buildThemes(data.themes, state.stays);
        state.loaded = true;
        renderChips();
        applyQueryFromUrl();
        render();
      })
      .catch(function (err) {
        state.loaded = false;
        el.list.innerHTML = '';
        el.soon.hidden = true;
        el.empty.hidden = true;
        el.error.hidden = false;
        el.count.textContent = '목록을 불러오지 못했어요';
        if (window.console) console.warn('[ssoktrip] stays.json load failed:', err);
      });
  }

  function buildThemes(declared, stays) {
    var order = Array.isArray(declared) ? declared.slice() : [];
    // JSON에 선언한 테마를 먼저 그대로 두고, 데이터에만 있는 테마는 뒤에 붙입니다.
    stays.forEach(function (stay) {
      (stay.themes || []).forEach(function (theme) {
        if (order.indexOf(theme) === -1) order.push(theme);
      });
    });
    return order;
  }

  /* ---------- 필터 칩 ---------- */
  function renderChips() {
    var items = [ALL].concat(state.themes);
    el.chips.innerHTML = items.map(function (theme) {
      return '<button type="button" class="chip" data-theme="' + esc(theme) + '"' +
        ' aria-pressed="' + (state.theme === theme ? 'true' : 'false') + '">' + esc(theme) + '</button>';
    }).join('');
  }

  el.chips.addEventListener('click', function (event) {
    var btn = event.target.closest('.chip');
    if (!btn) return;
    state.theme = btn.getAttribute('data-theme') || ALL;
    Array.prototype.forEach.call(el.chips.children, function (chip) {
      chip.setAttribute('aria-pressed', chip === btn ? 'true' : 'false');
    });
    render();
  });

  /* ---------- 검색 ---------- */
  el.input.addEventListener('input', function () {
    state.query = el.input.value;
    el.clear.hidden = state.query.length === 0;
    render();
  });

  el.clear.addEventListener('click', function () {
    resetAll();
    el.input.focus();
  });

  el.emptyReset.addEventListener('click', function () {
    resetAll();
    var chip = el.chips.querySelector('.chip');
    if (chip) chip.focus();
  });

  el.retry.addEventListener('click', load);

  function resetAll() {
    state.query = '';
    state.theme = ALL;
    el.input.value = '';
    el.clear.hidden = true;
    Array.prototype.forEach.call(el.chips.children, function (chip, index) {
      chip.setAttribute('aria-pressed', index === 0 ? 'true' : 'false');
    });
    render();
  }

  /* ---------- 매칭 ---------- */
  function matches(stay) {
    if (state.theme !== ALL && (stay.themes || []).indexOf(state.theme) === -1) return false;

    var q = normalize(state.query);
    if (!q) return true;

    var haystack = [
      stay.no,
      padNo(stay.no),
      stay.title,
      stay.summary,
      (stay.themes || []).join(' '),
      (stay.keywords || []).join(' ')
    ].join(' ');

    return normalize(haystack).indexOf(q) !== -1;
  }

  function padNo(no) {
    var digits = String(no == null ? '' : no).replace(/\D/g, '');
    return digits ? ('0' + digits).slice(-2) : '';
  }

  // 받침 유무에 따라 '로' / '으로'
  function roParticle(word) {
    var last = String(word || '').slice(-1);
    var code = last.charCodeAt(0);
    if (code >= 0xAC00 && code <= 0xD7A3) {
      return (code - 0xAC00) % 28 === 0 ? '로' : '으로';
    }
    return '로';
  }

  /* ---------- 카드 ---------- */
  function cardHtml(stay) {
    var no = esc(stay.no);
    var themes = (stay.themes || []).map(function (theme) {
      return '<span class="stay-tag">' + esc(theme) + '</span>';
    }).join('');

    var picture = '<picture>' +
      (stay.image_webp ? '<source srcset="' + esc(stay.image_webp) + '" type="image/webp">' : '') +
      '<img src="' + esc(stay.image || '') + '" alt="' + esc(stay.image_alt || stay.title) + '"' +
      ' loading="lazy" decoding="async" width="720" height="900">' +
      '</picture>';

    var hasUrl = typeof stay.url === 'string' && stay.url.trim() !== '';
    var button = hasUrl
      ? '<a class="stay-btn" href="' + esc(stay.url) + '" target="_blank" rel="noopener noreferrer sponsored">' +
          esc(stay.url_label || '예약하러 가기') + iconArrow() + '</a>' +
          '<p class="stay-disclosure">' + DISCLOSURE + '</p>'
      : '<button type="button" class="stay-btn is-pending" data-pending="1">' +
          '예약 링크 준비 중 (곧 오픈)' + iconClock() + '</button>';

    return '<article class="stay-card">' +
      '<div class="stay-media">' +
        picture +
        '<span class="stay-no"><span class="stay-no-label">NO.</span>' + no + '</span>' +
        (hasUrl ? '' : '<span class="stay-flag">곧 오픈</span>') +
      '</div>' +
      '<div class="stay-body">' +
        (themes ? '<div class="stay-tags">' + themes + '</div>' : '') +
        '<h2 class="stay-title">' + esc(stay.title) + '</h2>' +
        '<p class="stay-summary">' + esc(stay.summary) + '</p>' +
        button +
      '</div>' +
    '</article>';
  }

  function iconArrow() {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h13"/>' +
      '<path d="M12.5 6l6 6-6 6"/></svg>';
  }

  function iconClock() {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.4"/>' +
      '<path d="M12 8.2v4.4l3 1.8"/></svg>';
  }

  /* ---------- 렌더 ---------- */
  function render() {
    if (!state.loaded) return;

    var visible = state.stays.filter(matches);
    var filtered = state.theme !== ALL || normalize(state.query) !== '';

    el.list.innerHTML = visible.map(cardHtml).join('');
    Array.prototype.forEach.call(el.list.children, function (card, index) {
      if (index < 6) card.classList.add('enter');
    });

    el.soon.hidden = filtered;
    el.empty.hidden = visible.length !== 0 || filtered === false && state.stays.length !== 0;

    // 빈 상태
    if (visible.length === 0) {
      el.empty.hidden = false;
      if (!state.stays.length) {
        el.emptyTitle.textContent = '아직 등록된 숙소가 없어요';
        el.emptyDesc.textContent = '새 숙소가 릴스와 함께 올라올 예정이에요.';
      } else if (normalize(state.query)) {
        el.emptyTitle.textContent = '‘' + state.query.trim() + '’' + roParticle(state.query.trim()) + ' 찾은 숙소가 없어요';
        el.emptyDesc.textContent = '번호(예: 01)나 다른 키워드로 다시 검색해 보세요.';
      } else {
        el.emptyTitle.textContent = '이 테마의 숙소는 아직 없어요';
        el.emptyDesc.textContent = '다른 테마를 골라 보시면 숙소가 보여요.';
      }
    }

    // 결과 수
    if (!state.stays.length) {
      el.count.textContent = '';
    } else {
      var total = state.stays.length;
      el.count.innerHTML = filtered
        ? '찾은 숙소 <b>' + visible.length + '</b>곳 <span class="count-total">/ 전체 ' + total + '곳</span>'
        : '전체 <b>' + total + '</b>곳의 감성 숙소';
    }
  }

  /* ---------- 준비 중 버튼 ---------- */
  el.list.addEventListener('click', function (event) {
    var btn = event.target.closest('[data-pending]');
    if (!btn) return;
    showToast('예약 링크 준비 중 — 곧 오픈할게요');
  });

  /* ---------- ?no=01 / #01 링크 ---------- */
  function applyQueryFromUrl() {
    var params = new URLSearchParams(window.location.search);
    var no = params.get('no') || params.get('q');
    var hash = window.location.hash.replace('#', '');
    if (!no && hash) no = hash;
    if (!no) return;
    state.query = no;
    el.input.value = no;
    el.clear.hidden = false;
  }

  load();
})();
