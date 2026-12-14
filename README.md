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

## Anexo C. Ítems del perfil H6 y lectura sociotécnica

Cada dimensión del estado H6 se puntúa promediando seis ítems en [0,1]. La tabla
define cada ítem, la pregunta de investigación que responde y su respaldo
académico. A–C forman el subsistema técnico y D–F el subsistema social, en la
tradición de sistemas sociotécnicos (Trist y Bamforth, 1951): el desempeño óptimo
exige optimización conjunta, porque optimizar solo la tecnología degrada lo
social, y viceversa. Es el mismo fenómeno que las hipótesis H1–H3 ya afirman:
subir A–C sin D–F produce resistencia y adopción frágil. La visión integral de
Wilber (1995, 2000) aporta el mapa de perspectivas —A–C miran el sistema desde
fuera, D–F desde dentro— y Orlikowski (1992) el puente: la tecnología es a la
vez producto y medio de la acción humana.

### A · Arquitectura e infraestructura (tecnología)

| Ítem | Definición operativa | Pregunta de investigación | Autor |
|---|---|---|---|
| A1 Disponibilidad | Tiempo de servicio efectivo / tiempo programado | ¿El sistema está presente cuando se le necesita? | Avizienis et al. (2004) |
| A2 Equipos operativos | Equipos funcionando / equipos totales | ¿La infraestructura física sostiene la operación? | Bass et al. (2012) |
| A3 Conectividad | % de tiempo sin cortes de red en horario de servicio | ¿La red es un cuello de botella del sistema? | Bass et al. (2012) |
| A4 Respaldo verificado | Respaldo probado en el periodo (1/0) | ¿El sistema puede recuperarse de una pérdida? | ISO/IEC 25010 (2011) |
| A5 Seguridad revisada | Rúbrica: parches, accesos y cuentas auditadas | ¿La arquitectura protege lo que custodia? | ISO/IEC 25010 (2011) |
| A6 Capacidad libre | 1 − uso pico de CPU/almacenamiento | ¿Queda margen para crecer sin degradarse? | Bass et al. (2012) |

### B · Procesos, desarrollo y calidad (tecnología)

| Ítem | Definición operativa | Pregunta de investigación | Autor |
|---|---|---|---|
| B1 Despliegues estables | Despliegues sin reversión / despliegues totales | ¿El cambio técnico llega sin romper la operación? | Humphrey (1989) |
| B2 Incidentes a tiempo | Incidentes resueltos en tiempo meta / totales | ¿El proceso responde cuando algo falla? | Humphrey (1989) |
| B3 Robustez | 1 − (horas de caída / horas de servicio) | ¿Qué tan seguido el sistema deja de ser sistema? | Avizienis et al. (2004) |
| B4 Validación previa | Rúbrica de pruebas antes de liberar | ¿Se verifica antes de exponer al usuario? | ISO/IEC 25010 (2011) |
| B5 Documentación viva | Rúbrica de documentación actualizada | ¿El conocimiento del proceso sobrevive a las personas? | Humphrey (1989) |
| B6 Sin retrabajo | 1 − (retrabajos / registros procesados) | ¿El proceso acierta a la primera? | Hammer y Champy (1993) |

### C · Datos, información y funcionalidad (tecnología)

| Ítem | Definición operativa | Pregunta de investigación | Autor |
|---|---|---|---|
| C1 Completitud | Registros completos / registros totales | ¿El dato existe cuando se busca? | Wang y Strong (1996) |
| C2 Sin duplicados | 1 − duplicados / registros totales | ¿Cada entidad aparece una sola vez? | Pipino et al. (2002) |
| C3 Formato válido | Registros con formato y catálogo válidos / totales | ¿El dato obedece sus propias reglas? | Pipino et al. (2002) |
| C4 Funcionalidad usada | Funciones usadas / funciones disponibles | ¿Lo construido es lo que se necesita? | Davis (1989) |
| C5 Reportes a tiempo | Reportes entregados en fecha / requeridos | ¿La información llega cuando decide? | Wang y Strong (1996) |
| C6 Trazabilidad | % registros con origen y responsable | ¿Se puede reconstruir la historia del dato? | Redman (1996) |

### D · Percepción, experiencia e interacción (humano)

| Ítem | Definición operativa | Pregunta de investigación | Autor |
|---|---|---|---|
| D1 Rapidez percibida | Ítem Likert: «el sistema responde rápido» | ¿La velocidad técnica se siente velocidad? | Davis (1989) |
| D2 Facilidad de uso | Ítem Likert: «entiendo qué hacer sin ayuda» | ¿La interfaz enseña o exige? | Davis (1989); Nielsen (1994) |
| D3 Soporte percibido | Ítem Likert: «sé a quién acudir si falla» | ¿El usuario se siente acompañado por el sistema? | Parasuraman et al. (1988) |
| D4 Agilidad de ingreso | Ítem Likert: «el ingreso con credencial es ágil» | ¿El ritual de acceso fluye o fricciona? | Nielsen (1994) |
| D5 Satisfacción general | Ítem Likert de satisfacción global | ¿El conjunto se vive como buen servicio? | Parasuraman et al. (1988) |
| D6 Sin quejas | 1 − quejas / usuarios activos, acotado [0,1] | ¿El silencio es satisfacción o resignación? | Parasuraman et al. (1988) |

