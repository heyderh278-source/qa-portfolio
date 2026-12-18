const path = require('node:path');
const { pathToFileURL } = require('node:url');

class TaskFlowPage {
    constructor(page) {
        this.page = page;
        this.taskInput = this.page.getByLabel('Новая задача');
        this.addtask = this.page.getByRole('button', { name: 'Добавить' });
        this.pageStatus = this.page.getByRole('status');
        this.taskList = this.page.getByRole('list', { name: 'Список задач' });
        this.filter = this.page.getByLabel('Показать');
    }
    async open() {
        const filePath = path.join(__dirname, 'taskflow.html');
        const fileUrl = pathToFileURL(filePath).href;
        await this.page.goto(fileUrl);
    }
    async addTask() {
        await this.addtask.click();
    }
    async fillTask(title) {
        await this.taskInput.fill(title);
    }
    async selectFilter(value) {
        await this.filter.selectOption(value);
    }
    async completeTask(title) {
        const checkbox = this.taskList.getByRole('checkbox', { name: `Выполнено: ${title}` }).first();
        await checkbox.check();
    }
    async deleteTask(name) {
        const deltask = this.taskList.getByRole('listitem').filter({ hasText: name }).getByRole('button', { name: 'Удалить' }).first();
        await deltask.click();
    }
    async uncheckTask(title) {
        const checkbox = this.taskList.getByRole('checkbox', { name: `Выполнено: ${title}` }).first();
        await checkbox.uncheck();
    }
    async enter() {
        await this.taskInput.press('Enter');
    }
}

module.exports = { TaskFlowPage };
