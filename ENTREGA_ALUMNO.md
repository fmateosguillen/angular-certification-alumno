# Entrega · Certificación Angular

## Datos

- Nombre: Francisco Javier Mateos Guillén
- Fecha Día 1: 22/11/2026
- Fecha de entrega del ejercicio:
- Herramientas externas utilizadas: ---

## Día 1 · Test general

Pega aquí la exportación generada por la aplicación.

```
# Test general de Angular

G01: C

G02: A

G03: D

G04: A

G05: A

G06: D

G07: C

G08: B

G09: D

G10: C

G11: A

G12: B

G13: C

G14: D

G15: B

G16: A

G17: D

G18: B

G19: A

G20: C
```

## Día 1 · Análisis de código

Pega aquí la exportación, incluidas las justificaciones.

```
# Test de análisis de código

C01: D
Justificación: Se debe usar .update() en el signal para actualizar la referencia

C02: A
Justificación: Los valores de los signals tienen que leerse con (), en este caso this.count(). Sin el paréntesis no obtienes el valor.

C03: C
Justificación: Se debe crear en este caso un item nuevo para que tenga una referencia nueva, se podría hacer con un spread y modificando solo el nombre de María. 

this.user = {...this.user, name="María"};

C04: B
Justificación: $index usa la posición del item para ubicarlos, pero al reordenar esta cambia, lo más seguro es usar por ejemplo el item.id

C05: D
Justificación: Si lo haces con setValue vas a tener que pasarle todos los parámetros.

C06: B
Justificación: Se explica en la respuesta, se deben evitar las subscripciones anidadas por posibles sobreescrituras de peticiones.

C07: A
Justificación: No se deben dejar subscripciones abiertas.

C08: C
Justificación: Se debe recorrer un array ya cerrado, no un observable. Se puede hacer con toSignal() y luego recorrer users().

C09: B
Justificación: Con loadComponent Angular puede cargar un componente cuando se navegue a la ruta (el componente devuelto tiene que ser standalone)

C10: A
Justificación: Se deben crear reglas de validación para el contenido HTML adicionales además de evitar eludir las protecciones por defecto como se está haciendo en el ejemplo.
```

## Ejercicio de casa

El ejercicio se entrega directamente en `src/app/take-home/users/`. No es necesario documentar aquí las decisiones técnicas de la implementación.

## Comandos ejecutados

```text
npm run build
npm test
```

## Incidencias conocidas

Indica aquí cualquier requisito no completado o error que permanezca.

> El live coding se realiza en directo el Día 2 y no forma parte de esta entrega previa.
