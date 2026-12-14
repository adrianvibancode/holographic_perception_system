# Marco meta-sistémico para modelar sistemas

Este repositorio explora una forma reutilizable de convertir una pregunta sobre un
sistema en una representación matemática explícita. El objetivo no es construir una
solución exclusiva para la UAT ni asumir que todo sistema es una organización digital:
el método puede aplicarse a organizaciones, software, procesos, redes u otros dominios,
siempre que se definan con claridad sus elementos, límites, relaciones y observaciones.

El marco integra la mirada sistémico-holoárquica de la tesis con una propuesta de estado
sociotécnico H6 y organización temporal. H6 reúne seis dimensiones (arquitectura,
procesos, datos, experiencia, identidad y aprendizaje); la jerarquía recorre eventos,
periodos día/noche, semanas, meses y estados anuales. Son capas complementarias, no una
sola relación causal. El H6 sociotécnico no debe confundirse con H6 dentro de la red de
hipótesis H1–H12. Se excluye PLS-SEM.

## Idea central

La pregunta de investigación se traduce paso a paso:

1. **Delimitar el sistema:** propósito, frontera, entorno y escala de análisis.
2. **Nombrar sus componentes y niveles:** partes que también pueden ser sistemas
   autónomos (holones).
3. **Definir relaciones observables:** dirección, tipo, intensidad, evidencia y periodo.
4. **Elegir estados y medidas:** qué puede cambiar y cómo se observa.
5. **Construir representaciones:** grafos, matrices adimensionales y, cuando los datos
   lo justifican, modelos de transición.
6. **Contrastar escenarios:** separar datos observados, hipótesis y ejemplos sintéticos.
7. **Interpretar con límites:** describir lo que el modelo permite concluir y qué falta
   medir o validar.

Una notación de trabajo es `M = (V, E, X, S, L, B)`: componentes `V`, relaciones `E`,
variables `X`, estados `S`, niveles holoárquicos `L` y frontera/contexto `B`. No es una
ley universal: es una plantilla que se modifica según la pregunta.

## Representaciones matemáticas

- **Grafo dirigido con signo:** los nodos son componentes o constructos y las aristas
  representan relaciones propuestas u observadas. El signo expresa dirección esperada,
  no causalidad confirmada.
- **Matriz de adyacencia:** `A[i,j]` codifica si existe una relación `i → j`; una matriz
  de signos puede usar `-1`, `0`, `+1`. Una matriz ponderada requiere pesos obtenidos o
  justificados de forma explícita.
- **Magnitudes adimensionales:** usar razones entre cantidades de unidades compatibles,
  índices definidos, proporciones o matrices normalizadas. La normalización debe
  conservar el significado y documentar su referencia; no convierte automáticamente
  una percepción en una medida objetiva.
- **Matriz de transición:** `P[i,j]` es la probabilidad de pasar del estado `i` al
  estado `j`; cada fila debe sumar uno. Requiere estados definidos y transiciones
  observadas. El cuaderno incluye un estimador a partir de pares de transiciones, pero
  no lo aplica a los resúmenes de acceso porque estos no identifican todos los tipos de
  evento operativo.
- **Jerarquía temporal:** la propuesta organiza la semana en siete pares día/noche (14
  estados), agrega semanas a meses y representa doce estados mensuales. El ciclo semanal
  es una estructura determinista; no debe confundirse con probabilidades de Markov.
- **Cuboctaedro anual:** la propuesta asigna doce estados mensuales a doce vértices con
  24 aristas y grado cuatro. Es una topología para explorar vecindades; la cobertura
  parcial de los archivos no valida un ciclo anual completo.
- **Símbolo de Schläfli `{p,q}`:** describe una estructura regular con `p` lados por
  polígono y `q` polígonos alrededor de cada vértice. La clasificación de curvatura
  para teselaciones regulares se relaciona con `(p-2)(q-2)` frente a `4`. Es una
  herramienta geométrica y una posible analogía estructural, no evidencia de que una
  organización obedezca una geometría particular. No debe confundirse con el grafo de
  Schläfli.

## Cuaderno inicial

