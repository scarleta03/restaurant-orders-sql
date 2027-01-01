const $ = (id) => document.getElementById(id);

// My answer to each question, in the same order as queries.sql
const ANSWERS = [
  '$159,217.90 in three months. An average order is $29.80.',
  'About 1 in 90 lines doesn’t say which dish it was. I left those out, but the owner should know.',
  'Hamburgers sell the most, but Korean Beef Bowls bring in the most money. A hamburger is only $12.95.',
  'I’d cut the Chicken Tacos. They sold 123 in three months. The next lowest dish sold 205.',
  'Italian. Asian dishes sell more, but Italian ones cost more.',
  'Noon to 2, then 5 to 7. Between 3 and 4 it’s slow enough to prep for dinner.',
  'Monday is the busiest and Wednesday is the slowest. I’d try a Wednesday deal.',
  'More Italian food. It’s 29% of what the top 5% of orders get, and 23% of everyone else’s.',
  'Steak Torta with Chips & Salsa. They show up together 47% more than you’d expect by luck, so I’d try a combo.',
  'Not really. February looks bad because it’s a short month. Per day it was the best one.',
];

let db;
let questions = [];
let current = 0;

function showQuestions() {
  $('questions').innerHTML = questions
    .map(
      (q, i) =>
        `<li><button data-i="${i}" ${i === current ? 'aria-current="true"' : ''}><span>${i + 1}</span>${q.title}</button></li>`,
    )
    .join('');
}

function open(i) {
  current = i;
  $('number').textContent = 'No. ' + String(i + 1).padStart(5, '0');
  $('title').textContent = questions[i].title;
  $('answer').textContent = ANSWERS[i];
  $('sql').value = questions[i].sql;
  showQuestions();
  run();
}

function run() {
  const sql = $('sql').value;
  $('error').textContent = '';
  $('result').innerHTML = '';
  $('tables').textContent = ['order_details', 'menu_items'].filter((t) => sql.includes(t)).join(', ') || '?';
  $('count').textContent = '0';

  let answer;
  try {
    // If there are several statements, show the last one
    answer = db.exec(sql).pop();
  } catch (e) {
    $('error').textContent = 'That didn’t run: ' + e.message;
    return;
  }
  if (!answer) {
    $('error').textContent = 'That ran, but nothing came back.';
    return;
  }

  $('count').textContent = answer.values.length.toLocaleString('en-US');
  $('result').append(makeTable(answer.columns, answer.values.slice(0, 200)));
  if (answer.values.length > 200) $('error').textContent = 'These are the first 200 rows.';
}

const MONEY = ['price', 'revenue', 'avg_order', 'revenue_per_day'];

function makeTable(columns, rows) {
  const isNumber = columns.map((_, c) => rows.every((r) => r[c] === null || typeof r[c] === 'number'));
  const table = document.createElement('table');

  const addCell = (row, tag, value, c) => {
    const cell = document.createElement(tag);
    if (value === null) cell.textContent = 'none';
    else if (MONEY.includes(columns[c]) && tag === 'td')
      cell.textContent = '$' + value.toLocaleString('en-US', { minimumFractionDigits: 2 });
    else if (typeof value === 'number') cell.textContent = value.toLocaleString('en-US', { maximumFractionDigits: 2 });
    else cell.textContent = value;
    if (isNumber[c]) cell.className = 'amount';
    row.append(cell);
  };

  const head = table.createTHead().insertRow();
  columns.forEach((name, c) => addCell(head, 'th', name.replace(/_/g, ' '), c));

  const body = table.createTBody();
  for (const values of rows) {
    const row = body.insertRow();
    values.forEach((value, c) => addCell(row, 'td', value, c));
  }
  return table;
}

// Turn a csv file into rows. An empty cell means the value is missing.
function readCsv(text) {
  const lines = text.trim().split(/\r?\n/).slice(1);
  return lines.map((line) => line.split(',').map((value) => (value === '' ? null : value)));
}

function fillTable(name, rows) {
  const blanks = rows[0].map(() => '?').join(', ');
  const insert = db.prepare(`INSERT INTO ${name} VALUES (${blanks})`);
  for (const row of rows) insert.run(row);
  insert.free();
}

async function getText(file) {
  const response = await fetch(file);
  if (!response.ok) throw Error(file);
  return response.text();
}

async function start() {
  const [SQL, menu, orders, saved] = await Promise.all([
    initSqlJs(),
    getText('data/menu_items.csv'),
    getText('data/order_details.csv'),
    getText('queries.json'),
  ]);
  const { schema, questions: list } = JSON.parse(saved);
  questions = list;

  db = new SQL.Database();
  db.run(schema);
  db.run('BEGIN');
  fillTable('menu_items', readCsv(menu));
  fillTable('order_details', readCsv(orders));
  db.run('COMMIT');
  open(2);
}

$('questions').onclick = (e) => {
  const button = e.target.closest('button');
  if (!button) return;
  const i = +button.dataset.i;
  open(i);
  document.querySelector(`[data-i="${i}"]`).focus({ preventScroll: true });
  if (innerWidth <= 900) document.querySelector('.check').scrollIntoView();
};
for (const button of document.querySelectorAll('[data-sql]')) {
  button.onclick = () => {
    $('sql').value = button.dataset.sql;
    run();
  };
}
$('run').onclick = run;
$('undo').onclick = () => open(current);
$('sql').onkeydown = (e) => {
  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) run();
};

start().catch(() => {
  $('title').textContent = 'The orders didn’t load';
  $('answer').textContent = 'This page needs a web server to run.';
});
