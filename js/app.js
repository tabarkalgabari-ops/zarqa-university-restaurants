/* =========================================================
   Zarqa Campus Dining — single page app (vanilla JS)
   ========================================================= */
(function () {
  'use strict';
  const { OPTS, CATEGORIES, OUTLETS, ITEMS } = window.DATA;
  const I18N = window.I18N;
  const OUTLET = Object.fromEntries(OUTLETS.map((o) => [o.id, o]));
  const ITEM = Object.fromEntries(ITEMS.map((i) => [i.id, i]));

  /* ---------------- persistence ---------------- */
  const store = {
    get(k, d) { try { const v = localStorage.getItem('zcd.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('zcd.' + k, JSON.stringify(v)); } catch (e) {} },
  };

  const state = {
    lang: store.get('lang', 'ar'),
    theme: store.get('theme', matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'),
    user: store.get('user', null),          // {id, name} | {guest:true}
    cart: store.get('cart', []),            // [{key,itemId,opt,qty,note}]
    favs: store.get('favs', []),            // ['i:<itemId>', 'o:<outletId>']
    orders: store.get('orders', []),
    homeCat: 'all',
    q: '', searchCat: 'all', searchOutlet: 'all', sort: 'rel',
    pickup: 'asap', pay: 'cash',
  };
  const save = (k) => store.set(k, state[k]);

  /* ---------------- helpers ---------------- */
  const t = (k) => (I18N[state.lang] && I18N[state.lang][k]) || I18N.en[k] || k;
  const L = (o) => (o ? o[state.lang] || o.en || o.ar : '');
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = (n) => `${Number(n).toFixed(2)} <small>${t('jd')}</small>`;
  const moneyTxt = (n) => `${Number(n).toFixed(2)} ${t('jd')}`;
  const tint = (hex, a = '22') => hex + a;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const isFav = (k) => state.favs.includes(k);
  const cartCount = () => state.cart.reduce((n, l) => n + l.qty, 0);
  const linePrice = (l) => ITEM[l.itemId].prices[l.opt || 0];
  const cartTotal = () => state.cart.reduce((n, l) => n + linePrice(l) * l.qty, 0);
  const optLabel = (item, i) => (item.opt ? OPTS[item.opt][state.lang][i] : '');
  const fmtHour = (h) => { const hh = Math.floor(h), mm = Math.round((h - hh) * 60); return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`; };
  const norm = (s) => String(s).toLowerCase()
    .replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[\u064B-\u0652]/g, '');

  function isOpen(o, d = new Date()) {
    if (d.getDay() === 5) return false; // Friday — university weekend
    const h = d.getHours() + d.getMinutes() / 60;
    return h >= o.hours[0] && h < o.hours[1];
  }

  let toastTimer;
  function toast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
  }

  function applyPrefs() {
    const h = document.documentElement;
    h.dataset.theme = state.theme;
    h.lang = state.lang;
    h.dir = state.lang === 'ar' ? 'rtl' : 'ltr';
    document.title = t('appName');
    $('meta[name="theme-color"]').content = state.theme === 'dark' ? '#0f1115' : '#4285F4';
  }

  /* ---------------- router ---------------- */
  function route() {
    const parts = (location.hash || '#/').replace(/^#\/?/, '').split('/');
    return { name: parts[0] || (state.user ? 'home' : 'login'), id: decodeURIComponent(parts[1] || '') };
  }
  const go = (h) => { location.hash = h; };

  /* ---------------- shared fragments ---------------- */
  const statusBar = () => {
    const d = new Date();
    return `<div class="status-bar desk-only"><span>${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}</span><span>📶 📡 🔋</span></div>`;
  };

  const logos = (h = 22) => `
    <img class="logo-light" src="assets/logos/gdg_light.png" alt="GDG on Campus Zarqa University" style="height:${h}px">
    <img class="logo-dark" src="assets/logos/gdg_dark.png" alt="GDG on Campus Zarqa University" style="height:${h}px">
    <img class="logo-light" src="assets/logos/linkup_light.png" alt="Link Up" style="height:${h}px">
    <img class="logo-dark" src="assets/logos/linkup_dark.png" alt="Link Up" style="height:${h}px">`;

  const prefToggles = () => `
    <button class="pill-toggle" data-act="lang" aria-label="language">🌐 ${state.lang === 'ar' ? 'EN' : 'ع'}</button>
    <button class="icon-btn sm" data-act="theme" aria-label="theme">${state.theme === 'dark' ? '☀️' : '🌙'}</button>`;

  function bottomNav(active) {
    const n = cartCount();
    const tabs = [
      ['home', '🏠', '#/home'], ['search', '🔍', '#/search'], ['cart', '🛒', '#/cart'],
      ['orders', '🧾', '#/orders'], ['profile', '👤', '#/profile'],
    ];
    return `<nav class="bottom-nav">
      <div class="nav-brand" data-act="go" data-to="#/home" role="button" tabindex="0">
        <span class="uni-logo">🎓</span>
        <div><b>${t('uni')}</b><small>${t('appName')}</small></div>
      </div>
      ${tabs.map(([k, ic, h]) => `
      <button class="nav-item ${active === k ? 'active' : ''}" data-act="go" data-to="${h}">
        <span class="ico">${ic}</span>${t(k)}
        ${k === 'cart' && n ? `<span class="nav-badge">${n}</span>` : ''}
      </button>`).join('')}
      <div class="nav-foot">${logos(20)}</div>
    </nav>`;
  }

  const cartBar = (noNav) => {
    const n = cartCount();
    if (!n) return '';
    return `<button class="cart-bar ${noNav ? 'no-nav' : ''}" data-act="go" data-to="#/cart">
      <span><span class="count">${n}</span>${t('viewCart')}</span><span>${moneyTxt(cartTotal())}</span></button>`;
  };

  const thumb = (item, cls = '') => `<div class="item-thumb ${cls}" style="background:${tint(OUTLET[item.outletId].color)}">${item.emoji}</div>`;

  function priceLine(item) {
    if (item.prices.length === 1) return `<div class="price">${money(item.prices[0])}</div>`;
    return `<div class="price">${item.prices.map((p, i) => `<span>${money(p)} <small>· ${optLabel(item, i)}</small></span>`).join('')}</div>`;
  }

  function itemRow(item, opts = {}) {
    const o = OUTLET[item.outletId];
    const sub = opts.showOutlet ? `${o.emoji} ${L(o.name)}` : (item.desc ? L(item.desc) : item.kcal ? `🔥 ${item.kcal} ${t('kcal')}` : L(o.name));
    const name = opts.hl ? highlight(L(item.name), opts.hl) : esc(L(item.name));
    return `<div class="item" data-act="item" data-id="${item.id}" role="button" tabindex="0">
      ${thumb(item)}
      <div class="item-info">
        <h5>${name} ${item.popular ? '<span class="badge yellow">⭐</span>' : ''}</h5>
        <div class="sub">${esc(sub)}</div>
        ${priceLine(item)}
      </div>
      <button class="add-btn" data-act="quick" data-id="${item.id}" aria-label="${t('add')}">+</button>
    </div>`;
  }

  function miniCard(item) {
    const o = OUTLET[item.outletId];
    return `<div class="mini" data-act="item" data-id="${item.id}" role="button" tabindex="0">
      ${thumb(item)}
      <h5>${esc(L(item.name))}</h5>
      <div class="sub">${o.emoji} ${esc(L(o.name))}</div>
      <div class="price">${money(item.prices[0])}</div>
      <button class="add-btn" data-act="quick" data-id="${item.id}" aria-label="${t('add')}">+</button>
    </div>`;
  }

  function outletCard(o) {
    const open = isOpen(o);
    return `<div class="outlet-card" data-act="go" data-to="#/outlet/${o.id}" role="button" tabindex="0">
      <div class="outlet-cover" style="background:linear-gradient(135deg, ${tint(o.color, '33')}, ${tint(o.color, '66')})">
        <span class="badge ${open ? 'open' : 'closed'}">● ${open ? t('open') : t('closed')}</span>
        <button class="icon-btn sm fav" data-act="fav" data-key="o:${o.id}" aria-label="favorite">${isFav('o:' + o.id) ? '❤️' : '🤍'}</button>
        ${o.emoji}
      </div>
      <div class="outlet-body">
        <h4>${esc(L(o.name))}</h4>
        <div class="meta"><span>${o.itemCount} ${t('items')}</span><span>⏱ ${o.prep} ${t('min')}</span></div>
        <div class="meta" style="margin-top:4px"><span>${t('from')} <b style="color:var(--accent)">${moneyTxt(o.minPrice)}</b></span></div>
      </div>
    </div>`;
  }

  function highlight(text, q) {
    const s = esc(text);
    if (!q) return s;
    const i = norm(text).indexOf(norm(q));
    if (i < 0) return s;
    const raw = text;
    return esc(raw.slice(0, i)) + '<mark>' + esc(raw.slice(i, i + q.length)) + '</mark>' + esc(raw.slice(i + q.length));
  }

  const empty = (emoji, title, sub, btn) => `<div class="empty fade-in"><div class="big">${emoji}</div><h3>${title}</h3><p>${sub}</p>${btn || ''}</div>`;

  /* =========================================================
     SCREENS
     ========================================================= */
  function viewLogin() {
    const fl = [
      ['potato-lab', 'fi-1'], ['fresh-salad', 'fi-2'], ['gosta', 'fi-3'], ['kiosk', 'fi-4'],
      ['orbit', 'fi-5'], ['shawarma', 'fi-6'], ['cap-coffee', 'fi-7'], ['marshmallow', 'fi-8'],
    ];
    return `<div class="login">
      <div class="bg-image"></div>
      <div class="blob blob-red"></div><div class="blob blob-yellow"></div>
      <div class="blob blob-blue"></div><div class="blob blob-green"></div>
      ${statusBar()}
      <div class="login-top"><span></span><div class="top-actions">${prefToggles()}</div></div>
      <div class="uni-header"><div class="uni-logo">🎓</div><div class="uni-name">${t('uni')}</div></div>
      <div class="floating-outlets">
        ${fl.map(([id, c]) => `<div class="float-icon ${c}" data-act="peek" data-id="${id}"><span class="emoji">${OUTLET[id].emoji}</span>${esc(L(OUTLET[id].name))}</div>`).join('')}
      </div>
      <form class="login-card fade-in" id="loginForm" novalidate>
        <h1>${t('loginTitle1')}<br><span class="g">${t('loginTitle2')}</span></h1>
        <p class="sub">${t('loginSub')}</p>
        <div class="field" id="fId">
          <label for="sid">${t('studentId')}</label>
          <input id="sid" inputmode="numeric" maxlength="9" autocomplete="username" placeholder="${t('studentIdPh')}">
        </div>
        <div class="field" id="fPass">
          <div class="row"><label for="pw">${t('password')}</label><span style="cursor:pointer" data-act="eye">👁</span></div>
          <input id="pw" type="password" autocomplete="current-password" placeholder="${t('passwordPh')}">
        </div>
        <a href="#" class="forgot-link" data-act="msg" data-k="forgotMsg">${t('forgot')}</a>
        <button class="btn btn-primary" type="submit">${t('signIn')}</button>
        <div class="or">${t('or')}</div>
        <button class="btn btn-outline" type="button" data-act="sso">🎓 ${t('sso')}</button>
        <p class="new-user">${t('newUser')} <a href="#" data-act="msg" data-k="createMsg">${t('createAcc')}</a> · <a href="#" data-act="guest">${t('guest')}</a></p>
      </form>
      <div class="secure-footer">
        <div class="partners">${logos(20)}</div>
        ${t('secure')} <span class="lock">🔒</span>
      </div>
    </div>`;
  }

  function viewHome() {
    const name = state.user && !state.user.guest ? state.user.id : t('guestName');
    const cat = state.homeCat;
    const outlets = OUTLETS.filter((o) => cat === 'all' || o.cats.includes(cat))
      .sort((a, b) => Number(isOpen(b)) - Number(isOpen(a)));
    const pop = ITEMS.filter((i) => i.popular && (cat === 'all' || i.cat === cat));
    const budget = ITEMS.filter((i) => i.prices[0] <= 1 && (cat === 'all' || i.cat === cat))
      .sort((a, b) => a.prices[0] - b.prices[0]);
    const healthy = ITEMS.filter((i) => i.kcal).sort((a, b) => a.kcal - b.kcal);

    return `${statusBar()}
    <div class="screen with-nav fade-in" id="scr">
      <div class="org-banner" data-act="about" role="button" tabindex="0">
        <div class="org-inner">
          <div class="org-logos">
            <img class="logo-light" src="assets/logos/gdg_light.png" alt="GDG on Campus Zarqa University">
            <img class="logo-dark" src="assets/logos/gdg_dark.png" alt="GDG on Campus Zarqa University">
            <span class="org-sep" aria-hidden="true"></span>
            <img class="logo-light" src="assets/logos/linkup_light.png" alt="Link Up Conference">
            <img class="logo-dark" src="assets/logos/linkup_dark.png" alt="Link Up Conference">
          </div>
          <div class="org-text">
            <b>${t('orgHeader')}</b>
            <small>${t('orgSub')}</small>
          </div>
        </div>
      </div>
      <div class="top-bar">
        <div class="greet"><small>${t('welcome')} 👋 ${esc(name)}</small><b>${t('hungry')}</b></div>
        <div class="top-actions">
          <button class="icon-btn sm" data-act="go" data-to="#/favorites" aria-label="favorites">❤️</button>
          ${prefToggles()}
        </div>
      </div>
      <div class="pad"><button class="search" data-act="go" data-to="#/search" style="width:100%">🔍 <span class="muted" style="font-size:14px">${t('searchPh')}</span></button></div>

      <div class="promos mt" id="promos">
        <div class="promo" style="background:linear-gradient(135deg,#4285F4,#1a73e8)" data-act="go" data-to="#/search">
          <div><h4>${t('promo1t')}</h4><p>${t('promo1s')}</p></div><span class="tag">${t('promo1tag')}</span><span class="big">🍽️</span></div>
        <div class="promo" style="background:linear-gradient(135deg,#34A853,#188038)" data-act="go" data-to="#/outlet/kiosk">
          <div><h4>${t('promo2t')}</h4><p>${t('promo2s')}</p></div><span class="tag">${t('promo2tag')}</span><span class="big">🥪</span></div>
        <div class="promo" style="background:linear-gradient(135deg,#FBBC04,#f29900)" data-act="go" data-to="#/outlet/fresh-salad">
          <div><h4>${t('promo3t')}</h4><p>${t('promo3s')}</p></div><span class="tag">${t('promo3tag')}</span><span class="big">🥗</span></div>
        <div class="promo" style="background:linear-gradient(135deg,#EA4335,#c5221f)" data-act="go" data-to="#/outlet/orbit">
          <div><h4>${t('promo4t')}</h4><p>${t('promo4s')}</p></div><span class="tag">${t('promo4tag')}</span><span class="big">🧋</span></div>
      </div>
      <div class="dots" id="dots"><span class="on"></span><span></span><span></span><span></span></div>

      <div class="section-title pad" style="margin-bottom:6px"><h3>${t('outlets')}</h3></div>
      <div class="chips">${CATEGORIES.map((c) => `<button class="chip ${cat === c.id ? 'active' : ''}" data-act="homeCat" data-id="${c.id}">${c.emoji} ${L(c)}</button>`).join('')}</div>

      ${pop.length ? `<div class="section-title pad"><h3>🔥 ${t('popular')}</h3></div><div class="h-scroll">${pop.map(miniCard).join('')}</div>` : ''}

      <div class="pad">
        <div class="section-title"><h3>🏪 ${t('outlets')} <span class="muted" style="font-size:13px">(${outlets.length})</span></h3></div>
        <div class="outlet-grid">${outlets.map(outletCard).join('')}</div>
      </div>

      ${budget.length ? `<div class="section-title pad"><h3>💸 ${t('budget')}</h3></div><div class="h-scroll">${budget.slice(0, 14).map(miniCard).join('')}</div>` : ''}
      ${cat === 'all' || cat === 'salads' ? `<div class="section-title pad"><h3>🥗 ${t('healthy')}</h3></div><div class="h-scroll">${healthy.map(miniCard).join('')}</div>` : ''}

      <div class="footer-note"><div class="partners">${logos(18)}</div>© ${new Date().getFullYear()} ${t('appName')}</div>
    </div>
    ${cartBar()}${bottomNav('home')}`;
  }

  function viewOutlet(id) {
    const o = OUTLET[id];
    if (!o) return viewNotFound();
    const open = isOpen(o);
    return `<div class="screen fade-in" id="scr" style="padding-bottom:${cartCount() ? 90 : 30}px">
      <div class="hero" style="background:linear-gradient(135deg, ${o.color}, ${tint(o.color, 'aa')})">
        <div class="hero-actions">
          <button class="icon-btn" data-act="back" aria-label="${t('back')}"><span class="flip">➜</span></button>
          <div class="top-actions">
            <button class="icon-btn" data-act="share" aria-label="${t('share')}">🔗</button>
            <button class="icon-btn" data-act="fav" data-key="o:${o.id}" aria-label="favorite">${isFav('o:' + o.id) ? '❤️' : '🤍'}</button>
          </div>
        </div>
        <span style="position:relative;z-index:1;filter:drop-shadow(0 10px 20px rgba(0,0,0,.25))">${o.emoji}</span>
      </div>
      <div class="outlet-info">
        <div class="row-between"><h2>${esc(L(o.name))}</h2><span class="badge ${open ? 'open' : 'closed'}">● ${open ? t('open') : t('closed')}</span></div>
        <p>${esc(L(o.tagline))}</p>
        <div class="meta"><span>📍 ${esc(L(o.location))}</span><span>🕒 ${fmtHour(o.hours[0])} – ${fmtHour(o.hours[1])}</span>${o.healthy ? `<span class="badge open">🌿 ${t('healthy')}</span>` : ''}</div>
        <div class="stats">
          <div class="stat"><b>${o.itemCount}</b><small>${t('items')}</small></div>
          <div class="stat"><b>${o.minPrice.toFixed(2)}</b><small>${t('from')} (${t('jd')})</small></div>
          <div class="stat"><b>${o.prep}</b><small>${t('prep')} (${t('min')})</small></div>
        </div>
        ${o.photos.length ? `<div class="mt"><div class="row-between mb" style="margin-bottom:8px"><b style="font-size:13px">📸 ${t('menuPhotos')}</b><span class="muted" style="font-size:11px">${o.photos.length}</span></div>
          <div class="photo-strip">${o.photos.map((p, i) => `<img loading="lazy" src="assets/menus/${p}" alt="menu ${i + 1}" data-act="photo" data-id="${o.id}" data-i="${i}">`).join('')}</div></div>` : ''}
      </div>
      <div class="sticky-tabs"><div class="chips">${o.sections.map((s, i) => `<button class="chip ${i === 0 ? 'active' : ''}" data-act="jump" data-id="${s.id}">${s.emoji} ${esc(L(s))}</button>`).join('')}</div></div>
      <div class="pad">
        ${o.sections.map((s) => `<section class="menu-section" id="${s.id}" style="--c:${o.color}">
          <h3>${esc(L(s))} <span class="muted" style="font-size:12px;font-weight:500">(${s.items.length})</span></h3>
          ${s.items.map((it) => itemRow(it)).join('')}
        </section>`).join('')}
      </div>
    </div>
    ${cartBar(true)}`;
  }

  function searchResults() {
    const q = state.q.trim();
    const nq = norm(q);
    let list = ITEMS.filter((i) =>
      (state.searchCat === 'all' || i.cat === state.searchCat) &&
      (state.searchOutlet === 'all' || i.outletId === state.searchOutlet) &&
      (!nq || norm(i.name.ar).includes(nq) || norm(i.name.en).includes(nq) || norm(OUTLET[i.outletId].name.ar).includes(nq) || norm(OUTLET[i.outletId].name.en).includes(nq)));
    if (state.sort === 'low') list = list.slice().sort((a, b) => a.prices[0] - b.prices[0]);
    if (state.sort === 'high') list = list.slice().sort((a, b) => b.prices[0] - a.prices[0]);
    if (!list.length) return empty('🔎', t('noResults'), t('noResultsSub'));
    return `<div class="result-count">${list.length} ${t('results')}</div>${list.slice(0, 120).map((i) => itemRow(i, { showOutlet: true, hl: q })).join('')}`;
  }

  function viewSearch() {
    return `${statusBar()}
    <div class="screen with-nav fade-in" id="scr">
      <div class="top-bar"><h2>${t('search')}</h2><div class="top-actions">${prefToggles()}</div></div>
      <div class="pad"><label class="search">🔍<input id="q" type="search" value="${esc(state.q)}" placeholder="${t('searchPh')}" autocomplete="off">
        ${state.q ? '<button class="clear" data-act="clearQ" aria-label="clear">✕</button>' : ''}</label></div>
      <div class="chips mt">${CATEGORIES.map((c) => `<button class="chip ${state.searchCat === c.id ? 'active' : ''}" data-act="sCat" data-id="${c.id}">${c.emoji} ${L(c)}</button>`).join('')}</div>
      <div class="chips">${[{ id: 'all', emoji: '🏪', name: { ar: t('allOutlets'), en: t('allOutlets') } }, ...OUTLETS].map((o) => `<button class="chip ${state.searchOutlet === o.id ? 'active' : ''}" data-act="sOut" data-id="${o.id}">${o.emoji} ${esc(L(o.name))}</button>`).join('')}</div>
      <div class="pad mt"><div class="seg">${['rel', 'low', 'high'].map((s) => `<button class="${state.sort === s ? 'active' : ''}" data-act="sort" data-id="${s}">${t('sort' + s[0].toUpperCase() + s.slice(1))}</button>`).join('')}</div></div>
      <div class="pad" id="results">${searchResults()}</div>
    </div>
    ${cartBar()}${bottomNav('search')}`;
  }

  function viewCart() {
    if (!state.cart.length) {
      return `${statusBar()}<div class="screen with-nav" id="scr"><div class="top-bar"><h2>${t('cart')}</h2></div>
        ${empty('🛒', t('cartEmpty'), t('cartEmptySub'), `<button class="btn btn-primary" data-act="go" data-to="#/home">${t('browse')}</button>`)}</div>${bottomNav('cart')}`;
    }
    const groups = {};
    state.cart.forEach((l) => { const oid = ITEM[l.itemId].outletId; (groups[oid] = groups[oid] || []).push(l); });
    const total = cartTotal();
    const seg = (key, vals) => `<div class="seg">${vals.map(([v, lbl]) => `<button class="${state[key] === v ? 'active' : ''}" data-act="set" data-k="${key}" data-v="${v}">${lbl}</button>`).join('')}</div>`;
    return `${statusBar()}
    <div class="screen with-nav fade-in" id="scr">
      <div class="top-bar"><h2>${t('cart')} <span class="muted" style="font-size:14px">(${cartCount()})</span></h2>
        <button class="badge closed" data-act="clearCart" style="padding:8px 12px">🗑 ${t('clearCart')}</button></div>
      <div class="pad">
        ${Object.entries(groups).map(([oid, lines]) => {
          const o = OUTLET[oid];
          return `<div class="cart-group">
            <div class="cart-group-head"><span class="item-thumb" style="width:34px;height:34px;font-size:18px;border-radius:10px;background:${tint(o.color)}">${o.emoji}</span>
              <span style="flex:1">${esc(L(o.name))}</span><span class="badge ${isOpen(o) ? 'open' : 'closed'}">${isOpen(o) ? t('open') : t('closed')}</span></div>
            ${lines.map((l) => { const it = ITEM[l.itemId]; return `<div class="cart-line">
              ${thumb(it)}
              <div class="item-info"><h5 style="font-size:13px">${esc(L(it.name))}</h5>
                <div class="sub">${it.opt ? optLabel(it, l.opt) : ''}${l.note ? ' · 📝 ' + esc(l.note) : ''}</div>
                <div class="price" style="font-size:13px">${money(linePrice(l) * l.qty)}</div></div>
              <div class="stepper"><button data-act="qty" data-key="${esc(l.key)}" data-d="-1">−</button><span>${l.qty}</span><button data-act="qty" data-key="${esc(l.key)}" data-d="1">+</button></div>
            </div>`; }).join('')}
          </div>`;
        }).join('')}
        <div class="summary mb"><b style="display:block;margin-bottom:8px">⏰ ${t('pickupTime')}</b>
          ${seg('pickup', [['asap', t('asap')], ['15', t('in15')], ['30', t('in30')]])}
          <b style="display:block;margin:14px 0 8px">💳 ${t('payment')}</b>
          ${seg('pay', [['cash', '💵 ' + t('cash')], ['card', '💳 ' + t('card')], ['wallet', '🎓 ' + t('wallet')]])}
        </div>
        <div class="summary">
          <div class="row"><span>${t('subtotal')}</span><span>${moneyTxt(total)}</span></div>
          <div class="row"><span>${t('service')}</span><span style="color:var(--green)">${t('free')}</span></div>
          <div class="row total"><span>${t('total')}</span><span>${moneyTxt(total)}</span></div>
          <button class="btn btn-primary mt" data-act="placeOrder">${t('placeOrder')} · ${moneyTxt(total)}</button>
        </div>
      </div>
    </div>${bottomNav('cart')}`;
  }

  /* ----- orders ----- */
  const STEP_COLORS = ['#4285F4', '#EA4335', '#FBBC04', '#34A853'];
  function orderStatus(o) {
    if (o.picked) return 3;
    const s = (Date.now() - o.created) / 1000;
    return s < 15 ? 0 : s < 45 ? 1 : 2;
  }

  function viewOrders() {
    if (!state.orders.length) {
      return `${statusBar()}<div class="screen with-nav" id="scr"><div class="top-bar"><h2>${t('orders')}</h2></div>
        ${empty('🧾', t('ordersEmpty'), t('ordersEmptySub'), `<button class="btn btn-primary" data-act="go" data-to="#/home">${t('browse')}</button>`)}</div>${bottomNav('orders')}`;
    }
    return `${statusBar()}
    <div class="screen with-nav fade-in" id="scr">
      <div class="top-bar"><h2>${t('orders')}</h2></div>
      <div class="pad">${state.orders.map((o) => {
        const st = orderStatus(o);
        const outs = [...new Set(o.lines.map((l) => ITEM[l.itemId] && ITEM[l.itemId].outletId).filter(Boolean))];
        return `<button class="order-card" data-act="go" data-to="#/order/${o.id}">
          <div class="top"><span class="code">${t('order')} #${o.code}</span><span class="badge" style="background:${tint(STEP_COLORS[st], '22')};color:${STEP_COLORS[st]}">${t('st' + st)}</span></div>
          <div class="meta"><span>${outs.map((id) => OUTLET[id].emoji + ' ' + esc(L(OUTLET[id].name))).join(' · ')}</span></div>
          <div class="row-between" style="margin-top:6px"><span class="muted" style="font-size:12px">${new Date(o.created).toLocaleString(state.lang === 'ar' ? 'ar-JO' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short', numberingSystem: 'latn' })}</span><b style="color:var(--accent)">${moneyTxt(o.total)}</b></div>
          <div class="progress">${[0, 1, 2, 3].map((i) => `<span class="${i <= st ? 'on' : ''}"></span>`).join('')}</div>
        </button>`;
      }).join('')}</div>
    </div>${bottomNav('orders')}`;
  }

  function viewOrder(id) {
    const o = state.orders.find((x) => x.id === id);
    if (!o) return viewNotFound();
    const st = orderStatus(o);
    const icons = ['📨', '👨‍🍳', '🛎️', '✅'];
    return `${statusBar()}
    <div class="screen fade-in" id="scr" style="padding-bottom:30px">
      <div class="top-bar"><button class="icon-btn sm" data-act="go" data-to="#/orders"><span class="flip">➜</span></button><h2>${t('order')} #${o.code}</h2></div>
      <div class="pad">
        <div class="track-hero">
          <div class="ring ${st >= 2 ? 'done' : ''}"><div>${icons[st]}</div></div>
          <h3>${t('st' + st)}</h3><p class="muted" style="font-size:13px">${t('st' + st + 'd')}</p>
        </div>
        <div class="summary center mb"><small class="muted">${t('pickupCode')}</small><div class="pickup-code">${o.code}</div><small class="muted">${t('showCode')}</small></div>
        <div class="timeline">${[0, 1, 2, 3].map((i) => `<div class="step ${i <= st ? 'on' : ''}" style="--c:${STEP_COLORS[i]}">
          <div class="dot">${i <= st ? '✓' : i + 1}</div><div><b>${t('st' + i)}</b><small>${t('st' + i + 'd')}</small></div></div>`).join('')}</div>
        <div class="summary">
          ${o.lines.map((l) => { const it = ITEM[l.itemId]; if (!it) return ''; return `<div class="row"><span>${l.qty}× ${esc(L(it.name))}${it.opt ? ' (' + optLabel(it, l.opt) + ')' : ''}</span><span>${moneyTxt(l.price * l.qty)}</span></div>`; }).join('')}
          <div class="row total"><span>${t('total')}</span><span>${moneyTxt(o.total)}</span></div>
          <div class="row"><span>${t('payment')}</span><span>${t(o.pay)}</span></div>
          <div class="row"><span>${t('pickupTime')}</span><span>${o.pickup === 'asap' ? t('asap') : t('in' + o.pickup)}</span></div>
          ${st === 2 ? `<button class="btn btn-primary mt" data-act="picked" data-id="${o.id}">✅ ${t('markPicked')}</button>` : ''}
          <button class="btn btn-outline mt" data-act="reorder" data-id="${o.id}">🔁 ${t('reorder')}</button>
        </div>
      </div>
    </div>`;
  }

  function viewFavorites() {
    const outs = state.favs.filter((k) => k.startsWith('o:')).map((k) => OUTLET[k.slice(2)]).filter(Boolean);
    const its = state.favs.filter((k) => k.startsWith('i:')).map((k) => ITEM[k.slice(2)]).filter(Boolean);
    return `${statusBar()}
    <div class="screen fade-in" id="scr" style="padding-bottom:${cartCount() ? 90 : 30}px">
      <div class="top-bar"><button class="icon-btn sm" data-act="back"><span class="flip">➜</span></button><h2>❤️ ${t('favorites')}</h2></div>
      ${!outs.length && !its.length ? empty('🤍', t('favEmpty'), t('cartEmptySub'), `<button class="btn btn-primary" data-act="go" data-to="#/home">${t('browse')}</button>`) : `
      <div class="pad">
        ${outs.length ? `<div class="outlet-grid mb">${outs.map(outletCard).join('')}</div>` : ''}
        ${its.map((i) => itemRow(i, { showOutlet: true })).join('')}
      </div>`}
    </div>${cartBar(true)}`;
  }

  function viewProfile() {
    const u = state.user || { guest: true };
    const spent = state.orders.reduce((n, o) => n + o.total, 0);
    const initials = u.guest ? '👤' : '🎓';
    return `${statusBar()}
    <div class="screen with-nav fade-in" id="scr">
      <div class="top-bar"><h2>${t('profile')}</h2></div>
      <div class="pad">
        <div class="profile-card"><div class="avatar">${initials}</div>
          <div class="who"><b>${u.guest ? t('guestName') : t('uni')}</b><small>${u.guest ? '—' : 'ID: ' + esc(u.id)}</small></div></div>
        <div class="wallet">
          <div class="stat"><b>${state.orders.length}</b><small>${t('ordersCount')}</small></div>
          <div class="stat"><b>${spent.toFixed(2)}</b><small>${t('spent')} (${t('jd')})</small></div>
          <div class="stat"><b>${state.favs.length}</b><small>${t('favCount')}</small></div>
        </div>
        <div class="list">
          <button class="list-item" data-act="theme"><span class="li-ico" style="background:var(--accent-soft)">🌙</span><span class="grow">${t('darkMode')}<small>${t('darkSub')}</small></span><span class="switch ${state.theme === 'dark' ? 'on' : ''}"></span></button>
          <button class="list-item" data-act="lang"><span class="li-ico" style="background:var(--green-soft)">🌐</span><span class="grow">${t('language')}<small>${t('languageSub')}</small></span><span class="flip muted">›</span></button>
          <button class="list-item" data-act="go" data-to="#/favorites"><span class="li-ico" style="background:var(--red-soft)">❤️</span><span class="grow">${t('favorites')}</span><span class="flip muted">›</span></button>
          <button class="list-item" data-act="go" data-to="#/orders"><span class="li-ico" style="background:var(--yellow-soft)">🧾</span><span class="grow">${t('orders')}</span><span class="flip muted">›</span></button>
          <button class="list-item" data-act="about"><span class="li-ico" style="background:var(--accent-soft)">ℹ️</span><span class="grow">${t('about')}<small>${t('aboutSub')}</small></span><span class="flip muted">›</span></button>
        </div>
        <div class="list"><div class="center muted" style="padding:14px 0 0;font-size:12px">${t('partners')}</div><div class="about-logos" style="flex-direction:row;justify-content:center;flex-wrap:wrap">${logos(30)}</div></div>
        <button class="btn ${u.guest ? 'btn-primary' : 'btn-danger'} mt" data-act="logout">${u.guest ? '🔑 ' + t('login') : '🚪 ' + t('logout')}</button>
        <div class="footer-note">v1.0 · ${t('appName')}</div>
      </div>
    </div>${bottomNav('profile')}`;
  }

  const viewNotFound = () => `<div class="screen">${empty('🤷', '404', '', `<button class="btn btn-primary" data-act="go" data-to="#/home">${t('home')}</button>`)}</div>`;

  /* =========================================================
     OVERLAYS (item sheet, about, lightbox)
     ========================================================= */
  let sheet = null; // {itemId, opt, qty, note}
  function openItem(id) {
    sheet = { itemId: id, opt: 0, qty: 1, note: '' };
    renderSheet();
  }
  function renderSheet() {
    const ov = $('#overlay');
    if (!sheet) { ov.innerHTML = ''; return; }
    const it = ITEM[sheet.itemId], o = OUTLET[it.outletId];
    ov.innerHTML = `<div class="sheet-backdrop" data-act="closeSheet"></div>
    <div class="sheet" role="dialog" aria-modal="true">
      <div class="grab"></div>
      <div class="sheet-hero" style="background:linear-gradient(135deg, ${tint(o.color, '33')}, ${tint(o.color, '77')})">${it.emoji}</div>
      <div class="row-between"><h3>${esc(L(it.name))}</h3>
        <button class="icon-btn sm" data-act="fav" data-key="i:${it.id}">${isFav('i:' + it.id) ? '❤️' : '🤍'}</button></div>
      <div class="meta mt" style="margin-top:6px"><span data-act="go" data-to="#/outlet/${o.id}" style="cursor:pointer;color:var(--accent)">${o.emoji} ${esc(L(o.name))}</span>
        ${it.kcal ? `<span class="badge yellow">🔥 ${it.kcal} ${t('kcal')}</span>` : ''}${it.popular ? `<span class="badge blue">⭐ ${t('popular')}</span>` : ''}</div>
      ${it.desc ? `<p class="muted mt" style="font-size:13px">${esc(L(it.desc))}</p>` : ''}
      ${it.prices.length > 1 ? `<b style="display:block;margin-top:14px;font-size:14px">${t('chooseSize')}</b>
        <div class="options">${it.prices.map((p, i) => `<button class="option ${sheet.opt === i ? 'active' : ''}" data-act="opt" data-i="${i}"><span><span class="radio"></span>${optLabel(it, i)}</span><b>${moneyTxt(p)}</b></button>`).join('')}</div>`
        : `<div class="price" style="font-size:20px;margin:10px 0">${money(it.prices[0])}</div>`}
      <b style="display:block;margin:10px 0 8px;font-size:14px">📝 ${t('notes')}</b>
      <textarea class="note" id="note" rows="2" placeholder="${t('notesPh')}">${esc(sheet.note)}</textarea>
      <div class="sheet-footer">
        <div class="stepper"><button data-act="sqty" data-d="-1">−</button><span id="sq">${sheet.qty}</span><button data-act="sqty" data-d="1">+</button></div>
        <button class="btn btn-primary" data-act="addSheet" id="sadd" style="flex:1">${t('addToCart')} · ${moneyTxt(it.prices[sheet.opt] * sheet.qty)}</button>
      </div>
    </div>`;
  }
  function updateSheet() {
    const it = ITEM[sheet.itemId];
    $('#sq').textContent = sheet.qty;
    $('#sadd').textContent = `${t('addToCart')} · ${moneyTxt(it.prices[sheet.opt] * sheet.qty)}`;
    $$('.option').forEach((b, i) => b.classList.toggle('active', i === sheet.opt));
  }

  function openAbout() {
    $('#overlay').innerHTML = `<div class="sheet-backdrop" data-act="closeSheet"></div>
    <div class="sheet"><div class="grab"></div>
      <div class="center"><div class="uni-logo" style="margin:0 auto 10px;width:56px;height:56px;font-size:28px">🎓</div>
      <h3>${t('appName')}</h3><p class="muted mt" style="font-size:13px;line-height:1.7">${t('aboutText')}</p></div>
      <div class="stats"><div class="stat"><b>${OUTLETS.length}</b><small>${t('outlets')}</small></div>
        <div class="stat"><b>${ITEMS.length}</b><small>${t('items')}</small></div>
        <div class="stat"><b>2</b><small>AR / EN</small></div></div>
      <div class="center mt muted" style="font-size:12px">${t('poweredBy')}</div>
      <div class="about-logos">${logos(40)}</div>
      <button class="btn btn-outline" data-act="closeSheet">${t('close')}</button>
    </div>`;
  }

  let lb = null;
  function renderLightbox() {
    const ov = $('#overlay');
    if (!lb) { ov.innerHTML = ''; return; }
    const o = OUTLET[lb.outletId], p = o.photos[lb.i];
    ov.innerHTML = `<div class="lightbox">
      <div class="lb-top"><span>${esc(L(o.name))} · ${lb.i + 1} ${t('of')} ${o.photos.length}</span><button class="icon-btn sm" data-act="closeLb">✕</button></div>
      <div class="lb-img"><img src="assets/menus/${p}" alt=""></div>
      <div class="lb-nav"><button class="icon-btn" data-act="lbNav" data-d="-1"><span class="flip">‹</span></button><button class="icon-btn" data-act="lbNav" data-d="1"><span class="flip">›</span></button></div>
    </div>`;
  }

  /* =========================================================
     ACTIONS
     ========================================================= */
  function addToCart(itemId, opt = 0, qty = 1, note = '') {
    const key = `${itemId}|${opt}|${note.trim()}`;
    const ex = state.cart.find((l) => l.key === key);
    if (ex) ex.qty += qty; else state.cart.push({ key, itemId, opt, qty, note: note.trim() });
    save('cart');
    toast(t('added'));
  }

  function toggleFav(k) {
    const i = state.favs.indexOf(k);
    if (i >= 0) { state.favs.splice(i, 1); toast(t('favRemoved')); } else { state.favs.push(k); toast(t('favAdded')); }
    save('favs');
  }

  function placeOrder() {
    if (!state.user || state.user.guest) { toast(t('loginToOrder')); go('#/login'); return; }
    const order = {
      id: Date.now().toString(36),
      code: String(Math.floor(1000 + Math.random() * 9000)),
      created: Date.now(),
      lines: state.cart.map((l) => ({ itemId: l.itemId, opt: l.opt, qty: l.qty, note: l.note, price: linePrice(l) })),
      total: cartTotal(), pickup: state.pickup, pay: state.pay, picked: false, notified: false,
    };
    state.orders.unshift(order);
    state.cart = [];
    save('orders'); save('cart');
    toast(t('placed'));
    go('#/order/' + order.id);
  }

  function login(id) {
    state.user = { id };
    save('user');
    go('#/home');
  }

  const actions = {
    go: (el) => go(el.dataset.to),
    back: () => (history.length > 1 ? history.back() : go('#/home')),
    lang: () => { state.lang = state.lang === 'ar' ? 'en' : 'ar'; save('lang'); applyPrefs(); render(); },
    theme: () => { state.theme = state.theme === 'dark' ? 'light' : 'dark'; save('theme'); applyPrefs(); render(); },
    eye: () => { const p = $('#pw'); p.type = p.type === 'password' ? 'text' : 'password'; },
    msg: (el) => toast(t(el.dataset.k)),
    sso: () => { toast('🎓 SSO ✓'); login('202300001'); },
    guest: () => { state.user = { guest: true }; save('user'); go('#/home'); },
    peek: (el) => { if (!state.user) { state.user = { guest: true }; save('user'); } go('#/outlet/' + el.dataset.id); },
    homeCat: (el) => { state.homeCat = el.dataset.id; render(); },
    sCat: (el) => { state.searchCat = el.dataset.id; render(); },
    sOut: (el) => { state.searchOutlet = el.dataset.id; render(); },
    sort: (el) => { state.sort = el.dataset.id; render(); },
    clearQ: () => { state.q = ''; render(); $('#q') && $('#q').focus(); },
    item: (el) => openItem(el.dataset.id),
    quick: (el) => { const it = ITEM[el.dataset.id]; if (it.prices.length > 1) openItem(it.id); else { addToCart(it.id); render(); } },
    fav: (el) => { toggleFav(el.dataset.key); render(); if (sheet) renderSheet(); },
    opt: (el) => { sheet.opt = +el.dataset.i; updateSheet(); },
    sqty: (el) => { sheet.qty = Math.max(1, Math.min(20, sheet.qty + +el.dataset.d)); updateSheet(); },
    addSheet: () => { addToCart(sheet.itemId, sheet.opt, sheet.qty, sheet.note); sheet = null; renderSheet(); render(); },
    closeSheet: () => { sheet = null; $('#overlay').innerHTML = ''; },
    about: () => openAbout(),
    qty: (el) => {
      const l = state.cart.find((x) => x.key === el.dataset.key);
      if (!l) return;
      l.qty += +el.dataset.d;
      if (l.qty <= 0) state.cart = state.cart.filter((x) => x !== l);
      save('cart'); render();
    },
    clearCart: () => { if (confirm(t('confirmClear'))) { state.cart = []; save('cart'); render(); } },
    set: (el) => { state[el.dataset.k] = el.dataset.v; render(); },
    placeOrder,
    picked: (el) => { const o = state.orders.find((x) => x.id === el.dataset.id); o.picked = true; save('orders'); render(); },
    reorder: (el) => {
      const o = state.orders.find((x) => x.id === el.dataset.id);
      o.lines.forEach((l) => ITEM[l.itemId] && addToCart(l.itemId, l.opt, l.qty, l.note || ''));
      go('#/cart');
    },
    logout: () => { state.user = null; save('user'); go('#/login'); },
    jump: (el) => {
      const sec = document.getElementById(el.dataset.id), scr = $('#scr');
      $$('.sticky-tabs .chip').forEach((c) => c.classList.toggle('active', c === el));
      if (sec && scr) scr.scrollTo({ top: sec.offsetTop - 60, behavior: 'smooth' });
    },
    share: async () => {
      const url = location.href;
      try { if (navigator.share) await navigator.share({ title: t('appName'), url }); else { await navigator.clipboard.writeText(url); toast(t('copied')); } } catch (e) {}
    },
    photo: (el) => { lb = { outletId: el.dataset.id, i: +el.dataset.i }; renderLightbox(); },
    lbNav: (el) => { const n = OUTLET[lb.outletId].photos.length; lb.i = (lb.i + +el.dataset.d + n) % n; renderLightbox(); },
    closeLb: () => { lb = null; renderLightbox(); },
  };

  /* =========================================================
     RENDER
     ========================================================= */
  let lastRoute = '';
  function render() {
    const r = route();
    const key = r.name + '/' + r.id;
    const view = $('#view');
    const prevScroll = key === lastRoute && $('#scr') ? $('#scr').scrollTop : 0;

    if (!state.user && r.name !== 'login') { go('#/login'); return; }
    const views = {
      login: viewLogin, home: viewHome, outlet: () => viewOutlet(r.id), search: viewSearch, cart: viewCart,
      orders: viewOrders, order: () => viewOrder(r.id), favorites: viewFavorites, profile: viewProfile,
    };
    view.innerHTML = (views[r.name] || viewNotFound)();
    if (key !== lastRoute) { sheet = null; lb = null; $('#overlay').innerHTML = ''; }
    const scr = $('#scr');
    if (scr) scr.scrollTop = prevScroll;
    lastRoute = key;
    afterRender(r);
  }

  function afterRender(r) {
    if (r.name === 'login') {
      $('#loginForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const id = $('#sid').value.trim(), pw = $('#pw').value;
        const okId = /^\d{9}$/.test(id), okPw = pw.length >= 4;
        $('#fId').classList.toggle('err', !okId);
        $('#fPass').classList.toggle('err', !okPw);
        if (!okId) return toast(t('errId'));
        if (!okPw) return toast(t('errPass'));
        login(id);
      });
      $('#sid').addEventListener('input', (e) => { e.target.value = e.target.value.replace(/\D/g, ''); });
    }
    if (r.name === 'search') {
      const q = $('#q');
      q.addEventListener('input', () => {
        state.q = q.value;
        $('#results').innerHTML = searchResults();
      });
      if (!('ontouchstart' in window)) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); }
    }
    const promos = $('#promos');
    if (promos) {
      promos.addEventListener('scroll', () => {
        const w = promos.firstElementChild.offsetWidth + 12;
        const idx = Math.round(Math.abs(promos.scrollLeft) / w);
        $$('#dots span').forEach((d, i) => d.classList.toggle('on', i === idx));
      }, { passive: true });
    }
  }

  /* ---------------- global listeners ---------------- */
  function init() {
    const app = $('#app');
    app.innerHTML = '<div id="view" style="display:flex;flex-direction:column;height:100%;position:relative"></div><div id="overlay"></div>';
    applyPrefs();

    app.addEventListener('click', (e) => {
      const el = e.target.closest('[data-act]');
      if (!el || !app.contains(el)) return;
      const fn = actions[el.dataset.act];
      if (!fn) return;
      e.preventDefault();
      e.stopPropagation();
      fn(el, e);
    });
    app.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[role="button"][data-act]')) { e.preventDefault(); e.target.click(); }
      if (e.key === 'Escape') { sheet = null; lb = null; $('#overlay').innerHTML = ''; }
    });
    app.addEventListener('input', (e) => { if (e.target.id === 'note' && sheet) sheet.note = e.target.value; });
    window.addEventListener('hashchange', render);

    // live order status updates + "ready" notifications
    setInterval(() => {
      let changed = false;
      state.orders.forEach((o) => {
        const st = orderStatus(o);
        if (o._st !== undefined && o._st !== st) changed = true;
        o._st = st;
        if (st === 2 && !o.notified) { o.notified = true; save('orders'); toast(`🛎️ ${t('order')} #${o.code} — ${t('st2')}`); }
      });
      const r = route().name;
      if (changed && (r === 'orders' || r === 'order')) render();
    }, 2000);

    render();
  }

  init();
})();
