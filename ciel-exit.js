/*!
 * CIEL exit button: a small round "back" button over the game that returns to the games portal.
 * For games whose menus are drawn inside a canvas (Unity, Construct, ...), where an HTML menu button can't be added.
 *
 *   <script src="ciel-exit.js" data-pos="bottom-left"></script>
 *
 * data-pos: top-left | top-right | bottom-left | bottom-right | bottom-center (default bottom-left)
 * Tapping it asks "Exit game?" first, so a stray tap during play never closes the game.
 */
(function () {
  if (window.__cielExit) return;
  window.__cielExit = true;
  var script = document.currentScript;
  var pos = (script && script.getAttribute('data-pos')) || 'bottom-left';

  function leave() {
    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ action: 'closeModal', type: 'GAME_ENDED' }, '*');
        return;
      }
    } catch (e) { /* ignore */ }
    if (history.length > 1) history.back(); else window.close();
  }

  var css = '' +
    '.ciel-exit-btn{position:fixed;z-index:2147483000;width:42px;height:42px;border-radius:50%;border:2px solid rgba(255,255,255,.85);' +
    'background:rgba(20,16,40,.62);color:#fff;font:700 20px/1 system-ui,sans-serif;display:flex;align-items:center;justify-content:center;' +
    'cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,.35);-webkit-tap-highlight-color:transparent;padding:0;opacity:.85;transition:transform .12s,opacity .12s}' +
    '.ciel-exit-btn:hover{opacity:1;transform:scale(1.06)}.ciel-exit-btn:active{transform:scale(.94)}' +
    '.ciel-exit-btn svg{width:20px;height:20px}' +
    '.ciel-exit-ask{position:fixed;inset:0;z-index:2147483001;display:none;align-items:center;justify-content:center;padding:16px;background:rgba(8,6,20,.6)}' +
    '.ciel-exit-ask.on{display:flex}' +
    '.ciel-exit-box{width:min(320px,100%);background:#fff;color:#1d1b2e;border-radius:20px;padding:22px 20px 18px;text-align:center;' +
    'font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;box-shadow:0 18px 40px rgba(0,0,0,.4)}' +
    '.ciel-exit-box h3{margin:0 0 6px;font-size:22px}.ciel-exit-box p{margin:0 0 16px;color:#5b5873;font-size:14px}' +
    '.ciel-exit-box button{display:block;width:100%;border:0;border-radius:14px;padding:12px;font:800 16px system-ui,sans-serif;cursor:pointer;margin-top:8px}' +
    '.ciel-exit-stay{background:linear-gradient(180deg,#5fd35a,#2f9e2a);color:#fff}.ciel-exit-go{background:#eeedf5;color:#3a3753}';
  var place = {
    'top-left': 'top:max(10px,env(safe-area-inset-top));left:max(10px,env(safe-area-inset-left))',
    'top-right': 'top:max(10px,env(safe-area-inset-top));right:max(10px,env(safe-area-inset-right))',
    'bottom-left': 'bottom:max(10px,env(safe-area-inset-bottom));left:max(10px,env(safe-area-inset-left))',
    'bottom-right': 'bottom:max(10px,env(safe-area-inset-bottom));right:max(10px,env(safe-area-inset-right))',
    'bottom-center': 'bottom:max(10px,env(safe-area-inset-bottom));left:50%;margin-left:-21px'
  };

  function build() {
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var btn = document.createElement('button');
    btn.className = 'ciel-exit-btn'; btn.id = 'btnExitGame'; btn.type = 'button';
    btn.title = 'Exit Game'; btn.setAttribute('aria-label', 'Exit Game');
    btn.style.cssText = place[pos] || place['bottom-left'];
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>';
    var ask = document.createElement('div');
    ask.className = 'ciel-exit-ask'; ask.setAttribute('role', 'dialog'); ask.setAttribute('aria-modal', 'true');
    ask.innerHTML = '<div class="ciel-exit-box"><h3>Exit game?</h3><p>You will go back to the games list.</p>' +
      '<button type="button" class="ciel-exit-stay">Keep playing</button><button type="button" class="ciel-exit-go">Exit</button></div>';
    var stop = function (e) { e.stopPropagation(); };
    ['pointerdown', 'mousedown', 'touchstart', 'keydown'].forEach(function (t) { btn.addEventListener(t, stop); ask.addEventListener(t, stop); });
    btn.addEventListener('click', function (e) { e.stopPropagation(); ask.classList.add('on'); });
    ask.querySelector('.ciel-exit-stay').addEventListener('click', function (e) { e.stopPropagation(); ask.classList.remove('on'); });
    ask.querySelector('.ciel-exit-go').addEventListener('click', function (e) { e.stopPropagation(); ask.classList.remove('on'); leave(); });
    ask.addEventListener('click', function (e) { if (e.target === ask) ask.classList.remove('on'); });
    document.body.appendChild(btn); document.body.appendChild(ask);
    // Unity pages have a footer bar (title + fullscreen) at the bottom on desktop: sit above it, not on it
    var base = btn.style.bottom;
    function clearFooter() {
      var f = document.getElementById('unity-footer');
      if (!f || pos.indexOf('bottom') !== 0) return;
      var r = f.getBoundingClientRect(), shown = getComputedStyle(f).display !== 'none' && r.height > 0;
      btn.style.bottom = shown ? Math.max(10, window.innerHeight - r.top + 10) + 'px' : base;
    }
    clearFooter();
    window.addEventListener('resize', clearFooter);
    document.addEventListener('fullscreenchange', clearFooter);
    document.addEventListener('webkitfullscreenchange', clearFooter);
    setTimeout(clearFooter, 1500); setTimeout(clearFooter, 5000);
  }
  if (document.body) build(); else document.addEventListener('DOMContentLoaded', build);
})();
