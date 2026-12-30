const list = document.querySelector('#task-list');
const remaining = document.querySelector('#remaining');
const progress = document.querySelector('progress');
const filters = document.querySelectorAll('#filters button');
const empty = document.querySelector('#empty');
let selected = 'all';

for (const button of filters) {
  button.addEventListener('click', () => {
    selected = button.value;
    render();
  });
}

for (const task of tasks) {
  const row = document.createElement('li');
  const label = document.createElement('label');
  const box = document.createElement('input');
  box.type = 'checkbox';
  box.checked = task.done;
  box.addEventListener('change', () => {
    task.done = box.checked;
    render();
    if (row.hidden) {
      const next = list.querySelector('li:not([hidden]) input');
      const currentFilter = document.querySelector('button[aria-pressed="true"]');
      (next || currentFilter).focus();
    }
  });
  label.append(box, task.title);
  row.append(label);
  list.append(row);
}

function render() {
  const view = listView(tasks, selected);
  for (const button of filters) {
    button.setAttribute('aria-pressed', String(button.value === selected));
  }
  tasks.forEach((task, index) => {
    list.children[index].hidden = !view.visible.includes(task);
  });
  list.hidden = view.visible.length === 0;
  empty.hidden = !list.hidden;
  empty.textContent = selected === 'active' ? 'All caught up!' : 'No completed tasks yet.';
  remaining.textContent = view.remaining;
  progress.max = tasks.length;
  progress.value = tasks.filter(task => task.done).length;
}

render();
