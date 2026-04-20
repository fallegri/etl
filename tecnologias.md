# Referencias de Arquitectura y Tecnologías: Analizador ETL PRISM

Este marco describe a un nivel abstracto los paquetes y tecnologías del ecosistema moderno incorporados sin entornos de servidor que forman el proyecto. 

## Referencias Generales y Especificaciones

### Motor UI Principal
- **HTML5 (DOM)**: Estructura descriptiva jerárquica con metadatos contextuales y división de etiquetas base.
- **CSS3 Moderno**: Implementa estilos mediante *CSS Custom Properties*, tipografías vectoriales unificadas, y *Responsive Design* adaptativo usando sentencias abstractas `@media`. Embelosado interactivo y paleta con animaciones controladas `@keyframes`.

### Core Logic Base
- **Vanilla JavaScript**: Lógica imperativa completa que enlaza Event Listeners globales, captura eventos por manipulación, manipulación iterativa, cálculo estocástico intercuartílico elemental y alteración dinámica del DOM de cliente sin intermediaciones de render.

### Librerías Externas
El uso de dependencias fue acotado con el modelo de invocación a través de red CDN unificada a fin de no abultar el peso del disco raíz con entornos virtuales innecesarios (*No Require NPM/Node Modules*).
- **SheetJS (XLSX)** (CDN: `npm/xlsx-latest`): Carga del estándar Open XML y archivos binarios heredados para conversión universal en Arrays mapeados de JavaScript.
- **PapaParse** (CDN: `npm/papaparse@5.4.1`): Manejador estándar con delimitadores para tablas ligeras *.csv*, filtrado iterativo y remoción de blancos.
- **Chart.js** (CDN: `chart.js@4.4.0`): Manipulación analítica para convertir los resultados numéricos de las inferencias (cardinalidad y distribución) a gráficas de dona, _pie_ y barras generadas usando `<canvas>`.
- **Tipografías Externas**: Utilización de *Inter* vectorial obtenida globalmente desde Google Fonts API.

## Detalles Metodológicos (PRISM Framework)

El estándar aplicado durante la algoritmia del analizador cubre metodologías consolidadas en base PRISM (*Planning, Reviewing, Implementation, Standardization, Maintenance*), aplicado aquí de forma heurística para:
- **Data Profiling**: Diagnóstico porcentual iterativo del contenido, cardinalidad de set de datos y umbrales de vacíos numéricos en las matrices.
- **Detección Funcional de Anomalías**: Uso del concepto genérico _IQR_ (Interquartile Range) para perfilar diferencias anómalas a extremos entre distribuciones pre-ordenadas sin pre-conocimiento de dominio.
- **Reglas Típicas Funcionales (Quality Rules)**: Extracción directa de recomendaciones y flujos para advertencia humana directa en la validación transitoria.
