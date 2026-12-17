# Lector y compartir códigos de barras

Mini-app web para el móvil: **lee un código de barras con la cámara, lo vuelve a dibujar con el margen blanco correcto y lo comparte como imagen por WhatsApp**, para que después se pueda leer con una pistola lectora.

---

## 1. El problema

- Hay que leer códigos de barras (Code 128, EAN-13…) con el móvil y enviarlos por WhatsApp como imagen.
- Al leer esa imagen desde la pantalla del móvil con una **pistola lectora antigua**, la lectura fallaba.
- Binary Eye (la app que se usaba) exporta la imagen **recortada justo en las barras, sin margen blanco**.
- WhatsApp y la galería muestran las imágenes sobre **fondo negro**, así que las barras quedan pegadas al negro.

### Por qué falla

Los códigos 1D necesitan una **zona de silencio**: un margen blanco a cada lado, de unas 10 veces la barra más fina. La pistola la usa para saber dónde empieza y dónde termina el código. Sin ese margen, no lo lee.

## 2. La solución

Una página web de un solo archivo (`index.html`) que:

1. **Escanea** el código con la cámara trasera, con un recuadro y una línea roja para apuntar.
2. **Detecta el formato** (Code 128, EAN-128/GS1-128, EAN-13, EAN-8, Code 39, UPC-A, UPC-E, ITF, Codabar y código QR). El EAN-128 se redibuja con su carácter FNC1 inicial y los datos entre paréntesis debajo.
3. **Redibuja** el código en blanco y negro puro, con **margen blanco en los 4 lados** y el número debajo.
4. **Comparte** el código como imagen PNG o JPG, con el menú de compartir de Android (WhatsApp, correo, etc.).

También permite **escribir un código a mano** y generarlo.

Con el menú **☰** (arriba a la derecha) se cambia a **Foto QR de correo**: escribe un correo y crea la foto de perfil de 1024 px para Google Contactos, con el QR lo más grande posible dentro del círculo, el nombre arriba y «@dominio» abajo (es la misma lógica que `~/proyectos/qr-generator/generar.py`). Se abre directamente con la dirección `…/lector-codigos/#correo`.

## 3. Archivos

| Archivo | Qué es |
|---|---|
| `index.html` | La app completa: interfaz, lógica y librerías JsBarcode y qrcode-generator integradas |
| `manifest.webmanifest` | Datos para instalarla como app: nombre, icono, pantalla completa |
| `sw.js` | *Service worker*: guarda **solo los archivos de la app** para que funcione sin conexión |
| `icono-192.png`, `icono-512.png`, `icono-maskable-512.png` | Iconos de la app |
| `README.md` | Este documento |

## 4. Cómo funciona por dentro

| Parte | Tecnología | Detalle |
|---|---|---|
| Cámara | `getUserMedia` | Cámara trasera; solo funciona con **https** |
| Lectura | `BarcodeDetector` | API integrada en **Chrome para Android** (Firefox no la tiene) |
| Dibujo | JsBarcode 3.11.6 (licencia MIT) | Incluida dentro del HTML; no se descarga nada de internet |
| QR | qrcode-generator 2.0.4 (licencia MIT) | Incluida dentro del HTML; margen de 4 módulos y texto debajo en varias líneas si es largo |
| Margen | `margin: 60` | 60 px de blanco a cada lado y arriba/abajo |
| Compartir | Web Share API (`navigator.share`) | Abre el menú de compartir de Android; si no está disponible, descarga el archivo |

## 5. Instalación (GitHub Pages)

1. En **github.com**: **+ → New repository**, nombre `lector-codigos`, **Public** y **Create repository**.
2. **Add file → Upload files**, subir `index.html` (y este `README.md`) y pulsar **Commit changes**.
3. **Settings → Pages**: en **Source**, **Deploy from a branch**, rama **main**, carpeta **/ (root)** y **Save**.
4. Tras un minuto: `https://TU-USUARIO.github.io/lector-codigos/`
5. En el móvil, con **Chrome**: abrir la dirección y pulsar **⋮ → Instalar app** (o **Añadir a pantalla de inicio**). Se instala con su icono, se abre a pantalla completa y funciona **sin conexión**.

Para actualizarla basta con subir los archivos nuevos. Con conexión, la app carga siempre la última versión; sin conexión, usa la copia guardada. Al cambiar la app conviene subir también el número de versión de `CACHE` en `sw.js` (`lector-codigos-v1` → `v2`…) para que se borre la copia antigua.

## 6. Uso

