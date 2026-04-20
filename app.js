// ============================================
// Excel Data Analysis - PRISM ETL Methodology
// Core Application Logic
// ============================================

// Global state
let currentData = null;
let currentAnalysis = null;
let currentWorkbook = null;
let chartInstances = {};

// ============================================
// Initialization
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    initializeUploadZone();
    initializeQASystem();
});

// ============================================
// File Upload Handlers
// ============================================
function initializeUploadZone() {
    const uploadZone = document.getElementById('upload-zone');
    const fileInput = document.getElementById('file-input');

    // Click to upload
    uploadZone.addEventListener('click', () => {
        fileInput.click();
    });

    // File selection
    fileInput.addEventListener('change', (e) => {
        handleFileSelect(e.target.files[0]);
    });

    // Drag and drop
    uploadZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadZone.classList.add('drag-over');
    });

    uploadZone.addEventListener('dragleave', () => {
        uploadZone.classList.remove('drag-over');
    });

    uploadZone.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadZone.classList.remove('drag-over');
        const file = e.dataTransfer.files[0];
        handleFileSelect(file);
    });
}

function handleFileSelect(file) {
    if (!file) return;

    // Validate file type
    const isXLSX = file.name.endsWith('.xlsx');
    const isCSV = file.name.endsWith('.csv');

    if (!isXLSX && !isCSV) {
        alert('Por favor, seleccione un archivo Excel (.xlsx) o CSV (.csv)');
        return;
    }

    // Read and process file
    const reader = new FileReader();
    reader.onload = (e) => {
        if (isCSV) {
            processCSVFile(e.target.result);
        } else {
            processExcelFile(e.target.result);
        }
    };

    if (isCSV) {
        reader.readAsText(file);
    } else {
        reader.readAsArrayBuffer(file);
    }
}

// ============================================
// Excel File Processing
// ============================================
function processExcelFile(data) {
    try {
        // Parse Excel file using SheetJS
        const workbook = XLSX.read(data, { type: 'array' });
        currentWorkbook = workbook;

        // Check if multiple sheets exist
        if (workbook.SheetNames.length > 1) {
            showSheetSelector(workbook.SheetNames);
        } else {
            // Process single sheet
            processSheet(workbook, workbook.SheetNames[0]);
        }

    } catch (error) {
        console.error('Error processing Excel file:', error);
        alert('Error al procesar el archivo Excel. Por favor, intente con otro archivo.');
    }
}

// ============================================
// CSV File Processing
// ============================================
function processCSVFile(csvText) {
    try {
        // Parse CSV using PapaParse
        Papa.parse(csvText, {
            complete: (results) => {
                if (results.data.length === 0) {
                    alert('El archivo CSV está vacío');
                    return;
                }

                // Filter out empty rows
                const filteredData = results.data.filter(row =>
                    row.some(cell => cell !== null && cell !== undefined && cell !== '')
                );

                if (filteredData.length === 0) {
                    alert('El archivo CSV no contiene datos válidos');
                    return;
                }

                // Store data
                currentData = parseDataWithHeaders(filteredData);

                // Perform analysis
                currentAnalysis = analyzeData(currentData);

                // Display results
                displayResults();
            },
            error: (error) => {
                console.error('Error parsing CSV:', error);
                alert('Error al procesar el archivo CSV. Verifique que el formato sea correcto.');
            }
        });

    } catch (error) {
        console.error('Error processing CSV file:', error);
        alert('Error al procesar el archivo CSV. Por favor, intente con otro archivo.');
    }
}

// ============================================
// Sheet Selection
// ============================================
function showSheetSelector(sheetNames) {
    const modal = document.getElementById('sheet-selector-modal');
    const sheetList = document.getElementById('sheet-list');

    // Clear previous content
    sheetList.innerHTML = '';

    // Create checkboxes for each sheet
    sheetNames.forEach((name, index) => {
        const label = document.createElement('label');
        label.className = 'sheet-item';
        label.innerHTML = `
            <input type="checkbox" class="sheet-checkbox" value="${name}" ${index === 0 ? 'checked' : ''}>
            <span class="sheet-name">📄 ${name}</span>
        `;
        sheetList.appendChild(label);
    });

    // Show modal
    modal.classList.add('active');

    // Setup event listeners
    const confirmBtn = document.getElementById('confirm-sheets-btn');
    const cancelBtn = document.getElementById('cancel-sheets-btn');
    const closeBtn = document.getElementById('modal-close-btn');

    const closeModal = () => {
        modal.classList.remove('active');
    };

    const handleConfirm = () => {
        const selectedSheets = Array.from(document.querySelectorAll('.sheet-checkbox:checked'))
            .map(cb => cb.value);

        if (selectedSheets.length === 0) {
            alert('Por favor, seleccione al menos una hoja');
            return;
        }

        closeModal();

        // Process selected sheets (combine them)
        if (selectedSheets.length === 1) {
            processSheet(currentWorkbook, selectedSheets[0]);
        } else {
            processMultipleSheets(currentWorkbook, selectedSheets);
        }
    };

    // Remove old listeners and add new ones
    const newConfirmBtn = confirmBtn.cloneNode(true);
    const newCancelBtn = cancelBtn.cloneNode(true);
    const newCloseBtn = closeBtn.cloneNode(true);

    confirmBtn.parentNode.replaceChild(newConfirmBtn, confirmBtn);
    cancelBtn.parentNode.replaceChild(newCancelBtn, cancelBtn);
    closeBtn.parentNode.replaceChild(newCloseBtn, closeBtn);

    newConfirmBtn.addEventListener('click', handleConfirm);
    newCancelBtn.addEventListener('click', closeModal);
    newCloseBtn.addEventListener('click', closeModal);
}

function processSheet(workbook, sheetName) {
    const worksheet = workbook.Sheets[sheetName];

    // Convert to JSON
    const jsonData = XLSX.utils.sheet_to_json(worksheet, {
        header: 1,
        defval: null,
        raw: false
    });

    if (jsonData.length === 0) {
        alert('La hoja seleccionada está vacía');
        return;
    }

    // Store data
    currentData = parseDataWithHeaders(jsonData);
    currentData.sheetName = sheetName;

    // Perform analysis
    currentAnalysis = analyzeData(currentData);

    // Display results
    displayResults();
}

