# Pizza Prime — website

Site de uma pizzaria premium: HTML semântico, CSS moderno e JavaScript puro, sem build e sem dependências.

## Como rodar

Abra o `index.html` no navegador, ou sirva a pasta com um servidor local:

```bash
python3 -m http.server 8000
# http://localhost:8000
```

## Estrutura

```
index.html          Marcação de todas as seções, ícones (sprite SVG) e ingredientes vetoriais
css/base.css        Tokens de cor/tipografia, reset, botões (brilho, ripple, halo), utilitários
css/layout.css      Header, hero com camadas de parallax, seções, rodapé e responsividade
css/components.css  Sabores, cardápio, promoção, avaliações, contato, newsletter, carrinho, botões flutuantes
css/effects.css     Animações de entrada, revelação de texto, keyframes, modo leve, prefers-reduced-motion
js/data.js          CONTEÚDO EDITÁVEL: cardápio, preços, sabores em destaque, avaliações, WhatsApp, horários
js/utils.js         Helpers (formatação BRL, armazenamento seguro, toasts, ilustrações de fallback)
js/effects.js       Divisão de texto, IntersectionObserver, parallax por mouse/scroll, tilt, botões magnéticos, brasas em canvas
js/cart.js          Carrinho lateral (voo do produto, quantidades, frete grátis, envio do pedido pelo WhatsApp)
js/menu.js          Painel "Nossos Sabores", abas e cards do cardápio
js/main.js          Inicialização, preloader, header, scrollspy, newsletter, contagem regressiva
assets/img/         Imagens locais otimizadas (WebP)
```

## Personalização rápida

- **Produtos e preços:** edite o array `menu` em `js/data.js`. Cada item tem `img` (URL da foto) e `fallback` (imagem local ou ilustração usada se a foto não carregar).
- **WhatsApp, taxa de entrega, frete grátis e horários:** objeto `config` em `js/data.js`.
- **Cores:** variáveis em `:root`, no início de `css/base.css`.
- **Imagem principal:** substitua `assets/img/hero-pizza.webp` (e o `.jpg`), mantendo um fundo escuro.

## Imagens

- A pizza principal, a pizza no forno e as miniaturas dos sabores foram recortadas da imagem de referência do projeto.
- As fotos dos cards do cardápio usam URLs do Unsplash (licença gratuita). Para produção, substitua por fotos próprias.
- O refrigerante da promoção é um SVG genérico, sem marca.

## Performance e acessibilidade

- Animações feitas com `transform`/`opacity`; o canvas e o parallax pausam fora da tela ou com a aba oculta.
- Modo leve automático em dispositivos com poucos núcleos ou com economia de dados ativada.
- Respeita `prefers-reduced-motion`, tem link para pular ao conteúdo, foco visível, navegação por teclado nas abas e foco preso no carrinho.
