# Pizzaria Dom Fornelli — website

Site da Pizzaria Dom Fornelli (Araguaína - TO): HTML semântico, CSS moderno e JavaScript puro, sem build e sem dependências.

## Como rodar

Abra o `index.html` no navegador, ou sirva a pasta com um servidor local:

```bash
python3 -m http.server 8000
# http://localhost:8000
```

## Dados usados

| Dado | Fonte |
| --- | --- |
| Endereço, WhatsApp (63) 99130-9572, nota 4,9 (120 avaliações), faixa R$ 20–80, destaques | Perfil da pizzaria no Google |
| Preços de Calabresa, Marguerita, Frango com Catupiry, Bacon e Bacon Caribenho | Preço "de" dos posts da Black Friday no Instagram |
| Fotos das pizzas | Posts da Black Friday no Instagram (@pizzariadomfornelli) |
| Layout, textos do hero e do "Sobre", fachada, pizzas na caixa, logo | Arte de referência |

Portuguesa, 4 Queijos e Moda da Casa aparecem sem preço e sem foto. O botão "Consultar" abre o WhatsApp. Para completar, edite `js/data.js`.

## Estrutura

```
index.html          Marcação das seções e ícones (sprite SVG)
css/base.css        Tokens de cor/tipografia, reset, botões, utilitários
css/layout.css      Header, hero com parallax, seções, rodapé, responsividade
css/components.css  Sabores, cardápio, promoções, sobre, avaliações, contato, carrinho, flutuantes
css/effects.css     Animações de entrada, keyframes, modo leve, prefers-reduced-motion
js/data.js          CONTEÚDO EDITÁVEL: sabores, preços, fotos, WhatsApp, Instagram
js/utils.js         Helpers (formatação BRL, armazenamento, toasts, link do WhatsApp)
js/effects.js       Revelação no scroll, parallax, tilt, botões magnéticos, brasas em canvas
js/cart.js          Carrinho lateral e envio do pedido pelo WhatsApp
js/menu.js          Painel "Nossos Sabores", abas, cards e cards da Black Friday
js/main.js          Inicialização, preloader, header, scrollspy
assets/img/         Imagens otimizadas (WebP)
```

## Pendências

- Logo: a imagem atual foi recortada da arte de referência, em baixa resolução. Troque `assets/img/logo-dom-fornelli.webp` pelo arquivo original (PNG com fundo transparente).
- Horário: o site diz só "Abrimos às 19h". Informe os dias para completar.
- Preços e fotos de Portuguesa, 4 Queijos e Moda da Casa; bebidas e outros itens, se quiser no cardápio.
- Taxa de entrega: hoje o carrinho diz "Combinar no WhatsApp".
