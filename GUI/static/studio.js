import {cat, indicators, detail, block, massSection, heat, thermo, validation} from './results.js';
import {simulation, sankey, energy} from './plots.js';
import {bindOptimizer, optimizerView} from './optimizer.js';

const $ = id => document.getElementById(id);
const form = $('settings');
const buttons = [...document.querySelectorAll('nav button')];
let current = cat.reference;
let page = 'plant';
let scope = 'Global';
let unit = 'CRY-1';
let selector;
let math;
let disposeLab;
let ticket = 0;
let delay;
let timer;

function mathjax(element) {
  math ??= new Promise((resolve, reject) => {
    window.MathJax = {startup: {typeset: false}};
    const tag = document.createElement('script');
    tag.src = '/static/vendor/mathjax/tex-svg.js';
    tag.onload = () => resolve(MathJax.startup.promise);
    tag.onerror = reject;
    document.head.append(tag);
  });
  math = math.then(() => MathJax.typesetPromise([element]));
  math.catch(() => {});
}

function toast(message) {
  const notice = $('notice');
  (document.fullscreenElement || document.body).append(notice);
  notice.textContent = message;
  notice.hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => notice.hidden = true, 4200);
}

function status(error = '') {
  document.body.classList.toggle('invalid', Boolean(error));
  $('warning').textContent = error || (current.notes || []).join(' ');
  $('warning').hidden = !$('warning').textContent;
  for (const id of ['save', 'csv', 'pdf']) $(id).disabled = Boolean(error);
  if (error) $('detail').hidden = true;
}

function show(id) {
  unit = id;
  const article = $('detail').querySelector('article');
  window.MathJax?.typesetClear?.([article]);
  article.innerHTML = detail(id, current);
  $('detail').hidden = false;
  mathjax(article);
}

function scientificSimulation() {
  return simulation(current, false) +
    massSection(current, 'Global') +
    heat(current) +
    thermo(current) +
    validation(current);
}

function render() {
  const view = $('results');
  disposeLab?.();
  disposeLab = undefined;
  window.MathJax?.typesetClear?.([view]);

  const isPlant = page === 'plant';
  const isSimulation = page === 'sim';
  $('work').hidden = isPlant;
  $('plant').hidden = !isPlant;
  form.hidden = !isSimulation;
  $('work').classList.toggle('with-form', isSimulation);

  const selected = buttons.find(button => button.dataset.page === page);
  buttons.forEach(button => button.classList.toggle('active', button === selected));
  $('heading').textContent = selected?.textContent || 'CuCrystal Studio';
  $('crumb').textContent = isPlant
    ? 'CuSO₄·5H₂O  /  Cristallisation directe'
    : 'PROCÉDÉ INDUSTRIEL  /  ' + String(buttons.indexOf(selected) + 1).padStart(2, '0');
  $('mode').textContent = current.params.mode === 'imposed' ? 'Rendement imposé' : 'Calcul calibré à 25 °C';
  $('kpis').innerHTML = indicators(current);

  view.innerHTML = '';
  if (isPlant) {
    if (!$('detail').hidden) show(unit);
  } else if (isSimulation) {
    view.innerHTML = scientificSimulation();
  } else if (page === 'mass') {
    view.innerHTML = massSection(current, scope);
    $('scope').onchange = () => { scope = $('scope').value; render(); };
    sankey(current);
  } else if (page === 'heat') {
    view.innerHTML = heat(current);
    energy(current);
  } else if (page === 'thermo') {
    view.innerHTML = thermo(current);
  } else if (page === 'optimizer') {
    view.innerHTML = optimizerView(cat);
    bindOptimizer(current, cat, applyOptimized, toast);
  } else if (page === 'lab') {
    view.innerHTML = block('Visualisation cristalline · CuSO₄·5H₂O', $('labTemplate').innerHTML) + thermo(current);
    const host = view.firstElementChild;
    import('./lab.js').then(({microscope}) => {
      if (host.isConnected) disposeLab = microscope(host);
    }).catch(() => toast('La visualisation cristalline nécessite WebGL.'));
  } else if (page === 'check') {
    view.innerHTML = validation(current);
  }

  if (view.querySelector('.formula')) mathjax(view);
  lucide.createIcons();
}

