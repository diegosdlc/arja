# Atlas web

## Requisitos
### Requisito: editor y visor autónomos
La aplicación DEBE usar una copia fija de Azgaar 1.159.0 en el repositorio y conservar su licencia y opciones de edición. La compilación normal no debe descargar código del proyecto original tras la importación inicial.

### Escenario: abrir el atlas
- CUANDO se accede a `/atlas/` sin un mapa enlazado ni una sesión recuperada,
- ENTONCES se carga el mapa señalado por `atlas/current.json`.

### Escenario: visualizar islas flotantes
- CUANDO el mapa contiene marcadores con etiqueta `isla-flotante` y tipo `islas-flotantes`,
- ENTONCES sus iconos son visibles en el plano y las mallas independientes en el globo; el relieve utiliza alturas independientes del suelo.
- El editor NO DEBE convertir esas mallas en altura del terreno ni alterar sus cauces.

### Requisito: modularidad
La portada enlaza el atlas y reserva un módulo distinto para el lore. Los datos geográficos permanecen en `atlas/`; el lore actual en `world/`; los futuros datos estructurados en `data/lore/`. El backend de edición compartida del lore queda fuera de esta entrega.

### Requisito: publicación
Un push compila un artefacto estático y sólo main puede publicar el sitio de producción en GitHub Pages. Las ediciones del usuario se guardan mediante las capacidades de guardado y exportación nativas, no escriben directamente en GitHub.

### Requisito: visualización artística de biomas
El visor DEBE ofrecer un estilo Arja low-poly en relieve y globo, seleccionado por defecto para nuevas preferencias. La textura se deriva de las celdas, altura, biomas y cauces existentes. La decoración se genera de forma determinista con geometrías compartidas y número acotado de instancias. Los modos cartográfico y satélite originales siguen disponibles; el estilo artístico y satélite son excluyentes. Ninguna modalidad DEBE modificar el mapa, el drenaje, los marcadores o los biomas almacenados.

### Escenario: revisar la iconografía de las islas
Al cargar la v0.5 se conservan los ocho marcadores y sólo cambia el arte SVG de Kafu y los siete picos. Las versiones anteriores siguen accesibles.

### Requisito: etiquetas del relieve y vegetación de humedales
El estilo Arja DEBE mostrar por defecto las anotaciones personalizadas visibles del mapa en la escena de relieve, con contraste y sin oclusión por vegetación; el usuario puede ocultarlas. Los modos nativos conservan su propio ajuste. Las celdas de humedal DEBEN distinguirse visualmente del bosque tropical mediante bosquetes deterministas de copas azul verdoso y marisma abierta entre ellos, sin alterar los biomas ni superar el presupuesto global de instancias. El globo comparte los bosquetes y no se introducen etiquetas nuevas en él.

### Escenario: anclar etiquetas a las islas flotantes
- CUANDO una anotación cartográfica visible coincide por nombre con una única isla flotante visible en la escena de relieve,
- ENTONCES el visor DEBE centrar la etiqueta sobre la isla y colocarla por encima del límite superior de su malla en coordenadas 3D, con margen para el texto.
- Las demás anotaciones mantienen su anclaje al terreno. NO DEBEN generarse nombres ni anotaciones nuevos ni modificarse los datos del mapa.
