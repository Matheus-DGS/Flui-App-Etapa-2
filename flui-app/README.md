# Flui — App Mobile de Recarga para Veículos Elétricos

Charge Map Cup · Enterprise Challenge · **Etapa 3 (entrega final)**

Flui é um app mobile (React Native + Expo) que ajuda motoristas de veículo
elétrico a decidir **onde carregar, quanto tempo vai levar e se vale a pena
ir** — com mapa interativo, ficha detalhada, filtros por intenção, sistema de
avaliação com FluiScore, favoritos, histórico e perfil do carro.

> Os dados dos pontos de recarga e das avaliações da comunidade são
> **simulados** (`src/data/mockData.js`), conforme previsto no desafio. A
> integração com o Google Maps é real (`react-native-maps`). Favoritos,
> histórico, avaliações do usuário e preferências ficam salvos no aparelho
> (`AsyncStorage`).

---

## Como rodar

Pré-requisitos: Node.js 18+, npm e o app **Expo Go** no celular (ou um
emulador Android/simulador iOS).

```bash
npm install
npx expo install --fix   # alinha as versões das libs nativas ao SDK do Expo
npx expo start
```

Escaneie o QR Code com o Expo Go (Android) ou a câmera (iOS).

### Pré-visualização no navegador

```bash
npx expo start --web
```

Como `react-native-maps` não roda no navegador, a versão web usa um **mapa
ilustrativo** da mesma região (`src/components/map/ChargerMap.web.js`), com os
pontos posicionados pelas coordenadas reais. Todo o resto do app é idêntico.
Útil para apresentar e gravar o app no computador.

### Chave do Google Maps

