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
