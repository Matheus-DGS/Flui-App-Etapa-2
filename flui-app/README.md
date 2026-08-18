# Flui — App Mobile de Recarga para Veículos Elétricos

Charge Map Cup · Enterprise Challenge · **Etapa 2**

Flui é um app mobile (React Native + Expo) que ajuda motoristas de veículo
elétrico a encontrar, filtrar e avaliar pontos de recarga próximos, com mapa
interativo, ficha técnica detalhada por ponto e busca com filtros funcionais.

> Nesta etapa os dados dos pontos de recarga são **simulados**
> (`src/data/mockData.js`), conforme previsto no desafio. A integração com o
> Google Maps é real (biblioteca `react-native-maps`), exibindo os marcadores
> simulados sobre o mapa de verdade.

---

## Como rodar

Pré-requisitos: Node.js 18+, npm, e o app **Expo Go** no celular (ou um
emulador Android/simulador iOS configurado).

```bash
npm install
npx expo install --fix   # alinha as versões das libs nativas ao SDK do Expo
npx expo start
```

Escaneie o QR Code com o Expo Go (Android) ou a câmera (iOS).

### Chave do Google Maps

O mapa funciona sem chave no iOS (usa o provedor padrão como fallback), mas
para o provedor Google em Android/iOS é necessário informar uma chave própria
em `app.json`:

```
"ios.config.googleMapsApiKey"
"android.config.googleMaps.apiKey"
```

Gere uma chave gratuita no [Google Cloud Console](https://console.cloud.google.com/google/maps-apis)
habilitando a "Maps SDK for Android" e/ou "Maps SDK for iOS".

---

## Telas

| Tela | Arquivo | O que faz |
|---|---|---|
| Mapa | `src/screens/MapScreen.js` | Mapa interativo (Google Maps) com marcadores diferenciados por status e velocidade de carga. Toque num marcador abre um preview animado; "Ver detalhes" leva à ficha completa. |
| Busca | `src/screens/SearchScreen.js` | Busca por nome/endereço + filtros funcionando (conector, potência, comodidades, horário), com lista de resultados e estado vazio. |
| Ficha do ponto | `src/screens/PointDetailScreen.js` | Carregadores/conectores, potência, disponibilidade, horário de funcionamento, período de menor movimento, comodidades próximas e botão "Como chegar" (abre rota real no Google/Apple Maps). |

Mapa e Busca compartilham o mesmo estado de filtros via
`src/context/FiltersContext.js` — filtrar em uma tela reflete na outra.

## Identidade visual

- **Cor**: verde-menta `#00C896` (marca/disponibilidade) + azul-elétrico
  `#2F80ED` (dados/eletricidade) + âmbar `#FFB020` usado só como destaque
  pontual (carga rápida, badges), sobre um fundo neutro esverdeado
  `#F6FAF9`. Superfícies escuras (`#0B2B27`) aparecem no header da ficha e no
  splash, remetendo ao "cabo/energia" sem virar um app inteiro no escuro.
- **Tipografia**: título em *Sora* (geométrica, tech, confiante) e corpo em
  *Inter* (alta legibilidade em telas pequenas e números tabulares — kW,
  R$/kWh). Ver `src/theme/`.
- **Marcadores do mapa**: cor = status (disponível/ocupado/manutenção), anel
  âmbar = ponto tem carga rápida (≥ 50 kW) — nunca só cor, sempre também
  ícone e rótulo em texto na ficha e nos badges.

## Motion design aplicado

- Transições padrão em slide entre as telas (`@react-navigation/native-stack`),
  com gesto de voltar por arraste.
- Preview do marcador e painel de filtros entram com *spring* de baixo para
  cima (`react-native-reanimated`) e saem com fade/slide.
- Chips de filtro animam cor de fundo ao selecionar; botões dão feedback de
  escala + toque háptico (`expo-haptics`).
- Estado de carregamento com *skeleton* (shimmer) na ficha do ponto, simulando
  uma busca de API real antes de revelar o conteúdo.
- Lista de resultados entra com *stagger* (um card após o outro).
- Todas as animações de loop/pulso respeitam a preferência do sistema
  "Reduzir movimento" (`src/utils/accessibility.js`).

## Recursos de acessibilidade

- Nenhum status é comunicado só por cor — sempre cor + ícone + texto
  (`StatusBadge`, marcadores do mapa).
- `accessibilityLabel`/`accessibilityHint`/`accessibilityRole` em botões,
  cards, marcadores e campos de busca.
- Alvo mínimo de toque de 44×44 (`src/theme/spacing.js`).
- Texto nunca trava o tamanho da fonte (`allowFontScaling` habilitado em
  todo componente de texto), respeitando o Dynamic Type/fonte do sistema.
- Contraste de cor pensado para AA em texto sobre fundo (paleta em
  `src/theme/colors.js`).
- Anúncios para leitor de tela (`AccessibilityInfo.announceForAccessibility`)
  ao aplicar filtros ou trocar o número de resultados.
- Hook `useReduceMotion` desliga/atenua animações contínuas (shimmer, pulso
  do splash) quando o usuário ativa "Reduzir movimento" no sistema.
- Botão "Como chegar" abre o app de mapas nativo do sistema, aproveitando a
  acessibilidade já configurada pelo usuário nesse app (voz, zoom, etc.).

## Estrutura do projeto

```
flui-app/
├── App.js
├── app.json
├── babel.config.js
├── src/
│   ├── components/     # UI reutilizável (chips, cards, botões, skeleton…)
│   ├── context/         # Estado de filtros compartilhado (Mapa ↔ Busca)
│   ├── data/            # mockData.js — pontos de recarga simulados
│   ├── navigation/       # Stack de navegação
│   ├── screens/          # MapScreen, SearchScreen, PointDetailScreen
│   ├── theme/            # Tokens de cor, tipografia e espaçamento
│   └── utils/            # Filtros, horário de funcionamento, acessibilidade
```

## O que não está nesta etapa (por escopo)

Sistema de avaliação funcional, favoritos/histórico e vídeo-pitch ficam para
as próximas etapas do desafio, conforme o briefing da Etapa 2.