[`notebooks/modelo_meta_sistemico.ipynb`](notebooks/modelo_meta_sistemico.ipynb) contiene
un recorrido ejecutable que:

- representa las hipótesis H1–H12 de la tesis como una red dirigida con signo;
- calcula indicadores de red normalizados para esa estructura hipotética;
- muestra por qué las unidades y referencias importan al construir razones
  adimensionales;
- define el perfil sociotécnico H6 de seis dimensiones y la agregación propuesta de
  periodos día/noche, semanas y meses;
- construye el ciclo semanal determinista de 14 estados, la matriz anual de 12 meses y
  la matriz de vecindad del cuboctaedro; un helper comprueba formas y pesos, mientras
  que la persona que modela debe verificar que etiquetas, escalas y significados sean
  compatibles antes de combinar matrices;
- conserva por separado los resúmenes de acceso 2024-3 y 2025-1, y explica por qué no
  bastan para estimar una matriz de transición operativa;
- explica y valida ejemplos de símbolos de Schläfli como capa geométrica independiente.

El cuaderno usa NumPy y Matplotlib, incluidos en `Pipfile.lock` (Matplotlib está
declarado directamente en `Pipfile`). Ábrelo en VS Code con un kernel de Python
compatible y ejecuta las celdas en orden. H6, la asignación mensual al cuboctaedro y la
jerarquía temporal son propuestas de modelado, no constructos o transiciones validados.

## Datos CSV para la siguiente iteración

Empieza con las plantillas vacías [`data/meta-eventos.csv`](data/meta-eventos.csv) y
[`data/meta-objetivos.csv`](data/meta-objetivos.csv). Cada fila de eventos describe una
actividad u observación con fecha, periodo, dimensión, tipo, fuente y alcance
(`software`, `human`, `team`, `system` u otro). `objective_id` enlaza el evento con una
meta; `metric`, `value` y `unit` solo se llenan cuando la cantidad se definió. Usa
`case_id` seudónimo para seguir el mismo proceso entre registros, y `state_from` /
`state_to` únicamente para transiciones observadas.

La plantilla de objetivos permite registrar objetivo, criterio de aceptación, dimensión,
métrica, línea base, meta, unidad, dirección (`higher_is_better`, `lower_is_better` o
`qualitative`), periodo, estado y referencia de evidencia. Un push demuestra actividad de
desarrollo, no por sí solo crecimiento ni logro; una meta se marca `verified` solo con un
criterio y una referencia que respalden esa decisión. A–C corresponden a software, D–F a
dimensiones humanas y T a eventos transversales. No incluyas identificadores personales,
credenciales ni información sensible.

El cuaderno valida los encabezados, fechas, dimensiones, unidades y referencias de logro.
Resume solo valores con la misma dimensión, métrica, unidad y periodo; calcula progreso
solo frente a una línea base y meta declaradas. La estimación de transiciones exige pares
de estados observados y cobertura de salida en cada estado. No se combinan factores ni se
atribuye causalidad automáticamente. La página puede revisar la estructura de un CSV en
el navegador; el análisis se realiza localmente en el cuaderno y no se envía a un servidor.

## Sitio web interactivo

La página estática de [`index.html`](index.html) explica las seis dimensiones H6 y
recorre una secuencia exploratoria de siete estados diarios con vectores binarios en
orden A–F. El domingo activa la arista A–F (`100001`) y enlaza visualmente el domingo
con B; el ciclo de constructos es A–B–C–D–E–F–A. Las etiquetas 00:00 a 60:00 son cortes
relativos de doce horas (A=00:00, C=24:00), no horas observadas. El reloj local destaca
el día y el corte actuales. Un cuboctaedro sociotécnico independiente muestra A–C como
software y D–F como aspectos humanos; sus pesos se transcriben del boceto y siguen
siendo ilustrativos.
La fase lunar y sus sugerencias se calculan aproximadamente y se ofrecen como guía
simbólica, no como evidencia de productividad.

