# Atlas web ARJA

Azgaar 1.159.0, fijado al commit `27f484f36a7570ca3698c0758f9a751acc0db92d`, con modificaciones de Arja y el bridge MIT de MCP for Azgaar. El importador inicial trae el código de la revisión fijada y aplica el overlay verificado; el resultado `vendor/azgaar/` se integra en Git para que las compilaciones normales sean independientes de la instancia oficial.

Desarrollo después de importar el código:
```bash
cd apps/atlas/vendor/azgaar
npm ci --ignore-scripts
```
Construcción de todo el portal: `node scripts/build-pages.mjs` desde la raíz, después de instalar dependencias. Servir la carpeta `_site` a través de HTTP, nunca con file://. La ruta `/atlas/` abre el mapa canónico.

La implementación de las islas flotantes está en `vendor/azgaar/src/arja/`; no altera la información hidrológica. Los iconos de los marcadores se omiten de la textura 3D para evitar duplicados. Las dimensiones y distancia al suelo son provisionales. El modo de editado de Azgaar sigue siendo nativo. Ver documentación de arquitectura y licencias dentro del código vendorizado.
