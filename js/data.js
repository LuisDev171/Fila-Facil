/* Regras da fila: tudo em localStorage, sem servidor. */
var Fila = (function () {
  var KEY = 'fila-facil-v1';
  var MSG_E = 'Olá, {nome}! Você entrou na fila do {negocio}. Posição: {pos}. Previsão: cerca de {min} min. Avisamos aqui quando a mesa estiver pronta.';
  var MSG_C = '{nome}, sua mesa no {negocio} está pronta! Pode vir. Esperamos por até 10 minutos.';
  var D;
  function novo() { return { cfg: { nome: '', tel: '', min: 10, msgE: MSG_E, msgC: MSG_C }, fila: [] }; }
  function carregar() { try { var x = JSON.parse(localStorage.getItem(KEY)); if (x && x.cfg && Array.isArray(x.fila)) { x.cfg.msgE = x.cfg.msgE || MSG_E; x.cfg.msgC = x.cfg.msgC || MSG_C; x.cfg.min = +x.cfg.min || 10; return x; } } catch (e) {} return novo(); }
  function salvar() { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) {} }
  D = carregar();
  function dia(ts) { var d = new Date(ts); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function ativo(x) { return x.st === 'espera' || x.st === 'chamado'; }
  function ativos() { return D.fila.filter(ativo).sort(function (a, b) { return a.in - b.in; }); }
  function hoje() { var h = dia(Date.now()); return D.fila.filter(function (x) { return dia(x.in) === h; }); }
  function pos(x) { return ativos().findIndex(function (y) { return y.id === x.id; }) + 1; }
  function previsao(x) { var p = pos(x); return p <= 1 ? 0 : (p - 1) * D.cfg.min; }
  function add(nome, pessoas, tel, obs) {
    var x = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), n: String(nome).trim(), p: Math.max(1, +pessoas || 1), t: String(tel || '').replace(/\D/g, ''), o: String(obs || '').trim(), in: Date.now(), st: 'espera' };
    D.fila.push(x); salvar(); return x;
  }
  function achar(id) { return D.fila.find(function (x) { return x.id === id; }); }
  function chamar(id) { var x = achar(id); if (x) { x.st = 'chamado'; x.cham = Date.now(); salvar(); } return x; }
  function fechar(id, st) { var x = achar(id); if (x) { x.st = st; x.fim = Date.now(); salvar(); } return x; }
  function snap() { return JSON.stringify(D.fila); }
  function restaurar(s) { D.fila = JSON.parse(s); salvar(); }
  function texto(modelo, x) {
    return String(modelo).replace(/\{nome\}/g, x.n.split(' ')[0]).replace(/\{negocio\}/g, D.cfg.nome || 'nosso espaço').replace(/\{pos\}/g, pos(x) || 1).replace(/\{min\}/g, previsao(x) || 'poucos');
  }
  function linkWa(x, qual) {
    var n = x.t; if (!n) return ''; if (n.length <= 11) n = '55' + n;
    return 'https://wa.me/' + n + '?text=' + encodeURIComponent(texto(qual === 'c' ? D.cfg.msgC : D.cfg.msgE, x));
  }
  function linkEntrada() { var n = String(D.cfg.tel || '').replace(/\D/g, ''); if (!n) return ''; if (n.length <= 11) n = '55' + n; return 'https://wa.me/' + n + '?text=' + encodeURIComponent('Olá! Quero entrar na fila. Nome: ____  Pessoas: ____'); }
  function resumo() {
    var h = hoje(), s = h.filter(function (x) { return x.st === 'sentou'; }), d = h.filter(function (x) { return x.st === 'desistiu'; });
    var esp = s.map(function (x) { return ((x.cham || x.fim) - x.in) / 60000; });
    return { na: ativos().length, pessoasNa: ativos().reduce(function (a, x) { return a + x.p; }, 0), sentou: s.length, pessoas: s.reduce(function (a, x) { return a + x.p; }, 0), desistiu: d.length, media: esp.length ? Math.round(esp.reduce(function (a, b) { return a + b; }, 0) / esp.length) : 0 };
  }
  function demo() {
    var n = Date.now(), m = 60000;
    D.cfg.nome = D.cfg.nome || 'Cantina da Vila'; D.cfg.tel = D.cfg.tel || '12992498702';
    D.fila = [
      { id: 'd1', n: 'Marcos Almeida', p: 4, t: '12991110001', o: 'Cadeirinha de bebê', in: n - 31 * m, st: 'chamado', cham: n - 2 * m },
      { id: 'd2', n: 'Carla Souza', p: 2, t: '12991110002', o: '', in: n - 22 * m, st: 'espera' },
      { id: 'd3', n: 'Família Prado', p: 6, t: '12991110003', o: 'Aniversário', in: n - 14 * m, st: 'espera' },
      { id: 'd4', n: 'Bruno Lima', p: 2, t: '', o: '', in: n - 6 * m, st: 'espera' },
      { id: 'd5', n: 'Helena Costa', p: 3, t: '12991110005', o: '', in: n - 70 * m, st: 'sentou', cham: n - 52 * m, fim: n - 50 * m },
      { id: 'd6', n: 'Rafael Nunes', p: 2, t: '12991110006', o: '', in: n - 64 * m, st: 'sentou', cham: n - 40 * m, fim: n - 38 * m },
      { id: 'd7', n: 'Paula Mendes', p: 5, t: '12991110007', o: '', in: n - 55 * m, st: 'desistiu', fim: n - 30 * m }
    ]; salvar();
  }
  return { D: function () { return D; }, salvar: salvar, ativos: ativos, hoje: hoje, pos: pos, previsao: previsao, add: add, achar: achar, chamar: chamar, fechar: fechar, snap: snap, restaurar: restaurar, linkWa: linkWa, linkEntrada: linkEntrada, resumo: resumo, demo: demo, MSG_E: MSG_E, MSG_C: MSG_C,
    exportar: function () { return JSON.stringify(D, null, 1); },
    importar: function (t) { var x = JSON.parse(t); if (!x || !x.cfg || !Array.isArray(x.fila)) throw new Error('arquivo inválido'); D = x; salvar(); },
    limpar: function () { D.fila = D.fila.filter(ativo); salvar(); },
    zerar: function () { D = novo(); salvar(); } };
})();
