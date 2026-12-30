const tasks = [
  { title: 'Buy milk', done: false },
  { title: 'Book train tickets', done: true },
  { title: 'Water the plants', done: false },
];

function remainingLabel(items) {
  const count = items.filter(item => !item.done).length;
  return count === 1 ? '1 item left' : count + ' items left';
}

function listView(items, filter = 'all') {
  let visible = items;
  if (filter === 'active') visible = items.filter(item => !item.done);
  if (filter === 'completed') visible = items.filter(item => item.done);
  return { visible, remaining: remainingLabel(items) };
}

// The browser loads this file directly. Node uses the same functions in tests.
if (typeof module !== 'undefined') {
  module.exports = { tasks, listView };
}
