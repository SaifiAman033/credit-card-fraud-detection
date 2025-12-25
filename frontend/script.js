let finalData = [];
let pieChart = null;
let barChart = null;

/* ================= UPLOAD FILE ================= */

async function uploadFile() {
  const fileInput = document.getElementById("fileInput");
  if (!fileInput.files.length) {
    alert("Please select a CSV file");
    return;
  }

  const formData = new FormData();
  formData.append("file", fileInput.files[0]);

  try {
    const response = await fetch("http://127.0.0.1:5000/predict-dataset", {
      method: "POST",
      body: formData
    });

    if (!response.ok) throw new Error("Backend error");

    const result = await response.json();
    finalData = result.data;

    /* -------- Percentage -------- */
    document.getElementById("percentageText").innerHTML =
      `Fraud Percentage: <span>${result.percentage}%</span>`;

    /* -------- Stats -------- */
    document.getElementById("totalCount").innerText =
      result.genuine + result.fraud;

    document.getElementById("fraudCount").innerText =
      result.fraud;

    document.getElementById("genuineCount").innerText =
      result.genuine;

    /* -------- Table (ONLY 200 rows) -------- */
    populateTable(finalData.slice(0, 200));

    /* -------- Charts (slight delay for smooth UI) -------- */
    setTimeout(() => {
      drawCharts(result.genuine, result.fraud);
    }, 100);

  } catch (err) {
    console.error(err);
    alert("Backend not reachable");
  }
}

/* ================= TABLE ================= */

function populateTable(data) {
  const tableBody = document.getElementById("tableBody");
  tableBody.innerHTML = "";

  data.forEach((row, index) => {
    const badge =
      row.Prediction === "Fraud"
        ? `<span class="badge fraud">Fraud</span>`
        : `<span class="badge genuine">Genuine</span>`;

    tableBody.innerHTML += `
      <tr>
        <td>${index + 1}</td>
        <td>${row.Amount}</td>
        <td>${row.Amount}</td>
        <td>${badge}</td>
      </tr>
    `;
  });
}

/* ================= CHARTS ================= */

function drawCharts(genuine, fraud) {
  const pieCtx = document.getElementById("pieChart").getContext("2d");
  const barCtx = document.getElementById("barChart").getContext("2d");

  if (pieChart) pieChart.destroy();
  if (barChart) barChart.destroy();

  /* ---- PIE CHART (SMALL) ---- */
  pieChart = new Chart(pieCtx, {
    type: "pie",
    data: {
      labels: ["Genuine", "Fraud"],
      datasets: [{
        data: [genuine, fraud],
        backgroundColor: ["#4CAF50", "#F44336"]
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false }
      }
    }
  });

  /* ---- BAR CHART (CONTROLLED SIZE) ---- */
  barChart = new Chart(barCtx, {
    type: "bar",
    data: {
      labels: ["Genuine", "Fraud"],
      datasets: [{
        data: [genuine, fraud],
        backgroundColor: ["#4CAF50", "#F44336"],
        borderRadius: 8,
        barThickness: 45
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false }
      },
      scales: {
        y: {
          beginAtZero: true
        }
      }
    }
  });
}

/* ================= DOWNLOAD CSV ================= */

function downloadCSV() {
  fetch("http://127.0.0.1:5000/download", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(finalData)
  })
    .then(res => res.blob())
    .then(blob => {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "fraud_result.csv";
      a.click();
    });
}

/* ================= BUTTON BIND ================= */

document.getElementById("downloadBtn")
  .addEventListener("click", downloadCSV);
