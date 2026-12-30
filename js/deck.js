(function () {
  'use strict';

  var STAGE_W = 1920;
  var STAGE_H = 1080;
  var VIDEO_RECT = { x: 1254, y: 76, w: 522, h: 928 };
  var WIDE_RECT = { x: 736, y: 247, w: 1040, h: 585 }; // 16:9 橫式作品
  var MOUNT_TIMEOUT_MS = 6000;
  var SCENE_TRANSITION_MS = 1800;
  var TEXT_FADE_OUT_MS = 300;
  var TEXT_FADE_IN_MS = 760;
  var TEXT_ENTER_AT_MS = SCENE_TRANSITION_MS - TEXT_FADE_IN_MS; // 1340ms，鏡頭快到位時淡入
  var CURSOR_IDLE_MS = 3000;

  var rootEl = document.documentElement;
  var deckRootEl = document.getElementById('deck-root');
  var stageEl = document.getElementById('stage');
  var pagesEl = document.getElementById('pages');
  var canvasEl = document.getElementById('scene-canvas');

  var deckData = window.DECK || {
    cover: {
      title: '聖夜',
      subtitle: '四張會動的賀卡',
      course: '全球公民素養・藝術創新組',
      members: ['【組員一】', '【組員二】', '【組員三】', '【組員四】']
    },
    labels: { concept: '創作理念' },
    works: []
  };

  // 解析 ?still（兼容 ?still#2 與 #2?still）
  function detectStillMode() {
    var searchParams = new URLSearchParams(window.location.search);
    if (searchParams.has('still')) return true;
    var hash = window.location.hash || '';
    var qIdx = hash.indexOf('?');
    if (qIdx >= 0) {
      var hashParams = new URLSearchParams(hash.slice(qIdx + 1));
      if (hashParams.has('still')) return true;
    }
    return false;
  }

  var isStill = detectStillMode();
  var reducedMotionMql = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : null;
  var isReducedMotion = reducedMotionMql ? reducedMotionMql.matches : false;

  if (isStill) {
    rootEl.classList.add('is-still');
  }
  if (isReducedMotion) {
    rootEl.classList.add('is-reduced-motion');
  }
  if (reducedMotionMql && typeof reducedMotionMql.addEventListener === 'function') {
    reducedMotionMql.addEventListener('change', function (e) {
      isReducedMotion = e.matches;
      rootEl.classList.toggle('is-reduced-motion', isReducedMotion);
    });
  }

  // 建立頁面清單：索引 0 為首頁，其後依序為每件作品
  var pages = [];
  pages.push({
    type: 'cover',
    scenePage: 'cover',
    data: deckData.cover || {}
  });
  var works = Array.isArray(deckData.works) ? deckData.works : [];
  for (var i = 0; i < works.length; i++) {
    if (works[i].skip) continue;
    pages.push({
      type: 'work',
      scenePage: 'work',
      layout: works[i].wide ? 'landscape' : 'portrait',
      workIndex: i,
      data: works[i]
    });
  }

  // 文字頁（創作理念、創作過程、反思）與結尾頁
  (Array.isArray(deckData.texts) ? deckData.texts : []).forEach(function (t) {
    if (!t.skip) pages.push({ type: 'text', scenePage: 'work', layout: 'none', data: t });
  });
  if (deckData.ending && !deckData.ending.skip) {
    pages.push({ type: 'cover', scenePage: 'cover', data: deckData.ending });
  }

  function addText(parent, tag, cls, text) {
    var el = document.createElement(tag);
    el.className = cls;
    el.textContent = text || '';
    parent.appendChild(el);
    return el;
  }

  // 照 PPT 座標擺的整頁：向量裝飾與文字框
  function buildSlidePage(section, data) {
    section.classList.add('slide-page');
    section.appendChild(window.slideOrnaments(data.line));
    addText(section, 'h2', data.line === 'end' ? 'slide-thanks' : 'sr-only', data.title);
    data.items.forEach(function (it) {
      var box = document.createElement(it.image ? 'img' : 'div');
      box.className = it.image ? 'slide-image' : 'slide-box';
      box.style.left = it.box[0] + 'px';
      box.style.top = it.box[1] - (it.image || it.mid ? 0 : 5) + 'px'; // 瀏覽器的字比 PowerPoint 低 5px
      box.style.width = it.box[2] + 'px';
      box.style.height = it.box[3] + 'px';
      if (it.image) {
        box.src = it.image;
        box.alt = '';
      } else {
        box.style.padding = it.pad.join('px ') + 'px';
        if (it.mid) box.style.justifyContent = 'center';
        it.lines.forEach(function (l) {
          var p = document.createElement('p');
          p.textContent = l.t || '\u00a0';
          p.style.cssText = 'font:' + (l.bold ? 700 : /Light/.test(l.font) ? 300 : 400) + ' ' + l.size + 'px/' + (l.lh * 1.33).toFixed(3) + ' "' + l.font + '","Microsoft JhengHei",sans-serif;letter-spacing:' + (l.spacing || 0) + 'px;text-align:' + l.align + ';color:' + (l.color || '#EFE7D6');
          box.appendChild(p);
        });
      }
      section.appendChild(box);
    });
  }

  function buildTextPage(section, data) {
    if (data.slide) return buildSlidePage(section, data);
    addText(section, 'h2', 'text-title', data.title);
    if (data.lead) addText(section, 'p', 'text-lead', data.lead);
    var row = document.createElement('div');
    row.className = 'text-columns';
    (data.columns || []).forEach(function (c) {
      var col = document.createElement('div');
      col.className = 'text-column';
      if (c.image) {
        var img = document.createElement('img');
        img.className = 'text-image';
        img.src = c.image;
        img.alt = '';
        col.appendChild(img);
      }
      addText(col, 'h3', 'text-head', c.head);
      if (c.by) addText(col, 'p', 'text-by', c.by);
      addText(col, 'p', 'text-body', c.body);
      row.appendChild(col);
    });
    section.appendChild(row);
  }

  // 建立 DOM
  function createSvgPlayIcon() {
    var ns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('class', 'video-play-svg');
    svg.setAttribute('viewBox', '0 0 96 96');
    svg.setAttribute('aria-hidden', 'true');

    var circle = document.createElementNS(ns, 'circle');
    circle.setAttribute('cx', '48');
    circle.setAttribute('cy', '48');
    circle.setAttribute('r', '40');
    circle.setAttribute('fill', 'rgba(16, 15, 14, 0.64)');
    circle.setAttribute('stroke', '#EBD3A0');
    circle.setAttribute('stroke-width', '1.5');
    svg.appendChild(circle);

    var tri = document.createElementNS(ns, 'polygon');
    tri.setAttribute('points', '41,33 65,48 41,63');
    tri.setAttribute('fill', 'rgba(235, 211, 160, 0.16)');
    tri.setAttribute('stroke', '#EBD3A0');
    tri.setAttribute('stroke-width', '1.8');
    tri.setAttribute('stroke-linejoin', 'miter');
    svg.appendChild(tri);

    return svg;
  }

  function buildPages() {
    pagesEl.innerHTML = '';
    var conceptLabelDefault = (deckData.labels && deckData.labels.concept) || '創作理念';

    pages.forEach(function (page, idx) {
      var section = document.createElement('section');
      section.className = 'page page-' + page.type;
      section.setAttribute('data-page-index', String(idx));
      section.setAttribute('data-page-type', page.type);
      section.setAttribute('aria-hidden', 'true');

      if (page.type === 'cover') {
        var course = document.createElement('p');
        course.className = 'cover-course';
        course.textContent = page.data.course || '';
        section.appendChild(course);

        var h1 = document.createElement('h1');
        h1.className = 'cover-title sr-only-until-fallback';
        h1.textContent = page.data.title || '聖夜';
        section.appendChild(h1);

        var subtitle = document.createElement('p');
        subtitle.className = 'cover-subtitle';
        subtitle.textContent = page.data.subtitle || '';
        section.appendChild(subtitle);

        var ul = document.createElement('ul');
        ul.className = 'cover-members';
        var members = Array.isArray(page.data.members) ? page.data.members : [];
        members.forEach(function (name) {
          var li = document.createElement('li');
          li.textContent = name;
          ul.appendChild(li);
        });
        section.appendChild(ul);
      } else if (page.type === 'text') {
        buildTextPage(section, page.data);
      } else {
        if (page.layout === 'landscape') section.classList.add('is-wide');
        var textCol = document.createElement('div');
        textCol.className = 'work-text';

        var titleEl = document.createElement('h2');
        titleEl.className = 'work-title';
        titleEl.textContent = page.data.title || '';
        textCol.appendChild(titleEl);

        var authorEl = document.createElement('p');
        authorEl.className = 'work-author';
        authorEl.textContent = page.data.author || '';
        textCol.appendChild(authorEl);

        var divider = document.createElement('div');
        divider.className = 'work-divider';
        divider.setAttribute('aria-hidden', 'true');
        textCol.appendChild(divider);

        var labelEl = document.createElement('h3');
        labelEl.className = 'work-concept-label';
        labelEl.textContent = page.data.conceptLabel || conceptLabelDefault;
        textCol.appendChild(labelEl);

        var conceptEl = document.createElement('p');
        conceptEl.className = 'work-concept-body';
        conceptEl.textContent = page.data.concept || '';
        textCol.appendChild(conceptEl);

        section.appendChild(textCol);

        // 靜態卡片：動起來之前的那張圖
        if (page.data.still) {
          section.classList.add('has-still');
          var fig = document.createElement('figure');
          fig.className = 'work-still';
          var pic = document.createElement('img');
          pic.src = page.data.still;
          pic.alt = '';
          fig.appendChild(pic);
          addText(fig, 'figcaption', 'work-still-label', (deckData.labels && deckData.labels.still) || '靜態卡片');
          section.appendChild(fig);
        }

        var videoFrame = document.createElement('div');
        videoFrame.className = 'work-video-frame';
        videoFrame.setAttribute('data-video-frame', String(idx));

        // 影片還沒收到：只放留位文字，翻頁時直接略過播放
        if (!page.data.video) {
          videoFrame.classList.add('is-empty');
          addText(videoFrame, 'p', 'video-empty', page.data.videoNote || '【影片】');
          section.appendChild(videoFrame);
          page.el = section;
          pagesEl.appendChild(section);
          return;
        }

        var video = document.createElement('video');
        video.className = 'work-video';
        video.src = page.data.video || '';
        if (page.data.poster) {
          video.poster = page.data.poster;
        }
        video.preload = 'auto';
        video.playsInline = true;
        video.muted = false;
        video.loop = false;
        video.controls = false;
        videoFrame.appendChild(video);

        var playIndicator = document.createElement('div');
        playIndicator.className = 'video-play-indicator';
        playIndicator.appendChild(createSvgPlayIcon());
        videoFrame.appendChild(playIndicator);

        var progress = document.createElement('div');
        progress.className = 'video-progress';
        var progressBar = document.createElement('div');
        progressBar.className = 'video-progress-bar';
        progress.appendChild(progressBar);
        videoFrame.appendChild(progress);

        section.appendChild(videoFrame);

        page.videoFrame = videoFrame;
        page.video = video;
        page.progressBar = progressBar;
        page.hasPlayed = false;

        bindVideoEvents(page);
      }

      page.el = section;
      pagesEl.appendChild(section);
    });
  }

  // 解析網址 #1、#2…
  function parseHashIndex() {
    var raw = (window.location.hash || '').replace(/^#/, '');
    var qIdx = raw.indexOf('?');
    if (qIdx >= 0) {
      raw = raw.slice(0, qIdx);
    }
    var num = parseInt(raw, 10);
    if (!isNaN(num) && num >= 1 && num <= pages.length) {
      return num - 1;
    }
    return 0;
  }

  function syncHash(idx) {
    var targetHash = '#' + String(idx + 1);
    var currentHash = window.location.hash.split('?')[0];
    if (currentHash === targetHash) return;
    try {
      window.history.replaceState(null, '', window.location.search + targetHash);
    } catch (_err) {
      window.location.hash = targetHash;
    }
  }

  // 舞台等比縮放（contain）並置中
  var stageScale = 1;
  var stageOffsetX = 0;
  var stageOffsetY = 0;

  function updateStageLayout() {
    var vw = window.innerWidth || STAGE_W;
    var vh = window.innerHeight || STAGE_H;
    stageScale = Math.min(vw / STAGE_W, vh / STAGE_H);
    stageOffsetX = (vw - STAGE_W * stageScale) / 2;
    stageOffsetY = (vh - STAGE_H * stageScale) / 2;
    stageEl.style.transform =
      'translate3d(' + stageOffsetX + 'px, ' + stageOffsetY + 'px, 0) scale(' + stageScale + ')';
  }

  // 3D 場景控制器與保底狀態
  var sceneCtrl = null;
  var isFallback = false;
  var mountSettled = false;
  var mountTimerId = null;
  var lastNotifiedPlaying = null;

  function notifyScenePlaying(playing) {
    if (!sceneCtrl || typeof sceneCtrl.setPlaying !== 'function') return;
    var next = Boolean(playing);
    if (lastNotifiedPlaying === next) return;
    lastNotifiedPlaying = next;
    try {
      sceneCtrl.setPlaying(next);
    } catch (_err) {
      // 忽略場景錯誤，不影響影片播放
    }
  }

  // 星星每頁停的位置（舞台 px）：down 沿金框滑下、left／right 在橫線上
  function starRest(page) {
    if (!page || page.scenePage === 'cover') return { x: 1040, y: 355 };
    var onLine = sceneCtrl && typeof sceneCtrl.trackRest === 'function' && sceneCtrl.trackRest(lineOf(page));
    if (onLine) return { x: onLine[0], y: onLine[1] };
    if (page.layout === 'none') return { x: 1764, y: 59 };
    var r = page.layout === 'landscape' ? WIDE_RECT : VIDEO_RECT;
    var where = page.data.star || 'right';
    if (where === 'down') return { x: r.x - 36, y: Math.round(r.y + r.h * (page.data.starAt || 0.8)) };
    return { x: where === 'left' ? 300 : r.x - 143, y: r.y - 17 };
  }

  // 每頁一條自己的光邊（content.js 的 line），星星只在線上滑
  function lineOf(page) {
    if (!page || page.scenePage === 'cover') return 'down';
    return page.data.line || (page.layout === 'none' ? 'top' : page.layout === 'landscape' ? 'across' : 'down');
  }

  function applyStar(page, instant) {
    if (!sceneCtrl || typeof sceneCtrl.setTrack !== 'function') return;
    sceneCtrl.setTrack(lineOf(page), Boolean(instant));
  }

  // 作品跟著星星走：星星向下，作品由下往上；向左就向左進來；向右就向右進來
  function setSlide(fromPage, toPage) {
    var a = starRest(fromPage);
    var b = starRest(toPage);
    var dx = b.x - a.x;
    var dy = b.y - a.y;
    var x = 0;
    var y = 0;
    if (toPage.data.slide) dx = dy = 0;
    if (Math.abs(dx) > Math.abs(dy)) x = dx > 0 ? -460 : 460;
    else if (dy !== 0) y = dy > 0 ? 340 : -340;
    toPage.el.style.setProperty('--in-x', x + 'px');
    toPage.el.style.setProperty('--in-y', y + 'px');
    fromPage.el.style.setProperty('--out-x', -x * 0.3 + 'px');
    fromPage.el.style.setProperty('--out-y', -y * 0.3 + 'px');
  }

  function applyLayout(page) {
    if (!page || !page.layout) return;
    rootEl.setAttribute('data-layout', page.layout);
    if (sceneCtrl && typeof sceneCtrl.setLayout === 'function') {
      sceneCtrl.setLayout(page.layout);
    }
  }

  function activateFallback() {
    if (isFallback) return;
    isFallback = true;
    mountSettled = true;
    if (mountTimerId !== null) {
      clearTimeout(mountTimerId);
      mountTimerId = null;
    }
    rootEl.classList.add('is-fallback');
    rootEl.setAttribute('data-scene-page', pages[currentIndex].scenePage);
  }

  // 影片控制與進度條（僅動 transform）
  var progressRafId = null;

  function updateProgressBar(page) {
    if (!page || !page.video || !page.progressBar) return;
    var dur = page.video.duration;
    var ratio = dur && isFinite(dur) && dur > 0 ? Math.min(1, Math.max(0, page.video.currentTime / dur)) : 0;
    page.progressBar.style.transform = 'scaleX(' + ratio + ')';
  }

  function stopProgressLoop() {
    if (progressRafId !== null) {
      cancelAnimationFrame(progressRafId);
      progressRafId = null;
    }
  }

  function startProgressLoop(page) {
    stopProgressLoop();
    function tick() {
      if (!page || !page.video || page.video.paused || page.video.ended) {
        updateProgressBar(page);
        progressRafId = null;
        return;
      }
      updateProgressBar(page);
      progressRafId = requestAnimationFrame(tick);
    }
    progressRafId = requestAnimationFrame(tick);
  }

  function bindVideoEvents(page) {
    var video = page.video;
    var frame = page.videoFrame;

    frame.addEventListener('click', function (e) {
      if (e.button !== 0) return;
      e.stopPropagation();
      if (isTransitioning) {
        finishTransitionImmediately();
      }
      if (pages[currentIndex] !== page) return;
      toggleVideoPlayPause(page);
    });

    video.addEventListener('play', function () {
      if (pages[currentIndex] !== page) return;
      page.hasPlayed = true;
      frame.classList.add('is-playing');
      notifyScenePlaying(true);
      startProgressLoop(page);
    });

    video.addEventListener('pause', function () {
      frame.classList.remove('is-playing');
      stopProgressLoop();
      updateProgressBar(page);
      if (pages[currentIndex] === page) {
        notifyScenePlaying(false);
      }
    });

    video.addEventListener('ended', function () {
      // 播完停在最後一幀，不循環、不跳回首幀
      frame.classList.remove('is-playing');
      stopProgressLoop();
      if (page.progressBar) {
        page.progressBar.style.transform = 'scaleX(1)';
      }
      if (pages[currentIndex] === page) {
        notifyScenePlaying(false);
      }
    });
  }

  function playVideo(page, fromStart) {
    if (!page || !page.video) return;
    var video = page.video;
    if (fromStart || video.ended) {
      try {
        video.currentTime = 0;
      } catch (_err) {
        // 影片尚未載入 metadata 時忽略
      }
    }
    video.muted = false;
    page.hasPlayed = true;
    var playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(function () {
        // 避免瀏覽器策略阻擋時產生未處理的 Promise 錯誤
      });
    }
  }

  function toggleVideoPlayPause(page) {
    if (!page || !page.video) return;
    var video = page.video;
    if (video.paused || video.ended) {
      playVideo(page, video.ended);
    } else {
      video.pause();
    }
  }

  function resetWorkVideo(page) {
    if (!page || !page.video) return;
    var video = page.video;
    stopProgressLoop();
    if (!video.paused) {
      video.pause();
    }
    try {
      video.currentTime = 0;
    } catch (_err) {
      // ignore if media not ready
    }
    page.hasPlayed = false;
    if (page.videoFrame) {
      page.videoFrame.classList.remove('is-playing');
    }
    if (page.progressBar) {
      page.progressBar.style.transform = 'scaleX(0)';
    }
    notifyScenePlaying(false);
  }

  // 頁面狀態與過場控制
  var currentIndex = 0;
  var isTransitioning = false;
  var transitionToken = 0;
  var activeTimers = [];

  function clearTransitionTimers() {
    while (activeTimers.length > 0) {
      clearTimeout(activeTimers.pop());
    }
  }

  function scheduleTransitionTimer(fn, ms) {
    var id = setTimeout(function () {
      var idx = activeTimers.indexOf(id);
      if (idx >= 0) activeTimers.splice(idx, 1);
      fn();
    }, ms);
    activeTimers.push(id);
    return id;
  }

  function clearPageClasses(el) {
    el.style.transform = '';
    el.classList.remove('is-active', 'is-leaving', 'is-entering-prepare', 'is-entering', 'is-instant');
  }

  function settlePageDom(targetIdx) {
    pages.forEach(function (p, idx) {
      clearPageClasses(p.el);
      if (idx === targetIdx) {
        p.el.classList.add('is-active', 'is-instant');
        p.el.setAttribute('aria-hidden', 'false');
      } else {
        p.el.setAttribute('aria-hidden', 'true');
      }
    });
    rootEl.setAttribute('data-scene-page', pages[targetIdx].scenePage);
    applyLayout(pages[targetIdx]);
    applyStar(pages[targetIdx], true);
  }

  function finishTransitionImmediately() {
    if (!isTransitioning) return;
    transitionToken++;
    clearTransitionTimers();
    if (sceneCtrl && typeof sceneCtrl.finish === 'function') {
      try {
        sceneCtrl.finish();
      } catch (_err) {
        // ignore
      }
    }
    isTransitioning = false;
    settlePageDom(currentIndex);
    // 強制重排，確保緊接著的下一次過場從乾淨狀態開始
    void stageEl.offsetWidth;
  }

  function goToPage(targetIdx, options) {
    var opts = options || {};
    if (targetIdx < 0 || targetIdx >= pages.length) return;

    if (isTransitioning) {
      finishTransitionImmediately();
    }

    var fromIdx = currentIndex;
    if (targetIdx === fromIdx && !opts.force) {
      return;
    }

    var fromPage = pages[fromIdx];
    var toPage = pages[targetIdx];

    // 離開作品頁時暫停影片並回到開頭
    if (fromPage && fromPage.type === 'work' && fromIdx !== targetIdx) {
      resetWorkVideo(fromPage);
    }

    currentIndex = targetIdx;
    syncHash(targetIdx);
    rootEl.setAttribute('data-scene-page', toPage.scenePage);

    var instant = Boolean(opts.instant || Math.abs(targetIdx - fromIdx) > 1 || isStill || isReducedMotion);

    if (instant) {
      isTransitioning = false;
      clearTransitionTimers();
      if (sceneCtrl && typeof sceneCtrl.goTo === 'function') {
        try {
          var pInstant = sceneCtrl.goTo(toPage.scenePage, { instant: true });
          if (pInstant && typeof pInstant.catch === 'function') {
            pInstant.catch(function () {});
          }
        } catch (_err) {
          // ignore
        }
      }
      settlePageDom(targetIdx);
      return;
    }

    // 動態過場：舊文字 300ms 淡出，鏡頭快到位時新文字 460ms 淡入 + 14px 位移
    var myToken = ++transitionToken;
    isTransitioning = true;
    clearTransitionTimers();

    // 清理非參與頁面
    pages.forEach(function (p, idx) {
      if (idx !== fromIdx && idx !== targetIdx) {
        clearPageClasses(p.el);
        p.el.setAttribute('aria-hidden', 'true');
      }
    });

    if (sceneCtrl && sceneCtrl.setTrack && Math.min(fromIdx, targetIdx) >= 1 &&
        toPage.scenePage === 'work' && fromPage.scenePage === 'work' && Math.abs(targetIdx - fromIdx) === 1) {
      applyLayout(toPage);
      [fromPage, toPage].forEach(function (p) {
        clearPageClasses(p.el);
        p.el.classList.add('is-active', 'is-instant');
        p.el.setAttribute('aria-hidden', String(p === fromPage));
      });
      sceneCtrl.setTrack(lineOf(toPage), false, function (ax, ay, bx, by) {
        if (myToken !== transitionToken) return;
        fromPage.el.style.transform = 'translate3d(' + ax + 'px,' + ay + 'px,0)';
        toPage.el.style.transform = 'translate3d(' + bx + 'px,' + by + 'px,0)';
      }, function () {
        if (myToken !== transitionToken) return;
        clearPageClasses(fromPage.el);
        toPage.el.style.transform = '';
        isTransitioning = false;
      });
      return;
    }
    setSlide(fromPage, toPage);
    applyStar(toPage, false);

    // 1. 舊文字 300ms 淡出
    if (fromPage && fromIdx !== targetIdx) {
      clearPageClasses(fromPage.el);
      fromPage.el.classList.add('is-active', 'is-instant');
      void fromPage.el.offsetWidth;
      fromPage.el.classList.remove('is-active', 'is-instant');
      fromPage.el.classList.add('is-leaving');
      fromPage.el.setAttribute('aria-hidden', 'true');

      scheduleTransitionTimer(function () {
        if (myToken !== transitionToken) return;
        clearPageClasses(fromPage.el);
      }, TEXT_FADE_OUT_MS + 30);
    }

    // 2. 預備新文字起始狀態（透明 + 向下 14px）
    clearPageClasses(toPage.el);
    toPage.el.classList.add('is-entering-prepare');
    toPage.el.setAttribute('aria-hidden', 'false');

    var hasSceneCameraMove = Boolean(
      sceneCtrl &&
      typeof sceneCtrl.goTo === 'function' &&
      (!fromPage || fromPage.scenePage !== toPage.scenePage)
    );

    var enterStarted = false;
    function beginTextEnter() {
      if (enterStarted || myToken !== transitionToken) return;
      enterStarted = true;
      applyLayout(toPage);
      void toPage.el.offsetWidth;
      toPage.el.classList.remove('is-entering-prepare');
      toPage.el.classList.add('is-entering');

      scheduleTransitionTimer(function () {
        if (myToken !== transitionToken) return;
        clearPageClasses(toPage.el);
        toPage.el.classList.add('is-active');
        isTransitioning = false;
      }, TEXT_FADE_IN_MS + 20);
    }

    if (hasSceneCameraMove) {
      var scenePromise = null;
      applyLayout(toPage);
      try {
        scenePromise = sceneCtrl.goTo(toPage.scenePage, { instant: false });
      } catch (_err) {
        scenePromise = null;
      }
      // 鏡頭 1800ms 過場，快到位時（1340ms）新文字淡入
      scheduleTransitionTimer(beginTextEnter, TEXT_ENTER_AT_MS);
      if (scenePromise && typeof scenePromise.then === 'function') {
        scenePromise.then(
          function () {
            if (myToken !== transitionToken) return;
            beginTextEnter();
          },
          function () {
            if (myToken !== transitionToken) return;
            beginTextEnter();
          }
        );
      }
    } else {
      // 保底模式或同類型作品頁切換：舊文字淡出後隨即淡入新文字
      if (sceneCtrl && typeof sceneCtrl.goTo === 'function') {
        try {
          var pSame = sceneCtrl.goTo(toPage.scenePage, { instant: false });
          if (pSame && typeof pSame.catch === 'function') {
            pSame.catch(function () {});
          }
        } catch (_err) {
          // ignore
        }
      }
      scheduleTransitionTimer(beginTextEnter, TEXT_FADE_OUT_MS);
    }
  }

  // 操作動作
  function handleNext() {
    if (isTransitioning) {
      finishTransitionImmediately();
    }
    var page = pages[currentIndex];
    if (!page.video) {
      if (currentIndex < pages.length - 1) {
        goToPage(currentIndex + 1);
      }
      return;
    }

    // 作品頁：影片沒播過就開始播；正在播或播過了就去下一頁；最後一頁則不動
    if (!page.hasPlayed) {
      playVideo(page, false);
    } else if (currentIndex < pages.length - 1) {
      goToPage(currentIndex + 1);
    }
  }

  function handlePrev() {
    if (isTransitioning) {
      finishTransitionImmediately();
    }
    if (currentIndex > 0) {
      goToPage(currentIndex - 1);
    }
  }

  function handleSpace() {
    if (isTransitioning) {
      finishTransitionImmediately();
    }
    var page = pages[currentIndex];
    if (page.video) {
      toggleVideoPlayPause(page);
    } else {
      handleNext();
    }
  }

  function handleReplay() {
    if (isTransitioning) {
      finishTransitionImmediately();
    }
    var page = pages[currentIndex];
    if (page.video) {
      playVideo(page, true);
    }
  }

  function handleHome() {
    if (isTransitioning) {
      finishTransitionImmediately();
    }
    if (currentIndex !== 0) {
      goToPage(0);
    }
  }

  function handleFullscreen() {
    try {
      if (document.fullscreenElement) {
        var exitP = document.exitFullscreen();
        if (exitP && typeof exitP.catch === 'function') exitP.catch(function () {});
      } else if (document.documentElement.requestFullscreen) {
        var reqP = document.documentElement.requestFullscreen();
        if (reqP && typeof reqP.catch === 'function') reqP.catch(function () {});
      }
    } catch (_err) {
      // ignore
    }
  }

  // 鍵盤與滑鼠事件
  window.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    var key = e.key;
    var code = e.code;

    if (key === 'ArrowRight' || key === 'PageDown' || key === 'Enter') {
      e.preventDefault();
      handleNext();
    } else if (key === 'ArrowLeft' || key === 'PageUp') {
      e.preventDefault();
      handlePrev();
    } else if (key === ' ' || code === 'Space') {
      e.preventDefault();
      handleSpace();
    } else if (key === 'Home') {
      e.preventDefault();
      handleHome();
    } else if (key === 'r' || key === 'R') {
      e.preventDefault();
      handleReplay();
    } else if (key === 'f' || key === 'F') {
      e.preventDefault();
      handleFullscreen();
    }
  });

  // 點擊畫面空白處 -> 下一步
  deckRootEl.addEventListener('click', function (e) {
    if (e.button !== 0) return;
    if (e.target && e.target.closest && e.target.closest('.work-video-frame')) {
      return;
    }
    handleNext();
  });

  // 網址 hash 變更直達某頁
  window.addEventListener('hashchange', function () {
    var idx = parseHashIndex();
    if (idx !== currentIndex) {
      goToPage(idx, { instant: true });
    }
  });

  // 視口大小變化
  window.addEventListener('resize', function () {
    updateStageLayout();
    if (sceneCtrl && typeof sceneCtrl.resize === 'function') {
      try {
        sceneCtrl.resize();
      } catch (_err) {
        // ignore
      }
    }
  });

  // 滑鼠靜止自動隱藏指標
  var cursorTimerId = null;
  var lastMouseX = -1;
  var lastMouseY = -1;

  function resetCursorTimer() {
    rootEl.classList.remove('cursor-hidden');
    if (cursorTimerId !== null) {
      clearTimeout(cursorTimerId);
    }
    if (isStill) return;
    cursorTimerId = setTimeout(function () {
      rootEl.classList.add('cursor-hidden');
    }, CURSOR_IDLE_MS);
  }

  window.addEventListener('mousemove', function (e) {
    if (e.clientX === lastMouseX && e.clientY === lastMouseY) return;
    lastMouseX = e.clientX;
    lastMouseY = e.clientY;
    resetCursorTimer();
  }, { passive: true });

  window.addEventListener('mousedown', resetCursorTimer, { passive: true });

  // 載入並掛載 3D 場景（含 6 秒逾時與失敗保底）
  function mountScene() {
    if (mountSettled) return;

    if (!window.HolyNight || typeof window.HolyNight.mount !== 'function') {
      activateFallback();
      return;
    }

    var mountStartScenePage = pages[currentIndex].scenePage;
    var mountPromise;
    try {
      mountPromise = window.HolyNight.mount(canvasEl, {
        page: mountStartScenePage,
        layout: pages[currentIndex].layout || 'portrait',
        wideRect: WIDE_RECT,
        wideFrame: pages.find(function (p) { return p.layout === 'landscape'; })?.videoFrame,
        videoRect: {
          x: VIDEO_RECT.x,
          y: VIDEO_RECT.y,
          w: VIDEO_RECT.w,
          h: VIDEO_RECT.h
        },
        still: isStill,
        reducedMotion: isReducedMotion
      });
    } catch (_err) {
      activateFallback();
      return;
    }

    if (!mountPromise || typeof mountPromise.then !== 'function') {
      activateFallback();
      return;
    }

    mountPromise.then(
      function (ctrl) {
        if (mountSettled || isFallback) {
          // 逾時後才完成：主動釋放避免殘留資源
          if (ctrl && typeof ctrl.dispose === 'function') {
            try {
              ctrl.dispose();
            } catch (_err) {
              // ignore
            }
          }
          return;
        }
        mountSettled = true;
        if (mountTimerId !== null) {
          clearTimeout(mountTimerId);
          mountTimerId = null;
        }
        sceneCtrl = ctrl;

        // 掛載期間若使用者已換頁或改變視口，立刻同步狀態
        if (typeof sceneCtrl.resize === 'function') {
          try {
            sceneCtrl.resize();
          } catch (_err) {
            // ignore
          }
        }
        var currentPage = pages[currentIndex];
        applyLayout(currentPage);
        applyStar(currentPage, true);
        if (currentPage.scenePage !== mountStartScenePage && typeof sceneCtrl.goTo === 'function') {
          try {
            var syncP = sceneCtrl.goTo(currentPage.scenePage, { instant: true });
            if (syncP && typeof syncP.catch === 'function') syncP.catch(function () {});
          } catch (_err) {
            // ignore
          }
        }
        if (currentPage.type === 'work' && currentPage.video && !currentPage.video.paused && !currentPage.video.ended) {
          notifyScenePlaying(true);
        }
      },
      function () {
        activateFallback();
      }
    );
  }

  function loadSceneAndMount() {
    mountTimerId = setTimeout(function () {
      if (!mountSettled) {
        activateFallback();
      }
    }, MOUNT_TIMEOUT_MS);

    if (window.HolyNight && typeof window.HolyNight.mount === 'function') {
      mountScene();
      return;
    }

    var script = document.createElement('script');
    script.src = 'js/scene.js';
    script.async = false;
    script.onload = function () {
      mountScene();
    };
    script.onerror = function () {
      activateFallback();
    };
    document.body.appendChild(script);
  }

  window.addEventListener('beforeunload', function () {
    if (sceneCtrl && typeof sceneCtrl.dispose === 'function') {
      try {
        sceneCtrl.dispose();
      } catch (_err) {
        // ignore
      }
    }
  });

  // 初始化
  buildPages();
  updateStageLayout();
  currentIndex = parseHashIndex();
  settlePageDom(currentIndex);
  resetCursorTimer();
  loadSceneAndMount();

  // 提供唯讀狀態查詢供自動化驗證使用
  window.__DECK_DEBUG__ = {
    getState: function () {
      var page = pages[currentIndex];
      return {
        currentIndex: currentIndex,
        pageCount: pages.length,
        pageType: page.type,
        scenePage: page.scenePage,
        isTransitioning: isTransitioning,
        isFallback: isFallback,
        isStill: isStill,
        isReducedMotion: isReducedMotion,
        hasSceneCtrl: Boolean(sceneCtrl),
        hasPlayed: page.type === 'work' ? Boolean(page.hasPlayed) : false,
        stageScale: stageScale,
        stageOffsetX: stageOffsetX,
        stageOffsetY: stageOffsetY,
        sceneStats: sceneCtrl && typeof sceneCtrl.stats === 'function' ? sceneCtrl.stats() : null
      };
    }
  };
})();
