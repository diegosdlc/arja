# ARJA

Proyecto de construcción del mundo de fantasía de Arja y su atlas geográfico.

## Atlas

El mapa geográfico editable de Azgaar Fantasy Map Generator será la fuente de verdad cartográfica. Las representaciones artísticas son referencias visuales y no fijan por sí solas la geografía canónica.

| Ruta | Contenido |
| --- | --- |
| `atlas/source/` | Archivos editables `.map` de Azgaar. |
| `atlas/exports/` | Exportaciones PNG, SVG, JSON y GeoJSON. |
| `world/` | Documentación del mundo y decisiones de diseño. |
| `assets/` | Referencias e ilustraciones originales. |

## Flujo de trabajo

1. Editar el mapa en Azgaar, manualmente o mediante el servidor local [mcp-for-Azgaar](https://github.com/aznan-triks/mcp-for-Azgaar).
2. Guardar una versión editable `.map` y generar las previsualizaciones relevantes.
3. Revisar visualmente los cambios antes de incorporarlos al atlas canónico.
4. Registrar los cambios en Git y conservar las versiones previas en el historial.

Se contempla un visor web en GitHub Pages cuando exista un primer mapa validado. No hay todavía un mapa canónico ni un despliegue web.

### Compatibilidad

Versión de Azgaar comprobada en el entorno de trabajo: 1.159.0. Servidor MCP comunitario: 1.7.1. La instalación local es reproducible y queda separada de los archivos del mundo.
