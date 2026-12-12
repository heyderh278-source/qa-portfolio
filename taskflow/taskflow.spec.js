const { test, expect } = require('@playwright/test');
const { TaskFlowPage } = require('./TaskFlowPage');

test('adding a task', async ({ page }) => {
    const taskflowPage = new TaskFlowPage(page);
    await taskflowPage.open();
    await taskflowPage.fillTask('Купить хлеб');
    await taskflowPage.addTask();
    await expect(taskflowPage.pageStatus).toHaveText('Задача добавлена');
    await expect(taskflowPage.taskList.getByRole('listitem')).toHaveCount(1);
    await expect(taskflowPage.taskList.getByText('Купить хлеб')).toHaveText('Купить хлеб');
});

test('cannot add an empty task', async ({ page }) => {
    const taskflowPage = new TaskFlowPage(page);
    await taskflowPage.open();
    await taskflowPage.addTask();
    await expect(taskflowPage.pageStatus).toHaveText('Введите название задачи');
    await expect(taskflowPage.taskList.getByRole('listitem')).toHaveCount(0);
});

test('filters', async ({ page }) => {
    const taskflowPage = new TaskFlowPage(page);
    await taskflowPage.open();
    await taskflowPage.fillTask('Купить хлеб');
    await taskflowPage.addTask();
    await taskflowPage.fillTask('test');
    await taskflowPage.addTask();
    await taskflowPage.completeTask('Купить хлеб');
    await taskflowPage.selectFilter('completed');
    await expect(taskflowPage.taskList.getByRole('listitem')).toHaveCount(1);
    await expect(taskflowPage.taskList.getByText('Купить хлеб')).toHaveText('Купить хлеб');
    await taskflowPage.selectFilter('active');
    await expect(taskflowPage.taskList.getByRole('listitem')).toHaveCount(1);
    await expect(taskflowPage.taskList.getByText('test')).toHaveText('test');
    await taskflowPage.selectFilter('all');
    await expect(taskflowPage.taskList.getByRole('listitem')).toHaveCount(2);
    await expect(taskflowPage.taskList.getByText('Купить хлеб')).toHaveText('Купить хлеб');
    await expect(taskflowPage.taskList.getByText('test')).toHaveText('test');
});

test('deleting task', async ({ page }) => {
    const taskflowPage = new TaskFlowPage(page);
    await taskflowPage.open();
    await taskflowPage.fillTask('buy gta 6');
    await taskflowPage.addTask();
    await expect(taskflowPage.taskList.getByRole('listitem')).toHaveCount(1);
    await taskflowPage.deleteTask('buy gta 6');
    await expect(taskflowPage.taskList.getByRole('listitem')).toHaveCount(0);
    await expect(taskflowPage.pageStatus).toHaveText('Задача удалена');
});

test('adding whitespace-only task', async ({ page }) => {
    const taskflowPage = new TaskFlowPage(page);
    await taskflowPage.open();
    await taskflowPage.fillTask('    ');
    await taskflowPage.addTask();
    await expect(taskflowPage.taskList.getByRole('listitem')).toHaveCount(0);
    await expect(taskflowPage.pageStatus).toHaveText('Введите название задачи');
});

test('all tasks filter', async ({ page }) => {
    const taskflowPage = new TaskFlowPage(page);
    await taskflowPage.open();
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

test('empty field after adding a task', async ({ page }) => {
    const taskflowPage = new TaskFlowPage(page);
    await taskflowPage.open();
    await taskflowPage.fillTask('write code');
    await taskflowPage.addTask();
    await expect(taskflowPage.taskInput).toHaveValue('');
});

test('deleting one task, leaving the other', async ({ page }) => {
    const taskflowPage = new TaskFlowPage(page);
    await taskflowPage.open();
    await taskflowPage.fillTask('write code');
    await taskflowPage.addTask();
    await taskflowPage.fillTask('test code');
    await taskflowPage.addTask();
    await expect(taskflowPage.taskList.getByRole('listitem')).toHaveCount(2);
    await taskflowPage.deleteTask('write code');
    await expect(taskflowPage.taskList.getByRole('listitem')).toHaveCount(1);
    await expect(taskflowPage.taskList.getByText('test code')).toHaveText('test code');
});

test('uncheck task', async ({ page }) => {
    const taskflowPage = new TaskFlowPage(page);
    await taskflowPage.open();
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
});

test('spaces', async ({ page }) => {
    const taskflowPage = new TaskFlowPage(page);
    await taskflowPage.open();
    await taskflowPage.fillTask(' code ');
    await taskflowPage.addTask();
    await expect(taskflowPage.taskList.getByText('code')).toHaveText('code');
});

test('adding a task with enter', async ({ page }) => {
    const taskflowPage = new TaskFlowPage(page);
    await taskflowPage.open();
    await taskflowPage.fillTask('find a job');
    await taskflowPage.enter();
    await expect(taskflowPage.taskList.getByText('find a job')).toHaveText('find a job');
    await expect(taskflowPage.pageStatus).toHaveText('Задача добавлена');
    await expect(taskflowPage.taskInput).toHaveValue('');
});

test('pressing enter with empty field', async ({ page }) => {
    const taskflowPage = new TaskFlowPage(page);
    await taskflowPage.open();
    await taskflowPage.enter();
    await expect(taskflowPage.taskList.getByRole('listitem')).toHaveCount(0);
    await expect(taskflowPage.taskInput).toHaveValue('');
    await expect(taskflowPage.pageStatus).toHaveText('Введите название задачи');
});

test('deleting completed task from completed filter', async ({ page }) => {
    const taskflowPage = new TaskFlowPage(page);
    await taskflowPage.open();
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

test('deleting similar tasks', async ({ page }) => {
    const taskflowPage = new TaskFlowPage(page);
    await taskflowPage.open();
    await taskflowPage.fillTask('code');
    await taskflowPage.addTask();
    await taskflowPage.fillTask('code');
    await taskflowPage.addTask();
    await expect(taskflowPage.taskList.getByRole('listitem')).toHaveCount(2);
    await taskflowPage.deleteTask('code');
    await expect(taskflowPage.taskList.getByRole('listitem')).toHaveCount(1);
});

test('adding a task after validation error', async ({ page }) => {
    const taskflowPage = new TaskFlowPage(page);
    await taskflowPage.open();
    await taskflowPage.enter();
    await expect(taskflowPage.pageStatus).toHaveText('Введите название задачи');
    await taskflowPage.fillTask('code');
    await taskflowPage.addTask();
    await expect(taskflowPage.pageStatus).toHaveText('Задача добавлена');
    await expect(taskflowPage.taskList.getByRole('listitem')).toHaveCount(1);
    await expect(taskflowPage.taskList.getByText('code')).toHaveText('code');
    await expect(taskflowPage.taskInput).toHaveValue('');
});
