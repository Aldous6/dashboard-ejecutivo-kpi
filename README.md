#  Dashboard Ejecutivo de Ventas (Business Intelligence)

## 🚀 Características Principales

* **Pipeline ETL Automatizado:** Script en Python (`etl.py`) que limpia, normaliza fechas y agrega millones de registros en segundos.
* **Visualización Interactiva:** Gráficas dinámicas con Chart.js para análisis de tendencias y distribución operativa.
* **Cálculo de KPIs en Tiempo Real:** Ingresos Totales, Volumen de Órdenes y Ticket Promedio.
* **Reportes Automatizados:** Funcionalidad de exportación a CSV para integración con otras herramientas contables.
* **Diseño Responsivo:** Interfaz moderna construida con Bootstrap 5, adaptable a dispositivos móviles.

## 🛠️ Stack Tecnológico

**Procesamiento de Datos (Data Engineering):**
* 🐍 **Python 3.12**
* 🐼 **Pandas:** Limpieza, transformación de fechas (formato europeo/americano) y agregación de datos.
* 📄 **JSON:** Intercambio de datos ligero para la web.

**Visualización (Frontend):**
* 🌐 **HTML5 / CSS3**
* ⚡ **JavaScript (ES6+)**
* 📊 **Chart.js:** Visualización de datos.
* 🎨 **Bootstrap 5:** Diseño UI/UX.

## ⚙️ Arquitectura del Proyecto

El flujo de datos sigue una arquitectura desacoplada:

1.  **Ingesta:** Lectura del dataset crudo `Superstore.csv`.
2.  **Procesamiento (ETL):** Python normaliza las fechas y agrupa las ventas por mes y categoría.
3.  **Almacenamiento:** Los datos procesados se exportan a `dashboard_data.json`.
4.  **Consumo:** El Dashboard Web lee el JSON mediante `fetch()` y renderiza los KPIs.

## 📦 Instalación y Uso

1.  **Clonar el repositorio:**
    ```bash
    git clone [https://github.com/TU_USUARIO/dashboard-ejecutivo-kpi.git](https://github.com/aldous6/dashboard-ejecutivo-kpi.git)
    ```

2.  **Procesar los datos (ETL):**
    Asegúrate de tener Python y Pandas instalados.
    ```bash
    pip install pandas
    python etl.py
    ```

3.  **Ejecutar el Dashboard:**
    Debido a las políticas de seguridad de los navegadores (CORS), se requiere un servidor local para leer el archivo JSON.
    ```bash
    python -m http.server
    ```
    Abre tu navegador en `http://localhost:8000`.

## 📈 Estado del Proyecto
✅ MVP Completado (Estructura, ETL, Gráficas).
🔄 Próximos pasos: Implementar filtros por año y conexión a base de datos SQL.

---
**Autor:** Aldo Santiago
*Físico & Data Scientist | Especialista en Análisis de Datos y Desarrollo Web*