### E · Identidad, necesidades y decisiones (humano)

| Ítem | Definición operativa | Pregunta de investigación | Autor |
|---|---|---|---|
| E1 Necesidad cubierta | Ítem Likert: «cubre lo que necesito» | ¿El sistema responde a mi necesidad real? | Deci y Ryan (2000) |
| E2 Mis datos correctos | Ítem Likert: «mis datos están correctos» | ¿El sistema me representa bien? | Wang y Strong (1996) |
| E3 Puedo corregir | Ítem Likert: «puedo corregir un dato mío» | ¿Tengo agencia sobre mi identidad en el sistema? | Deci y Ryan (2000) |
| E4 Decisión informada | Decisiones con información del sistema / totales | ¿Se decide con el sistema o a pesar de él? | Simon (1960) |
| E5 Necesidades atendidas | Necesidades resueltas / registradas | ¿Lo pedido se convierte en respuesta? | Parasuraman et al. (1988) |
| E6 Confianza | Ítem Likert: confianza en el manejo de datos | ¿Entrego mis datos sin temor? | Mayer et al. (1995) |

### F · Aprendizaje, adaptación y contexto (humano)

| Ítem | Definición operativa | Pregunta de investigación | Autor |
|---|---|---|---|
| F1 Capacitación | Personal capacitado / personal total | ¿La gente sabe lo que el sistema exige? | Senge (1990) |
| F2 Cultura de cambio | Ítem Likert: «se explica el porqué del cambio» | ¿El cambio se comprende o se impone? | Kotter (1996) |
| F3 Adaptación | Tiempo de adaptación invertido y normalizado | ¿Cuánto tarda el sistema humano en reequilibrarse? | Argyris y Schön (1978) |
| F4 Mejora participativa | Mejoras de usuarios implementadas / propuestas | ¿El sistema aprende de quien lo usa? | Nonaka y Takeuchi (1995) |
| F5 Lecciones documentadas | Rúbrica tras incidentes | ¿El error se convierte en conocimiento? | Argyris y Schön (1978) |
| F6 Contexto declarado | Rúbrica de factores externos del periodo | ¿Qué del entorno explica lo que el modelo no? | Checkland (1981) |

### Referencias del anexo (APA 7, breve)

Argyris, C., y Schön, D. A. (1978). *Organizational learning: A theory of action
perspective*. Addison-Wesley.

Avizienis, A., Laprie, J.-C., Randell, B., y Landwehr, C. (2004). Basic concepts
and taxonomy of dependable and secure computing. *IEEE Transactions on Dependable
and Secure Computing, 1*(1), 11–33.

Bass, L., Clements, P., y Kazman, R. (2012). *Software architecture in practice*
(3.ª ed.). Addison-Wesley.

Checkland, P. (1981). *Systems thinking, systems practice*. Wiley.

Davis, F. D. (1989). Perceived usefulness, perceived ease of use, and user
acceptance of information technology. *MIS Quarterly, 13*(3), 319–340.

Deci, E. L., y Ryan, R. M. (2000). The "what" and "why" of goal pursuits: Human
needs and the self-determination of behavior. *Psychological Inquiry, 11*(4),
227–268.

Hammer, M., y Champy, J. (1993). *Reengineering the corporation*. HarperBusiness.

Humphrey, W. S. (1989). *Managing the software process*. Addison-Wesley.

ISO/IEC. (2011). *ISO/IEC 25010: Systems and software engineering — Systems and
software Quality Requirements and Evaluation (SQuaRE)*.

Kotter, J. P. (1996). *Leading change*. Harvard Business School Press.

Mayer, R. C., Davis, J. H., y Schoorman, F. D. (1995). An integrative model of
organizational trust. *Academy of Management Review, 20*(3), 709–734.

Nielsen, J. (1994). *Usability engineering*. Morgan Kaufmann.

Nonaka, I., y Takeuchi, H. (1995). *The knowledge-creating company*. Oxford
University Press.

Orlikowski, W. J. (1992). The duality of technology: Rethinking the concept of
technology in organizations. *Organization Science, 3*(3), 398–427.

Parasuraman, A., Zeithaml, V. A., y Berry, L. L. (1988). SERVQUAL: A
multiple-item scale for measuring consumer perceptions of service quality.
*Journal of Retailing, 64*(1), 12–40.

