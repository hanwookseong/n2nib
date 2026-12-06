/* N2N Insurance Brokerage — JTOK-style B2B site JS */
(function () {
  // ───── i18n (경로 기반) — 국문 동작 보존 ─────
  var LANG = location.pathname.indexOf('/en/') === 0 ? 'en'
           : location.pathname.indexOf('/ja/') === 0 ? 'ja' : 'ko';
  /* L(ko, en, ja) — ja 未指定時は en にフォールバック（既存呼び出しと後方互換） */
  function L(ko, en, ja) { return LANG === 'en' ? en : (LANG === 'ja' ? (ja === undefined ? en : ja) : ko); }
  var BASE = LANG === 'en' ? '/en/' : (LANG === 'ja' ? '/ja/' : '/');

  // ───── 상담 채널 ─────
  //   KO : 카카오톡
  //   EN : 카카오톡 + WhatsApp
  //   JA : 카카오톡 + LINE
  // URL을 비우면 해당 버튼을 출력하지 않는다(끊긴 링크 방지).
  var N2N_KAKAO_URL    = 'https://pf.kakao.com/_xlxkxdTX/chat';
  var N2N_LINE_URL     = 'https://lin.ee/90vMOrj';
  var N2N_WHATSAPP_URL = 'https://wa.me/821057556465';   // ★ 이 번호로 WhatsApp 가입되어 있어야 동작

  /* chatChannels(short) -> [{href,label,bg,fg,cls}, ...] (빈 배열 가능) */
  function chatChannels(short) {
    var list = [];
    if (N2N_KAKAO_URL) {
      list.push({ href: N2N_KAKAO_URL,
                  label: short ? L('카톡상담', 'KakaoTalk', 'カカオトーク')
                               : L('카카오톡 1:1 상담', 'KakaoTalk 1:1', 'カカオトーク 1:1'),
                  bg: '#FEE500', fg: '#3C1E1E', cls: 'fcc-kakao' });
    }
    if (LANG === 'ja' && N2N_LINE_URL) {
      list.push({ href: N2N_LINE_URL, label: short ? 'LINE' : 'LINEでご相談',
                  bg: '#06C755', fg: '#ffffff', cls: 'fcc-line' });
    }
    if (LANG === 'en' && N2N_WHATSAPP_URL) {
      list.push({ href: N2N_WHATSAPP_URL, label: short ? 'WhatsApp' : 'WhatsApp chat',
                  bg: '#25D366', fg: '#ffffff', cls: 'fcc-whatsapp' });
    }
    return list;
  }

  // ---- Mobile GNB toggle ----
  const toggle = document.querySelector('.menu-toggle');
  const gnbList = document.querySelector('.gnb > ul');
  if (toggle && gnbList) {
    toggle.addEventListener('click', (e) => {
      e.preventDefault();
      gnbList.classList.toggle('open');
      toggle.classList.toggle('is-active');
    });
    // 메뉴 외부 클릭 시 닫기
    document.addEventListener('click', (e) => {
      if (!gnbList.contains(e.target) && !toggle.contains(e.target)) {
        gnbList.classList.remove('open');
        toggle.classList.remove('is-active');
      }
    });
  }

  // ---- Active GNB highlight (match depth1) ----
  // 2026-10-14: products 페이지에서 상품 메뉴 전체가 active 되던 문제 수정 —
  //             products#xxx 형태 링크는 현재 해시와 일치하는 하나만 표시
  function markActiveGnb() {
    const path = (location.pathname.split('/').pop() || 'index.html').toLowerCase().replace(/\.html$/, '');
    const hash = location.hash.toLowerCase();
    document.querySelectorAll('.gnb > ul > li').forEach(li => {
      const link = li.querySelector('a');
      if (!link) return;
      const href = (link.getAttribute('href') || '').toLowerCase();
      const [hPathRaw, hHash] = href.split('#');
      const hPath = (hPathRaw.split('/').pop() || '').replace(/\.html$/, '');
      const on = hHash ? (hPath === path && '#' + hHash === hash) : (hPath !== '' && hPath === path);
      li.classList.toggle('active', on);
    });
  }
  markActiveGnb();
  window.addEventListener('hashchange', markActiveGnb);

  // ---- Right-quick To-Top ----
  const toTop = document.querySelector('.rq-totop');
  if (toTop) {
    toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  // ---- Form validation / placeholder guard ----
  const form = document.querySelector('#consultForm');
  if (form) {
    form.addEventListener('submit', (e) => {
      const action = form.getAttribute('action') || '';
      if (action.includes('REPLACE_WITH_YOUR_FORMSPREE_ID') ||
          action.includes('YOUR_GOOGLE_FORM_URL')) {
        e.preventDefault();
        alert(
          '상담신청 접수 시스템 연결이 아직 완료되지 않았습니다.\n\n' +
          '아래 연락처로 직접 접수 부탁드립니다:\n' +
          '• 이메일: hanwook.seong@n2nib.com\n' +
          '• 전화:   010-5755-6465\n' +
          '• 플랫폼: cargoinsu.com'
        );
      }
    });
  }

  // ---- Mini inquiry form (index page) → redirect to consult.html with params ----
  const miniForm = document.querySelector('#miniInquiry');
  if (miniForm) {
    miniForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(miniForm);
      const params = new URLSearchParams();
      for (const [k, v] of data.entries()) if (v) params.append(k, v);
      location.href = 'consult.html?' + params.toString();
    });
  }

  // ---- consult.html: prefill from query string ----
  if (location.pathname.toLowerCase().endsWith('consult.html')) {
    const qs = new URLSearchParams(location.search);
    qs.forEach((v, k) => {
      const el = document.querySelector(`[name="${k}"]`);
      if (el && !el.value) el.value = v;
    });
  }

  // ---- Product detail page: tab switching ----
  const tabBtns = document.querySelectorAll('.pd-tab-btn');
  const tabPanes = document.querySelectorAll('.pd-tab-pane');
  if (tabBtns.length && tabPanes.length) {
    tabBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const target = btn.getAttribute('data-tab');
        tabBtns.forEach(b => b.classList.remove('active'));
        tabPanes.forEach(p => p.classList.remove('active'));
        btn.classList.add('active');
        const pane = document.getElementById(target);
        if (pane) pane.classList.add('active');
        // update URL hash without jumping
        if (history.replaceState) history.replaceState(null, '', '#' + target);
      });
    });
    // restore from hash
    const hash = (location.hash || '').replace('#', '');
    if (hash) {
      const btn = document.querySelector(`.pd-tab-btn[data-tab="${hash}"]`);
      if (btn) btn.click();
    }
  }

  // =====================================================
  // Quick Win 1 — 푸터 신뢰 블록 자동 주입 (모든 페이지)
  // =====================================================
  function injectFooterTrust() {
    const footer = document.querySelector('footer.site-footer');
    if (!footer) return;
    if (footer.querySelector('.footer-trust')) return; // 이미 주입됨
    const bottom = footer.querySelector('.footer-bottom');
    const trust = document.createElement('div');
    trust.className = 'footer-trust';
    trust.style.cssText = 'border-top:1px solid rgba(244,240,232,.15);margin-top:1.5rem;padding-top:1rem;font-size:.78rem;line-height:1.6;color:rgba(244,240,232,.7)';
    trust.innerHTML = LANG === 'ja'
      ? '\n  <div class="container">\n    <strong style="color:rgba(244,240,232,.85)">預金者保護</strong> 本サイトの損害保険商品は、韓国「預金者保護法」により1人あたり最高<strong>1億ウォン</strong>まで保護されます（契約者および保険料負担者が法人であるご契約は対象外です）。<br>\n    <strong style="color:rgba(244,240,232,.85)">保険詐欺の通報</strong> 金融監督院 \u260e1332 \u00b7 保険詐欺防止センター <a href="https://www.fss.or.kr/insec" target="_blank" rel="noopener" style="color:inherit;text-decoration:underline">www.fss.or.kr/insec</a><br>\n    <strong style="color:rgba(244,240,232,.85)">紛争調停</strong> 金融紛争調停委員会 \u260e1332 \u00b7 韓国消費者院 \u260e1372<br>\n    <span style="opacity:.75">本ページは保険商品のご案内であり、契約内容は約款・保険証券が優先します。保険料および引受けの可否は、各引受保険会社の引受審査を経て確定します。法令上の完全な表示事項は<a href="/" style="color:inherit;text-decoration:underline">韓国語ページ</a>をご覧ください。</span>\n  </div>\n'
      : LANG === 'en'
      ? '\n  <div class="container">\n    <strong style="color:rgba(244,240,232,.85)">Depositor protection</strong> — non-life insurance products on this site are protected up to <strong>KRW 100 million</strong> per person under the Depositor Protection Act.<br>\n    <strong style="color:rgba(244,240,232,.85)">Insurance fraud</strong> Financial Supervisory Service \u260e1332 \u00b7 Fraud Prevention Center <a href="https://www.fss.or.kr/insec" target="_blank" rel="noopener" style="color:inherit;text-decoration:underline">www.fss.or.kr/insec</a><br>\n    <strong style="color:rgba(244,240,232,.85)">Disputes</strong> Financial Dispute Settlement Committee \u260e1332 \u00b7 Korea Consumer Agency \u260e1372<br>\n    <span style="opacity:.75">This is insurance promotional material; the policy wording and certificate prevail. Published under voluntary-compliance principles. Full statutory disclosures: <a href="/" style="color:inherit;text-decoration:underline">Korean page</a>.</span>\n  </div>\n'
      : '\n  <div class="container">\n    <strong style="color:rgba(244,240,232,.85)">예금자보호</strong> 본 사이트의 모든 손해보험 상품은 예금자보호법에 따라 1인당 최고 <strong>1억원</strong>까지 보호됩니다.<br>\n    <strong style="color:rgba(244,240,232,.85)">보험사기 신고</strong> 금융감독원 ☎1332 · 보험사기방지센터 <a href="https://www.fss.or.kr/insec" target="_blank" rel="noopener" style="color:inherit;text-decoration:underline">www.fss.or.kr/insec</a><br>\n    <strong style="color:rgba(244,240,232,.85)">분쟁조정</strong> 금융분쟁조정위원회 ☎1332 · 한국소비자원 ☎1372<br>\n    <span style="opacity:.75">본 광고는 보험상품 안내자료이며, 계약내용은 약관·증권이 우선합니다. 광고는 자율준수 원칙에 따라 게재되었습니다.</span>\n  </div>\n';
    if (bottom && bottom.parentNode === footer) {
      footer.insertBefore(trust, bottom);
    } else if (bottom) {
      // bottom이 container 안에 있는 경우: bottom 직전에 삽입
      bottom.parentNode.insertBefore(trust, bottom);
    } else {
      footer.appendChild(trust);
    }
  }
  injectFooterTrust();

  // =====================================================
  // Quick Win 6 — 상품 페이지 통일 CTA 자동 주입
  // =====================================================
  function injectProductCTA() {
    const path = location.pathname.toLowerCase();
    if (!path.includes('/products/')) return;
    // 이미 통일 CTA가 존재하면 스킵
    if (document.querySelector('.pd-cta-final')) return;
    const existing = document.querySelector('.pd-cta-bar');
    if (!existing) return;
    // 기존 CTA에서 상품명 추출
    let productName = '';
    const link = existing.querySelector('a[href*="consult.html"]');
    if (link) {
      const href = link.getAttribute('href') || '';
      const m = href.match(/[?&]product=([^&]+)/);
      if (m) {
        try { productName = decodeURIComponent(m[1]); } catch(e) { productName = m[1]; }
      }
    }
    if (!productName) {
      const h1 = document.querySelector('h1');
      if (h1) productName = (h1.textContent || '').trim();
    }
    const encoded = encodeURIComponent(productName || '');
    const final = document.createElement('section');
    final.className = 'pd-cta-final';
    final.style.cssText = 'margin:24px 0;padding:20px;background:linear-gradient(135deg,#0B2818,#1a4a35);color:#F4F0E8;border-radius:8px;text-align:center';
    final.innerHTML =
      '<h3 style="margin:0 0 8px;color:#F4F0E8">이 상품으로 견적받기</h3>' +
      '<p style="margin:0 0 16px;opacity:.85;font-size:.9rem">엔투엔보험중개의 ACIU 기업보험심사역이 AM Best A++~A 등급 7개 보험회사 약관을 비교 분석합니다.</p>' +
      '<a href="../consult.html?product=' + encoded + '" style="display:inline-block;padding:10px 24px;background:#F4F0E8;color:#0B2818;text-decoration:none;border-radius:6px;font-weight:700">무료 상담신청 →</a>' +
      '<a href="tel:010-5755-6465" style="display:inline-block;margin-left:8px;padding:10px 24px;background:transparent;color:#F4F0E8;text-decoration:none;border-radius:6px;font-weight:700;border:1px solid rgba(244,240,232,.4)">☎ 010-5755-6465</a>';
    existing.parentNode.insertBefore(final, existing.nextSibling);
  }
  // ★ 비활성화 — 사용자 요청: CTA 3중 중복 제거 (HTML pd-cta-bar + 푸터 클러스터로 충분)
  // injectProductCTA();

  // =====================================================
  // 모바일 상단 sticky 헤더 자동 주입 (모든 페이지, 모바일 전용)
  // 햄버거(기존 GNB 토글로 위임) + 로고 + 상담신청 CTA
  // =====================================================
  /* 언어 전환 공통 — 현재 언어를 제외한 나머지 2개 (ko / en / ja).
     대응 언어판이 있으면 <link rel="alternate" hreflang> 대상으로, 없으면 해당 언어 홈으로. */
  var N2N_LANGS = {
    ko: { href: '/index.html',    label: 'KO', aria: '한국어로 보기' },
    en: { href: '/en/index.html', label: 'EN', aria: 'View in English' },
    ja: { href: '/ja/index.html', label: 'JA', aria: '日本語で見る' }
  };
  function n2nLangTarget(code) {
    var homeHref = N2N_LANGS[code].href;
    var el = document.querySelector('link[rel="alternate"][hreflang="' + code + '"]');
    var href = el && el.getAttribute('href');
    if (!href) return homeHref;
    var probe = document.createElement('a');
    probe.href = href;
    if (probe.pathname === location.pathname) return homeHref;
    return href;
  }
  function n2nLangLinks(cls) {
    /* 2026-12-06: JA 버튼 숨김(이용자 적음) — ja 페이지는 URL로 계속 접근 가능. 되돌리려면 && c !== 'ja' 삭제 */
    return ['ko', 'en', 'ja'].filter(function (c) { return c !== LANG && c !== 'ja'; }).map(function (code) {
      var cfg = N2N_LANGS[code];
      return '<a class="' + cls + '" href="' + n2nLangTarget(code) + '" hreflang="' + code + '" lang="' + code + '" aria-label="' + cfg.aria + '">' + cfg.label + '</a>';
    }).join('');
  }

  function injectMobileStickyHeader() {
    if (document.querySelector('.mobile-sticky-header')) return;
    var homeHref = BASE + 'index.html';
    var consultHref = BASE + 'consult.html';
    /* [로고적용표준 v1.3 §1·§3.1] sticky 헤더는 흰 배경 -> -light.
       영문·일본어 페이지는 -light-en (한글 워드마크 대신 INSURANCE BROKERAGE). */
    var logoSrc = '/assets/logo-horizontal-light.svg';  /* 2026-10-03: EN·JA도 국문 조합 로고로 통일 (cargoinsu와 동일) */
    var header = document.createElement('header');
    header.className = 'mobile-sticky-header';
    header.setAttribute('role', 'banner');
    header.innerHTML =
      '<button type="button" class="msh-menu" aria-label="' + L('메뉴 열기','Open menu','メニューを開く') + '"><span></span></button>' +
      '<a class="msh-logo" href="' + homeHref + '" aria-label="N2N Insurance Brokerage home">' +
        '<img src="' + logoSrc + '" alt="' + L('엔투엔보험중개','N2N Insurance Brokerage','N2N保険仲立人') + '">' +
      '</a>' +
      '<span class="msh-lang-group">' + n2nLangLinks('msh-lang') + '</span>' +
      '<button type="button" class="msh-search-btn" aria-label="' + L('상품 검색','Search products','商品検索') + '" aria-expanded="false"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2.2"/><line x1="15.6" y1="15.6" x2="21" y2="21" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button>' +
      '<a class="msh-cta" href="' + consultHref + '">' + L('상담신청','Consult','ご相談') + '</a>';
    document.body.insertBefore(header, document.body.firstChild);
    /* 2026-12-06: 모바일 상품 검색 — 아이콘 탭 → 검색창 → 검색 페이지(search?q=)로 이동 */
    var searchBar = document.createElement('form');
    searchBar.className = 'msh-search-bar';
    searchBar.setAttribute('role', 'search');
    searchBar.action = BASE + 'search';
    searchBar.method = 'get';
    searchBar.innerHTML =
      '<input type="search" name="q" autocomplete="off" enterkeyhint="search" placeholder="' + L('상품·키워드 검색 (예: 의료배상, 적하)','Search products (e.g. cyber, cargo)','商品・キーワード検索') + '" aria-label="' + L('상품 검색','Search products','商品検索') + '">' +
      '<button type="submit">' + L('검색','Search','検索') + '</button>';
    header.parentNode.insertBefore(searchBar, header.nextSibling);
    var searchBtn = header.querySelector('.msh-search-btn');
    if (searchBtn) {
      searchBtn.addEventListener('click', function (e) {
        e.preventDefault();
        var open = !searchBar.classList.contains('is-open');
        searchBar.classList.toggle('is-open', open);
        searchBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        if (open) { var inp = searchBar.querySelector('input'); if (inp) inp.focus(); }
      });
    }
    searchBar.addEventListener('submit', function (e) {
      var inp = searchBar.querySelector('input');
      if (!inp || !inp.value.trim()) { e.preventDefault(); if (inp) inp.focus(); }
    });
    // 햄버거 클릭 → GNB 메뉴 직접 토글 (document outside-click 핸들러 우회)
    var newMenuBtn = header.querySelector('.msh-menu');
    if (newMenuBtn) {
      newMenuBtn.addEventListener('click', function(e){
        e.preventDefault();
        e.stopPropagation();
        var gnbList = document.querySelector('.gnb > ul');
        var origToggle = document.querySelector('.menu-toggle');
        var isOpen = gnbList && gnbList.classList.contains('open');
        if (gnbList) gnbList.classList.toggle('open');
        if (origToggle) origToggle.classList.toggle('is-active');
        // 햄버거 ↔ X 토글 + 본문 스크롤 락 (오픈 시 body 고정)
        document.body.classList.toggle('mobile-menu-open', !isOpen);
        newMenuBtn.classList.toggle('is-open', !isOpen);
        newMenuBtn.setAttribute('aria-label', !isOpen ? '메뉴 닫기' : '메뉴 열기');
        if (!isOpen) window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  }
  injectMobileStickyHeader();

  // 모바일 GNB 펼침 시 하단에 전화·카톡 버튼 자동 주입 (모바일 전용)
  // ★ FIX: 데스크톱(≥781px)에서는 절대 주입하지 않음 — 메인 메뉴에 위젯처럼 보이는 버그 차단
  function injectMobileMenuFooterCTAs() {
    if (window.matchMedia && window.matchMedia('(min-width: 781px)').matches) return;
    var gnbList = document.querySelector('.gnb > ul');
    if (!gnbList || gnbList.querySelector('.mmf-cta')) return;
    var li = document.createElement('li');
    li.className = 'mmf-cta';
    li.style.cssText = 'list-style:none;padding:14px 20px 18px;display:flex;flex-direction:column;gap:10px;border-top:1px solid rgba(244,240,232,0.18);margin-top:8px';
    var chs = chatChannels(false);
    li.innerHTML =
      '<a href="tel:+82-10-5755-6465" style="display:flex;align-items:center;justify-content:center;gap:8px;padding:12px;background:transparent;border:1px solid rgba(244,240,232,0.6);border-radius:6px;color:#F4F0E8;text-decoration:none;font-weight:700">☎ ' + L('전화상담','Call','お電話') + ' +82-10-5755-6465</a>' +
      chs.map(function(c){ return '<a href="' + c.href + '" target="_blank" rel="noopener" style="display:flex;align-items:center;justify-content:center;gap:8px;padding:12px;background:' + c.bg + ';color:' + c.fg + ';border-radius:6px;text-decoration:none;font-weight:700">💬 ' + c.label + '</a>'; }).join('');
    gnbList.appendChild(li);
  }
  injectMobileMenuFooterCTAs();

  // =====================================================
  // 데스크톱 sticky 헤더 — 로고 영역을 .gnb 좌측에 주입
  // (≥781px 전용; CSS @media에서 스타일 제어)
  // =====================================================
  function injectDesktopHeaderLogo() {
    var gnb = document.querySelector('.gnb');
    if (!gnb) return;
    if (gnb.querySelector('.gnb-logo')) return;
    var homeHref = BASE + 'index.html';
    var logoSrc = '/assets/logo-horizontal-dark.svg';  /* 2026-10-03: EN·JA도 국문 조합 로고 */
    var logoAnchor = document.createElement('a');
    logoAnchor.className = 'gnb-logo';
    logoAnchor.href = homeHref;
    logoAnchor.setAttribute('aria-label', 'N2N Insurance Brokerage home');
    logoAnchor.innerHTML =
      '<img src="' + logoSrc + '" alt="N2N Insurance Brokerage">';
    gnb.insertBefore(logoAnchor, gnb.firstChild);
    // 언어 전환 토글 — GNB 우측에 주입 (데스크톱·모바일 공통 가시)
    if (!gnb.querySelector('.gnb-lang-switch')) {
      /* 언어 전환 — 현재 언어를 제외한 나머지 2개 노출 (ko / en / ja) */
      var langGroup = document.createElement('span');
      langGroup.className = 'gnb-lang-group';
      var LANGS = {
        ko: { href: '/index.html',    label: 'KO', aria: '한국어로 보기' },
        en: { href: '/en/index.html', label: 'EN', aria: 'View in English' },
        ja: { href: '/ja/index.html', label: 'JA', aria: '日本語で見る' }
      };
      /* 대응 언어판이 있으면 그 페이지로 이동. 근거는 해당 페이지가 이미 선언한
         <link rel="alternate" hreflang="xx"> — 대응본이 없는 페이지엔 태그가 없으므로
         자동으로 해당 언어 홈으로 폴백된다(하드코딩 목록 불필요, 404 위험 없음). */
      function langTarget(code, homeHref) {
        var el = document.querySelector('link[rel="alternate"][hreflang="' + code + '"]');
        var href = el && el.getAttribute('href');
        if (!href) return homeHref;
        var probe = document.createElement('a');
        probe.href = href;
        if (probe.pathname === location.pathname) return homeHref; /* 자기 자신이면 홈 */
        return href;
      }
      ['ko', 'en', 'ja'].forEach(function (code, i) {
        if (code === LANG || code === 'ja') return;  /* 2026-12-06: JA 숨김 */
        var cfg = LANGS[code];
        var langSw = document.createElement('a');
        langSw.className = 'gnb-lang-switch';
        langSw.href = langTarget(code, cfg.href);
        langSw.setAttribute('hreflang', code);
        langSw.setAttribute('lang', code);
        langSw.setAttribute('aria-label', cfg.aria);
        langSw.textContent = cfg.label;
        langSw.style.cssText = 'align-self:center;display:inline-flex;align-items:center;justify-content:center;min-width:34px;height:28px;padding:0 9px;border:1px solid currentColor;border-radius:7px;font-size:12px;font-weight:800;letter-spacing:.05em;text-decoration:none;line-height:1;opacity:.95;flex:0 0 auto;';
        langGroup.appendChild(langSw);
      });
      gnb.appendChild(langGroup);
    }
  }
  injectDesktopHeaderLogo();

  // =====================================================
  // 푸터 CTA 클러스터 자동 주입 — 상담신청 + 전화 + 카톡
  // (모든 페이지 공통, 기존 .site-footer 직전에 삽입)
  // =====================================================
  function injectFooterCTACluster() {
    var footer = document.querySelector('footer.site-footer');
    if (!footer) return;
    if (document.querySelector('.footer-cta-cluster')) return;
    var consultHref = BASE + 'consult.html';
    var section = document.createElement('section');
    section.className = 'footer-cta-cluster';
    section.setAttribute('aria-label', L('빠른 상담 안내','Quick consultation','お問い合わせ'));
    var fccs = chatChannels(true);
    section.innerHTML =
      '<div class="fcc-inner">' +
        '<h3>' + L('전문 보험중개사가 직접 상담합니다','A licensed insurance broker advises you directly','登録保険仲立人が直接ご相談を承ります') + '</h3>' +
        '<p class="fcc-sub">' + L('ACIU 기업보험심사역 · AM Best A++~A 등급 7개 보험회사 약관 비교<br>평균 1영업일 회신','ACIU underwriter · compares the terms of 7 AM Best A++–A rated insurers<br>avg. 1 business-day reply','ACIU（企業保険引受審査士）· AM Best A++～A格付けの7社の約款を比較<br>平均1営業日でご回答') + '</p>' +
        '<div class="fcc-buttons">' +
          '<a class="fcc-primary" href="' + consultHref + '">' + L('✎ 상담신청','✎ Request consultation','✎ ご相談・お見積り') + '</a>' +
          '<a class="fcc-phone" href="tel:+82-10-5755-6465">☎ +82-10-5755-6465</a>' +
          fccs.map(function(c){ return '<a class="' + c.cls + '" href="' + c.href + '" target="_blank" rel="noopener" style="background:' + c.bg + ';color:' + c.fg + ' !important">💬 ' + c.label + '</a>'; }).join('') +
        '</div>' +
      '</div>';
    footer.parentNode.insertBefore(section, footer);
  }
  injectFooterCTACluster();

  // =====================================================
  // 모바일 하단 sticky CTA 바 자동 주입 (모든 페이지, 모바일 전용)
  // =====================================================
  function injectMobileCTABar() {
    if (document.querySelector('.mobile-cta-bar')) return; // 이미 주입됨
    var path = location.pathname.toLowerCase();
    // 상담페이지 본인에서는 "상담신청" 버튼 강조 색을 바꿈 (이미 폼에 있음)
    var isConsult = path.endsWith('consult.html') || path.endsWith('/consult');
    var consultHref = isConsult ? '#consultForm' : (path.includes('/products/') ? '../consult.html' : 'consult.html');
    var bar = document.createElement('nav');
    bar.className = 'mobile-cta-bar';
    bar.setAttribute('aria-label', '빠른 연락');
    bar.innerHTML =
      '<a href="tel:010-5755-6465" aria-label="전화상담"><span class="ico">☎</span><span>전화</span></a>' +
      chatChannels(true).map(function(c){ return '<a class="' + c.cls.replace('fcc-','cta-') + '" href="' + c.href + '" target="_blank" rel="noopener"><span class="ico">💬</span><span>' + c.label + '</span></a>'; }).join('') +
      '<a class="cta-primary" href="' + consultHref + '" aria-label="상담신청"><span class="ico">✎</span><span>상담신청</span></a>';
    document.body.appendChild(bar);
    document.body.classList.add('has-mobile-cta');
  }
  // 하단 CTA 바 비활성화 — 벤치마크(Squaremouth/Policygenius)는 모두 하단 바 없음.
  // injectMobileCTABar();

  // =====================================================
  // products.html 검색 + 카테고리 필터 (입력란/칩이 있을 때만 동작)
  // =====================================================
  function initProductsPageFilter() {
    var input = document.getElementById('prodFilterInput');
    var chips = document.querySelectorAll('.prod-chip[data-filter-cat]');
    var cards = document.querySelectorAll('.prod-card[data-cat]');
    var countEl = document.getElementById('prodFilterCount');
    var blocks = document.querySelectorAll('.cat-block');
    if (!input || cards.length === 0) return;

    var activeCat = 'all';
    var query = '';

    function applyFilter() {
      var visible = 0;
      cards.forEach(function(card){
        var cat = card.getAttribute('data-cat') || '';
        var text = (card.textContent || '').toLowerCase();
        var matchCat = activeCat === 'all' || cat === activeCat;
        var matchQuery = !query || text.indexOf(query) !== -1;
        var show = matchCat && matchQuery;
        card.style.display = show ? '' : 'none';
        if (show) visible++;
      });
      // 카테고리 블록 자체도 필터에 따라 숨김 (해당 카테고리에 보이는 카드 없으면 헤더도 숨김)
      blocks.forEach(function(block){
        var anyVisible = block.querySelectorAll('.prod-card:not([style*="display: none"])').length > 0;
        block.style.display = anyVisible ? '' : 'none';
      });
      if (countEl) countEl.textContent = visible + '종 표시 중';
    }

    input.addEventListener('input', function(e){
      query = (e.target.value || '').toLowerCase().trim();
      applyFilter();
    });

    chips.forEach(function(chip){
      chip.addEventListener('click', function(){
        activeCat = chip.getAttribute('data-filter-cat');
        chips.forEach(function(c){ c.classList.remove('active'); });
        chip.classList.add('active');
        applyFilter();
      });
    });

    applyFilter();
  }
  initProductsPageFilter();

})();

// =====================================================
// Quick Win 7 — GTM dataLayer 이벤트 자동 트래킹
// =====================================================
window.dataLayer = window.dataLayer || [];

document.addEventListener('DOMContentLoaded', function() {
  // 1. 전화 클릭
  document.querySelectorAll('a[href^="tel:"]').forEach(function(el){
    el.addEventListener('click', function(){
      window.dataLayer.push({event:'phone_click', phone_number:el.href.replace('tel:','')});
    });
  });
  // 2. 이메일 클릭 — GTM 이벤트 + 클립보드 복사 폴백 (PC 메일앱 미설정 대응)
  document.querySelectorAll('a[href^="mailto:"]').forEach(function(el){
    el.addEventListener('click', function(e){
      var email = el.href.replace('mailto:','').split('?')[0];
      window.dataLayer.push({event:'email_click', email:email});
      // 클립보드 자동 복사 (mailto: 동작과 병행 — 메일앱 없는 PC 사용자도 주소 확보)
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(function(){
          showToast('이메일 주소를 복사했습니다: ' + email);
        }).catch(function(){});
      }
    });
  });
  // ---- 토스트 알림 (3초간 표시) ----
  function showToast(msg){
    var t = document.createElement('div');
    t.textContent = msg;
    t.style.cssText = 'position:fixed;left:50%;bottom:32px;transform:translateX(-50%);background:#0B2818;color:#F4F0E8;padding:12px 20px;border-radius:8px;font-size:.9rem;font-weight:600;box-shadow:0 4px 16px rgba(0,0,0,.25);z-index:99999;opacity:0;transition:opacity .3s';
    document.body.appendChild(t);
    requestAnimationFrame(function(){ t.style.opacity='1'; });
    setTimeout(function(){
      t.style.opacity='0';
      setTimeout(function(){ if(t.parentNode) t.parentNode.removeChild(t); }, 300);
    }, 2700);
  }
  // 3. 카카오 클릭
  document.querySelectorAll('a[href*="pf.kakao.com"]').forEach(function(el){
    el.addEventListener('click', function(){
      window.dataLayer.push({event:'kakao_click'});
    });
  });
  // 3-1. LINE 클릭 (일본어판)
  document.querySelectorAll('a[href*="line.me"], a[href*="lin.ee"]').forEach(function(el){
    el.addEventListener('click', function(){
      window.dataLayer.push({event:'line_click'});
    });
  });
  // 3-2. WhatsApp 클릭 (영문판)
  document.querySelectorAll('a[href*="wa.me"], a[href*="api.whatsapp.com"]').forEach(function(el){
    el.addEventListener('click', function(){
      window.dataLayer.push({event:'whatsapp_click'});
    });
  });
  // 4. 폼 제출 (consult/quote)
  document.querySelectorAll('form').forEach(function(f){
    f.addEventListener('submit', function(){
      window.dataLayer.push({event:'form_submit', form_id:f.id||f.name||'unknown'});
    });
  });
  // 5. 자동견적 사용 (cargoinsu only)
  document.querySelectorAll('[data-calculator], #calcSubmit').forEach(function(el){
    el.addEventListener('click', function(){
      window.dataLayer.push({event:'calculator_use'});
    });
  });
});