function processMultipleSheets(workbook, sheetNames) {
    try {
        let combinedData = null;

        sheetNames.forEach((sheetName, index) => {
            const worksheet = workbook.Sheets[sheetName];
            const jsonData = XLSX.utils.sheet_to_json(worksheet, {
                header: 1,
                defval: null,
                raw: false
            });

            if (jsonData.length === 0) return;

            if (index === 0) {
                // First sheet - use as base
                combinedData = {
                    headers: jsonData[0],
                    rows: jsonData.slice(1)
                };
            } else {
                // Subsequent sheets - append rows (assuming same headers)
                const rows = jsonData.slice(1);
                combinedData.rows = combinedData.rows.concat(rows);
            }
        });

        if (!combinedData || combinedData.rows.length === 0) {
            alert('No se encontraron datos en las hojas seleccionadas');
            return;
        }

        combinedData.columnCount = combinedData.headers.length;
        combinedData.rowCount = combinedData.rows.length;
        combinedData.sheetName = `${sheetNames.length} hojas combinadas`;

        currentData = combinedData;
        currentAnalysis = analyzeData(currentData);
        displayResults();

    } catch (error) {
        console.error('Error combining sheets:', error);
        alert('Error al combinar las hojas. Asegúrese de que tengan la misma estructura.');
    }
}

function parseDataWithHeaders(jsonData) {
    const headers = jsonData[0];
    const rows = jsonData.slice(1);

    return {
        headers: headers,
        rows: rows,
        columnCount: headers.length,
        rowCount: rows.length
    };
}

// ============================================
// Data Analysis Engine (PRISM Methodology)
// ============================================
function analyzeData(data) {
    const analysis = {
        summary: {
            totalRows: data.rowCount,
            totalColumns: data.columnCount,
            completeness: 0,
            duplicateRows: 0
        },
        columns: [],
        suggestions: []
    };

    // Analyze each column
    data.headers.forEach((header, colIndex) => {
        const columnData = data.rows.map(row => row[colIndex]);
        const columnAnalysis = analyzeColumn(header, columnData, colIndex);
        analysis.columns.push(columnAnalysis);
    });

    // Detect duplicate rows
    analysis.summary.duplicateRows = detectDuplicateRows(data.rows);

    // Calculate overall completeness
    const totalCells = data.rowCount * data.columnCount;
    const emptyCells = analysis.columns.reduce((sum, col) => sum + col.missingCount, 0);
    analysis.summary.completeness = ((totalCells - emptyCells) / totalCells * 100).toFixed(2);

    // Generate ETL suggestions based on PRISM methodology
    analysis.suggestions = generateETLSuggestions(analysis, data);

    return analysis;
}

function analyzeColumn(name, values, index) {
    const analysis = {
        name: name || `Column_${index + 1}`,
        index: index,
        type: 'unknown',
        totalValues: values.length,
        missingCount: 0,
        missingPercentage: 0,
        uniqueCount: 0,
        duplicateCount: 0,
        outliers: [],
        sampleValues: [],
        stats: {}
    };

    // Count missing values
    const nonNullValues = values.filter(v => v !== null && v !== undefined && v !== '');
    analysis.missingCount = values.length - nonNullValues.length;
    analysis.missingPercentage = (analysis.missingCount / values.length * 100).toFixed(2);

    // Get unique values
    const uniqueValues = new Set(nonNullValues);
    analysis.uniqueCount = uniqueValues.size;
    analysis.duplicateCount = nonNullValues.length - uniqueValues.size;

    // Infer data type
    analysis.type = inferDataType(nonNullValues);

    // Type-specific analysis
    if (analysis.type === 'numeric') {
        analysis.stats = calculateNumericStats(nonNullValues);
        analysis.outliers = detectOutliers(nonNullValues);
    } else if (analysis.type === 'date') {
        analysis.stats = calculateDateStats(nonNullValues);
    } else if (analysis.type === 'text') {
        analysis.stats = calculateTextStats(nonNullValues);
    }

    // Sample values (first 5 unique)
    analysis.sampleValues = Array.from(uniqueValues).slice(0, 5);

    return analysis;
}

// ============================================
// Type Inference
// ============================================
function inferDataType(values) {
    if (values.length === 0) return 'empty';

    let numericCount = 0;
    let dateCount = 0;
    let booleanCount = 0;
    let textCount = 0;

    values.forEach(value => {
        const strValue = String(value).trim();

        // Check if numeric
        if (!isNaN(strValue) && strValue !== '') {
            numericCount++;
        }
        // Check if boolean
        else if (['true', 'false', 'yes', 'no', 'si', 'sí', '1', '0'].includes(strValue.toLowerCase())) {
            booleanCount++;
        }
        // Check if date
        else if (isDateString(strValue)) {
            dateCount++;
        }
        // Otherwise text
        else {
            textCount++;
        }
    });

    const total = values.length;
    const threshold = 0.8; // 80% threshold for type determination

    if (numericCount / total >= threshold) return 'numeric';
    if (dateCount / total >= threshold) return 'date';
    if (booleanCount / total >= threshold) return 'boolean';
    if (textCount / total >= threshold) return 'text';

    return 'mixed';
}

function isDateString(str) {
    // Common date patterns
    const datePatterns = [
        /^\d{4}-\d{2}-\d{2}$/,  // YYYY-MM-DD
        /^\d{2}\/\d{2}\/\d{4}$/, // DD/MM/YYYY or MM/DD/YYYY
        /^\d{2}-\d{2}-\d{4}$/,   // DD-MM-YYYY
        /^\d{1,2}\/\d{1,2}\/\d{2,4}$/ // Flexible date
    ];

    if (datePatterns.some(pattern => pattern.test(str))) {
        const date = new Date(str);
        return !isNaN(date.getTime());
    }

    return false;
}

