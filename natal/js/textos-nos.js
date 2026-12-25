// Textos de la segunda tanda: menú por energía, mímica, estirar, ordenar, paladar, receta, Lucas y toque.
// Siempre [español, portugués]. Nada aquí es de una persona en particular: lo de ustedes lo escriben al jugar.
(function () {
  'use strict';
  const NV = window.NV;
  NV.CATS = [
    { id: 'cama', ic: 'manta', n: ['Acostados, tranquilos', 'Deitadinhos, de boa'], c: ['Sin levantarse. Pensar, mentir y reírse.', 'Sem levantar. Pensar, blefar e rir.'] },
    { id: 'risa', ic: 'trineo', n: ['Sentados, con adrenalina', 'Sentados, com adrenalina'], c: ['El celular es el control.', 'O celular é o controle.'] },
    { id: 'cuerpo', ic: 'paseo', n: ['Mover el cuerpo', 'Mexer o corpo'], c: ['Levantarse, estirar, actuar, ordenar.', 'Levantar, alongar, atuar, arrumar.'] },
    { id: 'nos', ic: 'corazon', n: ['Solo nosotros dos', 'Só nós dois'], c: ['Probar, rezar, recordar, tocarse.', 'Provar, orar, lembrar, se tocar.'] }
  ];
  const cat = { telepatia: ['cama', 4], conoces: ['cama', 6], ventana: ['cama', 6], trineo: ['risa', 2], nieve: ['risa', 2], galletas: ['risa', 2], campanas: ['risa', 2] };
  NV.JUEGOS.forEach(j => { j.cat = cat[j.id][0]; j.min = cat[j.id][1]; });
  NV.JUEGOS.push(
    { id: 'estalagem', cat: 'cama', min: 15, ic: 'lampara', n: ['La posada de Belén', 'A estalagem de Belém'], c: ['Papeles secretos con personajes virtuales. Se puede invitar gente en línea.', 'Papéis secretos com personagens virtuais. Dá para convidar gente online.'], como: ['Siete personas en la mesa y dos espías de Herodes. Cada quien recibe un papel secreto y una forma de actuar. Hablen, mientan, defiéndanse y voten quién lleva la lámpara.', 'Sete pessoas na mesa e dois espiões de Herodes. Cada um recebe um papel secreto e um jeito de atuar. Conversem, blefem, defendam-se e votem quem leva a lamparina.'] },
    { id: 'ceia', cat: 'cama', min: 12, ic: 'olla', n: ['La cena de Porto', 'A ceia do Porto'], c: ['Los dos contra el frío: salven la Nochebuena de la ciudad.', 'Vocês dois contra o frio: salvem a consoada da cidade.'], como: ['El frío avanza por los barrios. En cada turno tienen 4 acciones: caminar, calentar un barrio, pasarse ingredientes y cocinar en la Ribeira. Ganan con los 4 platos hechos. Pierden si se congelan 6 veces.', 'O frio avança pelos bairros. Em cada turno são 4 ações: andar, aquecer um bairro, trocar ingredientes e cozinhar na Ribeira. Ganham com os 4 pratos prontos. Perdem se congelar 6 vezes.'] },
    { id: 'presentes', cat: 'cama', min: 7, ic: 'regalo', n: ['Regalo con trampa', 'Presente de grego'], c: ['Mentir con cara de ángel. Y una polilla que hay que colar.', 'Blefar com cara de anjo. E uma traça para passar escondido.'], como: ['Ofrece un regalo y di qué es: verdad o mentira. Si la otra persona te descubre, te lo quedas tú. Pierde quien junte 3 iguales. La polilla no se regala: hay que soltarla sin que te vean.', 'Ofereça um presente e diga o que é: verdade ou mentira. Se a outra pessoa descobrir, fica com você. Perde quem juntar 3 iguais. A traça não se dá: tem que soltar sem ninguém ver.'] },
    { id: 'mimica', cat: 'cuerpo', min: 6, ic: 'estrella', n: ['Mímica', 'Mímica'], c: ['Imagen y acción, pero de pie.', 'Imagem e ação, mas em pé.'], como: ['Uno actúa sin hablar y el otro adivina en voz alta. 60 segundos por turno, dos turnos cada quien. Muévanse sin saltar.', 'Um atua sem falar e o outro adivinha em voz alta. 60 segundos por vez, duas vezes cada um. Mexam-se sem pular.'] },
    { id: 'estira', cat: 'cuerpo', min: 6, ic: 'bufanda', n: ['Estirarse juntos', 'Alongar juntos'], c: ['Suave, de pie o sentados, y terminan bailando.', 'Leve, em pé ou sentados, e termina em dança.'], como: ['Todo es suave y vale para el embarazo: nada acostados boca arriba ni saltos. Tengan una silla cerca. Si hay dolor, mareo, falta de aire, contracciones o sangrado, paren y llamen a su médica.', 'Tudo é leve e serve para a gravidez: nada deitado de costas nem pulos. Tenham uma cadeira por perto. Se houver dor, tontura, falta de ar, contração ou sangramento, parem e liguem para a médica.'] },
    { id: 'orden', cat: 'cuerpo', min: 8, ic: 'calcetin', n: ['Una pasada a la casa', 'Dar uma geral'], c: ['Ocho minutos con música y la casa cambia.', 'Oito minutos com música e a casa muda.'], como: ['Cada celular da misiones distintas. Quien quiera descansar elige las suaves, que se hacen sentado. Cuando acabes, toca HECHO y sale otra.', 'Cada celular dá missões diferentes. Quem quiser descansar escolhe as leves, que se fazem sentado. Quando acabar, toque em FEITO e sai outra.'] },
    { id: 'paladar', cat: 'nos', min: 15, ic: 'miel', n: ['Paladar a ciegas', 'Paladar às cegas'], c: ['Uno trae algo de la cocina; el otro prueba sin ver.', 'Um traz algo da cozinha; o outro prova sem ver.'], como: ['Quien sirve va a la cocina, elige algo y dice a qué sabe. Quien prueba cierra los ojos y hace lo mismo. La tele compara los dos paladares. En el embarazo: nada crudo ni poco hecho, sin alcohol, y quesos solo pasteurizados. Cuidado con las alergias.', 'Quem serve vai à cozinha, escolhe algo e descreve o sabor. Quem prova fecha os olhos e faz o mesmo. A TV compara os dois paladares. Na gravidez: nada cru nem malpassado, sem álcool, e queijos só pasteurizados. Cuidado com alergias.'] },
    { id: 'receta', cat: 'nos', min: 8, ic: 'libro', n: ['La receta de nosotros dos', 'A receita de nós dois'], c: ['Escriben a medias y sale una hoja para guardar.', 'Cada um escreve metade e sai uma folha para guardar.'], como: ['Cada quien contesta cuatro cosas sobre ustedes, sin ver lo del otro. La tele las junta en una receta escrita a mano, y la pueden guardar como foto.', 'Cada um responde quatro coisas sobre vocês, sem ver as do outro. A TV junta tudo numa receita escrita à mão, e dá para guardar como foto.'] },
    { id: 'lucas', cat: 'nos', min: 7, ic: 'vela', n: ['Lucas 2 a dos voces', 'Lucas 2 a duas vozes'], c: ['Leer el nacimiento, agradecer y pedir el uno por el otro.', 'Ler o nascimento, agradecer e pedir um pelo outro.'], como: ['Lean en voz alta, por turnos, lo que sale en su celular. La noche de la tele va cambiando con cada versículo. Después escriben un agradecimiento y una petición.', 'Leiam em voz alta, um de cada vez, o que aparece no celular. A noite na TV muda a cada versículo. Depois escrevem um agradecimento e um pedido.'] },
    { id: 'toque', cat: 'nos', min: 15, ic: 'corazon', n: ['A la luz de la vela', 'À luz da vela'], c: ['Cartas para tocarse. Cada quien elige en secreto hasta dónde.', 'Cartas para se tocar. Cada um escolhe em segredo até onde.'], como: ['Cada quien elige en secreto hasta dónde quiere llegar hoy y el juego usa siempre lo más suave de los dos. Quien recibe dice cuánto le gusta con el celular y la llama crece. Pausa vale siempre, sin explicar. Nada aquí obliga a nada.', 'Cada um escolhe em segredo até onde quer ir hoje e o jogo usa sempre o mais leve dos dois. Quem recebe diz o quanto gosta pelo celular e a chama cresce. Pausa vale sempre, sem explicar. Nada aqui obriga a nada.'] }
  );
  // más preguntas para «¿Cuánto me conoces?»
  const q = (es, pt, ...o) => NV.PREG.push({ q: [es, pt], o: o });
  q('Si {n} fuera un condimento, sería…', 'Se {n} fosse um tempero, seria…', ['Chile', 'Pimenta'], ['Canela', 'Canela'], ['Ajo', 'Alho'], ['Sal marina', 'Flor de sal']);
  q('¿Qué extraña más {n} de su país?', 'Do que {n} mais sente saudade do seu país?', ['La comida', 'A comida'], ['La gente', 'As pessoas'], ['El clima', 'O clima'], ['El ruido y la fiesta', 'O barulho e a festa']);
  q('Al jugar juegos de mesa, {n}…', 'Em jogo de tabuleiro, {n}…', ['Juega a ganar', 'Joga para ganhar'], ['Miente de maravilla', 'Blefa muito bem'], ['Explica las reglas', 'Explica as regras'], ['Se ríe y pierde', 'Ri e perde']);
  q('¿Qué olor le recuerda a {n} su infancia?', 'Que cheiro lembra a infância de {n}?', ['Pan recién hecho', 'Pão saindo do forno'], ['Café', 'Café'], ['Tierra mojada', 'Terra molhada'], ['La ropa de la abuela', 'A roupa da avó']);
  q('¿Dónde le gusta más a {n} que le hagan cariño?', 'Onde {n} mais gosta de receber carinho?', ['En el cabello', 'No cabelo'], ['En la espalda', 'Nas costas'], ['En las manos', 'Nas mãos'], ['En los pies', 'Nos pés']);
  q('¿Cuándo siente {n} más cerca a Dios?', 'Quando {n} sente Deus mais perto?', ['Cantando', 'Cantando'], ['En silencio', 'No silêncio'], ['En la naturaleza', 'Na natureza'], ['Ayudando a alguien', 'Ajudando alguém']);
  q('¿Qué rincón de la ciudad es el favorito de {n}?', 'Que canto da cidade é o favorito de {n}?', ['Junto al río', 'Na beira do rio'], ['Un café pequeño', 'Um café pequeno'], ['Frente al mar', 'De frente para o mar'], ['La cocina de casa', 'A cozinha de casa']);
  q('Para {n}, el plato perfecto necesita…', 'Para {n}, o prato perfeito precisa de…', ['Acidez', 'Acidez'], ['Picante', 'Picância'], ['Algo crujiente', 'Algo crocante'], ['Mucho caldo', 'Muito caldo']);

  NV.MIMICA = `amasar pan=amassar pão
probar algo muy ácido=provar algo muito azedo
cortar cebolla y llorar=cortar cebola e chorar
sacar algo caliente del horno=tirar algo quente do forno
café demasiado caliente=café quente demais
un pastor con sueño=um pastor com sono
los Reyes Magos=os Reis Magos
un ángel dando una noticia=um anjo dando uma notícia
un burro terco=um burro teimoso
Noé subiendo animales=Noé embarcando os animais
Moisés abriendo el mar=Moisés abrindo o mar
David contra Goliat=Davi contra Golias
Jonás dentro de la ballena=Jonas dentro da baleia
adornar el árbol=enfeitar a árvore
envolver un regalo=embrulhar um presente
un regalo que no gustó=um presente que não agradou
caminar sobre hielo=andar no gelo
un pingüino=um pinguim
un muñeco de nieve derritiéndose=um boneco de neve derretendo
tocar las campanas=tocar os sinos
cambiar un pañal=trocar uma fralda
dormir a un bebé=fazer um bebê dormir
ponerse calcetines sin doblarse=calçar meias sem se dobrar
buscar las llaves=procurar as chaves
perder el autobús=perder o ônibus
tomarse una foto=tirar uma selfie
una gaviota robando comida=uma gaivota roubando comida
cruzar un puente con vértigo=atravessar uma ponte com medo de altura
comer algo que chorrea=comer algo que escorre
fado muy triste=fado muito triste
mariachi=mariachi
bailar samba=dançar samba
planchar una camisa=passar uma camisa
la primera cita=o primeiro encontro
pedir matrimonio=pedir em casamento
enojarse y reírse=ficar bravo e rir
un gato con frío=um gato com frio
lavar los platos=lavar a louça
hacer yoga=fazer ioga
perseguir un mosquito=caçar um pernilongo`.split('\n').map(l => l.split('='));

  // m: movimiento que muestran los personajes
  NV.ESTIRA = [
    { m: 'respira', s: 45, t: ['Espalda con espalda', 'Costas com costas'], d: ['Siéntense con las espaldas juntas. Respiren hasta que los dos respiren igual.', 'Sentem com as costas encostadas. Respirem até a respiração dos dois ficar igual.'] },
    { m: 'cuello', s: 40, t: ['La oreja al hombro', 'A orelha no ombro'], d: ['Dejen caer la cabeza a un lado, despacio. Cambien a la mitad. Sin girar en círculo.', 'Deixem a cabeça cair para um lado, devagar. Troquem na metade. Sem girar em círculo.'] },
    { m: 'hombros', s: 40, t: ['Hombros arriba y suelta', 'Ombros para cima e solta'], d: ['Suban los hombros al tomar aire y suéltenlos con un suspiro bien exagerado.', 'Subam os ombros ao puxar o ar e soltem com um suspiro bem exagerado.'] },
    { m: 'abre', s: 45, t: ['De la mano, abran el pecho', 'De mãos dadas, abram o peito'], d: ['De pie, frente a frente y de la mano. Abran los brazos a los lados y júntenlos otra vez.', 'Em pé, de frente e de mãos dadas. Abram os braços para os lados e juntem de novo.'] },
    { m: 'mesa', s: 45, t: ['El gato en la mesa', 'O gato na mesa'], d: ['Manos apoyadas en la mesa o en la pared. Redondeen la espalda al soltar el aire y vuelvan a dejarla recta. No la hundan.', 'Mãos apoiadas na mesa ou na parede. Arredondem as costas ao soltar o ar e voltem a deixar retas. Sem afundar.'] },
    { m: 'tobillo', s: 40, t: ['Círculos con los pies', 'Círculos com os pés'], d: ['Sentados. Dibujen círculos con cada tobillo, para un lado y para el otro.', 'Sentados. Desenhem círculos com cada tornozelo, para um lado e para o outro.'] },
    { m: 'hombros', s: 50, m2: 1, t: ['Masaje de hombros', 'Massagem nos ombros'], d: ['{a} en la silla; {b} detrás, con las palmas enteras. A la mitad, cambien.', '{a} na cadeira; {b} atrás, com as palmas inteiras. Na metade, troquem.'] },
    { m: 'baile', s: 90, t: ['Baile lento', 'Dança lenta'], d: ['Abrácense con el celular en la mano y mézanse. Cuando los dos se muevan igual, la nieve brilla.', 'Abracem-se com o celular na mão e balancem. Quando os dois se mexerem igual, a neve brilha.'] }
  ];
  NV.ORDEN = {
    normal: [['Lleva a la cocina 5 cosas que no van aquí', 'Leve para a cozinha 5 coisas que não são daqui'], ['Lava o mete en la máquina los platos que haya', 'Lave ou ponha na máquina a louça que tiver'], ['Saca la basura', 'Leve o lixo para fora'], ['Limpia la mesa entera', 'Limpe a mesa inteira'], ['Dale una barrida a la entrada', 'Dê uma varrida na entrada'], ['Dobla las mantas del sofá', 'Dobre as mantas do sofá'], ['Junta todos los vasos de la casa', 'Junte todos os copos da casa'], ['Abre una ventana 3 minutos', 'Abra uma janela por 3 minutos'], ['Limpia el lavabo del baño', 'Limpe a pia do banheiro'], ['Guarda las sobras y rotúlalas', 'Guarde as sobras e coloque etiqueta'], ['Pon una lavadora o tiende la ropa', 'Ponha roupa para lavar ou estenda'], ['Deja listo el desayuno de mañana', 'Deixe pronto o café de amanhã']],
    suave: [['Sentado: dobla lo que tengas a mano', 'Sentado: dobre o que tiver por perto'], ['Sentado: junta los papeles de regalo en una bolsa', 'Sentado: junte os papéis de presente numa sacola'], ['Limpia las pantallas de los dos celulares', 'Limpe as telas dos dois celulares'], ['Ordena un cajón, uno solo', 'Arrume uma gaveta, uma só'], ['Empareja calcetines', 'Forme os pares de meias'], ['Borra 20 fotos repetidas del celular', 'Apague 20 fotos repetidas do celular'], ['Dirige: dile a tu pareja qué brilla menos en esta sala', 'Dirija: diga ao seu amor o que brilha menos nesta sala'], ['Acomoda los cojines como en una revista', 'Ajeite as almofadas como numa revista'], ['Escribe la lista de compras de mañana', 'Escreva a lista de compras de amanhã'], ['Prepara dos vasos de agua y tómense uno cada quien', 'Prepare dois copos de água e tomem um cada um']]
  };
  NV.RETOS = [['Algo que solo se huela: no se prueba', 'Algo só para cheirar: não se prova'], ['Algo con acidez', 'Algo com acidez'], ['Algo que te recuerde a tu casa de niño', 'Algo que lembre a sua casa de infância'], ['Dos cosas que nunca van juntas', 'Duas coisas que nunca vão juntas'], ['Algo que cruja', 'Algo que faça barulho ao morder'], ['Una especia o hierba, apenas una pizca', 'Um tempero ou erva, só uma pitada'], ['Algo frío y algo tibio a la vez', 'Algo frio e algo morno ao mesmo tempo'], ['Las sobras de hoy, disfrazadas', 'As sobras de hoje, disfarçadas']];
  NV.SABOR = [['Dulce', 'Doce'], ['Ácido', 'Ácido'], ['Salado', 'Salgado'], ['Amargo', 'Amargo'], ['Umami', 'Umami']];
  NV.RECETA = [
    [['1 taza de…', '1 xícara de…'], ['algo que {o} hace y mejora la casa', 'algo que {o} faz e deixa a casa melhor']], [['Una pizca de…', 'Uma pitada de…'], ['una manía de {o} que te da risa', 'uma mania de {o} que te faz rir']],
    [['3 cucharadas de…', '3 colheres de…'], ['algo que aprendieron juntos a la mala', 'algo que vocês aprenderam juntos na marra']], [['Un chorrito de…', 'Um fio de…'], ['un lugar donde fueron felices', 'um lugar onde foram felizes']],
    [['Ralladura de…', 'Raspas de…'], ['algo de {o} que los demás no ven', 'algo de {o} que os outros não veem']], [['Sal al gusto:', 'Sal a gosto:'], ['lo que nunca puede faltar entre ustedes', 'o que nunca pode faltar entre vocês']],
    [['Dejar reposar', 'Deixe descansar'], ['¿cuándo o dónde descansan de verdad los dos?', 'quando ou onde vocês dois descansam de verdade?']], [['Servir con…', 'Sirva com…'], ['lo que sueñas para el próximo año', 'o que você sonha para o ano que vem']]
  ];
  // Reina-Valera 1909 y Almeida Revista e Corrigida 1911 (ortografía actualizada). Dominio público.
  NV.LUCAS = [
    ['Y había pastores en la misma tierra, que velaban y guardaban las vigilias de la noche sobre su ganado.', 'Ora, havia naquela mesma comarca pastores que estavam no campo e guardavam durante as vigílias da noite o seu rebanho.'],
    ['Y he aquí el ángel del Señor vino sobre ellos, y la claridad de Dios los cercó de resplandor; y tuvieron gran temor.', 'E eis que o anjo do Senhor veio sobre eles, e a glória do Senhor os cercou de resplendor, e tiveram grande temor.'],
    ['Mas el ángel les dijo: No temáis; porque he aquí os doy nuevas de gran gozo, que será para todo el pueblo:', 'E o anjo lhes disse: Não temais, porque eis aqui vos dou novas de grande alegria, que será para todo o povo:'],
    ['Que os ha nacido hoy, en la ciudad de David, un Salvador, que es Cristo el Señor.', 'Que hoje, na cidade de Davi, vos nasceu o Salvador, que é Cristo, o Senhor.'],
    ['Y esto os será por señal: hallaréis al niño envuelto en pañales, echado en un pesebre.', 'E isto vos será por sinal: achareis o menino envolto em panos e deitado numa manjedoura.'],
    ['Y repentinamente fue con el ángel una multitud de los ejércitos celestiales, que alababan a Dios, y decían:', 'E, no mesmo instante, apareceu com o anjo uma multidão dos exércitos celestiais, louvando a Deus e dizendo:'],
    ['Gloria en las alturas a Dios, y en la tierra paz, buena voluntad para con los hombres.', 'Glória a Deus nas alturas, paz na terra, boa vontade para os homens.']
  ];
  NV.CANTARES = [[['Mi amado es mío, y yo suya.', 'O meu amado é meu, e eu sou dele.'], ['Cantares 2:16', 'Cantares 2:16']], [['Las muchas aguas no podrán apagar el amor, ni lo ahogarán los ríos.', 'As muitas águas não poderiam apagar este amor, nem os rios afogá-lo.'], ['Cantares 8:7', 'Cantares 8:7']], [['Ponme como un sello sobre tu corazón.', 'Põe-me como selo sobre o teu coração.'], ['Cantares 8:6', 'Cantares 8:6']]];
  // n: hasta dónde (1 cariño, 2 toque, 3 fuego) · s: segundos · j: los dos a la vez · e: quien recibe usa la escala
  const c = (n, s, es, pt, o) => Object.assign({ n, s, t: [es, pt] }, o || {});
  NV.TOQUE = [
    c(1, 45, 'Mírense a los ojos sin hablar. Si da risa, vale.', 'Olhem nos olhos sem falar. Se der risada, vale.', { j: 1 }), c(1, 8, 'Un beso que dure seis segundos enteros. La tele cuenta.', 'Um beijo que dure seis segundos inteiros. A TV conta.', { j: 1 }),
    c(1, 60, '{a} toma las manos de {b} y las calienta, dedo por dedo.', '{a} segura as mãos de {b} e aquece, dedo por dedo.', { e: 1 }), c(1, 60, '{a} le acaricia el cabello a {b}, desde la frente hasta la nuca.', '{a} faz cafuné em {b}, da testa até a nuca.', { e: 1 }),
    c(1, 45, '{a} le dice a {b} tres cosas que le encanta mirar en su cuerpo. Concretas y despacio.', '{a} diz a {b} três coisas que adora olhar no seu corpo. Concretas e devagar.'), c(1, 45, '{a} besa la frente, los párpados y la punta de la nariz de {b}.', '{a} beija a testa, as pálpebras e a ponta do nariz de {b}.', { e: 1 }),
    c(1, 60, 'De lado, abrazados por la espalda. {a} atrás, con la mano en el pecho de {b}. Respiren igual.', 'De ladinho, de conchinha. {a} atrás, com a mão no peito de {b}. Respirem igual.', { j: 1 }), c(1, 45, '{b} cierra los ojos. {a} dibuja una palabra en su espalda con el dedo. ¿Cuál es?', '{b} fecha os olhos. {a} desenha uma palavra nas costas com o dedo. Qual é?', { e: 1 }),
    c(2, 90, '{a} les da masaje a los hombros y al cuello de {b}, con las palmas enteras. {b}, en una silla o de lado.', '{a} faz massagem nos ombros e no pescoço de {b}, com as palmas inteiras. {b}, numa cadeira ou de ladinho.', { e: 1 }), c(2, 75, '{a} baja con la punta de los dedos desde la nuca hasta el final de la espalda. Muy lento.', '{a} desce com a ponta dos dedos da nuca até o fim das costas. Bem devagar.', { e: 1 }),
    c(2, 90, '{b} pone su mano sobre la de {a} y le enseña el camino, la presión y la velocidad.', '{b} põe a mão sobre a de {a} e mostra o caminho, a pressão e a velocidade.', { e: 1 }), c(2, 75, '{b} con los ojos cerrados. {a} le pasa por los brazos y el cuello tres texturas distintas que haya cerca.', '{b} de olhos fechados. {a} passa nos braços e no pescoço três texturas diferentes que estejam por perto.', { e: 1 }),
    c(2, 60, '{a} le da besos lentos a {b} en el cuello y en los hombros.', '{a} dá beijos lentos no pescoço e nos ombros de {b}.', { e: 1 }), c(2, 45, '{a} le cuenta al oído a {b} un recuerdo del principio, cuando se moría de ganas de verle.', '{a} conta no ouvido de {b} uma lembrança do começo, quando morria de vontade de se ver.'), c(2, 90, '{a} les da masaje a los pies de {b}, con calma y con las dos manos.', '{a} faz massagem nos pés de {b}, com calma e com as duas mãos.', { e: 1 }),
    c(3, 75, 'Bésense como el primer mes.', 'Beijem-se como no primeiro mês.', { j: 1 }), c(3, 60, '{a} le quita a {b} una prenda, la que {b} señale, sin ninguna prisa.', '{a} tira uma peça de roupa de {b}, a que {b} apontar, sem pressa nenhuma.'), c(3, 90, 'Piel con piel, abrazados, bajo la manta. Nada más que eso.', 'Pele com pele, abraçados, debaixo da coberta. Nada além disso.', { j: 1 }),
    c(3, 90, '{b} dice en voz baja dónde quiere la próxima caricia. {a} obedece.', '{b} diz em voz baixa onde quer o próximo carinho. {a} obedece.', { e: 1 }), c(3, 75, '{a} elige tres lugares para besar. {b} elige el cuarto.', '{a} escolhe três lugares para beijar. {b} escolhe o quarto.', { e: 1 }), c(3, 90, '{a} recorre con las manos el cuerpo de {b}, sin prisa, y solo por donde la llama crezca.', '{a} percorre com as mãos o corpo de {b}, sem pressa, e só por onde a chama crescer.', { e: 1 })
  ];
})();
