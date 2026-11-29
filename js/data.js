/* =========================================================
   PIZZA PRIME — data.js
   Conteúdo editável: sabores, cardápio, avaliações, config.
   Para trocar uma imagem, basta alterar o campo "img".
   "fallback" é usado se a imagem externa não carregar.
   ========================================================= */
(function () {
  "use strict";

  const U = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=640&q=70`;
  const LOCAL = (n) => `assets/img/flavor-${n}.webp`;

  const config = {
    whatsapp: "5563992345678",
    deliveryFee: 6.9,
    freeDeliveryFrom: 100,
    currency: "BRL",
    locale: "pt-BR",
    /* Horário de funcionamento: [diaDaSemana 0=Dom..6=Sáb] => [abre, fecha] em horas */
    hours: { 0: [18, 23.5], 2: [18, 23.5], 3: [18, 23.5], 4: [18, 23.5], 5: [18, 23.5], 6: [18, 23.5] },
  };

  /* Sabores exibidos no painel "Nossos Sabores" (ids do cardápio) */
  const featured = ["calabresa", "marguerita", "portuguesa", "4-queijos", "frango-catupiry", "moda-da-casa"];

  const menu = [
    // ---------- PIZZAS ----------
    { id: "calabresa", cat: "pizzas", name: "Calabresa", desc: "Molho de tomate, mussarela, calabresa artesanal fatiada e cebola roxa.", short: "Molho, mussarela e calabresa", price: 49.9, img: U("1628840042765-356cda07504e"), fallback: LOCAL(1), badge: "Mais pedida" },
    { id: "marguerita", cat: "pizzas", name: "Marguerita", desc: "Molho de tomates italianos, mussarela de búfala, tomate fresco e manjericão.", short: "Molho, mussarela e tomate", price: 47.9, img: U("1574071318508-1cdbab80d002"), fallback: LOCAL(2) },
    { id: "portuguesa", cat: "pizzas", name: "Portuguesa", desc: "Molho, mussarela, presunto, ovos, ervilha, cebola e azeitonas pretas.", short: "Molho, mussarela, presunto, ovos e ervilha", price: 54.9, img: U("1565299624946-b28f40a0ae38"), fallback: LOCAL(3) },
    { id: "4-queijos", cat: "pizzas", name: "4 Queijos", desc: "Mussarela, parmesão, provolone defumado e gorgonzola cremoso.", short: "Mussarela, parmesão, provolone e gorgonzola", price: 56.9, img: U("1513104890138-7c749659a591"), fallback: LOCAL(4) },
    { id: "frango-catupiry", cat: "pizzas", name: "Frango com Catupiry", desc: "Molho, mussarela, frango desfiado temperado e o legítimo catupiry.", short: "Mussarela, frango desfiado e catupiry", price: 52.9, img: U("1604382354936-07c5d9983bd3"), fallback: LOCAL(5) },
    { id: "moda-da-casa", cat: "pizzas", name: "Moda da Casa", desc: "Molho, mussarela, calabresa, bacon crocante, cebola caramelizada e orégano.", short: "Mussarela, calabresa, bacon e cebola", price: 59.9, img: U("1593560708920-61dd98c46a4e"), fallback: LOCAL(6), badge: "Chef indica", gold: true },

    // ---------- ESPECIAIS ----------
    { id: "pepperoni-prime", cat: "especiais", name: "Pepperoni Prime", desc: "Pepperoni importado, mussarela, mel picante e manjericão fresco.", price: 64.9, img: U("1594007654729-407eedc4be65"), fallback: LOCAL(1), badge: "Novo" },
    { id: "camarao-alho", cat: "especiais", name: "Camarão ao Alho", desc: "Camarões salteados no alho e azeite, catupiry, tomate-cereja e salsinha.", price: 79.9, img: U("1595854341625-f33ee10dbf94"), fallback: LOCAL(4), badge: "Premium", gold: true },
    { id: "file-gorgonzola", cat: "especiais", name: "Filé com Gorgonzola", desc: "Tiras de filé mignon, gorgonzola, mussarela e cebola crispy.", price: 74.9, img: U("1590947132387-155cc02f3212"), fallback: LOCAL(6) },
    { id: "trufada", cat: "especiais", name: "Trufada de Cogumelos", desc: "Mix de cogumelos, mussarela de búfala, parmesão e azeite trufado.", price: 72.9, img: U("1571407970349-bc81e7e96d47"), fallback: LOCAL(3) },

    // ---------- COMBOS ----------
    { id: "combo-prime", cat: "combos", name: "Combo Prime", desc: "Pizza grande de qualquer sabor tradicional + refrigerante 2L.", price: 59.9, img: "assets/img/hero-pizza.webp", fallback: LOCAL(1), badge: "Promoção", short: "Pizza grande + refri 2L" },
    { id: "combo-familia", cat: "combos", name: "Combo Família", desc: "2 pizzas grandes tradicionais + refrigerante 2L + borda recheada.", price: 109.9, img: U("1513104890138-7c749659a591"), fallback: LOCAL(2), badge: "Economize 20%", gold: true },
    { id: "combo-casal", cat: "combos", name: "Combo Casal", desc: "Pizza média salgada + pizza broto doce + 2 refrigerantes lata.", price: 69.9, img: U("1565299624946-b28f40a0ae38"), fallback: LOCAL(5) },

    // ---------- BEBIDAS ----------
    { id: "refri-2l", cat: "bebidas", name: "Refrigerante 2L", desc: "Cola, guaraná ou laranja. Bem gelado.", price: 14.9, img: U("1622483767028-3f66f32aef97"), fallback: "drink" },
    { id: "refri-lata", cat: "bebidas", name: "Refrigerante Lata", desc: "350 ml. Cola, cola zero, guaraná ou soda limonada.", price: 6.9, img: U("1581006852262-e4307cf6283a"), fallback: "drink" },
    { id: "suco", cat: "bebidas", name: "Suco Natural 500ml", desc: "Laranja, limão, maracujá ou abacaxi com hortelã.", price: 9.9, img: U("1600271886742-f049cd451bba"), fallback: "juice" },
    { id: "cerveja", cat: "bebidas", name: "Cerveja Artesanal 600ml", desc: "Pilsen ou IPA de cervejaria local. Venda para maiores de 18 anos.", price: 19.9, img: U("1608270586620-248524c67de9"), fallback: "beer" },
    { id: "agua", cat: "bebidas", name: "Água Mineral", desc: "500 ml, com ou sem gás.", price: 4.9, img: U("1523362628745-0c100150b504"), fallback: "water" },

    // ---------- SOBREMESAS ----------
    { id: "choco-morango", cat: "sobremesas", name: "Chocolate com Morango", desc: "Pizza doce com chocolate ao leite, morangos frescos e granulado belga.", price: 44.9, img: U("1606313564200-e75d5e30476c"), fallback: "dessert", badge: "Irresistível" },
    { id: "romeu-julieta", cat: "sobremesas", name: "Romeu e Julieta", desc: "Pizza doce de goiabada cascão com queijo minas derretido.", price: 42.9, img: U("1551024506-0bccd828d307"), fallback: "dessert" },
    { id: "petit-gateau", cat: "sobremesas", name: "Petit Gâteau", desc: "Bolinho quente de chocolate com recheio cremoso e sorvete de creme.", price: 22.9, img: U("1624353365286-3f8d62daad51"), fallback: "dessert" },
    { id: "brownie", cat: "sobremesas", name: "Brownie com Sorvete", desc: "Brownie de chocolate meio amargo, sorvete de baunilha e calda quente.", price: 19.9, img: U("1563805042-7684c019e1cb"), fallback: "dessert" },
  ];

  const reviews = [
    { name: "Mariana S.", meta: "Pediu Moda da Casa", text: "A melhor pizza que já comi em Araguaína. Massa leve, borda crocante e chegou quentinha!" },
    { name: "Rafael T.", meta: "Cliente há 3 anos", text: "Peço toda sexta. O combo família é imbatível e o atendimento pelo WhatsApp é rapidíssimo." },
    { name: "Juliana P.", meta: "Pediu 4 Queijos", text: "O gorgonzola é generoso de verdade. Dá pra sentir a qualidade dos ingredientes." },
    { name: "Carlos E.", meta: "Pediu Pepperoni Prime", text: "Aquele mel picante mudou minha vida. Sério. Peçam!" },
    { name: "Fernanda L.", meta: "Aniversário em família", text: "Fizemos a festa com as pizzas da Prime e todo mundo perguntou onde eu tinha pedido." },
    { name: "Bruno M.", meta: "Pediu Calabresa", text: "Entrega em 30 minutos e a pizza parecia ter saído do forno agora. Nota 10." },
    { name: "Ana Clara R.", meta: "Pediu Chocolate com Morango", text: "A pizza doce é um espetáculo. Morangos frescos e chocolate de verdade." },
    { name: "Diego A.", meta: "Pediu Camarão ao Alho", text: "Experiência de restaurante em casa. Embalagem caprichada e sabor incrível." },
  ];

  window.PizzaPrime = Object.assign(window.PizzaPrime || {}, { config, featured, menu, reviews });
})();
