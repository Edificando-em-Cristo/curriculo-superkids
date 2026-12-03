/* Currículo SuperKids 2027–2028
   Todo o conteúdo vem de curriculo.json. Para mudar textos, datas ou séries,
   edite só o curriculo.json; este arquivo cuida apenas de mostrar. */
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
  function telaInicio() {
    var degraus = dados.faixas.map(function (f, i) {
      var v = visual(f.id);
      var alturas = ['clamp(70px,8.5vw,120px)', 'clamp(110px,13vw,190px)', 'clamp(150px,18vw,260px)', 'clamp(190px,23vw,330px)', 'clamp(230px,28vw,400px)'];
      return '<a class="degrau" href="' + linkFaixa(f) + '" aria-label="' + esc(f.nome + ', ' + f.idade) + '">' +
        '<span class="degrau-selos">' + selos(f.id, '') + '</span>' +
        '<span class="degrau-barra" style="background:' + v.barra + ';height:calc(' + (alturas[i] || alturas[4]) + ' + var(--onda-h))"><span' +
        (v.escuro ? ' style="color:#F58345;-webkit-text-stroke:0"' : '') + '>' + esc(v.verbo) + '</span></span></a>';
    }).join('');

    var cartoes = dados.faixas.map(function (f) {
      var v = visual(f.id);
      return '<a class="cartao-faixa' + (v.escuro ? ' escuro' : '') + '" href="' + linkFaixa(f) + '" style="' + estiloFaixa(f.id) + '">' +
        '<span class="cartao-faixa-topo">' + (v.escuro ? img('logo-connect-branco.svg', f.nome, true) : selos(f.id, f.nome)) + '</span>' +
        '<span class="cartao-faixa-corpo">' +
        '<span class="meta">' + esc(f.idade) + ' · ciclo de ' + esc(f.ciclo) + '</span>' +
        '<h3>' + esc(f.nome) + '</h3>' +
        '<span class="palavra">' + esc(String(f.palavra).toLowerCase()) + '</span>' +
        '<p>' + esc(f.marco) + '</p>' +
        '<span class="ver">Ver o programa →</span></span></a>';
    }).join('');

    return '' +
      '<section class="hero"><span class="mancha" aria-hidden="true"></span>' +
      '<div class="largura hero-grade"><div class="hero-texto">' +
      '<span class="etiqueta">do berço aos 12 anos</span>' +
      '<h1>Uma jornada para crer, viver e amar Jesus.</h1>' +
      '<p>O currículo do SuperKids mostra o que cada criança vive em cada domingo, do Berçário à Connect. Cinco faixas, uma só direção: tudo aponta para Jesus.</p>' +
      '<div class="botoes"><a class="botao botao-principal" href="#faixas" data-rolar="faixas">Escolher uma faixa</a>' +
      '<a class="botao botao-secundario" href="#base" data-rolar="base">Como funciona</a></div></div>' +
      '<div class="degraus">' + degraus + '</div></div>' + ONDA + '</section>' +

      '<section id="base" class="secao base"><div class="largura">' +
      '<h2 class="secao-titulo">Cada domingo trabalha três coisas</h2>' +
      '<p class="secao-sub">Não basta saber. A criança precisa viver e amar aquilo que aprende. Por isso toda ministração tem um alvo para a cabeça, as mãos e o coração.</p>' +
      '<div class="eixos">' +
      '<div class="eixo"><span class="eixo-nome">crê</span><h3>O que ela sabe de Deus</h3><p>Ortodoxia: a verdade da Bíblia, contada do jeito que cada idade entende.</p></div>' +
      '<div class="eixo"><span class="eixo-nome">faz</span><h3>O que ela vive no culto</h3><p>Ortopraxia: um gesto, uma oração, uma atitude que ela pratica ali mesmo.</p></div>' +
      '<div class="eixo"><span class="eixo-nome">ama</span><h3>O que ela sente por Jesus</h3><p>Ortopatia: o afeto e a confiança que nascem quando ela conhece quem Ele é.</p></div>' +
      '</div><div class="faixa-jesus"><strong>tudo aponta para Jesus</strong><span>Cada ministração tem uma conexão com Cristo, e a mesma verdade volta mais funda a cada faixa, como uma espiral que cresce.</span></div>' +
      '<p class="mais-fundo"><a class="botao botao-secundario" href="#/fundamentos">Entenda por que fazemos assim →</a></p>' +
      '</div></section>' +

      '<section id="faixas" class="secao"><div class="largura">' +
      '<h2 class="secao-titulo">Escolha a faixa da sua criança</h2>' +
      '<p class="secao-sub">Cada faixa tem uma palavra, um alvo para o fim do ciclo e um plano de séries para o ano.</p>' +
      '<div class="cartoes-faixa">' + cartoes + '</div></div></section>' +

      '<section class="secao ancoras"><div class="largura ancoras-grade"><div>' +
      '<h2 class="secao-titulo">Duas datas em que todo mundo se encontra</h2>' +
      '<p class="secao-sub">Cada faixa segue o seu caminho, mas na Páscoa e no Natal todas falam da mesma história, cada uma do seu jeito. É a conversa que a família inteira pode ter em casa.</p></div>' +
      '<div class="ancoras-cartoes"><div class="ancora"><strong>Páscoa</strong><p>Jesus morreu e ressuscitou. Do "Jesus está vivo!" do Berçário ao "a Páscoa é a minha história" da Connect.</p></div>' +
      '<div class="ancora"><strong>Natal</strong><p>Jesus nasceu. Do "maior presente de Deus" ao "Emanuel, Deus conosco".</p></div></div></div></section>' +

      '<section class="secao"><div class="largura publicos">' +
      '<div class="publico" style="background:#FFF6BF"><h2>Para famílias</h2><p>Escolha a faixa da sua criança e veja o que ela vai viver em cada domingo. Toda série começa com uma mensagem para a família, e cada domingo traz um "Para casa".</p>' +
      '<a class="botao botao-principal" href="#faixas" data-rolar="faixas">Ver as faixas</a></div>' +
      '<div class="publico" style="background:#D6D7EC"><h2>Para quem ministra</h2><p>Cada domingo traz o texto-base, a afirmação, os três alvos e a conexão com Jesus. Prepare-se com antecedência pela série da sua faixa.</p>' +
      '<a class="botao botao-secundario" href="#faixas" data-rolar="faixas">Preparar minha ministração</a></div>' +
      '</div></section>';
  }

  function cartaoSerie(f, s, agoraChave) {
    var agora = agoraChave === chaveSerie(s);
    var festa = !!s.ancora;
    return '<a class="serie' + (festa ? ' festa' : '') + (agora ? ' agora' : '') + '" href="' + linkSerie(f, s) + '">' +
      '<span class="serie-cab"><span class="meta">' + esc(meses(s)) + '</span><span class="numero">' + esc(s.numero) + '</span></span>' +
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
        (ehProx ? '<em class="selo-texto">próximo domingo</em>' : '') + '</span>' +
        '<span class="mais" aria-hidden="true">' + (aberto ? '–' : '+') + '</span></button>' +
        '<div class="detalhe" id="' + id + '"' + (aberto ? '' : ' hidden') + '>' +
        (m.texto_base ? '<p class="texto-base">Texto-base: ' + esc(m.texto_base) + '</p>' : '') +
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
      '<span>' + esc(f.nome) + ' · ' + esc(periodo(s)) + ' · ' + s.ministracoes.length + ' domingos</span>' +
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
    document.title = (s ? s.titulo + ' · ' + f.nome + ' · ' : f ? f.nome + ' · ' : '') + 'Currículo SuperKids 2027–2028';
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

  fetch('curriculo.json', { cache: 'no-cache' })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (j) { dados = j; render(); })
    .catch(function () {
      main.innerHTML = '<p class="aviso">Não foi possível carregar o currículo agora. Atualize a página em instantes.</p>';
    });
})();
