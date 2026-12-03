const reportTaskStorageKey = 'erpsolution.tasks';
const reportStatusError = document.getElementById('reportStatusError');

function showReportStatusError(message) {
    reportStatusError.textContent = message;
    reportStatusError.classList.remove('d-none');
}

function updateReportStatuses() {
    try {
        const savedState = localStorage.getItem(reportTaskStorageKey);
        const parsedState = savedState === null ? { tasks: [] } : JSON.parse(savedState);
        const tasks = Array.isArray(parsedState) ? parsedState : parsedState.tasks;

        if (!Array.isArray(tasks) || tasks.some(task =>
            task === null || (task.reportId !== undefined && !Number.isInteger(task.reportId)))) {
            throw new Error('Saved task data has an unexpected format.');
        }

        const activeReportIds = new Set(tasks
            .map(task => task.reportId)
            .filter(Number.isInteger));

        document.querySelectorAll('[data-report-id][data-report-status]').forEach(report => {
            const inProgress = activeReportIds.has(Number(report.dataset.reportId));
            report.textContent = inProgress ? 'In progress' : 'Waiting';
            report.className = inProgress ? 'badge bg-warning' : 'badge bg-danger';
        });

        reportStatusError.classList.add('d-none');
    } catch (error) {
        console.error('Unable to load report status from browser task storage.', error);
        showReportStatusError('Report statuses could not be updated from saved tasks in this browser.');
    }
}

updateReportStatuses();
window.addEventListener('storage', event => {
    if (event.key === reportTaskStorageKey) {
        updateReportStatuses();
    }
});
