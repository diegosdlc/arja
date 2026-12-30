# Archivo del mundo (futuro)

Módulo independiente para consultar, crear y editar el lore de Arja. Aún no implementado. Su interfaz vivirá en `apps/lore/` y los datos estructurados en `data/lore/`. El contenido narrativo actual permanece en `world/`.

Las entidades deberán tener identificadores estables para que localizaciones del atlas, personajes, culturas, criaturas, artefactos y eventos puedan enlazarse sin depender de un identificador de celda de Azgaar. El mecanismo de persistencia, permisos, esquema de datos y edición compartida deberá definirse antes de implementar el módulo. Pages sólo sirve archivos estáticos: no ofrece una base de datos de escritura ni un backend.
