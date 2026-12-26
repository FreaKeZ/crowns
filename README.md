# Crowns of Dominion — reconstrução Godot 4

Projeto inicial de reconstrução do jogo web em Godot 4, preservando a proposta de estratégia medieval em tempo real e a câmera 2D top-down.

## Estado atual
Esta primeira base contém:
- mundo procedural com quatro grandes regiões continentais;
- recursos naturais distribuídos pelo mapa;
- escolha do ponto de fundação da capital com clique;
- ciclo dia/noite configurado para 120 segundos;
- interface inicial, seleção de terreno e fundação do reino;
- módulos separados para regras, economia, aldeões, exército, construções, diplomacia e salvamento.

## Executar
1. Instale Godot 4.3 ou superior.
2. Importe este diretório pelo Project Manager.
3. Abra `project.godot` e pressione F6/F5.

## Controles do protótipo
- Clique em terreno livre para escolher onde fundar a capital.
- Use o botão **Fundar reino** no painel lateral.
- Pressione **R** para gerar outro mundo (antes de fundar).
- Pressione **Esc** para cancelar a seleção de construção.

## Fidelidade ao original
O projeto é uma reconstrução organizada, não uma conversão automática do HTML. A implementação visual pixel-perfect depende de acesso aos assets e ao código-fonte integral do jogo original. Os valores conhecidos foram centralizados em `scripts/game_config.gd` para evitar alterações acidentais.

## Regras conhecidas centralizadas
10 reinos rivais, 50 soldados por limite de recrutamento, 8 soldados por navio, 120 segundos por ciclo dia/noite, invasões somente após a décima noite, castelo com 5 níveis e muralhas com 3 níveis.
