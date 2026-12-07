/* Teclado do telemóvel e ecrã desviado no iPhone — correção reutilizável (v2).

   O problema: no iPhone o teclado não encolhe a página, fica por cima dela.
   O que é `position: fixed` (folhas que sobem de baixo, janelas, barras)
   arruma-se pela "viewport de layout", e o que se VÊ é a "viewport visual".
   Até ao iOS 26 as duas andavam juntas, ou o browser empurrava a página até
   se ver o campo; agora já não:
   - com o teclado aberto, uma folha colada ao fundo fica por trás dele, com
     o campo onde se escreve;
   - depois de o teclado fechar, a parte visível pode ficar DESVIADA (o
     `visualViewport.offsetTop` não volta a 0 — bug do WebKit no iOS 26,
     developer.apple.com/forums/thread/800125), e tudo o que é fixo fica
     desviado pelo mesmo tanto.
   Acontece no Safari, no Chrome e em qualquer outro browser do iPhone (são
   todos obrigados a usar o WebKit), e na app instalada no ecrã inicial.

   A correção: segue-se a parte visível (window.visualViewport) e publica-se
   no <html>, para o CSS de cada app pôr o que é fixo onde se vê:
     .vv-segue        as duas discordam (teclado aberto ou ecrã desviado):
                      as folhas e janelas passam a ocupar só a parte visível
     .teclado-aberto  um campo tem o foco e o teclado tapa parte do ecrã: a
                      folha não pode passar da altura que sobra
     .ecra-desviado   sem teclado, desviado há mais de 300 ms (o bug): as
                      barras e botões fixos também seguem a parte visível.
                      Com o teclado aberto ficam onde estão — um botão a
                      boiar por cima do teclado só tapava o que se escreve
     --vv-top         onde começa a parte visível (px)
     --vv-h           a altura da parte visível (px)
     --vv-bottom      quanto do fundo fica por baixo do que se vê (px): a
                      altura do teclado; negativo se desviada para cima
   Quando as duas concordam (o costume, e sempre fora do iPhone) as classes
   saem e fica o CSS de sempre.
   Com o teclado aberto, o campo com o foco rola-se para dentro da sua caixa
   (o corpo da folha), por cima do teclado. E no iPhone, quando a rolagem
   assenta, volta a pôr-se a mesma seleção no campo: às vezes o WebKit não
   redesenha o cursor e ele fica a piscar onde o campo estava.

   Não depende de nada da app. Para usar noutra: carregar este ficheiro
   (<script src="teclado.js"></script>) e acrescentar ao CSS regras como
   estas, com as classes dessa app (.fundo = o fundo escuro em position:
   fixed e inset: 0; .folha = o painel que sobe dentro dele; .barra = uma
   barra fixa no fundo do ecrã):

     html.vv-segue .fundo { top: var(--vv-top, 0px); bottom: auto; height: var(--vv-h, 100%); }
     html.teclado-aberto .folha { max-height: calc(var(--vv-h, 100vh) - 10px); }
     html.ecra-desviado .barra { bottom: var(--vv-bottom, 0px); }

   Feito a partir da correção da Garrafeira (05/12/2026). Testado no
   Chromium com o visualViewport a fingir o teclado e o desvio; num iPhone a
   sério, ainda não. */