// ============================================
// Statistical Analysis
// ============================================
function calculateNumericStats(values) {
    const numbers = values.map(v => parseFloat(v)).filter(n => !isNaN(n));

    if (numbers.length === 0) return {};

    numbers.sort((a, b) => a - b);

    const sum = numbers.reduce((a, b) => a + b, 0);
    const mean = sum / numbers.length;
    const median = numbers[Math.floor(numbers.length / 2)];
    const min = numbers[0];
    const max = numbers[numbers.length - 1];

    // Standard deviation
    const squareDiffs = numbers.map(n => Math.pow(n - mean, 2));
    const avgSquareDiff = squareDiffs.reduce((a, b) => a + b, 0) / numbers.length;
    const stdDev = Math.sqrt(avgSquareDiff);

    return {
        min: min.toFixed(2),
        max: max.toFixed(2),
        mean: mean.toFixed(2),
        median: median.toFixed(2),
        stdDev: stdDev.toFixed(2)
    };
}

function calculateDateStats(values) {
    const dates = values.map(v => new Date(v)).filter(d => !isNaN(d.getTime()));

    if (dates.length === 0) return {};

    dates.sort((a, b) => a - b);

    return {
        earliest: dates[0].toISOString().split('T')[0],
        latest: dates[dates.length - 1].toISOString().split('T')[0],
        range: `${dates.length} fechas`
    };
}

function calculateTextStats(values) {
    const lengths = values.map(v => String(v).length);
    const avgLength = lengths.reduce((a, b) => a + b, 0) / lengths.length;
    const minLength = Math.min(...lengths);
    const maxLength = Math.max(...lengths);

    return {
        avgLength: avgLength.toFixed(0),
        minLength: minLength,
        maxLength: maxLength
    };
}

// ============================================
// Outlier Detection (IQR Method)
// ============================================
function detectOutliers(values) {
    const numbers = values.map(v => parseFloat(v)).filter(n => !isNaN(n));

    if (numbers.length < 4) return [];

    numbers.sort((a, b) => a - b);

    const q1Index = Math.floor(numbers.length * 0.25);
    const q3Index = Math.floor(numbers.length * 0.75);

    const q1 = numbers[q1Index];
    const q3 = numbers[q3Index];
    const iqr = q3 - q1;

    const lowerBound = q1 - 1.5 * iqr;
    const upperBound = q3 + 1.5 * iqr;

    const outliers = numbers.filter(n => n < lowerBound || n > upperBound);

    return outliers.slice(0, 10); // Return max 10 outliers
}

// ============================================
// Duplicate Detection
// ============================================
function detectDuplicateRows(rows) {
    const rowStrings = rows.map(row => JSON.stringify(row));
    const uniqueRows = new Set(rowStrings);
    return rowStrings.length - uniqueRows.size;
}

// ============================================
// ETL Suggestions Generator (PRISM Methodology)
// ============================================
function generateETLSuggestions(analysis, data) {
    const suggestions = [];

    // 1. PRISM: Data Profiling - Missing Values
    analysis.columns.forEach(col => {
        if (col.missingPercentage > 50) {
            suggestions.push({
                priority: 'high',
                category: 'Valores Faltantes',
                column: col.name,
                icon: '⚠️',
                title: `Alta tasa de valores faltantes en "${col.name}"`,
                description: `La columna tiene ${col.missingPercentage}% de valores faltantes. Considere eliminar la columna o aplicar técnicas de imputación.`,
                action: 'Eliminar columna o aplicar imputación',
                prismPrinciple: 'Data Profiling & Quality Rules'
            });
        } else if (col.missingPercentage > 10 && col.missingPercentage <= 50) {
            suggestions.push({
                priority: 'medium',
                category: 'Valores Faltantes',
                column: col.name,
                icon: '⚡',
                title: `Valores faltantes en "${col.name}"`,
                description: `${col.missingPercentage}% de valores faltantes. Sugerencias: imputar con media/mediana (numérico), moda (categórico), o forward-fill (series temporales).`,
                action: 'Aplicar estrategia de imputación',
                prismPrinciple: 'Missing Value Handling'
            });
        }
    });

    // 2. PRISM: Duplicate Detection
    if (analysis.summary.duplicateRows > 0) {
        suggestions.push({
            priority: 'high',
            category: 'Duplicados',
            column: 'Todas',
            icon: '🔄',
            title: `${analysis.summary.duplicateRows} filas duplicadas detectadas`,
            description: `Se encontraron filas completamente duplicadas. Esto puede inflar métricas y distorsionar análisis.`,
            action: 'Eliminar filas duplicadas',
            prismPrinciple: 'Duplicate Detection'
        });
    }

    // 3. PRISM: Data Type Validation
    analysis.columns.forEach(col => {
        if (col.type === 'mixed') {
            suggestions.push({
                priority: 'high',
                category: 'Tipos de Datos',
                column: col.name,
                icon: '🔀',
                title: `Tipos de datos mixtos en "${col.name}"`,
                description: `La columna contiene múltiples tipos de datos. Esto puede causar errores en análisis posteriores.`,
                action: 'Estandarizar tipo de dato o separar en múltiples columnas',
                prismPrinciple: 'Data Validation & Integrity'
            });
        }
    });

    // 4. PRISM: Outlier Detection
    analysis.columns.forEach(col => {
        if (col.type === 'numeric' && col.outliers && col.outliers.length > 0) {
            suggestions.push({
                priority: 'medium',
                category: 'Valores Atípicos',
                column: col.name,
                icon: '📊',
                title: `${col.outliers.length} valores atípicos en "${col.name}"`,
                description: `Se detectaron outliers usando el método IQR. Valores: ${col.outliers.slice(0, 3).join(', ')}${col.outliers.length > 3 ? '...' : ''}`,
                action: 'Revisar y decidir: mantener, transformar o eliminar',
                prismPrinciple: 'Outlier Detection'
            });
        }
    });

    // 5. PRISM: Standardization - Low Cardinality
    analysis.columns.forEach(col => {
        if (col.type === 'text' && col.uniqueCount < 10 && col.uniqueCount > 1) {
            suggestions.push({
                priority: 'low',
                category: 'Estandarización',
                column: col.name,
                icon: '🏷️',
                title: `Columna categórica "${col.name}" puede ser estandarizada`,
                description: `Solo ${col.uniqueCount} valores únicos. Considere convertir a tipo categórico o aplicar codificación (one-hot, label encoding).`,
                action: 'Convertir a tipo categórico',
                prismPrinciple: 'Standardization'
            });
        }
    });

    // 6. PRISM: Data Quality - High Uniqueness (Potential ID)
    analysis.columns.forEach(col => {
        const uniquenessRatio = col.uniqueCount / col.totalValues;
        if (uniquenessRatio > 0.95 && col.type !== 'mixed') {
            suggestions.push({
                priority: 'low',
                category: 'Identificadores',
                column: col.name,
                icon: '🔑',
                title: `"${col.name}" parece ser un identificador único`,
                description: `${(uniquenessRatio * 100).toFixed(1)}% de valores únicos. Puede ser una clave primaria o ID que no aporta valor analítico.`,
                action: 'Considerar eliminar para análisis o usar como índice',
                prismPrinciple: 'Data Profiling'
            });
        }
    });

    // 7. PRISM: Completeness Check
    if (parseFloat(analysis.summary.completeness) < 70) {
        suggestions.push({
            priority: 'high',
            category: 'Calidad General',
            column: 'Todas',
            icon: '📉',
            title: `Baja completitud de datos (${analysis.summary.completeness}%)`,
            description: `El dataset tiene una completitud general baja. Esto puede afectar significativamente la calidad del análisis.`,
            action: 'Revisar fuente de datos y procesos de recolección',
            prismPrinciple: 'Data Quality Rules'
        });
    }

    // 8. PRISM: Documentation Suggestion
    suggestions.push({
        priority: 'low',
        category: 'Documentación',
        column: 'Todas',
        icon: '📝',
        title: 'Documentar proceso de limpieza',
        description: `Según PRISM, es crucial documentar todas las transformaciones aplicadas para mantener trazabilidad y reproducibilidad.`,
        action: 'Crear registro de transformaciones ETL',
        prismPrinciple: 'Documentation & Audit Trail'
    });

    // Sort by priority
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    suggestions.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

    return suggestions;
}

