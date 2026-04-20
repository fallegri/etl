# Analizador ETL con Metodología PRISM

Una aplicación web frontend que permite a los usuarios cargar archivos Excel o CSV, analizarlos de forma segura en el navegador sin necesidad de enviar datos a un servidor externo, y obtener sugerencias de limpieza (ETL) basadas rigurosamente en la metodología analítica PRISM.

## 🚀 Características Principales

1. **Carga Local de Archivos**: Soporta extensiones `.xlsx` y `.csv`. El procesamiento ocurre 100% en el lado del cliente gracias a librerías especializadas como `SheetJS` y `PapaParse`.
2. **Perfilado de Datos (Data Profiling)**: Determina automáticamente tipos de datos (Numérico, Texto, Fecha, Booleano, Mixto), cardinalidad, valores faltantes, y unicidad.
3. **Calidad de Datos (Quality Rules)**: Detecta anomalías funcionales como filas totalmente duplicadas y tipos de datos heterogéneos dentro de una misma columna.
4. **Detección de Valores Atípicos**: Identifica _outliers_ utilizando mediciones estadísticas como el método de Rango Intercuartílico (IQR).
5. **Sugerencias y Reglas de Limpieza ETL**: Muestra recomendaciones útiles y priorizadas en torno a la estandarización y transformación de datos, basadas en los principios metodológicos de PRISM.
6. **Integración Conversacional (Q&A)**: Interfaz de chat interactivo que le permite a los usuarios hacer preguntas acerca del perfil de los datos (promedios, cuentas y distribuciones).

## 🛠️ Stack Tecnológico Utilizado

- **HTML5 & CSS3**: Utilizado para estructurar y modelar un diseño moderno (Soporte dark-mode dinámico, efectos de _glassmorphism_ y variaciones tipográficas refinadas).
- **Vanilla JavaScript**: Toda la lógica central de parseo de datos estadísticos fue desarrollada modularmente en JS sin depender de un framework general como React o Angular.
- **Librerías de Terceros Adicionales**:
  - [SheetJS](https://sheetjs.com/): Parseo de formato y modelado de celdas para binarios en formato Excel.
  - [PapaParse](https://www.papaparse.com/): Manipulación de archivos de valores separados por comas.
  - [Chart.js](https://www.chartjs.org/): Librería especializada para crear gráficos vectorizados y representaciones visuales estadísticas.

## 🗂️ Estructura del Proyecto

```text
/
├── index.html       # Interfaz gráfica y vistas estructurales
├── style.css        # Sistema de colores, variables y _media queries_ de la app
├── app.js           # Lógica algorítmica para el modelado matemático, validación PRISM y render HTML interactivo
└── README.md        # Documentación de alto nivel del proyecto
```

## 📝 Guía de Uso Rápido

1. Simplemente abre el archivo `index.html` en el navegador web moderno de tu preferencia (Chrome, Edge, Firefox, Safari).
2. Usa el panel de **Arrastra tu archivo aquí** para cargar un set de datos `.xlsx` o `.csv`.
3. Si subes un Excel con varias hojas de cálculo (Sheets), saltará una pantalla modal para permitirte cruzar o descartar tablas combinadas.
4. Desplázate hacia abajo para ver el resumen ejecutivo, gráficos interactivos de distribución de _records_ y la visualización tabular en crudo.
5. Acciona el módulo **Sugerencias ETL** al final del panel para leer los problemas encontrados durante el chequeo estático y evalúa las recomendaciones PRISM para mejorar tus datos.
