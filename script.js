const DATA_URL = "dashboard_data.json";

const KPI_IDS = {
  ventas: "kpi-ventas",
  profit: "kpi-profit",
  margen: "kpi-margen",
  ordenes: "kpi-ordenes",
  ticket: "kpi-ticket",
  clientes: "kpi-clientes",
  descuento: "kpi-descuento",
  envio: "kpi-envio",
  cantidad: "kpi-cantidad",
  crecimiento: "kpi-crecimiento",
  mejorMes: "kpi-mejor-mes",
  mejorMesValor: "kpi-mejor-mes-valor",
  peorMes: "kpi-peor-mes",
  peorMesValor: "kpi-peor-mes-valor",
};

const INSIGHT_IDS = {
  uno: "insight-1",
  dos: "insight-2",
  tres: "insight-3",
};

const MINI_IDS = {
  promedio: "mini-promedio",
  variabilidad: "mini-variabilidad",
  meses: "mini-meses",
};

const TABLE_IDS = {
  quarterly: "quarter-table-body",
  products: "top-products-body",
  customers: "top-customers-body",
  subcategories: "top-subcategories-body",
};

const CHART_IDS = {
  salesLine: "sales-chart-line",
  profitLine: "profit-chart-line",
  salesBar: "sales-chart-bar",
  yearly: "yearly-chart",
  category: "category-chart",
  region: "region-chart",
  segment: "segment-chart",
  shipmode: "shipmode-chart",
};

const moneyFormatter = new Intl.NumberFormat("es-ES", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const numberFormatter = new Intl.NumberFormat("es-ES", {
  maximumFractionDigits: 0,
});

function formatPercent(value, digits = 1) {
  return `${(value * 100).toFixed(digits)}%`;
}

function setTextById(id, value) {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = value;
}

function buildLineChart(canvasId, labels, data, label, color) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // eslint-disable-next-line no-undef
  new Chart(ctx, {
    type: "line",
    data: {
      labels,
      datasets: [
        {
          label,
          data,
          borderColor: color,
          backgroundColor: `${color}26`,
          borderWidth: 2,
          pointRadius: 2,
          tension: 0.25,
          fill: true,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (context) => moneyFormatter.format(context.parsed.y),
          },
        },
      },
      scales: {
        y: {
          ticks: {
            callback: (value) => moneyFormatter.format(value),
          },
        },
      },
    },
  });
}

function buildBarChart(canvasId, labels, data, label, color) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // eslint-disable-next-line no-undef
  new Chart(ctx, {
    type: "bar",
    data: {
      labels,
      datasets: [
        {
          label,
          data,
          backgroundColor: `${color}66`,
          borderColor: color,
          borderWidth: 1,
          borderRadius: 8,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (context) => moneyFormatter.format(context.parsed.y ?? 0),
          },
        },
      },
      scales: {
        y: {
          ticks: {
            callback: (value) => moneyFormatter.format(value),
          },
        },
      },
    },
  });
}

function buildBarChartForCounts(canvasId, labels, data, label, color) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // eslint-disable-next-line no-undef
  new Chart(ctx, {
    type: "bar",
    data: {
      labels,
      datasets: [
        {
          label,
          data,
          backgroundColor: `${color}66`,
          borderColor: color,
          borderWidth: 1,
          borderRadius: 8,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
      },
      scales: {
        y: {
          ticks: {
            callback: (value) => numberFormatter.format(value),
          },
        },
      },
    },
  });
}

function buildDoughnutChart(canvasId, labels, data, colors) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // eslint-disable-next-line no-undef
  new Chart(ctx, {
    type: "doughnut",
    data: {
      labels,
      datasets: [
        {
          data,
          backgroundColor: colors,
          borderWidth: 0,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: "bottom",
        },
        tooltip: {
          callbacks: {
            label: (context) =>
              `${context.label}: ${moneyFormatter.format(context.parsed)}`,
          },
        },
      },
      cutout: "60%",
    },
  });
}

function findExtremes(labels, data) {
  if (!data.length) {
    return {
      bestLabel: "-",
      bestValue: 0,
      worstLabel: "-",
      worstValue: 0,
    };
  }

  let bestIndex = 0;
  let worstIndex = 0;
  data.forEach((value, index) => {
    if (value > data[bestIndex]) bestIndex = index;
    if (value < data[worstIndex]) worstIndex = index;
  });

  return {
    bestLabel: labels[bestIndex],
    bestValue: data[bestIndex],
    worstLabel: labels[worstIndex],
    worstValue: data[worstIndex],
  };
}

