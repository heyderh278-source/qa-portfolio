const { test, expect } = require('@playwright/test');
const { TaskFlowPage } = require('./TaskFlowPage');

test.describe('TaskFlow', () => {
    let taskflowPage;

    test.beforeEach(async ({ page }) => {
        taskflowPage = new TaskFlowPage(page);
        await taskflowPage.open();
    });

    test('adding a task', async () => {
        await taskflowPage.fillTask('Купить хлеб');
        await taskflowPage.addTask();
        await expect(taskflowPage.pageStatus).toHaveText('Задача добавлена');
        await expect(taskflowPage.taskList.getByRole('listitem')).toHaveCount(1);
        await expect(taskflowPage.taskList.getByText('Купить хлеб')).toHaveText('Купить хлеб');
    });

    test('cannot add an empty task', async () => {
        await taskflowPage.addTask();
        await expect(taskflowPage.pageStatus).toHaveText('Введите название задачи');
        await expect(taskflowPage.taskList.getByRole('listitem')).toHaveCount(0);
    });

    test('filters', async () => {
        await taskflowPage.fillTask('Купить хлеб');
        await taskflowPage.addTask();
        await taskflowPage.fillTask('test');
        await taskflowPage.addTask();
        await taskflowPage.completeTask('Купить хлеб');
        await taskflowPage.selectFilter('completed');
        await expect(taskflowPage.taskList.getByRole('listitem')).toHaveCount(1);
        await expect(taskflowPage.taskList.getByText('Купить хлеб')).toHaveText('Купить хлеб');
        await expect(taskflowPage.taskList.getByText('test')).toBeHidden();
        await taskflowPage.selectFilter('active');
        await expect(taskflowPage.taskList.getByRole('listitem')).toHaveCount(1);
        await expect(taskflowPage.taskList.getByText('test')).toHaveText('test');
        await expect(taskflowPage.taskList.getByText('Купить хлеб')).toBeHidden();
        await taskflowPage.selectFilter('all');
        await expect(taskflowPage.taskList.getByRole('listitem')).toHaveCount(2);
        await expect(taskflowPage.taskList.getByText('Купить хлеб')).toHaveText('Купить хлеб');
        await expect(taskflowPage.taskList.getByText('test')).toHaveText('test');
    });

    test('deleting task', async () => {
        await taskflowPage.fillTask('buy gta 6');
        await taskflowPage.addTask();
        await expect(taskflowPage.taskList.getByRole('listitem')).toHaveCount(1);
        await taskflowPage.deleteTask('buy gta 6');
        await expect(taskflowPage.taskList.getByRole('listitem')).toHaveCount(0);
        await expect(taskflowPage.pageStatus).toHaveText('Задача удалена');
    });

    test('adding whitespace-only task', async () => {
        await taskflowPage.fillTask('    ');
        await taskflowPage.addTask();
        await expect(taskflowPage.taskList.getByRole('listitem')).toHaveCount(0);
        await expect(taskflowPage.pageStatus).toHaveText('Введите название задачи');
    });

    test('all tasks filter', async () => {
        await taskflowPage.fillTask('write code');
        await taskflowPage.addTask();
        await taskflowPage.completeTask('write code');
        await taskflowPage.fillTask('test code');
        await taskflowPage.addTask();
        await taskflowPage.selectFilter('all');
        await expect(taskflowPage.taskList.getByRole('listitem')).toHaveCount(2);
        await expect(taskflowPage.taskList.getByText('write code')).toHaveText('write code');
        await expect(taskflowPage.taskList.getByText('test code')).toHaveText('test code');
    });

    test('empty field after adding a task', async () => {
        await taskflowPage.fillTask('write code');
        await taskflowPage.addTask();
        await expect(taskflowPage.taskInput).toHaveValue('');
    });

    test('deleting one task, leaving the other', async () => {
        await taskflowPage.fillTask('write code');
        await taskflowPage.addTask();
        await taskflowPage.fillTask('test code');
        await taskflowPage.addTask();
        await expect(taskflowPage.taskList.getByRole('listitem')).toHaveCount(2);
        await taskflowPage.deleteTask('write code');
        await expect(taskflowPage.taskList.getByRole('listitem')).toHaveCount(1);
        await expect(taskflowPage.taskList.getByText('test code')).toHaveText('test code');
    });

    test('uncheck task', async () => {
        await taskflowPage.fillTask('code');
        await taskflowPage.addTask();
        await taskflowPage.completeTask('code');
        await expect(taskflowPage.taskList.getByRole('checkbox', { name: 'Выполнено: code' })).toBeChecked();
        await taskflowPage.selectFilter('completed');
        await expect(taskflowPage.taskList.getByText('code')).toHaveCSS('text-decoration-line', 'line-through');
        await expect(taskflowPage.taskList.getByRole('listitem')).toHaveCount(1);
        await taskflowPage.selectFilter('active');
        await expect(taskflowPage.taskList.getByRole('listitem')).toHaveCount(0);
        await taskflowPage.selectFilter('all');
        await taskflowPage.uncheckTask('code');
        await expect(taskflowPage.taskList.getByRole('checkbox', { name: 'Выполнено: code' })).not.toBeChecked();
        await expect(taskflowPage.taskList.getByText('code')).toHaveCSS('text-decoration-line', 'none');
        await taskflowPage.selectFilter('completed');
        await expect(taskflowPage.taskList.getByRole('listitem')).toHaveCount(0);
        await taskflowPage.selectFilter('active');
        await expect(taskflowPage.taskList.getByRole('listitem')).toHaveCount(1);
        await expect(taskflowPage.taskList.getByRole('checkbox', { name: 'Выполнено: code' })).not.toBeChecked();
    });

    test('spaces', async () => {
        await taskflowPage.fillTask(' code ');
        await taskflowPage.addTask();
        await expect(taskflowPage.taskList.getByText('code')).toHaveText('code');
    });

    test('adding a task with enter', async () => {
        await taskflowPage.fillTask('find a job');
        await taskflowPage.enter();
        await expect(taskflowPage.taskList.getByText('find a job')).toHaveText('find a job');
        await expect(taskflowPage.pageStatus).toHaveText('Задача добавлена');
        await expect(taskflowPage.taskInput).toHaveValue('');
    });

    test('pressing enter with empty field', async () => {
        await taskflowPage.enter();
        await expect(taskflowPage.taskList.getByRole('listitem')).toHaveCount(0);
        await expect(taskflowPage.taskInput).toHaveValue('');
        await expect(taskflowPage.pageStatus).toHaveText('Введите название задачи');
    });

    test('pressing enter with spaces', async () => {
        await taskflowPage.fillTask('     ');
        await taskflowPage.enter();
        await expect(taskflowPage.taskList.getByRole('listitem')).toHaveCount(0);
        await expect(taskflowPage.pageStatus).toHaveText('Введите название задачи');
    });

    test('deleting completed task from completed filter', async () => {
        await taskflowPage.fillTask('code');
        await taskflowPage.addTask();
        await taskflowPage.fillTask('test');
        await taskflowPage.addTask();
        await taskflowPage.completeTask('code');
        await taskflowPage.selectFilter('completed');
        await expect(taskflowPage.taskList.getByRole('listitem')).toHaveCount(1);
        await expect(taskflowPage.taskList.getByText('code')).toHaveText('code');
        await taskflowPage.selectFilter('active');
        await expect(taskflowPage.taskList.getByRole('listitem')).toHaveCount(1);
        await expect(taskflowPage.taskList.getByText('test')).toHaveText('test');
        await taskflowPage.selectFilter('completed');
        await taskflowPage.deleteTask('code');
        await expect(taskflowPage.taskList.getByRole('listitem')).toHaveCount(0);
        await taskflowPage.selectFilter('all');
        await expect(taskflowPage.taskList.getByRole('listitem')).toHaveCount(1);
        await expect(taskflowPage.taskList.getByText('test')).toHaveText('test');
    });

    test('deleting similar tasks', async () => {
        await taskflowPage.fillTask('code');
        await taskflowPage.addTask();
        await taskflowPage.fillTask('code');
        await taskflowPage.addTask();
        await expect(taskflowPage.taskList.getByRole('listitem')).toHaveCount(2);
        await taskflowPage.deleteTask('code');
        await expect(taskflowPage.taskList.getByRole('listitem')).toHaveCount(1);
    });

    test('similar tasks', async () => {
        await taskflowPage.fillTask('code');
        await taskflowPage.addTask();
        await taskflowPage.fillTask('code');
        await taskflowPage.addTask();
        await expect(taskflowPage.pageStatus).toHaveText('Задача добавлена');
        await expect(taskflowPage.taskList.getByRole('listitem')).toHaveCount(2);
        const task = taskflowPage.taskList.getByText('code').first();
        await expect(task).toHaveText('code');
    });

    test('adding a task after validation error', async () => {
        await taskflowPage.enter();
        await expect(taskflowPage.pageStatus).toHaveText('Введите название задачи');
        await taskflowPage.fillTask('code');
        await taskflowPage.addTask();
        await expect(taskflowPage.pageStatus).toHaveText('Задача добавлена');
        await expect(taskflowPage.taskList.getByRole('listitem')).toHaveCount(1);
        await expect(taskflowPage.taskList.getByText('code')).toHaveText('code');
        await expect(taskflowPage.taskInput).toHaveValue('');
    });

    test('initial state', async () => {
        await expect(taskflowPage.taskInput).toHaveValue('');
        await expect(taskflowPage.taskList.getByRole('listitem')).toHaveCount(0);
        await expect(taskflowPage.filter).toHaveValue('all');
        await expect(taskflowPage.pageStatus).toHaveText('');
    });

    test('special symbols', async () => {
        await taskflowPage.fillTask('buy <b>bread</b> & milk!');
        await taskflowPage.addTask();
        await expect(taskflowPage.taskList.getByText('buy <b>bread</b> & milk!')).toHaveText('buy <b>bread</b> & milk!');
        await expect(taskflowPage.pageStatus).toHaveText('Задача добавлена');
        await expect(taskflowPage.taskInput).toHaveValue('');
    });

    test('completing one of similar tasks', async () => {
        await taskflowPage.fillTask('code');
        await taskflowPage.addTask();
        await taskflowPage.fillTask('code');
        await taskflowPage.addTask();
        await taskflowPage.completeTask('code');
        await taskflowPage.selectFilter('completed');
        await expect(taskflowPage.taskList.getByRole('listitem')).toHaveCount(1);
        await taskflowPage.selectFilter('active');
        await expect(taskflowPage.taskList.getByRole('listitem')).toHaveCount(1);
        await taskflowPage.selectFilter('all');
        await expect(taskflowPage.taskList.getByRole('listitem')).toHaveCount(2);
    });

    test('long task', async () => {
        const task = 'code'.repeat(150);
        await taskflowPage.fillTask(task);
        await taskflowPage.addTask();
        await expect(taskflowPage.taskList.getByRole('listitem')).toHaveCount(1);
        await expect(taskflowPage.taskList.getByText(task)).toHaveText(task);
        await expect(taskflowPage.taskInput).toHaveValue('');
    });

    test('deleting all tasks and adding a new one', async () => {
        await taskflowPage.fillTask('code');
        await taskflowPage.addTask();
        await taskflowPage.fillTask('test');
        await taskflowPage.addTask();
        await taskflowPage.deleteTask('code');
        await expect(taskflowPage.pageStatus).toHaveText('Задача удалена');
        await taskflowPage.deleteTask('test');
        await expect(taskflowPage.pageStatus).toHaveText('Задача удалена');
        await expect(taskflowPage.taskList.getByRole('listitem')).toHaveCount(0);
        await taskflowPage.fillTask('write');
        await taskflowPage.addTask();
        await expect(taskflowPage.pageStatus).toHaveText('Задача добавлена');
        await expect(taskflowPage.taskList.getByRole('listitem')).toHaveCount(1);
        await expect(taskflowPage.taskList.getByText('write')).toHaveText('write');
    });

    test('unchecking one of similar tasks', async () => {
        await taskflowPage.fillTask('code');
        await taskflowPage.addTask();
        await taskflowPage.fillTask('code');
        await taskflowPage.addTask();
        await taskflowPage.completeTask('code');
        await taskflowPage.selectFilter('completed');
        await expect(taskflowPage.taskList.getByRole('listitem')).toHaveCount(1);
        await taskflowPage.selectFilter('all');
        await taskflowPage.uncheckTask('code');
        await taskflowPage.selectFilter('completed');
        await expect(taskflowPage.taskList.getByRole('listitem')).toHaveCount(0);
        await taskflowPage.selectFilter('active');
        await expect(taskflowPage.taskList.getByRole('listitem')).toHaveCount(2);
    });

    test('adding a task on narrow viewport', async () => {
        await taskflowPage.page.setViewportSize({
            width: 375,
            height: 812
        });
        await expect(taskflowPage.taskInput).toBeVisible();
        await taskflowPage.fillTask('code');
        await taskflowPage.addTask();
        await expect(taskflowPage.taskList.getByText('code')).toBeVisible();
        await expect(taskflowPage.addtask).toBeVisible();
        await expect(taskflowPage.filter).toBeVisible();
    });

    test('tasks disappear after reload', async () => {
        await taskflowPage.fillTask('code');
        await taskflowPage.addTask();
        await taskflowPage.fillTask('test');
        await taskflowPage.addTask();
        await taskflowPage.completeTask('test');
        await taskflowPage.selectFilter('active');
        await expect(taskflowPage.taskList.getByRole('listitem')).toHaveCount(1);
        await expect(taskflowPage.taskList.getByText('code')).toHaveText('code');
        await taskflowPage.selectFilter('completed');
        await expect(taskflowPage.taskList.getByRole('listitem')).toHaveCount(1);
        await expect(taskflowPage.taskList.getByText('test')).toHaveText('test');
        await taskflowPage.selectFilter('all');
        await expect(taskflowPage.taskList.getByRole('listitem')).toHaveCount(2);
        await taskflowPage.open();
        await expect(taskflowPage.taskInput).toHaveValue('');
        await expect(taskflowPage.taskList.getByRole('listitem')).toHaveCount(0);
        await expect(taskflowPage.filter).toHaveValue('all');
        await expect(taskflowPage.pageStatus).toHaveText('');
    });

    test('deleting active task from active filter', async () => {
        await taskflowPage.fillTask('code');
        await taskflowPage.enter();
        await taskflowPage.fillTask('test');
        await taskflowPage.enter();
        await taskflowPage.completeTask('code');
        await taskflowPage.selectFilter('active');
        await expect(taskflowPage.taskList.getByRole('listitem')).toHaveCount(1);
        await expect(taskflowPage.taskList.getByText('test')).toHaveText('test');
        await taskflowPage.deleteTask('test');
        await expect(taskflowPage.taskList.getByRole('listitem')).toHaveCount(0);
        await taskflowPage.selectFilter('completed');
        await expect(taskflowPage.taskList.getByRole('listitem')).toHaveCount(1);
        await expect(taskflowPage.taskList.getByText('code')).toHaveText('code');
        await taskflowPage.selectFilter('all');
        await expect(taskflowPage.taskList.getByRole('listitem')).toHaveCount(1);
    });

    test('filter switching keeps task completed', async () => {
        await taskflowPage.fillTask('code');
        await taskflowPage.addTask();
        await taskflowPage.completeTask('code');
        await taskflowPage.selectFilter('completed');
        await expect(taskflowPage.taskList.getByRole('listitem')).toHaveCount(1);
        await taskflowPage.selectFilter('active');
        await expect(taskflowPage.taskList.getByRole('listitem')).toHaveCount(0);
        await taskflowPage.selectFilter('all');
        await expect(taskflowPage.taskList.getByRole('listitem')).toHaveCount(1);
        await taskflowPage.selectFilter('active');
        await expect(taskflowPage.taskList.getByRole('listitem')).toHaveCount(0);
        await taskflowPage.selectFilter('completed');
        await expect(taskflowPage.taskList.getByRole('listitem')).toHaveCount(1);
        await expect(taskflowPage.taskList.getByRole('checkbox', { name: 'Выполнено: code' })).toBeChecked();
    });

    test('empty filters', async () => {
        await taskflowPage.selectFilter('completed');
        await expect(taskflowPage.taskList.getByRole('listitem')).toHaveCount(0);
        await taskflowPage.selectFilter('active');
        await expect(taskflowPage.taskList.getByRole('listitem')).toHaveCount(0);
        await taskflowPage.selectFilter('all');
        await expect(taskflowPage.taskList.getByRole('listitem')).toHaveCount(0);
    });
});