(function () {
  "use strict";
  const vv = window.visualViewport;
  if (!vv) return;
  const raiz = document.documentElement;

  const MIN_TECLADO = 60;    // px a menos na parte visível, com um campo focado
  const MIN_DESVIO = 2;      // px de desvio que já contam
  const ESPERA_DESVIO = 300; // ms: o teclado a fechar passa por um desvio a meio da animação
  const FOLGA = 16;          // px entre o campo e o teclado (ou o cimo da caixa)

  const instalada = navigator.standalone === true ||
    !!(window.matchMedia && matchMedia("(display-mode: standalone)").matches);
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  // A altura onde o que é fixo se arruma, medida num elemento fixo invisível
  // de cima a baixo: no Safari com a barra recolhida, o innerHeight e o
  // clientHeight não dão esta altura.
  let sonda = null;
  function alturaLayout() {
    if (!document.body) return 0;
    if (!sonda || !sonda.isConnected) {
      sonda = document.createElement("div");
      sonda.setAttribute("aria-hidden", "true");
      sonda.style.cssText = "position:fixed;top:0;bottom:0;left:0;width:0;visibility:hidden;pointer-events:none;z-index:-1";
      document.body.appendChild(sonda);
    }
    return sonda.getBoundingClientRect().height;
  }

  // Um campo que abre o teclado (ou a roda de um seletor).
  function editavel(el) {
    if (!el || el === document.body || !el.tagName) return false;
    if (el.isContentEditable) return true;
    if (el.disabled || el.readOnly) return false;
    if (el.tagName === "TEXTAREA" || el.tagName === "SELECT") return true;
    return el.tagName === "INPUT" &&
      !/^(button|submit|reset|checkbox|radio|range|color|file|image|hidden)$/i.test(el.type || "text");
  }

  // O campo com o foco, à vista dentro da caixa que rola, acima do teclado.
  // Sem caixa (o campo está na página) o browser trata do scroll.
  function campoAVista() {
    const el = document.activeElement;
    if (!editavel(el) || !raiz.classList.contains("teclado-aberto")) return;
    let caixa = el.parentElement;
    while (caixa && caixa !== document.body && caixa !== raiz) {
      const oy = getComputedStyle(caixa).overflowY;
      if ((oy === "auto" || oy === "scroll") && caixa.scrollHeight > caixa.clientHeight + 1) break;
      caixa = caixa.parentElement;
    }
    if (!caixa || caixa === document.body || caixa === raiz) return;
    const r = el.getBoundingClientRect(), c = caixa.getBoundingClientRect();
    const cima = Math.max(c.top, vv.offsetTop);
    const baixo = Math.min(c.bottom, vv.offsetTop + vv.height);
    if (baixo - cima < 40) return;
    if (r.bottom > baixo - FOLGA && r.top > cima + FOLGA) {
      // sobe o necessário, mas nunca ao ponto de o cimo do campo sair
      caixa.scrollTop += Math.min(r.bottom - (baixo - FOLGA), r.top - (cima + FOLGA));
    } else if (r.top < cima + FOLGA) {
      caixa.scrollTop -= (cima + FOLGA) - r.top;
    }
  }

  let quadro = 0, mostrar = false, desviadoDesde = 0;
  const ultimo = {};
  function variavel(nome, px) {
    if (ultimo[nome] === px) return;
    ultimo[nome] = px;
    raiz.style.setProperty(nome, px + "px");
  }

  function aplicar() {
    quadro = 0;
    const H = alturaLayout();
    if (!H) return;
    const t = Math.round(vv.offsetTop), h = Math.round(vv.height);
    const ed = editavel(document.activeElement);
    const teclado = ed && H - h >= MIN_TECLADO;
    // Desviada sem teclado: o bug. A parte visível MAIOR do que a de layout
    // só conta na app instalada (no Safari é a barra a recolher a meio de um
    // scroll). Só pega ao fim de 300 ms: o teclado a fechar passa por aqui.
    const desviadoAgora = !ed && (Math.abs(t) >= MIN_DESVIO || (instalada && h - H >= 40));
    if (!desviadoAgora) desviadoDesde = 0;
    else if (!desviadoDesde) { desviadoDesde = Date.now(); setTimeout(pedir, ESPERA_DESVIO + 30); }
    const desviado = desviadoAgora && Date.now() - desviadoDesde >= ESPERA_DESVIO;
    const segue = teclado || Math.abs(t) >= MIN_DESVIO || h - H >= MIN_DESVIO;
    if (segue) {
      variavel("--vv-top", t);
      variavel("--vv-h", h);
      variavel("--vv-bottom", Math.round(H - vv.offsetTop - vv.height));
    }
    raiz.classList.toggle("vv-segue", segue);
    raiz.classList.toggle("teclado-aberto", segue && teclado);
    raiz.classList.toggle("ecra-desviado", segue && desviado);
    if (teclado && mostrar) campoAVista();
    mostrar = false;
  }

  // Um pedido por frame, por muitos eventos que cheguem durante a animação
  // do teclado. Arrastar a parte visível (o scroll dela) só reposiciona; o
  // resto (o teclado a abrir, o foco a mudar) traz também o campo à vista.
  function pedir(e) {
    if (!e || e.type !== "scroll") mostrar = true;
    if (!quadro) quadro = requestAnimationFrame(aplicar);
  }

  // No iPhone, com a folha (ou o ecrã) a rolar por baixo de um campo, o
  // cursor às vezes fica desenhado onde o campo estava. Quando a rolagem
  // assenta, volta a pôr-se a MESMA seleção, o que o obriga a redesenhá-lo.
  // Não muda o que está escrito.
  let cursorT = 0;
  function cursorAcertar() {
    clearTimeout(cursorT);
    cursorT = setTimeout(() => {
      const el = document.activeElement;
      if (!el || !(el.tagName === "TEXTAREA" ||
        (el.tagName === "INPUT" && /^(text|url|search|tel|password|email)$/.test(el.type)))) return;
      try {
        const a = el.selectionStart, b = el.selectionEnd, d = el.selectionDirection;
        if (a != null) el.setSelectionRange(a, b, d || "none");
      } catch (_) { /* campo sem seleção */ }
    }, 120);
  }

  vv.addEventListener("resize", pedir);
  vv.addEventListener("scroll", pedir);
  window.addEventListener("resize", pedir);
  window.addEventListener("pageshow", pedir);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") pedir(); });
  // o teclado anima durante ~300 ms: mede-se já e outra vez no fim
  document.addEventListener("focusin", () => { pedir(); setTimeout(pedir, 350); setTimeout(campoAVista, 420); });
  document.addEventListener("focusout", () => { pedir(); setTimeout(pedir, 350); setTimeout(pedir, 800); });
  if (ios) {
    vv.addEventListener("resize", cursorAcertar);
    vv.addEventListener("scroll", cursorAcertar);
    document.addEventListener("scroll", (e) => {
      const el = document.activeElement;
      if (el && e.target && e.target.contains && e.target.contains(el)) cursorAcertar();
    }, true);
  }
  pedir();
})();
