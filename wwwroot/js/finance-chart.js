const financeChartElement = document.getElementById('financeChart');

if (financeChartElement) {
    const salaryExpenses = Number(financeChartElement.dataset.salaryExpenses);
    const customerPayments = Number(financeChartElement.dataset.customerPayments);

    new Chart(financeChartElement, {
        type: 'doughnut',
        data: {
            labels: ['Expenses (employee salaries €/MM)', 'Income (customer payments €/MM)'],
            datasets: [{
                data: [salaryExpenses, customerPayments],
                backgroundColor: ['#c0392b', '#218c74'],
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                tooltip: {
                    callbacks: {
                        label: context => `${context.label}: ${context.parsed.toLocaleString()}`
                    }
                }
            }
        }
    });
}
