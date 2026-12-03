(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var app = $('#app'), tab = 'fila', undoSnap = null, toastT;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function mins(ts) { return Math.max(0, Math.round((Date.now() - ts) / 60000)); }
  function dur(m) { return m < 60 ? m + ' min' : Math.floor(m / 60) + ' h ' + (m % 60 ? (m % 60) + ' min' : ''); }
  function hora(ts) { var d = new Date(ts); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  function fone(t) { t = String(t || '').replace(/\D/g, ''); if (t.length === 11) return '(' + t.slice(0, 2) + ') ' + t.slice(2, 7) + '-' + t.slice(7); if (t.length === 10) return '(' + t.slice(0, 2) + ') ' + t.slice(2, 6) + '-' + t.slice(6); return t; }
  function toast(msg, desfazer) {
    var t = $('#toast'); t.hidden = false; t.innerHTML = '<span>' + esc(msg) + '</span>' + (desfazer ? '<button type="button" data-undo>Desfazer</button>' : '');
    clearTimeout(toastT); toastT = setTimeout(function () { t.hidden = true; }, 6000);
  }

  function cab() { $('#negocio').textContent = Fila.D().cfg.nome || ''; }

  /* ---------- Fila ---------- */
  function telaFila() {
    app.innerHTML =
      '<section class="bloco novo"><h2>Chegou alguém?</h2><form id="fAdd" autocomplete="off">' +
      '<label>Nome<input id="a-n" required placeholder="Ex.: Carla"></label>' +
      '<div class="dupla"><label>Pessoas<div class="step"><button type="button" data-p="-1" aria-label="Menos uma pessoa">−</button><input id="a-p" inputmode="numeric" value="2" aria-label="Quantidade de pessoas"><button type="button" data-p="1" aria-label="Mais uma pessoa">+</button></div></label>' +
      '<label>WhatsApp (opcional)<input id="a-t" inputmode="tel" placeholder="(12) 99999-9999"></label></div>' +
      '<label>Observação (opcional)<input id="a-o" placeholder="Ex.: cadeirinha de bebê"></label>' +
      '<button class="btn primary block" type="submit">Colocar na fila</button></form></section>' +
      '<section aria-label="Fila de espera"><div class="cabfila"><h2>Na fila</h2><span id="cont"></span></div><div id="lista"></div></section>';
    pintaLista();
  }
  function pintaLista() {
    var l = $('#lista'); if (!l) return;
    var A = Fila.ativos(), cfg = Fila.D().cfg, R = Fila.resumo();
    $('#cont').textContent = A.length ? A.length + (A.length === 1 ? ' grupo' : ' grupos') + ' · ' + R.pessoasNa + ' pessoas' : '';
    if (!A.length) { l.innerHTML = '<div class="vazio"><b>Fila vazia</b><p>Quando alguém chegar, preencha o nome acima e toque em “Colocar na fila”.</p><button type="button" class="btn" data-demo>Ver com exemplos</button></div>'; return; }
    l.innerHTML = A.map(function (x, i) {
      var p = i + 1, m = mins(x.in), prev = Fila.previsao(x), cham = x.st === 'chamado', longo = m > cfg.min * 3 && !cham;
      var avisar = Fila.linkWa(x, 'e'), chamar = Fila.linkWa(x, 'c');
      return '<article class="item ' + (cham ? 'cham' : '') + '"><div class="pos" aria-label="Posição ' + p + '">' + p + '</div><div class="corpo">' +
        '<div class="l1"><b>' + esc(x.n) + '</b><span class="pes">' + x.p + (x.p === 1 ? ' pessoa' : ' pessoas') + '</span></div>' +
        '<div class="l2">' + (cham ? '<span class="tag ok">Chamado há ' + dur(mins(x.cham)) + '</span>' : '<span class="tag ' + (longo ? 'alerta' : '') + '">Esperando há ' + dur(m) + '</span>') +
        (!cham ? '<span class="prev">' + (prev ? 'previsão ~' + dur(prev) : 'é a próxima') + '</span>' : '') + '</div>' +
        (x.o ? '<div class="obs">' + esc(x.o) + '</div>' : '') + (x.t ? '<div class="tel">' + esc(fone(x.t)) + '</div>' : '') +
        '<div class="acoes">' +
        (chamar ? '<a class="btn primary" data-chamar="' + x.id + '" target="_blank" rel="noopener" href="' + esc(chamar) + '">' + (cham ? 'Chamar de novo' : 'Chamar no WhatsApp') + '</a>' : '<button type="button" class="btn primary" data-marcar="' + x.id + '">' + (cham ? 'Chamado' : 'Marcar como chamado') + '</button>') +
        '<button type="button" class="btn" data-sentou="' + x.id + '">Sentou</button>' +
        '<button type="button" class="btn leve" data-desistiu="' + x.id + '">Desistiu</button>' +
        (avisar && !cham ? '<a class="btn leve" target="_blank" rel="noopener" href="' + esc(avisar) + '">Avisar posição</a>' : '') +
        '</div></div></article>';
    }).join('');
  }

  /* ---------- Hoje ---------- */
  function telaHoje() {
    var R = Fila.resumo(), H = Fila.hoje().sort(function (a, b) { return b.in - a.in; });
    var nome = { espera: 'Na fila', chamado: 'Chamado', sentou: 'Sentou', desistiu: 'Desistiu' };
    app.innerHTML = '<section class="cards"><div class="num"><b>' + R.sentou + '</b><span>grupos atendidos</span></div><div class="num"><b>' + R.pessoas + '</b><span>pessoas atendidas</span></div><div class="num"><b>' + (R.media ? R.media + ' min' : '–') + '</b><span>espera média</span></div><div class="num"><b>' + R.desistiu + '</b><span>desistências</span></div></section>' +
      '<section class="bloco"><h2>Movimento de hoje</h2>' + (H.length ? '<ul class="hist">' + H.map(function (x) {
        return '<li><span class="h">' + hora(x.in) + '</span><span class="n">' + esc(x.n) + ' <small>' + x.p + 'p</small></span><span class="st ' + x.st + '">' + nome[x.st] + (x.fim && x.st === 'sentou' ? ' · espera ' + dur(Math.round(((x.cham || x.fim) - x.in) / 60000)) : '') + '</span></li>';
      }).join('') + '</ul>' : '<p class="dica">Ainda não há movimento hoje.</p>') + '</section>' +
      '<p class="dica pad">Desistência alta com espera acima de ' + (Fila.D().cfg.min * 3) + ' min? Avise a posição por WhatsApp para a pessoa saber quanto falta.</p>';
  }

  /* ---------- Ajustes ---------- */
  function telaAjustes() {
    var c = Fila.D().cfg;
    app.innerHTML = '<section class="bloco"><h2>Seu negócio</h2><form id="fCfg" autocomplete="off">' +
      '<label>Nome<input id="c-n" value="' + esc(c.nome) + '" placeholder="Ex.: Cantina da Vila"></label>' +
      '<label>WhatsApp do negócio<input id="c-t" inputmode="tel" value="' + esc(fone(c.tel)) + '" placeholder="(12) 99999-9999"></label>' +
      '<label>Minutos que cada mesa leva para liberar<input id="c-m" inputmode="numeric" value="' + c.min + '"></label>' +
      '<p class="dica">A previsão de cada pessoa é a posição na fila vezes esse tempo.</p>' +
      '<label>Mensagem ao entrar na fila<textarea id="c-e" rows="3">' + esc(c.msgE) + '</textarea></label>' +
      '<label>Mensagem de mesa pronta<textarea id="c-c" rows="3">' + esc(c.msgC) + '</textarea></label>' +
      '<p class="dica">Use {nome}, {negocio}, {pos} e {min} que o app troca sozinho.</p>' +
      '<button class="btn primary block" type="submit">Salvar</button></form></section>' +
      '<section class="bloco"><h2>Cartaz com QR Code</h2><p class="dica">O cliente aponta a câmera, abre o WhatsApp do negócio e pede para entrar na fila. Cole na porta ou no balcão.</p><button type="button" class="btn block" data-cartaz>Ver cartaz para imprimir</button></section>' +
      '<section class="bloco"><h2>Dados</h2><div class="grupo"><button type="button" class="btn" data-demo>Carregar exemplos</button><button type="button" class="btn" data-exp>Baixar cópia</button><label class="btn" tabindex="0">Restaurar cópia<input type="file" accept="application/json" id="imp" hidden></label><button type="button" class="btn leve" data-limpa>Limpar histórico</button></div><p class="dica">Os dados ficam só neste aparelho. Baixe uma cópia de vez em quando.</p></section>';
  }
  function cartaz() {
    var c = Fila.D().cfg, l = Fila.linkEntrada();
    if (!l) { toast('Cadastre o WhatsApp do negócio em Ajustes.'); return; }
    var d = document.createElement('div'); d.className = 'cartaz-wrap'; d.id = 'cartaz';
    d.innerHTML = '<div class="noprint barra"><button type="button" class="btn primary" data-print>Imprimir</button><button type="button" class="btn" data-fecha>Fechar</button></div><div class="poster"><p class="p1">Fila de espera</p><h1>' + esc(c.nome || 'Nosso espaço') + '</h1><div class="qrp">' + QR.svg(l, 360) + '</div><p class="p2">Aponte a câmera do celular e envie seu nome e quantas pessoas são.</p><p class="p3">Avisamos pelo WhatsApp quando sua mesa estiver pronta.</p></div>';
    document.body.appendChild(d); document.body.classList.add('imprimindo');
  }
  function fechaCartaz() { var d = $('#cartaz'); if (d) d.remove(); document.body.classList.remove('imprimindo'); }

  function ir(t) {
    tab = t; document.querySelectorAll('#abas button').forEach(function (b) { if (b.dataset.tab === t) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    ({ fila: telaFila, hoje: telaHoje, ajustes: telaAjustes })[t](); window.scrollTo(0, 0); cab();
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('button, a'); if (!b) return; var d = b.dataset;
    if (d.tab) return ir(d.tab);
    if (d.p) { var i = $('#a-p'); i.value = Math.max(1, (+i.value || 1) + +d.p); return; }
    if (d.undo !== undefined) { if (undoSnap) { Fila.restaurar(undoSnap); undoSnap = null; $('#toast').hidden = true; ir(tab); } return; }
    if (d.chamar) { Fila.chamar(d.chamar); setTimeout(pintaLista, 50); return; }
    if (d.marcar) { Fila.chamar(d.marcar); return pintaLista(); }
    if (d.sentou || d.desistiu) { undoSnap = Fila.snap(); var x = Fila.fechar(d.sentou || d.desistiu, d.sentou ? 'sentou' : 'desistiu'); pintaLista(); return toast(x.n + (d.sentou ? ' sentou.' : ' saiu da fila.'), true); }
    if (d.demo !== undefined) { Fila.demo(); cab(); return ir(tab); }
    if (d.cartaz !== undefined) return cartaz();
    if (d.print !== undefined) return window.print();
    if (d.fecha !== undefined) return fechaCartaz();
    if (d.exp !== undefined) { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([Fila.exportar()], { type: 'application/json' })); a.download = 'fila-facil-copia.json'; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500); return; }
    if (d.limpa !== undefined) { if (confirm('Apagar o histórico de quem já sentou ou desistiu? A fila atual continua.')) { Fila.limpar(); toast('Histórico apagado.'); } return; }
  });
  document.addEventListener('submit', function (e) {
    e.preventDefault();
    if (e.target.id === 'fAdd') {
      var x = Fila.add($('#a-n').value, $('#a-p').value, $('#a-t').value, $('#a-o').value);
      ir('fila'); toast(x.n + ' entrou na fila. Posição ' + Fila.pos(x) + '.'); setTimeout(function () { var n = $('#a-n'); if (n) n.focus(); }, 0);
    } else if (e.target.id === 'fCfg') {
      var c = Fila.D().cfg; c.nome = $('#c-n').value.trim(); c.tel = $('#c-t').value.replace(/\D/g, ''); c.min = Math.max(1, +$('#c-m').value || 10); c.msgE = $('#c-e').value || Fila.MSG_E; c.msgC = $('#c-c').value || Fila.MSG_C; Fila.salvar(); cab(); toast('Ajustes salvos.');
    }
  });
  document.addEventListener('change', function (e) {
    if (e.target.id !== 'imp' || !e.target.files[0]) return;
    var r = new FileReader(); r.onload = function () { try { Fila.importar(r.result); cab(); ir('ajustes'); toast('Cópia restaurada.'); } catch (err) { toast('Arquivo inválido.'); } }; r.readAsText(e.target.files[0]);
  });
  setInterval(function () { if (tab === 'fila' && !document.hidden) pintaLista(); }, 30000);
  ir('fila');
})();
