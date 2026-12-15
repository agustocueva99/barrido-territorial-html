# Barrido Territorial 2026–2027 · Registro Social

Versión HTML del tablero Shiny, preparada para distribución restringida en un **repositorio privado**. Utiliza los datos oficiales del corte **13 de diciembre de 2026**. No es una demostración con datos ficticios.

## Abrir el tablero

Descargue **Barrido_Territorial.html** y ábralo con Chrome, Edge o Firefox. El archivo contiene los recursos y los datos agregados necesarios: no requiere R, instalación, servidor ni conexión a Internet. GitHub muestra el código del HTML; para utilizar el tablero hay que descargarlo y abrirlo.

También puede descargar y extraer **Barrido_HTML.zip** y abrir `sitio/index.html`. Mantenga juntos los archivos de esa carpeta.

## Funcionalidades

- Filtros de territorio, varias provincias y rango de fechas.
- Sectores, hogares, metas, pendientes, núcleos y personas.
- Metas y porcentajes ampliados en las tarjetas principales.
- Mapa provincial interactivo, evolución acumulada, gráficos por decil y modalidad/categoría.
- Matriz de hogares y descarga de un Excel con diez hojas para los filtros seleccionados.
- Funcionamiento local sin bibliotecas, fuentes, mapas base ni servicios externos.

## Acceso

El repositorio privado restringe quién puede descargar los archivos. **El HTML descargado no contiene un inicio de sesión:** quien recibe una copia puede abrirla y reenviarla. El rótulo de distribución restringida no es un control técnico de acceso.

No se habilitó GitHub Pages. Un repositorio privado no equivale a una web privada. Para los tres destinatarios, el propietario puede invitarlos como colaboradores del repositorio; esa invitación no se ha realizado porque no se proporcionaron sus usuarios.

## Datos y cálculos

Los insumos HTML se derivan de las bases oficiales, pero no incluyen certificados, números de núcleo, filas de personas ni los parquet originales. Se exportan conteos agrupados por territorio/parroquia y conjuntos de fechas, lo que permite calcular conteos distintos en cualquier intervalo sin enviar identificadores al navegador.

Estos agregados conservan detalle territorial y celdas pequeñas: **no se consideran datos públicos ni una anonimización certificada**. No cambiar el repositorio a público sin la revisión institucional correspondiente.

Se compararon nueve combinaciones de filtros y nueve tablas por combinación contra el Shiny original: **81 comparaciones coincidentes**, con tolerancia numérica de 1e-10. Consulte `VALIDACION.txt`.

La cartografía procede de `provincias_ecuador_ligero.rds`. Para funcionar sin conexión se sustituyó el mapa base de Leaflet por polígonos SVG y se redibujaron los gráficos. Se conservan cifras y funciones comprobadas, pero no se promete una reproducción idéntica de cada interacción o píxel de Shiny. El Excel conserva los datos y hojas; su estilo es más sencillo y las fechas se exportan como texto ISO.

## Organización de la entrega completa

Dentro de `Barrido_HTML.zip`:

```text
Barrido_Territorial.html   Tablero en un único archivo
sitio/                   HTML, CSS, JavaScript, agregados y cartografía
herramientas/actualizar.R Reconstrucción de agregados desde las bases locales
README.md                Instrucciones y límites de acceso
VALIDACION.txt           Resultado de las comprobaciones
```

## Actualizar el corte

Extraiga el ZIP. En un equipo autorizado con R y los paquetes `dplyr`, `arrow`, `stringr`, `jsonlite` y `sf`, ejecute desde la carpeta extraída:

```r
system2("Rscript", c("herramientas/actualizar.R", shQuote("C:/ruta/7. Dashboard")))
```

El script lee `Shiny/cobertura_shiny.parquet`, `Shiny/planificados_shiny.parquet` y `provincias_ecuador_ligero.rds`. No modifica los originales ni ejecuta `generar_bases.R`. Actualiza los agregados y el HTML autónomo. Después hay que subir los archivos actualizados al mismo repositorio privado y volver a distribuir la nueva copia.

El botón **Actualizar datos** solo recarga la copia que se está abriendo. No consulta ni sincroniza las bases institucionales automáticamente. Los archivos descargados previamente tampoco se actualizan solos.

No se incluyen credenciales, tokens, bases individuales ni `generar_bases.R` en esta entrega.