/* N2N-MOBILE-GNB-ACCORDION-20261018
   Mobile (<=780px) GNB: tap a.dd-parent (EN/JA) toggles li.is-open.
   KO top items are real links (products#...), not affected. */
(function () {
  var MQ = window.matchMedia('(max-width: 780px)');

  function initAria() {
    var list = document.querySelectorAll('.gnb a.dd-parent');
    for (var i = 0; i < list.length; i++) {
      var a = list[i];
      if (!a.hasAttribute('href')) {
        a.setAttribute('role', 'button');
        a.setAttribute('tabindex', '0');
      }
      a.setAttribute('aria-expanded', 'false');
    }
  }

  function toggle(a) {
    var li = a.parentElement;
    var willOpen = !li.classList.contains('is-open');
    var opened = li.parentElement.querySelectorAll(':scope > li.is-open');
    for (var i = 0; i < opened.length; i++) {
      if (opened[i] !== li) {
        opened[i].classList.remove('is-open');
        var oa = opened[i].querySelector(':scope > a.dd-parent');
        if (oa) oa.setAttribute('aria-expanded', 'false');
      }
    }
    li.classList.toggle('is-open', willOpen);
    a.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
  }

  document.addEventListener('click', function (e) {
    if (!MQ.matches) return;
    var a = e.target.closest && e.target.closest('.gnb a.dd-parent');
    if (!a) return;
    e.preventDefault();
    toggle(a);
  });

  document.addEventListener('keydown', function (e) {
    if (!MQ.matches) return;
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var a = e.target.closest && e.target.closest('.gnb a.dd-parent');
    if (!a) return;
    e.preventDefault();
    toggle(a);
  });

  var onChange = function () {
    if (MQ.matches) return;
    var opened = document.querySelectorAll('.gnb li.is-open');
    for (var i = 0; i < opened.length; i++) opened[i].classList.remove('is-open');
  };
  if (MQ.addEventListener) MQ.addEventListener('change', onChange);
  else if (MQ.addListener) MQ.addListener(onChange);

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initAria);
  else initAria();
  window.addEventListener('load', initAria);
})();

