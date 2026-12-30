# Atlas de Arja — v0.4

Proyección equirectangular completa de 360° × 180°, 2048 × 1024 px; semilla 20261230. Conserva el esquema continental de v0.3.

## Abrir el mapa

Descargar [arja-v0.4.map.gz](source/arja-v0.4.map.gz) y cargarlo en [Azgaar](https://azgaar.github.io/Fantasy-Map-Generator/) mediante Load → Machine. Si la versión no reconoce gzip, descomprimir para cargar el .map. No hace falta instalar el MCP para editar. Activar la capa Markers para mostrar Kafu y los picos flotantes (activada por defecto en el archivo guardado). Guardar bajo una nueva versión.

![Biomas e islas](exports/arja-v0.4-biomas.png)

- [Relieve cartográfico](exports/arja-v0.4-relieve.png)
- [Mapa físico e hidrográfico](exports/arja-v0.4-fisico.jpg)
- [Globo centrado en el mar](exports/arja-v0.4-globo-mar.jpg)
- [Globo con mallas de islas flotantes](exports/arja-v0.4-globo-islas.jpg)

## Geografía e hidrografía

- Un único mar a ambos extremos de la proyección, más estrecho en el ecuador y ensanchado hacia las latitudes altas, antes de cerrarse en las cordilleras polares. Se preservan los dos polos continentales.
- Cinco archipiélagos provisionales, con una isla dominante y pequeños islotes. El archipiélago ecuatorial está centrado en el mar; los cuatro restantes se distribuyen a latitudes mayores a ambos lados de la proyección. El modelo contiene 18 islas marinas independientes, sin contar el continente principal. No se asignan todavía culturas ni nombres.
- La Mesa del Pacto, regiones culturales y lugares principales mantienen su posición. Se han reajustado las cubetas de algunos lagos costeros al nuevo litoral.
- Kafu y siete picos flotantes se integran como marcadores nativos editables de Azgaar con iconos personalizados y etiquetas. No alteran la altura de la superficie ni el drenaje. Su posición, número, formas y alturas exactas son provisionales.
- Los dos ríos de Tolias Sol conservan el paso por Ylkynnys y la conexión comercial por [porteo sobre tarascas](../world/tolias-sol/porteo-tarascas.md); se ha adaptado la desembocadura occidental a la nueva costa.

## Validación

El JSON completo exportado por Azgaar se ha comprobado con `source/validate-v0.4.py`:

- Ambos polos son tierra; los dos componentes marinos planos se conectan por el meridiano de corte. El mar ocupa aproximadamente el 20 % de la superficie esférica según la cuadrícula ponderada por latitud (aproximación).
- 18 lagos con río de salida y cota hidráulica igual o superior a la primera celda de desagüe.
- 197 tramos fluviales nativos, todos cadenas de celdas vecinas y sin ciclos en la relación de cuencas; todas terminan en el mar.
- Los dos ríos de Tolias Sol son cursos independientes y bloqueados, con cotas no crecientes aguas abajo y desembocaduras opuestas.
- Ocho marcadores de islas flotantes persistidos. El archivo fue cargado de nuevo para las capturas del globo.
- No hay fronteras políticas ni asentamientos generados. La escala planetaria, caudal numérico, profundidad, régimen estacional y navegabilidad física siguen pendientes de calibración.

## Implementación

El .map.gz es una instantánea nativa editable. Los auxiliares `source/heightfield-v0.4.ts`, `source/drainage-v0.4.ts` y `source/drainage-adapter-v0.4.txt` documentan el generador local para Azgaar 1.159.0. El cálculo usa inundación de prioridad, costas como sumideros y lagos como nodos hidráulicos. Los cauces diseñados son rutas de celdas con gradientes fijos independientes.

Para reproducir: copiar los TypeScript bajo src/model/physical como arja-heightfield.ts y arja-drainage.ts, incorporar el adaptador y activar alturas, biomas y etiquetas para la semilla 20261230. Generar el 100 % del mundo con centro latitud/longitud 50, densidad inicial 10 000, sin estados, burgos, culturas o religiones. Ejecutar el cuerpo de `source/integrate-floating-islands-v0.4.js` mediante el map_eval del MCP local para añadir los marcadores. Azgaar estándar abre la instantánea sin parches; regenerar los ríos o alturas puede alterar el drenaje diseñado.

### Visualización 3D de las islas

La capa de marcadores estándar se proyecta en la textura cartográfica del globo y del relieve; el modo satélite no la dibuja. El [complemento local de globo](source/floating-islands/README.md) permite usar mallas flotantes independientes en el globo. No es una función nativa ni está desplegado en un editor web. En esta revisión no se ha integrado el gancho experimental de relieve: la captura de relieve 3D salió negra tanto con el gancho como sin él; el mapa de alturas 2D sí está validado.

## Versiones anteriores

- [Mapa v0.3](source/arja-v0.3.map.gz) · [Biomas v0.3](exports/arja-v0.3-biomas.png) · [Experimento de islas flotantes](experiments/floating-islands/)
- [Mapa v0.2](source/arja-v0.2.map.gz) · [Biomas v0.2](exports/arja-v0.2-biomas.png)
- [Mapa v0.1](source/arja-v0.1.map.gz) · [Biomas v0.1](exports/arja-v0.1-biomas.png)
