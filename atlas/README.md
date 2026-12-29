# Atlas de Arja — v0.1

Primer borrador geográfico editable, elaborado a partir de la referencia conceptual. Semilla: 20261229. Tamaño del lienzo: 1536 × 1024. Aproximadamente 10 000 celdas iniciales.

## Abrir el mapa

1. Descargar el archivo [arja-v0.1.map.gz](source/arja-v0.1.map.gz) desde GitHub.
2. En [Azgaar Fantasy Map Generator](https://azgaar.github.io/Fantasy-Map-Generator/), utilizar la opción de cargar mapa local. Azgaar 1.159.0 admite datos comprimidos en gzip; si otra versión no lo reconoce, descomprimirlo para obtener el archivo .map y cargarlo.
3. Guardar cualquier cambio como una nueva versión.

## Decisiones provisionales

- Una gran masa terrestre y un estrecho mar periférico; multitud de lagos interiores y ríos.
- Mesa del Pacto elevada en el centro, Kundora montañosa al norte, Tolias Sol boscoso al oeste, Xhaniry pantanoso al este y Yg Gwol Tsung montañoso al sur.
- Kafu y Ylkynnys señalados por sus nombres, sin modelar todavía la isla flotante ni la ciudad.
- Los picos flotantes y las ciudades sobre tarascas requieren una representación cartográfica adicional; el relieve meridional de esta versión corresponde a la base terrestre.
- Sin fronteras políticas, cultura procedimental ni asentamientos inventados. Altitudes, escala, clima, ríos, costas y formas de lagos requieren revisión; el año 0 y la era «Por definir» son marcadores técnicos, no canon.

El archivo TypeScript conserva la función de alturas utilizada en el borrador; no es un generador independiente del proceso de Azgaar. El mapa comprimido es el archivo editable completo. Las vistas son exportaciones rasterizadas de capas nativas y no sustituyen al archivo fuente.
