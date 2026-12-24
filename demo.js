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
    if (e.key === 'Escape' && menu) menu.hidden = true;
  });
})();
