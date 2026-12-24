'use strict';
// Unico script da previa estatica: menu da conta, login simulado e aviso nas acoes que precisam do banco real.
(function () {
  var toast;
  var timer;
  function avisar() {
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'demo-toast';
      toast.setAttribute('role', 'status');
      document.body.appendChild(toast);
    }
    toast.textContent = 'Demonstração: esta ação só funciona na plataforma real.';
    toast.hidden = false;
    clearTimeout(timer);
    timer = setTimeout(function () { toast.hidden = true; }, 3200);
  }
  function entrar() { location.href = 'boas-vindas.html'; }

  // modo escuro e atalhos: funcionam na demonstracao (ficam so neste aparelho)
  function moldura() { return document.querySelector('[data-app-shell]'); }
  function botaoTema() {
    var todos = document.querySelectorAll('#menu-conta button');
    for (var i = 0; i < todos.length; i++) if (/modo (escuro|claro)/.test(todos[i].textContent)) return todos[i];
    return null;
  }
  function tema(escuro) {
    var m = moldura();
    if (!m) return;
    if (escuro) m.setAttribute('data-theme', 'dark'); else m.removeAttribute('data-theme');
    var b = botaoTema();
    if (b) b.lastChild.textContent = escuro ? ' Mudar para o modo claro' : ' Mudar para o modo escuro';
    try { localStorage.setItem('demo-tema', escuro ? 'escuro' : 'claro'); } catch (e) { /* sem armazenamento */ }
  }
  try { if (localStorage.getItem('demo-tema') === 'escuro') tema(true); } catch (e) { /* sem armazenamento */ }
  function atalhos(abrir) {
    var d = document.getElementById('demo-atalhos');
    if (d) d.hidden = !abrir;
  }
  var DESTINOS = { h: 'boas-vindas', v: 'aulas-ao-vivo', o: 'boas-vindas-comunidade', c: 'cursos', e: 'eventos', m: 'boas-vindas-comunidade-membros', l: 'leaderboard', p: 'mapa', n: 'notificacoes', d: 'mensagens', g: 'guardados' };
  var prefixo = 0;

  document.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target;
    if (f.hasAttribute('data-demo-login')) return entrar();
    if (f.querySelector('input[name="q"]')) { location.href = f.getAttribute('data-demo-busca') || 'pesquisa.html'; return; }
    avisar();
  });

  document.addEventListener('click', function (e) {
    var menu = document.getElementById('menu-conta');
    var conta = e.target.closest('button[aria-controls="menu-conta"]');
    if (conta && menu) {
      menu.hidden = !menu.hidden;
      conta.setAttribute('aria-expanded', String(!menu.hidden));
      return;
    }
    if (menu && !menu.hidden && !menu.contains(e.target)) menu.hidden = true;
    var botaoMenu = e.target.closest('#menu-conta button');
    if (botaoMenu && /modo (escuro|claro)/.test(botaoMenu.textContent)) { e.preventDefault(); return tema(moldura().getAttribute('data-theme') !== 'dark'); }
    if (botaoMenu && /Atalhos de teclado/.test(botaoMenu.textContent)) { e.preventDefault(); menu.hidden = true; return atalhos(true); }
    var dialogo = e.target.closest('#demo-atalhos');
    if (dialogo) { if (e.target === dialogo || e.target.closest('button[aria-label="Fechar"]')) atalhos(false); return; }
    if (e.target.closest('[data-demo-off]')) { e.preventDefault(); return avisar(); }
    var botao = e.target.closest('button');
    if (!botao) return;
    if (botao.closest('form')) {
      // botao de envio: o "submit" acima trata; validacao do browser nao pode travar a demonstracao
      if (botao.type !== 'button') { e.preventDefault(); var f = botao.closest('form'); if (f.hasAttribute('data-demo-login')) entrar(); else if (f.querySelector('input[name="q"]')) location.href = 'pesquisa.html'; else avisar(); }
      else avisar();
      return;
    }
    if (!botao.closest('summary')) avisar();
  });

  document.addEventListener('keydown', function (e) {
    var menu = document.getElementById('menu-conta');
    if (e.key === 'Escape') { if (menu) menu.hidden = true; return atalhos(false); }
    if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    var k = e.key.toLowerCase();
    if (Date.now() - prefixo < 1500 && DESTINOS[k]) { e.preventDefault(); location.href = DESTINOS[k] + '.html'; return; }
    prefixo = k === 'g' ? Date.now() : 0;
    if (k === '/') { e.preventDefault(); location.href = 'pesquisa.html'; }
    if (k === '?') atalhos(true);
  });
})();
