# Navidad a dos · Natal a dois

Siete juegos para dos personas: la tele es la pantalla y cada celular es el control.

- Tele (o compu conectada a la tele): https://agustinfm.github.io/bingo/natal/#tv
- Celulares: escanean el QR de la tele, o entran a https://agustinfm.github.io/bingo/natal/ y escriben el código de 4 letras.

Teclas en la tele: `Enter` empieza, `F` pantalla completa, `M` silencio.

## Cómo se conecta

Usa la misma base de Firebase del bingo (`../config.js`), en `bingo/natal_CÓDIGO`. Con eso los aparatos se encuentran y luego intentan hablarse directo (WebRTC), casi sin retraso. Punto verde en el celular: conexión directa. Punto amarillo: va por Firebase, funciona igual con algo más de retraso. Los mensajes secretos pasan por la base solo unos segundos y se borran al leerse; quedan guardados en el navegador de la tele.

Sin internet: `python3 server/bingo_server.py` desde la carpeta del bingo y abrir `http://IP-DE-LA-COMPU:8080/natal/`.

## Qué tocar

- `js/textos.js`: preguntas, palabras para dibujar, categorías e instrucciones, siempre `[español, portugués]`.
- `js/juegos1.js`: telepatía, ¿cuánto me conoces?, ventana empañada y final. `js/juegos2.js`: trineo, nieve, galletas y campanas.
- `js/arte.js`: todo el dibujo. `js/tv.js`: menú y orden de la noche. `js/celu.js`: los controles.

## Música y créditos

Villancicos de dominio público (Noche de paz, Deck the Halls, Jingle Bells, We Wish You a Merry Christmas, God Rest Ye Merry Gentlemen, O Tannenbaum), con arreglos propios tocados con muestras del soundfont FluidR3 GM (Frank Wen, licencia CC BY 3.0, vía midi-js-soundfonts). Tipografías Grandstander y Caveat (SIL Open Font License). QR: qrcode-generator de Kazuhiko Arase (MIT).
