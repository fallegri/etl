# Historias de Usuario: Analizador ETL PRISM

Este documento recoge las Historias de Usuario principales (segmentadas por Épicas) que definen las características y el valor entregable de la aplicación.

## Épica 1: Entrada y Selección de Archivos de Datos
Como analista de datos, quiero poder ingresar mis documentos crudos a la herramienta con facilidad para visualizarlos de manera interactiva sin usar código de por medio.

### HU-1.01: Subida de archivos mediante Drag & Drop
**Como** usuario,
**Quiero** poder arrastrar y soltar un archivo `.xlsx` o `.csv` en la plataforma,
**Para** cargarlo rápidamente sin tener que buscarlo a través de menús del sistema.

**Criterios de Aceptación:**
- Debe existir un "Upload Zone" visible e intuitiva.
- El área debe cambiar de color/animarse al pasar un archivo válido por encima.
- Tras soltarlo, el sistema debe inferir si es `.xlsx` o `.csv` e iniciar la carga local en la memoria de la aplicación.

### HU-1.02: Ingreso de documentos mediante selector del navegador
**Como** usuario desde pantallas no táctiles o buscando precisión manual,
**Quiero** hacer clic en el área principal y elegir archivos del disco,
**Para** poder subirlos aunque el gestor de Drag & Drop me resulte inaccesible en el momento.

### HU-1.03: Gestión de múltiples hojas por Excel
**Como** usuario con gran volumen de datos,
**Quiero** poder ver un modal con las pestañas internas de un `.xlsx` cuando subo un libro multilibro,
**Para** decidir si deseo procesar una sola pestaña específica o cruzar la información de múltiples tablas combinadas.

---

## Épica 2: Perfilado de Datos y Motor ETL PRISM
Como ingeniero de datos, quiero obtener un resumen técnico instantáneo validado bajo la metodología PRISM, sin tener que limpiar a mano el dataset previamente.

### HU-2.01: Detección estandarizada de tipos de datos
**Como** usuario analítico,
**Quiero** que el sistema infiera automáticamente si una columna es de tipo numérica, categórica, de fecha, booleana o mixta,
**Para** saber si necesito hacer conversiones posteriores o si la estructura está sana.

**Criterios de Aceptación:**
- Las columnas deben evaluar al menos el 80% de sus valores no nulos para deducir el tipo dominante.
- Debe existir un estado `mixed` alertando discrepancias.

### HU-2.02: Sugerencias ETL (Limpieza basada en PRISM)
**Como** experto en análisis de calidad de datos,
**Quiero** que el sistema genere tarjetas con sugerencias orientativas (con grados de severidad "Alta", "Media" y "Baja"),
**Para** tomar decisiones sobre valores faltantes, duplicados u outliers detectados matemáticamente.

**Criterios de Aceptación:**
- Se deben alertar con nivel "Alto" los valores nulos mayores al 50%.
- Deben reportarse la cantidad exacta de "Filas Gemelas" (*Duplicate Detection*).
- El sistema debe avisar cuándo una columna podría ser ignorada analíticamente al tener +95% de unicidad (*Identificadores Únicos*).

### HU-2.03: Detección estadística de Outliers
**Como** analista estadístico,
**Quiero** que la aplicación identifique los valores fuera de rango ("Atípicos" u "Outliers") en los campos numéricos mediante el Método IQR,
**Para** saber cuáles muestras extremas distorsionan las medias sin graficar curva gausiana formal.

---

## Épica 3: Exploración Visual interactiva (Visual Analytics)
Como usuario de negocios, quiero obtener gráficos representativos directos que me destaquen insights sin tener que usar código Python, BI o macros complejas de MS.

### HU-3.01: Panel de Resumen General (Highlights)
**Como** gerente de producto,
**Quiero** observar indicadores maestros que resuman completitud (% total), total de filas, columnas procesadas y calidad percibida,
**Para** tener un mapeo mental instantáneo del peso de mi informe.

### HU-3.02: Renderizado Interactivo de Gráficos (Canvas)
**Como** espectador visual,
**Quiero** gráficos interactivos de dona para la "Completitud" y representaciones de torta para "Tipologías",
**Para** dimensionar el espacio sin lectura bruta.

### HU-3.03: Tabla de Muestreo de Datos (Raw data Sample)
**Como** analista técnico,
**Quiero** que se reescriba en formato tabla (Grid) las primeras 10 filas de mi archivo,
**Para** auditar rápidamente con visión periférica la fidelidad de la transposición del CSV original antes del análisis profundo.

---

## Épica 4: Asistente Conversacional en Memoria 
Como operador general resolviendo inquietudes concretas, quiero hacerle preguntas contextuales al sistema que me resuelvan dudas en segundos, simulando una consulta SQL natural.

### HU-4.01: Preguntas y respuestas Q&A Interactivo
**Como** usuario con dudas estadísticas concretas,
**Quiero** usar un bot transaccional para formular preguntas de formato textual sobre los valores analizados (ej. "¿Cuáles son los promedios?"),
**Para** no tener que buscar entre cientos de columnas y tarjetas manualmente la información concreta que requiere mi superior.

**Criterios:**
- Existencia visual de Chat e *Input*.
- Bot transaccional de respuestas inmediatas.
