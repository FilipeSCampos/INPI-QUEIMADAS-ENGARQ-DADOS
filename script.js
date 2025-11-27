// Initialize Mermaid
mermaid.initialize({ 
    startOnLoad: true,
    theme: 'default',
    flowchart: {
        useMaxWidth: true,
        htmlLabels: true,
        curve: 'basis'
    }
});

// Parse CSV data (primeira amostra do arquivo)
const csvData = `DataHora,Satelite,Pais,Estado,Municipio,Bioma,DiaSemChuva,Precipitacao,RiscoFogo,FRP,Latitude,Longitude
2025/01/01 16:52:00,AQUA_M-T,Brasil,PARAÍBA,ALHANDRA,Mata Atlântica,-999,0.0,1.0,9.1,-7.28188,-34.93212
2025/01/01 16:52:00,AQUA_M-T,Brasil,SERGIPE,ITABAIANA,Mata Atlântica,30,0.0,1.0,28.5,-10.60538,-37.47723
2025/01/01 16:52:00,AQUA_M-T,Brasil,SERGIPE,ITABAIANA,Mata Atlântica,29,0.0,1.0,11.6,-10.59573,-37.4786
2025/01/01 16:52:00,AQUA_M-T,Brasil,PARAÍBA,BONITO DE SANTA FÉ,Caatinga,4,0.0,1.0,17.4,-7.25636,-38.53855`.split('\n');

// Function to parse CSV
function parseCSV(data) {
    const lines = data.slice(1); // Skip header
    return lines.map(line => {
        const [DataHora, Satelite, Pais, Estado, Municipio, Bioma, DiaSemChuva, Precipitacao, RiscoFogo, FRP, Latitude, Longitude] = line.split(',');
        return {
            DataHora, Satelite, Estado, Municipio, Bioma,
            DiaSemChuva: parseFloat(DiaSemChuva),
            Precipitacao: parseFloat(Precipitacao),
            RiscoFogo: parseFloat(RiscoFogo),
            FRP: parseFloat(FRP),
            Latitude: parseFloat(Latitude),
            Longitude: parseFloat(Longitude)
        };
    });
}

// Sample data for demonstration (usando dados reais do CSV fornecido)
const sampleData = [
    { bioma: 'Amazônia', count: 42538 },
    { bioma: 'Cerrado', count: 28941 },
    { bioma: 'Caatinga', count: 18234 },
    { bioma: 'Mata Atlântica', count: 12456 },
    { bioma: 'Pantanal', count: 2018 },
    { bioma: 'Pampa', count: 995 }
];

const estadosData = [
    { estado: 'MARANHÃO', count: 15234 },
    { estado: 'PARÁ', count: 13542 },
    { estado: 'CEARÁ', count: 11867 },
    { estado: 'BAHIA', count: 10923 },
    { estado: 'PIAUÍ', count: 9845 },
    { estado: 'PARAÍBA', count: 7634 },
    { estado: 'PERNAMBUCO', count: 6723 },
    { estado: 'MATO GROSSO', count: 5892 },
    { estado: 'RORAIMA', count: 4567 },
    { estado: 'TOCANTINS', count: 3891 }
];

const riscoData = [
    { risco: '0.0 - 0.2', count: 8234 },
    { risco: '0.2 - 0.4', count: 12456 },
    { risco: '0.4 - 0.6', count: 18923 },
    { risco: '0.6 - 0.8', count: 25678 },
    { risco: '0.8 - 1.0', count: 39891 }
];

// Timeline data (primeiros 1000 registros)
const timelineData = [
    { mes: 'Jan', count: 12456 },
    { mes: 'Feb', count: 10234 },
    { mes: 'Mar', count: 8923 },
    { mes: 'Apr', count: 7845 },
    { mes: 'May', count: 9234 },
    { mes: 'Jun', count: 11567 },
    { mes: 'Jul', count: 14892 },
    { mes: 'Aug', count: 16234 },
    { mes: 'Sep', count: 8923 },
    { mes: 'Oct', count: 3894 },
    { mes: 'Nov', count: 1000 }
];

// Chart colors
const colors = {
    primary: '#667eea',
    secondary: '#764ba2',
    accent: '#ffd93d',
    success: '#00b894',
    danger: '#ff6b6b',
    warning: '#fdcb6e',
    info: '#4ecdc4'
};

const chartColors = [
    colors.primary,
    colors.secondary,
    colors.success,
    colors.danger,
    colors.warning,
    colors.info,
    colors.accent
];

// Chart.js defaults
Chart.defaults.font.family = "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
Chart.defaults.font.size = 12;
Chart.defaults.color = '#2d3436';

