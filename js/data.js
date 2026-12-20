// Contenido del juego: frases de ejemplo, tríos para "encuentra a tu pareja" y jugadores de mentira para el ensayo.
(function () {
  'use strict';
  var BG = window.BG = window.BG || {};

  // Una frase por línea: "português | español". El anfitrión las cambia desde su panel.
  //   *  al inicio = frase-puente: solo la puede firmar alguien distinto a ti (otro idioma, otro país,
  //      alguien con quien no habías hablado). Salen 2 en cada cartón (3 en el de 4 x 4) para mezclar los grupos.
  //   !  al inicio = bonus: no la firma nadie, la marca la propia persona cuando la cumple.
  // Las demás son generales a propósito: el juego no debe depender de que venga una persona en particular.
  BG.DEFAULT_STMTS = [
    '*Minha língua materna é diferente da sua | Mi lengua materna es distinta de la tuya',
    '*Nasci em um país diferente do seu | Nací en un país distinto al tuyo',
    '*Nunca tínhamos conversado antes de hoje | Nunca habíamos conversado antes de hoy',
    '*Eu não sabia o seu nome até hoje | No sabía tu nombre hasta hoy',
    '*Te ensinei uma palavra ou gíria do meu país | Te enseñé una palabra o expresión de mi país',
    '*Torço para uma seleção diferente da sua | Apoyo a una selección distinta a la tuya',
    '*Nossos sotaques são bem diferentes | Nuestros acentos son muy distintos',
    '*Cresci a mais de 1.000 km de onde você cresceu | Crecí a más de 1.000 km de donde tú creciste',
    '!Fiz carinho na Kira hoje | Le hice cariño a Kira hoy',
    'Sou casado ou casada | Estoy casado o casada',
    'Ainda não me casei | Todavía no me caso',
    'Sou mãe | Soy mamá',
    'Sou pai | Soy papá',
    'Sou tio ou tia | Soy tío o tía',
    'Já comprei minha casa | Ya compré mi casa',
    'Moro em Portugal há menos de 2 anos | Vivo en Portugal desde hace menos de 2 años',
    'Moro em Portugal há mais de 5 anos | Vivo en Portugal desde hace más de 5 años',
    'Não moro nesta cidade | No vivo en esta ciudad',
    'Peguei um avião nos últimos 2 meses | Tomé un avión en los últimos 2 meses',
    'Já morei em 3 países ou mais | He vivido en 3 países o más',
    'Atravessei o oceano para morar aqui | Crucé el océano para vivir aquí',
    'Nasci fora do Brasil | Nací fuera de Brasil',
    'Conheço os papais da igreja | Conozco a los papás de la iglesia',
    'Conheço os papais há mais de 5 anos | Conozco a los papás desde hace más de 5 años',
    'Sei um versículo de cor (e digo agora!) | Me sé un versículo de memoria (¡y lo digo ahora!)',
    'Canto ou toco no louvor | Canto o toco en la alabanza',
    'Já montei a árvore de Natal este ano | Ya puse el árbol de Navidad este año',
    'Sei cantar uma música de Natal inteira | Me sé completa una canción de Navidad',
    'Gosto de panetone com frutas cristalizadas | Me gusta el panetón con frutas cristalizadas',
    'Já troquei uma fralda | Ya cambié un pañal',
    'Já peguei um recém-nascido no colo | Ya cargué a un recién nacido',
    'Já fui padrinho ou madrinha | Ya fui padrino o madrina',
    'Já sei que nome eu daria ao bebê | Ya sé qué nombre le pondría al bebé',
    'Sou do time “é menino” | Soy del equipo “es niño”',
    'Sou do time “é menina” | Soy del equipo “es niña”',
    'Já comi taco de verdade no México | Ya comí tacos de verdad en México',
    'Sei fazer brigadeiro | Sé hacer brigadeiro',
    'Sei cozinhar um prato típico do meu país | Sé cocinar un plato típico de mi país',
    'Prefiro pastel de nata a brigadeiro | Prefiero el pastel de nata al brigadeiro',
    'Já comi francesinha | Ya comí francesinha',
    'Não gosto de coentro | No me gusta el cilantro',
    'Bebo café sem açúcar | Tomo el café sin azúcar',
    'Sei passar café coado (V60, prensa…) | Sé preparar café filtrado (V60, prensa…)',
    'Falo 3 idiomas ou mais | Hablo 3 idiomas o más',
    'Toco um instrumento | Toco un instrumento',
    'Sei dançar forró ou samba | Sé bailar forró o samba',
    'Sei dançar salsa ou cumbia | Sé bailar salsa o cumbia',
    'Já cantei num karaokê | Ya canté en un karaoke',
    'Sou o caçula ou a caçula da família | Soy el menor o la menor de mi familia',
    'Tenho mais de 3 irmãos | Tengo más de 3 hermanos',
    'Já visitei mais de 10 países | He visitado más de 10 países',
    'Sou canhoto ou canhota | Soy zurdo o zurda',
    'Tenho um bicho de estimação | Tengo mascota',
    'Já acampei | Ya acampé',
    'Acordo antes das 6 da manhã | Me despierto antes de las 6',
    'Faço aniversário este mês | Cumplo años este mes',
    'Chorei vendo um desenho animado | Lloré con una película animada',
    'Sei trocar um pneu | Sé cambiar una llanta',
    'Já quebrei um osso | Me he roto un hueso',
    'Nunca vi neve | Nunca he visto la nieve',
    'Uso óculos ou lentes | Uso lentes'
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
    [['🚀', 'FOGUETE', 'COHETE'], ['👩‍🚀', 'ASTRONAUTA', 'ASTRONAUTA'], ['🪐', 'PLANETA', 'PLANETA']],
    [['🎄', 'PINHEIRO', 'PINO'], ['🎁', 'PRESENTE', 'REGALO'], ['🔔', 'SINO', 'CAMPANA']],
    [['👑', 'REIS MAGOS', 'REYES MAGOS'], ['🐪', 'CAMELO', 'CAMELLO'], ['🏜️', 'DESERTO', 'DESIERTO']]
  ];

  // Versículos de la revelación: [português, español, referencia]. Los papás los cambian desde su panel.
  // Portugués: Almeida Revista e Corrigida (texto clásico). Español: Reina-Valera 1909. Ambos de dominio público.
  BG.VERSES = [
    ['Eis que os filhos são herança do Senhor, e o fruto do ventre o seu galardão.',
      'He aquí, heredad de Jehová son los hijos: cosa de estima el fruto del vientre.', 'Salmos 127:3'],
    ['O Senhor te abençoe e te guarde.', 'Jehová te bendiga, y te guarde.', 'Números 6:24']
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
