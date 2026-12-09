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

La página también explora, como capa teórica distinta, el grafo H1–H12, sus matrices,
razones adimensionales y símbolos de Schläfli. Compara los resúmenes de 2024-3 y 2025-1
sin mezclarlos; deja claro que los registros son eventos, no mediciones de ocupación ni
pruebas de causalidad. No requiere instalar paquetes.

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

## Esquema de datos sugerido

Para adaptar el método a otro sistema, una tabla inicial puede incluir:

| Campo | Significado |
|---|---|
| `system_id` | Sistema o caso estudiado |
| `source`, `target` | Componentes relacionados |
| `relation_type` | Dependencia, flujo, influencia, transición, etc. |
| `evidence_type` | Observada, hipótesis, juicio experto o ejemplo sintético |
| `value`, `unit`, `reference` | Magnitud y base de comparación, si aplica |
| `state_from`, `state_to`, `period` | Observaciones para transiciones temporales |
| `level` | Nivel o holón al que pertenece el elemento |

El siguiente paso es definir, con un caso de estudio concreto, los estados observables,
la cobertura temporal y las fuentes necesarias para completar y validar H6.