El modelo mensual permite alternar entre cuatro y cinco semanas, y el cuboctaedro anual
entre una vista 2D con agrupación H6 propuesta y una vista 3D. Los días y constructos
de la red semanal se pueden arrastrar y su distribución se puede restablecer. En la vista
anual, los doce meses recorren vértices vecinos del cuboctaedro; la vista 2D destaca sus
constructos activos y la matriz permite seleccionar un mes. Los vectores, en orden
enero–diciembre y con bits A–F, son `110001`, `110000`, `111000`, `011000`, `011100`,
`001100`, `001110`, `000110`, `000111`, `000011`, `100011` y `100001`. El mes local
actual se resalta automáticamente. Estas correspondencias y los pesos de arista son
exploratorios, no relaciones empíricas.

La página también explora, como capa teórica distinta, el grafo H1–H12, sus matrices y
símbolos de Schläfli. El grafo permite mover nodos, ensayar relaciones y editar su
matriz; estos cambios son escenarios, no estimaciones causales. La sección de datos ofrece
plantillas de eventos y objetivos, más una revisión local de archivos CSV antes de
trabajarlos en el cuaderno. No requiere instalar paquetes.

Para publicarla en GitHub Pages desde este repositorio, abre **Settings → Pages** y
selecciona **Deploy from a branch**, la rama `master` y la carpeta `/(root)`. Los cambios
en `index.html`, `styles.css` y `app.js` quedarán disponibles en la URL de Pages que
GitHub asigne al repositorio.

## Qué no afirma el modelo

- Un grafo de hipótesis no demuestra las flechas ni su magnitud.
- Correlación, centralidad o una trayectoria simulada no bastan para inferir causalidad.
- Los indicadores propuestos en el documento deben operacionalizarse y validarse en el
  dominio antes de compararlos.
- Un perfil H6 completo requiere fuentes que no aparecen en los archivos de registros
  (por ejemplo, percepción de usuarios, métricas técnicas y evidencia de aprendizaje).
- Los cortes 2024-3 y 2025-1 corresponden a fuentes y periodos diferentes; no se deben
  agregar ni comparar directamente sin armonizar definiciones y cobertura.
- Un registro de acceso no equivale a una persona presente, permanencia u ocupación
  física.
- Una matriz de transición homogénea presupone probabilidades estables entre periodos;
  esa condición debe evaluarse, no darse por sentada.
- Las analogías geométricas no sustituyen observaciones empíricas.

## Primer lote recomendado

Llena una copia de ambas plantillas con un periodo corto y una sola definición por métrica.
Incluye al menos una dimensión de software y, si ya tienes una fuente adecuada, una humana;
no fabriques valores faltantes. Con ese primer lote podemos acordar factores comparables,
revisar objetivos y decidir si hay datos suficientes para una matriz de transición u otro
modelo. El cuaderno no construirá un índice H6 global hasta definir las escalas y pesos.

## Anexo A. Antecedentes

Este marco no nació como marco. Es la forma actual de una pregunta que ha cambiado
de objeto varias veces, y cada etapa dejó una pieza que el modelo conserva.

1. **Tamos y sus empresas.** El proyecto comenzó como un análisis de Tamos y de la
   evolución de sus empresas: cómo una comunidad y sus organizaciones cambian en el
   tiempo. De ahí viene la exigencia de delimitar el sistema —propósito, frontera,
   entorno y escala— antes de medir nada, y la idea de que el fenómeno tiene una
   evolución ontológica que el modelo debe seguir, no congelar.

2. **Cadenas de Markov y matrices.** Después la pregunta se volvió matemática: ¿qué
   información pueden aportar las matrices sobre un sistema que cambia de estado?
   De esa etapa quedan las matrices de transición y, sobre todo, su disciplina:
   una matriz normalizada por filas no es automáticamente una cadena de Markov;
   hacen falta estados definidos y transiciones observadas.

3. **Un sistema de información en Pemex (GSP).** La noción de sistemas se volvió
   concreta al trabajar con un sistema de información real, con procesos, datos y
   registros de operación. De ahí viene el respeto por la evidencia disponible:
   los registros describen eventos y cobertura parcial, no demuestran causalidad
   ni ocupación física.

