// Draws the projects in data/projects.json and runs the small demos.
const EMAIL = 'trcharlesd@gmail.com';

const $ = (selector, root = document) => root.querySelector(selector);
const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const mailto = (subject) => `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}`;
const link = ({ label, url }) => `<a href="${esc(url)}">${esc(label)}</a>`;

// ---------- Photo frame demo ----------
// The same sum the real frames do: the clock alone decides which photo is due.
const SHOW_STARTED = 1750000000; // seconds since 1970
const SECONDS_PER_PHOTO = 4;
const PHOTOS = ['the lake', 'the sunflower', 'the capybara', 'the cake'];

const show = { cut: false, restingUntil: 0 };

function drawFrames() {
  const now = Date.now();
  const elapsed = Math.floor(now / 1000) - SHOW_STARTED;
  const steps = Math.floor(elapsed / SECONDS_PER_PHOTO);
  const due = steps % PHOTOS.length;
  const resting = now < show.restingUntil;

  document.querySelectorAll('.photo').forEach((photo) => photo.classList.toggle('due', Number(photo.dataset.photo) === due));
  $('#left-house').classList.toggle('resting', resting);
  $('.scene').classList.toggle('cut', show.cut);

  const status = resting
    ? 'The left frame is restarting. Watch which photo it comes back on.'
    : show.cut
      ? 'The network is down. Both frames keep playing from their saved photos, still in step.'
      : 'My family’s photo frames work like these two. Each one reads the clock to decide which photo is due.';
  if ($('#status').textContent !== status) $('#status').textContent = status;
  $('#network').textContent = show.cut ? 'Reconnect it' : 'Cut the network';

  const sum = $('.sum');
  if (sum) {
    $('[data-sum=elapsed]', sum).textContent = elapsed.toLocaleString('en-US');
    $('[data-sum=steps]', sum).textContent = steps.toLocaleString('en-US');
    $('[data-sum=due]', sum).textContent = due;
    $('[data-sum=photo]', sum).textContent = PHOTOS[due];
  }
}

$('#network').addEventListener('click', () => {
  show.cut = !show.cut;
  drawFrames();
});
$('#restart').addEventListener('click', () => {
  show.restingUntil = Date.now() + 3000;
  drawFrames();
  setTimeout(drawFrames, 3050);
});

const calm = matchMedia('(prefers-reduced-motion: reduce)');
let ticker;
function startOrStop() {
  clearInterval(ticker);
  if (!calm.matches) ticker = setInterval(drawFrames, 250);
}
calm.addEventListener('change', startOrStop);

// ---------- Email rules demo ----------
const RULES = [
  'Is the sender off my protected list?',
  'Is it low or medium priority?',
  'Does the model say it can be marked read?',
  'Is the model more than 75% confident?',
  'Is it a kind of mail I allow?',
];
// stopsAt: the rule that says no. RULES.length means every rule said yes.
const MESSAGES = [
  { name: 'Newsletter', stopsAt: 5 },
  { name: 'Note from Mom', stopsAt: 0 },
  { name: 'Overdue bill', stopsAt: 1 },
  { name: 'Shop receipt', stopsAt: 3 },
];

function drawRules(root, chosen) {
  const { stopsAt } = MESSAGES[chosen];
  const read = stopsAt === RULES.length;
  root.querySelectorAll('button').forEach((button, i) => button.setAttribute('aria-pressed', i === chosen));
  $('ol', root).innerHTML = RULES.map((rule, i) => {
    const [answer, style] = i < stopsAt ? ['Yes', ''] : i === stopsAt ? ['No', 'no'] : ['Not asked', 'skipped'];
    return `<li class="${style}"><span>${rule}</span><strong>${answer}</strong></li>`;
  }).join('');
  $('.verdict', root).textContent = read ? 'Marked read' : 'Stays unread';
  $('.verdict', root).classList.toggle('read', read);
}

// ---------- One visual per featured project, named by "visual" in projects.json ----------
const lane = (name, does, steps, style = '') => `
  <div class="lane ${style}">
    <p><strong>${name}</strong> ${does}</p>
    <ol>${steps.map((step) => `<li>${step}</li>`).join('')}</ol>
  </div>`;

