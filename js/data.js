/* =========================================================
   PIZZARIA DOM FORNELLI — data.js
   Conteúdo editável: sabores, preços e contatos.

   - price: número (ex.: 74.99) ou null quando o preço ainda não
     foi informado. Itens com null mostram "Consultar no WhatsApp".
   - img: foto do sabor. Sem foto, use null (o card mostra o logo).
   - blackFriday: preço promocional de 27/11 (oferta encerrada),
     usado só na seção "Como foi a Black Friday".
   ========================================================= */
(function () {
  "use strict";

  const config = {
    name: "Pizzaria Dom Fornelli",
    whatsapp: "5563991309572",
    instagram: "https://www.instagram.com/pizzariadomfornelli/",
    /* Horário: dia da semana (0 = domingo ... 6 = sábado) => [abre, fecha] em horas.
       Segunda (1) fechado. */
    hours: { 0: [19, 23], 2: [19, 23], 3: [19, 23], 4: [19, 23], 5: [19, 23], 6: [19, 23] },
  };

  /* Sabores exibidos no painel "Nossos Sabores" (ids do cardápio) */
  const featured = ["calabresa", "marguerita", "frango-catupiry", "bacon", "bacon-caribenho"];

  const menu = [
    { id: "calabresa", cat: "classicas", name: "Calabresa", desc: "Molho, mussarela, calabresa e cebola roxa.", price: 74.99, blackFriday: 64.99, img: "assets/img/pizza-calabresa.webp", thumb: "assets/img/thumb-calabresa.webp", badge: "Mais pedida" },
    { id: "marguerita", cat: "classicas", name: "Marguerita", desc: "Molho, mussarela, tomate, azeitonas e manjericão.", price: 69.99, blackFriday: 59.99, img: "assets/img/pizza-margherita.webp", thumb: "assets/img/thumb-margherita.webp" },
    { id: "frango-catupiry", cat: "classicas", name: "Frango com Catupiry", desc: "Molho, mussarela, frango desfiado e catupiry.", price: 84.99, blackFriday: 74.99, img: "assets/img/pizza-frango-catupiry.webp", thumb: "assets/img/thumb-frango-catupiry.webp", badge: "Cremosa" },
    { id: "bacon", cat: "classicas", name: "Bacon", desc: "Mussarela, bacon e azeitonas.", price: 74.99, blackFriday: 64.99, img: "assets/img/pizza-bacon.webp", thumb: "assets/img/thumb-bacon.webp" },
    { id: "bacon-caribenho", cat: "especiais", name: "Bacon Caribenho", desc: "Mussarela, bacon e abacaxi.", price: 84.99, blackFriday: 74.99, img: "assets/img/pizza-bacon-caribenho.webp", thumb: "assets/img/thumb-bacon-caribenho.webp", badge: "Especial", gold: true },
    { id: "portuguesa", cat: "classicas", name: "Portuguesa", desc: "Molho, mussarela, presunto, ovos e ervilha.", price: null, img: null },
    { id: "4-queijos", cat: "classicas", name: "4 Queijos", desc: "Molho, mussarela, parmesão, provolone e gorgonzola.", price: null, img: null },
    { id: "moda-da-casa", cat: "especiais", name: "Moda da Casa", desc: "Molho, mussarela, calabresa, bacon e cebola.", price: null, img: null },
  ];

  window.PizzaPrime = Object.assign(window.PizzaPrime || {}, { config, featured, menu });
})();