// ============================================
// Insights Generation
// ============================================
function generateInsights(analysis, data) {
    const insights = [];

    // Insight 1: Data type distribution
    const typeCounts = {};
    analysis.columns.forEach(col => {
        typeCounts[col.type] = (typeCounts[col.type] || 0) + 1;
    });

    const dominantType = Object.keys(typeCounts).reduce((a, b) =>
        typeCounts[a] > typeCounts[b] ? a : b
    );

    insights.push({
        icon: '📊',
        title: `Tipo de dato dominante: ${dominantType}`,
        value: `${typeCounts[dominantType]} de ${analysis.columns.length} columnas`,
        type: 'info'
    });

    // Insight 2: Completeness champion
    const mostComplete = analysis.columns.reduce((prev, curr) =>
        (100 - parseFloat(curr.missingPercentage)) > (100 - parseFloat(prev.missingPercentage)) ? curr : prev
    );

    if (parseFloat(mostComplete.missingPercentage) < 1) {
        insights.push({
            icon: '✨',
            title: `Columna más completa: "${mostComplete.name}"`,
            value: `${(100 - parseFloat(mostComplete.missingPercentage)).toFixed(2)}% completa`,
            type: 'success'
        });
    }

    // Insight 3: Potential identifier
    const potentialIds = analysis.columns.filter(col => {
        const uniquenessRatio = col.uniqueCount / col.totalValues;
        return uniquenessRatio > 0.95;
    });

    if (potentialIds.length > 0) {
        insights.push({
            icon: '🔑',
            title: `${potentialIds.length} columna(s) con alta unicidad`,
            value: `Posibles identificadores: ${potentialIds.map(c => c.name).join(', ')}`,
            type: 'info'
        });
    }

    // Insight 4: High cardinality
    const highCardinality = analysis.columns.filter(col =>
        col.type === 'text' && col.uniqueCount > 100
    );

    if (highCardinality.length > 0) {
        insights.push({
            icon: '🎯',
            title: `${highCardinality.length} columna(s) con alta cardinalidad`,
            value: `Más de 100 valores únicos cada una`,
            type: 'warning'
        });
    }

    // Insight 5: Numeric columns with outliers
    const columnsWithOutliers = analysis.columns.filter(col =>
        col.type === 'numeric' && col.outliers && col.outliers.length > 0
    );

    if (columnsWithOutliers.length > 0) {
        insights.push({
            icon: '⚡',
            title: `${columnsWithOutliers.length} columna(s) con valores atípicos`,
            value: `Revisar para análisis de calidad`,
            type: 'warning'
        });
    }

    // Insight 6: Overall data quality score
    const qualityScore = parseFloat(analysis.summary.completeness);
    let qualityLabel = 'Excelente';
    let qualityType = 'success';

    if (qualityScore < 70) {
        qualityLabel = 'Baja';
        qualityType = 'error';
    } else if (qualityScore < 85) {
        qualityLabel = 'Moderada';
        qualityType = 'warning';
    } else if (qualityScore < 95) {
        qualityLabel = 'Buena';
        qualityType = 'info';
    }

    insights.push({
        icon: '🎖️',
        title: `Calidad general de datos: ${qualityLabel}`,
        value: `${qualityScore}% de completitud`,
        type: qualityType
    });

    return insights;
}

// ============================================
// UI Rendering
// ============================================
function displayResults() {
    // Show results container
    document.getElementById('results-container').classList.add('active');

    // Render summary
    renderSummary();

    // Render insights and charts
    renderInsights();
    renderCharts();

    // Render data preview
    renderDataPreview();

    // Render column analysis
    renderColumnAnalysis();

    // Render ETL suggestions
    renderETLSuggestions();

    // Scroll to results
    document.getElementById('results-container').scrollIntoView({ behavior: 'smooth' });
}

function renderSummary() {
    const summaryGrid = document.getElementById('summary-grid');
    const summary = currentAnalysis.summary;

    summaryGrid.innerHTML = `
    <div class="summary-card">
      <div class="summary-value">${summary.totalRows}</div>
      <div class="summary-label">Filas de Datos</div>
    </div>
    <div class="summary-card">
      <div class="summary-value">${summary.totalColumns}</div>
      <div class="summary-label">Columnas</div>
    </div>
    <div class="summary-card">
      <div class="summary-value">${summary.completeness}%</div>
      <div class="summary-label">Completitud</div>
    </div>
    <div class="summary-card">
      <div class="summary-value">${summary.duplicateRows}</div>
      <div class="summary-label">Filas Duplicadas</div>
    </div>
  `;
}