function computeGrowth(data) {
  if (data.length < 2) return 0;
  const last = data[data.length - 1];
  const prev = data[data.length - 2];
  if (prev === 0) return 0;
  return (last - prev) / prev;
}

function computeVariability(data) {
  if (!data.length) return 0;
  const avg = data.reduce((sum, val) => sum + val, 0) / data.length;
  const variance =
    data.reduce((sum, val) => sum + (val - avg) ** 2, 0) / data.length;
  return Math.sqrt(variance);
}

function setInsights(labels, data, ventasTotales, margen) {
  const { bestLabel, bestValue, worstLabel, worstValue } = findExtremes(
    labels,
    data
  );
  const growth = computeGrowth(data);
  const avg = data.length
    ? data.reduce((sum, val) => sum + val, 0) / data.length
    : 0;

  setTextById(
    INSIGHT_IDS.uno,
    `El mejor mes fue ${bestLabel} con ${moneyFormatter.format(bestValue)}.`
  );
  setTextById(
    INSIGHT_IDS.dos,
    `El promedio mensual es ${moneyFormatter.format(avg)} y el margen global es ${formatPercent(
      margen
    )}.`
  );
  setTextById(
    INSIGHT_IDS.tres,
    `El ultimo mes cerro con ${growth >= 0 ? "crecimiento" : "caida"} de ${formatPercent(
      Math.abs(growth)
    )} y el peor mes fue ${worstLabel}.`
  );

  setTextById(MINI_IDS.promedio, moneyFormatter.format(avg));
  setTextById(
    MINI_IDS.variabilidad,
    moneyFormatter.format(computeVariability(data))
  );
  setTextById(MINI_IDS.meses, numberFormatter.format(data.length));
}

function buildQuarterTable(rows, totalSales) {
  const tbody = document.getElementById(TABLE_IDS.quarterly);
  if (!tbody) return;
  tbody.innerHTML = "";
  let prevValue = null;

  rows.forEach((row) => {
    const share = totalSales ? row.sales / totalSales : 0;
    const change =
      prevValue === null || prevValue === 0
        ? null
        : (row.sales - prevValue) / prevValue;

    const tr = document.createElement("tr");
    const tdQuarter = document.createElement("td");
    tdQuarter.textContent = row.quarter;
    const tdSales = document.createElement("td");
    tdSales.textContent = moneyFormatter.format(row.sales);
    const tdShare = document.createElement("td");
    tdShare.textContent = formatPercent(share);
    const tdChange = document.createElement("td");
    tdChange.textContent = change === null ? "-" : formatPercent(change);

    tr.appendChild(tdQuarter);
    tr.appendChild(tdSales);
    tr.appendChild(tdShare);
    tr.appendChild(tdChange);
    tbody.appendChild(tr);
    prevValue = row.sales;
  });
}

function getRowName(row) {
  if (row.product_name) return row.product_name;
  if (row.customer_name) return row.customer_name;
  if (row.category) return row.category;
  if (row.segment) return row.segment;
  if (row.region) return row.region;
  if (row["sub-category"]) return row["sub-category"];
  if (row.sub_category) return row.sub_category;
  const keys = Object.keys(row);
  const candidate = keys.find(
    (key) => key !== "sales" && key !== "profit" && key !== "margin"
  );
  return candidate ? row[candidate] : "-";
}

function buildTopTable(tbodyId, rows) {
  const tbody = document.getElementById(tbodyId);
  if (!tbody) return;
  tbody.innerHTML = "";

  rows.forEach((row) => {
    const tr = document.createElement("tr");
    const tdName = document.createElement("td");
    tdName.textContent = getRowName(row);
    const tdSales = document.createElement("td");
    tdSales.textContent = moneyFormatter.format(row.sales);
    const tdProfit = document.createElement("td");
    tdProfit.textContent = moneyFormatter.format(row.profit);

    tr.appendChild(tdName);
    tr.appendChild(tdSales);
    tr.appendChild(tdProfit);
    tbody.appendChild(tr);
  });
}

