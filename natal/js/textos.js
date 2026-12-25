// Textos: siempre [español, portugués]. Para cambiar o agregar preguntas y palabras, este es el archivo.
(function () {
  'use strict';
  const NV = window.NV = window.NV || {};
  NV.JUEGOS = [
    { id: 'telepatia', ic: 'telepatia', n: ['Telepatía', 'Telepatia'], c: ['Sin hablar: elijan los dos lo mismo.', 'Sem falar: escolham os dois a mesma coisa.'], como: ['Miren la pregunta en la tele y toquen un dibujo. Punto si eligen el mismo. ¡Prohibido hablar y hacer señas!', 'Olhem a pergunta na TV e toquem num desenho. Ponto se escolherem o mesmo. Proibido falar e fazer sinais!'] },
    { id: 'trineo', ic: 'trineo', n: ['Trineo a dos', 'Trenó a dois'], c: ['Un trineo y dos volantes. Pónganse de acuerdo.', 'Um trenó e dois volantes. Combinem!'], como: ['El celular es el volante: inclínenlo. El trineo va adonde digan los dos a la vez. Para saltar troncos, toquen SALTAR al mismo tiempo.', 'O celular é o volante: inclinem. O trenó vai para onde os dois mandarem juntos. Para pular troncos, toquem PULAR ao mesmo tempo.'] },
    { id: 'conoces', ic: 'pregunta', n: ['¿Cuánto me conoces?', 'Quanto você me conhece?'], c: ['Uno responde la verdad; el otro adivina.', 'Um responde a verdade; o outro adivinha.'], como: ['Cada pregunta es sobre uno de los dos. Esa persona contesta la verdad y la otra adivina qué contestó.', 'Cada pergunta é sobre um de vocês. Essa pessoa responde a verdade e a outra adivinha o que ela respondeu.'] },
    { id: 'nieve', ic: 'nevado', n: ['Guerra de nieve', 'Guerra de neve'], c: ['Aquí sí se compite: uno contra uno.', 'Aqui vale competir: um contra um.'], como: ['Arrastra la bola hacia atrás y suéltala, como una resortera. Mantén AGÁCHATE para esconderte. La estrella que pasa vale 3.', 'Puxe a bola para trás e solte, como um estilingue. Segure ABAIXAR para se esconder. A estrela que passa vale 3.'] },
    { id: 'galletas', ic: 'galleta', n: ['Galletas a gritos', 'Biscoitos aos gritos'], c: ['Tú ves el pedido, el otro tiene el ingrediente.', 'Você vê o pedido, o outro tem o ingrediente.'], como: ['Tu celular pide un ingrediente, pero casi siempre lo tiene la otra persona. ¡Pídelo en voz alta! Y escucha, que a ti también te piden.', 'Seu celular pede um ingrediente, mas quase sempre está com a outra pessoa. Peça em voz alta! E escute, porque também vão pedir para você.'] },
    { id: 'ventana', ic: 'lapiz', n: ['Ventana empañada', 'Janela embaçada'], c: ['Dibuja con el dedo; el otro adivina.', 'Desenhe com o dedo; o outro adivinha.'], como: ['Uno dibuja en su celular y el dibujo limpia la escarcha de la ventana. El otro escribe qué es. Se turnan.', 'Um desenha no celular e o desenho limpa a geada da janela. O outro escreve o que é. Vocês se revezam.'] },
    { id: 'campanas', ic: 'campana', n: ['Campanas a cuatro manos', 'Sinos a quatro mãos'], c: ['Toquen un villancico entre los dos.', 'Toquem uma música de Natal juntos.'], como: ['Cada uno tiene dos campanas. Toca la tuya cuando la bola llegue a la línea. La melodía solo suena si ustedes la tocan.', 'Cada um tem dois sinos. Toque o seu quando a bola chegar na linha. A melodia só soa se vocês tocarem.'] }
  ];

  NV.TELE = [
    { q: ['En la mesa de Navidad no puede faltar…', 'Na mesa de Natal não pode faltar…'], o: ['pavo', 'panettone', 'chocolate', 'galleta', 'uvas', 'torrija'] },
    { q: ['El adorno más bonito', 'O enfeite mais bonito'], o: ['estrella', 'bola', 'campana', 'vela', 'baston', 'corona'] },
    { q: ['El mejor plan para hoy', 'O melhor plano para hoje'], o: ['manta', 'chimenea', 'paseo', 'olla', 'nota', 'regalo'] },
    { q: ['El regalo que siempre gusta', 'O presente que sempre agrada'], o: ['libro', 'calcetin', 'bufanda', 'camara', 'gorro', 'tableta'] },
    { q: ['A qué huele la Navidad', 'Qual é o cheiro do Natal'], o: ['canela', 'pino', 'naranja', 'cafe', 'vainilla', 'chimenea'] },
    { q: ['Una palabra para nosotros dos', 'Uma palavra para nós dois'], o: ['corazon', 'estrella', 'chimenea', 'regalo', 'nota', 'trineo'], et: { corazon: ['Amor', 'Amor'], estrella: ['Suerte', 'Sorte'], chimenea: ['Hogar', 'Lar'], regalo: ['Sorpresa', 'Surpresa'], nota: ['Fiesta', 'Festa'], trineo: ['Aventura', 'Aventura'] } },
    { q: ['Le pondrías a todo un poco de…', 'Você colocaria em tudo um pouco de…'], o: ['miel', 'limon', 'canela', 'tableta', 'nuez', 'mantequilla'] },
    { q: ['Desayuno de Navidad', 'Café da manhã de Natal'], o: ['cafe', 'chocolate', 'panettone', 'torrija', 'huevo', 'naranja'] },
    { q: ['Si nieva, lo primero es…', 'Se nevar, a primeira coisa é…'], o: ['nevado', 'trineo', 'chocolate', 'camara', 'manta', 'gorro'] }
  ];
  NV.NOM = {
    pavo: ['Pavo', 'Peru'], panettone: ['Panettone', 'Panetone'], chocolate: ['Chocolate caliente', 'Chocolate quente'], galleta: ['Galletas', 'Biscoitos'], uvas: ['Uvas', 'Uvas'], torrija: ['Torrijas', 'Rabanada'],
    estrella: ['Estrella', 'Estrela'], bola: ['Bola', 'Bola'], campana: ['Campana', 'Sino'], vela: ['Vela', 'Vela'], baston: ['Bastón de dulce', 'Bengala doce'], corona: ['Corona', 'Guirlanda'],
    manta: ['Peli y manta', 'Filme e coberta'], chimenea: ['Chimenea', 'Lareira'], paseo: ['Salir a caminar', 'Dar uma volta'], olla: ['Cocinar', 'Cozinhar'], nota: ['Cantar', 'Cantar'], regalo: ['Regalos', 'Presentes'],
    libro: ['Un libro', 'Um livro'], calcetin: ['Calcetines', 'Meias'], bufanda: ['Bufanda', 'Cachecol'], camara: ['Fotos', 'Fotos'], gorro: ['Gorro', 'Gorro'], canela: ['Canela', 'Canela'], pino: ['Pino', 'Pinheiro'],
    naranja: ['Naranja', 'Laranja'], cafe: ['Café', 'Café'], harina: ['Harina', 'Farinha'], huevo: ['Huevo', 'Ovo'], mantequilla: ['Mantequilla', 'Manteiga'], azucar: ['Azúcar', 'Açúcar'], leche: ['Leche', 'Leite'],
    tableta: ['Chocolate', 'Chocolate'], miel: ['Miel', 'Mel'], limon: ['Limón', 'Limão'], jengibre: ['Jengibre', 'Gengibre'], nuez: ['Nuez', 'Noz'], vainilla: ['Vainilla', 'Baunilha'], corazon: ['Amor', 'Amor'], nevado: ['Muñeco de nieve', 'Boneco de neve'], trineo: ['Trineo', 'Trenó']
  };

  // {n} = nombre de la persona de la pregunta
  const q = (es, pt, ...o) => ({ q: [es, pt], o: o });
  NV.PREG = [
    q('¿Qué le da más felicidad a {n} al despertar?', 'O que deixa {n} mais feliz ao acordar?', ['Café', 'Café'], ['Cinco minutos más', 'Mais cinco minutinhos'], ['Un abrazo', 'Um abraço'], ['Silencio total', 'Silêncio total']),
    q('Si {n} tuviera una tarde libre para sí…', 'Se {n} tivesse uma tarde livre só para si…', ['Dormiría', 'Dormiria'], ['Vería una serie', 'Veria uma série'], ['Crearía algo', 'Criaria alguma coisa'], ['Saldría a pasear', 'Sairia para passear']),
    q('¿Qué superpoder elegiría {n}?', 'Que superpoder {n} escolheria?', ['Parar el tiempo', 'Parar o tempo'], ['Volar', 'Voar'], ['Leer la mente', 'Ler mentes'], ['Limpiar la casa con un chasquido', 'Limpar a casa num estalo']),
    q('En un viaje, {n} es quien…', 'Numa viagem, {n} é quem…', ['Planea todo', 'Planeja tudo'], ['Improvisa', 'Improvisa'], ['Busca dónde comer', 'Procura onde comer'], ['Toma mil fotos', 'Tira mil fotos']),
    q('¿Qué hace {n} cuando tiene hambre?', 'O que {n} faz quando está com fome?', ['Se pone de mal humor', 'Fica de mau humor'], ['Pica cualquier cosa', 'Belisca qualquer coisa'], ['Cocina algo rico', 'Cozinha algo gostoso'], ['Pregunta: «¿qué comemos?»', 'Pergunta: «o que vamos comer?»']),
    q('El lugar de los sueños de {n}', 'O lugar dos sonhos de {n}', ['Una playa tranquila', 'Uma praia tranquila'], ['Una cabaña en la montaña', 'Uma cabana na montanha'], ['Una ciudad enorme', 'Uma cidade enorme'], ['Nuestra casa', 'A nossa casa']),
    q('¿Qué gesto derrite a {n}?', 'Que gesto derrete {n}?', ['Una nota escrita a mano', 'Um bilhete escrito à mão'], ['Que le preparen algo rico', 'Que lhe preparem algo gostoso'], ['Un masaje', 'Uma massagem'], ['Que le ayuden sin pedirlo', 'Ajuda sem precisar pedir']),
    q('Si {n} fuera un postre, sería…', 'Se {n} fosse uma sobremesa, seria…', ['Flan', 'Pudim'], ['Pastel de chocolate', 'Bolo de chocolate'], ['Helado', 'Sorvete'], ['Fruta fresca', 'Fruta fresca']),
    q('¿Qué pierde {n} más seguido?', 'O que {n} mais perde?', ['Las llaves', 'As chaves'], ['El celular', 'O celular'], ['La paciencia', 'A paciência'], ['La noción del tiempo', 'A noção do tempo']),
    q('En una fiesta, {n}…', 'Numa festa, {n}…', ['Baila', 'Dança'], ['Cuida la comida', 'Fica perto da comida'], ['Platica con todos', 'Conversa com todo mundo'], ['Quiere irse temprano', 'Quer ir embora cedo']),
    q('La película perfecta para {n}', 'O filme perfeito para {n}', ['Comedia', 'Comédia'], ['Romántica', 'Romance'], ['Misterio', 'Mistério'], ['Animación', 'Animação']),
    q('¿Qué hace {n} con un regalo que no le gustó?', 'O que {n} faz com um presente de que não gostou?', ['Sonríe y lo guarda', 'Sorri e guarda'], ['Se le nota en la cara', 'Dá para ver na cara'], ['Lo cambia', 'Troca'], ['Lo vuelve a regalar', 'Repassa']),
    q('La época favorita de {n}', 'A época favorita de {n}', ['Primavera', 'Primavera'], ['Verano', 'Verão'], ['Otoño', 'Outono'], ['Invierno', 'Inverno']),
    q('Cuando algo preocupa a {n}…', 'Quando algo preocupa {n}…', ['Lo habla enseguida', 'Fala logo'], ['Se queda en silencio', 'Fica em silêncio'], ['Se pone a ordenar', 'Começa a arrumar tudo'], ['Hace un chiste', 'Faz uma piada']),
    q('¿Qué cantaría {n} en la ducha?', 'O que {n} cantaria no chuveiro?', ['Una balada dramática', 'Uma balada dramática'], ['Algo para bailar', 'Algo dançante'], ['Un villancico', 'Uma música de Natal'], ['Inventa la letra', 'Inventa a letra']),
    q('Con un premio de 1000 €, {n}…', 'Com um prêmio de 1000 €, {n}…', ['Ahorraría', 'Guardaria'], ['Viajaría', 'Viajaria'], ['Compraría algo para la casa', 'Compraria algo para a casa'], ['Haría un regalo', 'Daria um presente']),
    q('¿Qué animal es {n} por la mañana?', 'Que bicho é {n} de manhã?', ['Un oso con sueño', 'Um urso com sono'], ['Un pajarito feliz', 'Um passarinho feliz'], ['Un gato gruñón', 'Um gato rabugento'], ['Una tortuga', 'Uma tartaruga']),
    q('Lo que {n} pediría para cenar hoy', 'O que {n} pediria para jantar hoje', ['Pizza', 'Pizza'], ['Algo de su país', 'Algo do seu país'], ['Sopa calientita', 'Uma sopa quentinha'], ['Las sobras de Navidad', 'As sobras do Natal']),
    q('¿Qué prefiere {n} de los domingos?', 'O que {n} prefere nos domingos?', ['No tener planes', 'Não ter planos'], ['Comer en familia', 'Almoçar em família'], ['Salir a la naturaleza', 'Ir para a natureza'], ['Avanzar sus proyectos', 'Avançar nos seus projetos']),
    q('El mejor recuerdo de Navidad de {n} tiene que ver con…', 'A melhor lembrança de Natal de {n} tem a ver com…', ['La comida', 'A comida'], ['La familia', 'A família'], ['Un regalo', 'Um presente'], ['La música', 'A música']),
    q('¿Quién dice {n} que se durmió primero anoche?', 'Quem {n} diz que dormiu primeiro ontem?', ['Yo', 'Eu'], ['Mi pareja', 'Meu amor'], ['Los dos a la vez', 'Os dois juntos'], ['Nadie durmió', 'Ninguém dormiu']),
    q('Si tuvieran que adoptar otra mascota, {n} elegiría…', 'Se fossem adotar outro bichinho, {n} escolheria…', ['Un perro', 'Um cachorro'], ['Un gato', 'Um gato'], ['Una gallina', 'Uma galinha'], ['Ninguna, gracias', 'Nenhum, obrigado'])
  ];

  // español|sinónimos , portugués|sinónimos
  NV.PALABRAS = `muñeco de nieve|muñeco|mono de nieve=boneco de neve|boneco
árbol de navidad|arbol|pino|arbolito=árvore de natal|arvore|pinheiro
regalo|caja=presente|caixa
estrella=estrela
campana=sino
reno|venado|ciervo=rena|veado
trineo=trenó
chimenea|fuego=lareira|chaminé|fogueira
vela=vela
calcetín|media|bota|calcetines|calceta=meia|bota
galleta|galletas|hombre de jengibre=biscoito|bolacha
corona=guirlanda|coroa
ángel=anjo
pesebre|nacimiento|belén=presépio
taza|taza de chocolate|chocolate caliente|chocolate=caneca|xícara|chocolate quente|chocolate
copo de nieve|copo=floco de neve|floco
pavo|pollo=peru|frango
gorro|gorro navideño|sombrero=gorro|touca|chapéu
guantes|guante|mitones=luvas|luva
bufanda=cachecol
pingüino=pinguim
oso|oso polar=urso|urso polar
abrazo=abraço
beso=beijo
familia=família
casa|cabaña=casa|cabana
avión=avião
maleta|valija=mala
playa=praia
montaña|montañas=montanha|montanhas
luna=lua
gato=gato
perro=cachorro|cão
pastel|torta|tarta=bolo|torta
pizza=pizza
guitarra=violão|guitarra
sofá|sillón=sofá
cama=cama
lentes|anteojos|gafas=óculos
paraguas|sombrilla=guarda-chuva
corazón|amor=coração|amor
anillo=anel|aliança
llave|llaves=chave|chaves
teléfono|celular|móvil=celular|telefone|telemóvel
cámara=câmera|máquina fotográfica
barco|velero=barco|navio
tren=trem|comboio
castillo=castelo
globo|globos=balão|bexiga
sol=sol`.split('\n').map(l => l.split('=').map(x => x.split('|')));

  NV.TX = {
    titulo: ['Navidad a dos', 'Natal a dois'],
    encender: ['Pulsa OK o haz clic para encender la chimenea', 'Aperte OK ou clique para acender a lareira'],
    escanea: ['Escaneen con el celular', 'Escaneiem com o celular'],
    oentra: ['o entren aquí y pongan el código', 'ou entrem aqui e digitem o código'],
    faltan: ['Faltan dos', 'Faltam dois'], falta: ['Falta una persona', 'Falta uma pessoa'], listos: ['¡Ya están los dos! Elijan un juego en el celular', 'Os dois chegaram! Escolham um jogo no celular'],
    noche: ['Noche completa', 'Noite completa'], nocheD: ['Los 7 juegos y la sorpresa final', 'Os 7 jogos e a surpresa final'],
    elige: ['Elijan un juego', 'Escolham um jogo'], final: ['Abrir los regalos', 'Abrir os presentes'], finalD: ['El final: lo que escribieron en secreto', 'O final: o que vocês escreveram em segredo'],
    listo: ['¡Listo!', 'Pronto!'], esperando: ['Esperando a {n}…', 'Esperando {n}…'], seguir: ['Seguir', 'Continuar'], volver: ['Volver al menú', 'Voltar ao menu'], otra: ['Jugar otra vez', 'Jogar de novo'],
    mira: ['Mira la tele', 'Olhe para a TV'], tiempo: ['¡Tiempo!', 'Tempo!'], ya: ['¡Ya!', 'Já!'],
    ganaron: [['Encendieron una estrella', 'Vocês acenderam uma estrela'], ['Encendieron dos estrellas', 'Vocês acenderam duas estrelas'], ['¡Encendieron tres estrellas!', 'Vocês acenderam três estrelas!']],
    sinc: ['Se fue la conexión de {n}', '{n} perdeu a conexão']
  };
  NV.L = (p, i, d) => { let s = Array.isArray(p) ? p[i] : p; if (d) for (const k in d) s = s.split('{' + k + '}').join(d[k]); return s; };
  NV.norma = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9ñ ]/g, ' ').replace(/^(el|la|los|las|un|una|unos|unas|o|a|os|as|um|uma)\s+/, '').replace(/\s+/g, ' ').trim();
})();