function renderInsights() {
    const insights = generateInsights(currentAnalysis, currentData);
    const insightsGrid = document.querySelector('.insights-grid');

    insightsGrid.innerHTML = '';

    insights.forEach(insight => {
        const card = document.createElement('div');
        card.className = `insight-card insight-${insight.type}`;
        card.innerHTML = `
            <div class="insight-icon">${insight.icon}</div>
            <div class="insight-text">
                <div class="insight-title">${insight.title}</div>
                <div class="insight-value">${insight.value}</div>
            </div>
        `;
        insightsGrid.appendChild(card);
    });
}

function renderCharts() {
    // Destroy existing charts
    Object.values(chartInstances).forEach(chart => chart.destroy());
    chartInstances = {};

    // Chart 1: Type Distribution (Pie Chart)
    const typeCtx = document.getElementById('type-distribution-chart');
    const typeCounts = {};
    currentAnalysis.columns.forEach(col => {
        typeCounts[col.type] = (typeCounts[col.type] || 0) + 1;
    });

    const typeColors = {
        numeric: '#3b82f6',
        text: '#8b5cf6',
        date: '#10b981',
        boolean: '#f59e0b',
        mixed: '#ef4444',
        empty: '#64748b'
    };

    chartInstances.typeChart = new Chart(typeCtx, {
        type: 'doughnut',
        data: {
            labels: Object.keys(typeCounts).map(t => t.charAt(0).toUpperCase() + t.slice(1)),
            datasets: [{
                data: Object.values(typeCounts),
                backgroundColor: Object.keys(typeCounts).map(t => typeColors[t]),
                borderWidth: 2,
                borderColor: '#1e293b'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: '#e2e8f0',
                        padding: 15,
                        font: {
                            size: 12
                        }
                    }
                }
            }
        }
    });

    // Chart 2: Completeness by Column (Bar Chart)
    const completenessCtx = document.getElementById('completeness-chart');
    const columnNames = currentAnalysis.columns.map(col => col.name);
    const completenessValues = currentAnalysis.columns.map(col =>
        100 - parseFloat(col.missingPercentage)
    );

    // Limit to top 10 columns if there are too many
    const maxColumns = 10;
    let displayNames = columnNames;
    let displayValues = completenessValues;

    if (columnNames.length > maxColumns) {
        // Sort by completeness and take top 10
        const sorted = columnNames.map((name, i) => ({
            name,
            completeness: completenessValues[i]
        })).sort((a, b) => a.completeness - b.completeness);

        displayNames = sorted.slice(0, maxColumns).map(item => item.name);
        displayValues = sorted.slice(0, maxColumns).map(item => item.completeness);
    }

    chartInstances.completenessChart = new Chart(completenessCtx, {
        type: 'bar',
        data: {
            labels: displayNames,
            datasets: [{
                label: 'Completitud (%)',
                data: displayValues,
                backgroundColor: displayValues.map(v =>
                    v >= 95 ? '#10b981' : v >= 80 ? '#3b82f6' : v >= 60 ? '#f59e0b' : '#ef4444'
                ),
                borderWidth: 0
            }]
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                x: {
                    beginAtZero: true,
                    max: 100,
                    ticks: {
                        color: '#94a3b8'
                    },
                    grid: {
                        color: '#334155'
                    }
                },
                y: {
                    ticks: {
                        color: '#e2e8f0',
                        font: {
                            size: 11
                        }
                    },
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}

function renderDataPreview() {
    const tableBody = document.getElementById('data-preview-body');
    const tableHead = document.getElementById('data-preview-head');

    // Render headers
    const headerRow = document.createElement('tr');
    currentData.headers.forEach(header => {
        const th = document.createElement('th');
        th.textContent = header || '(sin nombre)';
        headerRow.appendChild(th);
    });
    tableHead.innerHTML = '';
    tableHead.appendChild(headerRow);

    // Render first 10 rows
    tableBody.innerHTML = '';
    const previewRows = currentData.rows.slice(0, 10);
    previewRows.forEach(row => {
        const tr = document.createElement('tr');
        row.forEach(cell => {
            const td = document.createElement('td');
            td.textContent = cell !== null && cell !== undefined ? cell : '—';
            tr.appendChild(td);
        });
        tableBody.appendChild(tr);
    });
}

function renderColumnAnalysis() {
    const columnsGrid = document.getElementById('columns-grid');
    columnsGrid.innerHTML = '';

    currentAnalysis.columns.forEach(col => {
        const card = document.createElement('div');
        card.className = 'column-card';

        const typeColor = getTypeColor(col.type);

        let statsHTML = '';
        if (col.type === 'numeric' && col.stats) {
            statsHTML = `
        <div class="stat-item">
          <span class="stat-label">Media:</span>
          <span class="stat-value">${col.stats.mean}</span>
        </div>
        <div class="stat-item">
          <span class="stat-label">Min - Max:</span>
          <span class="stat-value">${col.stats.min} - ${col.stats.max}</span>
        </div>
        <div class="stat-item">
          <span class="stat-label">Desv. Est.:</span>
          <span class="stat-value">${col.stats.stdDev}</span>
        </div>
      `;
        } else if (col.type === 'date' && col.stats) {
            statsHTML = `
        <div class="stat-item">
          <span class="stat-label">Más antigua:</span>
          <span class="stat-value">${col.stats.earliest}</span>
        </div>
        <div class="stat-item">
          <span class="stat-label">Más reciente:</span>
          <span class="stat-value">${col.stats.latest}</span>
        </div>
      `;
        } else if (col.type === 'text' && col.stats) {
            statsHTML = `
        <div class="stat-item">
          <span class="stat-label">Long. Promedio:</span>
          <span class="stat-value">${col.stats.avgLength}</span>
        </div>
        <div class="stat-item">
          <span class="stat-label">Long. Min - Max:</span>
          <span class="stat-value">${col.stats.minLength} - ${col.stats.maxLength}</span>
        </div>
      `;
        }

        const missingClass = col.missingPercentage > 10 ? 'error' : col.missingPercentage > 0 ? 'warning' : 'success';

        card.innerHTML = `
      <div class="column-name">${col.name}</div>
      <span class="column-type" style="background: ${typeColor}">${col.type}</span>
      <div class="column-stats">
        <div class="stat-item">
          <span class="stat-label">Valores únicos:</span>
          <span class="stat-value">${col.uniqueCount}</span>
        </div>
        <div class="stat-item">
          <span class="stat-label">Valores faltantes:</span>
          <span class="stat-value ${missingClass}">${col.missingPercentage}%</span>
        </div>
        ${statsHTML}
        ${col.outliers && col.outliers.length > 0 ? `
          <div class="stat-item">
            <span class="stat-label">Outliers:</span>
            <span class="stat-value warning">${col.outliers.length}</span>
          </div>
        ` : ''}
      </div>
    `;

        columnsGrid.appendChild(card);
    });
}

function renderETLSuggestions() {
    const suggestionsList = document.getElementById('suggestions-list');
    suggestionsList.innerHTML = '';

    currentAnalysis.suggestions.forEach(suggestion => {
        const card = document.createElement('div');
        card.className = `suggestion-card priority-${suggestion.priority}`;

        card.innerHTML = `
      <div class="suggestion-header">
        <span class="suggestion-icon">${suggestion.icon}</span>
        <h4 class="suggestion-title">${suggestion.title}</h4>
        <span class="priority-badge ${suggestion.priority}">${suggestion.priority}</span>
      </div>
      <p class="suggestion-description">${suggestion.description}</p>
      <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 0.5rem;">
        <small style="color: var(--color-text-muted); font-size: 0.75rem;">
          📋 PRISM: ${suggestion.prismPrinciple}
        </small>
        <button class="suggestion-action" onclick="alert('Acción: ${suggestion.action}')">
          ${suggestion.action} →
        </button>
      </div>
    `;

        suggestionsList.appendChild(card);
    });
}

function getTypeColor(type) {
    const colors = {
        numeric: 'linear-gradient(135deg, #3b82f6, #06b6d4)',
        text: 'linear-gradient(135deg, #8b5cf6, #ec4899)',
        date: 'linear-gradient(135deg, #10b981, #06b6d4)',
        boolean: 'linear-gradient(135deg, #f59e0b, #f97316)',
        mixed: 'linear-gradient(135deg, #ef4444, #f97316)',
        empty: 'linear-gradient(135deg, #64748b, #94a3b8)'
    };
    return colors[type] || colors.text;
}

// ============================================
// Q&A System
// ============================================
function initializeQASystem() {
    const qaInput = document.getElementById('qa-input');
    const qaSendBtn = document.getElementById('qa-send-btn');

    if (!qaInput || !qaSendBtn) return;

    const sendMessage = () => {
        const question = qaInput.value.trim();
        if (!question) return;

        // Add user message to chat
        addMessageToChat(question, 'user');

        // Clear input
        qaInput.value = '';

        // Process question and get answer
        const answer = processUserQuestion(question);

        // Add assistant response
        setTimeout(() => {
            addMessageToChat(answer, 'assistant');
        }, 300);
    };

    qaSendBtn.addEventListener('click', sendMessage);
    qaInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            sendMessage();
        }
    });
}