Para o provedor Google em Android/iOS, informe sua chave em `app.json`
(`ios.config.googleMapsApiKey` e `android.config.googleMaps.apiKey`). Gere
uma chave no [Google Cloud Console](https://console.cloud.google.com/google/maps-apis)
habilitando "Maps SDK for Android" e/ou "Maps SDK for iOS".

---

## O que há de novo na Etapa 3

| Área | Etapa 2 | Etapa 3 |
|---|---|---|
| Navegação | 3 telas em pilha | 4 abas (Mapa, Favoritos, Histórico, Perfil) + Busca, Ficha, Avaliações e Avaliar |
| Mapa | Marcadores por status | + ícone por status, selo de favorito, marcador esmaecido se incompatível com o carro, legenda, ajuste rápido de bateria, prévia com FluiScore e tempo estimado |
| Ficha | Conectores, horário, comodidades | + estimativa de tempo/custo **para o seu carro**, gráfico de movimento por hora, onde fica a vaga, acesso, estacionamento, pagamento, taxa de ociosidade, compartilhar, avaliações |
| Filtros | Conector, potência, comodidades, horário | + **Modos rápidos** por intenção, compatível com meu carro, disponível agora, nota mínima, preço máximo, 4 ordenações, buscas recentes, busca sem acentos |
| Avaliação | — | Check-in de recarga + notas por aspecto + tags + **FluiScore** |
| Favoritos | — | Persistentes, painel de status em tempo real, ordenação, desfazer |
| Histórico | — | Linha do tempo por dia (vistos, rotas, avaliações), filtros, limpar com desfazer |
| Perfil | — | Carro, bateria atual, meta de carga, preferências de acessibilidade |

## Telas

| Tela | Arquivo | O que faz |
|---|---|---|
| Onboarding | `src/screens/OnboardingScreen.js` | 3 páginas de proposta + escolha do carro, na primeira abertura. |
| Mapa | `src/screens/MapScreen.js` | Mapa com marcadores, modos rápidos, filtros, legenda, pílula do carro/bateria e prévia do ponto (arraste para fechar). |
| Busca | `src/screens/SearchScreen.js` | Busca por nome/endereço/operador, buscas recentes, modos rápidos, chips de filtros removíveis, ordenação e resultados em 1 ou 2 colunas. |
| Ficha do ponto | `src/screens/PointDetailScreen.js` | Organizada pelas perguntas do motorista: posso ir? serve pro meu carro? vai ter fila? como chego e pago? vale esperar? quem foi recomenda? |
| Avaliações | `src/screens/ReviewsScreen.js` | FluiScore, distribuição, aspectos, tags mais citadas e lista com filtros ("carregaram", "tiveram problema", "com o meu carro"). |
| Avaliar | `src/screens/WriteReviewScreen.js` | Conseguiu carregar? · nota · aspectos · espera · tags · carro · dica. Editar/excluir a própria avaliação. |
| Favoritos | `src/screens/FavoritesScreen.js` | Pontos salvos com painel "status agora" e ordenação. |
| Histórico | `src/screens/HistoryScreen.js` | Linha do tempo agrupada por dia, com contadores e filtro por tipo. |
| Perfil | `src/screens/ProfileScreen.js` | Carro, bateria, meta de carga, reduzir animações, vibração, rever apresentação. |

## Sistema de avaliação e FluiScore

Estrelas sozinhas misturam "gostei do café" com "o carregador não funcionou".
A avaliação da Flui é um **check-in de recarga**: primeiro pergunta se a pessoa
**conseguiu carregar** e **quanto esperou**, depois a nota geral, notas por
aspecto (velocidade real, equipamento, segurança, conforto) e tags de um toque
("Vaga ocupada por carro a combustão", "Potência abaixo do anunciado"…).

O **FluiScore (0–10)** combina 50% taxa de sucesso de recarga, 35% nota média
e 15% espera relatada, dando mais peso a avaliações recentes (meia-vida de 30
dias). Ver `src/utils/ratings.js`.

## Solução disruptiva: "quanto tempo para o MEU carro?"

Apps de recarga mostram a potência do carregador e deixam a conta para o
motorista. A Flui cruza a potência de cada conector com o limite AC/DC do
carro do perfil, a bateria atual e a meta de carga (com a curva mais lenta
acima de 80%) e responde direto: **tempo, custo e km ganhos** em cada ponto.
Isso aparece no card, na prévia do mapa, na ficha e vira ordenação ("Recarga
mais rápida"). Somado ao gráfico de movimento por hora e ao FluiScore, o
motorista decide antes de sair de casa. Ver `src/utils/charging.js`.

## Identidade visual

- **Cor**: verde-menta `#00C896` (marca) com verde profundo `#007A5C` para
  ações com texto branco, azul-elétrico `#1A64C4` para links/dados, âmbar
  `#FFB020` só em destaques (carga rápida, estrelas), sobre fundo `#F6FAF9`.
  Superfícies escuras `#0B2B27` no topo da ficha, onboarding, toasts e splash.
- **Tipografia**: *Sora* (títulos e números) + *Inter* (corpo). Ver `src/theme/`.

## Motion design

Tokens em `src/theme/motion.js` (durações, curvas e molas únicas para o app).

- **Transições de tela**: slide lateral (ficha/avaliações), fade subindo
  (busca), modal de baixo para cima (avaliar), fade + leve subida entre abas.
- **Barra de abas**: pílula que desliza com mola até a aba ativa.
- **Mapa**: câmera anima até o ponto tocado; marcadores entram em sequência
  (web); prévia entra com mola e fecha arrastando.
- **Painéis (filtros, legenda, bateria)**: mola na entrada, arrastar para
  fechar, fundo escurece junto com o deslocamento.
- **Ficha**: título com parallax que reaparece compacto no topo ao rolar;
  cards entram em sequência; anel do FluiScore "carrega" como bateria;
  barras do gráfico de movimento e da distribuição de notas crescem.
- **Microinterações**: botões e cards afundam ao toque; chips animam cor;
  coração "estoura" com faíscas ao favoritar; estrelas saltam em cascata;
  campos obrigatórios tremem no erro; selo animado ao publicar avaliação;
  toasts entram com mola; ícones de estado vazio flutuam.
- **Feedback tátil** em toques, seleções, sucesso e erro (desligável).
- **Skeleton** com pulso na ficha enquanto os dados "carregam".

## Responsividade

`src/utils/responsive.js` define breakpoints (compacto < 360, regular, largo ≥ 768).

- Orientação livre e suporte a tablet (`app.json`).
- Busca e Favoritos em **2 colunas** em telas largas; seletor de carro em grade.
- Conteúdo com **largura máxima** centralizada (ficha, avaliações, perfil).
- No tablet, cabeçalho do mapa e prévia do ponto viram painéis flutuantes
  laterais; bottom sheets ficam centralizados com largura fixa.
- Cards, métricas e chips usam `flexWrap`, então **fontes grandes** do sistema
  quebram linha em vez de cortar texto. Áreas seguras (notch) respeitadas.

## Recursos de acessibilidade

- **Contraste AA auditado** (razões calculadas, documentadas em
  `src/theme/colors.js`): o verde da Etapa 2 com texto branco dava 2,16:1 e foi
  corrigido para 5,33:1; texto secundário e de status também ajustados.
- **Status nunca só por cor**: cor + ícone + texto nos badges e nos
  marcadores (raio/relógio/chave); legenda do mapa explica o código visual.
- **Leitores de tela**: `accessibilityLabel`, `Hint`, `Role` e `State` em
  todos os controles; títulos com papel *header* para navegação por seções;
  abas com papel *tab*; opções com papel *radio*; cards com rótulo completo
  (status, distância, nota, tempo estimado).
- **Controles ajustáveis**: nota em estrelas e nível de bateria são
  *adjustable* — no VoiceOver/TalkBack basta deslizar para cima/baixo.
- **Anúncios dinâmicos**: resultados de filtro, modos rápidos, favoritos,
  erros de formulário, publicação de avaliação e toasts (região *live*).
- **Resumos textuais de gráficos**: o gráfico de movimento é lido como
  "Agora: movimento moderado. Melhor horário: 14h", e cada barra é tocável.
- **Foco modal**: painéis prendem o foco (`accessibilityViewIsModal`) e
  sempre têm botão Fechar — arrastar nunca é a única forma de interagir.
- **Alvo mínimo de toque 44×44** em todos os controles.
- **Fonte escalável**: nenhum texto desativa `allowFontScaling`; só rótulos
  em espaço fixo (número do FluiScore, abas e contadores) limitam a ampliação
  com `maxFontSizeMultiplier`, para não cortar.
- **Reduzir movimento**: respeita a opção do sistema **e** tem chave própria
  no Perfil; desliga transições, molas, parallax e loops.
- **Vibração opcional** (Perfil) para quem usa o celular em suporte veicular.
- **Ações destrutivas com "Desfazer"** (remover favorito, limpar histórico,
  excluir avaliação) e confirmação ao sair de um formulário preenchido.
- **Alternativa ao mapa**: a busca em lista traz as mesmas informações dos
  marcadores, em ordem, para quem usa leitor de tela.
- **"Como chegar"** abre o app de mapas nativo, com a acessibilidade que o
  usuário já configurou nele.

## Estrutura do projeto

```
flui-app-etapa3/
├── App.js                  # fontes, providers e carregamento inicial
├── app.json
├── src/
│   ├── components/         # UI reutilizável (cards, sheets, estrelas, gráficos…)
│   │   └── map/            # ChargerMap.native.js (Google Maps) e .web.js
│   ├── context/            # Settings, Reviews, Favorites, History, Filters, Toast
│   ├── data/               # mockData.js — pontos, veículos, avaliações, modos
│   ├── navigation/         # Abas + pilha de telas
│   ├── screens/            # 9 telas
│   ├── theme/              # cores, tipografia, espaçamento, motion
│   └── utils/              # recarga, FluiScore, filtros, acessibilidade…
```
