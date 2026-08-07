/* ==========================================================================
   dashboard.js - Dashboard, Prediction, Result, History & Admin logic
   Requires: main.js (API_CONFIG, Api, UI) and Chart.js
   All values are intentionally EMPTY until the Flask REST API responds.
   ========================================================================== */

/* Shared Chart.js look & feel */
const CHART_COLORS = {
  green: "#1e8e4e",
  greenSoft: "rgba(30, 142, 78, 0.18)",
  blue: "#1367b7",
  blueSoft: "rgba(19, 103, 183, 0.18)",
  teal: "#0e8a85",
  amber: "#d98a12",
  grey: "#c9d6cf",
};

const CHART_BASE_OPTIONS = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { labels: { font: { family: "Poppins", size: 11 }, usePointStyle: true, boxWidth: 8 } },
    tooltip: {
      backgroundColor: "#0f2019",
      padding: 12,
      cornerRadius: 8,
      titleFont: { family: "Poppins" },
      bodyFont: { family: "Poppins" },
    },
  },
  scales: {
    x: { grid: { display: false }, ticks: { font: { family: "Poppins", size: 11 } } },
    y: { beginAtZero: true, grid: { color: "#eef3f0" }, ticks: { font: { family: "Poppins", size: 11 } } },
  },
};

/* Keep chart instances so they can be updated after the API responds */
const charts = {};

/* --------------------------------------------------------------------------
   1. SIDEBAR (mobile drawer)
   -------------------------------------------------------------------------- */
function initSidebar() {
  const sidebar = document.getElementById("sidebar");
  const toggle = document.getElementById("sidebarToggle");
  const backdrop = document.getElementById("sidebarBackdrop");
  if (!sidebar || !toggle) return;

  function close() {
    sidebar.classList.remove("open");
    if (backdrop) backdrop.classList.remove("show");
  }

  toggle.addEventListener("click", function () {
    sidebar.classList.toggle("open");
    if (backdrop) backdrop.classList.toggle("show", sidebar.classList.contains("open"));
  });

  if (backdrop) backdrop.addEventListener("click", close);
}

/* --------------------------------------------------------------------------
   2. CHART BUILDERS - created empty, filled by the Flask API
   -------------------------------------------------------------------------- */
