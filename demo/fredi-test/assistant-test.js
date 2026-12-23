/* MOVER Studio — Фреди Мъркюри, главен консултант. Помощник за избор на сайт: 3 въпроса, бутони, без AI, без външни услуги.
   При одобрение Фреди мърка 5 секунди — истински запис „Purring Cat – Bertie“ от jim_mowatt,
   обществено достояние (Wikimedia Commons, pdsounds.org), файл /audio/purr.mp3.
   Ако файлът не се зареди, резервно се синтезира мъркане локално с Web Audio. Може да се спре и заглуши трайно.
   Уроци от Monze, Nespresso, Warby Parker, Casper, IKEA, Lemonade, Typeform и др.:
   рамка преди старта, защо питаме, „не знам“ е валиден отговор, резултат с причина. */
(function () {
  'use strict';
  var DEMO = 'https://moverstudioonline.github.io/vuichovanio1.github.io/demo/';
  var BRANCHES = [
    { id: 'patna', label: 'Пътна помощ', demo: 'patna-pomosht.html', demoLabel: 'пътна помощ',
      real: [
        { name: 'Борисови Ауто — пътна помощ София', url: 'https://roadassistancesofia.bg/', kind: 'клиент' },
        { name: 'MatiyHelp — пътна помощ Годеч и Петрохан', url: 'https://matiyhelp.bg/', kind: 'клиент' },
        { name: 'Пътна помощ Костинброд', url: 'https://patna-pomosht-kostinbrod.bg/', kind: 'собствен бизнес' }
      ] },
    { id: 'avtoserviz', label: 'Автосервиз', demo: null,
      real: [{ name: 'Niko Auto Gaz — автосервиз и газови уредби', url: 'https://nikoautogaz.github.io/', kind: 'клиент' }] },
    { id: 'vik', label: 'ВиК', demo: 'vik-speshno.html', demoLabel: 'ВиК услуги' },
    { id: 'elektro', label: 'Електро', demo: 'elektrotehnik.html', demoLabel: 'електро услуги' },
    { id: 'klimatici', label: 'Климатици', demo: 'klimatici-montazh.html', demoLabel: 'климатици' },
    { id: 'salon', label: 'Салон', demo: 'friziorski-salon.html', demoLabel: 'фризьорски салон' },
    { id: 'restorant', label: 'Ресторант / пицария', demo: 'restorant.html', demoLabel: 'ресторант' },
    { id: 'magazin', label: 'Магазин', demo: null,
      real: [{ name: 're-peat — дрехи втора употреба', url: 'https://re-peat.store/', kind: 'клиент' }] },
    { id: 'kashta', label: 'Къща за гости', demo: 'kashta-za-gosti.html', demoLabel: 'къща за гости' },
    { id: 'schetovodstvo', label: 'Счетоводство', demo: 'schetovodna-kantora.html', demoLabel: 'счетоводна кантора' },
    { id: 'mebeli', label: 'Мебели', demo: 'mebeli-po-porachka.html', demoLabel: 'мебели по поръчка' },
    { id: 'video', label: 'Видеонаблюдение', demo: 'videonablyudenie.html', demoLabel: 'видеонаблюдение' },
    { id: 'drugo', label: 'Друго', demo: null }
  ];
  var FREQUENT = ['patna', 'avtoserviz', 'vik', 'salon', 'restorant', 'magazin'];
  var SYNONYMS = {
    patna: ['пътна помощ','репатрак','теглен','автовоз','репатрир','платформа за коли'],
    avtoserviz: ['автосервиз','сервиз','гуми','газова','метан','автомонтьор','кола','автомобил','масло','ходова'],
    vik: ['вик','водопровод','канализац','отпушване','теч','баня','тръби','септичн','сондаж'],
    elektro: ['електро','ток','електричар','електротехник','инсталац','табло','контакт','осветление'],
    klimatici: ['климатик','климатици','термопомп','отопление','охлаждане','вентилац'],
    salon: ['салон','фризьор','бръснар','козметик','маникюр','педикюр','красота','barber','подстриг'],
    restorant: ['ресторант','пицария','пица','кафе','кафене','заведение','механа','храна','доставка на храна','сладкарниц','пекарна','дюнер','бургер'],
    magazin: ['магазин','дрехи','обувки','стоки','търговия','бутик','продавам','онлайн магазин','втора употреба','second hand'],
    kashta: ['къща за гости','хотел','нощувк','апартамент','стаи под наем','настаняване','вила'],
    schetovodstvo: ['счетовод','счетоводител','данъц','трз','заплати','фирма и документи'],
    mebeli: ['мебел','кухн','гардероб','дърводелец','шкаф','врати','паркет'],
    video: ['видеонаблюдение','камер','охрана','аларм','сигурност','домофон']
  };
  function matchBranch(text) {
    var words = text.toLowerCase().split(/[^a-zа-я0-9]+/i).filter(Boolean);
    var joined = ' ' + words.join(' ') + ' ';
    var best = null, bestLen = 0;
    Object.keys(SYNONYMS).forEach(function (id) {
      SYNONYMS[id].forEach(function (k) {
        var hit = k.length <= 4
          ? words.indexOf(k) !== -1
          : joined.indexOf(' ' + k) !== -1;
        if (hit && k.length > bestLen) { bestLen = k.length; best = id; }
      });
    });
    if (!best) return null;
    for (var i = 0; i < BRANCHES.length; i++) if (BRANCHES[i].id === best) return BRANCHES[i];
    return null;
  }
  var PACKS = {
    vizitka: {
      name: 'Пакет „Визитка“', price: '400 €', term: 'готов за 3–5 дни',
      includes: ['1–5 страници: услуги, цени и снимки', 'Телефон на видно място, бутон за обаждане', 'Панел за редакции — сам сменяш текстове, снимки и цени', 'Домейн и хостинг на твое име; изработката се плаща веднъж'],
      alt: 'По-големият пакет има смисъл само ако имаш много услуги, няколко района или езици.'
    },
    korporativen: {
      name: 'Корпоративен пакет', price: '1000 €', term: 'готов за 10–14 дни',
      includes: ['5–15 страници, отделна за всяка услуга', 'Екип, проекти и запитвания', 'Панел за редакции — сам сменяш текстове, снимки и цени', 'Домейн и хостинг на твое име; изработката се плаща веднъж'],
      alt: 'Ако услугите са малко и продаваш по телефона, „Визитка“ за 400 € ще ти свърши същата работа.'
    },
    migratsiya: {
      name: 'Миграция от WordPress', price: 'от 200 €', term: 'срок по уговорка',
      includes: ['Пренасяме съдържанието ти в бърз статичен сайт', 'Без WordPress, без плъгини, без месечни такси за системата', 'Панел за редакции — сам сменяш текстове, снимки и цени', 'Домейн и хостинг остават на твое име'],
      alt: 'Ако сайтът ти е малък и съдържанието е малко, понякога нов сайт „Визитка“ излиза по-чисто — ще го преценим заедно.'
    }
  };
  var SITE_LABEL = { nyamam: 'нямаш сайт', star: 'имаш стар или бавен сайт', wordpress: 'имаш WordPress', neznam: 'не си сигурен за сегашния сайт' };
  var NEED_LABEL = { google: 'да те намират в Google и да ти звънят', seriozno: 'да изглеждаш сериозно пред клиентите', prodazhbi: 'да продаваш онлайн', neznam: 'още не знаеш кое е най-важното' };

  var state = { step: 1, branch: null, branchText: '', site: null, need: null };
  try {
    var saved = sessionStorage.getItem('msa-state-v3');
    if (saved) { var s = JSON.parse(saved);
      var foundBranch = s.branchId ? BRANCHES.filter(function (b) { return b.id === s.branchId; })[0] : null;
      var okBranch = !s.branchId || !!foundBranch;
      if (s && s.step >= 1 && s.step <= 4 && okBranch &&
          (!s.site || SITE_LABEL[s.site]) && (!s.need || NEED_LABEL[s.need]) &&
          typeof s.branchText === 'string') { state = { step: s.step, branch: foundBranch || null, branchText: s.branchText, site: s.site || null, need: s.need || null }; } }
  } catch (e) {}
  function save() { try { var copy = { step: state.step, branchId: state.branch ? state.branch.id : null,
      branchText: state.branchText, site: state.site, need: state.need };
      sessionStorage.setItem('msa-state-v3', JSON.stringify(copy)); } catch (e) {} }

  var css = [
    '.msa-btn{position:fixed;right:18px;bottom:calc(18px + env(safe-area-inset-bottom,0px));width:58px;height:58px;border-radius:50%;border:none;background:#8f4722;color:#fff;font-size:26px;cursor:pointer;box-shadow:0 6px 24px rgba(26,30,34,.28);z-index:9998;transition:transform .18s}',
    '.msa-btn:hover{transform:scale(1.06)}',
    '.msa-btn:focus-visible,.msa-panel button:focus-visible,.msa-panel a:focus-visible,.msa-panel input:focus-visible{outline:3px solid #8f4722;outline-offset:2px}',
    '.msa-panel{position:fixed;right:18px;bottom:calc(88px + env(safe-area-inset-bottom,0px));width:380px;max-width:calc(100vw - 24px);max-height:calc(100dvh - 110px);overflow:auto;background:#f4f0e8;color:#1a1e22;border:1px solid rgba(26,30,34,.15);border-radius:18px;box-shadow:0 16px 48px rgba(26,30,34,.28);z-index:9999;padding:20px;font-family:"Manrope","Segoe UI",system-ui,sans-serif;display:none}',
    '.msa-panel.open{display:block;animation:msa-in .22s ease-out}',
    '@keyframes msa-in{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}',
    '@keyframes msa-step{from{opacity:0;transform:translateX(10px)}to{opacity:1;transform:none}}',
    '.msa-anim{animation:msa-step .18s ease-out}',
    '@media(max-width:560px){.msa-panel{right:8px;left:8px;width:auto;top:12px;bottom:calc(84px + env(safe-area-inset-bottom,0px));max-height:none;padding:14px 16px}.msa-title{font-size:18px}.msa-live{flex-basis:44px;width:44px;height:68px}.msa-live i{height:68px;background-size:285px 68px;background-position:-142px 0}.msa-progress{margin-top:8px}.msa-bar{margin-bottom:10px}.msa-why{margin-bottom:10px}.msa-opts button,.msa-grid button{min-height:48px;padding:11px 12px}.msa-cta{position:sticky;bottom:-14px;background:#f4f0e8;padding:10px 0 14px;margin-top:8px}.msa-panel{scroll-padding-bottom:96px}}',
    '@media(prefers-reduced-motion:reduce){.msa-panel.open,.msa-anim{animation:none}.msa-btn{transition:none}.msa-bar i{transition:none}}',
    '.msa-head{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}',
    '.msa-kicker{font-size:11px;letter-spacing:.12em;color:#8f4722;font-weight:800}',
    '.msa-title{font-size:21px;font-weight:800;margin:2px 0}',
    '.msa-frame{font-size:13px;opacity:.72;margin-top:2px}',
    '.msa-close{background:none;border:none;font-size:26px;cursor:pointer;line-height:1;color:#1a1e22;padding:4px 6px}',
    '.msa-progress{font-size:12.5px;font-weight:700;opacity:.65;margin:14px 0 5px}',
    '.msa-bar{height:6px;border-radius:99px;background:rgba(26,30,34,.12);overflow:hidden;margin-bottom:16px}',
    '.msa-bar i{display:block;height:100%;background:#8f4722;border-radius:99px;transition:width .3s ease}',
    '.msa-q{font-size:18px;font-weight:800;line-height:1.3;margin-bottom:6px}',
    '.msa-q:focus{outline:none}',
    '.msa-why{font-size:13.5px;opacity:.72;line-height:1.45;margin-bottom:14px}',
    '.msa-msg{font-size:15.5px;line-height:1.5;margin-bottom:14px}',
    '.msa-opts{display:flex;flex-direction:column;gap:8px}',
    '.msa-opts button{min-height:52px;padding:13px 15px;border-radius:13px;border:1.5px solid rgba(26,30,34,.25);background:#fff;cursor:pointer;font-size:15.5px;color:#1a1e22;text-align:left;font-weight:600;transition:border-color .15s,background .15s}',
    '.msa-opts button:hover{border-color:#8f4722}',
    '.msa-opts button.sel,.msa-grid button.sel{background:#8f4722;border-color:#8f4722;color:#fff}',
    '.msa-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}',
    '.msa-grid button{min-height:52px;padding:12px 8px;border-radius:13px;border:1.5px solid rgba(26,30,34,.25);background:#fff;cursor:pointer;font-size:15px;color:#1a1e22;font-weight:600;text-align:center;transition:border-color .15s,background .15s}',
    '.msa-grid button:hover{border-color:#8f4722}',
    '.msa-free{display:flex;gap:6px;margin-top:10px}',
    '.msa-free input{flex:1;padding:12px;border-radius:11px;border:1.5px solid rgba(26,30,34,.25);font-size:16px;min-width:0;background:#fff;color:#1a1e22}',
    '.msa-free button{padding:12px 18px;border:none;border-radius:11px;background:#1a1e22;color:#fff;cursor:pointer;font-size:17px}',
    '.msa-back{margin-top:16px;background:none;border:none;color:#8f4722;font-weight:800;cursor:pointer;font-size:14.5px;padding:8px 4px}',
    '.msa-recap{font-size:14.5px;line-height:1.55;background:rgba(143,71,34,.08);border-radius:12px;padding:12px 14px;margin-bottom:12px}',
    '.msa-card{background:#fff;border:1.5px solid rgba(143,71,34,.35);border-radius:14px;padding:16px;margin-bottom:12px}',
    '.msa-tag{font-size:11px;font-weight:800;letter-spacing:.12em;color:#8f4722}',
    '.msa-card h4{margin:4px 0;font-size:19px}',
    '.msa-price{font-size:24px;font-weight:800}.msa-term{font-weight:700;opacity:.75}',
    '.msa-inc{margin:12px 0 2px;padding:0;list-style:none}',
    '.msa-inc li{font-size:14.5px;line-height:1.45;padding:5px 0 5px 26px;position:relative}',
    '.msa-inc li:before{content:"✓";position:absolute;left:2px;color:#8f4722;font-weight:800}',
    '.msa-note{font-size:13.5px;opacity:.82;margin:10px 0;line-height:1.5}',
    '.msa-demo{display:block;margin:10px 0 4px;color:#8f4722;font-weight:800;font-size:15.5px;padding:6px 0}',
    '.msa-cta{display:flex;gap:8px;margin-top:12px}',
    '.msa-cta a{flex:1;text-align:center;padding:15px 8px;border-radius:13px;text-decoration:none;font-weight:800;font-size:15.5px}',
    '.msa-call{background:#8f4722;color:#fff}.msa-viber{background:#fff;color:#1a1e22;border:1.5px solid rgba(26,30,34,.3)}',
    '.msa-restart{width:100%;margin-top:12px;padding:12px;border-radius:13px;border:1.5px solid rgba(26,30,34,.25);background:none;cursor:pointer;font-weight:700;color:#1a1e22;font-size:14.5px}',
    '.msa-trust{font-size:12.5px;opacity:.65;text-align:center;margin-top:12px;line-height:1.5}',
    '.msa-btn{overflow:hidden;padding:0}.msa-btn img{width:100%;height:100%;object-fit:cover;display:block;border-radius:50%}',
    '.msa-fredi{display:flex;gap:12px;align-items:center}',
    '.msa-avatar{flex:0 0 54px;width:54px;height:54px;border-radius:50%;background:#8f4722;overflow:hidden;box-shadow:0 4px 14px rgba(143,71,34,.35)}',
    '.msa-avatar img{width:100%;height:100%;object-fit:cover;display:block}',
    '.msa-more{width:100%;margin-top:8px;min-height:48px;padding:11px;border-radius:13px;border:1.5px dashed rgba(143,71,34,.55);background:none;color:#8f4722;font-weight:800;cursor:pointer;font-size:15px}',
    '.msa-details{margin-top:10px;border:1.5px solid rgba(26,30,34,.14);border-radius:13px;background:rgba(255,255,255,.55);padding:4px 14px}',
    '.msa-details summary{cursor:pointer;font-weight:800;font-size:15px;padding:11px 0;color:#8f4722;list-style:none}',
    '.msa-details summary::-webkit-details-marker{display:none}',
    '.msa-details summary:after{content:" ▾"}',
    '.msa-details[open] summary:after{content:" ▴"}',
    '.msa-approve{display:flex;gap:10px;align-items:center;background:rgba(143,71,34,.09);border-radius:12px;padding:10px 12px;margin-bottom:12px;font-size:14.5px;line-height:1.45}',
    '.msa-approve .msa-avatar{flex-basis:40px;width:40px;height:40px}',
    '.msa-purr{display:inline-flex;align-items:center;gap:6px;margin:0 0 12px;padding:8px 13px;border-radius:999px;border:1.5px solid rgba(143,71,34,.55);background:#fff;color:#8f4722;font-weight:800;font-size:13.5px;cursor:pointer}',
    '.msa-purr:hover{background:rgba(143,71,34,.08)}',
    '.msa-live{flex:0 0 52px;width:52px;height:84px;overflow:visible;position:relative}',
    '.msa-live i{position:absolute;left:5px;bottom:2px;width:42px;height:80px;background-image:url(https://moverstudio.online/images/fredi-sweep.webp);background-size:336px 80px;background-position:-168px 0;transition:transform .25s ease}',
    '.msa-live i.body{clip-path:inset(34% 0 0 0)}',
    '.msa-live i.head{clip-path:inset(0 0 60% 0);transform-origin:50% 40%}',
    '.msa-live.look-left i.head{transform:rotate(-5deg)}',
    '.msa-live.look-right i.head{transform:rotate(5deg)}',
    '.msa-live.nod i.head{animation:msa-nod .9s ease-in-out}',
    '@keyframes msa-nod{0%,100%{transform:translateY(0) scaleY(1)}18%{transform:translateY(5px) scaleY(.85)}36%{transform:translateY(0) scaleY(1)}54%{transform:translateY(5px) scaleY(.85)}72%{transform:translateY(0) scaleY(1)}88%{transform:translateY(3px) scaleY(.9)}}',
    'body.msa-open #fredi-pet,body.msa-open #fredi-pet-off,body.msa-open #fredi-purr-btn{visibility:hidden}',
    '@media (prefers-reduced-motion: reduce){.msa-live i{transition:none}.msa-live.nod i.head{animation:none}}'
  ].join('');

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  var panel, body, launcher, inertLocked = [];

  var FREDI_IMG = 'https://moverstudio.online/images/fredi.webp';
  var FREDI_IMG_FALLBACK = 'https://moverstudio.online/images/fredi.jpg';
  var liveFredi = null, nodTimer = null, nodStep = -1, transitionTimer = null;
  function frediAvatar(approve) {
    var a = el('div', 'msa-avatar');
    var img = el('img');
    img.onerror = function () { img.onerror = null; img.src = FREDI_IMG_FALLBACK; };
    img.src = FREDI_IMG; if (approve) img.style.objectPosition = '50% 15%';
    img.alt = '';
    img.width = 200; img.height = 200; img.loading = 'lazy';
    a.appendChild(img);
    a.setAttribute('aria-hidden', 'true');
    return a;
  }
  function liveFrediEl() {
    liveFredi = el('div', 'msa-live');
    liveFredi.setAttribute('aria-hidden', 'true');
    liveFredi.appendChild(el('i', 'body')); liveFredi.appendChild(el('i', 'head'));
    return liveFredi;
  }
  function frediLook(btn) {
    if (!liveFredi || !btn) return;
    var r = btn.getBoundingClientRect(), f = liveFredi.getBoundingClientRect();
    liveFredi.classList.toggle('look-left', r.left + r.width / 2 < f.left + f.width / 2);
    liveFredi.classList.toggle('look-right', r.left + r.width / 2 >= f.left + f.width / 2);
  }
  function frediNod() {
    if (!liveFredi || liveFredi.classList.contains('nod')) return;
    liveFredi.classList.remove('nod');
    void liveFredi.offsetWidth;
    liveFredi.classList.add('nod');
    clearTimeout(nodTimer);
    nodTimer = setTimeout(function () { if (liveFredi) liveFredi.classList.remove('nod'); }, 950);
  }

  /* Мъркането на Фреди Мъркюри: истински запис от /audio/purr.mp3 (обществено достояние,
     виж бележката горе), 5 секунди с плавно затихване. Резервен вариант при грешка:
     синтезирано локално с Web Audio — ниско пулсиране около 24 Hz върху тихи хармоници. */
  var purrMuted = false;
  try { purrMuted = localStorage.getItem('msa-purr-muted') === '1'; } catch (e) {}
  var purrCtx = null, purrNodes = null, purrTimer = null, purrFadeTimer = null, purrBtn = null;
  var purrAudio = null, purrGen = 0;
  function purrReducedMotion() {
    try { return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
  }
  function isMuted() { try { return localStorage.getItem('msa-purr-muted') === '1'; } catch (e) { return purrMuted; } }
  function purrBtnText() {
    if (!purrBtn) return;
    purrMuted = isMuted();
    if (purrNodes) purrBtn.textContent = '⏸ Спри мъркането';
    else if (purrMuted) purrBtn.textContent = '🔇 Мъркането е изключено — включи го';
    else purrBtn.textContent = '🔊 Чуй Фреди Мъркюри да мърка';
    purrBtn.setAttribute('aria-pressed', purrNodes ? 'true' : 'false');
  }
  function stopPurr() {
    purrGen++;
    if (purrTimer) { clearTimeout(purrTimer); purrTimer = null; }
    if (purrFadeTimer) { clearInterval(purrFadeTimer); purrFadeTimer = null; }
    if (purrAudio) {
      try { purrAudio.pause(); purrAudio.currentTime = 0; } catch (e) {}
      purrAudio = null;
    }
    if (purrNodes) {
      var nodes = purrNodes; purrNodes = null;
      if (!nodes.master) { purrBtnText(); return; }
      try {
        var t = purrCtx.currentTime;
        nodes.master.gain.cancelScheduledValues(t);
        nodes.master.gain.setValueAtTime(nodes.master.gain.value, t);
        nodes.master.gain.linearRampToValueAtTime(0.0001, t + 0.25);
        nodes.sources.forEach(function (s) { try { s.stop(t + 0.3); } catch (e) {} });
      } catch (e) {}
    }
    purrBtnText();
  }
  document.addEventListener('visibilitychange', function () { if (document.hidden) stopPurr(); });
  function startSynthPurr() {
    if (purrMuted || purrNodes) return;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      if (!purrCtx) purrCtx = new AC();
      if (purrCtx.state === 'suspended') { var rp = purrCtx.resume(); if (rp && rp.catch) rp.catch(function () {}); }
      var ctx = purrCtx, now = ctx.currentTime, dur = 5;
      var master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, now);
      master.gain.exponentialRampToValueAtTime(0.14, now + 0.45);
      master.gain.setValueAtTime(0.14, now + dur - 1.1);
      master.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      var filter = ctx.createBiquadFilter();
      filter.type = 'lowpass'; filter.frequency.value = 420; filter.Q.value = 0.6;
      filter.connect(master); master.connect(ctx.destination);
      /* Пулсът на мъркането: амплитудна модулация около 24 Hz. */
      var am = ctx.createGain(); am.gain.value = 0.55; am.connect(filter);
      var lfo = ctx.createOscillator(); lfo.type = 'sine'; lfo.frequency.value = 24;
      var lfoGain = ctx.createGain(); lfoGain.gain.value = 0.45;
      lfo.connect(lfoGain); lfoGain.connect(am.gain);
      /* Бавно дишане: филтърът се отваря и затваря като вдишване/издишване. */
      var breath = ctx.createOscillator(); breath.type = 'sine'; breath.frequency.value = 0.32;
      var breathGain = ctx.createGain(); breathGain.gain.value = 130;
      breath.connect(breathGain); breathGain.connect(filter.frequency);
      var sources = [lfo, breath];
      [[50, 'sine', 0.55], [100, 'triangle', 0.26], [150, 'sine', 0.13], [200, 'sine', 0.05]].forEach(function (spec) {
        var osc = ctx.createOscillator(); osc.type = spec[1]; osc.frequency.value = spec[0];
        var g = ctx.createGain(); g.gain.value = spec[2];
        osc.connect(g); g.connect(am); sources.push(osc);
      });
      /* Тих дъх: филтриран шум през същия пулс. */
      var noiseLen = ctx.sampleRate * 2;
      var noiseBuf = ctx.createBuffer(1, noiseLen, ctx.sampleRate);
      var data = noiseBuf.getChannelData(0), last = 0;
      for (var i = 0; i < noiseLen; i++) { var white = Math.random() * 2 - 1; last = (last + 0.02 * white) / 1.02; data[i] = last * 3.2; }
      var noise = ctx.createBufferSource(); noise.buffer = noiseBuf; noise.loop = true;
      var noiseFilter = ctx.createBiquadFilter(); noiseFilter.type = 'bandpass';
      noiseFilter.frequency.value = 320; noiseFilter.Q.value = 0.8;
      var noiseGain = ctx.createGain(); noiseGain.gain.value = 0.35;
      noise.connect(noiseFilter); noiseFilter.connect(noiseGain); noiseGain.connect(am);
      sources.push(noise);
      sources.forEach(function (s) { s.start(now); s.stop(now + dur + 0.1); });
      purrNodes = { master: master, sources: sources };
      purrTimer = setTimeout(function () { purrNodes = null; purrTimer = null; purrBtnText(); }, dur * 1000 + 150);
      purrBtnText();
    } catch (e) { purrNodes = null; purrBtnText(); }
  }
  function startPurr() {
    purrMuted = isMuted();
    if (purrMuted || purrNodes) return;
    var gen = ++purrGen, fellBack = false;
    function fallback() {
      if (fellBack || gen !== purrGen) return;
      fellBack = true;
      if (purrTimer) { clearTimeout(purrTimer); purrTimer = null; }
      purrAudio = null; purrNodes = null;
      startSynthPurr();
    }
    try {
      var audio = new Audio('https://moverstudio.online/audio/purr.mp3');
      audio.preload = 'auto';
      audio.volume = 0.9;
      purrAudio = audio;
      purrNodes = { real: true };
      audio.addEventListener('error', fallback);
      audio.addEventListener('ended', function () {
        if (gen !== purrGen) return;
        if (purrTimer) { clearTimeout(purrTimer); purrTimer = null; }
        purrAudio = null; purrNodes = null; purrBtnText();
      });
      purrTimer = setTimeout(function () {
        if (gen !== purrGen) return;
        /* Плавно затихване и спиране на реалния запис, не само зануляване. */
        var fadeSteps = 0;
        purrFadeTimer = setInterval(function () { var fade = purrFadeTimer;
          if (gen !== purrGen) { clearInterval(fade); return; }
          fadeSteps++;
          try { audio.volume = Math.max(0, audio.volume - 0.15); } catch (e) {}
          /* iOS Safari: volume е само за четене — спираме твърдо след затихването. */
          if (fadeSteps >= 7) { clearInterval(fade); purrFadeTimer = null;
            try { audio.pause(); audio.currentTime = 0; } catch (e) {}
            purrTimer = null; purrAudio = null; purrNodes = null; purrBtnText(); }
        }, 90);
      }, 4800);
      purrBtnText();
      var playPromise = audio.play();
      if (playPromise && playPromise.catch) playPromise.catch(fallback);
    } catch (e) { fallback(); }
  }
  function purrButton() {
    purrBtn = el('button', 'msa-purr');
    purrBtn.type = 'button';
    purrBtn.setAttribute('aria-label', 'Мъркането на Фреди Мъркюри — пусни, спри или заглуши');
    purrBtnText();
    purrBtn.addEventListener('click', function () {
      if (purrNodes) {
        stopPurr();
        purrMuted = true;
        try { localStorage.setItem('msa-purr-muted', '1'); } catch (e) {}
        purrBtnText();
      } else if (purrMuted) {
        purrMuted = false;
        try { localStorage.setItem('msa-purr-muted', '0'); } catch (e) {}
        startPurr();
      } else {
        startPurr();
      }
    });
    return purrBtn;
  }

  function progress(step) {
    var wrap = el('div');
    wrap.appendChild(el('div', 'msa-progress', 'Въпрос ' + step + ' от 3'));
    var bar = el('div', 'msa-bar'); bar.setAttribute('aria-hidden', 'true');
    var fill = el('i'); fill.style.width = (step / 3 * 100) + '%';
    bar.appendChild(fill); wrap.appendChild(bar);
    return wrap;
  }
  function question(text) {
    var q = el('div', 'msa-q', text); q.tabIndex = -1; q.id = 'msa-question';
    return q;
  }
  function backBtn(toStep) {
    var b = el('button', 'msa-back', '← Назад'); b.type = 'button';
    b.addEventListener('click', function () { stopPurr(); state.step = toStep; save(); render(); });
    return b;
  }
  function choose(btn, fn) {
    var downX = null, downY = null;
    btn.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') frediLook(btn); });
    btn.addEventListener('focus', function () { if (btn.matches(':focus-visible')) frediLook(btn); });
    btn.addEventListener('pointerdown', function (e) { downX = e.clientX; downY = e.clientY; frediLook(btn); });
    btn.addEventListener('pointercancel', function () { downX = downY = null; });
    btn.addEventListener('click', function (e) {
      if (btn.disabled) return;
      /* Скрол на телефон започва с докосване — ако пръстът се е преместил, това не е избор. */
      if (downX !== null && Math.hypot(e.clientX - downX, e.clientY - downY) > 12) { downX = downY = null; return; }
      downX = downY = null;
      btn.disabled = true;
      btn.classList.add('sel');
      btn.setAttribute('aria-pressed', 'true');
      frediNod();
      /* iOS Safari: мъркането тръгва синхронно в клика на последния въпрос,
         не след кимването, иначе play() може да бъде блокиран. */
      if (state.step === 3 && !purrReducedMotion()) startPurr();
      var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
      clearTimeout(transitionTimer);
      transitionTimer = setTimeout(function () { transitionTimer = null; fn(); }, reduced ? 60 : 360);
    });
  }

  function renderStep1() {
    body.appendChild(progress(1));
    body.appendChild(el('p', 'msa-msg', 'Здравей! Аз съм Фреди Мъркюри, главният консултант. Иван прави сайтовете, аз одобрявам. Три кратки въпроса и ще ти кажа кой сайт ти пасва и колко струва.'));
    body.appendChild(question('Какъв е бизнесът ти?'));
    body.appendChild(el('p', 'msa-why', 'Питаме, за да ти покажем истински сайт или демо за твоя бранш, ако имаме такова.'));
    var grid = el('div', 'msa-grid');
    grid.setAttribute('role', 'group'); grid.setAttribute('aria-labelledby', 'msa-question');
    var showAll = !!(state.branch && FREQUENT.indexOf(state.branch.id) === -1 && state.branch.id !== 'drugo');
    function branchBtn(br) {
      var b = el('button', state.branch && state.branch.id === br.id ? 'sel' : '', br.label);
      b.type = 'button';
      choose(b, function () { state.branch = br; state.branchText = ''; state.step = 2; save(); render(); });
      return b;
    }
    BRANCHES.forEach(function (br) {
      if (FREQUENT.indexOf(br.id) !== -1) grid.appendChild(branchBtn(br));
    });
    body.appendChild(grid);
    var moreWrap = el('div');
    var moreBtn = el('button', 'msa-more', showAll ? 'По-малко браншове ▴' : 'Още браншове ▾');
    moreBtn.type = 'button';
    moreBtn.setAttribute('aria-expanded', showAll ? 'true' : 'false');
    var moreGrid = el('div', 'msa-grid');
    moreGrid.style.marginTop = '8px';
    BRANCHES.forEach(function (br) {
      if (FREQUENT.indexOf(br.id) === -1 && br.id !== 'drugo') moreGrid.appendChild(branchBtn(br));
    });
    moreGrid.style.display = showAll ? 'grid' : 'none';
    moreBtn.addEventListener('click', function () {
      var open = moreGrid.style.display === 'none';
      moreGrid.style.display = open ? 'grid' : 'none';
      moreBtn.textContent = open ? 'По-малко браншове ▴' : 'Още браншове ▾';
      moreBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    moreWrap.appendChild(moreBtn); moreWrap.appendChild(moreGrid);
    body.appendChild(moreWrap);
    var free = el('div', 'msa-free');
    var input = el('input'); input.type = 'text';
    input.placeholder = 'Друг бизнес? Напиши го тук';
    input.setAttribute('aria-label', 'Друг бизнес');
    if (state.branchText) input.value = state.branchText;
    var send = el('button', null, '→'); send.type = 'button';
    send.setAttribute('aria-label', 'Продължи');
    function submit() {
      if (send.disabled) return;
      var t = (input.value || '').trim();
      if (!t) { input.focus(); return; }
      send.disabled = true; input.disabled = true;
      var matched = matchBranch(t);
      frediNod();
      clearTimeout(transitionTimer);
      transitionTimer = setTimeout(function () { transitionTimer = null;
        state.branch = matched; state.branchText = matched ? '' : t.slice(0, 60); state.step = 2; save(); render();
      }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 60 : 360);
    }
    send.addEventListener('click', submit);
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') submit(); });
    free.appendChild(input); free.appendChild(send);
    body.appendChild(free);
  }

  function optionsStep(step, qText, why, options, key, next) {
    body.appendChild(progress(step));
    body.appendChild(question(qText));
    body.appendChild(el('p', 'msa-why', why));
    var opts = el('div', 'msa-opts');
    opts.setAttribute('role', 'group'); opts.setAttribute('aria-labelledby', 'msa-question');
    options.forEach(function (o) {
      var b = el('button', state[key] === o[0] ? 'sel' : '', o[1]);
      b.type = 'button';
      choose(b, function () { state[key] = o[0]; state.step = next; save(); render(); });
      opts.appendChild(b);
    });
    body.appendChild(opts);
    body.appendChild(backBtn(step - 1));
  }

  function recommend() {
    if (state.site === 'wordpress') return 'migratsiya';
    if (state.need === 'prodazhbi') return 'korporativen';
    return 'vizitka';
  }
  function whyLines() {
    var lines = [];
    if (state.site === 'wordpress') lines.push('Имаш WordPress — при обикновен фирмен сайт пренасянето обикновено е по-евтино от нов; цената и срокът се определят след преглед на сегашния сайт.');
    else if (state.site === 'nyamam') lines.push('Нямаш сайт — започваме от нулата с точно толкова страници, колкото ти трябват.');
    else if (state.site === 'star') lines.push('Ако старият сайт е бавен или труден за телефон, нов и бърз ще го замени.');
    else lines.push('Не си сигурен за сегашния сайт — ще го погледнем заедно, преди да решиш каквото и да е.');
    if (state.need === 'google') lines.push('Най-важно ти е да те намират и да ти звънят — затова телефонът и услугите са на преден план.');
    else if (state.need === 'seriozno') lines.push('Искаш да изглеждаш сериозно — чист дизайн и реални снимки вършат тази работа.');
    else if (state.need === 'prodazhbi') lines.push('Искаш онлайн продажби — затова препоръчваме по-големия пакет с място за продукти и запитвания.');
    else lines.push('Още не знаеш кое е най-важното — започваме с най-малкия пакет, който върши работа, без да плащаш за излишно.');
    return lines;
  }

  function renderResult() {
    var p = PACKS[recommend()];
    var who = state.branch ? state.branch.label.toLowerCase() : state.branchText;
    body.appendChild(question('Фреди Мъркюри одобрява: ето какво ти пасва'));
    var approve = el('div', 'msa-approve');
    approve.appendChild(frediAvatar(true));
    approve.appendChild(el('span', null, 'Прегледах отговорите ти. Иван ще свърши работата, аз вече съм одобрил пакета.'));
    body.appendChild(approve);
    body.appendChild(purrButton());
    var recap = el('p', 'msa-recap', 'Каза: ' + who + ', ' + (SITE_LABEL[state.site] || '') + ', и искаш ' + (NEED_LABEL[state.need] || '') + '.');
    body.appendChild(recap);
    var card = el('div', 'msa-card');
    card.appendChild(el('div', 'msa-tag', 'ПРЕПОРЪКА ЗА ТЕБ'));
    card.appendChild(el('h4', null, p.name));
    var pr = el('div');
    pr.appendChild(el('span', 'msa-price', p.price));
    pr.appendChild(el('span', 'msa-term', '  ·  ' + p.term));
    card.appendChild(pr);
    var incDetails = el('details', 'msa-details');
    incDetails.appendChild(el('summary', null, 'Какво включва'));
    var inc = el('ul', 'msa-inc');
    p.includes.forEach(function (t) { inc.appendChild(el('li', null, t)); });
    incDetails.appendChild(inc);
    card.appendChild(incDetails);
    body.appendChild(card);
    if (state.need === 'prodazhbi') {
      body.appendChild(el('p', 'msa-note', 'Честно: статичен сайт не е пълен онлайн магазин с количка и плащания. За малко артикули поръчките идват по телефона и Viber. За истински магазин ще го обсъдим отделно — без да ти продаваме излишно.'));
    }
    var whyDetails = el('details', 'msa-details');
    whyDetails.appendChild(el('summary', null, 'Защо този пакет · виж пример'));
    whyLines().forEach(function (t) { whyDetails.appendChild(el('p', 'msa-note', t)); });
    whyDetails.appendChild(el('p', 'msa-note', p.alt));
    if (state.branch && state.branch.real && state.branch.real.length) {
      whyDetails.appendChild(el('p', 'msa-note', 'Първо виж как изглежда истински сайт, който вече работи. Отвори го направо от телефона и разгледай услугите, снимките и бутона за обаждане. Твоят няма да е копие на този — ще е с твоите текстове, снимки, цени и телефон.'));
      state.branch.real.forEach(function (r) {
        var ra = el('a', 'msa-demo', 'Отвори: ' + r.name + ' (' + r.kind + ') →');
        ra.href = r.url; ra.target = '_blank'; ra.rel = 'noopener';
        whyDetails.appendChild(ra);
      });
    }
    if (state.branch && state.branch.demo) {
      whyDetails.appendChild(el('p', 'msa-note', 'Демото по-долу е примерен сайт за ' + state.branch.demoLabel + ', за да видиш как ще изглежда твоят от телефон. Текстовете, снимките и цените в него са примерни — твоят сайт ще е с твоите текстове, снимки, услуги и цени.'));
      var a = el('a', 'msa-demo', 'Отвори демото за ' + state.branch.demoLabel + ' →');
      a.href = DEMO + state.branch.demo; a.target = '_blank'; a.rel = 'noopener';
      whyDetails.appendChild(a);
      whyDetails.appendChild(el('p', 'msa-note', 'Разгледай го спокойно, после се върни в този прозорец. Ако ти хареса посоката, звънни на Иван или му пиши във Viber от бутоните долу — оттам продължавате с твоите данни.'));
    }
    if (!(state.branch && ((state.branch.real && state.branch.real.length) || state.branch.demo))) {
      whyDetails.appendChild(el('p', 'msa-note', 'За твоя бранш нямаме готов пример за показване, но това не е проблем — сайтът се прави с твоите текстове, снимки, услуги и цени, не по чужд шаблон.'));
    }
    whyDetails.appendChild(el('p', 'msa-note', 'А тук виж панела за редакции: това е мястото, откъдето собственикът сам сменя текстове, снимки и цени, без да пипа код и без да може да счупи сайта.'));
    var demoPanel = el('a', 'msa-demo', 'Отвори демото на панела за редакции →');
    demoPanel.href = 'https://demo.moverstudio.online/kalkulator-demo/';
    demoPanel.target = '_blank'; demoPanel.rel = 'noopener';
    whyDetails.appendChild(demoPanel);
    body.appendChild(whyDetails);
    body.appendChild(el('p', 'msa-note', 'След като разгледаш примера, върни се тук и звънни или пиши във Viber — отговаря Иван лично. Фреди Мъркюри вече одобри.'));
    var cta = el('div', 'msa-cta');
    var call = el('a', 'msa-call', 'Обади се'); call.href = 'tel:+359877845569';
    var vib = el('a', 'msa-viber', 'Пиши във Viber'); vib.href = 'viber://chat?number=%2B359877845569';
    cta.appendChild(call); cta.appendChild(vib);
    body.appendChild(cta);
    body.appendChild(el('p', 'msa-trust', 'Плащане 50/50 · домейн и хостинг на твое име · сайтът е твой'));
    var restart = el('button', 'msa-restart', 'Започни отначало'); restart.type = 'button';
    restart.addEventListener('click', function () {
      cleanupAdvisor();
      state = { step: 1, branch: null, branchText: '', site: null, need: null };
      save(); render();
    });
    body.appendChild(restart);
    body.appendChild(backBtn(3));
  }

  function render() {
    body.innerHTML = '';
    body.className = 'msa-anim';
    if (state.step <= 1) renderStep1();
    else if (state.step === 2) optionsStep(2, 'Имаш ли сайт в момента?',
      'Питаме, защото от това зависи дали започваме от нулата, или пренасяме готово съдържание.',
      [['nyamam', 'Нямам сайт'], ['star', 'Имам, но е стар или бавен'], ['wordpress', 'Имам WordPress'], ['neznam', 'Не знам / не съм сигурен']], 'site', 3);
    else if (state.step === 3) optionsStep(3, 'Какво ти трябва най-много?',
      'Питаме за целта, не за страници — страниците са следствие, не обратното.',
      [['google', 'Да ме намират в Google и да ми звънят'], ['seriozno', 'Да изглеждам сериозно пред клиентите'], ['prodazhbi', 'Да продавам онлайн'], ['neznam', 'Не знам, прецени ти']], 'need', 4);
    else renderResult();
    panel.scrollTop = 0;
    var q = document.getElementById('msa-question');
    if (q && panel.classList.contains('open')) q.focus({ preventScroll: true });
  }

  function cleanupAdvisor() {
    clearTimeout(nodTimer); nodTimer = null; nodStep = -1;
    if (transitionTimer) { clearTimeout(transitionTimer); transitionTimer = null; render(); }
    if (liveFredi) liveFredi.classList.remove('nod', 'look-left', 'look-right');
    stopPurr();
  }
  /* Един общ път за затваряне: X, ESC и клик извън панела минават оттук,
     за да не остане основният Фреди скрит или мъркането да продължи. */
  function closeAdvisor() {
    if (!panel.classList.contains('open')) return;
    panel.classList.remove('open');
    document.body.classList.remove('msa-open');
    inertLocked.forEach(function (n) { n.inert = false; }); inertLocked = [];
    document.dispatchEvent(new Event('msa-closed'));
    launcher.setAttribute('aria-expanded', 'false');
    cleanupAdvisor();
    launcher.focus({ preventScroll: true });
  }
  function openAdvisor() {
    panel.classList.add('open');
    document.body.classList.add('msa-open');
    inertLocked = [];
    Array.prototype.forEach.call(document.body.children, function (n) {
      if (n !== panel && n !== launcher && 'inert' in n && !n.inert) { n.inert = true; inertLocked.push(n); }
    });
    document.dispatchEvent(new Event('msa-opened'));
    launcher.setAttribute('aria-expanded', 'true');
    requestAnimationFrame(function () {
      var q = document.getElementById('msa-question');
      if (q && panel.classList.contains('open')) q.focus({ preventScroll: true });
    });
  }
  function trapFocus(e) {
    if (e.key !== 'Tab' || !panel.classList.contains('open')) return;
    var items = panel.querySelectorAll('button:not([disabled]), a[href], input:not([disabled]), summary');
    var list = [];
    items.forEach(function (n) { if (n.getClientRects().length || n === document.activeElement) list.push(n); });
    if (!list.length) return;
    var first = list[0], last = list[list.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  function init() {
    var style = el('style'); style.textContent = css; document.head.appendChild(style);
    var preload = el('link'); preload.rel = 'preload'; preload.as = 'image'; preload.href = FREDI_IMG;
    document.head.appendChild(preload);
    launcher = el('button', 'msa-btn');
    var launcherImg = el('img');
    launcherImg.onerror = function () { launcherImg.onerror = null; launcherImg.src = FREDI_IMG_FALLBACK; };
    launcherImg.src = FREDI_IMG;
    launcherImg.alt = '';
    launcherImg.width = 200; launcherImg.height = 200;
    launcher.appendChild(launcherImg);
    launcher.type = 'button';
    launcher.setAttribute('aria-label', 'Фреди Мъркюри, главен консултант — помощник за избор на сайт, 3 въпроса');
    launcher.setAttribute('aria-expanded', 'false');
    panel = el('div', 'msa-panel');
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    panel.setAttribute('aria-label', 'Фреди Мъркюри, главен консултант — помощник за избор на сайт');
    var head = el('div', 'msa-head');
    var titles = el('div', 'msa-fredi');
    titles.appendChild(liveFrediEl());
    var titleText = el('div');
    titleText.appendChild(el('div', 'msa-kicker', 'MOVER STUDIO'));
    titleText.appendChild(el('div', 'msa-title', 'Фреди Мъркюри, главен консултант'));
    titleText.appendChild(el('div', 'msa-frame', '3 въпроса · около 30 секунди · без имейл'));
    titles.appendChild(titleText);
    var close = el('button', 'msa-close', '×'); close.type = 'button';
    close.setAttribute('aria-label', 'Затвори помощника');
    close.addEventListener('click', closeAdvisor);
    head.appendChild(titles); head.appendChild(close); panel.appendChild(head);
    body = el('div'); panel.appendChild(body);
    render();
    launcher.addEventListener('click', function () {
      if (panel.classList.contains('open')) closeAdvisor(); else openAdvisor();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeAdvisor();
      trapFocus(e);
    });
    document.addEventListener('pointerdown', function (e) {
      if (!panel.classList.contains('open')) return;
      if (panel.contains(e.target) || launcher.contains(e.target)) return;
      closeAdvisor();
    });
    document.body.appendChild(launcher);
    document.body.appendChild(panel);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

/* Фреди обикаля с клиента — DeskPet на MOVER Studio */
(function(){
  function initDeskPet(){
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  try { if (localStorage.getItem('fredi-pet')==='off') return; } catch(e) {}
  var css=document.createElement('style');
  css.textContent='#fredi-pet{position:fixed;left:0;top:0;width:150px;height:248px;pointer-events:none;z-index:9998;will-change:transform}'
  +'#fredi-pet .layer{position:absolute;left:0;bottom:0;background-repeat:no-repeat;transition:none}'
  +'#fredi-pet .walk-layer{width:150px;height:132px;background-image:url(https://moverstudio.online/images/fredi-walk.webp);background-size:600px 132px;opacity:0}'
  +'#fredi-pet.walk .walk-layer{animation:fredi-walk .55s steps(4) infinite;opacity:1}'
  +'@keyframes fredi-walk{from{background-position:0 0}to{background-position:-600px 0}}'
  +'#fredi-pet .sit-layer{width:130px;height:248px;left:10px;background-image:url(https://moverstudio.online/images/fredi-sweep.webp);background-size:1040px 248px;background-position:-520px 0;opacity:1}'
  +'#fredi-pet.walk .sit-layer{opacity:0}'
  +'#fredi-pet .action-layer{width:180px;height:223px;left:-15px;background-image:url(https://moverstudio.online/images/fredi-actions.webp);background-size:720px 223px;opacity:0}'
  +'#fredi-pet.action .action-layer{opacity:1}#fredi-pet.action .sit-layer,#fredi-pet.action .walk-layer{opacity:0}'
    +'#fredi-pet .lick-layer{width:180px;height:261px;left:-15px;background-image:url(https://moverstudio.online/images/fredi-lick.webp);background-size:720px 261px;opacity:0}'
  +'#fredi-pet.lick .lick-layer{animation:fredi-lick 1.15s steps(4) infinite;opacity:1}'
  +'@keyframes fredi-lick{from{background-position:0 0}to{background-position:-720px 0}}'
  +'#fredi-pet.action .sit-layer,#fredi-pet.lick .sit-layer,#fredi-pet.lick .action-layer{visibility:hidden}'
  +'#fredi-pet.sleep .action-layer{animation:fredi-sleep 3.2s ease-in-out infinite}'
  +'@keyframes fredi-sleep{0%,100%{transform:scale(1)}50%{transform:scale(1.025)}}'
  +'#fredi-purr-btn{position:fixed;left:136px;bottom:14px;z-index:9999;border:0;border-radius:999px;padding:8px 12px;background:#14213d;color:#fff;cursor:pointer;font-size:13px;opacity:.85}'
  +'#fredi-pet-off{position:fixed;left:14px;bottom:14px;z-index:9999;border:0;border-radius:999px;padding:8px 14px;background:#14213d;color:#fff;cursor:pointer;font-size:13px;opacity:.85}';
  document.head.appendChild(css);
  var cat=document.createElement('div'); cat.id='fredi-pet'; cat.setAttribute('aria-hidden','true');
  cat.innerHTML='<div class="layer walk-layer"></div><div class="layer sit-layer"></div><div class="layer action-layer"></div><div class="layer lick-layer"></div>';
  var btn=document.createElement('button'); btn.id='fredi-pet-off'; btn.textContent='🐱 Фреди: вкл.';
  btn.onclick=function(){ try{localStorage.setItem('fredi-pet','off');}catch(e){} destroyDeskPet(); };
  var purr=new Audio(); purr.preload='none'; purr.src='https://moverstudio.online/audio/purr.mp3'; purr.loop=true; purr.volume=.35;
  var pbtn=document.createElement('button'); pbtn.id='fredi-purr-btn';
  var soundOn=false; try{soundOn=localStorage.getItem('fredi-purr')==='on'&&localStorage.getItem('msa-purr-muted')!=='1';}catch(e){}
  pbtn.textContent=soundOn?'🔊 мъркане':'🔇 мъркане';
  pbtn.onclick=function(){ soundOn=!soundOn; try{localStorage.setItem('fredi-purr',soundOn?'on':'off');localStorage.setItem('msa-purr-muted',soundOn?'0':'1');}catch(e){} pbtn.textContent=soundOn?'🔊 мъркане':'🔇 мъркане'; if(soundOn){purr.play().catch(function(){});}else{purr.pause();} };
  document.body.appendChild(cat); document.body.appendChild(btn); document.body.appendChild(pbtn);
  var x=innerWidth-160,y=innerHeight-160,tx=x,ty=y,flip=1,state='sit',lastMove=Date.now();
  function aim(e){
    /* На телефон няма курсор: Фреди следва пръста, но отместен нагоре-вляво,
       за да не е под пръста и да не закрива бутони и полета. */
    if(e.pointerType==='touch'||e.pointerType==='pen'){tx=e.clientX-70;ty=e.clientY-110;}
    else{tx=e.clientX;ty=e.clientY;}
    tx=Math.max(60,Math.min(innerWidth-60,tx));
    ty=Math.max(90,Math.min(innerHeight-40,ty));
    lastMove=Date.now();
  }
  addEventListener('pointermove',aim,{passive:true});
  addEventListener('pointerdown',aim,{passive:true});
  var purrPlayFailed=false;
  function destroyDeskPet(){ destroyed=true; stopLoop(); document.removeEventListener('msa-opened',stopLoop); document.removeEventListener('msa-closed',onClosed); document.removeEventListener('visibilitychange',onVis); try{purr.pause();}catch(e){} removeEventListener('pointermove',aim); removeEventListener('pointerdown',aim); cat.remove(); btn.remove(); pbtn.remove(); }
  var wasPaused=false, rafId=null, running=false, destroyed=false;
  function startLoop(){ if(running||destroyed) return; running=true; rafId=requestAnimationFrame(loop); }
  function stopLoop(){ running=false; if(rafId) cancelAnimationFrame(rafId); rafId=null;
    if(soundOn&&!purr.paused)purr.pause(); wasPaused=true; }
  function onClosed(){ try{ if(localStorage.getItem('msa-purr-muted')==='1'){soundOn=false;pbtn.textContent='🔇 мъркане';} }catch(e){}
    if(!document.hidden) startLoop(); }
  function onVis(){ if(document.hidden) stopLoop();
    else if(!document.body.classList.contains('msa-open')) startLoop(); }
  document.addEventListener('msa-opened',stopLoop);
  document.addEventListener('msa-closed',onClosed);
  document.addEventListener('visibilitychange',onVis);
  function loop(){
    rafId=null;
    if(document.hidden||document.body.classList.contains('msa-open')){ stopLoop(); return; }
    if(wasPaused){wasPaused=false;lastMove=Date.now();
      x=Math.max(60,Math.min(innerWidth-60,x));y=Math.max(90,Math.min(innerHeight-40,y));tx=x;ty=y;}
    var dx=tx-x,dy=ty-y,d=Math.hypot(dx,dy),now=Date.now(),idleFor=now-lastMove,idle=idleFor>3000;
    if(state==='sit'&&d>150)state='walk';
    if(state==='walk'&&d<80)state='sit';
    if(state==='walk'){
      var step=Math.min(4.2,Math.max(.5,(d-80)*.05));
      x+=dx/d*step;y+=dy/d*step;if(Math.abs(dx)>12)flip=dx<0?-1:1;
      cat.classList.add('walk');cat.classList.remove('action','lick','sleep');
    }else{
      cat.classList.remove('walk');
      var sit=cat.querySelector('.sit-layer'),act=cat.querySelector('.action-layer');
      if(idleFor>15000){cat.classList.add('action','sleep');cat.classList.remove('lick');act.style.backgroundPosition='-360px 0';}
      else if(idleFor>8000){cat.classList.add('lick');cat.classList.remove('action','sleep');}
      else{
        cat.classList.remove('action','lick','sleep');
        var frame=idle?4:Math.round((Math.max(-1,Math.min(1,-dx/340))+1)/2*7);
        sit.style.backgroundPosition=(-frame*130)+'px 0';
      }
    }
    if(soundOn&&!purrPlayFailed&&(cat.classList.contains('lick')||cat.classList.contains('sleep'))){if(purr.paused)purr.play().catch(function(){purrPlayFailed=true;});}else if(!purr.paused&&!pbtn.matches(':hover')){purr.pause();}
    var bob=state==='walk'?Math.sin(now/90)*3:0;
    var sc=innerWidth<640?0.62:1; cat.style.transform='translate('+(x-75)+'px,'+(y-40+bob)+'px) scaleX('+(flip*sc)+') scaleY('+sc+')';
    if(running) rafId=requestAnimationFrame(loop);
  }
  startLoop();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initDeskPet);
  else initDeskPet();
})();
