const $ = (i) => document.getElementById(i);
// What each answer means, in the same order as queries.sql, and which column to draw as bars
const SAY = [
  ['5,343 of the 5,370 orders have at least one priced dish. They average $29.80.', -1],
  [
    'Only 1.1% of lines are missing a dish. That’s small enough to leave out, but worth telling the owner.',
    -1,
  ],
  [
    'The hamburger is first in sales and fifth in money. At $12.95, it earns less than dishes people order less often.',
    3,
  ],
  ['Chicken Tacos are last by a wide margin: 123 sold, about 40% fewer than the next dish.', 4],
  ['Italian earns the most even though Asian dishes sell more. Its prices are higher.', 2],
  [
    'Lunch peaks from noon to 2, dinner from 5 to 7. Between 3 and 4 is the quiet time for prep.',
    1,
  ],
  ['Monday is the busiest day and Wednesday the slowest. Wednesday is the day to test a deal.', 2],
  [
    'The biggest 5% of orders lean Italian: 29.4% of their dishes, against 23.4% in other orders.',
    1,
  ],
  [
    'Steak Torta with Chips & Salsa turns up 1.47 times as often as chance would give. The other pairs are weaker, so I’d only test this one as a combo.',
    3,
  ],
  [
    'No real growth. February looks worse in total only because it’s short. Per day, it was the best month.',
    2,
  ],
];
let db,
  qs = [],
  cur = 0;
const rows = (t) =>
  t
    .trim()
    .split(/\r?\n/)
    .slice(1)
    .map((l) => l.split(',').map((v) => (v === '' ? null : v)));
function show(i) {
  cur = i;
  $('h').textContent = qs[i].title;
  $('say').textContent = SAY[i][0];
  $('sql').value = qs[i].sql;
  list();
  run(SAY[i][1]);
}
function list() {
  $('qs').innerHTML = '';
  qs.forEach((q, i) => {
    const b = document.createElement('button');
    b.textContent = q.title;
    b.id = 'q' + i;
    b.setAttribute('aria-pressed', i === cur);
    b.onclick = () => {
      show(i);
      $('q' + i).focus();
    };
    $('qs').append(b);
  });
}
function run(bar = -1) {
  $('msg').textContent = '';
  $('out').textContent = '';
  let r;
  try {
    r = db.exec($('sql').value).pop();
  } catch (e) {
    $('msg').textContent = 'SQL error: ' + e.message;
    return;
  }
  if (!r) {
    $('msg').textContent = 'That ran, but it returned no rows.';
    return;
  }
  const all = r.values,
    vals = all.slice(0, 200),
    max = bar >= 0 ? Math.max(...vals.map((v) => +v[bar])) : 0,
    t = document.createElement('table'),
    num = r.columns.map((_, c) => vals.every((v) => v[c] === null || typeof v[c] === 'number'));
  const cell = (tr, tag, x, cl) => {
    const d = document.createElement(tag);
    d.textContent = x;
    if (cl) d.className = cl;
    tr.append(d);
    return d;
  };
  const h = t.createTHead().insertRow();
  r.columns.forEach((c, i) => cell(h, 'th', c.replace(/_/g, ' '), num[i] ? 'n' : ''));
  if (max) cell(h, 'th', '');
  const b = t.createTBody();
  vals.forEach((v) => {
    const tr = b.insertRow();
    v.forEach((x, i) =>
      cell(
        tr,
        'td',
        x === null
          ? 'none'
          : typeof x === 'number'
            ? x.toLocaleString('en-US', { maximumFractionDigits: 2 })
            : x,
        num[i] ? 'n' : '',
      ),
    );
    if (max) {
      const i = document.createElement('i');
      i.style.width = (v[bar] / max) * 100 + '%';
      cell(tr, 'td', '', 'b').append(i);
    }
  });
  $('out').append(t);
  if (all.length > 200)
    $('msg').textContent = `Showing the first 200 of ${all.length.toLocaleString('en-US')} rows.`;
}
$('run').onclick = () => run($('sql').value === qs[cur].sql ? SAY[cur][1] : -1);
$('undo').onclick = () => show(cur);
$('sql').onkeydown = (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') $('run').click();
};
const get = (f) =>
  fetch(f).then((r) => {
    if (!r.ok) throw Error(f);
    return r.text();
  });
Promise.all([
  initSqlJs(),
  get('data/menu_items.csv'),
  get('data/order_details.csv'),
  get('queries.json'),
])
  .then(([S, m, o, q]) => {
    const { schema, questions } = JSON.parse(q);
    qs = questions;
    db = new S.Database();
    db.run(schema);
    db.run('BEGIN');
    for (const [n, t] of [
      ['menu_items', m],
      ['order_details', o],
    ]) {
      const d = rows(t),
        s = db.prepare(`INSERT INTO ${n} VALUES (${d[0].map(() => '?')})`);
      d.forEach((r) => s.run(r));
      s.free();
    }
    db.run('COMMIT');
    show(2);
    $('how').onclick = () =>
      import('./tour.js').then(({ tour }) => {
        show(2);
        tour(
          [
            {
              at: '#qs',
              h: 'Start with a question',
              p: 'Each one is something a café owner would ask. Pick any of the ten and its SQL opens on the page.',
            },
            {
              at: '#sql',
              h: 'Read the SQL',
              p: 'SQL is how you ask a database for something. SELECT picks columns, FROM and JOIN pick tables, GROUP BY makes one row per dish, and ORDER BY sorts.',
            },
            {
              at: '#out',
              h: 'Read the answer',
              p: 'This is the real result, worked out in your browser just now. The bars show the column that matters most.',
            },
            {
              at: '#sql',
              h: 'Change it',
              p: 'Try your own query. This one lists the five most expensive dishes.',
              go: () => {
                $('sql').value =
                  'SELECT item_name, category, price\nFROM menu_items\nORDER BY price DESC\nLIMIT 5;';
                run(2);
              },
              label: 'Write and run it',
            },
            {
              at: '.a',
              h: 'You can’t break it',
              p: 'Your changes only live on this page. “Put my query back” brings back the original. A mistake shows an error message that tells you what went wrong.',
              go: () => show(cur),
              label: 'Put my query back',
            },
          ],
          $('how'),
        );
      });
  })
  .catch((e) => {
    $('h').textContent = 'The data didn’t load';
    $('say').textContent = 'Open this page from a web server, not as a file.';
  });