/* N2N-MOBILE-GNB-KO-20261020
   Mobile (<=780px) GNB: KO top items are real links (products#...) that also
   carry a .depth2 sub-menu. On mobile, tapping them used to only change the URL
   hash (on /products nothing visible happened) and the sub-menu never opened.
   Now: tap toggles li.is-open like EN/JA. The sub-menu keeps its own
   "... view all" link (.mega-footer-link), so the category page stays reachable.
   EN/JA a.dd-parent is handled by N2N-MOBILE-GNB-ACCORDION-20261018 (skipped here). */
(function () {
  var MQ = window.matchMedia('(max-width: 780px)');

  function topLinkWithSub(el) {
    var a = el && el.closest ? el.closest('.gnb > ul > li > a') : null;
    if (!a || a.classList.contains('dd-parent')) return null;
    var li = a.parentElement;
    if (!li || !li.querySelector(':scope > .depth2')) return null;
    return a;
  }

  function initAria() {
    var list = document.querySelectorAll('.gnb > ul > li > a');
    for (var i = 0; i < list.length; i++) {
      var a = list[i];
      if (a.classList.contains('dd-parent')) continue;
      if (!a.parentElement.querySelector(':scope > .depth2')) continue;
      a.setAttribute('aria-expanded', a.parentElement.classList.contains('is-open') ? 'true' : 'false');
    }
  }

  document.addEventListener('click', function (e) {
    if (!MQ.matches) return;
    var a = topLinkWithSub(e.target);
    if (!a) return;
    e.preventDefault();
    var li = a.parentElement;
    var willOpen = !li.classList.contains('is-open');
    var opened = li.parentElement.querySelectorAll(':scope > li.is-open');
    for (var i = 0; i < opened.length; i++) {
      if (opened[i] !== li) {
        opened[i].classList.remove('is-open');
        var oa = opened[i].querySelector(':scope > a');
        if (oa) oa.setAttribute('aria-expanded', 'false');
      }
    }
    li.classList.toggle('is-open', willOpen);
    a.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initAria);
  else initAria();
  window.addEventListener('load', initAria);
})();
