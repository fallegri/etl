# Plan de Pruebas de Calidad (QA Testing Scripts)

Este documento detalla los Casos de Prueba (Test Cases) destinados a validar funcionalmente las Historias de Usuario principales del **Analizador ETL (Metodología PRISM)**.

## Módulo 1: Entrada y Carga de Archivos (Upload)

### TC-1.1: Subida exitosa de archivo CSV por arrastre (Drag & Drop)
* **Precondición:** El usuario tiene abierto `index.html` en un navegador soportado y posee un archivo `test.csv` válido.
* **Pasos:**
  1. Arrastrar el archivo `test.csv` sobre la zona "Upload Zone".
  2. Verificar que el contorno cambie a diseño *drag-over*.
  3. Soltar el archivo.
* **Resultado Esperado:** El sistema debe ocultar la zona de carga y mostrar inmediatamente el panel "Resumen General" y la tabla con los datos importados. No debe existir recarga de la página web.

### TC-1.2: Modal de selección para archivos .xlsx con múltiples hojas
* **Precondición:** El usuario posee un archivo Excel con al menos dos hojas de cálculo diferentes.
* **Pasos:**
  1. Seleccionar el archivo mediante un click en el Input file del sistema.
  2. Elegir el libro `.xlsx` y presionar "Abrir".
* **Resultado Esperado:** Debe desplegarse el modal interactivo mostrando los nombres de las diferentes hojas. Al seleccionar de forma combinada o individual, y pulsar "Confirman", el panel de métricas debe actualizar el número de filas correctamente sin romper en errores de consola.

### TC-1.3: Prevención de formatos inválidos
* **Precondición:** El usuario tiene una imagen, `.pdf` o archivo corrupto de texto.
* **Pasos:**
  1. Intentar cargar un archivo con extensión `.json`, `.pdf`, o `.png` a través del selector click o zona modal.
* **Resultado Esperado:** Saltará una Alerta nativa (Alert/SweetAlert) indicando formato inválido ("Por favor, seleccione un archivo Excel/CSV"). El sistema de perfiles o gráficas no intentará ser renderizado salvaguardando contra *Crashes* masivos.

---

## Módulo 2: Motor Angular PRISM (Reglas y Perfilado)

### TC-2.1: Inferencia correcta de tipología de Columna
* **Precondición:** Dataset subido que incluye columna "Edades" (Números enteros), "Nombres" (Texto puro) y "Suscrito" (Yes/No/1/0).
* **Pasos:**
  1. Verificar el panel "Análisis de Columnas".
  2. Comprobar la clase identificadora en las cajetillas visuales.
* **Resultado Esperado:** 
  - La columna `Edades` marcará en la chapa `NUMERIC`.
  - La columna `Suscrito` asumirá formato `BOOLEAN`.
  - La columna `Nombres` marcará como `TEXT`.

### TC-2.2: Generación correcta de Prioridad de Reglas (Valores Faltantes)
* **Precondición:** Se sube un archivo que exprofesamente tiene una columna (ej. "Teléfonos_Opcionales") donde más del 50% de las celdas se encuentran vacías.
* **Pasos:**
  1. Ir directamente a la tabla "Sugerencias ETL (Metodología PRISM)".
* **Resultado Esperado:** Aparece una tarjeta de color ROJO/ERROR o listada como "Prioridad Alta", indicando la alta tasa de nulos referenciando específicamente la columna fallida y sugiriendo la imputación o eliminación de la misma. 

### TC-2.3: Detección estricta de Filas Duplicadas
* **Precondición:** El Dataset subido cuenta con exactamente 3 filas donde la totalidad de sus campos son iterativamente idénticos en índice.
* **Pasos:**
  1. Revisar "Resumen General".
  2. Revisar "Sugerencias ETL".
* **Resultado Esperado:** La tarjeta de resumen numérico expondrá que existen un x-número (ej. 3) redundancias de filas, y lanzará una sugerencia de Prioridad ALTA por duplicidad.

---

## Módulo 3: Visuales y Entorno Gráfico (Charts)

### TC-3.1: Instanciación sin fallos de la librería Chart.js
* **Precondición:** El documento acaba de ser interpretado, las alertas superadas.
* **Pasos:**
  1. Enfocar a la vista `insights-container / Estadisitcas destacadas`.
* **Resultado Esperado:** Los `<canvas>` insertan correctamente y renderizan un Pie Chart (Distribución de datos puros) y el gráfico de barras (Completitid), mostrando _tooltips_ interactivos al pasar el puntero sobre los bloques dibujados.

---

## Módulo 4: Chatbot Transaccional Integrado

### TC-4.1: Respuestas del sistema basadas en contexto procesado
* **Precondición:** El excel cargado se refiere a datos poblacionales. Posee la columna "Ingresos Mensuales".
* **Pasos:**
  1. Desplazarse al panel más bajo de la web (Conversación y Dudas).
  2. Introducir string en input: "¿Cuál es el promedio de los Ingresos Mensuales?".
  3. Presionar Enviar o la tecla `Enter`.
* **Resultado Esperado:** Tras una microanimación (o directamente de ser rápido), surge una burbuja desde el asistente robot informando el "Mean" (Media/Promedio) de la columna referenciada. El sistema no recarga la página, es reactivo y preserva historia del chat mediante nodos DOM.