function addMessageToChat(message, sender) {
    const qaChat = document.getElementById('qa-chat');
    const messageDiv = document.createElement('div');
    messageDiv.className = `qa-message qa-${sender}`;

    const avatar = sender === 'user' ? '👤' : '🤖';

    messageDiv.innerHTML = `
        <div class="qa-avatar">${avatar}</div>
        <div class="qa-content">
            <p>${message}</p>
        </div>
    `;

    qaChat.appendChild(messageDiv);
    qaChat.scrollTop = qaChat.scrollHeight;
}

function processUserQuestion(question) {
    if (!currentData || !currentAnalysis) {
        return 'Por favor, carga un archivo primero para poder responder preguntas sobre los datos.';
    }

    const q = question.toLowerCase();

    // Question patterns and responses

    // 1. Row count
    if (q.includes('cuántas filas') || q.includes('cuantas filas') || q.includes('número de filas') || q.includes('total de filas')) {
        return `El dataset tiene **${currentAnalysis.summary.totalRows} filas** de datos.`;
    }

    // 2. Column count
    if (q.includes('cuántas columnas') || q.includes('cuantas columnas') || q.includes('número de columnas')) {
        return `El dataset tiene **${currentAnalysis.summary.totalColumns} columnas**.`;
    }

    // 3. Completeness
    if (q.includes('completitud') || q.includes('completo')) {
        return `La completitud general del dataset es del **${currentAnalysis.summary.completeness}%**. ${parseFloat(currentAnalysis.summary.completeness) >= 95 ? 'Excelente calidad de datos! 🎉' :
            parseFloat(currentAnalysis.summary.completeness) >= 80 ? 'Buena calidad, pero hay margen de mejora.' :
                'Se recomienda revisar y limpiar los datos.'
            }`;
    }

    // 4. Duplicates
    if (q.includes('duplicad') || q.includes('repetid')) {
        if (currentAnalysis.summary.duplicateRows > 0) {
            return `Se encontraron **${currentAnalysis.summary.duplicateRows} filas duplicadas**. Se recomienda eliminarlas para evitar distorsiones en el análisis.`;
        } else {
            return 'No se encontraron filas duplicadas. ✅';
        }
    }

    // 5. Missing values
    if (q.includes('valores faltantes') || q.includes('valores nulos') || q.includes('missing') || q.includes('null')) {
        const columnsWithMissing = currentAnalysis.columns.filter(col => parseFloat(col.missingPercentage) > 0);
        if (columnsWithMissing.length === 0) {
            return 'No hay valores faltantes en ninguna columna. ✅';
        } else {
            const topMissing = columnsWithMissing.sort((a, b) =>
                parseFloat(b.missingPercentage) - parseFloat(a.missingPercentage)
            ).slice(0, 5);

            let response = `Se encontraron valores faltantes en **${columnsWithMissing.length} columnas**:\n\n`;
            topMissing.forEach(col => {
                response += `• **${col.name}**: ${col.missingPercentage}% faltante\n`;
            });
            return response;
        }
    }

    // 6. Column statistics (average, mean, promedio)
    if (q.includes('promedio') || q.includes('media') || q.includes('average') || q.includes('mean')) {
        // Try to find column name in question
        const numericCols = currentAnalysis.columns.filter(col => col.type === 'numeric');

        if (numericCols.length === 0) {
            return 'No hay columnas numéricas en el dataset para calcular promedios.';
        }

        // Try to match column name
        let matchedCol = null;
        for (const col of numericCols) {
            if (q.includes(col.name.toLowerCase())) {
                matchedCol = col;
                break;
            }
        }

        if (matchedCol && matchedCol.stats && matchedCol.stats.mean) {
            return `El promedio de la columna **${matchedCol.name}** es **${matchedCol.stats.mean}**.`;
        } else {
            let response = 'Columnas numéricas disponibles:\n\n';
            numericCols.forEach(col => {
                if (col.stats && col.stats.mean) {
                    response += `• **${col.name}**: promedio = ${col.stats.mean}\n`;
                }
            });
            return response;
        }
    }

    // 7. Maximum/Minimum
    if (q.includes('máximo') || q.includes('maximo') || q.includes('max') || q.includes('mínimo') || q.includes('minimo') || q.includes('min')) {
        const numericCols = currentAnalysis.columns.filter(col => col.type === 'numeric');

        if (numericCols.length === 0) {
            return 'No hay columnas numéricas en el dataset.';
        }

        let matchedCol = null;
        for (const col of numericCols) {
            if (q.includes(col.name.toLowerCase())) {
                matchedCol = col;
                break;
            }
        }

        if (matchedCol && matchedCol.stats) {
            return `Para la columna **${matchedCol.name}**:\n• Mínimo: ${matchedCol.stats.min}\n• Máximo: ${matchedCol.stats.max}`;
        } else {
            let response = 'Valores mínimos y máximos por columna:\n\n';
            numericCols.forEach(col => {
                if (col.stats) {
                    response += `• **${col.name}**: ${col.stats.min} - ${col.stats.max}\n`;
                }
            });
            return response;
        }
    }

    // 8. Data types
    if (q.includes('tipos de datos') || q.includes('tipo de dato') || q.includes('data type')) {
        const typeCounts = {};
        currentAnalysis.columns.forEach(col => {
            typeCounts[col.type] = (typeCounts[col.type] || 0) + 1;
        });

        let response = 'Distribución de tipos de datos:\n\n';
        Object.entries(typeCounts).forEach(([type, count]) => {
            response += `• **${type}**: ${count} columna(s)\n`;
        });
        return response;
    }

    // 9. Outliers
    if (q.includes('outlier') || q.includes('atípico') || q.includes('atipico') || q.includes('anomal')) {
        const colsWithOutliers = currentAnalysis.columns.filter(col =>
            col.outliers && col.outliers.length > 0
        );

        if (colsWithOutliers.length === 0) {
            return 'No se detectaron valores atípicos (outliers) en las columnas numéricas.';
        } else {
            let response = `Se detectaron valores atípicos en **${colsWithOutliers.length} columna(s)**:\n\n`;
            colsWithOutliers.forEach(col => {
                response += `• **${col.name}**: ${col.outliers.length} outlier(s)\n`;
            });
            return response;
        }
    }

    // 10. Columns list
    if (q.includes('columnas') && (q.includes('lista') || q.includes('cuáles') || q.includes('cuales') || q.includes('qué') || q.includes('que'))) {
        let response = `El dataset tiene las siguientes columnas:\n\n`;
        currentAnalysis.columns.forEach((col, i) => {
            response += `${i + 1}. **${col.name}** (${col.type})\n`;
        });
        return response;
    }

    // 11. Suggestions/recommendations
    if (q.includes('sugerencia') || q.includes('recomendación') || q.includes('recomendacion') || q.includes('limpiar') || q.includes('mejorar')) {
        const highPriority = currentAnalysis.suggestions.filter(s => s.priority === 'high');

        if (highPriority.length === 0) {
            return 'No hay sugerencias de alta prioridad. Los datos están en buen estado! ✅';
        } else {
            let response = `Tengo **${highPriority.length} sugerencia(s) de alta prioridad**:\n\n`;
            highPriority.slice(0, 3).forEach((sug, i) => {
                response += `${i + 1}. ${sug.title}\n`;
            });
            return response;
        }
    }

    // 12. Advanced Data Queries - Count with conditions (ONLY for specific column questions, NOT comparisons)
    if ((q.includes('cuántos') || q.includes('cuantos') || q.includes('cantidad de')) &&
        !(q.includes('cuál') || q.includes('cual') || q.includes('cuáles') || q.includes('cuales') || q.includes('qué') || q.includes('que'))) {
        let targetColumn = null;
        let columnIndex = -1;

        for (let i = 0; i < currentAnalysis.columns.length; i++) {
            const col = currentAnalysis.columns[i];
            if (q.includes(col.name.toLowerCase())) {
                targetColumn = col;
                columnIndex = i;
                break;
            }
        }

        if (targetColumn) {
            const columnData = currentData.rows.map(row => row[columnIndex]);

            if (q.includes('reprobad') || q.includes('reprueb')) {
                const numericValues = columnData.filter(v => v !== null && v !== undefined && v !== '' && !isNaN(v))
                    .map(v => parseFloat(v));

                if (numericValues.length === 0) {
                    return `La columna **${targetColumn.name}** no contiene valores numéricos para analizar.`;
                }

                const maxValue = Math.max(...numericValues);
                const threshold = 51; // Umbral fijo de 51 puntos
                const failed = numericValues.filter(v => v < threshold).length;
                const passed = numericValues.filter(v => v >= threshold).length;
                const percentage = ((failed / numericValues.length) * 100).toFixed(1);

                return `En la columna **${targetColumn.name}**:\n• **${failed}** reprobados (< ${threshold})\n• **${passed}** aprobados (≥ ${threshold})\n• **${percentage}%** de reprobación`;
            }

            if (q.includes('aprobad')) {
                const numericValues = columnData.filter(v => v !== null && v !== undefined && v !== '' && !isNaN(v))
                    .map(v => parseFloat(v));

                if (numericValues.length === 0) {
                    return `La columna **${targetColumn.name}** no contiene valores numéricos.`;
                }

                const maxValue = Math.max(...numericValues);
                const threshold = 51; // Umbral fijo de 51 puntos
                const passed = numericValues.filter(v => v >= threshold).length;
                const percentage = ((passed / numericValues.length) * 100).toFixed(1);

                return `En la columna **${targetColumn.name}**: **${passed}** aprobados (≥ ${threshold}) - **${percentage}%** de aprobación`;
            }

            const words = q.split(' ');
            for (let word of words) {
                const num = parseFloat(word);
                if (!isNaN(num)) {
                    const numericValues = columnData.filter(v => v !== null && v !== undefined && v !== '' && !isNaN(v))
                        .map(v => parseFloat(v));

                    if (q.includes('mayor') || q.includes('superior')) {
                        const count = numericValues.filter(v => v > num).length;
                        return `En **${targetColumn.name}**: **${count}** valores mayores a ${num}`;
                    }
                    if (q.includes('menor') || q.includes('inferior')) {
                        const count = numericValues.filter(v => v < num).length;
                        return `En **${targetColumn.name}**: **${count}** valores menores a ${num}`;
                    }
                }
            }
        }
    }

    // 13. Which columns have most failures
    if ((q.includes('cuál') || q.includes('cual') || q.includes('qué') || q.includes('que')) &&
        (q.includes('materia') || q.includes('columna') || q.includes('asignatura')) &&
        (q.includes('reprobad') || q.includes('reprueb') || q.includes('peor'))) {

        const numericColumns = currentAnalysis.columns.filter(col => col.type === 'numeric');

        if (numericColumns.length === 0) {
            return 'No hay columnas numéricas para analizar.';
        }

        const failureStats = [];

        numericColumns.forEach((col) => {
            const columnData = currentData.rows.map(row => row[col.index])
                .filter(v => v !== null && v !== undefined && v !== '' && !isNaN(v))
                .map(v => parseFloat(v));

            if (columnData.length > 0) {
                const maxValue = Math.max(...columnData);
                const threshold = 51; // Umbral fijo de 51 puntos
                const failed = columnData.filter(v => v < threshold).length;
                const failureRate = (failed / columnData.length) * 100;

                failureStats.push({
                    name: col.name,
                    failed: failed,
                    total: columnData.length,
                    rate: failureRate
                });
            }
        });

        if (failureStats.length === 0) {
            return 'No se pudieron calcular estadísticas de reprobación.';
        }

        failureStats.sort((a, b) => b.rate - a.rate);

        let response = '**Top 20 Materias/Columnas con mayor cantidad de reprobados (umbral: 51 puntos):**\n\n';
        failureStats.slice(0, 20).forEach((stat, i) => {
            response += `${i + 1}. **${stat.name}**: ${stat.failed} reprobados de ${stat.total} (${stat.rate.toFixed(1)}%)\n`;
        });

        return response;
    }

    // 14. Top/Bottom values
    if ((q.includes('mejor') || q.includes('peor') || q.includes('top')) &&
        (q.includes('nota') || q.includes('calificación') || q.includes('calificacion') || q.includes('valor'))) {

        let targetColumn = null;
        let columnIndex = -1;

        for (let i = 0; i < currentAnalysis.columns.length; i++) {
            const col = currentAnalysis.columns[i];
            if (q.includes(col.name.toLowerCase())) {
                targetColumn = col;
                columnIndex = i;
                break;
            }
        }

        if (targetColumn && targetColumn.type === 'numeric') {
            const values = currentData.rows
                .map((row) => ({ value: parseFloat(row[columnIndex]) }))
                .filter(item => !isNaN(item.value));

            if (values.length === 0) {
                return `No hay valores numéricos en **${targetColumn.name}**.`;
            }

            if (q.includes('mejor') || q.includes('top')) {
                values.sort((a, b) => b.value - a.value);
                const top5 = values.slice(0, 5);

                let response = `**Top 5 mejores valores en ${targetColumn.name}:**\n\n`;
                top5.forEach((item, i) => {
                    response += `${i + 1}. ${item.value}\n`;
                });
                return response;
            }

            if (q.includes('peor')) {
                values.sort((a, b) => a.value - b.value);
                const bottom5 = values.slice(0, 5);

                let response = `**5 peores valores en ${targetColumn.name}:**\n\n`;
                bottom5.forEach((item, i) => {
                    response += `${i + 1}. ${item.value}\n`;
                });
                return response;
            }
        }
    }

    // 15. Comparison
    if (q.includes('compar')) {
        const numericCols = currentAnalysis.columns.filter(col => col.type === 'numeric');

        if (numericCols.length < 2) {
            return 'Se necesitan al menos 2 columnas numéricas para hacer comparaciones.';
        }

        let response = '**Comparación de columnas numéricas:**\n\n';
        numericCols.forEach(col => {
            if (col.stats && col.stats.mean) {
                response += `• **${col.name}**: promedio = ${col.stats.mean}, min = ${col.stats.min}, max = ${col.stats.max}\n`;
            }
        });

        return response;
    }

    // Default response
    return `No entendí tu pregunta. Puedes preguntarme sobre:\n
• Cantidad de filas y columnas
• Completitud y calidad de datos
• Valores faltantes o duplicados
• Estadísticas (promedio, máximo, mínimo)
• Tipos de datos
• Outliers o valores atípicos
• Lista de columnas
• Sugerencias de limpieza
• **Conteos específicos**: "¿Cuántos reprobados en Matemáticas?"
• **Análisis por materia**: "¿Cuál es la materia con más reprobados?"
• **Top valores**: "¿Cuáles son las mejores notas en Historia?"
• **Comparaciones**: "Compara las columnas numéricas"

Ejemplo: "¿Cuántos reprobados hay en Matemáticas?" o "¿Cuál es la materia con más reprobados?"`;
}
