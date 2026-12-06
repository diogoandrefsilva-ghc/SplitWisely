/* Teclado do telemóvel por cima dos pop-ups — correção reutilizável.

   O problema: no iPhone o teclado não encolhe a página, fica por cima dela.
   Um pop-up em `position: fixed` encostado ao fundo do ecrã fica tapado
   pelo teclado, e o campo onde se escreve fica tapado com ele. Até ao iOS 26
   o browser empurrava a página para cima até se ver o campo; agora isso já
   não é de confiança. Acontece no Safari, no Chrome e em qualquer outro
   browser do iPhone (são todos obrigados a usar o mesmo motor, o WebKit) e
   também na app instalada no ecrã inicial.

   A correção: em vez de contar com o browser, segue-se a parte do ecrã que
   está mesmo à vista (window.visualViewport) e publica-se no <html>:
     .teclado-aberto   enquanto o teclado tapa parte do ecrã
     --vv-top          onde começa a parte visível (px)
     --vv-h            a altura da parte visível (px)
   Com o teclado aberto, o CSS de cada pop-up usa isto para ocupar só a parte
   visível, logo acima do teclado. Depois, o campo com o foco é trazido para
   a vista dentro da caixa que faz scroll (o corpo do pop-up). Ao fechar o
   teclado tira-se a classe e o pop-up volta ao CSS de sempre: não se fica a
   depender do offsetTop, que no iOS 26 às vezes não volta a zero.

   Não depende de nada da app. Para usar noutra app: carregar este ficheiro
   (<script src="teclado.js"></script>) e acrescentar ao CSS as duas regras
   abaixo, trocando .xp-scrim pela classe do fundo escuro do pop-up dessa app
   (o que está em position: fixed) e .xp-folha pela do painel que sobe:

     html.teclado-aberto .xp-scrim {
       top: var(--vv-top, 0px);
       bottom: auto;
       height: var(--vv-h, 100%);
     }
     html.teclado-aberto .xp-folha {
       max-height: calc(100% - env(safe-area-inset-top) - .5rem);
     }
*/
(function () {
  "use strict";
  const vv = window.visualViewport;
  if (!vv) return;
  const raiz = document.documentElement;

  // Abaixo disto é a barra do browser a aparecer ou a esconder-se, não é
  // o teclado (que no telemóvel tem sempre bem mais de 200 px).
  const MIN_TAPADO = 150;
  // Espaço que se deixa entre o campo e o teclado (ou o topo da caixa).
  const FOLGA = 24;

  // A caixa com scroll mais próxima do campo — no pop-up, o corpo dele.
  // Sem nenhuma (o campo está na página), o browser trata do scroll.
  function caixaComScroll(el) {
    for (let p = el.parentElement; p && p !== document.body && p !== raiz; p = p.parentElement) {
      const oy = getComputedStyle(p).overflowY;
      if ((oy === "auto" || oy === "scroll") && p.scrollHeight > p.clientHeight) return p;
    }
    return null;
  }

  // O campo com o foco, à vista dentro da sua caixa e acima do teclado.
  function mostrarCampo() {
    const el = document.activeElement;
    if (!el || !el.matches || !el.matches("input, textarea, select, [contenteditable]")) return;
    const caixa = caixaComScroll(el);
    if (!caixa) return;
    const c = caixa.getBoundingClientRect();
    const topo = Math.max(c.top, vv.offsetTop);
    const fundo = Math.min(c.bottom, vv.offsetTop + vv.height);
    const r = el.getBoundingClientRect();
    if (r.bottom > fundo - FOLGA) caixa.scrollTop += r.bottom - fundo + FOLGA;
    else if (r.top < topo + FOLGA) caixa.scrollTop -= topo + FOLGA - r.top;
  }

  let quadro = 0;
  let mostrar = false;

  function aplicar() {
    quadro = 0;
    // innerHeight e clientHeight não mudam com o teclado (só a parte
    // visível muda); o maior dos dois protege das versões em que um deles
    // encolhe sem razão
    const inteiro = Math.max(window.innerHeight, raiz.clientHeight);
    const aberto = inteiro - vv.height > MIN_TAPADO;
    raiz.classList.toggle("teclado-aberto", aberto);
    if (aberto) {
      raiz.style.setProperty("--vv-top", `${Math.max(0, vv.offsetTop)}px`);
      raiz.style.setProperty("--vv-h", `${vv.height}px`);
      if (mostrar) mostrarCampo();
    } else {
      raiz.style.removeProperty("--vv-top");
      raiz.style.removeProperty("--vv-h");
    }
    mostrar = false;
  }

  // Um pedido por frame, por muitos eventos que cheguem durante a animação
  // do teclado. O scroll da parte visível (arrastar a página) só reposiciona
  // o pop-up; o teclado a abrir ou o foco a mudar de campo também trazem o
  // campo para a vista.
  function agendar(e) {
    if (e.type !== "scroll") mostrar = true;
    if (!quadro) quadro = requestAnimationFrame(aplicar);
  }

  vv.addEventListener("resize", agendar);
  vv.addEventListener("scroll", agendar);
  document.addEventListener("focusin", agendar);
})();
