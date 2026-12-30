# Atlas de Arja — v0.2

Revisión de la topología planetaria y la hidrografía. Proyección equirectangular completa de 360° × 180°, 2048 × 1024 px; semilla 20261230.

## Abrir el mapa

Descargar [arja-v0.2.map.gz](source/arja-v0.2.map.gz) y cargarlo en [Azgaar](https://azgaar.github.io/Fantasy-Map-Generator/) mediante Load → Machine. Si la versión no reconoce gzip, descomprimir para cargar el .map. No hace falta instalar el MCP para editar. Guardar bajo una nueva versión.

## Geografía e hidrografía

- El mismo cinturón marítimo aparece a ambos extremos del mapa, dividido en cuencas septentrional y meridional por tierra ecuatorial; el borde izquierdo y el derecho son el mismo meridiano. Azgaar representa cuatro componentes planos, equivalentes a dos cuencas en el globo.
- Polo norte continental en la cordillera de Kundora; polo sur continental en la Cordillera sin Cumbre. No hay océano circunpolar. La Mesa del Pacto mantiene su posición central.
- El gran río (nombre pendiente) nace en Tolias Sol, bordea por el sur la Mesa del Pacto, alcanza Ylkynnys y desemboca en el mar meridional. Se diseñó un valle de pendiente descendente y se marcó el río como navegable y bloqueado frente a regeneración nativa; sigue siendo editable.
- Los afluentes recogen la escorrentía de ambas cordilleras y de la Mesa; las divisorias reparten el resto entre las costas norte y sur. Los lagos son de agua dulce, con desagüe hacia otros cauces o lagos hasta el mar.
- Kafu, los picos flotantes y las ciudades sobre tarascas siguen pendientes de representación específica; las cordilleras terrestres sí aparecen. No hay fronteras políticas ni asentamientos generados.

## Validación de la v0.2

En el JSON completo exportado por Azgaar se comprobó:
- Ambos polos son tierra; el corredor ecuatorial llega a los dos extremos. La extensión angular es de planeta completo.
- 17 lagos con río de salida y cota hidráulica igual o superior a la primera celda del desagüe.
- 207 tramos fluviales nativos; todos son cadenas de celdas vecinas, sin ciclos, y todas sus cuencas terminan en mares.
- El cauce principal es continuo entre el bosque, Ylkynnys y la costa suroriental, con alturas en descenso. La anchura, caudal numérico, profundidad, régimen estacional, escala planetaria y límites de navegabilidad real siguen pendientes de calibración; no son canon. Las cotas del modelo se discretizan en unidades de altura de Azgaar.

## Implementación

El .map.gz es una instantánea nativa editable. Los archivos auxiliares `source/heightfield-v0.2.ts`, `source/drainage-v0.2.ts` y `source/drainage-adapter-v0.2.txt` documentan el generador local (adaptación para la semilla 20261230 de Azgaar 1.159.0). El cálculo de drenaje usa una inundación de prioridad, con las cuencas marinas como sumideros y los lagos como nodos hidráulicos. El corredor principal es una ruta de celdas con gradiente fijo; los aportes provisionales se acumulan aguas abajo. Para reproducir la generación, copiar los dos TypeScript bajo src/model/physical como arja-heightfield.ts y arja-drainage.ts, incorporar el adaptador y activar la función de alturas, biomas y etiquetas para esa semilla. Generar con 100 % del mundo, latitud y longitud centradas, densidad inicial 10 000, sin estados, burgos, culturas o religiones.
Azgaar estándar abre la instantánea sin parches; regenerar los ríos o alturas en el editor original puede alterar el drenaje diseñado (el cauce bloqueado se conserva al regenerar ríos). Se recomienda editar manualmente o guardar una copia antes. Las capas rasterizadas son vistas de revisión, no el archivo fuente.

## Versiones anteriores

[Mapa v0.1](source/arja-v0.1.map.gz) · [Biomas v0.1](exports/arja-v0.1-biomas.png)
