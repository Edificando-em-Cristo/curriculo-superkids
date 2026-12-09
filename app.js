/* A Grande História da Bíblia · SuperKids 2027 (branch grande-historia)
   Todo o conteúdo vem de grande-historia.json. Para mudar textos, datas ou séries,
   edite só o grande-historia.json; este arquivo cuida apenas de mostrar. */
(function () {
  'use strict';

  // Visual de cada faixa (cores e selos do manual de marca)
  var VISUAL = {
    'bercario':     { cor: '#009EE3', clara: '#D1EBFA', texto: '#0077AD', verbo: 'pertencer', barra: '#009EE3', selos: ['tag-bercario.png'], largo: true },
    'maternal':     { cor: '#FDD900', clara: '#FFF6BF', texto: '#8A6A00', verbo: 'imitar',    barra: '#FDD900', selos: ['selo-k2.svg', 'selo-k3.svg'] },
    'pre-primario': { cor: '#A6CE38', clara: '#EEF6D6', texto: '#4F6A0A', verbo: 'contar',    barra: '#A6CE38', selos: ['selo-k4.svg', 'selo-k5.svg'] },
    'primario':     { cor: '#55C5D0', clara: '#DDF3F5', texto: '#19747D', verbo: 'explicar',  barra: '#55C5D0', selos: ['selo-k6a8.svg'], largo: true },
    'connect':      { cor: '#F58345', clara: '#FDE7DA', texto: '#B4531C', verbo: 'convicção', barra: '#231F20', selos: ['logo-connect.svg'], largo: true, escuro: true }
  };
  var PADRAO = { cor: '#583696', clara: '#F6F4FB', texto: '#583696', verbo: '', barra: '#583696', selos: [] };
  var MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  var MES_CURTO = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  var ONDA = '<svg class="onda" viewBox="0 0 1440 110" preserveAspectRatio="none" aria-hidden="true"><path d="M0 46C220 0 420 10 640 48S1080 120 1440 36V110H0Z" fill="#D6D7EC"/><path d="M0 86C260 36 520 64 760 88S1180 118 1440 66V110H0Z" fill="#D1EBFA"/></svg>';

  var dados = null;
  var main = document.getElementById('conteudo');
  var menu = document.getElementById('menu');
  var menuBotao = document.querySelector('.menu-botao');

  // ---------- utilidades ----------
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function visual(id) { return VISUAL[id] || PADRAO; }
  function estiloFaixa(id) {
    var v = visual(id);
    return '--cor:' + v.cor + ';--cor-clara:' + v.clara + ';--cor-texto:' + v.texto;
  }
  function img(nome, alt, largo) {
    return '<img src="assets/img/' + esc(nome) + '" alt="' + esc(alt || '') + '"' + (largo ? ' class="largo"' : '') + '>';
  }
  function selos(id, alt) {
    var v = visual(id);
    return v.selos.map(function (s, i) { return img(s, i === 0 ? alt : '', v.largo); }).join('');
  }
  function data(iso) {
    if (!iso) return null;
    var p = iso.split('-');
    return new Date(+p[0], +p[1] - 1, +p[2]);
  }
  function hoje() { var d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  function periodo(s) {
    var a = data(s.inicio), b = data(s.fim);
    if (!a) return '';
    if (!b || a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear()) {
      return a.getDate() + (b && b.getDate() !== a.getDate() ? ' a ' + b.getDate() : '') + ' de ' + MESES[a.getMonth()] + ' de ' + a.getFullYear();
    }
    var fimAno = b.getFullYear() !== a.getFullYear() ? ' de ' + a.getFullYear() : '';
    return a.getDate() + ' de ' + MESES[a.getMonth()] + fimAno + ' a ' + b.getDate() + ' de ' + MESES[b.getMonth()] + ' de ' + b.getFullYear();
  }
  function meses(s) {
    var a = data(s.inicio), b = data(s.fim);
    if (!a) return '';
    if (!b || a.getMonth() === b.getMonth()) return MES_CURTO[a.getMonth()] + ' ' + a.getFullYear();
    return MES_CURTO[a.getMonth()] + ' – ' + MES_CURTO[b.getMonth()] + ' ' + b.getFullYear();
  }
  function chaveSerie(s) { return s.ano + '-' + s.numero; }
  function linkFaixa(f) { return '#/faixa/' + f.id; }
  function linkSerie(f, s) { return '#/faixa/' + f.id + '/serie/' + chaveSerie(s); }
  function acharFaixa(id) { return dados.faixas.filter(function (f) { return f.id === id; })[0]; }
  function anos(f) {
    var lista = [];
    f.series.forEach(function (s) { if (lista.indexOf(s.ano) < 0) lista.push(s.ano); });
    return lista;
  }
  function domingos(f) { return f.series.reduce(function (n, s) { return n + s.ministracoes.length; }, 0); }

  // A próxima ministração da faixa (hoje ou depois)
  function proxima(f) {
    var h = hoje();
    for (var i = 0; i < f.series.length; i++) {
      var ms = f.series[i].ministracoes;
      for (var j = 0; j < ms.length; j++) {
        var d = data(ms[j].data);
        if (d && d >= h) return { serie: f.series[i], min: ms[j] };
      }
    }
    return null;
  }

  // ---------- menu ----------
  function montarMenu(rotaFaixa) {
    var html = '<a href="#/"' + (!rotaFaixa ? ' aria-current="page"' : '') + '>Início</a>';
    dados.faixas.forEach(function (f) {
      html += '<a href="' + linkFaixa(f) + '"' + (rotaFaixa === f.id ? ' aria-current="page"' : '') + '>' + esc(f.nome) + '</a>';
    });
    html += '<a href="#/fundamentos"' + (rotaFaixa === 'fundamentos' ? ' aria-current="page"' : '') + '>Fundamentos</a>';
    menu.innerHTML = html;
  }
  menuBotao.addEventListener('click', function () {
    var aberto = menu.classList.toggle('aberto');
    menuBotao.setAttribute('aria-expanded', aberto ? 'true' : 'false');
  });
  function fecharMenu() { menu.classList.remove('aberto'); menuBotao.setAttribute('aria-expanded', 'false'); }

  // ---------- telas ----------
  var COR_ATO = ['#55C5D0', '#F05B72', '#E0B800', '#583696', '#7FA81F', '#F58345'];
  function telaInicio() {
    var torre = dados.atos.slice().reverse().map(function (a) {
      return '<a class="bloco" href="#atos" data-rolar="atos" style="--c:' + COR_ATO[a.numero - 1] + ';--w:' + (100 - (a.numero - 1) * 7) + '%">' +
        '<span class="bloco-num">' + a.numero + '</span><span class="bloco-nome">' + esc(a.nome) + '</span></a>';
    }).join('');

    var atos = dados.atos.map(function (a) {
      var ms = [];
      var gh = dados.faixas.filter(function (f) { return f.trilha === 'grande-historia'; })[0];
      gh.series.forEach(function (s) { if (s.ato === a.numero) ms = ms.concat(s.ministracoes); });
      var ini = ms.length ? data(ms[0].data) : null, fim = ms.length ? data(ms[ms.length - 1].data) : null;
      var quando = ini ? ini.getDate() + ' ' + MES_CURTO[ini.getMonth()] + ' a ' + fim.getDate() + ' ' + MES_CURTO[fim.getMonth()] : '';
      return '<li class="ato" style="--c:' + COR_ATO[a.numero - 1] + '">' +
        '<span class="ato-num">' + a.numero + '</span>' +
        '<div><span class="meta">' + esc(a.textos) + ' · ' + esc(quando) + ' · ' + ms.length + ' domingos</span>' +
        '<h3>' + esc(a.nome) + '</h3><p class="ato-frase">“' + esc(a.frase) + '”</p></div></li>';
    }).join('');

    var cartoes = dados.faixas.map(function (f) {
      var v = visual(f.id);
      return '<a class="cartao-faixa' + (v.escuro ? ' escuro' : '') + '" href="' + linkFaixa(f) + '" style="' + estiloFaixa(f.id) + '">' +
        '<span class="cartao-faixa-topo">' + (v.escuro ? img('logo-connect-branco.svg', f.nome, true) : selos(f.id, f.nome)) + '</span>' +
        '<span class="cartao-faixa-corpo">' +
        '<span class="trilha-tag' + (f.trilha === 'faixas' ? ' por-faixa' : '') + '">' + (f.trilha === 'faixas' ? 'currículo por faixas' : 'a grande história') + '</span>' +
        '<span class="meta">' + esc(f.idade) + ' · ' + domingos(f) + ' domingos</span>' +
        '<h3>' + esc(f.nome) + '</h3>' +
        '<span class="palavra">' + esc(String(f.palavra).toLowerCase()) + '</span>' +
        '<p>' + esc(f.marco) + '</p>' +
        '<span class="ver">Ver o plano →</span></span></a>';
    }).join('');

    return '' +
      '<section class="hero"><span class="mancha" aria-hidden="true"></span>' +
      '<div class="largura hero-grade"><div class="hero-texto">' +
      '<span class="etiqueta">2027 · a igreja inteira na mesma história</span>' +
      '<h1>A Grande História da Bíblia</h1>' +
      '<p>Em 2027 a Edificando percorre a Bíblia como uma só história, de Gênesis ao Apocalipse, em 47 domingos. No SuperKids, as crianças ouvem a mesma história que os pais, no mesmo domingo, do jeito de cada idade.</p>' +
      '<div class="botoes"><a class="botao botao-principal" href="#faixas" data-rolar="faixas">Escolher uma faixa</a>' +
      '<a class="botao botao-secundario" href="#atos" data-rolar="atos">Os seis atos</a></div></div>' +
      '<div class="torre" aria-label="Os seis atos da história, empilhados como blocos">' + torre + '</div></div>' + ONDA + '</section>' +

      '<section id="atos" class="secao base"><div class="largura">' +
      '<h2 class="secao-titulo">' + esc(dados.pergunta_ancora) + '</h2>' +
      '<p class="secao-sub">A cada ato, a resposta ganha uma frase. Em dezembro, as crianças e a igreja inteira contam a Bíblia de cor, em seis frases.</p>' +
      '<ol class="atos">' + atos + '</ol></div></section>' +

      '<section class="secao"><div class="largura">' +
      '<h2 class="secao-titulo">O que cada domingo traz</h2>' +
      '<div class="eixos">' +
      '<div class="eixo"><span class="eixo-nome">a história</span><h3>A mesma da igreja</h3><p>O texto-base é o mesmo do culto dos adultos. A família pode conversar sobre a mesma história no almoço.</p></div>' +
      '<div class="eixo"><span class="eixo-nome">a pergunta</span><h3>O catecismo</h3><p>Uma pergunta por domingo, igual para a igreja toda, com uma resposta do tamanho de cada faixa.</p></div>' +
      '<div class="eixo"><span class="eixo-nome">crê, faz, ama</span><h3>Os três alvos</h3><p>O que a criança crê, o que pratica e o que ama. Os alvos de cada faixa não mudam.</p></div>' +
      '</div><div class="faixa-jesus"><strong>tudo aponta para Jesus</strong><span>Até no Antigo Testamento, cada domingo mostra como a promessa de Deus se cumpre em Jesus: Deus prometeu… e Jesus cumpriu!</span></div>' +
      '</div></section>' +

      '<section id="faixas" class="secao"><div class="largura">' +
      '<h2 class="secao-titulo">Escolha a faixa da sua criança</h2>' +
      '<p class="secao-sub">Berçário e Maternal seguem o currículo por faixas, pensado para os pequenos. Pré-primário, Primário e Connect acompanham A Grande História, junto com a igreja.</p>' +
      '<div class="cartoes-faixa">' + cartoes + '</div></div></section>' +

      '<section class="secao ancoras"><div class="largura ancoras-grade"><div>' +
      '<h2 class="secao-titulo">Páscoa e Natal dentro da história</h2>' +
      '<p class="secao-sub">Na Grande História, as datas especiais caem dentro da série da semana, e o Kids faz a ponte para Jesus. Berçário e Maternal têm séries próprias de Páscoa e Natal.</p></div>' +
      '<div class="ancoras-cartoes"><div class="ancora"><strong>Páscoa</strong><p>28 de março. A promessa a Abraão e o cordeiro que Deus provê levam ao túmulo vazio.</p></div>' +
      '<div class="ancora"><strong>Natal</strong><p>19 de dezembro. A história termina onde começou: Deus conosco, para sempre.</p></div></div></div></section>';
  }

  function cartaoSerie(f, s, agoraChave) {
    var agora = agoraChave === chaveSerie(s);
    var festa = !!s.ancora;
    return '<a class="serie' + (festa ? ' festa' : '') + (agora ? ' agora' : '') + '" href="' + linkSerie(f, s) + '">' +
      '<span class="serie-cab"><span class="meta">' + (s.ato ? 'Ato ' + esc(s.ato) + ' · ' : '') + esc(meses(s)) + '</span><span class="numero">' + esc(s.numero) + '</span></span>' +
      '<h3>' + esc(s.titulo) + '</h3><p>' + esc(s.ideia_sintese) + '</p>' +
      '<span class="serie-pe"><span class="meta">' + s.ministracoes.length + ' domingos' + (s.versiculo ? ' · ' + esc(String(s.versiculo).replace(/\s*\(sugestão\)/, '')) : '') + '</span>' +
      (festa ? '<span class="selo-texto festa">' + esc(s.ancora) + '</span>' : '') +
      (agora ? '<span class="selo-texto">próximo domingo</span>' : '') +
      '</span></a>';
  }

  function telaFaixa(f) {
    var v = visual(f.id);
    var prox = proxima(f);
    var agoraChave = prox ? chaveSerie(prox.serie) : null;
    var listaAnos = anos(f);
    var plano = listaAnos.map(function (ano) {
      var doAno = f.series.filter(function (s) { return s.ano === ano; });
      return (listaAnos.length > 1 ? '<h3 class="ano-titulo">Ano ' + esc(ano) + '</h3>' : '') +
        '<div class="series">' + doAno.map(function (s) { return cartaoSerie(f, s, agoraChave); }).join('') + '</div>';
    }).join('');
    var primeira = f.series[0], ultima = f.series[f.series.length - 1];
    var intervalo = primeira && ultima && primeira.inicio && ultima.fim ?
      MESES[data(primeira.inicio).getMonth()] + ' de ' + data(primeira.inicio).getFullYear() + ' a ' + MESES[data(ultima.fim).getMonth()] + ' de ' + data(ultima.fim).getFullYear() : '';

    return '' +
      '<section class="faixa-hero" style="' + estiloFaixa(f.id) + '"><span class="mancha" aria-hidden="true"></span>' +
      '<div class="largura"><a class="voltar" href="#/">← Todas as faixas</a>' +
      '<div class="faixa-hero-grade"><div class="faixa-hero-texto">' +
      '<div class="faixa-selos">' + selos(f.id, f.nome) + '</div>' +
      '<h1>' + esc(f.nome) + '</h1>' +
      '<p class="meta-grande">' + esc(f.idade) + ' · ciclo de ' + esc(f.ciclo) + ' · ' + f.series.length + ' séries · ' + domingos(f) + ' domingos</p>' +
      '<p class="marco">"' + esc(f.marco) + '"</p></div>' +
      '<div class="cartao-palavra"><span class="folks">' + esc(String(f.palavra).toLowerCase()) + '</span>' +
      '<p>A palavra que resume esta faixa. Ela guia o que a criança vive em cada domingo.</p></div>' +
      '</div></div>' +
      '<svg class="onda" viewBox="0 0 1440 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 46C240 0 460 16 700 50S1120 116 1440 36V100H0Z" fill="#FFFFFF"/></svg></section>' +

      '<section class="secao" style="padding-top:20px"><div class="largura">' +
      '<h2 class="secao-titulo" style="font-size:clamp(24px,2.8vw,32px)">Ao fim do ciclo, a criança…</h2>' +
      '<div class="alvos">' +
      '<div class="alvo"><span class="folks">crê</span><p>' + esc(f.alvos.cre) + '</p></div>' +
      '<div class="alvo"><span class="folks">faz</span><p>' + esc(f.alvos.faz) + '</p></div>' +
      '<div class="alvo"><span class="folks">ama</span><p>' + esc(f.alvos.ama) + '</p></div>' +
      '</div></div></section>' +

      '<section class="secao plano" style="' + estiloFaixa(f.id) + '"><div class="largura">' +
      '<div class="plano-cab"><div><h2 class="secao-titulo">O plano ' + (listaAnos.length > 1 ? 'do ciclo' : 'do ano') + '</h2>' +
      '<p class="secao-sub" style="margin-top:6px">' + esc(intervalo ? intervalo.charAt(0).toUpperCase() + intervalo.slice(1) + '. ' : '') + 'Toque numa série para ver os domingos.</p></div>' +
      '<div class="legenda"><span><i style="background:#583696"></i>Próximo domingo</span><span><i style="background:#F05B72"></i>Páscoa ou Natal</span></div></div>' +
      plano + '</div></section>';
  }

  function eixoBloco(nome, valor) {
    if (valor === null || valor === undefined || valor === false || valor === '') {
      return '<div class="vazio"><span class="folks">' + nome + '</span><p>Não é alvo deste domingo.</p></div>';
    }
    if (valor === true) {
      return '<div><span class="folks">' + nome + '</span><p>Trabalhado neste domingo.</p></div>';
    }
    return '<div><span class="folks">' + nome + '</span><p>' + esc(valor) + '</p></div>';
  }

  function telaSerie(f, s) {
    var idx = f.series.indexOf(s);
    var ant = f.series[idx - 1], prox = f.series[idx + 1];
    var proxMin = proxima(f);
    var abrir = proxMin && proxMin.serie === s ? s.ministracoes.indexOf(proxMin.min) : 0;
    var lista = s.ministracoes.map(function (m, i) {
      var d = data(m.data);
      var aberto = i === abrir;
      var id = 'dom-' + i;
      var ehProx = proxMin && proxMin.min === m;
      return '<article class="domingo' + (aberto ? ' aberto' : '') + '">' +
        '<button type="button" aria-expanded="' + aberto + '" aria-controls="' + id + '">' +
        '<span class="data"><b>' + (d ? String(d.getDate()).padStart(2, '0') : '–') + '</b><span>' + (d ? MESES[d.getMonth()] : '') + '</span></span>' +
        '<span class="domingo-titulo"><b>' + esc(m.titulo) + '</b><span>' + esc(m.afirmacao) + '</span>' +
        (m.data_especial ? '<em class="selo-texto festa">' + esc(m.data_especial) + '</em>' : '') +
        (ehProx ? '<em class="selo-texto">próximo domingo</em>' : '') + '</span>' +
        '<span class="mais" aria-hidden="true">' + (aberto ? '–' : '+') + '</span></button>' +
        '<div class="detalhe" id="' + id + '"' + (aberto ? '' : ' hidden') + '>' +
        (m.texto_base ? '<p class="texto-base">Texto-base: ' + esc(m.texto_base) + (m.titulo_igreja && m.titulo_igreja !== m.titulo ? ' · Na igreja: “' + esc(m.titulo_igreja) + '”' : '') + '</p>' : '') +
        (m.pergunta ? '<div class="caixa catecismo"><span class="folks">a pergunta do domingo</span><b>' + esc(m.pergunta) + '</b><span>' + esc(m.resposta) + '</span></div>' : '') +
        '<div class="eixos-domingo">' + eixoBloco('crê', m.cre) + eixoBloco('faz', m.faz) + eixoBloco('ama', m.ama) + '</div>' +
        (m.conexao_cristologica ? '<div class="caixa jesus"><span class="folks">aponta para Jesus</span><span>' + esc(m.conexao_cristologica) + '</span></div>' : '') +
        (m.para_casa ? '<div class="caixa casa"><span class="folks">para casa</span><span>' + esc(m.para_casa) + '</span></div>' : '') +
        (m.recursos ? '<p class="recursos">Recursos: ' + esc(m.recursos) + '</p>' : '') +
        '</div></article>';
    }).join('');

    return '' +
      '<section class="serie-hero" style="' + estiloFaixa(f.id) + '"><span class="mancha" aria-hidden="true"></span>' +
      '<div class="largura"><a class="voltar" href="' + linkFaixa(f) + '">← ' + esc(f.nome) + '</a>' +
      '<div class="serie-hero-grade" style="margin-top:16px"><div class="serie-hero-texto">' +
      '<div class="serie-info"><span class="pilula-serie"><b>' + esc(s.numero) + '</b>série ' + esc(s.numero) + (anos(f).length > 1 ? ' · ano ' + esc(s.ano) : '') + '</span>' +
      '<span>' + esc(f.nome) + (s.ato ? ' · Ato ' + esc(s.ato) : '') + ' · ' + esc(periodo(s)) + ' · ' + s.ministracoes.length + ' domingos</span>' +
      (s.ancora ? '<span class="selo-texto festa">' + esc(s.ancora) + '</span>' : '') + '</div>' +
      '<h1>' + esc(s.titulo) + '</h1>' +
      '<p class="frase">' + esc(s.ideia_sintese) + '</p>' +
      '<p class="frase-nota">A frase da série. Repita em todo domingo, em casa e no caminho.</p></div>' +
      (s.versiculo ? '<div class="cartao-versiculo"><span class="meta">Versículo da série</span><span class="folks">' + esc(String(s.versiculo).replace(/\s*\(sugestão\)/, '')) + '</span></div>' : '') +
      '</div></div></section>' +

      '<section class="secao"><div class="largura serie-corpo">' +
      '<div style="flex:999 1 620px"><h2 class="secao-titulo" style="font-size:clamp(26px,3vw,34px)">Os domingos desta série</h2>' +
      '<div class="domingos">' + lista + '</div></div>' +
      '<aside class="lateral">' +
      (s.mensagem_abertura ? '<div class="lateral-bloco" style="background:#D1EBFA"><span class="meta">Mensagem aos pais · início da série</span><h2>Para a família</h2><p>' + esc(s.mensagem_abertura) + '</p>' +
        '<p class="nota">Enviada no primeiro domingo da série. A cada semana, a família recebe também o "Para casa" do domingo.</p></div>' : '') +
      '<div class="vizinhas">' +
      (ant ? '<a href="' + linkSerie(f, ant) + '"><small>← Série anterior</small><b>' + esc(ant.titulo) + '</b></a>' : '') +
      (prox ? '<a class="prox" href="' + linkSerie(f, prox) + '"><small>Próxima série →</small><b>' + esc(prox.titulo) + '</b></a>' : '') +
      '</div></aside></div></section>';
  }

  // ---------- fundamentos (conteúdo em fundamentos.html) ----------
  var fundamentosHtml = null;
  function telaFundamentos() {
    montarMenu('fundamentos');
    fecharMenu();
    document.title = 'Fundamentos · Currículo SuperKids 2027–2028';
    function mostrar() { main.innerHTML = '<div class="fundamentos">' + fundamentosHtml + '</div>'; window.scrollTo(0, 0); }
    if (fundamentosHtml !== null) return mostrar();
    main.innerHTML = '<p class="carregando">Carregando…</p>';
    fetch('fundamentos.html', { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(function (t) { fundamentosHtml = t; if ((location.hash || '').indexOf('#/fundamentos') === 0) mostrar(); })
      .catch(function () { main.innerHTML = '<p class="aviso">Não foi possível carregar esta página agora. <a href="#/">Voltar ao início</a></p>'; });
  }

  // ---------- rotas ----------
  function render() {
    var h = location.hash || '#/';
    var partes = h.replace(/^#\/?/, '').split('/');
    var f = null, s = null, html;
    if (partes[0] === 'faixa' && partes[1]) {
      f = acharFaixa(partes[1]);
      if (f && partes[2] === 'serie' && partes[3]) {
        s = f.series.filter(function (x) { return chaveSerie(x) === partes[3]; })[0];
      }
    } else if (partes[0] === 'fundamentos') {
      telaFundamentos();
      return;
    } else if (partes[0] && partes[0] !== '' && document.getElementById(partes[0])) {
      return; // âncora dentro da página
    }
    if (partes[0] === 'faixa' && !f) html = '<p class="aviso">Faixa não encontrada. <a href="#/">Voltar ao início</a></p>';
    else if (f && partes[2] === 'serie' && !s) html = '<p class="aviso">Série não encontrada. <a href="' + linkFaixa(f) + '">Ver o plano do ' + esc(f.nome) + '</a></p>';
    else if (s) html = telaSerie(f, s);
    else if (f) html = telaFaixa(f);
    else html = telaInicio();
    main.innerHTML = html;
    montarMenu(f ? f.id : null);
    fecharMenu();
    document.title = (s ? s.titulo + ' · ' + f.nome + ' · ' : f ? f.nome + ' · ' : '') + 'A Grande História da Bíblia · SuperKids';
    window.scrollTo(0, 0);
  }

  main.addEventListener('click', function (e) {
    var rolar = e.target.closest('[data-rolar]');
    if (rolar) {
      var alvo = document.getElementById(rolar.getAttribute('data-rolar'));
      if (alvo) { e.preventDefault(); alvo.scrollIntoView(); }
      return;
    }
    var botao = e.target.closest('.domingo > button');
    if (botao) {
      var art = botao.parentNode, det = art.querySelector('.detalhe');
      var abrir = det.hidden;
      det.hidden = !abrir;
      art.classList.toggle('aberto', abrir);
      botao.setAttribute('aria-expanded', abrir ? 'true' : 'false');
      botao.querySelector('.mais').textContent = abrir ? '–' : '+';
    }
  });
  window.addEventListener('hashchange', render);

  fetch('grande-historia.json', { cache: 'no-cache' })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (j) { dados = j; render(); })
    .catch(function () {
      main.innerHTML = '<p class="aviso">Não foi possível carregar o currículo agora. Atualize a página em instantes.</p>';
    });
})();
