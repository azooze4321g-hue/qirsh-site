/* The site's only motion. Every page reads the same without it. Each scene plays once when it is reached, then rests.
   A phone that asks for less motion gets the still page: the class "motion" below is what hides anything before it plays. */
(function () {
  var F = {"feet":0,"front":1,"beanie":2,"hands_down":3,"hands_up":4,"hands_hips":5,"hands_hang":6,"eyes_open_0_0":7,"eyes_open_0_1":8,"eyes_open_1_0":9,"eyes_open_m1_0":10,"eyes_open_0_m1":11,"eyes_blink_0":12,"eyes_joy":13,"eyes_dizzy_0":14,"eyes_dizzy_2":15,"eyes_dizzy_4":16,"eyes_dizzy_6":17,"mouth_smile":18,"mouth_flat":19,"mouth_o":20,"mouth_open":21,"mouth_wavy":22,"mouth_smirk_l":23};
  var still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var root = document.documentElement;
  if (!still && 'IntersectionObserver' in window) root.classList.add('motion'); else still = true;
  var all = function (s, el) { return [].slice.call((el || document).querySelectorAll(s)); };
  var part = function (t, a, b) { return Math.min(1, Math.max(0, (t - a) / (b - a))); };
  var out = function (k) { return 1 - Math.pow(1 - k, 3); };

  function wear(coin, eyes, mouth, hands) {
    [[2, eyes], [3, mouth], [5, hands || 'hands_down']].forEach(function (p) { coin.children[p[0]].style.setProperty('--f', F[p[1]]); });
    paint(coin);
  }
  /* Samsung's browser darkens pictures on a dark phone, whatever the page says, but leaves a canvas alone. So he is drawn on one. */
  var frames = new Image();
  function paint(coin) {
    var c = coin.querySelector('canvas'); if (!c) return;
    var g = c.getContext('2d'); g.clearRect(0, 0, 64, 64);
    all('i', coin).forEach(function (i) { g.drawImage(frames, i.style.getPropertyValue('--f') * 64, 0, 64, 64, 0, 0, 64, 64); });
  }
  frames.onload = function () {
    all('.coin').forEach(function (coin) {
      var c = document.createElement('canvas'); c.width = c.height = 64;
      coin.appendChild(c); paint(coin); coin.classList.add('drawn');
    });
  };
  frames.src = '/assets/img/coin.png';
  /* Each of his 64 pixels takes a whole number of the screen's, so none comes out wider than the next. */
  function crisp() {
    all('.scene,.days').forEach(function (el) {
      el.style.removeProperty('--coin');
      var d = window.devicePixelRatio || 1, size = parseFloat(getComputedStyle(el).getPropertyValue('--coin'));
      el.style.setProperty('--coin', Math.max(1, Math.round(size * d / 64)) * 64 / d + 'px');
    });
  }
  crisp(); addEventListener('resize', crisp);
  function once(el, share, play) {
    new IntersectionObserver(function (seen, io) {
      if (seen[0].isIntersecting) { io.disconnect(); play(); }
    }, { threshold: share }).observe(el);
  }

  /* First screen: 136 for today, shoes for 349, the day is spent and tomorrow is 122, then it is morning. */
  function story(el) {
    var ar = !!el.closest('[lang=ar]'), d = ar ? 1 : -1, look = ar ? 'eyes_open_1_0' : 'eyes_open_m1_0';
    var arc = el.querySelector('.arc'), mid = el.querySelector('.mid'), tag = el.querySelector('.tag'), coin = el.querySelector('.coin');
    var sign = function (n) { return '<bdi class="money" dir="ltr"><span class="riy">\u20C1</span><span>' + n + '</span></bdi>'; };
    var today = function (n) { return (ar ? 'باقي اليوم' : 'Left today') + '<b>' + sign(n) + '</b><span>&nbsp;</span>'; };
    var night = '<svg class="moon" viewBox="0 0 24 24"><path fill="currentColor" d="M20.6 14.9A9 9 0 0 1 9.1 3.4a9 9 0 1 0 11.5 11.5z"/></svg>' +
      (ar ? 'بكره لك' : 'Yours tomorrow') + '<b>' + sign(122) + '</b>' + (ar ? 'خلصت ميزانية اليوم' : 'Today’s budget is used up');
    var shown, frame;
    function draw(t, s) {
      var drain = out(part(t, 1.9, 2.6)), fill = out(part(t, 5, 5.8)), full = t < 5 ? 1 - drain : fill;
      arc.style.strokeDashoffset = 100 * (1 - full);
      arc.style.opacity = full < .004 ? 0 : 1;
      el.style.setProperty('--glow', t < 2.6 || t > 5 ? Math.min(1, full * 1.6) : 0);
      var html = t < 1.9 ? today(136) : t < 2.6 ? today(Math.round(136 * (1 - drain))) : t < 5 ? night : today(Math.round(122 * fill));
      if (html !== shown) { mid.innerHTML = shown = html; mid.classList.toggle('spent', html === night); }
      mid.style.opacity = t < 2.6 ? 1 : t < 5 ? Math.min(out(part(t, 2.6, 2.9)), 1 - part(t, 4.8, 5)) : out(part(t, 5, 5.25));
      var come = Math.pow(part(t, 1.1, 1.7), 2), back = out(part(t, 1.7, 2.5));
      tag.style.opacity = t < .9 || t > 2.7 ? 0 : t < 1.1 ? part(t, .9, 1.1) : 1 - part(t, 2.35, 2.7);
      tag.style.transform = 'translate(-50%,' + (-.26 * s - Math.sin(Math.PI * part(t, 1.7, 2.4)) * s * .05 + back * s * .06) + 'px) translateX(' +
        d * (t < 1.7 ? s * (1.15 - .75 * come) : s * (.4 + .14 * back)) + 'px) rotate(' + d * (-4 + back * 12) + 'deg)';
      var x = 0, y = 0, turn = 0, wide = 1;
      if (t < .9) wear(coin, t > .45 && t < .55 ? 'eyes_blink_0' : 'eyes_open_0_0', 'mouth_smile');
      else if (t < 1.7) wear(coin, look, 'mouth_o', 'hands_up');
      else if (t < 3.9) {
        wear(coin, 'eyes_dizzy_' + Math.floor(t * 5) % 4 * 2, 'mouth_wavy');
        x = -d * out(part(t, 1.7, 1.9)) * 10 * (1 - part(t, 2.6, 3.4));
        turn = Math.sin((t - 1.7) * 7) * 9 * (1 - part(t, 1.7, 3.9));
        if (t < 1.82) wide = .84;
      } else if (t < 4.9) wear(coin, 'eyes_open_0_1', 'mouth_flat');
      else if (t < 6) wear(coin, 'eyes_open_0_1', 'mouth_smile');
      else if (t < 7.1) { wear(coin, look, 'mouth_smirk_l', 'hands_hips'); if (t > 6.3 && t < 6.4 || t > 6.55 && t < 6.65) y = 2; }
      else wear(coin, 'eyes_open_0_0', 'mouth_smile');
      coin.style.transform = 'translate(' + x + '%,' + y + '%) rotate(' + turn + 'deg) scale(' + wide + ',' + (2 - wide) + ')';
    }
    function play() {
      cancelAnimationFrame(frame);
      var t0 = performance.now(), s = el.offsetWidth;
      (function step(now) { var t = Math.max(0, now - t0) / 1000; draw(t, s); if (t < 7.2) frame = requestAnimationFrame(step); })(t0);
    }
    el.at = function (t) { cancelAnimationFrame(frame); draw(t, el.offsetWidth); }; /* one still moment, for taking pictures */
    if (still) return;
    once(el, .6, play);
    coin.addEventListener('click', play);
  }
  all('.scene').forEach(story);

  if (!still) {
    all('.sum,.recap').forEach(function (el) { once(el, el.className === 'sum' ? .9 : .35, function () { el.classList.add('play'); }); });
    /* A film of the app plays once, silent, when it is reached. Its controls stay. */
    var saver = navigator.connection && navigator.connection.saveData;
    if (!saver) all('.shot video').forEach(function (v) { once(v, .6, function () { v.muted = true; var p = v.play(); if (p) p.catch(function () {}); }); });
  }

  /* The ending: the days from one 27th to the next, by the visitor's own calendar. */
  all('.wait').forEach(function (el) {
    var ar = !!el.closest('[lang=ar]'), days = el.querySelector('.days'), coin = el.querySelector('.coin');
    var asked = /[?&]day=(\d{4}-\d\d-\d\d)/.exec(location.search), now = asked ? new Date(asked[1] + 'T12:00') : new Date();
    var y = now.getFullYear(), m = now.getMonth() + (now.getDate() > 27 ? 0 : -1);
    var total = Math.round((Date.UTC(y, m + 1, 27) - Date.UTC(y, m, 27)) / 864e5);
    var gone = Math.round((Date.UTC(y, now.getMonth(), now.getDate()) - Date.UTC(y, m, 27)) / 864e5), left = total - gone, home;
    for (var i = total; i >= 0; i--) {
      var cell = document.createElement('span');
      cell.className = i === total ? 'pay' : i < gone ? 'past' : '';
      cell.textContent = i === total ? '\u20C1' : new Date(y, m, 27 + i).getDate();
      if (i === gone) home = cell;
      days.insertBefore(cell, days.firstChild);
    }
    el.querySelector('h2').textContent = ar
      ? left === 0 ? 'الراتب اليوم' : left === 1 ? 'يوم واحد للراتب' : left === 2 ? 'يومين للراتب' : left + (left < 11 ? ' أيام' : ' يوم') + ' للراتب'
      : left === 0 ? 'Payday today' : left === 1 ? '1 day to payday' : left + ' days to payday';
    el.hidden = false;
    toss(el, days, coin, function () { return home; }, left === 0, ar);
  });

  /* Pick the coin up and let go: he falls, bounces off the sides and the floor, then hops back to today. */
  function toss(area, days, coin, home, payday, ar) {
    var x = 0, y = 0, vx = 0, vy = 0, turn = 0, held = null, frame, last = 0;
    function rest() { wear(coin, payday ? 'eyes_joy' : ar ? 'eyes_open_m1_0' : 'eyes_open_1_0', payday ? 'mouth_open' : 'mouth_flat', payday ? 'hands_up' : 'hands_hips'); }
    function put() { coin.style.transform = 'translate(' + x + 'px,' + y + 'px) rotate(' + turn + 'deg)'; }
    function stand() {
      var c = home(); if (!c.offsetWidth) return;
      coin.style.left = c.offsetLeft + (c.offsetWidth - coin.offsetWidth) / 2 + 'px';
      coin.style.top = c.offsetTop + c.offsetHeight * .13 - coin.offsetHeight * .95 + 'px';
      x = y = turn = 0; put(); rest();
    }
    function walls() {
      var a = area.getBoundingClientRect(), b = days.getBoundingClientRect(), w = coin.offsetWidth;
      return { l: a.left - b.left - coin.offsetLeft - w * .1, r: a.right - b.left - coin.offsetLeft - w * .9,
        t: a.top - b.top - coin.offsetTop, b: a.bottom - b.top - coin.offsetTop - w * .95 };
    }
    function back() {
      var x0 = x, y0 = y, high = Math.min(y0, 0) - 90, t0 = performance.now();
      wear(coin, 'eyes_open_0_m1', 'mouth_smile', 'hands_up');
      (function hop(now) {
        var k = Math.min(1, Math.max(0, now - t0) / 620);
        x = x0 * (1 - k); y = (1 - k) * (1 - k) * y0 + 2 * k * (1 - k) * high; turn = 0; put();
        if (k < 1) frame = requestAnimationFrame(hop); else stand();
      })(t0);
    }
    function fall() {
      var w = walls(), t = performance.now(), quiet = 0, start = t;
      (function step(now) {
        var dt = Math.min(.032, Math.max(0, now - t) / 1000); t = now;
        vy += 2600 * dt; x += vx * dt; y += vy * dt; turn += vx * dt * .5;
        if (x < w.l) { x = w.l; vx = -vx * .7; } if (x > w.r) { x = w.r; vx = -vx * .7; }
        if (y < w.t) { y = w.t; vy = -vy * .5; }
        if (y >= w.b) { y = w.b; vy = Math.abs(vy) > 160 ? -vy * .58 : 0; vx *= .82; if (!vy) { quiet += dt; turn += (Math.round(turn / 360) * 360 - turn) * .2; } }
        wear(coin, quiet ? 'eyes_joy' : 'eyes_dizzy_' + Math.floor(now / 160) % 4 * 2, quiet ? 'mouth_open' : 'mouth_o', quiet ? 'hands_down' : 'hands_up');
        put();
        if (quiet < .45 && now - start < 6000) frame = requestAnimationFrame(step); else back();
      })(t);
    }
    coin.addEventListener('pointerdown', function (e) {
      cancelAnimationFrame(frame); coin.setPointerCapture(e.pointerId); held = { x: e.clientX - x, y: e.clientY - y }; vx = vy = 0; last = e.timeStamp;
      wear(coin, 'eyes_open_0_1', 'mouth_o', 'hands_hang'); e.preventDefault();
    });
    coin.addEventListener('pointermove', function (e) {
      if (!held) return;
      var w = walls(), nx = Math.min(w.r, Math.max(w.l, e.clientX - held.x)), ny = Math.min(w.b, Math.max(w.t, e.clientY - held.y));
      var dt = Math.max(8, e.timeStamp - last) / 1000; last = e.timeStamp;
      vx = vx * .4 + (nx - x) / dt * .6; vy = vy * .4 + (ny - y) / dt * .6; x = nx; y = ny; put();
    });
    function drop(e) {
      if (!held) return; held = null;
      if (still) return stand();
      if (e.timeStamp - last > 90) vx = vy = 0;
      vx = Math.max(-1800, Math.min(1800, vx)); vy = Math.max(-1800, Math.min(1800, vy)); fall();
    }
    coin.addEventListener('pointerup', drop); coin.addEventListener('pointercancel', drop);
    if ('ResizeObserver' in window) new ResizeObserver(function () { if (!held) { cancelAnimationFrame(frame); stand(); } }).observe(days);
    stand();
  }
})();
