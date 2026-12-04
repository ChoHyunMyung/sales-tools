(function () {
  var SALT = 'DJ7eloZ2pX/vY3XVIZ9jBw==', ITER = 600000, SITE = 'sales', CHECK = 'LonKZCsazQ9UgjJ8zMUcHHpehUf9j+kSpWfgZzPV';
  var me = document.currentScript, ENC = me.getAttribute('data-enc'), STORE = 'lock:' + SITE;
  function b2u(b) { var s = atob(b), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }
  function u2b(u) { var s = ''; for (var i = 0; i < u.length; i++) s += String.fromCharCode(u[i]); return btoa(s); }
  function importKey(raw) { return crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']); }
  function dec(key, u) { return crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.slice(0, 12) }, key, u.slice(12)); }
  function derive(pw) {
    return crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveBits'])
      .then(function (k) { return crypto.subtle.deriveBits({ name: 'PBKDF2', salt: b2u(SALT), iterations: ITER, hash: 'SHA-256' }, k, 256); })
      .then(function (bits) { return new Uint8Array(bits); });
  }
  function saved() { try { return localStorage.getItem(STORE) || sessionStorage.getItem(STORE); } catch (e) { return null; } }
  function save(v) { try { localStorage.setItem(STORE, v); } catch (e) { try { sessionStorage.setItem(STORE, v); } catch (e2) {} } }
  function forget() { try { localStorage.removeItem(STORE); sessionStorage.removeItem(STORE); } catch (e) {} }
  function show(key) {
    return fetch(ENC, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error('파일을 불러오지 못했습니다.'); return r.arrayBuffer(); })
      .then(function (buf) { return dec(key, new Uint8Array(buf)); })
      .then(function (plain) { var html = new TextDecoder('utf-8').decode(plain); document.open(); document.write(html); document.close(); });
  }
  function tryRaw(raw) { return importKey(raw).then(function (key) { return dec(key, b2u(CHECK)).then(function () { return key; }); }); }
  function ask(msg) {
    document.body.innerHTML = '<style>html,body{margin:0;height:100%;background:#f3f8fb;font-family:"Apple SD Gothic Neo","Malgun Gothic",system-ui,sans-serif;color:#003b54}' +
      '.lk{min-height:100%;display:flex;align-items:center;justify-content:center;padding:24px;box-sizing:border-box}.lk form{width:100%;max-width:340px;background:#fff;border:1px solid #dce8ed;border-radius:18px;padding:26px 22px;box-shadow:0 8px 28px #003b5414}' +
      '.lk h1{font-size:20px;margin:0 0 6px}.lk p{font-size:14px;line-height:1.6;color:#586f7d;margin:0 0 16px}.lk input{width:100%;box-sizing:border-box;font-size:18px;padding:13px;border:1px solid #b9cbd7;border-radius:10px;margin-bottom:10px}' +
      '.lk button{width:100%;font-size:17px;font-weight:700;padding:13px;border:0;border-radius:10px;background:#007bc0;color:#fff}.lk .er{color:#c0392b;min-height:20px;margin:10px 0 0}</style>' +
      '<div class="lk"><form><h1>울산지점 전용</h1><p>비밀번호를 입력하면 열립니다.</p><input type="password" autocomplete="current-password" aria-label="비밀번호" placeholder="비밀번호"><button type="submit">열기</button><p class="er" role="alert"></p></form></div>';
    var f = document.querySelector('.lk form'), i = f.querySelector('input'), er = f.querySelector('.er'), bt = f.querySelector('button');
    er.textContent = msg || ''; try { i.focus(); } catch (e) {}
    f.addEventListener('submit', function (ev) {
      ev.preventDefault(); if (!i.value) return; bt.disabled = true; bt.textContent = '여는 중'; er.textContent = '';
      derive(i.value).then(function (raw) { return tryRaw(raw).then(function (key) { save(u2b(raw)); return show(key); }); })
        .catch(function () { bt.disabled = false; bt.textContent = '열기'; er.textContent = '비밀번호가 맞지 않습니다.'; i.value = ''; i.focus(); });
    });
  }
  function start() {
    if (!window.crypto || !crypto.subtle) { document.body.textContent = '이 브라우저에서는 열 수 없습니다. Safari 또는 Chrome으로 열어 주세요.'; return; }
    var s = saved();
    if (!s) return ask('');
    tryRaw(b2u(s)).then(show).catch(function () { forget(); ask(''); });
  }
  start();
})();