function buildDashboardCharts() {
  /* 2.1 Monthly Water Usage (line) */
  const waterEl = document.getElementById("chartWaterUsage");
  if (waterEl) {
    charts.water = new Chart(waterEl, {
      type: "line",
      data: {
        labels: [],
        datasets: [
          {
            label: "Water Used (litres)",
            data: [],
            borderColor: CHART_COLORS.blue,
            backgroundColor: CHART_COLORS.blueSoft,
            fill: true,
            tension: 0.4,
            pointRadius: 4,
            pointBackgroundColor: "#fff",
            pointBorderWidth: 2,
          },
          {
            label: "Water Saved (litres)",
            data: [],
            borderColor: CHART_COLORS.green,
            backgroundColor: CHART_COLORS.greenSoft,
            fill: true,
            tension: 0.4,
            pointRadius: 4,
            pointBackgroundColor: "#fff",
            pointBorderWidth: 2,
          },
        ],
      },
      options: CHART_BASE_OPTIONS,
    });
  }

  /* 2.2 Crop-wise Predictions (doughnut) */
  const cropEl = document.getElementById("chartCropPredictions");
  if (cropEl) {
    charts.crop = new Chart(cropEl, {
      type: "doughnut",
      data: {
        labels: [],
        datasets: [
          {
            data: [],
            backgroundColor: [
              CHART_COLORS.green,
              CHART_COLORS.blue,
              CHART_COLORS.teal,
              CHART_COLORS.amber,
              "#7bc47f",
              CHART_COLORS.grey,
            ],
            borderWidth: 0,
            hoverOffset: 10,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "62%",
        plugins: {
          legend: { position: "bottom", labels: { font: { family: "Poppins", size: 11 }, usePointStyle: true, boxWidth: 8 } },
          tooltip: CHART_BASE_OPTIONS.plugins.tooltip,
        },
      },
    });
  }

  /* 2.3 Weekly Irrigation (bar) */
  const weeklyEl = document.getElementById("chartWeeklyIrrigation");
  if (weeklyEl) {
    charts.weekly = new Chart(weeklyEl, {
      type: "bar",
      data: {
        labels: [],
        datasets: [
          {
            label: "Irrigation Events",
            data: [],
            backgroundColor: CHART_COLORS.green,
            borderRadius: 8,
            maxBarThickness: 34,
          },
        ],
      },
      options: CHART_BASE_OPTIONS,
    });
  }

  /* 2.4 Prediction Accuracy (line) */
  const accuracyEl = document.getElementById("chartAccuracy");
  if (accuracyEl) {
    charts.accuracy = new Chart(accuracyEl, {
      type: "line",
      data: {
        labels: [],
        datasets: [
          {
            label: "Model Accuracy (%)",
            data: [],
            borderColor: CHART_COLORS.teal,
            backgroundColor: "rgba(14, 138, 133, 0.15)",
            fill: true,
            tension: 0.35,
            pointRadius: 3,
          },
        ],
      },
      options: {
        ...CHART_BASE_OPTIONS,
        scales: {
          ...CHART_BASE_OPTIONS.scales,
          y: { ...CHART_BASE_OPTIONS.scales.y, suggestedMax: 100 },
        },
      },
    });
  }
}

/* Replace labels + data of an existing chart */
function updateChart(chart, labels, datasets) {
  if (!chart) return;
  chart.data.labels = labels || [];
  (datasets || []).forEach(function (values, index) {
    if (chart.data.datasets[index]) chart.data.datasets[index].data = values || [];
  });
  chart.update();
}

/* --------------------------------------------------------------------------
   3. USER DASHBOARD  ->  GET /api/dashboard/stats  &  /api/dashboard/charts
   -------------------------------------------------------------------------- */
async function loadDashboard() {
  if (!document.getElementById("dashboardPage")) return;

  buildDashboardCharts();

  /* 3.1 Summary cards */
  try {
    const stats = await Api.get(API_CONFIG.ENDPOINTS.DASHBOARD_STATS);
    UI.setText("statTotalPredictions", stats.total_predictions);
    UI.setText("statWaterSaved", stats.water_saved);
    UI.setText("statCropsMonitored", stats.crops_monitored);
    UI.setText("statTodayRecommendation", stats.today_recommendation);
  } catch (error) {
    UI.alert("dashboardAlert", "Could not load statistics from the server: " + error.message, "warning");
  }

  /* 3.2 Charts */
  try {
    const data = await Api.get(API_CONFIG.ENDPOINTS.DASHBOARD_CHARTS);

    if (data.monthly_water_usage) {
      updateChart(charts.water, data.monthly_water_usage.labels, [
        data.monthly_water_usage.used,
        data.monthly_water_usage.saved,
      ]);
    }
    if (data.crop_predictions) {
      updateChart(charts.crop, data.crop_predictions.labels, [data.crop_predictions.values]);
    }
    if (data.weekly_irrigation) {
      updateChart(charts.weekly, data.weekly_irrigation.labels, [data.weekly_irrigation.values]);
    }
    if (data.prediction_accuracy) {
      updateChart(charts.accuracy, data.prediction_accuracy.labels, [data.prediction_accuracy.values]);
    }
  } catch (error) {
    /* Charts simply stay empty when the Flask backend is offline */
    console.warn("Chart data unavailable:", error.message);
  }
}

/* --------------------------------------------------------------------------
   4. PREDICTION FORM  ->  POST /api/predict
   -------------------------------------------------------------------------- */
function initPredictionForm() {
  const form = document.getElementById("predictionForm");
  if (!form) return;

  /* Live value labels for the range sliders */
  form.querySelectorAll("input[type=range]").forEach(function (range) {
    const output = document.getElementById(range.id + "Value");
    const sync = function () {
      if (output) output.textContent = range.value;
    };
    range.addEventListener("input", sync);
    sync();
  });

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    event.stopPropagation();
    form.classList.add("was-validated");
    if (!form.checkValidity()) return;

    const button = form.querySelector('button[type="submit"]');
    UI.clearAlert("predictAlert");
    UI.loading(button, true, "Analysing...");

    /* Payload sent to the Flask ML endpoint */
    const payload = {
      crop_name: document.getElementById("cropName").value,
      soil_moisture: parseFloat(document.getElementById("soilMoisture").value),
      temperature: parseFloat(document.getElementById("temperature").value),
      humidity: parseFloat(document.getElementById("humidity").value),
      rainfall: parseFloat(document.getElementById("rainfall").value),
      soil_type: document.getElementById("soilType").value,
    };

    try {
      const result = await Api.post(API_CONFIG.ENDPOINTS.PREDICT, payload);
      /* Hand the result to result.html through sessionStorage */
      sessionStorage.setItem("sirs_last_prediction", JSON.stringify({ input: payload, result: result }));
      window.location.href = "result.html";
    } catch (error) {
      UI.alert("predictAlert", "Prediction failed: " + error.message, "danger");
    } finally {
      UI.loading(button, false);
    }
  });

  /* Reset also clears validation styling */
  form.addEventListener("reset", function () {
    form.classList.remove("was-validated");
    UI.clearAlert("predictAlert");
  });
}

