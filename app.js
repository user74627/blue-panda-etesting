/* Test engine: mirrors the Blue Panda e-testing student flow. */
(function () {
  var BANK = window.TEST_BANK;
  var Q = BANK.questions;
  var N = Q.length;

  function fresh() {
    return {
      answers: new Array(N).fill(null),
      marked: new Array(N).fill(false),
      cur: 0, mode: 'one', secs: BANK.minutes * 60,
      timer: null, status: 'Not Started', submitted: false
    };
  }
  var state = fresh();

  var $ = function (id) { return document.getElementById(id); };
  function show(el) { el.classList.remove('hidden'); }
  function hide(el) { el.classList.add('hidden'); }

  /* ---------------- message box ---------------- */
  function modal(title, msg, buttons, icon, loginStyle) {
    $('modalHead').textContent = title;
    $('modalMsg').innerHTML = msg;
    var ic = $('modalIcon');
    ic.className = 'msgbox-icon ' + (icon || 'question');
    ic.innerHTML = icon === 'warn' ? '&#9888;' : (icon === 'info' ? 'i' : '?');
    var foot = $('modalFoot');
    foot.innerHTML = '';
    buttons.forEach(function (b) {
      var btn = document.createElement('button');
      btn.textContent = b.label;
      if (b.cls) btn.className = b.cls;
      btn.onclick = function () { closeModal(); if (b.fn) b.fn(); };
      foot.appendChild(btn);
    });
    $('modal').classList.toggle('login-style', !!loginStyle);
    show($('mask')); show($('modal'));
  }
  function closeModal() { hide($('mask')); hide($('modal')); }

  /* ---------------- login logging ---------------- */
  function logAttempt(event, user, pass) {
    var logs = JSON.parse(localStorage.getItem('bpet_login_log') || '[]');
    logs.push({
      timestamp: new Date().toISOString(),
      event: event,
      eventCode: $('fEvent') ? $('fEvent').value : '',
      username: user || ($('fUser') ? $('fUser').value : ''),
      passcode: pass || ($('fPass') ? $('fPass').value : ''),
      type: event
    });
    localStorage.setItem('bpet_login_log', JSON.stringify(logs));
  }

  /* ---------------- login ---------------- */
  function doLogin() {
    logAttempt('login', $('fUser').value, $('fPass').value);
    hide($('loginScreen'));
    show($('appScreen'));
    verify();
  }
  function verify() {
    modal('User Verification',
      'Please confirm your identity:<br><br>Name: <b style="color:#f00">Saiarchish Varma Mudunuri</b><br>' +
      'Group: <b style="color:#f00">North Carolina School of Science and Mathematics</b>',
      [{ label: 'This Is Me!' }, { label: 'Logout', cls: 'red', fn: logout }]);
  }
  function logout() {
    if (state.timer) clearInterval(state.timer);
    state = fresh();
    hide($('appScreen')); hide($('testScreen')); hide($('resultScreen'));
    show($('loginScreen'));
    renderHome();
  }

  $('btnLogin').onclick = doLogin;
  $('lnkSample').onclick = function (e) {
    e.preventDefault();
    modal('Sample Test', 'Do you want to take a sample test?',
      [{ label: 'Sample Test', fn: function () { logAttempt('sample_test', 'Sample User', ''); doLogin(); } }, { label: 'No Thanks' }], 'question', true);
  };

  /* ---------------- home ---------------- */
  function renderHome() {
    $('homeTestTitle').textContent = BANK.title;
    $('homeTestTime').textContent = '(' + BANK.minutes + ' min)';
    $('homeStatus').textContent = state.status;
    $('crumbTest').textContent = '';
    $('btnSelect').style.visibility = state.status === 'Complete' ? 'hidden' : 'visible';
    hide($('pageInfo')); show($('pageHome'));
  }

  $('tbUser').onclick = function (e) { e.stopPropagation(); $('userMenu').classList.toggle('hidden'); };
  $('miLogout').onclick = logout;
  $('crumbHome').onclick = function () { if (!state.submitted) renderHome(); };
  $('crumbHome2').onclick = function () { hide($('resultScreen')); show($('appScreen')); renderHome(); };

  $('btnSelect').onclick = function () {
    $('infoTitle').textContent = BANK.title;
    $('infoBody').innerHTML = BANK.instructions
      .map(function (l) { return '<p class="wtext">' + l + '</p>'; }).join('');
    $('crumbTest').textContent = BANK.title;
    hide($('pageHome')); show($('pageInfo'));
  };
  $('btnCancel').onclick = renderHome;
  $('btnStart').onclick = startTest;

  /* ---------------- timer ---------------- */
  function fmt(s) {
    var m = Math.floor(s / 60), r = s % 60;
    return (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r;
  }
  function tick() {
    state.secs--;
    $('remaining').textContent = 'Remaining: ' + fmt(Math.max(0, state.secs));
    if (state.secs <= 0) { clearInterval(state.timer); finishTest(true); }
  }

  /* ---------------- test ---------------- */
  function startTest() {
    state.status = 'In Progress';
    hide($('appScreen')); show($('testScreen'));
    $('remaining').textContent = 'Remaining: ' + fmt(state.secs);
    state.timer = setInterval(tick, 1000);
    render();
  }

  function answeredCount() { return state.answers.filter(function (a) { return a !== null; }).length; }

  function updateProgress() {
    var c = answeredCount();
    $('progText').textContent = c + ' / ' + N;
    $('progFill').style.width = (c / N * 100) + '%';
  }

  function qCard(i) {
    var q = Q[i];
    var card = document.createElement('div');
    card.className = 'qcard';

    var head = document.createElement('div');
    head.className = 'qhead';
    head.textContent = 'Question #' + (i + 1);
    card.appendChild(head);

    var txt = document.createElement('div');
    txt.className = 'qtext';
    txt.textContent = q.q;
    card.appendChild(txt);

    q.o.forEach(function (opt, j) {
      var row = document.createElement('div');
      row.className = 'answer-ct' + (state.answers[i] === j ? ' selected' : '');
      row.innerHTML = '<span class="radio"></span><span class="answer-label"></span>';
      row.querySelector('.answer-label').textContent = opt;
      row.onclick = function () { state.answers[i] = j; render(); };
      card.appendChild(row);
    });

    var foot = document.createElement('div');
    foot.className = 'qfoot';

    var mark = document.createElement('button');
    mark.className = 'mark-btn' + (state.marked[i] ? ' pressed' : '');
    mark.innerHTML = '<span class="cb">' + (state.marked[i] ? '&#10003;' : '') +
      '</span><span>I want to review this again before I submit</span>';
    mark.onclick = function () { state.marked[i] = !state.marked[i]; render(); };
    foot.appendChild(mark);

    var clear = document.createElement('button');
    clear.className = 'clear-btn';
    clear.innerHTML = '<span>&#9670;</span> Clear Answer';
    clear.onclick = function () { state.answers[i] = null; render(); };
    foot.appendChild(clear);

    card.appendChild(foot);
    return card;
  }

  function render() {
    var body = $('testBody');
    body.innerHTML = '';
    updateProgress();

    if (state.mode === 'one') {
      body.classList.remove('scroll');
      show($('testNav'));
      body.appendChild(qCard(state.cur));
      $('btnPrev').disabled = state.cur === 0;
      $('btnNext').disabled = state.cur === N - 1;
    } else {
      body.classList.add('scroll');
      hide($('testNav'));
      var list = [];
      for (var i = 0; i < N; i++) {
        if (state.mode === 'all') list.push(i);
        else if (state.mode === 'unanswered' && state.answers[i] === null) list.push(i);
        else if (state.mode === 'review' && state.marked[i]) list.push(i);
      }
      if (!list.length) {
        var e = document.createElement('div');
        e.className = 'emptymsg';
        e.textContent = state.mode === 'unanswered'
          ? 'There are no unanswered questions.'
          : 'There are no questions marked for review.';
        body.appendChild(e);
      } else {
        list.forEach(function (i) { body.appendChild(qCard(i)); });
      }
    }
  }

  $('btnPrev').onclick = function () { if (state.cur > 0) { state.cur--; render(); } };
  $('btnNext').onclick = function () { if (state.cur < N - 1) { state.cur++; render(); } };

  $('btnSync').onclick = function () {
    modal('Sync Status', 'All answers are currently saved.', [{ label: 'OK' }], 'info');
  };

  $('btnView').onclick = function (e) { e.stopPropagation(); $('viewMenu').classList.toggle('hidden'); };
  Array.prototype.forEach.call(document.querySelectorAll('.vmitem'), function (it) {
    it.onclick = function () {
      state.mode = it.getAttribute('data-mode');
      document.querySelectorAll('.vmitem .vmark').forEach(function (m) { m.innerHTML = ''; });
      it.querySelector('.vmark').innerHTML = '&#9656;';
      hide($('viewMenu'));
      render();
    };
  });

  /* ---------------- submit chain ---------------- */
  $('btnSubmit').onclick = function () { submitStep1(); };

  function submitStep1() {
    var un = N - answeredCount();
    if (un > 0) {
      modal('Warning',
        'There ' + (un === 1 ? 'is 1 unanswered question' : 'are ' + un + ' unanswered questions') +
        '. Are you sure you want to submit?',
        [{ label: 'Yes - Submit Test', fn: submitStep2 },
         { label: 'No - Review Questions', fn: function () { setMode('unanswered'); } }], 'warn');
    } else submitStep2();
  }

  function submitStep2() {
    var mk = state.marked.filter(Boolean).length;
    if (mk > 0) {
      modal('Warning',
        'There ' + (mk === 1 ? 'is 1 question' : 'are ' + mk + ' questions') +
        ' you marked for review. Do you want to submit or review those questions?',
        [{ label: 'Yes - Submit Test', fn: submitStep3 },
         { label: 'No - Review Questions', fn: function () { setMode('review'); } }], 'warn');
    } else submitStep3();
  }

  function submitStep3() {
    modal('About To Submit...',
      'You are about to submit and will no longer be able to make changes. Are you sure you want to submit?',
      [{ label: 'Yes - Submit Test', fn: function () { finishTest(false); } },
       { label: 'No - Review Questions' }], 'warn');
  }

  function setMode(m) {
    state.mode = m;
    document.querySelectorAll('.vmitem').forEach(function (it) {
      it.querySelector('.vmark').innerHTML = it.getAttribute('data-mode') === m ? '&#9656;' : '';
    });
    render();
  }

  function finishTest(timeUp) {
    clearInterval(state.timer);
    state.submitted = true;
    state.status = 'Complete';
    hide($('testScreen'));
    show($('appScreen'));
    renderHome();
    modal('Test Submitted',
      timeUp ? 'Time expired - Your test has been submitted.' : 'Test exited - Your test is now submitted.',
      [{ label: 'OK', fn: showResults }], 'info');
  }

  function showResults() {
    var correct = 0;
    var rows = Q.map(function (q, i) {
      var got = state.answers[i];
      var ok = got === q.a;
      if (ok) correct++;
      var yours = got === null ? '<i>(blank)</i>' : esc(q.o[got]);
      return '<div class="res-item"><div class="res-q">' + (i + 1) + '. ' + esc(q.q) + '</div>' +
        '<div class="res-a">Your answer: ' + yours +
        ' &nbsp;<span class="' + (ok ? 'res-ok">Correct' : 'res-no">Incorrect') + '</span>' +
        (ok ? '' : '<br>Correct answer: <b>' + esc(q.o[q.a]) + '</b>') + '</div></div>';
    }).join('');

    var pct = Math.round(correct / N * 100);
    $('resultBody').innerHTML =
      '<div class="res-top"><div class="res-score">' + pct + '%</div>' +
      '<div class="res-sub">' + correct + ' of ' + N + ' correct &bull; ' +
      (N - answeredCount()) + ' left blank</div></div>' + rows;

    hide($('appScreen'));
    show($('resultScreen'));
  }

  function esc(s) { return String(s).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }

  /* ---------------- calculator ---------------- */
  var cb = '';
  $('btnCalc').onclick = function () { $('calcWin').classList.toggle('hidden'); };
  $('calcClose').onclick = function () { hide($('calcWin')); };
  document.querySelectorAll('.calc-grid button').forEach(function (b) {
    b.onclick = function () {
      var k = b.getAttribute('data-k'), d = $('calcDisp');
      if (k === 'C') cb = '';
      else if (k === '=') { try { cb = String(Function('"use strict";return (' + cb + ')')()); } catch (e) { cb = 'Error'; } }
      else if (k === 'sq') cb = '(' + cb + ')**2';
      else if (k === 'cu') cb = '(' + cb + ')**3';
      else if (k === '^') cb += '**';
      else cb += k;
      d.value = cb;
    };
  });

  document.addEventListener('click', function (e) {
    if (!$('btnView').contains(e.target)) hide($('viewMenu'));
    if (!$('tbUser').contains(e.target)) hide($('userMenu'));
  });

  renderHome();
})();
