# Crowns of Dominion

Jogo de estratégia medieval em tempo real, com visual 2D top-down em pixel art.

## Versão web

A versão principal em desenvolvimento está em `web/` e utiliza HTML5 Canvas + JavaScript puro. Não depende de Godot.

Para executar localmente, com Node.js instalado:

```bash
npx serve web
```

Abra o endereço local exibido pelo servidor.

## Aplicativo Windows com Electron

Requer Node.js LTS e npm.

```bash
npm install
npm start
```

Para gerar o executável portable:

```bash
npm run dist:win
```

O arquivo será gerado na pasta `dist/`.

## Controles

- Arrastar com o mouse: mover o mapa.
- Roda do mouse: zoom.
- Botões + e −: zoom.
- Botão ◎: centralizar o mapa.
- Clique no terreno: selecionar.
- Fundar reino: confirmar a capital.
- Construir residência: entrar no modo construção.
- Novo mundo: gerar outro mapa.

## Estado atual

Protótipo web inicial: mapa procedural com quatro continentes, seleção de território, fundação do reino, painel de recursos, ciclo dia/noite e construção básica. Sistemas completos de aldeões, economia, IA dos dez reinos, diplomacia, mercado, pesca, docas, navios, exército, invasões, salvamento e configurações ainda precisam ser implementados.

Os arquivos Godot anteriores foram preservados como referência durante a migração.