1. Abrir la app desde el icono.
2. **📷 Escanear con la cámara** y apuntar al código. Vibra al leerlo.
3. Comprobar el código dibujado. Si se marca **Números en el comentario**, al compartir los números van en el texto que acompaña a la imagen (el comentario de WhatsApp), aunque no se vean en la imagen. Sin marcar, la imagen va sin texto. Con el botón **📋**, al lado del número, se copia el número al portapapeles.
   - **Dos códigos en una imagen:** mantén pulsado **📋** (menos de un segundo, hasta que vibre), apunta al segundo código y la app junta los dos en la misma imagen, uno debajo del otro, cada uno con su margen blanco. Debajo del primer número aparece el **2.º número con su propio 📋** para copiarlo, y un **✖** para quitarlo y volver a uno solo. Bajo la imagen salen dos casillas, **Número del 1.º** y **Número del 2.º**, para elegir el número que se ve debajo de cada código (solo los visibles van en el nombre del archivo). El botón **Ambos** copia los dos números a la vez, uno en cada línea. No se guarda nada: solo sirve para esa imagen. Por defecto el número **no** aparece debajo; para que se vea, marca **Mostrar el número debajo**.
4. En **Compartir como**, elegir el tipo de archivo:
   - **PNG**: la imagen más nítida.
   - **JPG**: por si alguna app no acepta PNG.
5. **Compartir**, después **WhatsApp**, y el contacto.

Para leerlo después con la pistola, en el móvil que muestre la imagen:
- abrir la imagen a **pantalla completa** (no la miniatura del chat);
- poner el **brillo al máximo** y quitar el modo oscuro y el filtro de luz azul;
- girar el móvil en **horizontal** y acercar o alejar la pistola, inclinando un poco el móvil para evitar reflejos.

## 7. Seguridad y privacidad

- **Sin conexiones externas:** la página no envía datos a ningún sitio. Los códigos no salen del móvil salvo cuando los compartes tú.
- **Bloqueo por el navegador:** una política de seguridad (`Content-Security-Policy`) obliga al navegador a **bloquear cualquier conexión a otro sitio**, aunque algo lo intentara.
- **Qué se guarda en el móvil:** solo los archivos de la app (para usarla sin conexión). **Nunca** los códigos, las imágenes generadas ni lo que escribes. Al desinstalar la app, o en **Chrome → Configuración de sitios → Borrar datos**, se borra también esa copia.
- **Sin dependencias remotas:** las librerías van dentro del archivo, así que nadie puede modificarla desde fuera.
- **Único permiso: cámara**, concedido solo a esa página. Se revoca en Chrome, en **⋮ → Configuración → Configuración de sitios → Cámara**.
- **Punto débil: la cuenta de GitHub.** Quien entre en ella podría cambiar la página. Conviene usar una contraseña fuerte (KeePassDX) y la **verificación en dos pasos** (Aegis).
- **Ocultar el número:** con la casilla **Mostrar el número debajo** desmarcada, el número no aparece en la imagen, ni en el nombre del archivo (`codigo.png`), ni como texto en el mensaje. Ojo: sigue estando dentro de las barras, y cualquiera que escanee la imagen puede leerlo.
- **WhatsApp** cifra las imágenes de extremo a extremo.
- **Datos de trabajo:** si los códigos son de clientes (por ejemplo, números de envío), hay que comprobar que la empresa permite compartirlos por WhatsApp.

## 8. Limitaciones

- La cámara solo funciona en **Chrome** (o navegadores basados en Chromium) y con **https**. Abriendo el `index.html` como archivo en local no hay garantía de que funcionen la cámara ni compartir; para usarla sin conexión, mejor instalarla como app.
- Si la **pistola es láser antigua**, puede no leer pantallas aunque el margen sea correcto. En ese caso, hay que imprimir el código o usar una pistola **2D (imager)**.
- Las pistolas 1D antiguas **no leen códigos QR**, solo códigos de barras. La app lee y redibuja QR, pero para leerlos hace falta una pistola 2D o el propio móvil.
- En EAN-13 y EAN-8 el último dígito es de control. Si se escribe a mano un número incorrecto, la app avisa de que no es válido.

## 9. Diagnóstico rápido

| Síntoma | Causa probable | Qué hacer |
|---|---|---|
| "Este navegador no puede leer códigos" | No es Chrome | Abrirla con Chrome |
| "No se pudo abrir la cámara" | Permiso denegado o sin https | Dar permiso de cámara; abrir desde la dirección de GitHub Pages |
| La pistola no lee la imagen | Pistola láser con pantalla, o imagen vista en miniatura | Pantalla completa y brillo máximo; si sigue fallando, imprimir |
| "No es válido para el formato…" | Dígito de control o caracteres no admitidos | Revisar el número o usar Code 128 |

## 10. Posibles mejoras

- Leer varios códigos seguidos y compartirlos todos juntos.
- Historial de los últimos códigos.
- Ajuste del tamaño del margen y del grosor de las barras.

---

*Licencias: código de la app de uso libre para el autor; JsBarcode © Johan Lindell, licencia MIT; qrcode-generator © Kazuhiko Arase, licencia MIT. «QR Code» es marca registrada de DENSO WAVE.*
