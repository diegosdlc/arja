# Yg Gwol Tsung — prueba de islas flotantes

Experimento separado del atlas v0.3. Kafu y siete picos flotantes provisionales. No cambia el mapa canónico, sus alturas, ríos, lagos ni precipitación.

## Azgaar estándar (1.159.0)

Descarga y descomprime [arja-islas-prueba.map.gz](arja-islas-prueba.map.gz). Abre el archivo .map en Azgaar y activa la capa Markers (marcadores). Los símbolos se guardan en el propio mapa y se pueden editar.

- [Mapa plano](islas-plano.png): ilustraciones cartográficas de las islas.
- [Globo cartográfico](globo-cartografico.jpg) y [relieve cartográfico](relieve-cartografico.jpg): las ilustraciones aparecen pegadas a la textura de la superficie.
- [Globo satélite](globo-satelite.jpg): las ilustraciones no aparecen.

## Prototipo de geometría independiente

[Globo sur](globo-islas-3d.jpg) y [globo lateral](globo-islas-3d-lateral.jpg): capturas del motor 3D de Azgaar modificado. Kafu y los picos se representan mediante mallas independientes orientadas según la normal radial de la esfera. La forma low-poly, el número de islas, sus posiciones y la altura exagerada son provisionales, no datos de lore.

El mapa sigue siendo compatible con Azgaar estándar; la geometría 3D requiere una compilación local modificada. No se ha desplegado un editor web modificado. Para reproducir la prueba en el código fuente de Azgaar 1.159.0:

1. Copiar `floating-island-preview.ts` en `src/renderers/`.
2. Aplicar `renderer.patch` desde la raíz de Azgaar (por ejemplo `git apply renderer.patch`).
3. Compilar y abrir la versión local del editor. Cargar el mapa de prueba.
4. Activar el globo en modo satélite, o desactivar la capa de marcadores en el modo cartográfico para evitar duplicar símbolos.

La selección de mallas se basa en los marcadores etiquetados con `isla-flotante` y de tipo `islas-flotantes-prueba`. La simulación geográfica de Azgaar no modela un segundo nivel de terreno.

**Limitación pendiente:** aunque la extensión funciona en el globo, las capturas del relieve con la extensión han salido negras (cuatro intentos). No se considera validada esa parte del prototipo. El relieve estándar sí funciona y su captura se incluye arriba.
