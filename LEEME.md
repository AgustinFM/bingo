# Bingo do Bebê: cómo ponerlo a funcionar

Un bingo para romper el hielo en el chá revelação. Cada invitado juega en su celular, la tele muestra cómo se va descifrando el mensaje de la cigüeña, y al final la Agente Cegonha revela si es menino o menina. En ese instante cada celular le dice a su dueño si acertó.

## Las tres pantallas

Es una sola página. Lo que cambia es el final del link:

| Para quién | Link | Dónde se abre |
|---|---|---|
| Invitados | `https://TU-LINK/` | En el celular de cada quien (con el QR de la tele) |
| Pantalla grande | `https://TU-LINK/#tv` | En la compu conectada a la tele |
| Papás | `https://TU-LINK/#host` | En tu celular |

Si abres `index.html` con doble clic, sin configurar nada, entra en **modo ensayo**: todo pasa en ese aparato, con jugadores de mentira. Sirve para practicar.

## Opción A (recomendada): por internet, gratis

Los invitados usan sus datos o cualquier Wi-Fi. Se necesitan dos cosas: una base de datos (Firebase) y un lugar donde colgar la página (GitHub Pages). Son unos 15 minutos.

### 1. La base de datos

1. Entra a <https://console.firebase.google.com> con una cuenta de Google y crea un proyecto (ponle cualquier nombre; Google Analytics no hace falta).
2. En el menú del proyecto ve a **Databases & Storage → Realtime Database** y dale a **Create database**.
3. Ubicación: elige la de Europa (Bélgica, `europe-west1`).
4. Reglas: elige **Start in test mode**. Eso deja la base abierta unos 30 días; la consola te dice la fecha exacta.
5. Copia la dirección de la base. Se ve así: `https://tu-proyecto-default-rtdb.europe-west1.firebasedatabase.app`

Si la fiesta es después de esa fecha, ve a la pestaña **Rules**, pega el contenido de `firebase-rules.json` y dale a **Publish**.

Guía oficial: <https://firebase.google.com/docs/database/web/start>

### 2. El archivo config.js

Ábrelo con cualquier editor de texto y pega la dirección entre las comillas de `db`:

```js
window.BINGO_CONFIG = {
  db: "https://tu-proyecto-default-rtdb.europe-west1.firebasedatabase.app",
  room: "cha",
  publicUrl: ""
};
```

`room` es el nombre de la sala. Si lo cambias, empieza un juego nuevo y limpio.

### 3. Colgar la página en GitHub Pages

1. En <https://github.com/new> crea un repositorio **público** (por ejemplo `bingo`).
2. Dentro del repositorio: **Add file → Upload files**. Arrastra **todo el contenido** de esta carpeta (no la carpeta en sí) y dale a **Commit changes**.
3. Ve a **Settings → Pages**. En **Source** elige **Deploy from a branch**, en **Branch** elige `main` y `/ (root)`, y dale a **Save**.
4. Espera uno o dos minutos. Tu link queda así: `https://TU-USUARIO.github.io/bingo/`

Guía oficial: <https://docs.github.com/en/pages/quickstart>

### 4. Comprobar que quedó

Abre `https://TU-USUARIO.github.io/bingo/#host` en tu celular y crea el PIN. Si entra al panel y arriba dice **en vivo**, la página y la base están conectadas. Si aparece un aviso en rojo sobre la base de datos, revisa la dirección en `config.js` y las reglas.

## Opción B: sin internet, con la compu como servidor

No necesita cuentas. Los celulares tienen que estar en el mismo Wi-Fi que la compu.

1. Instala Python 3 si no lo tienes: <https://www.python.org/downloads/>
2. Abre una terminal en esta carpeta y corre `python3 server/bingo_server.py` (en Windows: doble clic a `iniciar-servidor-local.bat`).
3. La terminal imprime los tres links. El de invitados se ve así: `http://192.168.1.50:8080/`
4. Deja esa ventana abierta toda la fiesta. El juego se guarda solo en `server/bingo_state.json`.

Para empezar limpio: `python3 server/bingo_server.py --reset`

Cosas que pueden estorbar: que Windows pregunte por el firewall (hay que permitir), y redes de "invitados" que no dejan que los aparatos se vean entre sí.

## El día de la fiesta

**Antes de que llegue la gente**

1. En tu celular abre el link de papás (`#host`). Crea el PIN, escribe los nombres de los papás y revisa las frases.
2. En la compu conectada a la tele abre el link de la pantalla (`#tv`). Clic en **Activar sonido y pantalla completa**.
3. En esa misma pantalla, escribe el PIN y guarda la respuesta (menino o menina). Que nadie esté viendo. La respuesta se queda solo en esa compu.
4. En el panel de papás debe decir: *Pantalla: abierta, con la respuesta guardada*.
5. Toca **Ensayar en la pantalla** para probar el sonido y la imagen. El ensayo no muestra la respuesta.

**Cuando llegan**

6. Los invitados escanean el QR de la tele, ponen su nombre, su apuesta y, si quieren, un secreto.
7. Cuando esté la mayoría, toca **Empezar el juego** (dos toques). Quien llegue después también entra.

**Durante el juego**

8. En el panel ves a quién le faltan más firmas. La tele también lo muestra.
9. Si va lento, baja la meta con la barra de **Ajustes**. Si alguien se fue, tócalo en la lista y quítalo.

**La revelación**

