# Islas flotantes — complemento de globo

Los marcadores de tipo `islas-flotantes` con etiqueta `isla-flotante` son parte del mapa v0.4. El mapa es plenamente editable en Azgaar estándar con sus iconos 2D. Para mostrar volumen real en el globo de Azgaar 1.159.0:

1. Copiar `floating-island-preview.ts` a `src/renderers/` del código fuente de Azgaar.
2. Aplicar `renderer.patch` desde la raíz de ese código (por ejemplo `git apply renderer.patch`).
3. Compilar y abrir el editor local, cargar el .map de Arja v0.4 y abrir el globo en modo satélite (o ocultar la capa Markers en modo cartográfico para no duplicar los símbolos).

La extensión se activa sólo para los marcadores etiquetados de Arja y no modifica las elevaciones geográficas, la hidrografía ni los datos del mapa. El globo muestra mallas de roca orientadas radialmente; la altura se exagera para que se distinga el efecto. El gancho de relieve experimental no se ha integrado por errores de captura; el parche sólo añade geometría al globo. El renderizado del relieve y el diseño de las mallas siguen pendientes de refinamiento.

[Captura del globo](../../exports/arja-v0.4-globo-islas.jpg).
