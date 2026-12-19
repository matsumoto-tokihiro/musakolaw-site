---
layout: null
sitemap: false
---
/* 先頭の --- で囲まれた部分は消さないでください（電話番号を自動で埋め込むために必要です） */
/* お問い合わせフォーム：入力 → 確認 → Googleフォームへ送信 → 完了ページ */
(function () {
  var app = document.getElementById('contact-app');
  if (!app) return;
  var form = document.getElementById('contact-form');
  var stepInput = document.getElementById('step-input');
  var stepConfirm = document.getElementById('step-confirm');
  var summary = document.getElementById('f-summary');
  var sendError = document.getElementById('send-error');
  var list = document.getElementById('confirm-list');
  var btnBack = document.getElementById('btn-back');
  var btnSend = document.getElementById('btn-send');
  var agree = document.getElementById('f-agree');
  var steps = app.querySelectorAll('.form-steps li[data-step]');
  var TEL = '{{ site.office.tel }}';

  function setStep(n) {
    for (var i = 0; i < steps.length; i++) {
      if (steps[i].getAttribute('data-step') === String(n)) steps[i].setAttribute('aria-current', 'step');
      else steps[i].removeAttribute('aria-current');
    }
  }
  function scrollTop() {
    var y = app.getBoundingClientRect().top + window.pageYOffset - 20;
    window.scrollTo(0, Math.max(0, y));
  }
  function val(name) {
    var el = form.elements[name];
    if (!el) return '';
    if (el.length && !el.tagName) { // ラジオボタン
      for (var i = 0; i < el.length; i++) if (el[i].checked) return el[i].value;
      return '';
    }
    return (el.value || '').trim();
  }
  function rowOf(el) { return el.closest('.f-row') || el.closest('.f-submit'); }
  function setError(el, bad) {
    var row = rowOf(el);
    if (row) row.classList.toggle('has-error', bad);
    if (el.matches('input, select, textarea')) {
      if (bad) el.setAttribute('aria-invalid', 'true');
      else el.removeAttribute('aria-invalid');
    }
  }
  function check(el) {
    if (!el.required && !el.getAttribute('data-check')) return true;
    var v = (el.value || '').trim();
    var bad = el.required && v === '';
    if (!bad && v !== '') {
      if (el.getAttribute('data-check') === 'tel') bad = v.replace(/[^0-9０-９]/g, '').length < 10;
      if (el.getAttribute('data-check') === 'email') bad = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
    }
    setError(el, bad);
    return !bad;
  }

  form.addEventListener('input', function (e) {
    var el = e.target;
    if (rowOf(el) && rowOf(el).classList.contains('has-error')) {
      if (el === agree) setError(agree, !agree.checked);
      else check(el);
    }
  });
  form.addEventListener('change', function (e) {
    if (e.target === agree && agree.checked) setError(agree, false);
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var ok = true, first = null;
    var fields = form.querySelectorAll('input[type=text], input[type=tel], input[type=email], select, textarea');
    for (var i = 0; i < fields.length; i++) {
      if (!check(fields[i])) { ok = false; if (!first) first = fields[i]; }
    }
    if (!agree.checked) { setError(agree, true); ok = false; if (!first) first = agree; }
    else setError(agree, false);
    if (!ok) {
      summary.classList.add('show');
      summary.focus();
      return;
    }
    summary.classList.remove('show');
    buildConfirm();
    stepInput.hidden = true;
    stepConfirm.hidden = false;
    sendError.classList.remove('show');
    setStep(2);
    scrollTop();
    btnSend.focus({ preventScroll: true });
  });

  function addRow(label, value) {
    var div = document.createElement('div');
    var dt = document.createElement('dt');
    var dd = document.createElement('dd');
    dt.textContent = label;
    dd.textContent = value === '' ? '（記入なし）' : value;
    div.appendChild(dt); div.appendChild(dd);
    list.appendChild(div);
  }
  function buildConfirm() {
    list.innerHTML = '';
    addRow('お名前', val('name'));
    addRow('ふりがな', val('kana'));
    addRow('電話番号', val('tel'));
    addRow('メールアドレス', val('email'));
    addRow('ご希望の連絡方法', val('contact'));
    addRow('ご相談の分野', val('area'));
    addRow('相手方のお名前', val('other_party'));
    var d = '第1希望：' + val('date1');
    if (val('date2')) d += '\n第2希望：' + val('date2');
    if (val('date3')) d += '\n第3希望：' + val('date3');
    addRow('ご希望の相談日時', d);
    addRow('ご相談内容の概要', val('body'));
  }

  btnBack.addEventListener('click', function () {
    stepConfirm.hidden = true;
    stepInput.hidden = false;
    setStep(1);
    scrollTop();
  });

  function showSendError(msg) {
    sendError.textContent = msg;
    sendError.classList.add('show');
    sendError.focus();
    btnSend.disabled = false;
    btnSend.textContent = 'この内容で送信する';
  }

  btnSend.addEventListener('click', function () {
    var action = app.getAttribute('data-action');
    if (!action) {
      showSendError('現在、フォームは準備中のため送信できません。お手数ですが、お電話（' + TEL + '）でご予約ください。');
      return;
    }
    btnSend.disabled = true;
    btnSend.textContent = '送信しています…';

    var post = document.createElement('form');
    post.method = 'POST';
    post.action = action;
    post.target = 'gf-target';
    post.hidden = true;
    var sources = form.querySelectorAll('[data-entry]');
    for (var i = 0; i < sources.length; i++) {
      var entry = sources[i].getAttribute('data-entry');
      if (!entry) continue;
      var name = sources[i].getAttribute('name') || (sources[i].querySelector('input') || {}).name;
      var input = document.createElement('input');
      input.type = 'hidden';
      input.name = entry;
      input.value = val(name);
      post.appendChild(input);
    }
    document.body.appendChild(post);

    var frame = document.getElementById('gf-target');
    var done = false;
    var timer = setTimeout(function () {
      if (done) return;
      done = true;
      showSendError('送信を確認できませんでした。通信状況をご確認のうえ、もう一度お試しいただくか、お電話（' + TEL + '）でご予約ください。');
    }, 20000);
    frame.addEventListener('load', function () {
      if (done) return;
      done = true;
      clearTimeout(timer);
      window.location.href = app.getAttribute('data-thanks');
    });
    post.submit();
  });
})();
