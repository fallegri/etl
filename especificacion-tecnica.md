# Especificación Técnica: Analizador ETL (Metodología PRISM)

## 1. Arquitectura y Persistencia
El aplicativo se compone en su integridad bajo un esquema **Client-Side SPA** (Single Page Application sin router dinámico). Todas las operativas de subida, transformación, analítica de memoria e inferencia de tipos ocurren sobre la marcha usando la API de lectura de archivos y la memoria del navegador. Ningún segmento de procesamiento de la capa de datos es comisionado o guardado físicamente en bases de datos externas o componentes de servidor; asegurando rendimiento sin lag de red y cumplimiento con la protección de datos transitorios. 

## 2. Flujo Lógico de Generación

1. **Recepción I/O**: Intervención local a través del elemento `File-Input` o eventos `Drag & Drop`.
2. **Transformación de Instancia**:
   - Al tratarse de estructuras `.csv`: `PapaParse` parsea texto plano directamente en un JSON bidimensional.
   - En el caso binario `.xlsx`: `XLSX.read` mapea el binario hacia estructuras _workbook_. Luego se usa `XLSX.utils.sheet_to_json` para lograr universalidad comparativa tipo matriz.
3. **Análisis por Lotes Interfuncionales (Core Engine)**:
   - Se barre cada una de las columnas iterativamente.
   - Conteo de no nulos, detección de porcentaje de faltantes, mapeamiento cruzado de duplicados directos (`JSON.stringify()` sobre _Arrays_), y recálculos únicos (`Set`).
4. **Motor Inferencial (Reglas PRISM)**: 
   - A través del objeto global pre-llenado, diversas funciones empaquetan conclusiones basándose en umbrales de advertencia predeterminados (como porcentajes por categoría).
5. **DOM Manipulation y Despliegue Visual**: Confección e inyección en línea usando los arreglos obtenidos y gráficos canvas instanciados por el Engine de _Chart.js_.

## 3. Esquema Centralizado de Datos (JSON Abstraction)

El objeto de estado fundamental tras la carga cuenta con una forma similar a la siguiente jerarquía abstracta:

```javascript
AnalysisRuntimeState = {
  summary: {
    totalRows: number,         // Filas capturadas
    totalColumns: number,      // Encabezados totales
    completeness: number,      // % Densidad de celdas resueltas
    duplicateRows: number      // Totalidad de filas clonadas (Igual hash)
  },
  columns: [
    {
      name: string,
      type: "numeric" | "date" | "boolean" | "text" | "mixed", 
      missingCount: number,
      missingPercentage: number,
      uniqueCount: number,
      duplicateCount: number,
      outliers: [...T],        // Array del grupo si aplica
      stats: {                 // Distribución (mean, min, max, stdDev)
         ...
      }
    }
  ],
  suggestions: [ ...Object ]   // Reglas activadas y su prioridad
}
```

## 4. Implementación PRISM Evaluables

Durante la construcción del reporte aplicativo, la base de código asume los siguientes compromisos programáticos de filtrado de acuerdo a PRISM:
- **Limites de Faltantes**: Las variables con un vacío numérico sobre los límites > 50% obtienen sugerencias de exclusión o transformación extrema (**Prioridad ALTA**). Las celdas en el umbral 10%-50% sugieren estrategias de inferencia central (media/mediana) (**Prioridad MEDIA**).
- **Inferencia de Tipajes**: Funciona midiendo los tipos primarios. Si los registros válidos de un tipo dominan el > 80% (o un `threshold` paramétrico) de la columna, se estipula un tipo explícito.
- **Filtrado de Outliers Numéricos**: Utiliza rangos matemáticos estándar sobre la diferencia intercuartil (`1.5 * IQR`) comparando variables con Q1 y Q3.
- **Índices de Categoría / Standard**: Reconoce a vectores de tipo texto entre más de `1` a menos de `10` valores únicos como potenciales etiquetas estandarizables.
- **Riesgo Identificacional (Primary Keys)**: Detecta índices sintéticos o cadenas de huella cuando alcanzan > 95% de unicidad por fila. Su valor analítico será sugerido como muy bajo.

## 5. Rendimiento General
La optimización central estriba su comportamiento total al ser una solución in-memory de una sola pasada. Dado que ocurre de forma secuencial y atómica en el UI-Thread tras un archivo local, su big O final está representado teóricamente en formato polinómico optimista de $O(M \times N)$ siendo $M$ cada columna y $N$ las filas iterables del total importado. Esto garantiza cargas rápidas sobre archivos menores a centenas de mega octetos.