Pipino, L. L., Lee, Y. W., y Wang, R. Y. (2002). Data quality assessment.
*Communications of the ACM, 45*(4), 211–218.

Redman, T. C. (1996). *Data quality for the information age*. Artech House.

Senge, P. M. (1990). *The fifth discipline*. Doubleday.

Simon, H. A. (1960). *The new science of management decision*. Harper & Row.

Trist, E. L., y Bamforth, K. W. (1951). Some social and psychological
consequences of the longwall method of coal-getting. *Human Relations, 4*(1),
3–38.

Wang, R. Y., y Strong, D. M. (1996). Beyond accuracy: What data quality means to
data consumers. *Journal of Management Information Systems, 12*(4), 5–33.

Wilber, K. (1995). *Sex, ecology, spirituality*. Shambhala. (2000). *A theory of
everything*. Shambhala.

## Anexo D. Sistema de activación y modelos de contraste

### Activación por calendario

Cada día de la semana activa una arista del ciclo de dimensiones A–B–C–D–E–F–A,
codificada en seis bits (uno por dimensión H6): domingo `100001` (F+A), lunes
`110000` (A+B), martes `011000` (B+C), miércoles `001100` (C+D), jueves `000110`
(D+E), viernes `000011` (E+F) y sábado `111111` (todas). Los catorce estados
día/noche recorren ese ciclo: cada casillero del calendario enciende dos
dimensiones vecinas y ahí se almacena lo observado en ese contexto —encuestas
Likert, datos del sistema, bitácoras, commits, rituales de metodología ágil—.
Los meses aplican la misma idea en ventana rotativa sobre el cuboctaedro anual
(enero `110001`, marzo `111000`, abril `011000`, …): cada mes es una sección
activa de dimensiones con cuatro vecinos. Seis bits admiten 64 activaciones
posibles; el sistema usa 7 patrones semanales y 12 mensuales, alimentados por los
36 ítems del Anexo C. Cada grafo modela una cosa distinta: H1–H12 la teoría, H6
el estado, la semana y el mes el calendario de activación, el cuboctaedro las
vecindades del año y Schläfli las topologías posibles.

### Modelos matemáticos de contraste

Ningún modelo responde todo; la propuesta combina tres pisos sobre el mismo
grafo, respetando la exclusión de PLS-SEM y la separación entre estructura y
estimación:

| Piso | Modelo | Pregunta que responde | Datos que exige |
|---|---|---|---|
| 1 | Correlación de Spearman + bootstrap | ¿La dirección de cada arista se sostiene? | ~12 periodos de tabla de constructos |
| 2 | Análisis de rutas (regresión por constructo destino) | ¿Qué magnitud tiene cada flecha, controlando las demás? | 10–15 periodos por predictor |
| 3 | fsQCA + cadenas de Markov | ¿Qué configuraciones activan el resultado y cómo se mueve el sistema? | Casos calibrados 0–1; eventos tipificados |

El análisis de rutas es el núcleo: el grafo H1–H12 ya es un diagrama de rutas
(Wright, 1921; Pearl, 2009), y cada constructo destino (AT, ROB, DP, CD, TD) se
estima con una regresión múltiple de coeficientes estandarizados comparables.
fsQCA (Ragin, 1987, 2008) es el álgebra natural de los vectores de activación:
qué configuraciones de condiciones son suficientes o necesarias para un
resultado, con n chico y valores 0–1 como los del perfil H6. Markov cubre la
dinámica discreta (fuera/dentro/incidencia) y el análisis de redes
(Wasserman y Faust, 1994) la estructura declarada. Se descartan CB-SEM por n
insuficiente, PLS-SEM por decisión del marco y dinámica de sistemas porque el
grafo no tiene retroalimentación: adoptarla cambiaría el marco en lugar de
estimarlo. Ningún piso convierte correlación en causalidad; cada uno declara
sus supuestos y responde una pregunta distinta sobre el mismo fenómeno.

### Referencias del anexo (APA 7, breve)

Efron, B., y Tibshirani, R. J. (1993). *An introduction to the bootstrap*.
Chapman & Hall.

Kline, R. B. (2016). *Principles and practice of structural equation modeling*
(4.ª ed.). Guilford.

Norris, J. R. (1997). *Markov chains*. Cambridge University Press.

Pearl, J. (2009). *Causality: Models, reasoning, and inference* (2.ª ed.).
Cambridge University Press.

Ragin, C. C. (1987). *The comparative method*. University of California Press.
(2008). *Redesigning social inquiry*. University of Chicago Press.

Spearman, C. (1904). The proof and measurement of association between two
things. *American Journal of Psychology, 15*(1), 72–101.

Wasserman, S., y Faust, K. (1994). *Social network analysis*. Cambridge
University Press.

Wright, S. (1921). Correlation and causation. *Journal of Agricultural Research,
20*(7), 557–585.
