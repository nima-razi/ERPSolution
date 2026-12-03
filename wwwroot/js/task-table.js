const taskStorageKey = 'erpsolution.tasks';
const taskTableBody = document.getElementById('taskTableBody');
const taskStorageError = document.getElementById('taskStorageError');
const taskTableEmptyState = document.getElementById('taskTableEmptyState');
const issueReportCount = document.getElementById('issueReportCount');
const resolvingIssueCount = document.getElementById('resolvingIssueCount');
const addTaskForm = document.getElementById('addTaskForm');
let tasks = [];
let dismissedResolvingReportIds = [];

function showTaskStorageError(message) {
    taskStorageError.textContent = message;
    taskStorageError.classList.remove('d-none');
}

function updateTaskTableEmptyState() {
    taskTableEmptyState.hidden = tasks.length > 0;
}

function renderTask(task) {
    const row = document.createElement('tr');
    [task.employeeName, task.taskName || 'Assigned task'].forEach(value => {
        const cell = document.createElement('td');
        cell.textContent = value;
        row.appendChild(cell);
    });

    const actionCell = document.createElement('td');
    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.className = 'btn btn-sm btn-danger';
    deleteButton.textContent = 'Delete';
    deleteButton.setAttribute('aria-label', `Delete task for ${task.employeeName}`);
    deleteButton.addEventListener('click', () => removeTask(task, row));
    actionCell.appendChild(deleteButton);
    row.appendChild(actionCell);
    taskTableBody.appendChild(row);
    updateTaskTableEmptyState();
}

function saveTaskState(updatedTasks, updatedDismissedReportIds) {
    try {
        localStorage.setItem(taskStorageKey, JSON.stringify({
            tasks: updatedTasks,
            dismissedResolvingReportIds: updatedDismissedReportIds
        }));
        return true;
    } catch (error) {
        console.error('Unable to save task changes to browser storage.', error);
        showTaskStorageError('The task change could not be saved in this browser. Check browser storage availability and try again.');
        return false;
    }
}

function updateIssueCounts() {
    const reportElements = Array.from(document.querySelectorAll('#reportCatalog [data-report-id]'));
    const reportIds = new Set(reportElements.map(reportElement => Number(reportElement.dataset.reportId)));
    const activeReportIds = new Set(tasks
        .map(task => task.reportId)
        .filter(reportId => reportIds.has(reportId)));

    issueReportCount.textContent = String(reportIds.size - activeReportIds.size);
    resolvingIssueCount.textContent = String(activeReportIds.size);
}

function removeTask(task, row) {
    const updatedTasks = tasks.filter(savedTask => savedTask !== task);
    const updatedDismissedReportIds = Number.isInteger(task.reportId)
        ? [...new Set([...dismissedResolvingReportIds, task.reportId])]
        : dismissedResolvingReportIds;

    if (!saveTaskState(updatedTasks, updatedDismissedReportIds)) {
        return;
    }

    tasks = updatedTasks;
    dismissedResolvingReportIds = updatedDismissedReportIds;
    row.remove();
    updateTaskTableEmptyState();
    updateIssueCounts();
    taskStorageError.classList.add('d-none');
}

try {
    const savedTasks = localStorage.getItem(taskStorageKey);
    if (savedTasks !== null) {
        const parsedState = JSON.parse(savedTasks);
        const parsedTasks = Array.isArray(parsedState) ? parsedState : parsedState.tasks;
        const parsedDismissedReportIds = Array.isArray(parsedState)
            ? []
            : parsedState.dismissedResolvingReportIds;

        if (!Array.isArray(parsedTasks) || parsedTasks.some(task =>
            task === null || typeof task.employeeName !== 'string' ||
            (task.taskName !== undefined && typeof task.taskName !== 'string') ||
            (task.reportId !== undefined && !Number.isInteger(task.reportId))) ||
            !Array.isArray(parsedDismissedReportIds) || parsedDismissedReportIds.some(reportId => !Number.isInteger(reportId))) {
            throw new Error('Saved task data has an unexpected format.');
        }
        tasks = parsedTasks;
        dismissedResolvingReportIds = parsedDismissedReportIds;
    }
} catch (error) {
    console.error('Unable to load saved tasks from browser storage.', error);
    showTaskStorageError('Saved tasks could not be loaded from this browser. You can still add tasks; adding one will replace invalid saved data.');
}

let addedResolvingIssues = false;
const resolvingReports = document.querySelectorAll('#reportCatalog [data-report-id][data-resolving="true"]');
const employeeOptions = Array.from(document.getElementById('taskEmployee').options)
    .filter(option => option.value !== '');

if (employeeOptions.length > 0) {
    resolvingReports.forEach(reportElement => {
        const reportId = Number(reportElement.dataset.reportId);
        if (tasks.some(task => task.reportId === reportId) || dismissedResolvingReportIds.includes(reportId)) {
            return;
        }

        const employee = employeeOptions[Math.floor(Math.random() * employeeOptions.length)];
        tasks.push({
            reportId,
            employeeName: employee.text,
            taskName: reportElement.dataset.reportName
        });
        addedResolvingIssues = true;
    });
}

tasks.forEach(renderTask);
updateIssueCounts();

if (addedResolvingIssues) {
    saveTaskState(tasks, dismissedResolvingReportIds);
}

addTaskForm.addEventListener('submit', event => {
    event.preventDefault();

    const reportSelect = document.getElementById('taskReport');
    const employeeSelect = document.getElementById('taskEmployee');
    const reportId = Number(reportSelect.value);
    const task = {
        reportId,
        employeeName: employeeSelect.options[employeeSelect.selectedIndex].text,
        taskName: reportSelect.options[reportSelect.selectedIndex].text
    };
    const updatedTasks = [...tasks, task];
    const updatedDismissedReportIds = dismissedResolvingReportIds.filter(id => id !== reportId);

    if (!saveTaskState(updatedTasks, updatedDismissedReportIds)) {
        return;
    }

    tasks = updatedTasks;
    dismissedResolvingReportIds = updatedDismissedReportIds;
    renderTask(task);
    updateIssueCounts();
    taskStorageError.classList.add('d-none');
    event.currentTarget.reset();
    bootstrap.Modal.getOrCreateInstance(document.getElementById('addTaskModal')).hide();
});