async function initDashboard() {
  try {
    const response = await fetch(DATA_URL);
    if (!response.ok) {
      throw new Error(`Error HTTP ${response.status}`);
    }
    const payload = await response.json();

    const kpis = payload.kpis || {};
    const monthly = payload.monthly || {};
    const labels = monthly.labels || payload.grafica?.labels || [];
    const sales = monthly.sales || payload.grafica?.data || [];
    const profit = monthly.profit || [];

    const ventas = kpis.ventas_totales ?? 0;
    const ordenes = kpis.ordenes ?? 0;
    const profitTotal = kpis.profit_total ?? 0;
    const margen = kpis.margen ?? 0;
    const ticketPromedio = kpis.ticket_promedio ?? (ordenes ? ventas / ordenes : 0);
    const clientes = kpis.clientes_unicos ?? 0;
    const descuento = kpis.descuento_promedio ?? 0;
    const envio = kpis.dias_envio_promedio ?? 0;
    const cantidad = kpis.cantidad_total ?? 0;

    setTextById(KPI_IDS.ventas, moneyFormatter.format(ventas));
    setTextById(KPI_IDS.profit, moneyFormatter.format(profitTotal));
    setTextById(KPI_IDS.margen, formatPercent(margen));
    setTextById(KPI_IDS.ordenes, numberFormatter.format(ordenes));
    setTextById(KPI_IDS.ticket, moneyFormatter.format(ticketPromedio));
    setTextById(KPI_IDS.clientes, numberFormatter.format(clientes));
    setTextById(KPI_IDS.descuento, formatPercent(descuento));
    setTextById(KPI_IDS.envio, envio.toFixed(1));
    setTextById(KPI_IDS.cantidad, numberFormatter.format(cantidad));

    const extremes = findExtremes(labels, sales);
    const growth = computeGrowth(sales);
    setTextById(KPI_IDS.mejorMes, extremes.bestLabel);
    setTextById(KPI_IDS.mejorMesValor, moneyFormatter.format(extremes.bestValue));
    setTextById(KPI_IDS.peorMes, extremes.worstLabel);
    setTextById(KPI_IDS.peorMesValor, moneyFormatter.format(extremes.worstValue));
    setTextById(KPI_IDS.crecimiento, formatPercent(growth));

    setInsights(labels, sales, ventas, margen);

    buildLineChart(CHART_IDS.salesLine, labels, sales, "Ventas", "#1f5e8a");
    if (profit.length) {
      buildLineChart(CHART_IDS.profitLine, labels, profit, "Profit", "#2b8a6e");
    }
    buildBarChart(CHART_IDS.salesBar, labels, sales, "Ventas", "#1f5e8a");

    const yearly = payload.yearly || [];
    if (yearly.length) {
      buildBarChart(
        CHART_IDS.yearly,
        yearly.map((row) => row.year),
        yearly.map((row) => row.sales),
        "Ventas",
        "#5a4d9c"
      );
    }

    const byCategory = payload.by_category || [];
    if (byCategory.length) {
      buildBarChart(
        CHART_IDS.category,
        byCategory.map((row) => row.category),
        byCategory.map((row) => row.sales),
        "Ventas",
        "#1f5e8a"
      );
    }

    const byRegion = payload.by_region || [];
    if (byRegion.length) {
      buildBarChart(
        CHART_IDS.region,
        byRegion.map((row) => row.region),
        byRegion.map((row) => row.sales),
        "Ventas",
        "#2b8a6e"
      );
    }

    const bySegment = payload.by_segment || [];
    if (bySegment.length) {
      buildDoughnutChart(
        CHART_IDS.segment,
        bySegment.map((row) => row.segment),
        bySegment.map((row) => row.sales),
        ["#1f5e8a", "#f3c969", "#2b8a6e"]
      );
    }

    const shipMode = payload.ship_mode || [];
    if (shipMode.length) {
      buildBarChartForCounts(
        CHART_IDS.shipmode,
        shipMode.map((row) => row.ship_mode),
        shipMode.map((row) => row.orders),
        "Ordenes",
        "#5a4d9c"
      );
    }

    const quarterly = payload.quarterly || [];
    if (quarterly.length) {
      buildQuarterTable(quarterly, ventas);
    }

    buildTopTable(TABLE_IDS.products, payload.top_products || []);
    buildTopTable(TABLE_IDS.customers, payload.top_customers || []);
    buildTopTable(TABLE_IDS.subcategories, payload.top_subcategories || []);
  } catch (error) {
    console.error("No se pudieron cargar los datos del dashboard.", error);
  }
}

document.addEventListener("DOMContentLoaded", initDashboard);
