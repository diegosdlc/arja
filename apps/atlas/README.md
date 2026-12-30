# Atlas web ARJA

Azgaar 1.159.0, fijado al commit `27f484f36a7570ca3698c0758f9a751acc0db92d`, con modificaciones de Arja y el bridge MIT de MCP for Azgaar. El importador inicial trae el código de la revisión fijada y aplica el overlay verificado; el resultado `vendor/azgaar/` se integra en Git para que las compilaciones normales sean independientes de la instancia oficial.

Desarrollo después de importar el código:
```bash
cd apps/atlas/vendor/azgaar
npm ci --ignore-scripts
```
Construcción de todo el portal: `node scripts/build-pages.mjs` desde la raíz, después de instalar dependencias. Servir la carpeta `_site` a través de HTTP, nunca con file://. La ruta `/atlas/` abre el mapa canónico.

La implementación de las islas flotantes está en `vendor/azgaar/src/arja/`; no altera la información hidrológica. Los iconos de los marcadores se omiten de la textura 3D para evitar duplicados. Las dimensiones y distancia al suelo son provisionales. El modo de editado de Azgaar sigue siendo nativo. Ver documentación de arquitectura y licencias dentro del código vendorizado.

## Estilo visual de Arja

En los ajustes de globo o relieve, activar **Arja · Low-poly** para visualizar la paleta y geometrías por bioma, o desactivarlo para volver al mapa tradicional. El selector Satellite texture conserva la visualización satelital nativa. Los dos estilos son mutuamente excluyentes. El renderizador `src/arja/biome-style.ts` usa una textura de polígonos y geometrías reutilizadas con InstancedMesh, con un límite de 6.500 elementos en relieve y 4.500 en globo. No modifica la geografía ni requiere imágenes externas. Escala artística de la vegetación y paleta provisionales.

Prueba visual reproducible tras compilar y servir `_site`: instalar Chromium con Playwright si es necesario, y ejecutar `node scripts/smoke-atlas-v0.5.mjs` desde la raíz (`ARJA_URL` y `CHROMIUM` opcionales). El script guarda capturas en el directorio de trabajo.

Revisión v0.5.1: el relieve Arja activa las anotaciones cartográficas por defecto, mediante una preferencia independiente de la vista nativa. Los humedales generan bosquetes azul verdoso de forma determinista; no se cambia el modelo geográfico. Prueba: `node scripts/smoke-atlas-v0.5.1.mjs` (mismas variables que el smoke v0.5; puerto por defecto 8767).