4. **Aspectos humanos de la ingeniería de software.** Luego se integraron las ideas
   holísticas sobre el lado humano del software: percepción, identidad, aprendizaje.
   Un sistema sociotécnico no se entiende solo desde fuera; quien lo usa y quien lo
   modela también perciben, y esa percepción —individual y colectiva— forma parte
   del fenómeno. De esta etapa nacen las dimensiones humanas D–F del estado H6.

5. **SIGAPES: un sistema visual de datos biométricos.** El proyecto evolucionó con
   SIGAPES (repo FCAT-SGA), un sistema de gestión de acceso con bases de datos,
   backend de un compañero y frontend propio del módulo de ingreso de huella
   digital, construido en .NET/WPF con triggers SQL y DLL fabricadas para el lector
   DigitalPersona. De ahí viene la convicción de que el modelo debe poder verse:
   grafos y matrices explorables, no solo ecuaciones. Y una lección epistemológica
   central: un registro de acceso no equivale a una persona presente.

6. **El sistema actual y los datos por venir.** Hoy el caso vivo es el módulo de
   ingreso de credenciales del centro de cómputo (CTI) y su sistema institucional
   en PHP, que concentra registros, horarios y perfiles académicos. De ese módulo
   vienen los resúmenes de acceso 2024-3 y 2025-1 que el cuaderno conserva por
   separado. Esos datos —agregados o con identificadores seudónimos, nunca datos
   personales— pueden alimentar las plantillas de eventos y objetivos y, con
   estados definidos y cobertura suficiente, permitir por fin estimar transiciones
   en lugar de solo representarlas.

La comparativa es directa: el modelo original preguntaba cómo evoluciona una
comunidad; el actual pregunta cómo representar cualquier sistema que evoluciona,
separando lo observado de lo hipotético. Cambió el objeto, no la pregunta.

## Anexo B. Autores por constructo

Referencias breves para fundamentar cada constructo y principio del marco desde la
ingeniería de software y el pensamiento sistémico.

| Constructo o principio | Autor (año) | Aporte |
|---|---|---|
| CC · Cultura de cambio | Kotter (1996), *Leading Change* | Cómo se construye cultura de cambio |
| RC · Resistencia al cambio | Lewin (1947); Rogers (1962), *Diffusion of Innovations* | Cambio organizacional y curva de adopción |
| AT · Adopción tecnológica | Davis (1989), modelo TAM; Venkatesh et al. (2003), UTAUT | Utilidad y facilidad percibidas predicen adopción |
| INF · Infraestructura | Bass, Clements y Kazman (2012), *Software Architecture in Practice* | Arquitectura y atributos de calidad |
| ROB · Robustez | Avizienis et al. (2004), taxonomía de dependabilidad | Confiabilidad, disponibilidad, tolerancia a fallas |
| DP · Desempeño de procesos | Humphrey (1989), *Managing the Software Process* | Madurez de procesos (CMM) |
| DQ · Calidad de datos | Wang y Strong (1996) | Dimensiones de calidad desde el consumidor de datos |
| MS · Modelado sistémico | Meadows (2008), *Thinking in Systems*; Senge (1990), *The Fifth Discipline* | Pensamiento sistémico y organización que aprende |
| CD · Calidad de decisión | Simon (1960); Kahneman (2011), *Thinking, Fast and Slow* | Racionalidad limitada y sesgos de decisión |
| TD · Transformación digital | Westerman, Bonnet y McAfee (2014), *Leading Digital*; Vial (2019) | Capacidad digital y revisión académica del concepto |
| Aspectos humanos de la IS | Brooks (1975), *The Mythical Man-Month*; DeMarco y Lister (1987), *Peopleware* | Factor humano en proyectos y equipos de software |
| Holones y holoarquía | Koestler (1967), *The Ghost in the Machine* | Origen del concepto holón |
| Visión integral | Wilber (1995), *Sex, Ecology, Spirituality*; (2000), *A Theory of Everything* | Cuadrantes, niveles y holoarquías (AQAL) |
| Cibernética de segundo orden | von Foerster (1974) | El observador dentro del sistema observado |
| Cadenas de Markov | Norris (1997), *Markov Chains* | Referencia matemática de cadenas de Markov |
| Teoría de grafos | Bondy y Murty (2008), *Graph Theory* | Grafos, matrices y redes |
