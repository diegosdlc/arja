# ARJA

Proyecto de construcción del mundo de fantasía de Arja y su atlas geográfico.

## Atlas — borrador v0.5

![Mapa de biomas de Arja](atlas/exports/arja-v0.5-biomas.png)

- [Mapa editable de Azgaar (.map.gz)](atlas/source/arja-v0.5.map.gz)
- [Relieve 3D low-poly](atlas/exports/arja-v0.5.1-relieve-3d.jpg)
- [Globo low-poly](atlas/exports/arja-v0.5.1-globo.jpg)
- [Relieve cartográfico v0.4](atlas/exports/arja-v0.4-relieve.png)
- [Vista física e hidrográfica](atlas/exports/arja-v0.4-fisico.jpg)
- [Vista de biomas](atlas/exports/arja-v0.5-biomas.png)
- [Globo: mar y archipiélagos](atlas/exports/arja-v0.4-globo-mar.jpg)
- [Globo: islas flotantes (motor 3D experimental)](atlas/exports/arja-v0.4-globo-islas.jpg)
- [Boceto conceptual original](assets/arja-boceto-original.jpg)
- [Notas y validaciones de la versión](atlas/README.md)
- [Geografía y premisa del mundo](world/geografia.md)
- [El porteo de las tarascas de Tolias Sol](world/tolias-sol/porteo-tarascas.md)

La cartografía concreta es provisional, pendiente de validación. El archivo editable de Azgaar será la fuente de verdad cartográfica una vez aprobado; las ilustraciones son referencias.

## Flujo de trabajo

1. Editar el mapa en Azgaar, manualmente o mediante [mcp-for-Azgaar](https://github.com/aznan-triks/mcp-for-Azgaar).
2. Guardar una versión editable y sus previsualizaciones.
3. Revisar visualmente los cambios antes de incorporarlos al atlas canónico.
4. Registrar los cambios en Git y conservar las versiones previas en el historial.

## Aplicaciones web

- [Portal](apps/portal/) y [atlas web](apps/atlas/), con Azgaar adaptado y compilación para GitHub Pages.
- [Futuro editor de lore](apps/lore/), con [datos estructurados](data/lore/) separados.
- [Arquitectura y flujo de publicación](docs/architecture.md).

El atlas abre automáticamente el mapa canónico, con islas flotantes en globo y relieve 3D. Las ediciones del navegador se exportan y versionan en Git.

### Compatibilidad

Azgaar 1.159.0; servidor MCP comunitario 1.7.1. La instalación local queda separada de los archivos del mundo.