10. Junta a todos frente a la tele y toca **Revelar ahora** (dos toques). Se puede revelar aunque el mensaje no llegue al 100 %.
11. La cigüeña habla cerca de un minuto (en portugués y en español a la vez, con un versículo antes de la última letra), viene la cuenta regresiva y sale la respuesta en la tele.
12. Los celulares se enteran unos 5 segundos **después** que la tele, a propósito: así nadie lo lee en su celular antes de verlo en la pantalla grande. Ahí cada celular dice si su dueño acertó.

## Cómo se juega (para explicarlo en la fiesta)

- Cada quien tiene un cartón de 3 × 3 con frases. Hay que encontrar a alguien para quien la frase sea verdad.
- Esa persona firma tecleando **su código secreto de 3 números** en el celular del dueño del cartón.
- Nadie firma su propio cartón. **Cada persona solo puede firmarte una frase**, así que hay que elegir bien a quién se le pide cuál. (Con menos de 8 jugadores el límite sube solo, para que alcance la gente.)
- Las casillas moradas que dicen **MISTURE-SE / MÉZCLATE** solo valen con alguien distinto a ti: otro idioma, otro país, alguien con quien no habías hablado. Salen 2 en cada cartón.
- La casilla verde es el **bonus**: no la firma nadie, la marca uno mismo cuando la cumple (hacerle cariño a Kira).
- La casilla amarilla del centro es la pareja: si eres QUEIJO, tienes que encontrar a GOIABADA. Solo esa persona puede firmarla.
- Las casillas azules dicen "¿Quién lo escribió?" con el secreto de otro invitado. Solo quien lo escribió puede firmarla.
- Cada firma sube el porcentaje de la tele y va descifrando las letras M-E-N-I-N. La última letra solo sale en la revelación.

## Personalizar las frases

En el panel de papás, sección **Frases de los cartones**: una frase por línea. Para los dos idiomas se escribe `português | español`. Si escribes solo una versión, se usa en los dos idiomas.

- Una línea que empieza con `*` es una frase para mezclar grupos (salen 2 en cada cartón de 3 × 3 y 3 en el de 4 × 4).
- Una línea que empieza con `!` es un bonus que marca la propia persona.
- Las demás conviene que sean generales, para que el juego no dependa de que venga una persona en particular. Lo específico de cada invitado entra solo con su "secreto": si lo escribió, es porque está jugando. También puedes tocar a un jugador en la lista y escribirle o cambiarle su secreto antes de empezar.

Las frases y los secretos se reparten al tocar **Empezar el juego**. Lo que cambies después vale para el siguiente juego.

## Revelación, versículos y Navidad

En el panel de papás, sección **Revelación y Navidad**:

- **Ambiente navideño**: nieve, luces, la cigüeña con gorro y cascabeles en la música. Se puede apagar.
- **Ritmo del texto**: calmado, normal o rápido. Pruébenlo con **Ensayar en la pantalla** y elijan el que se lea bien desde lejos.
- **Versículo antes de revelar** y **bendición en la pantalla final**: se escriben como `português | español | referencia`. Si se dejan vacíos, no salen. Los de ejemplo son Salmos 127:3 y Números 6:24, en Almeida Revista e Corrigida y Reina-Valera 1909.

La música y los sonidos de la revelación son los del video de la Agente Cigüeña (carpeta `audio/`).

## Si algo falla

- **Un invitado cerró la página o cambió de navegador.** En la pantalla de entrada toca "¿Ya estabas jugando?", elige su nombre y pone su código. Si olvidó el código, tú lo ves en el panel: toca **Ver los códigos** en la lista de jugadores.
- **Arriba dice "sin conexión".** El celular guarda las firmas y las manda solo cuando vuelve la señal.
- **La tele se quedó trabada en la revelación.** En el panel toca "¿Se trabó la pantalla? Volver al juego", recarga la página de la tele y revela otra vez.
- **Recargaste la tele.** La respuesta sigue guardada en esa compu. Solo vuelve a dar clic para activar el sonido.
- **Quieres cambiar la respuesta guardada.** En la tele, tecla `K`.
- **Teclas de la tele:** `F` pantalla completa, `M` sonido, `K` cambiar la respuesta.

## Límites que conviene saber

- El plan gratis de Firebase permite 100 conexiones en vivo a la vez. Con más de unos 90 celulares abiertos al mismo tiempo, los que sobren pasan solos a un modo de consultas cada 2.5 segundos y siguen funcionando.
- La base queda abierta para cualquiera que tenga la dirección. Sirve contra curiosos, no contra alguien que sepa programar y quiera hacer trampa. Después de la fiesta borra la base o cierra las reglas en la consola de Firebase.
- La respuesta nunca está en la base antes de la revelación: vive solo en la compu de la tele.

## Qué hay en la carpeta

- `index.html`, `css/`, `js/`, `img/`, `fonts/`, `audio/`: la app.
- `config.js`: lo único que hay que editar.
- `server/bingo_server.py`: el servidor de la opción B.
- `firebase-rules.json`: reglas para la base de la opción A.

## Créditos

Tipografías Press Start 2P, VT323, Rubik, Caveat y Archivo Black (licencia SIL Open Font) y DejaVu Sans Mono (licencia Bitstream Vera/DejaVu); los textos de las licencias están en `fonts/`. Códigos QR con qrcode-generator de Kazuhiko Arase (licencia MIT, `js/vendor/qrcode.js`). El final de la música usa el estribillo de "Jingle Bells" (James Lord Pierpont, 1857), de dominio público.
