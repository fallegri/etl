# Diagrama de Secuencias: Analizador ETL (Metodología PRISM)

A continuación, se detalla el diagrama de secuencia principal de los procesos algorítmicos transaccionales del proyecto. Este diagrama modela el happy-path (ruta feliz) y el cruce entre módulos tras la inserción de un archivo XLSX o CSV por parte del operario directo.

## Flujo Lógico Central 

El análisis fluye desde que se otorga el input, pasa por el transpilador intermedio (SheetJS/PapaParse), hasta el módulo heurístico de _insights_ que devuelve resultados en el DOM.

```mermaid
sequenceDiagram
    autonumber
    
    actor Usuario
    participant UI as DOM Interfaz de Usuario
    participant CoreApp as Core Engine (app.js)
    participant Parser as Lector Externo (SheetJS / PapaParse)
    participant PRISMEngine as Motor de Reglas PRISM
    participant Visuals as Visualizador (Chart.js)

    %% Inicio del File Input
    Usuario->>UI: Arrastra o selecciona archivo (.xlsx / .csv)
    UI->>CoreApp: handleFileSelect(file)
    
    %% Chequeo Pre Inicial y derivación
    CoreApp->>CoreApp: Valida MIME y Extensión
    
    alt Es un archivo CSV
        CoreApp->>Parser: Llama a PapaParse.parse()
        Parser-->>CoreApp: Retorna JSON (Filas sin Null vacíos combinados)
    else Es un archivo Excel (XLSX)
        CoreApp->>Parser: Invoca FileReader(ArrayBuffer) => XLSX.read()
        Parser-->>CoreApp: Carga del Workbook en memoria
        
        alt Libro con Múltiples Hojas (>1)
            CoreApp-->>UI: Despliega "Sheet-Selector-Modal"
            Usuario->>UI: Pincha checkboxes interactivos y Confirma
            UI->>CoreApp: Pasa [Arreglo de Hojas combinadas]
        end
        CoreApp->>Parser: Pide conversor a objeto matricial (sheet_to_json)
        Parser-->>CoreApp: Retorna JSON estructurado (Headers unificados)
    end

    %% Entrada en Motor Principal
    CoreApp->>PRISMEngine: analyzeData(ArregloDataParsed)
    
    %% Bucle Analítico Iterativo
    loop Por cada Columna C encontrada en los headers
        PRISMEngine->>PRISMEngine: analyzeColumn()
        PRISMEngine->>PRISMEngine: inferDataType() -> Mide Dominancia (Threshold 0.8)
        
        alt Tipo Inferido = Numérico
            PRISMEngine->>PRISMEngine: Calcula Medias, Mínimos Máximos.
            PRISMEngine->>PRISMEngine: Detección Intercuartilar (Outliers) IQR
        else Otros Tipos (Texto, Booleano, Fecha)
            PRISMEngine->>PRISMEngine: Calcula distribuciones por Categoría
        end
    end

    %% Aplicación final de Metodología Analítica Documental (PRISM)
    PRISMEngine->>PRISMEngine: generateETLSuggestions()
    PRISMEngine-->>CoreApp: Retorna Object{AnalysisRuntimeState} (Errores, Sugerencias, Tarjetas)
    
    %% Salida Vectorial Gráfica e Impresión Final
    CoreApp->>UI: renderSummary(), renderDataPreview()
    CoreApp->>Visuals: Invoca instancias globales de Chart.js
    Visuals-->>UI: Inyecta visualizaciones Pie / Donuts
    
    %% Chat Bot
    Note over Usuario, UI: El flujo termina aquí. Empieza interaccionalidad nativa: Asistente Chat.
    UI-->>Usuario: Despliega Dashboard Completado y Muestra Botones de Chat.

    Usuario->>UI: Solicita Promedio de Campo "X" mediante Asistente Q&A
    UI->>CoreApp: handleQuestion(InputText)
    CoreApp->>CoreApp: Busca métrica ya parseada (No reprocesa archivo)
    CoreApp-->>UI: Devuelve String con la respuesta inferida
    UI-->>Usuario: Muestra caja conversacional contestada al Operador
```

## Resumen del Flowchart Logístico

1. **Lectura Base**: La captura del I/O transaccional corre de forma delegada para asegurar formatos compatibles hacia formato JSON.
2. **Modal Excel**: Los archivos Excel pesados detienen el flujo solicitando re-confirmación manual que previene descompensaciones de la UI.
3. **Core Bucle O(M*N)**: Las métricas principales intercuartiles ($IQR$), promedios y *Standard Deviations* se ejecutan sincrónicamente para evitar colapso asincrónico.
4. **Despliegue UI Post-Memoria (In-Memory render)**: Tan pronto como es calculada, la matriz interviene el lienzo (`canvas`) pasándole los parámetros numéricos a Chart.js, logrando un dashboard inmediato sin *Loading Spiners* por petición de red externa.
