# 💸 SplitWisely

App web estilo Splitwise para gerir despesas partilhadas, feita em HTML/JS puro com [Supabase](https://supabase.com) (base de dados + login Google).

## Funcionalidades

- **Contas com aprovação** — o email definido em `admin_email` (no SQL) entra como **admin**; os restantes ficam num ecrã "à espera de aprovação" até o admin os aprovar no menu **Admin**. Assim ninguém entra por maldade e enche a base de dados. Exceção: quem foi **convidado** (adicionado como membro de um grupo pelo seu email) entra já aprovado ao fazer login.
- **Grupos / eventos** — cada utilizador cria os grupos que quiser (pode até criar grupos onde não participa: continua a geri-los como criador).
- **Membros por grupo** — pessoas com nome simples ou ligadas a contas Google. Se adicionares alguém com o email, fica automaticamente ligado à conta quando entrar pela primeira vez — e podes mandar-lhe o convite com um clique em **«Convidar por Gmail»** (abre o Gmail num separador novo, já com o link da app). Ao escrever o nome ou o email, a app **sugere quem já conheces** de outros grupos (nome + email, num toque) — só de grupos a que tens acesso; o admin vê também as contas registadas, incluindo as das outras apps do projeto Supabase partilhado (RPC `admin_known_people`, que só responde ao admin). Num membro criado só com o nome, ao abrir o detalhe a app propõe logo o email de quem tem o mesmo nome noutro grupo (um toque e **Guardar**).
- **Permissões por membro** — o criador do grupo define, no detalhe de cada membro, o que a conta ligada pode fazer: **só leitura** (consulta mas não altera), **lança e edita só as suas despesas** (as que criou) ou **lança e edita todas**. Por defeito, quem é adicionado a um grupo entra como **só-leitura** — o criador eleva quem precisar (o próprio criador tem sempre acesso total). Vale para as despesas, os moldes recorrentes e o registo de pagamentos, e é imposto no servidor pelas políticas RLS (não é só um esconder de botões).
- **Despesas flexíveis** — pagas por **uma ou mais** pessoas e divididas por **uma ou várias**, em partes iguais, por proporção ou valores exatos. No pop-up **Quem pagou**, tocar numa pessoa faz dela quem pagou **a conta toda** (troca-se de pagador com um toque); para juntar mais pagadores e acertar quanto pôs cada um liga-se o interruptor **«Pagaram vários»** — que já vem ligado ao abrir uma despesa com mais do que um pagador. O mesmo vale para o «Quem pagou» da importação de movimentos. Em **Como se divide**, a fila **«A conta toda é de»** atribui o custo inteiro a uma pessoa com um toque. Quando fica só uma pessoa na divisão (também ao tirar as outras uma a uma), a linha dela mostra só o total que lhe cabe — a proporção ou o valor exato que tinha deixa de aparecer, mas fica guardado e volta quando entrar outra vez mais alguém. Quando a despesa é só entre duas pessoas, mexer na parte de uma acerta a da outra sozinha: na proporção (em percentagem, a outra fica com o resto até 100) e nos valores exatos (a outra fica com o resto do total).
- **«Cada um pagou o seu»** — para quando não há nada a acertar e a despesa é só para ficar registada (o jantar em que cada um pagou a sua parte). No pop-up **Quem pagou** escolhe-se **Cada um o seu** em vez de «Alguém pagou» e marca-se só **quem entra**; a linha da divisão fica «Não se divide». A despesa conta no total do grupo, nas categorias e na quota de cada um (em partes iguais, como referência), mas **não mexe nos saldos** nem nos acertos — e não manda notificação, porque ninguém fica a dever nada. Na lista aparece como «cada um pagou o seu · N pessoas», com a tua parte a cinzento e sem sinal (o que gastaste, não o que deves). Também dá para despesas recorrentes, e ao adicionar um membro novo com «herdar despesas» estas ficam como estão.
- **Lançar uma despesa num ecrã só** — o formulário abre a ecrã cheio com um cabeçalho da cor da marca onde está o essencial: o **valor** em grande (escrito com vírgula, como se fala), a **descrição** e a **data** em três atalhos («Hoje 25 ago», «Ontem 24 ago», «Outra», que abre logo o calendário do sistema). Por baixo, quatro linhas dizem o que vai ser gravado — **quem pagou**, **divisão**, **categoria** e **repetição** — com os avatares de quem entra e quanto fica cada um. Por omissão a despesa fica em nome de quem a lança e divide-se pelo normal do grupo, por isso o caminho normal é escrever e **Registar**.
- **Consultar antes de editar** — tocar numa despesa da lista abre primeiro um ecrã de consulta com o valor, a data e a hora, **quem pagou** e **como se divide** (valor por pessoa); o botão **Editar** leva ao formulário, e o «Voltar» do formulário regressa à consulta. A data tem ainda uma pastilha **Hora** (por defeito a hora atual; despesas antigas ficam sem hora).
- **Quem registou e como** — no fim da consulta, a secção **Registo** diz quem lançou a despesa, quando (dia e hora do registo, que não é a data da despesa) e de que forma: **à mão** (o formulário), **com IA** ✨ (mesmo que retocada no formulário antes de gravar), **importada de texto colado**, **automática, pela despesa recorrente** ou **importada do Splitwise**. Se alguém lhe mexeu depois, aparece também **«Alterada por …»** com a data. Na lista, as despesas registadas com IA levam um ✨ ao lado do nome. A origem vive em `expenses.source`, escrita pela app ao criar e nunca mudada ao editar; as despesas de antes desta coluna ficam só com quem e quando (o `schema.sql` recupera sozinho as recorrentes e as do Splitwise). No link público aparece igual, com o nome do membro — sem contas nem emails.
- **Fatura na despesa** — a linha **Fatura** do formulário deixa **tirar uma fotografia** ao talão ou **escolher um ficheiro** (imagem ou PDF, até 10 MB); as fotografias são reduzidas no telemóvel antes de seguir (~2000 px em JPEG, umas centenas de kB). A fatura sobe quando se grava a despesa, pode ser **trocada** ou **removida** a qualquer momento, e aparece na **consulta** da despesa (a imagem inteira, que abre em tamanho real num toque, ou o botão para abrir o PDF); na lista, um clipe ao lado do nome diz que a despesa tem fatura. Os ficheiros vivem num bucket **privado** do Supabase Storage (`splitwisely-faturas`): vê-os quem tem acesso ao grupo e troca-os quem pode editar a despesa — imposto pelas políticas do Storage, não é só esconder botões. Apagar a despesa (ou o grupo) apaga também a fatura. Os moldes recorrentes não levam fatura, e o link público não as mostra.
- **Cada decisão num pop-up** — tocar numa das quatro linhas abre um painel que sobe de baixo só com essa decisão: pessoas numa lista com avatar (apagado quando não entram), modos de divisão num seletor segmentado, categorias em ícones redondos e os campos da série recorrente. O ecrã principal nunca muda de sítio, e uma validação que falhe abre o painel onde se corrige. Com duas pessoas, a linha da divisão mostra a proporção em percentagem (ex.: «Proporção 55/45») e a prévia diz quanto fica a cada uma. Os nomes aparecem só com o próprio nome — o apelido só entra quando há mais do que um «Diogo» no grupo.
- **Lançar uma despesa num ecrã** — o formulário abre a ecrã cheio com um cabeçalho da cor da marca onde está tudo o que interessa sempre: o **valor** em grande (a escrever-se como se fala, com vírgula), a **descrição** e a **data** em três atalhos («Hoje 25 ago», «Ontem 24 ago», «Outra»). Por baixo, três linhas dizem o que vai ser gravado — **quem pagou**, **divisão** e **categoria** — mais os avatares de quem entra e quanto fica cada um. A despesa fica em nome de quem a lança e divide-se pelo normal do grupo, por isso o caminho normal é escrever, confirmar e **Registar**.
- **«Mais detalhe» sem mudar de ecrã** — abre por baixo, na mesma folha, as secções de **quem pagou**, **divisão**, **categoria** e **repetição mensal**: pessoas numa lista com avatar (apagado quando não entram), modos de divisão num seletor segmentado e categorias em ícones redondos. Tocar em qualquer uma das três linhas de resumo abre logo a secção respetiva. Ao abrir uma despesa já lançada, vem tudo aberto.
- **Despesa com IA ✨** — em vez de preencher o formulário, descreve-se a despesa como se fala («jantar de ontem no sushi, 84 €, paguei eu, dividido por todos menos a Rita») e, se houver, junta-se a **fotografia do talão** (ou o PDF). A IA (Gemini, pela Edge Function `despesa-ia`) devolve o que percebeu em JSON — descrição, valor, data, categoria, quem pagou e como se divide — e nada se grava sem passar por um **ecrã de confirmação** que mostra tudo o que vai ficar (quotas de cada um incluídas) e assinala o que ficou por perceber. Daí: **Registar** (grava logo, pelas validações de sempre), **Editar** (abre o formulário normal já preenchido), **Corrigir** (escreve-se o que mudar — «afinal foi o João que pagou» — e a IA parte da resposta anterior) ou **Recomeçar** (volta ao texto para uma leitura de raiz). Há dois sítios: o **✨** no cabeçalho do formulário da despesa nova (dentro de um grupo) e **«Despesa com IA»** na página inicial, para uma despesa solta que **cria o grupo** — nome e pessoas propostos pela IA, editáveis no resumo, com o email de quem já conheces de outros grupos — ou que vai para um grupo que já tens, se o texto o disser. Dá para descrever **várias despesas de uma vez** («supermercado 62,40 € pago pelo João e gasolina 45 € paga por mim, tudo a meias»): o resumo mostra uma por cartão, cada uma com quem pagou e a divisão, e deixa desmarcar ou editar uma a uma antes de **registar as restantes de uma vez** (com um aviso só para o lote). E numa despesa já registada há **«Alterar com IA»** (na consulta, ou no ✨ do formulário ao editar): diz-se o que mudar («afinal foram 92 €, pagou o João e a Rita também entrou») e o resumo mostra o **antes → depois** de cada campo; ao gravar só muda o que mudou. A foto segue como **fatura** da despesa. Dá também para dizer **o que cada um consumiu** («eu comi o bitoque de 12,50, a Ana a francesinha de 14, o vinho de 10 foi entre mim e a Ana e o couvert de todos»): a IA só lista os **itens** — o preço de cada um e quem o consumiu (cada pessoa com as suas unidades tem a sua linha — «Caneca de cerveja ×2 · 2 × 1,75 €» —, um item sem pessoas é de todos, um preço por unidade é a app que o multiplica, e «o resto», sem preço, fica com o que falta para o total) — e é a app que faz as contas, ao cêntimo, e regista a despesa com **valores exatos** por pessoa. Se os itens não somarem o total dito (gorjeta, serviço, desconto), a diferença reparte-se na proporção do que cada um consumiu, com aviso no resumo. Com itens, a app monta ainda uma **fatura fictícia** (imagem PNG, desenhada no próprio browser) com os itens, a parte de cada um e de onde vem, quem pagou e quem fica a dever a quem — vê-se no resumo antes de gravar e fica anexada como fatura da despesa (identificada como fictícia e «sem valor fiscal»), para o grupo conferir as contas. Uma fotografia do talão ganha sempre: com ela, a fatura fictícia não é gerada, e ao alterar com IA uma despesa que já tem uma fatura a sério essa não é substituída. Em vez de escrever, dá para **falar**, de duas maneiras: **Ditar** (o reconhecimento de voz do próprio browser passa a fala a texto na caixa — à IA só chega texto, não custa mais) ou **Gravar mensagem de voz** (até 90 s; o áudio segue para o Gemini, que o ouve já com os nomes do grupo à frente e acerta mais nos nomes — custa ~32 tokens por segundo). A gravação é convertida no telemóvel para **WAV** (16 kHz, mono — ~32 kB por segundo), um formato que o Gemini aceita oficialmente: em WebM chegou a ouvir só 26 s de 39 s gravados, e o que se dizia no fim perdia-se. Se a gravação já ficou mais curta no telemóvel, a app avisa antes de a ler; se a IA ouvir bem menos do que se gravou, o resumo diz isso à cabeça, para se conferirem os itens. Da mensagem de voz a IA devolve também a transcrição, que fica na caixa de texto: as correções e o «Recomeçar» seguem só com texto. Cada botão só aparece se o browser o suportar (o microfone do teclado do telemóvel funciona sempre). Cada chamada fica registada em `ia_uso.registos` (app `splitwisely`, função `despesa-ia`: tokens, duração, modelo e custo estimado pela `ia_uso.precos`; no `detalhe`, `audio`/`audio_seg`/`tokens_audio` e `ditado` dizem como a despesa foi descrita, e `audio_dur` (a duração descodificada no telemóvel), `seg_ouvidos` (tokens de áudio ÷ 32) e `cortado` dizem se a IA ouviu a gravação toda).
- **Importar movimentos de texto colado** — o botão da prancheta, ao lado da pesquisa nos filtros da lista de despesas, abre uma caixa onde se cola o que estava escrito no bloco de notas (ou copiado do Excel), uma linha por movimento, e a app lê de cada linha a **data**, a **descrição** e o **valor**. Não é preciso formato nenhum: aceita `;` `/` `|`, tabulações ou só espaços, cêntimos com vírgula ou ponto, e datas como `26/09`, `25-set`, `25 de setembro`, `2026-09-26`, `hoje` ou `ontem` — a leitura é inferida do **bloco todo** (uma linha que prove `mm/dd` arrasta as outras), e os três parâmetros ficam à vista no topo, trocáveis num toque. Uma linha só com a data («25/09») passa a valer para as de baixo, e as linhas de **total** ou de cabeçalho são postas de lado sozinhas. Um descritivo **todo em maiúsculas** (como vêm os extratos do banco: «CONTINENTE MATOSINHOS») fica capitalizado — se houver uma única minúscula pelo meio («Jantar no SUSHI»), as maiúsculas foram escolha de quem escreveu e ficam como estão. Marcas conhecidas (Continente, Intermarché, Aldi, Lidl, Pingo Doce, Ikea, Worten, …) ficam com a grafia certa — acentos incluídos, que o extrato nunca tem —, propaganda do terminal a seguir ao nome («LIDL AGRADECE ALCOCHETE») cai fora, e uma localidade duplicada por bug do extrato («ALCOCHETALCOCHETE», ou «ALCOCHETE ALCOCHETE» com espaço) fica só uma vez. Antes de gravar seja o que for há um **ecrã de confirmação**: cada movimento numa linha editável (data, descrição, valor e a categoria já sugerida), com o texto original por baixo, o que já existe no grupo marcado como **duplicado** e desmarcado, e o que ficou por perceber assinalado. Quem pagou e como se divide escolhe-se **uma vez** para o lote todo e vem pré-preenchido com os defaults de sempre (a despesa em nome de quem importa, dividida pelo normal do grupo). Quem recebe a notificação leva **um aviso só** pelo lote, não um por movimento.
- **Categorias com ícones e sugestão automática** — cada despesa pode ter uma categoria (Talho 🥩, Peixe 🐟, Mercearia 🛒, Restaurante 🍽️, Entradas 🧀, Bebidas 🍺🍷, Sobremesas 🍰, Utensílios 🍴, Limpeza 🧼, Cinema 🎬, Vida noturna 🪩, Prendas 🎁, …). Ao escrever a descrição, a app **sugere logo a categoria** e vai **aprendendo** com as categorizações anteriores (histórico do grupo + memória local do browser). Na lista, cada despesa mostra o ícone da categoria e há chips com o **total por categoria** que servem de filtro ao toque. Nas **Definições** de cada grupo podes escolher **quais as categorias que se aplicam** a esse grupo (por defeito, todas) — só essas aparecem ao lançar despesas.
- **Fatura repartida por várias categorias** — uma despesa pode alocar o valor por **várias categorias** (ex.: 50 € de jantar = 35 € Restaurante + 10 € Bebidas + 5 € Sobremesas). No formulário, «Fatura com várias categorias? Reparte o valor» abre a alocação por categoria (com «Distribuir igualmente»); a soma tem de bater no total. Os totais por categoria (chips, filtros e relatório) contam **cada parte na sua categoria**, e a lista assinala a fatura repartida com um contador no ícone.
- **Divisão por categoria** — numa fatura repartida podes ainda dizer **por que pessoas se divide o custo de cada categoria** (na secção «Divisão», liga «Dividir cada categoria por pessoas diferentes»). Cada categoria divide-se em **partes iguais** por quem participa nela — ex.: o vinho só entre os adultos, a sobremesa só para quem comeu. O que cada pessoa deve é a **soma** das suas partes; saldos, acertos e relatório continuam a bater certo.
- **Defaults por grupo** — cada membro tem um *peso* default (a proporção com que entra nas divisões) e pode ser marcado como *pagador default*; as novas despesas vêm pré-preenchidas com isso.
- **Despesas recorrentes** — ao criar uma despesa escolhes **Ocasional** ou **Recorrente**; na recorrente indicas o **dia do mês** e, se quiseres, uma data para **terminar** (renda, ginásio, subscrições…), com a mesma flexibilidade de divisão das despesas normais. Não há servidor: são **lançadas automaticamente** (no dia marcado, ajustado ao último dia nos meses mais curtos) quando alguém abre a app — sem nunca duplicar, mesmo com várias pessoas a abrir ao mesmo tempo. Os moldes ativos gerem-se também no separador **Definições** do grupo.
- **As que paguei, à primeira vista** — na lista de despesas, o «Pagaste tu» (ou «Tu e Ana pagaram») vai na cor da marca, enquanto o «João pagou» das outras fica a cinzento: dá para correr a lista com os olhos e ver logo as que saíram do teu bolso, sem mais nada na linha.
- **Só as despesas que me tocam** — nos filtros da lista, um seletor **Todas · Onde entro · A liquidar**: **Onde entro** deixa só as despesas em que tens parte ou que pagaste; **A liquidar** só as que mexem no teu saldo (o que pagaste não bate com a tua parte). Uma despesa de «cada um pagou o seu» entra na primeira e nunca na segunda. Combina com a pesquisa, as datas e as categorias, e no link público aparece depois de escolheres quem és em «Quem és tu?».
- **Movimentos por ver** — ao entrar num grupo, a lista assinala com **novo** o que foi lançado e com **alterado** o que foi mexido desde a **tua última visita àquele grupo** (com um selo ocre «novo» ou «alterado» na linha e uma contagem por cima da lista, para não passar despercebido o que tem data antiga e ficou lá em baixo). Só se assinala o que os **outros** fizeram — o que tu lanças ou editas não conta. O carimbo da visita fica na base de dados (uma linha por pessoa e grupo), por isso vale em todos os dispositivos onde entras com a mesma conta.
- **Saldos e acerto de contas** — o teu saldo em grande no topo; **quem deve / quem recebe** num gráfico de barras para os dois lados de um eixo (à esquerda quem deve, à direita quem recebe, todos na mesma escala — um toque numa pessoa mostra *a quem* deve ou *de quem* recebe); sugestões de pagamentos mínimos e **registo de pagamentos**: um clique em «Registar» numa sugestão pré-preenche o pagamento; os pagamentos registados abatem nos saldos e podem ser apagados. Logo a seguir a «Como acertar», o cartão **Por categoria** mostra o mesmo quadro do relatório (cada categoria com a barra, o valor e a percentagem), com um seletor **Do grupo · A minha parte**: o total do grupo em cada categoria, ou só a tua parte das despesas repartida pelas categorias (numa fatura repartida, na proporção de cada parte; com divisão por categoria, só as categorias em que entras). Segue o **Período** do resumo, como as quotas.
- **Grupos em histórico** — quando um evento termina e as **contas ficam saldadas** (saldos a zero), o criador pode **passar o grupo a histórico** nas **Definições**. Os grupos em histórico saem dos cards em destaque e passam a aparecer numa **lista compacta** («Histórico») no ecrã principal, com os **dados congelados**: não se lançam nem editam despesas, pagamentos, membros ou moldes recorrentes (imposto no servidor pelas políticas RLS, não é só esconder botões). É ideal para grupos de um evento único; grupos que continuam a movimentar-se ficam ativos mesmo com saldo zero. Dá para **reativar** o grupo a qualquer momento.
- **Link público só de consulta** — para quem não quer criar conta (a malta de uma despedida de solteiro, por exemplo), o criador do grupo gera nas **Definições** um link que abre as **despesas e os saldos** daquele grupo **sem login** e sem poder alterar nada. O link tem **validade obrigatória** (24 horas, 7 dias, 30 dias, 3 meses ou até um dia à escolha), pode ser **copiado ou partilhado** num toque, **prolongado** sem mudar de endereço e **desligado** a qualquer momento (o seguinte nasce com outro endereço). Quem o abre pode dizer **«Quem és tu?»** — no círculo do meio da barra de baixo, onde no grupo normal está o **+** — para ver o seu saldo e a sua quota em destaque (fica guardado só nesse browser); depois de escolher, o círculo passa a mostrar o seu avatar e o nome. O token é gerado no servidor (122 bits aleatórios) e a consulta passa por uma RPC (`public_group_view`) que confirma o token e a validade e **não devolve emails nem contas** — o role `anon` não toca nas tabelas. Um link expirado mostra só um aviso.
- **Liquidação preferencial** — no detalhe de um membro podes indicar com quem ele **liquida preferencialmente** (opcional). Útil para convidados: se o Y é convidado do X, o Y tem a pagar e o X a receber, os acertos sugerem primeiro Y → X, antes da distribuição normal.
- **Notificações push** — ao lançares uma despesa nova, quem foi afetado (pagou algo ou ficou a dever algo) e não foste tu recebe um aviso no telemóvel: *"António e João pagaram 30,00 € em Adega Solar Minhoto a dividir por 7 (estás incluído)"*. A app sugere ativar logo a seguir ao login (repete a cada abertura enquanto não decidires) e o botão da conta na barra de topo (a tua fotografia da conta Google) abre o ecrã da **Conta**, onde se ativa/desativa a qualquer momento — e onde está o **Sair**.
- **Design «Azulejo»** — cobalto como cor da marca, com um padrão de azulejo subtil nos cabeçalhos; ocre para o que se quer ver logo (favoritos, novidades) e terracota para o que deves (quem recebe fica no cobalto — e o sinal e o verbo dizem sempre o mesmo, não é só a cor). O ecrã principal abre com o **saldo global** em grande (a receber e a dever por baixo) e os grupos em destaque são **mosaicos**, cada um com o seu azulejo (cor e padrão estáveis), os avatares de quem lá está e o teu saldo. Dentro de um grupo, o cabeçalho mostra o teu saldo e o total do grupo; **Despesas** e **Saldos** vivem numa barra em baixo, ao alcance do polegar, com o **+** da despesa nova ao meio; as **Definições** abrem pela roda dentada do cabeçalho. Os **filtros** da lista (pesquisa, datas, categorias e **Todas · Onde entro · A liquidar**) ficam recolhidos para a lista ter o ecrã todo e abrem pelo botão ao lado da roda dentada (no link público sem sessão, ao lado do «Entrar»); com um filtro aplicado, o botão leva um ponto ocre e a contagem «N despesas · total» fica à vista mesmo com o painel fechado. A lista de despesas agrupa-se **por dia** (com o total de cada dia) e cada categoria tem o seu tom. Títulos em Bricolage Grotesque e texto em Figtree, servidos pela própria app (`fonts/`, licença OFL) para funcionar igual offline. Há modo escuro automático.
- **PWA para telemóvel** — instalável no ecrã inicial (Android e iOS), abre em ecrã inteiro sem barra do browser, funciona offline para consulta e tem o zoom bloqueado. Com o teclado aberto, os pop-ups encolhem para a parte do ecrã que se vê e ficam logo acima dele, com o campo onde se escreve à vista — no iPhone o teclado tapa a página em vez de a encolher, e desde o iOS 26 o browser já não a empurra de forma fiável (Safari, Chrome ou outro: no iPhone usam todos o mesmo motor). Se, depois de o teclado fechar, o iOS 26 deixar o ecrã desviado, a barra de baixo, os botões e os pop-ups acertam com o que se vê.

## Configuração (uma vez)

Esta app vive num **schema dedicado** (`splitwisely`) dentro do **projeto Supabase partilhado**
pelas outras apps (Bet4Fun, FestasBV…). Não cria triggers em `auth.users` (tabela partilhada):
o perfil é criado pela RPC `ensure_profile()` quando cada pessoa abre a app pela primeira vez.

### 1. Correr o schema no projeto partilhado

1. Abre o projeto Supabase partilhado → **SQL Editor** → cola e executa
   [`supabase/schema.sql`](supabase/schema.sql). Cria o schema `splitwisely` com as tabelas,
   as RPCs (`ensure_profile`, `approve_user`, `claim_memberships`) e as políticas RLS.
2. No seed do ficheiro, confirma o teu Gmail em `admin_email` — esse email entra como
   **admin já aprovado** no 1.º login; os restantes ficam à espera de aprovação. (Para trocar
   depois: `update splitwisely.settings set value='"o-teu@gmail.com"'::jsonb where key='admin_email';`)
3. Se chegaste a correr a versão antiga do schema (em `public`), corre também o bloco de
   **LIMPEZA** comentado no fim do ficheiro.

### 2. Expor o schema `splitwisely` na Data API

**Project Settings → API → Data API → *Exposed schemas*** → adiciona `splitwisely`.
Sem isto o PostgREST devolve 403/404 a todos os pedidos da app.

### 3. Login com Google

O provider Google já está configurado no projeto partilhado (usado pelas outras apps),
por isso só falta autorizar o endereço desta app:

1. Em **Authentication → URL Configuration**, adiciona o endereço onde vais servir a
   SplitWisely (ex.: `https://oteusite.github.io/SplitWisely/`) aos *Redirect URLs*.
   (A app passa `redirectTo` no login, por isso não é preciso mexer no *Site URL*.)
2. *(Só se o Google ainda não estivesse ativo:* na [Google Cloud Console](https://console.cloud.google.com/apis/credentials)
   cria um **OAuth Client ID** (tipo *Web application*) com o redirect URI
   `https://O-TEU-PROJETO.supabase.co/auth/v1/callback`, e em
   **Authentication → Providers → Google** ativa e cola o *Client ID* e o *Client Secret*.)*

### 4. Ligar a app ao projeto

Copia `config.example.js` para `config.js` e preenche com os valores de **Settings → API**
do projeto partilhado — são o **mesmo Project URL e a mesma chave `anon`** das outras apps:

```js
window.APP_CONFIG = {
  SUPABASE_URL: "https://xyz.supabase.co",
  SUPABASE_ANON_KEY: "eyJ...",
};
```

(Em alternativa, se não existir `config.js`, a app pede estes valores no primeiro arranque e guarda-os no browser.)

> A chave *anon* é pública por natureza — a segurança dos dados é garantida pelas políticas RLS no schema, não pelo segredo da chave. **Nunca** uses aqui a chave `service_role`.

### 5. Servir a app

É um site estático — serve como quiseres:

```bash
# localmente
python3 -m http.server 8000
# → http://localhost:8000
```

ou publica no GitHub Pages, Netlify, Vercel, etc. (lembra-te de atualizar o *Site URL* no Supabase).

> **Nota PWA:** o service worker (offline + instalação) só funciona em **HTTPS** ou em `localhost`. Em produção usa sempre HTTPS.

### 6. Notificações push (opcional)

Sem este passo a app funciona à mesma — o botão de ativar fica sem efeito e mais nada muda.

1. Instala a [Supabase CLI](https://supabase.com/docs/guides/cli) e faz login/link ao projeto partilhado.
2. Gera um par de chaves **VAPID** (só é preciso uma vez por projeto — se outra app deste
   mesmo projeto partilhado já tiver notificações push, reaproveita o par dela em vez de gerar
   outro): `npx web-push generate-vapid-keys`.
3. Define os secrets da function (**Project Settings → Edge Functions → Secrets**, ou
   `supabase secrets set VAPID_PUBLIC_KEY=... VAPID_PRIVATE_KEY=...`).
4. Se geraste um par novo, cola o `VAPID_PUBLIC_KEY` na constante homónima no topo de `app.js`
   (é pública por natureza — identifica o remetente, não autentica nada).
5. Publica a function: `supabase functions deploy push-notificar-splitwisely`.

### 7. Despesa com IA (opcional)

Sem este passo a app funciona à mesma — o ✨ e o «Despesa com IA» mostram só um erro ao ler.

1. Define o secret `GEMINI_API_KEY` (chave do Google AI Studio). No projeto partilhado já existe —
   é o mesmo das outras apps. Opcional: `GEMINI_MODEL` para fixar o modelo preferido.
2. Publica a function: `supabase functions deploy despesa-ia` (com o *verify JWT* ligado).
3. O registo das chamadas vai para o schema `ia_uso` (tabelas `registos` e `precos`), partilhado
   pelas apps do projeto; sem ele a function responde na mesma, só não fica rasto.

### 8. Instalar no telemóvel

- **Android (Chrome):** abre o site → menu ⋮ → **Adicionar ao ecrã principal** (ou aceita o aviso de instalação).
- **iPhone (Safari):** abre o site → botão de partilha → **Adicionar ao ecrã principal**.

A app abre depois como qualquer outra, em ecrã inteiro e com o ícone próprio.

## Como usar

1. Entra com Google. O email definido em `admin_email` entra logo como **admin**; os
   restantes ficam no ecrã "à espera de aprovação" até o admin os aprovar no menu
   **Admin** (o escudo na barra de topo, só visível ao admin — também dá para revogar acessos).
2. Cria um grupo (podes escolher não ser membro dele).
3. Nas **Definições** do grupo (a roda dentada no cabeçalho), adiciona as pessoas: define o **peso** de cada uma (proporção default da divisão) e marca quem é o **pagador default**.
4. Adiciona despesas com o **+** da barra de baixo — vêm pré-preenchidas com os defaults, mas podes ajustar pagadores, participantes e o modo de divisão em cada despesa.
5. Tens as despesas escritas num bloco de notas? Usa o botão da prancheta (ao lado da pesquisa, em **Despesas**) para **colar tudo de uma vez**: a app lê linha a linha e mostra-te tudo para confirmares — e corrigires o que quiseres — antes de gravar.
6. **Saldos** (na barra de baixo) mostra quem recebe, quem deve (e a quem) e a forma mais simples de acertar contas.
7. Quando alguém pagar a dívida, regista o pagamento em **Saldos** — o botão «Registar» em cada
   sugestão pré-preenche tudo (ou usa «Registar pagamento» para valores/pessoas à escolha).
8. Há quem não queira criar conta? Nas **Definições** do grupo, em **🔗 Link público**, escolhe a
   validade e carrega em **Criar link** — copia-o ou partilha-o, e quem o abrir vê as despesas e os
   saldos sem login.

> **Já tinhas uma versão anterior do schema?** Volta a correr `supabase/schema.sql` no SQL
> Editor (é idempotente) para apanhar as novidades — a tabela `payments` dos pagamentos, a
> aprovação automática de quem é convidado por email, as **despesas recorrentes** (tabelas
> `recurring_expenses` + a RPC `generate_due_recurring`), a coluna `settle_with` da
> **liquidação preferencial** nos membros, a coluna `role` das **permissões por membro**
> (com as políticas RLS que a impõem por despesa/pagamento), a coluna `archived` dos
> **grupos em histórico** (com as políticas RLS que congelam as escritas nos grupos arquivados),
> o modo `'own'` do `split_mode` (**«cada um pagou o seu»** — sem ele a despesa grava na mesma,
> com saldo a zero, mas reabre como «valores exatos»),
> a tabela `push_subscriptions` das **notificações push** (ver passo 6 da configuração —
> sem o deploy da Edge Function o botão de ativar fica sem efeito) e a tabela
> `group_share_links` + a RPC `public_group_view` do **link público de consulta** (sem elas, o
> cartão do link nas Definições diz que está indisponível e um link aberto dá «Link inválido»)
> e a coluna `receipt_path` + o bucket privado `splitwisely-faturas` (com as políticas em
> `storage.objects`) da **fatura na despesa** — sem eles, a despesa grava na mesma e a app avisa
> que a fatura ficou por gravar — e a coluna `source` de **como foi registada a despesa** (sem
> ela, a despesa grava na mesma e a consulta diz só quem a registou e quando).

## Estrutura

| Ficheiro | Descrição |
|---|---|
| `index.html` | página única da app |
| `app.js` | toda a lógica (auth, grupos, despesas, saldos) |
| `import-parser.js` | leitura do texto colado na importação de movimentos (função pura, sem DOM nem Supabase) |
| `teclado.js` | põe o que é fixo onde se vê no iPhone: os pop-ups logo acima do teclado e tudo no sítio quando o iOS 26 deixa o ecrã desviado (segue a `visualViewport`); é o mesmo ficheiro do SplitBill, não depende da app — o modo de usar está no topo do ficheiro; as regras que o usam estão no fim do `styles.css` |
| `tests/parser-tests.js` | bateria de casos do parser — `node tests/parser-tests.js` |
| `styles.css` | estilos (tema claro/escuro automático) |
| `config.example.js` | modelo de configuração |
| `manifest.webmanifest` | manifesto PWA (nome, ícones, ecrã inteiro) |
| `sw.js` | service worker (cache offline) |
| `icons/` | ícones da app |
| `supabase/schema.sql` | schema `splitwisely`: tabelas, RPCs, aprovação de contas e políticas RLS |
| `supabase/functions/push-notificar-splitwisely/` | Edge Function que envia as notificações Web Push |
| `supabase/functions/despesa-ia/` | Edge Function da despesa com IA (Gemini → JSON) e registo em `ia_uso.registos` |
