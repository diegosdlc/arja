# Atlas de Arja — v0.3

Revisión de la topología planetaria y de las cabeceras de Tolias Sol. Proyección equirectangular completa de 360° × 180°, 2048 × 1024 px; semilla 20261230 (reutilizada para conservar la geografía de v0.2).

## Abrir el mapa

Descargar [arja-v0.3.map.gz](source/arja-v0.3.map.gz) y cargarlo en [Azgaar](https://azgaar.github.io/Fantasy-Map-Generator/) mediante Load → Machine. Si la versión no reconoce gzip, descomprimir para cargar el .map. No hace falta instalar el MCP para editar. Guardar bajo una nueva versión.

## Geografía e hidrografía

- Un único mar centrado en el ecuador, estrechándose hacia los polos. Sus dos componentes en el plano son la misma masa de agua sobre el globo; queda eliminado el corredor ecuatorial terrestre.
- Polo norte continental en la cordillera de Kundora; polo sur continental en la Cordillera sin Cumbre. La Mesa, regiones culturales y lugares principales mantienen su posición.
- Dos ríos nacen cerca uno del otro en el centro de Tolias Sol, en vertientes distintas de una divisoria forestal. El gran río oriental mantiene su itinerario pasando por Ylkynnys. El occidental, más corto, dispone de una diferencia de cota menor para evitar una pendiente excesiva.
- Ambos son cauces nativos de Azgaar, bloqueados frente a regeneración de los ríos y marcados como objetivo de navegabilidad. Las condiciones físicas aún deben calibrarse.
- Los afluentes y lagos alimentan las redes fluviales que desembocan en el mar. La redistribución de costas modificó algunas cubetas, sin cambiar la premisa de abundancia de agua dulce.
- Un porteo terrestre entre los tramos navegables permite a una comunidad de Tolias Sol transportar barcos sobre tarascas; [lore del porteo](../world/tolias-sol/porteo-tarascas.md). La etiqueta del mapa es una localización de referencia, no un asentamiento ni un trazado exacto.
- Kafu, los picos flotantes y las ciudades sobre tarascas siguen pendientes de representación específica; no hay fronteras políticas ni asentamientos generados.

## Validación de la v0.3

En el JSON completo exportado por Azgaar se comprobó:
- Ambos polos son tierra; los dos bordes ecuatoriales son agua. Dos componentes marinos planos se conectan por el meridiano de corte.
- 18 lagos con río de salida y cota hidráulica igual o superior a la primera celda del desagüe.
- 191 tramos fluviales nativos, todos cadenas de celdas vecinas y sin ciclos; todas sus cuencas terminan en el mar.
- Los dos ríos de Tolias Sol son cursos independientes, bloqueados, con cotas no crecientes aguas abajo y desembocaduras opuestas. El gran río conserva su paso por Ylkynnys.
- La escala planetaria, caudal numérico, profundidad, régimen estacional y navegabilidad real siguen pendientes de calibración. Las cotas del modelo se discretizan en unidades de altura de Azgaar; no son metros ni canon.

## Implementación

El .map.gz es una instantánea nativa editable. Los auxiliares `source/heightfield-v0.3.ts`, `source/drainage-v0.3.ts` y `source/drainage-adapter-v0.3.txt` documentan el generador local (adaptación para la semilla 20261230 de Azgaar 1.159.0). El cálculo de drenaje usa una inundación de prioridad, con las costas como sumideros y los lagos como nodos hidráulicos. Los cauces diseñados son dos rutas de celdas con gradientes fijos independientes; los aportes provisionales se acumulan aguas abajo. Para reproducir la generación, copiar los dos TypeScript bajo src/model/physical como arja-heightfield.ts y arja-drainage.ts, incorporar el adaptador y activar la función de alturas, biomas y etiquetas para esa semilla. Generar con 100 % del mundo, latitud y longitud centradas, densidad inicial 10 000, sin estados, burgos, culturas o religiones.
Azgaar estándar abre la instantánea sin parches; regenerar los ríos o alturas en el editor original puede alterar el drenaje diseñado (los dos cauces bloqueados se conservan al regenerar ríos). Se recomienda editar manualmente o guardar una copia antes. Las capas rasterizadas son vistas de revisión.

## Versiones anteriores

- [Mapa v0.2](source/arja-v0.2.map.gz) · [Biomas v0.2](exports/arja-v0.2-biomas.png)
- [Mapa v0.1](source/arja-v0.1.map.gz) · [Biomas v0.1](exports/arja-v0.1-biomas.png)
