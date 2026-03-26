let phChart, turbidityChart;
const maxDataPoints = 20;

function initCharts() {
    const phCtx = document.getElementById('phChart').getContext('2d');
    const turbCtx = document.getElementById('turbidityChart').getContext('2d');

    // pH Gradient (Blue)
    const phGradient = phCtx.createLinearGradient(0, 0, 0, 140);
    phGradient.addColorStop(0, 'rgba(59, 130, 246, 0.4)');
    phGradient.addColorStop(1, 'rgba(59, 130, 246, 0.0)');

    // Turbidity Gradient (Yellow/Orange)
    const turbGradient = turbCtx.createLinearGradient(0, 0, 0, 140);
    turbGradient.addColorStop(0, 'rgba(234, 179, 8, 0.4)');
    turbGradient.addColorStop(1, 'rgba(234, 179, 8, 0.0)');

    const commonOptions = {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 500 },
        plugins: {
            legend: { display: false },
            tooltip: { enabled: false }
        },
        scales: {
            x: {
                display: false, // Hide x axis
            },
            y: {
                display: false, // Hide y axis
                beginAtZero: true
            }
        },
        elements: {
            point: {
                radius: 0 // Hide points
            },
            line: {
                tension: 0.4 // Smooth curves
            }
        },
        layout: {
            padding: 0
        }
    };

    phChart = new Chart(phCtx, {
        type: 'line',
        data: {
            labels: [],
            datasets: [{
                data: [],
                borderColor: '#60a5fa', // Light blue
                backgroundColor: phGradient,
                borderWidth: 2,
                fill: true
            }]
        },
        options: { ...commonOptions, scales: { ...commonOptions.scales, y: { ...commonOptions.scales.y, suggestedMin: 0, suggestedMax: 14 } } }
    });

    turbidityChart = new Chart(turbCtx, {
        type: 'line',
        data: {
            labels: [],
            datasets: [{
                data: [],
                borderColor: '#facc15', // Yellow
                backgroundColor: turbGradient,
                borderWidth: 2,
                fill: true
            }]
        },
        options: { ...commonOptions, scales: { ...commonOptions.scales, y: { ...commonOptions.scales.y, suggestedMin: 0, suggestedMax: 10 } } }
    });
}

function updateCharts(timeStr, ph, turbidity) {
    phChart.data.labels.push(timeStr);
    phChart.data.datasets[0].data.push(ph);

    turbidityChart.data.labels.push(timeStr);
    turbidityChart.data.datasets[0].data.push(turbidity);

    if (phChart.data.labels.length > maxDataPoints) {
        phChart.data.labels.shift();
        phChart.data.datasets[0].data.shift();

        turbidityChart.data.labels.shift();
        turbidityChart.data.datasets[0].data.shift();
    }

    phChart.update();
    turbidityChart.update();
}

function updateUI(data) {
    const ph = data.ph;
    const turbidity = data.turbidity;
    // timestamp is in format: MM/DD/YYYY hh:mm:ss A
    const parts = data.timestamp.split(' ');
    const datePart = parts[0];
    const timePart = parts[1] + ' ' + parts[2];
    
    const evalResult = data.evaluation;

    // Update Top Cards
    document.getElementById('current-ph').innerText = ph.toFixed(1);
    document.getElementById('current-turbidity').innerText = turbidity.toFixed(1);
    
    const statusPill = document.getElementById('status-pill');
    document.getElementById('water-status').innerText = evalResult.status;
    document.getElementById('water-suggestion').innerText = evalResult.suggestion;

    if (evalResult.isSafe) {
        statusPill.className = 'status-pill safe';
    } else {
        statusPill.className = 'status-pill unsafe';
    }

    // Update Charts
    updateCharts(timePart, ph, turbidity);

    // Update Table
    const tbody = document.getElementById('history-table-body');
    const tr = document.createElement('tr');
    
    const statusClass = evalResult.isSafe ? 'safe' : 'unsafe';

    tr.innerHTML = `
        <td>${datePart}</td>
        <td>${timePart}</td>
        <td>${ph.toFixed(1)}</td>
        <td>${turbidity.toFixed(1)} NTU</td>
        <td class="status-cell ${statusClass}">${evalResult.status}</td>
        <td class="suggestion-cell">${evalResult.suggestion}</td>
    `;
    
    tbody.insertBefore(tr, tbody.firstChild);

    // Restrict table rows
    if (tbody.children.length > 50) {
        tbody.removeChild(tbody.lastChild);
    }
}

async function fetchSensorData() {
    try {
        const response = await fetch('/api/data');
        const data = await response.json();
        updateUI(data);
    } catch (err) {
        console.error("Error fetching data: ", err);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    initCharts();
    fetchSensorData(); // Initial load

    // Setup periodic polling
    setInterval(fetchSensorData, 4000); // 4 seconds
});
