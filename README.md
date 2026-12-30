# ¿Kien me explica? · Cómo funcionan las cosas

Web del canal **¿Kien me explica?**: 20 temas, cada uno con un Reel corto (vertical), una versión detallada (horizontal), y un simulador 3D con vista de plano. Los guiones no se publican.

## Publicar en GitHub Pages

1. Crea un repositorio público llamado `kienmeexplica`.
2. Sube estas carpetas y archivos, respetando la estructura:
   ```
   index.html
   js/datos.js
   vendor/three.module.min.js
   vendor/OrbitControls.js
   video/escena.html
   video/escenas/*.js
   video/guiones2/*.json
   videos/*.mp4        ← copias comprimidas para la web
   ```
3. En el repositorio: **Settings → Pages → Build and deployment → Deploy from a branch**, rama `main`, carpeta `/ (root)`.
4. La web se ve en `https://kienmeexplica.pages.dev/` (Cloudflare Pages, proyecto `kienmeexplica`), que toma los archivos de este repositorio: un cambio en `main` aparece allí en unos 10 minutos. La dirección de GitHub Pages solo reenvía a la nueva; no la desactives, porque la nueva lee de ahí.

No subas la carpeta `video/salida/`: son los videos en calidad completa (para YouTube y Reels). GitHub Pages admite como máximo 1 GB por sitio; las copias de `videos/` ocupan mucho menos.

## Cambiar o agregar un video

Guarda el archivo en `videos/` con el nombre `<tema>_corto.mp4` o `<tema>_largo.mp4` (por ejemplo `videos/gps_corto.mp4`). La web lo muestra sola; si falta, aparece «Video en preparación».

## Enlace de YouTube

El botón «Suscríbete en YouTube» apunta a `https://www.youtube.com/@KienMeExplica`. Si algún día cambias el @, actualiza ese enlace en `index.html`.

## Volver a generar los videos (opcional, en una PC con Python)

- `video/guiones2/<tema>.json`: guion corto y largo; cada frase lleva el nombre del paso de la animación.
- `video/render2.py <tema> corto|largo --voz 29|28|53`: crea la voz (Alex, Dora o Santa), los subtítulos, la música y el video.
- `preparar_web.sh`: hace las copias comprimidas en `videos/`.

## Estrenos sincronizados con YouTube

- `js/calendario.js` tiene la fecha y hora de estreno de cada tema (uno cada 2 días desde el jueves 3 de diciembre de 2026, 7:00 p. m., hora de Lima).
- Antes de esa hora, el tema aparece en la web como «Se libera el…» y su página no se puede abrir. A esa hora se libera sola.
- Programa cada video en YouTube para la misma fecha y hora. Cuando YouTube te dé el ID, pégalo en `panel.html`: el panel genera un `calendario.js` nuevo con los videos de YouTube incrustados en la web.
- La web lo controla en el navegador del visitante: alguien que conozca el nombre de los archivos podría verlos antes. Para estos videos no es un problema.

## Kit del canal (carpeta `canal/`)

- `logo_canal_800.png`: foto de perfil.
- `portada_canal_2560x1440.png`: banner.
- `panel.html`: descripción del canal y título, descripción y etiquetas de los 40 videos, con botones para copiar.
