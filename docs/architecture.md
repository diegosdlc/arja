# Arquitectura de ARJA

El repo es un monorepo de herramientas y datos, no un fork raíz de Azgaar. La aplicación del atlas contiene el código de Azgaar fijado al commit `27f484f36a7570ca3698c0758f9a751acc0db92d` (1.159.0), su licencia MIT y el bridge MCP ya utilizado. Las modificaciones propias se concentran en `src/arja/` y sus puntos de integración con el renderizador y la carga.

| Ruta | Responsabilidad |
|---|---|
| `apps/portal/` | Portada web y navegación de módulos. |
| `apps/atlas/` | Editor/visor de mapas. Código vendorizado en `vendor/azgaar/`. |
| `apps/lore/` | Futuro visor y editor de lore, aplicación independiente. |
| `atlas/` | Mapas editables, vistas y selección de versión canónica (`current.json`). |
| `world/` | Contenido narrativo actual. |
| `data/lore/` | Reserva para datos estructurados del futuro módulo. |
| `scripts/` | Importación inicial y compilación común. |
| `openspec/` | Requisitos técnicos. |

## Guardado y publicación

El navegador mantiene su propia sesión. Para incorporar cambios a Arja, exportar un .map (o .map.gz), guardar una nueva versión en `atlas/source/` y actualizar `atlas/current.json`. GitHub Actions compila el sitio estático; el mapa canónico se copia como `/atlas/maps/arja.map.gz`. El repositorio es la fuente de verdad geográfica. Las ediciones en Pages no se sincronizan automáticamente con GitHub.

La URL `atlas/?arja-reset=1` abre el mapa publicado deliberadamente, no un guardado local. Los enlaces de Azgaar a otros archivos y las semillas explícitas se conservan. Se desactiva el servicio de analítica y el service worker para evitar que la compilación se quede en una versión antigua.

## Lore futuro

Pages no puede mutar por sí solo el repositorio: la fase de definición de la base de datos deberá decidir autenticación, permisos, sincronización y persistencia. No se introducen secretos en el frontend ni un servicio prematuro.