function navigate(next) {
  if (page === 'plant' && next !== 'plant') {
    if (document.fullscreenElement) document.exitFullscreen();
    $('close').click();
  }
  page = next;
  render();
  window.scrollTo(0, 0);
}

buttons.forEach(button => button.onclick = () => navigate(button.dataset.page));
$('mode').onclick = () => navigate('sim');

document.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (button?.dataset.unit) {
    unit = button.dataset.unit;
    if (page !== 'plant') navigate('plant');
    show(unit);
  }
  if (button?.dataset.balance) {
    scope = button.dataset.balance;
    navigate('mass');
  }
});

function setForm(params) {
  for (const [key, value] of Object.entries(params)) form.elements[key].value = value;
  form.elements.yieldPct.disabled = params.mode !== 'imposed';
}

async function post(action, params) {
  const response = await fetch('/api/' + action, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(params),
  });
  if (!response.ok) throw Error((await response.json()).error || 'Échec du calcul.');
  return response;
}

function recalculate() {
  const request = ++ticket;
  clearTimeout(delay);
  form.elements.yieldPct.disabled = form.elements.mode.value !== 'imposed';
  const data = Object.fromEntries(Object.keys(cat.defaults).map(key => [
    key, key === 'mode' ? form.elements.mode.value : form.elements[key].valueAsNumber,
  ]));
  status('Calcul en cours…');
  delay = setTimeout(async () => {
    try {
      const result = await (await post('a', data)).json();
      if (ticket !== request) return;
      current = result;
      selector?.update(current);
      status();
      render();
    } catch (error) {
      if (ticket === request) status(error.message + ' Résultats suspendus.');
    }
  }, 230);
}

async function applyOptimized(params) {
  try {
    const result = await (await post('a', {...current.params, ...params, mode: 'calibrated'})).json();
    ++ticket;
    clearTimeout(delay);
    current = result;
    setForm(current.params);
    selector?.update(current);
    status();
    navigate('sim');
    toast('Configuration optimisée appliquée à la simulation.');
  } catch (error) {
    toast(error.message);
  }
}

form.oninput = recalculate;
form.onsubmit = event => event.preventDefault();

function restore() {
  ++ticket;
  clearTimeout(delay);
  current = cat.reference;
  setForm(current.params);
  status();
  selector?.update(current);
  render();
  toast('Paramètres de référence restaurés.');
}

form.onreset = event => { event.preventDefault(); restore(); };
$('restore').onclick = restore;

function download(blob, extension) {
  const anchor = document.createElement('a');
  anchor.href = URL.createObjectURL(blob);
  anchor.download = 'CuCrystal.' + extension;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(anchor.href), 4000);
}

for (const extension of ['pdf', 'csv']) $(extension).onclick = async () => {
  try { download(await (await post(extension, current.params)).blob(), extension); }
  catch (error) { toast(error.message); }
};

$('save').onclick = () => download(
  new Blob([JSON.stringify(current.params, null, 2)], {type: 'application/json'}), 'json',
);
$('open').onclick = () => $('file').click();
$('file').onchange = async () => {
  const file = $('file').files[0];
  $('file').value = '';
  if (!file) return;
  try {
    if (file.size > 64000) throw Error();
    const params = JSON.parse(await file.text());
    if (!Object.keys(cat.defaults).every(key => Object.hasOwn(params, key))) throw Error();
    const result = await (await post('a', params)).json();
    ++ticket;
    clearTimeout(delay);
    current = result;
    setForm(current.params);
    status();
    selector?.update(current);
    render();
    toast('Configuration chargée.');
  } catch {
    toast('Configuration invalide. Données conservées.');
  }
};

setForm(current.params);
render();
status();
import('./scene.js').then(({mount}) => {
  selector = mount(cat.layout, current.streams, show);
  selector.update(current);
}).catch(error => {
  console.error(error);
  $('scene').innerHTML = '<p class="webgl-fallback">WebGL indisponible. Les calculs et les bilans restent accessibles.</p>';
});
