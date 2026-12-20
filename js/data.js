// Contenido del juego: frases de ejemplo, tríos para "encuentra a tu pareja" y jugadores de mentira para el ensayo.
(function () {
  'use strict';
  var BG = window.BG = window.BG || {};

  // Una frase por línea: "português | español". El anfitrión las cambia desde su panel.
  BG.DEFAULT_STMTS = [
    'Já troquei uma fralda | Ya cambié un pañal',
    'Já peguei um recém-nascido no colo | Ya cargué a un recién nacido',
    'Nasci fora do Brasil | Nací fuera de Brasil',
    'Moro em Portugal há mais de 5 anos | Vivo en Portugal desde hace más de 5 años',
    'Atravessei o oceano para morar aqui | Crucé el océano para vivir aquí',
    'Já comi taco de verdade no México | Ya comí tacos de verdad en México',
    'Sei fazer brigadeiro | Sé hacer brigadeiro',
    'Sei cozinhar um prato típico do meu país | Sé cocinar un plato típico de mi país',
    'Falo 3 idiomas ou mais | Hablo 3 idiomas o más',
    'Toco um instrumento | Toco un instrumento',
    'Sou o caçula ou a caçula da família | Soy el menor o la menor de mi familia',
    'Tenho mais de 3 irmãos | Tengo más de 3 hermanos',
    'Já visitei mais de 10 países | He visitado más de 10 países',
    'Não gosto de coentro | No me gusta el cilantro',
    'Bebo café sem açúcar | Tomo el café sin azúcar',
    'Sei passar café coado (V60, prensa…) | Sé preparar café filtrado (V60, prensa…)',
    'Sou canhoto ou canhota | Soy zurdo o zurda',
    'Tenho um bicho de estimação | Tengo mascota',
    'Já acampei | Ya acampé',
    'Sei dançar forró ou samba | Sé bailar forró o samba',
    'Sei dançar salsa ou cumbia | Sé bailar salsa o cumbia',
    'Acordo antes das 6 da manhã | Me despierto antes de las 6',
    'Já cantei num karaokê | Ya canté en un karaoke',
    'Conheço os papais há mais de 5 anos | Conozco a los papás desde hace más de 5 años',
    'Já fui padrinho ou madrinha | Ya fui padrino o madrina',
    'Faço aniversário este mês | Cumplo años este mes',
    'Prefiro pastel de nata a brigadeiro | Prefiero el pastel de nata al brigadeiro',
    'Já comi francesinha | Ya comí francesinha',
    'Chorei vendo um desenho animado | Lloré con una película animada',
    'Sei trocar um pneu | Sé cambiar una llanta',
    'Já quebrei um osso | Me he roto un hueso',
    'Nunca vi neve | Nunca he visto la nieve',
    'Uso óculos ou lentes | Uso lentes',
    'Já sei que nome eu daria ao bebê | Ya sé qué nombre le pondría al bebé',
    'Sou do time “é menino” | Soy del equipo “es niño”',
    'Sou do time “é menina” | Soy del equipo “es niña”'
  ];

  // Tríos: cada jugador recibe una palabra y debe encontrar a quien tiene la otra.
  // La tercera palabra se usa cuando el grupo es impar o cuando alguien llega tarde.
  // Cada palabra: [emoji, português, español]
  BG.TRIPLES = [
    [['🐶', 'CACHORRO', 'PERRO'], ['🐱', 'GATO', 'GATO'], ['🐭', 'RATO', 'RATÓN']],
    [['🧀', 'QUEIJO', 'QUESO'], ['🍈', 'GOIABADA', 'GUAYABA'], ['🍞', 'PÃO', 'PAN']],
    [['🍚', 'ARROZ', 'ARROZ'], ['🫘', 'FEIJÃO', 'FRIJOLES'], ['🥩', 'BIFE', 'BISTEC']],
    [['☕', 'CAFÉ', 'CAFÉ'], ['🥛', 'LEITE', 'LECHE'], ['🍬', 'AÇÚCAR', 'AZÚCAR']],
    [['🌮', 'TACO', 'TACO'], ['🌶️', 'PIMENTA', 'SALSA'], ['🍋', 'LIMÃO', 'LIMÓN']],
    [['🍼', 'MAMADEIRA', 'BIBERÓN'], ['🧷', 'FRALDA', 'PAÑAL'], ['🧸', 'URSINHO', 'OSITO']],
    [['🍫', 'CHOCOLATE', 'CHOCOLATE'], ['🥄', 'LEITE CONDENSADO', 'LECHE CONDENSADA'], ['✨', 'GRANULADO', 'CHISPAS']],
    [['🐟', 'BACALHAU', 'BACALAO'], ['🥔', 'BATATA', 'PAPA'], ['🫒', 'AZEITE', 'ACEITE DE OLIVA']],
    [['🥥', 'COCO', 'COCO'], ['🍍', 'ABACAXI', 'PIÑA'], ['🧊', 'GELO', 'HIELO']],
    [['🥚', 'OVO', 'HUEVO'], ['🥓', 'BACON', 'TOCINO'], ['🍳', 'FRIGIDEIRA', 'SARTÉN']],
    [['🫓', 'AREPA', 'AREPA'], ['🧈', 'MANTEIGA', 'MANTEQUILLA'], ['🥑', 'ABACATE', 'AGUACATE']],
    [['🍝', 'MACARRÃO', 'PASTA'], ['🍅', 'MOLHO', 'SALSA DE TOMATE'], ['🌿', 'MANJERICÃO', 'ALBAHACA']],
    [['🍿', 'PIPOCA', 'PALOMITAS'], ['🎬', 'FILME', 'PELÍCULA'], ['🥤', 'REFRIGERANTE', 'REFRESCO']],
    [['🥁', 'SAMBA', 'SAMBA'], ['🎭', 'CARNAVAL', 'CARNAVAL'], ['🪶', 'FANTASIA', 'DISFRAZ']],
    [['🎺', 'MARIACHI', 'MARIACHI'], ['👒', 'SOMBRERO', 'SOMBRERO'], ['🎸', 'VIOLÃO', 'GUITARRA']],
    [['🌙', 'LUA', 'LUNA'], ['⭐', 'ESTRELA', 'ESTRELLA'], ['☀️', 'SOL', 'SOL']],
    [['🏖️', 'PRAIA', 'PLAYA'], ['⛱️', 'GUARDA-SOL', 'SOMBRILLA'], ['🕶️', 'ÓCULOS ESCUROS', 'LENTES DE SOL']],
    [['⚽', 'BOLA', 'BALÓN'], ['🥅', 'GOL', 'GOL'], ['🧤', 'GOLEIRO', 'PORTERO']],
    [['🔑', 'CHAVE', 'LLAVE'], ['🔒', 'CADEADO', 'CANDADO'], ['🚪', 'PORTA', 'PUERTA']],
    [['🌧️', 'CHUVA', 'LLUVIA'], ['☂️', 'GUARDA-CHUVA', 'PARAGUAS'], ['🌈', 'ARCO-ÍRIS', 'ARCOÍRIS']],
    [['🥐', 'PASTEL DE NATA', 'PASTEL DE NATA'], ['🤎', 'CANELA', 'CANELA'], ['🫖', 'CHÁ', 'TÉ']],
    [['🧂', 'SAL', 'SAL'], ['🧄', 'ALHO', 'AJO'], ['🧅', 'CEBOLA', 'CEBOLLA']],
    [['🍔', 'HAMBÚRGUER', 'HAMBURGUESA'], ['🍟', 'FRITAS', 'PAPAS FRITAS'], ['🥫', 'KETCHUP', 'CÁTSUP']],
    [['🚀', 'FOGUETE', 'COHETE'], ['👩‍🚀', 'ASTRONAUTA', 'ASTRONAUTA'], ['🪐', 'PLANETA', 'PLANETA']]
  ];

  // Símbolos que se ven mientras una letra sigue "encriptada".
  BG.GLYPHS = '▚▞▙▟▛▜◢◣◤◥◧◨◩◪⬒⬓▤▥▦▧▨▩';

  // Jugadores de mentira para el modo ensayo.
  BG.BOTS = [
    ['Marina', 'a', 'Já pulei de paraquedas'], ['João', 'o', 'Coleciono discos de vinil'],
    ['Camila', 'a', 'Sei fazer malabarismo'], ['Rafael', 'o', 'Já corri uma maratona'],
    ['Valentina', 'a', 'Viví un año en Japón'], ['Thiago', 'a', 'Toco cavaquinho'],
    ['Sofía', 'o', 'Tengo miedo a las mariposas'], ['Mateus', 'o', ''],
    ['Bia', 'a', 'Já fui figurante de novela'], ['Carlos', 'a', 'Sé hacer tortillas a mano'],
    ['Luana', 'o', ''], ['Diego', 'a', 'Subí un volcán en Guatemala']
  ];
})();