/* --------------------------------------------------------------------------
   5. PREDICTION RESULT PAGE
   Reads the response stored by prediction.html, or re-fetches from Flask.
   -------------------------------------------------------------------------- */
async function loadPredictionResult() {
  const page = document.getElementById("resultPage");
  if (!page) return;

  let payload = null;
  try {
    payload = JSON.parse(sessionStorage.getItem("sirs_last_prediction"));
  } catch (e) {
    payload = null;
  }

  /* Fall back to the latest result stored on the server */
  if (!payload) {
    try {
      const latest = await Api.get(API_CONFIG.ENDPOINTS.PREDICTION_RESULT);
      payload = { input: latest.input || {}, result: latest };
    } catch (error) {
      UI.alert("resultAlert", "No prediction data available. Run a new prediction first.", "warning");
      return;
    }
  }

  const input = payload.input || {};
  const result = payload.result || {};

  /* Input summary */
  UI.setText("resCrop", input.crop_name);
  UI.setText("resSoilType", input.soil_type);
  UI.setText("resSoilMoisture", input.soil_moisture !== undefined ? input.soil_moisture + " %" : "");
  UI.setText("resTemperature", input.temperature !== undefined ? input.temperature + " °C" : "");
  UI.setText("resHumidity", input.humidity !== undefined ? input.humidity + " %" : "");
  UI.setText("resRainfall", input.rainfall !== undefined ? input.rainfall + " mm" : "");

  /* Model output */
  UI.setText("resRecommendation", result.recommendation);
  UI.setText("resWaterRequired", result.water_required);
  UI.setText("resIrrigationTime", result.irrigation_time);
  UI.setText("resStatus", result.status);
  UI.setText("resNote", result.note);

  /* Confidence bar */
  if (result.confidence !== undefined && result.confidence !== null) {
    UI.setText("resConfidence", result.confidence + "%");
    const fill = document.getElementById("confidenceFill");
    if (fill) setTimeout(function () { fill.style.width = result.confidence + "%"; }, 200);
  }
}

/* --------------------------------------------------------------------------
   6. PREDICTION HISTORY  ->  GET /api/history
   -------------------------------------------------------------------------- */
async function loadHistory() {
  const body = document.getElementById("historyTableBody");
  if (!body) return;

  try {
    const data = await Api.get(API_CONFIG.ENDPOINTS.HISTORY);
    const rows = (data && data.records) || [];

    if (!rows.length) {
      body.innerHTML =
        '<tr><td colspan="6"><div class="state-box"><i class="fa-regular fa-folder-open d-block"></i>' +
        "No prediction records found yet.</div></td></tr>";
      return;
    }

    body.innerHTML = rows
      .map(function (row) {
        return (
          "<tr>" +
          "<td>" + (row.date || "") + "</td>" +
          "<td><strong>" + (row.crop || "") + "</strong></td>" +
          "<td>" + (row.soil_moisture !== undefined ? row.soil_moisture + " %" : "") + "</td>" +
          '<td><span class="badge-soft badge-green">' + (row.prediction || "") + "</span></td>" +
          "<td>" + (row.water_required || "") + "</td>" +
          '<td class="text-end"><button class="btn btn-sm btn-agri-outline" data-download-id="' +
          (row.id || "") +
          '"><i class="fa-solid fa-download me-1"></i>Download</button></td>' +
          "</tr>"
        );
      })
      .join("");

    /* Per-row report download from Flask */
    body.querySelectorAll("[data-download-id]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        downloadReport(btn.dataset.downloadId);
      });
    });
  } catch (error) {
    body.innerHTML =
      '<tr><td colspan="6"><div class="state-box"><i class="fa-solid fa-plug-circle-xmark d-block"></i>' +
      "Unable to reach the server. " + error.message + "</div></td></tr>";
  }
}

