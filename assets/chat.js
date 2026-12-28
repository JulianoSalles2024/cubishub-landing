/* Chat da Helena: balão no canto inferior direito, ligado ao fluxo do n8n.
   Cria o próprio estilo e o próprio HTML; basta carregar este arquivo. */
(function () {
  var ENDPOINT = 'https://n8n.julianosalles.com.br/webhook/cubis-helena-chat';
  var WHATS = 'https://wa.me/5551985488078';
  var KEY = 'cubishub_helena_session';
  var MAX = 500;

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* conversa nova a cada visita; some quando a aba fecha */
  var sid;
  try {
    sid = sessionStorage.getItem(KEY);
    if (!sid) {
      sid = 'h' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
      sessionStorage.setItem(KEY, sid);
    }
  } catch (e) { sid = 'h' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10); }

  var css = '\
.hl{--hl:#5A7470;--hl-deep:#4A6965;--hl-ink:#141A18;--hl-soft:#566B66;--hl-bg:#F2F6F4;--hl-line:rgba(90,116,112,.2);\
position:fixed;right:24px;bottom:24px;z-index:110;font-family:Satoshi,system-ui,-apple-system,"Segoe UI",sans-serif;color:var(--hl-ink);line-height:1.4}\
.hl *{box-sizing:border-box}\
.hl-fab{display:flex;align-items:center;gap:10px;height:56px;padding:0 20px 0 16px;border:0;border-radius:100px;cursor:pointer;\
background:var(--hl);color:#fff;font:inherit;font-weight:700;font-size:.95rem;box-shadow:0 14px 34px -12px rgba(20,26,24,.55);\
transition:background .2s,transform .2s,box-shadow .2s}\
.hl-fab:hover{background:var(--hl-deep);transform:translateY(-2px)}\
.hl-fab:focus-visible,.hl-send:focus-visible,.hl-x:focus-visible,.hl-sug button:focus-visible{outline:3px solid #141A18;outline-offset:2px}\
.hl-fab svg{width:24px;height:24px;flex:none}\
.hl-fab .dot{position:absolute;top:-2px;right:-2px;width:14px;height:14px;border-radius:50%;background:#fff;border:3px solid var(--hl);display:none}\
.hl.has-new .hl-fab .dot{display:block}\
.hl-panel{position:absolute;right:0;bottom:70px;width:370px;max-width:calc(100vw - 32px);height:540px;max-height:calc(100vh - 110px);\
display:flex;flex-direction:column;overflow:hidden;background:#fff;border:1px solid var(--hl-line);border-radius:22px;\
box-shadow:0 30px 70px -24px rgba(20,26,24,.5);opacity:0;visibility:hidden;transform:translateY(14px) scale(.98);transform-origin:100% 100%;\
transition:opacity .22s,transform .22s,visibility 0s .22s}\
.hl.open .hl-panel{opacity:1;visibility:visible;transform:none;transition:opacity .22s,transform .22s}\
.hl.open .hl-fab{display:none}\
.hl-head{display:flex;align-items:center;gap:12px;padding:16px 16px 16px 18px;background:var(--hl);color:#fff}\
.hl-av{flex:none;width:40px;height:40px;border-radius:50%;background:#fff;color:var(--hl);display:grid;place-items:center;font-weight:700;font-size:1.1rem}\
.hl-t{flex:1;min-width:0}\
.hl-t b{display:block;font-size:1rem;line-height:1.2}\
.hl-t span{display:block;font-size:.8rem;opacity:.85}\
.hl-x{flex:none;width:36px;height:36px;border:0;border-radius:50%;background:transparent;color:#fff;cursor:pointer;display:grid;place-items:center}\
.hl-x:hover{background:rgba(255,255,255,.16)}\
.hl-x svg{width:20px;height:20px}\
.hl-body{flex:1;overflow-y:auto;padding:18px 16px 8px;background:var(--hl-bg);display:flex;flex-direction:column;gap:10px;scroll-behavior:smooth}\
.hl-m{max-width:86%;padding:10px 14px;border-radius:16px;font-size:.92rem;overflow-wrap:anywhere;white-space:pre-wrap;animation:hlIn .25s ease both}\
.hl-m.bot{align-self:flex-start;background:#fff;border:1px solid var(--hl-line);border-bottom-left-radius:5px}\
.hl-m.me{align-self:flex-end;background:var(--hl);color:#fff;border-bottom-right-radius:5px}\
.hl-m a{color:inherit;text-decoration:underline;text-underline-offset:2px;font-weight:700}\
.hl-m.err{background:#fff;border:1px solid #c4553f;color:#7a2a1b}\
.hl-end{align-self:stretch;margin-top:4px;padding:12px 14px;border-radius:14px;background:var(--hl);color:#fff;text-align:center;font-weight:700;font-size:.92rem;text-decoration:none;transition:background .15s}\
.hl-end:hover{background:var(--hl-deep)}\
.hl-typing{display:inline-flex;gap:4px;align-items:center;height:20px}\
.hl-typing i{width:7px;height:7px;border-radius:50%;background:var(--hl-soft);opacity:.45;animation:hlDot 1.1s infinite ease-in-out}\
.hl-typing i:nth-child(2){animation-delay:.15s}.hl-typing i:nth-child(3){animation-delay:.3s}\
.hl-sug{display:flex;flex-direction:column;align-items:flex-start;gap:8px;padding-top:2px}\
.hl-sug button{border:1px solid var(--hl);background:#fff;color:var(--hl-deep);font:inherit;font-size:.85rem;font-weight:500;text-align:left;\
padding:8px 12px;border-radius:12px;cursor:pointer;transition:background .15s,color .15s}\
.hl-sug button:hover{background:var(--hl);color:#fff}\
.hl-form{display:flex;align-items:flex-end;gap:8px;padding:12px;border-top:1px solid var(--hl-line);background:#fff}\
.hl-in{flex:1;resize:none;border:1px solid var(--hl-line);border-radius:14px;padding:11px 14px;font:inherit;font-size:.94rem;color:var(--hl-ink);\
background:var(--hl-bg);max-height:96px;min-height:44px;outline:none;transition:border-color .15s,background .15s}\
.hl-in:disabled{opacity:.6;cursor:not-allowed}\
.hl-in:focus{border-color:var(--hl);background:#fff}\
.hl-send{flex:none;width:44px;height:44px;border:0;border-radius:50%;background:var(--hl);color:#fff;cursor:pointer;display:grid;place-items:center;transition:background .15s,opacity .15s}\
.hl-send:hover:not(:disabled){background:var(--hl-deep)}\
.hl-send:disabled{opacity:.45;cursor:not-allowed}\
.hl-send svg{width:20px;height:20px}\
.hl-foot{padding:0 14px 10px;background:#fff;font-size:.72rem;color:var(--hl-soft);text-align:center}\
.hl-foot a{color:var(--hl-deep);font-weight:700}\
@keyframes hlIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}\
@keyframes hlDot{0%,80%,100%{transform:translateY(0);opacity:.35}40%{transform:translateY(-4px);opacity:1}}\
@media (max-width:520px){.hl{right:14px;bottom:14px}.hl-fab{height:52px;padding:0 16px 0 14px}.hl-fab span{display:none}.hl-fab{width:52px;padding:0;justify-content:center}\
.hl-panel{position:fixed;right:10px;left:10px;bottom:10px;width:auto;max-width:none;height:calc(100vh - 20px);max-height:640px}}\
@media (prefers-reduced-motion:reduce){.hl *{animation:none!important;transition:none!important}.hl-body{scroll-behavior:auto}}';

  var ICON_CHAT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 8.6 8.6 0 0 1-3.6-.8L3 21l1.9-5.1A8.4 8.4 0 0 1 3.5 11.5 8.5 8.5 0 0 1 12 3a8.5 8.5 0 0 1 9 8.5z"/></svg>';
  var ICON_X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  var ICON_SEND = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  var root = document.createElement('div');
  root.className = 'hl';
  root.innerHTML =
    '<section class="hl-panel" role="dialog" aria-label="Conversa com a Helena" aria-modal="false">' +
      '<header class="hl-head">' +
        '<div class="hl-av" aria-hidden="true">H</div>' +
        '<div class="hl-t"><b>Helena</b><span>Assistente do Cubis.Hub</span></div>' +
        '<button type="button" class="hl-x" aria-label="Fechar conversa">' + ICON_X + '</button>' +
      '</header>' +
      '<div class="hl-body" role="log" aria-live="polite"></div>' +
      '<form class="hl-form" autocomplete="off">' +
        '<textarea class="hl-in" rows="1" maxlength="' + MAX + '" placeholder="Escreva sua dúvida" aria-label="Sua mensagem"></textarea>' +
        '<button type="submit" class="hl-send" aria-label="Enviar" disabled>' + ICON_SEND + '</button>' +
      '</form>' +
      '<div class="hl-foot">Não envie senhas nem dados sensíveis. Prefere uma pessoa? <a href="' + WHATS + '" target="_blank" rel="noopener noreferrer">Chame no WhatsApp</a></div>' +
    '</section>' +
    '<button type="button" class="hl-fab" aria-expanded="false" aria-label="Abrir conversa com a Helena">' + ICON_CHAT + '<span>Fale com a Helena</span><i class="dot"></i></button>';
  document.body.appendChild(root);

  var $ = function (s) { return root.querySelector(s); };
  var fab = $('.hl-fab'), panel = $('.hl-panel'), body = $('.hl-body'), form = $('.hl-form'),
      input = $('.hl-in'), send = $('.hl-send'), closeBtn = $('.hl-x');
  var busy = false, started = false, ended = false;
  try { ended = sessionStorage.getItem(KEY + '_fim') === '1'; } catch (e) {}

  function scrollEnd() { body.scrollTop = body.scrollHeight; }

  /* transforma links do texto em <a>, sem usar innerHTML com texto da IA */
  function fill(el, text) {
    var re = /(https?:\/\/[^\s]+)/g, last = 0, m;
    while ((m = re.exec(text))) {
      var url = m[1].replace(/[.,;:!?)]+$/, '');
      var host = '';
      try { host = new URL(url).hostname; } catch (e) { host = ''; }
      /* só vira link o que é do Cubis.Hub ou o WhatsApp da equipe; o resto fica como texto */
      if (!/^(wa\.me|cubishub\.com\.br|(www|app)\.cubishub\.com\.br)$/.test(host)) { re.lastIndex = m.index + url.length; continue; }
      el.appendChild(document.createTextNode(text.slice(last, m.index)));
      var a = document.createElement('a');
      a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer';
      a.textContent = host === 'wa.me' ? 'WhatsApp da equipe' : url.replace(/^https?:\/\/(www\.)?/, '');
      el.appendChild(a);
      last = m.index + url.length;
      re.lastIndex = last;
    }
    el.appendChild(document.createTextNode(text.slice(last)));
  }

  function add(kind, text) {
    var d = document.createElement('div');
    d.className = 'hl-m ' + kind;
    fill(d, text);
    body.appendChild(d);
    scrollEnd();
    return d;
  }

  function typing() {
    var d = document.createElement('div');
    d.className = 'hl-m bot';
    d.setAttribute('aria-label', 'Helena está escrevendo');
    d.innerHTML = '<span class="hl-typing"><i></i><i></i><i></i></span>';
    body.appendChild(d);
    scrollEnd();
    return d;
  }

  function suggestions() {
    var wrap = document.createElement('div');
    wrap.className = 'hl-sug';
    ['Quanto custa?', 'Como funciona o envio das guias?', 'Como faço o teste de 7 dias?'].forEach(function (q) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = q;
      b.addEventListener('click', function () { wrap.remove(); ask(q); });
      wrap.appendChild(b);
    });
    body.appendChild(wrap);
  }

  function sync() { send.disabled = ended || busy || !input.value.trim(); }

  /* fim da conversa: trava o campo e leva para o WhatsApp */
  function lock() {
    ended = true;
    try { sessionStorage.setItem(KEY + '_fim', '1'); } catch (e) {}
    input.disabled = true;
    input.placeholder = 'Conversa encerrada';
    sync();
    if (body.querySelector('.hl-end')) return;
    var a = document.createElement('a');
    a.className = 'hl-end';
    a.href = WHATS; a.target = '_blank'; a.rel = 'noopener noreferrer';
    a.textContent = 'Falar com o suporte no WhatsApp';
    body.appendChild(a);
    scrollEnd();
  }

  function ask(text) {
    text = String(text || '').trim().slice(0, MAX);
    if (!text || busy || ended) return;
    var sug = body.querySelector('.hl-sug');
    if (sug) sug.remove();
    add('me', text);
    try {
      if (!sessionStorage.getItem(KEY + '_medido') && typeof window.trackConversion === 'function') {
        sessionStorage.setItem(KEY + '_medido', '1');
        window.trackConversion('contact', { method: 'chat' }, 'Contact');
      }
    } catch (e) {}
    input.value = '';
    input.style.height = '';
    busy = true; sync();
    var t = typing();
    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 45000);
    fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: text, session_id: sid }),
      signal: ctrl ? ctrl.signal : undefined
    })
      .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
      .then(function (j) {
        var out = j && typeof j.output === 'string' ? j.output.trim() : '';
        if (!out) throw new Error('vazio');
        t.remove();
        add('bot', out);
        if (j.final) lock();
      })
      .catch(function () {
        t.remove();
        var d = add('bot err', 'Não consegui responder agora. Tente de novo em instantes ou chame a equipe pelo WhatsApp: ' + WHATS);
        d.classList.add('err');
      })
      .then(function () {
        clearTimeout(timer);
        busy = false; sync();
        if (!ended && root.classList.contains('open')) input.focus();
      });
  }

  function open() {
    root.classList.add('open');
    root.classList.remove('has-new');
    fab.setAttribute('aria-expanded', 'true');
    if (!started) {
      started = true;
      if (ended) {
        add('bot', 'Nossa conversa por aqui já foi encerrada. Para continuar, fale direto com o suporte ou marque uma reunião pelo WhatsApp.');
        lock();
      } else add('bot', 'Oi, eu sou a Helena, assistente do Cubis.Hub. Posso tirar suas dúvidas sobre planos, envio de guias, WhatsApp e o teste de 7 dias.');
      if (!ended) suggestions();
    }
    setTimeout(function () { input.focus(); scrollEnd(); }, reduced ? 0 : 230);
  }
  function close() {
    root.classList.remove('open');
    fab.setAttribute('aria-expanded', 'false');
    fab.focus();
  }

  fab.addEventListener('click', open);
  closeBtn.addEventListener('click', close);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && root.classList.contains('open')) close();
  });
  form.addEventListener('submit', function (e) { e.preventDefault(); ask(input.value); });
  input.addEventListener('input', function () {
    input.style.height = 'auto';
    input.style.height = Math.min(input.scrollHeight, 96) + 'px';
    sync();
  });
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); ask(input.value); }
  });

  /* chama a atenção uma vez, sem abrir sozinho */
  setTimeout(function () { if (!started) root.classList.add('has-new'); }, 8000);
})();
