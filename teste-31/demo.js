window.DEMO_SAL="8SHjjPBSjyanxpGRsMzKjg==";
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
  function entrar() { location.href = 'primeira-entrada.html'; }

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
  // ---- videos e link de edicao: cifrados na pagina; a senha abre-os neste aparelho
  var bytes = function (s) { return Uint8Array.from(atob(s), function (c) { return c.charCodeAt(0); }); };
  function abrirCofre(senha) {
    var alvos = document.querySelectorAll('[data-cofre],[data-cofre-link]');
    return crypto.subtle.importKey('raw', new TextEncoder().encode(senha), 'PBKDF2', false, ['deriveKey'])
      .then(function (base) { return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: bytes(window.DEMO_SAL), iterations: 600000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']); })
      .then(function (chave) {
        return Promise.all(Array.prototype.map.call(alvos, function (el) {
          var video = el.hasAttribute('data-cofre');
          var dado = bytes(el.getAttribute(video ? 'data-cofre' : 'data-cofre-link'));
          return crypto.subtle.decrypt({ name: 'AES-GCM', iv: dado.slice(0, 12) }, chave, dado.slice(12)).then(function (claro) { return [el, video, new TextDecoder().decode(claro)]; });
        }));
      })
      .then(function (abertos) {
        abertos.forEach(function (a) {
          var el = a[0];
          if (a[1]) {
            var f = document.createElement('iframe');
            f.src = 'https://www.youtube-nocookie.com/embed/' + a[2] + '?rel=0&playsinline=1&controls=0';
            f.title = el.querySelector('strong').textContent;
            f.allow = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture';
            f.allowFullscreen = true;
            f.referrerPolicy = 'strict-origin-when-cross-origin';
            el.textContent = '';
            el.classList.add('aberto');
            el.appendChild(f);
            el.removeAttribute('data-cofre');
          } else {
            el.href = a[2];
            el.target = '_blank';
            el.rel = 'noopener noreferrer';
            el.removeAttribute('data-cofre-link');
          }
        });
        Array.prototype.forEach.call(document.querySelectorAll('.demo-senha'), function (x) { x.remove(); });
        try { localStorage.setItem('demo-senha', senha); } catch (e) { /* sem armazenamento */ }
      });
  }
  function pedirSenha(el) {
    if (document.querySelector('.demo-senha')) return document.querySelector('.demo-senha input').focus();
    var f = document.createElement('div');
    f.className = 'demo-senha';
    f.innerHTML = '<input type="password" autocomplete="off" aria-label="Senha da demonstração" placeholder="Senha da demonstração"><button type="button">Ver</button><p role="alert"></p>';
    var tentar = function () {
      abrirCofre(f.querySelector('input').value.trim().toLowerCase()).catch(function () { f.querySelector('p').textContent = 'Senha errada.'; });
    };
    f.querySelector('button').addEventListener('click', function (e) { e.stopPropagation(); tentar(); });
    f.querySelector('input').addEventListener('keydown', function (e) { if (e.key === 'Enter') tentar(); });
    f.addEventListener('click', function (e) { e.stopPropagation(); });
    if (el.hasAttribute('data-cofre')) el.appendChild(f); else el.parentNode.appendChild(f);
    f.querySelector('input').focus();
  }
  if (window.DEMO_SAL && document.querySelector('[data-cofre],[data-cofre-link]')) {
    try { var guardada = localStorage.getItem('demo-senha'); if (guardada) abrirCofre(guardada).catch(function () { localStorage.removeItem('demo-senha'); }); } catch (e) { /* sem armazenamento */ }
  }

  // ---- Roda da Vida: na demonstracao as notas e as tarefas ficam so neste aparelho
  var roda = (function () {
    var no = document.getElementById('demo-roda');
    if (!no) return null;
    var dados = JSON.parse(no.textContent);
    var areas = dados.areas;
    var grupos = document.querySelectorAll('svg g[data-area]');
    var lista = document.querySelectorAll('ul[aria-label="Áreas da roda"] button');
    var painel = document.querySelector('section[aria-label="' + areas[0].label + '"]') || document.querySelector('main section[aria-label]');
    var contador = document.querySelector('p[role="status"]');
    var fim = Array.prototype.filter.call(document.querySelectorAll('h2'), function (h) { return h.textContent === 'Para pensares antes de agir'; })[0];
    var baixa = fim && fim.nextElementSibling;
    var estado = { notas: {}, tarefas: dados.tarefas };
    Array.prototype.forEach.call(grupos, function (g) { if (g.getAttribute('data-score') !== '') estado.notas[g.getAttribute('data-area')] = Number(g.getAttribute('data-score')); });
    try { var s = JSON.parse(localStorage.getItem('demo-roda')); if (s && s.notas && s.tarefas) estado = s; } catch (e) { /* sem armazenamento */ }
    var atual = areas.filter(function (a) { return a.label === painel.getAttribute('aria-label'); })[0] || areas[0];
    var el = function (tag, classe, texto) { var x = document.createElement(tag); if (classe) x.className = classe; if (texto !== undefined) x.textContent = texto; return x; };

    function desenhar() {
      Array.prototype.forEach.call(grupos, function (g) {
        var slug = g.getAttribute('data-area');
        var nota = estado.notas[slug];
        var p = g.querySelectorAll('polygon');
        for (var i = 0; i < 10; i++) p[i].style.fillOpacity = i < (nota || 0) ? String(1 - i * 0.065) : '0';
        g.querySelector('text').textContent = nota === undefined ? '–' : String(nota);
        var c = g.querySelector('circle');
        c.setAttribute('r', slug === atual.slug ? '10' : '8.5');
        c.setAttribute('class', slug === atual.slug ? 'stroke-ink' : '');
        c.setAttribute('stroke-width', slug === atual.slug ? '2' : '0');
      });
      Array.prototype.forEach.call(lista, function (b, i) {
        var on = areas[i].slug === atual.slug;
        b.setAttribute('aria-pressed', String(on));
        b.classList.toggle('border-ink', on);
        b.classList.toggle('bg-mist', on);
        b.classList.toggle('border-line', !on);
        b.lastElementChild.textContent = estado.notas[areas[i].slug] === undefined ? '–' : String(estado.notas[areas[i].slug]);
      });
      var notas = Object.keys(estado.notas).map(function (k) { return estado.notas[k]; });
      if (contador) contador.textContent = notas.length + ' de 12 áreas avaliadas' + (notas.length ? ' · média ' + (notas.reduce(function (x, y) { return x + y; }, 0) / notas.length).toFixed(1).replace('.', ',') : '');
      if (baixa) {
        // a(s) nota(s) mais baixa(s) acompanham as notas; em empate aparecem todas, pela ordem da roda
        var minima = Math.min.apply(null, notas);
        baixa.textContent = 'A tua nota mais baixa está em: ';
        areas.filter(function (a) { return estado.notas[a.slug] === minima; }).forEach(function (a, i) {
          if (i) baixa.appendChild(document.createTextNode(', '));
          var nome = el('button', 'font-bold text-ink underline underline-offset-4', a.label);
          nome.type = 'button';
          baixa.appendChild(nome);
        });
        baixa.appendChild(document.createTextNode('.'));
      }

      painel.setAttribute('aria-label', atual.label);
      painel.previousElementSibling.style.background = atual.color;
      painel.textContent = '';
      var topo = el('div');
      topo.appendChild(el('h2', 'text-xl font-extrabold', atual.label));
      var ul = el('ul', 'mt-3 space-y-2 text-[15px] text-ash-dark');
      atual.questions.forEach(function (q) { ul.appendChild(el('li', '', q)); });
      topo.appendChild(ul);
      painel.appendChild(topo);

      var campo = el('fieldset');
      campo.appendChild(el('legend', 'font-bold', 'Que nota dás a esta área?'));
      campo.appendChild(el('p', 'mb-3 text-xs text-ash-dark', '0 é «nada satisfeito» e 10 é «totalmente satisfeito».'));
      var grelha = el('div', 'grid grid-cols-6 gap-1.5 sm:grid-cols-11');
      for (var n = 0; n <= 10; n++) {
        var on = estado.notas[atual.slug] === n;
        var b = el('button', 'h-11 rounded-lg border text-sm font-bold transition-colors ' + (on ? 'border-ink bg-ink text-white' : 'border-line hover:bg-mist'), String(n));
        b.type = 'button';
        b.setAttribute('aria-pressed', String(on));
        b.setAttribute('data-nota', String(n));
        grelha.appendChild(b);
      }
      campo.appendChild(grelha);
      painel.appendChild(campo);

      var bloco = el('div');
      bloco.appendChild(el('h3', 'font-bold', 'As tuas tarefas'));
      bloco.appendChild(el('p', 'mb-3 text-xs text-ash-dark', 'Cada tarefa concluída sobe 1 ponto nesta área.'));
      var tarefas = el('ul', 'mb-3 space-y-2');
      estado.tarefas.filter(function (t) { return t.area === atual.slug; }).forEach(function (t) {
        var li = el('li', 'flex items-start gap-3 rounded-xl border border-line p-2');
        var c = el('button', 'grid size-10 shrink-0 place-items-center rounded-lg border-2 ' + (t.done_at ? 'border-transparent' : 'border-line'), t.done_at ? '✓' : '');
        c.type = 'button';
        c.setAttribute('role', 'checkbox');
        c.setAttribute('aria-checked', String(!!t.done_at));
        c.setAttribute('aria-label', (t.done_at ? 'Desfazer: ' : 'Concluir: ') + t.title);
        c.setAttribute('data-tarefa', t.id);
        if (t.done_at) { c.style.background = atual.color; c.style.color = '#090909'; }
        li.appendChild(c);
        li.appendChild(el('span', 'min-w-0 flex-1 self-center break-words text-sm font-medium' + (t.done_at ? ' text-ash-dark line-through' : ''), t.title));
        var x = el('button', 'min-h-10 shrink-0 rounded-lg px-2 text-sm text-ash-dark underline', 'Apagar');
        x.type = 'button';
        x.setAttribute('data-apagar', t.id);
        li.appendChild(x);
        tarefas.appendChild(li);
      });
      bloco.appendChild(tarefas);
      var form = el('form', 'flex flex-wrap gap-2');
      form.setAttribute('data-roda-form', '');
      form.innerHTML = '<input name="title" data-tarefa-nova required maxlength="140" aria-label="Nova tarefa" placeholder="O que vais fazer para subir esta nota?" class="h-11 min-w-0 flex-1 basis-56 rounded-xl border border-line bg-white px-4 text-sm text-ink"><button type="submit" class="h-11 rounded-full bg-sun px-5 text-sm font-semibold text-ink">Juntar tarefa</button>';
      bloco.appendChild(form);
      painel.appendChild(bloco);
      try { localStorage.setItem('demo-roda', JSON.stringify(estado)); } catch (e) { /* sem armazenamento */ }
    }

    function escolher(slug) {
      atual = areas.filter(function (a) { return a.slug === slug; })[0] || atual;
      desenhar();
      if (window.innerWidth < 1024) painel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    desenhar();
    return {
      clique: function (e) {
        var g = e.target.closest('svg g[data-area]');
        if (g) { escolher(g.getAttribute('data-area')); return true; }
        var b = e.target.closest('button');
        if (!b) return false;
        var i = Array.prototype.indexOf.call(lista, b);
        if (i >= 0) { escolher(areas[i].slug); return true; }
        if (!painel.contains(b)) return false;
        if (b.type === 'submit') return true;
        if (b.hasAttribute('data-nota')) estado.notas[atual.slug] = Number(b.getAttribute('data-nota'));
        var id = b.getAttribute('data-tarefa');
        if (id) {
          estado.tarefas.forEach(function (t) {
            if (t.id !== id) return;
            var nota = estado.notas[t.area] || 0;
            if (t.done_at) { estado.notas[t.area] = Math.max(nota - (t.gained || 0), 0); t.done_at = null; t.gained = 0; }
            else { t.gained = nota < 10 ? 1 : 0; estado.notas[t.area] = nota + t.gained; t.done_at = new Date().toISOString(); }
          });
        }
        var apagar = b.getAttribute('data-apagar');
        if (apagar) estado.tarefas = estado.tarefas.filter(function (t) { return t.id !== apagar; });
        desenhar();
        return true;
      },
      juntar: function (form) {
        var titulo = form.querySelector('input[name="title"]').value.trim();
        if (!titulo) return;
        estado.tarefas.push({ id: 'n' + Date.now(), area: atual.slug, title: titulo.slice(0, 140), done_at: null, gained: 0 });
        desenhar();
      }
    };
  })();

  // ---- Pesquisa: procura no indice que vai dentro da propria pagina, com a regra da plataforma (sem acentos nem
  // maiusculas, todas as palavras). O texto da pessoa so entra na pagina como texto, nunca como HTML.
  function procurar(form) {
    var q = form.querySelector('input[name="q"]').value.trim().slice(0, 80);
    location.href = 'pesquisa.html' + (q ? '?q=' + encodeURIComponent(q) : '');
  }
  function normal(t) { return t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
  (function () {
    var no = document.getElementById('demo-busca');
    if (!no) return;
    var texto = (new URLSearchParams(location.search).get('q') || '').slice(0, 80);
    var palavras = normal(texto).split(/\s+/).filter(Boolean);
    var form = document.querySelector('main form[role="search"]');
    if (!palavras.length || !form) return;
    form.querySelector('input[name="q"]').value = texto;
    var lista = form.parentNode.lastElementChild;
    lista.textContent = '';
    var vazio = form.parentNode.querySelector('[data-busca-vazia]');
    if (vazio) vazio.remove();
    var novo = function (tag, classe, conteudo) { var x = document.createElement(tag); x.className = classe; if (conteudo !== undefined) x.textContent = conteudo; return x; };
    var achados = JSON.parse(no.textContent).filter(function (r) { var onde = normal(r.b); return palavras.every(function (p) { return onde.indexOf(p) >= 0; }); });
    ['Aulas', 'Eventos', 'Comunidade', 'Membros'].forEach(function (grupo) {
      var doGrupo = achados.filter(function (r) { return r.g === grupo; }).slice(0, grupo === 'Comunidade' ? 20 : undefined);
      if (!doGrupo.length) return;
      var secao = novo('section', '');
      var cabeca = novo('div', 'mb-4 flex items-center justify-between gap-3');
      cabeca.appendChild(novo('h2', 'text-xl font-bold', grupo));
      secao.appendChild(cabeca);
      var ul = novo('ul', 'space-y-2');
      doGrupo.forEach(function (r) {
        var a = novo('a', 'block rounded-xl border border-line px-4 py-3 hover:border-ink');
        a.href = r.h;
        a.appendChild(novo('span', 'block break-words font-bold', r.t));
        a.appendChild(novo('span', 'block text-sm text-ash-dark', r.d));
        var li = novo('li', '');
        li.appendChild(a);
        ul.appendChild(li);
      });
      secao.appendChild(ul);
      lista.appendChild(secao);
    });
    if (!achados.length) {
      var aviso = novo('div', 'rounded-2xl border border-line bg-white shadow-card p-8 text-center text-sm text-ash-dark', 'Nada encontrado para «' + texto + '».');
      aviso.setAttribute('data-busca-vazia', '');
      form.parentNode.insertBefore(aviso, lista);
    }
  })();

  var DESTINOS = { h: 'boas-vindas', v: 'aulas-ao-vivo', o: 'boas-vindas-comunidade', c: 'cursos', e: 'eventos', m: 'boas-vindas-comunidade-membros', l: 'leaderboard', p: 'mapa', n: 'notificacoes', d: 'mensagens', g: 'guardados' };
  var prefixo = 0;

  document.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target;
    if (roda && f.hasAttribute('data-roda-form')) return roda.juntar(f);
    if (f.hasAttribute('data-demo-login')) return entrar();
    if (f.querySelector('input[name="q"]')) return procurar(f);
    avisar();
  });

  // inquerito do pais (primeira entrada): na demonstracao fecha e nao grava nada
  function responderPais(botao) {
    var caixa = botao.closest('[data-country-prompt]');
    if (!botao.form.querySelector('input[type="hidden"]') && botao.form.querySelector('select') && !botao.form.reportValidity()) return;
    caixa.remove();
  }

  document.addEventListener('click', function (e) {
    var pais = e.target.closest('[data-country-prompt] button');
    if (pais) { e.preventDefault(); return responderPais(pais); }
    var cofre = e.target.closest('[data-cofre],[data-cofre-link]');
    if (cofre) { e.preventDefault(); return pedirSenha(cofre); }
    if (roda && roda.clique(e)) return;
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
      if (botao.type !== 'button') { e.preventDefault(); var f = botao.closest('form'); if (f.hasAttribute('data-demo-login')) entrar(); else if (f.querySelector('input[name="q"]')) procurar(f); else avisar(); }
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