/* Ask Flask for a report file (CSV / PDF) and trigger the browser download */
function downloadReport(id) {
  const url = Api.url(API_CONFIG.ENDPOINTS.HISTORY_DOWNLOAD) + (id ? "/" + id : "");
  window.open(url, "_blank");
}

function initHistoryTools() {
  const all = document.getElementById("downloadAllBtn");
  if (all) all.addEventListener("click", function () { downloadReport(""); });

  /* Client-side search filter over the rendered rows */
  const search = document.getElementById("historySearch");
  if (search) {
    search.addEventListener("input", function () {
      const term = search.value.toLowerCase();
      document.querySelectorAll("#historyTableBody tr").forEach(function (tr) {
        tr.style.display = tr.textContent.toLowerCase().includes(term) ? "" : "none";
      });
    });
  }
}

/* --------------------------------------------------------------------------
   7. ADMIN DASHBOARD  ->  /api/admin/stats  &  /api/admin/users
   -------------------------------------------------------------------------- */
async function loadAdmin() {
  if (!document.getElementById("adminPage")) return;

  /* 7.1 Admin summary cards */
  try {
    const stats = await Api.get(API_CONFIG.ENDPOINTS.ADMIN_STATS);
    UI.setText("adminTotalUsers", stats.total_users);
    UI.setText("adminTotalPredictions", stats.total_predictions);
    UI.setText("adminDatasetStatus", stats.dataset_status);
    UI.setText("adminModelStatus", stats.model_status);
    UI.setText("adminDatasetRows", stats.dataset_rows);
    UI.setText("adminModelAccuracy", stats.model_accuracy);
    UI.setText("adminLastTrained", stats.last_trained);
  } catch (error) {
    UI.alert("adminAlert", "Could not load admin statistics: " + error.message, "warning");
  }

  /* 7.2 User management table */
  const body = document.getElementById("usersTableBody");
  if (!body) return;

  try {
    const data = await Api.get(API_CONFIG.ENDPOINTS.ADMIN_USERS);
    const users = (data && data.users) || [];

    if (!users.length) {
      body.innerHTML =
        '<tr><td colspan="7"><div class="state-box"><i class="fa-regular fa-user d-block"></i>' +
        "No registered users yet.</div></td></tr>";
      return;
    }

    body.innerHTML = users
      .map(function (user) {
        const active = String(user.status).toLowerCase() === "active";
        return (
          "<tr>" +
          "<td>" + (user.id || "") + "</td>" +
          "<td><strong>" + (user.name || "") + "</strong></td>" +
          "<td>" + (user.email || "") + "</td>" +
          "<td>" + (user.phone || "") + "</td>" +
          "<td>" + (user.predictions !== undefined ? user.predictions : "") + "</td>" +
          '<td><span class="badge-soft ' + (active ? "badge-green" : "badge-grey") + '">' +
          (user.status || "") + "</span></td>" +
          '<td class="text-end">' +
          '<button class="btn btn-sm btn-agri-outline me-1" data-user-view="' + (user.id || "") + '">' +
          '<i class="fa-regular fa-eye"></i></button>' +
          '<button class="btn btn-sm btn-outline-danger rounded-pill" data-user-delete="' + (user.id || "") + '">' +
          '<i class="fa-regular fa-trash-can"></i></button>' +
          "</td></tr>"
        );
      })
      .join("");

    /* Delete user -> DELETE /api/admin/users/:id */
    body.querySelectorAll("[data-user-delete]").forEach(function (btn) {
      btn.addEventListener("click", async function () {
        if (!confirm("Delete this user?")) return;
        try {
          await Api.request(API_CONFIG.ENDPOINTS.ADMIN_USERS + "/" + btn.dataset.userDelete, {
            method: "DELETE",
          });
          loadAdmin();
        } catch (error) {
          UI.alert("adminAlert", error.message, "danger");
        }
      });
    });
  } catch (error) {
    body.innerHTML =
      '<tr><td colspan="7"><div class="state-box"><i class="fa-solid fa-plug-circle-xmark d-block"></i>' +
      "Unable to reach the server. " + error.message + "</div></td></tr>";
  }
}

/* --------------------------------------------------------------------------
   BOOTSTRAP
   -------------------------------------------------------------------------- */
document.addEventListener("DOMContentLoaded", function () {
  initSidebar();
  loadDashboard();
  initPredictionForm();
  loadPredictionResult();
  loadHistory();
  initHistoryTools();
  loadAdmin();
});