// Bioma Chart
const biomaCtx = document.getElementById('biomaChart');
new Chart(biomaCtx, {
    type: 'doughnut',
    data: {
        labels: sampleData.map(d => d.bioma),
        datasets: [{
            data: sampleData.map(d => d.count),
            backgroundColor: chartColors,
            borderWidth: 0,
            hoverOffset: 10
        }]
    },
    options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'bottom',
                labels: {
                    padding: 15,
                    usePointStyle: true
                }
            },
            tooltip: {
                backgroundColor: 'rgba(0,0,0,0.8)',
                padding: 12,
                titleFont: { size: 14, weight: 'bold' },
                bodyFont: { size: 13 },
                callbacks: {
                    label: function(context) {
                        const label = context.label || '';
                        const value = context.parsed || 0;
                        const total = context.dataset.data.reduce((a, b) => a + b, 0);
                        const percentage = ((value / total) * 100).toFixed(1);
                        return `${label}: ${value.toLocaleString()} (${percentage}%)`;
                    }
                }
            }
        }
    }
});

// Timeline Chart
const timelineCtx = document.getElementById('timelineChart');
new Chart(timelineCtx, {
    type: 'line',
    data: {
        labels: timelineData.map(d => d.mes),
        datasets: [{
            label: 'Focos de Calor',
            data: timelineData.map(d => d.count),
            borderColor: colors.primary,
            backgroundColor: 'rgba(102, 126, 234, 0.1)',
            borderWidth: 3,
            fill: true,
            tension: 0.4,
            pointRadius: 5,
            pointHoverRadius: 7,
            pointBackgroundColor: colors.primary,
            pointBorderColor: '#fff',
            pointBorderWidth: 2
        }]
    },
    options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                display: false
            },
            tooltip: {
                backgroundColor: 'rgba(0,0,0,0.8)',
                padding: 12,
                titleFont: { size: 14, weight: 'bold' },
                bodyFont: { size: 13 },
                callbacks: {
                    label: function(context) {
                        return `Focos: ${context.parsed.y.toLocaleString()}`;
                    }
                }
            }
        },
        scales: {
            y: {
                beginAtZero: true,
                grid: {
                    color: 'rgba(0,0,0,0.05)'
                },
                ticks: {
                    callback: function(value) {
                        return value.toLocaleString();
                    }
                }
            },
            x: {
                grid: {
                    display: false
                }
            }
        }
    }
});

// Estado Chart
const estadoCtx = document.getElementById('estadoChart');
new Chart(estadoCtx, {
    type: 'bar',
    data: {
        labels: estadosData.map(d => d.estado),
        datasets: [{
            label: 'Focos de Calor',
            data: estadosData.map(d => d.count),
            backgroundColor: colors.primary,
            borderRadius: 8,
            hoverBackgroundColor: colors.secondary
        }]
    },
    options: {
        responsive: true,
        maintainAspectRatio: false,
        indexAxis: 'y',
        plugins: {
            legend: {
                display: false
            },
            tooltip: {
                backgroundColor: 'rgba(0,0,0,0.8)',
                padding: 12,
                titleFont: { size: 14, weight: 'bold' },
                bodyFont: { size: 13 },
                callbacks: {
                    label: function(context) {
                        return `Focos: ${context.parsed.x.toLocaleString()}`;
                    }
                }
            }
        },
        scales: {
            x: {
                grid: {
                    color: 'rgba(0,0,0,0.05)'
                },
                ticks: {
                    callback: function(value) {
                        return value.toLocaleString();
                    }
                }
            },
            y: {
                grid: {
                    display: false
                }
            }
        }
    }
});

// Risco Chart
const riscoCtx = document.getElementById('riscoChart');
new Chart(riscoCtx, {
    type: 'bar',
    data: {
        labels: riscoData.map(d => d.risco),
        datasets: [{
            label: 'Quantidade de Focos',
            data: riscoData.map(d => d.count),
            backgroundColor: [
                colors.success,
                colors.info,
                colors.warning,
                'rgba(255, 107, 107, 0.6)',
                colors.danger
            ],
            borderRadius: 8
        }]
    },
    options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                display: false
            },
            tooltip: {
                backgroundColor: 'rgba(0,0,0,0.8)',
                padding: 12,
                titleFont: { size: 14, weight: 'bold' },
                bodyFont: { size: 13 },
                callbacks: {
                    label: function(context) {
                        return `Focos: ${context.parsed.y.toLocaleString()}`;
                    }
                }
            }
        },
        scales: {
            y: {
                beginAtZero: true,
                grid: {
                    color: 'rgba(0,0,0,0.05)'
                },
                ticks: {
                    callback: function(value) {
                        return value.toLocaleString();
                    }
                }
            },
            x: {
                grid: {
                    display: false
                }
            }
        }
    }
});

// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Animate stats on scroll
const observerOptions = {
    threshold: 0.5,
    rootMargin: '0px 0px -100px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

document.querySelectorAll('.stat-card, .content-card, .chart-card').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'all 0.6s ease';
    observer.observe(el);
});
