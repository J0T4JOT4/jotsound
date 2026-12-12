# JOTSOUND

JOTSOUND es un reproductor retro y minimalista para archivos de música propios. Es una PWA estática, funciona en iPhone y Android y no necesita cuenta ni servicios de música.

## Qué incluye

- Importar audio desde Archivos en iPhone o desde el selector de archivos en Android.
- Biblioteca local, búsqueda, favoritos, aleatorio, repetir y controles de reproducción.
- Conserva el archivo original: no lo comprime ni lo convierte.
- Los archivos y favoritos se guardan en el almacenamiento del navegador de cada teléfono.

## Abrir en iPhone y Android en la misma red Wi‑Fi

En una computadora Windows que tenga Python:

1. Descomprime el proyecto.
2. Abre `start-local.ps1`.
3. Deja abierta esa ventana y conecta el teléfono a la misma red Wi‑Fi.
4. En Safari (iPhone) o Chrome (Android), abre la dirección `http://...` que muestra el script.

La computadora debe permanecer encendida para servir la página. El script limita el servidor a la IP local del equipo; úsalo solo en una Wi‑Fi de confianza. Este modo sirve para abrir JOTSOUND en la red local. Para instalarlo como app desde la pantalla de inicio, usarlo sin que la computadora esté encendida o compartirlo con un amigo que esté en otra red, hay que publicarlo en un sitio HTTPS. La biblioteca de cada teléfono seguirá siendo independiente.

## Instalar como app

Cuando JOTSOUND tenga una dirección HTTPS:

- **iPhone:** abre la dirección en Safari → **Compartir → Añadir a pantalla de inicio**.
- **Android:** abre la dirección en Chrome → menú **⋮ → Instalar aplicación** o **Añadir a pantalla de inicio**.

Después de la primera carga, la interfaz puede abrirse sin conexión. La música se importa por separado en cada dispositivo; no se comparte ni se sube al sitio.

## Privacidad y calidad

JOTSOUND no tiene catálogo ni descarga música. Importa los archivos que guardes en el teléfono. El audio se reproduce desde el archivo original y la calidad depende de ese archivo y del dispositivo de salida. Los archivos y favoritos se guardan en el navegador y no se envían al sitio. Si borras los datos del sitio o del navegador, podrías borrar también la biblioteca local.

## Seguridad

JOTSOUND es un sitio estático: no tiene cuentas, base de datos remota ni scripts de terceros. Una política CSP limita scripts, estilos y conexiones al propio sitio. El servidor local escucha solo en una IP privada IPv4 y debe usarse en una Wi‑Fi de confianza. Al publicar, el código fuente y la página serán públicos; los archivos de música no se publican ni se sincronizan entre teléfonos.

## Abrir en cualquier red con GitHub Pages

El proyecto no requiere compilación ni acciones de terceros. En un repositorio público, abre **Settings → Pages → Build and deployment**, elige **Deploy from a branch**, selecciona `main` y `/(root)`, y guarda. El código y la página serán públicos; no incluyas música personal en el repositorio. GitHub Pages ofrece HTTPS, que permite instalar la PWA desde Safari o Chrome. La biblioteca musical permanece en cada teléfono.

## Licencia

MIT. Consulta [LICENSE](LICENSE). La música importada no forma parte de esta licencia ni del proyecto.