const VISUALS = {
  clock: () => `
    <div class="sum">
      <p>The sum the two frames above are doing right now, sped up to four seconds a photo:</p>
      <div><span>Seconds since the show started</span><strong data-sum="elapsed"></strong></div>
      <div><span>Divided by four, rounded down</span><strong data-sum="steps"></strong></div>
      <div><span>Remainder after dividing by four photos</span><strong data-sum="due"></strong></div>
      <div class="answer"><span>So both frames show</span><strong data-sum="photo"></strong></div>
    </div>`,

  gateways: () =>
    lane('webhook-router', 'brings events in.', [
      'A service sends an event',
      'The gateway checks its key',
      'A private tunnel carries it home',
      'The router delivers it to a service on its list',
    ]) +
    lane('edge-mcp', 'answers questions.', [
      'Claude asks about the house',
      'The gateway checks who signed in',
      'Only the tools I listed exist',
      'Home answers, read-only',
    ], 'warm'),

  gates: () => `
    <div class="gates">
      <div class="picks" role="group" aria-label="Pick a sample message">
        ${MESSAGES.map(({ name }) => `<button type="button">${name}</button>`).join('')}
      </div>
      <ol></ol>
      <p class="verdict" aria-live="polite"></p>
      <p class="note">Made-up messages, real rules.</p>
    </div>`,

  // Start and end times from the logs in the bug report, as a share of the 36 minutes shown.
  dreams: () => `
    <figure>
      <ol class="dreams">
        <li style="width:72.4%"><strong>First dream</strong><span>26 min</span></li>
        <li style="margin-left:46.2%;width:45.7%"><strong>Second</strong><span>17 min</span></li>
        <li style="margin-left:60.1%"><strong>Third</strong><span>15 min</span></li>
      </ol>
      <figcaption><span>03:01 UTC</span><span>One job, from my server’s logs</span><span>03:37 UTC</span></figcaption>
    </figure>`,
};

// ---------- Projects ----------
function story(project) {
  const visual = VISUALS[project.visual]?.() ?? '';
  const question = `<h2>${esc(project.question)}</h2>`;
  const text = `<p class="prose">${esc(project.story)}</p>`;
  const more = project.more ? `<p class="prose">${esc(project.more)}</p>` : '';
  const findings = project.findings
    ? `<div class="split start">${project.findings.map((f) => `
        <article class="finding">
          <p class="status">${esc(f.status)}</p>
          <h3>${esc(f.title)}</h3>
          <p class="prose">${esc(f.text)}</p>
          ${f.link ? `<p class="source">${link(f.link)}</p>` : ''}
        </article>`).join('')}</div>`
    : '';
  const ask = project.ask ? `<p class="ask"><a href="${esc(mailto(project.ask.subject))}">${esc(project.ask.text)}</a></p>` : '';
  const facts = `<div class="facts"><span>${esc((project.tags ?? []).join(', '))}</span>${(project.links ?? []).map(link).join('')}</div>`;

  const body = project.layout === 'stack'
    ? `<div class="wrap stack">
        <div class="split end">${question}${text}</div>
        ${visual}
        ${findings}
        ${more ? `<div class="split start">${more}<div>${ask}${facts}</div></div>` : `<div class="foot">${ask}${facts}</div>`}
      </div>`
    : `<div class="wrap split${project.visual === 'gates' ? ' start' : ''}">
        <div class="column">${question}${text}${more}${ask}${facts}</div>
        ${visual}
        ${findings}
      </div>`;
  return `<section class="band ${esc(project.tone ?? 'white')}" id="${esc(project.id)}">${body}</section>`;
}

function drawProjects(projects) {
  const featured = projects.filter((project) => project.placement === 'featured');
  const small = projects.filter((project) => project.placement === 'small');

  $('#minute-list').innerHTML = featured
    .map((p) => `<li><a href="#${esc(p.id)}">${esc(p.title)}</a><p>${esc(p.summary)}</p></li>`)
    .join('');
  $('#stories').innerHTML = featured.map(story).join('');
  $('#small-list').innerHTML = small
    .map((p) => `<li><strong>${esc(p.title)}</strong><span>${esc(p.summary)}</span><span>${(p.links ?? []).map(link).join('')}</span></li>`)
    .join('');
  $('#small').hidden = small.length === 0;

  const gates = $('.gates');
  if (gates) {
    gates.querySelectorAll('button').forEach((button, i) => button.addEventListener('click', () => drawRules(gates, i)));
    drawRules(gates, 0);
  }
}

async function start() {
  drawFrames();
  startOrStop();
  try {
    const response = await fetch('data/projects.json', { cache: 'no-cache' });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    drawProjects(await response.json());
    drawFrames();
    // The sections did not exist when the page opened, so follow a link such as /#honcho now.
    if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  } catch (error) {
    console.error('Could not load data/projects.json:', error);
    $('#minute-list').innerHTML = '<li><p>The project list didn’t load. You can find my work on <a href="https://github.com/TcDrozd">GitHub</a>.</p></li>';
  }
}

start();
