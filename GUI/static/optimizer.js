import {block, cards, f, table} from './results.js';
import {plot} from './plots.js';

const $ = id => document.getElementById(id);
const metricRows = [
  ['hydrate', 'Production d’hydrate', 'kg/h'],
  ['recovery', 'Récupération Cu', '%'],
  ['purity', 'Pureté apparente', '%'],
  ['specific', 'Énergie spécifique', 'kWh/t'],
];

let latest;

const modeOptions = modes => Object.entries(modes).map(([key, spec]) =>
  `<option value="${key}">${spec.label}</option>`).join('');

export function optimizerView(catalog) {
  const variables = Object.values(catalog.optimizer.variables);
  return block('Optimiseur intelligent de procédés',
    `<p>Calcul réel à partir du moteur Python du scénario A. L’alimentation est figée pendant chaque campagne : l’optimiseur ne peut donc pas réduire le débit pour diminuer artificiellement l’énergie.</p>
    <div class="optimizer-controls">
      <label>Mode d’optimisation <select id="optimizer-mode">${modeOptions(catalog.optimizer.modes)}</select></label>
      <button class="primary" id="run-optimizer"><i data-lucide="play"></i> Lancer le calcul</button>
      <button id="export-optimizer" disabled><i data-lucide="file-down"></i> Exporter les résultats</button>
    </div>
    <div class="decision-grid">${variables.map(spec => `<article><b>${spec.label}</b><span>${f(spec.bounds[0])} – ${f(spec.bounds[1])} ${spec.unit}</span><small>${spec.reason}</small></article>`).join('')}</div>
    <p class="note">Variables exclues : alimentation, cuivre, fer, acidité, eau de lavage, perte imposée et rendement imposé. Le moteur ne fournit pas de relation exploitable pour les optimiser sans inventer de modèle.</p>
    <div id="optimizer-output" aria-live="polite"><p>Choisissez un mode puis lancez une campagne.</p></div>`);
}

function constraintTable(limits, selected) {
  const tests = selected.constraints || {};
  const rows = [
    ['Production d’hydrate', `≥ ${f(limits.min_hydrate)} kg/h`, tests.production],
    ['Récupération cuivre', `≥ ${f(limits.min_recovery)} %`, tests.recovery],
    ['Pureté apparente', `≥ ${f(limits.min_purity)} %`, tests.purity],
    ['Capacité séchage', `≤ ${limits.max_dryers} unités`, tests.capacity],
  ];
  return table(['Contrainte', 'Seuil', 'Marge normalisée'], rows.map(([name, threshold, value]) => [name, threshold, f(value, 5)]));
}

function comparison(baseline, selected) {
  return table(['Indicateur', 'Référence de campagne', 'Configuration retenue', 'Écart', 'Unité'],
    metricRows.map(([key, label, unit]) => {
      const initial = baseline.metrics[key], value = selected.metrics[key];
      return [label, f(initial), f(value), f(value - initial), unit];
    }));
}

function historyTable(result) {
  const rows = result.tested || [];
  return table(['Essai', 'Évap. kg/h', 'l₁ %', 'l₂ %', 'Séchage %', 'Récup. %', 'Pureté %', 'kWh/t', 'Faisable'],
    rows.map((row, index) => [index + 1, f(row.params.evap), f(row.params.l1), f(row.params.l2), f(row.params.dry),
      f(row.metrics.recovery), f(row.metrics.purity), f(row.metrics.specific), row.feasible ? 'Oui' : 'Non']));
}

function renderOutcome(result, onApply, toast) {
  const host = $('optimizer-output');
  if (!host) return;
  const selected = result.selected;
  const multi = result.mode === 'multi';
  host.innerHTML =
    `<section class="optimizer-result">
      <div class="optimizer-title"><div><h2>${result.mode_info.label}</h2><p>${result.mode_info.objective} · ${result.mode_info.engine}</p></div><span class="run-state">Calcul terminé</span></div>
      ${cards([
        ['Production retenue', selected.metrics.hydrate, 'kg/h'],
        ['Récupération retenue', selected.metrics.recovery, '%'],
        ['Pureté retenue', selected.metrics.purity, '%'],
        ['Énergie retenue', selected.metrics.specific, 'kWh/t'],
      ])}
      <div class="optimizer-actions"><button class="primary" id="apply-optimizer"><i data-lucide="factory"></i> Appliquer à la simulation</button></div>
    </section>` +
    block('Comparaison avec le procédé de référence', comparison(result.baseline, selected)) +
    block('Contraintes physiques et opératoires', `<p>Alimentation commune : ${f(result.fixed_feed.feed)} kg/h, Cu ${f(result.fixed_feed.cu)} g/L, Fe ${f(result.fixed_feed.fe)} g/L, acide ${f(result.fixed_feed.acid)} g/L. Les contraintes empêchent toute réduction excessive de production, récupération ou pureté.</p>${constraintTable(result.constraints, selected)}`) +
    block(multi ? 'Front de Pareto interactif' : 'Convergence de l’optimisation', `<div id="optimizer-main-plot" class="plot"></div>${multi ? '<p>Sélectionnez un point directement dans le graphique pour l’utiliser comme configuration retenue.</p>' : ''}`) +
    block('Échantillon des configurations évaluées', `<p>${result.algorithm.evaluations} évaluations réelles du moteur Python. Les essais affichés sont échantillonnés pour garder l’interface et l’export lisibles ; les essais non faisables restent visibles afin de tracer les contraintes.</p>${historyTable(result)}`);
  lucide.createIcons();
  $('apply-optimizer').onclick = () => onApply(selected.params);
  drawMainPlot(result, toast, onApply);
}

function drawMainPlot(result, toast, onApply) {
  if (result.mode === 'multi') {
    const rows = result.pareto || [];
    const promise = plot('optimizer-main-plot', [{
      x: rows.map(row => row.metrics.specific), y: rows.map(row => row.metrics.recovery),
      text: rows.map((row, index) => `Point ${index + 1}<br>Pureté ${f(row.metrics.purity)} %<br>Évaporation ${f(row.params.evap)} kg/h`),
      customdata: rows.map((_, index) => index), type: 'scatter', mode: 'markers',
      marker: {size: rows.map(row => row === result.selected ? 15 : 10), color: rows.map(row => row.metrics.purity), colorscale: 'Viridis', colorbar: {title: 'Pureté %'}},
      name: 'Pareto',
    }], {xaxis: {title: {text: 'Énergie spécifique (kWh/t)'}, gridcolor: '#263d55'}, yaxis: {title: {text: 'Récupération Cu (%)'}, gridcolor: '#263d55'}, showlegend: false});
    promise?.then(() => {
      const el = $('optimizer-main-plot');
      el?.on('plotly_click', event => {
        const index = event.points[0].customdata;
        result.selected = rows[index];
        renderOutcome(result, onApply, toast);
        toast(`Point de Pareto ${index + 1} sélectionné.`);
      });
    });
    return;
  }
  const history = result.history || [];
  const key = result.mode === 'recovery' ? 'recovery' : result.mode === 'purity' ? 'purity' : 'specific';
  const label = result.mode === 'energy' ? 'Énergie spécifique (kWh/t)' : result.mode === 'recovery' ? 'Récupération Cu (%)' : 'Pureté apparente (%)';
  plot('optimizer-main-plot', [{x: history.map(row => row.iteration), y: history.map(row => row.metrics[key]), type: 'scatter', mode: 'lines+markers', name: label, line: {color: '#55d8f6'}}],
    {showlegend: false, xaxis: {title: {text: 'Itération'}, gridcolor: '#263d55'}, yaxis: {title: {text: label}, gridcolor: '#263d55'}});
}

function downloadResult(result) {
  const headers = ['evap_kg_h', 'l1_pct', 'l2_pct', 'dry_pct', 'hydrate_kg_h', 'recovery_pct', 'purity_pct', 'specific_kwh_t', 'feasible'];
  const rows = (result.pareto || result.tested || []).map(row => [row.params.evap, row.params.l1, row.params.l2, row.params.dry,
    row.metrics.hydrate, row.metrics.recovery, row.metrics.purity, row.metrics.specific, row.feasible]);
  const csv = [headers, ...rows].map(row => row.join(';')).join('\n');
  const blob = new Blob([csv], {type: 'text/csv;charset=utf-8'});
  const anchor = document.createElement('a');
  anchor.href = URL.createObjectURL(blob); anchor.download = `CuCrystal-optimisation-${result.mode}.csv`; anchor.click();
  setTimeout(() => URL.revokeObjectURL(anchor.href), 4000);
}

export function bindOptimizer(current, catalog, onApply, toast) {
  const run = $('run-optimizer');
  const exportButton = $('export-optimizer');
  if (!run || !exportButton) return;
  run.onclick = async () => {
    run.disabled = true;
    run.innerHTML = '<i data-lucide="loader-circle"></i> Calcul en cours…';
    lucide.createIcons();
    try {
      const response = await fetch('/api/optimize', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({mode: $('optimizer-mode').value, params: current.params})});
      const data = await response.json();
      if (!response.ok) throw Error(data.error || 'Échec de l’optimisation.');
      latest = data;
      renderOutcome(data, onApply, toast);
      exportButton.disabled = false;
    } catch (error) {
      $('optimizer-output').innerHTML = `<p class="note">${error.message}</p>`;
    } finally {
      run.disabled = false;
      run.innerHTML = '<i data-lucide="play"></i> Lancer le calcul';
      lucide.createIcons();
    }
  };
  exportButton.onclick = () => latest && downloadResult(latest);
}

export function comparativeView(current, reference) {
  const rows = metricRows.map(([key, label, unit]) => {
    const initial = reference.metrics[key], value = current.metrics[key];
    return [label, f(initial), f(value), f(value - initial), unit];
  });
  const selected = latest?.selected;
  const optimization = selected ? table(['Indicateur', 'Scénario A', 'Optimisé', 'Écart', 'Unité'], metricRows.map(([key, label, unit]) => [label, f(reference.metrics[key]), f(selected.metrics[key]), f(selected.metrics[key] - reference.metrics[key]), unit])) : '<p>Lancez une campagne dans l’Optimiseur intelligent pour intégrer une configuration retenue à cette comparaison.</p>';
  return block('Scénario A · procédé de référence', `<p>Le rapport de Walid sert de point de validation statique. Les calculs, comparaisons et exports sont réalisés par le moteur Python interne.</p>${table(['Indicateur', 'Référence nominale', 'Simulation active', 'Écart', 'Unité'], rows)}`) +
    block('Configuration optimisée', optimization) +
    block('Lecture des résultats', '<p>La même alimentation est conservée dans les comparaisons. La récupération et la pureté sont des pourcentages, tandis que l’énergie spécifique est calculée en kWh par tonne d’hydrate. Aucun indicateur thermodynamique absent du moteur n’est extrapolé.</p>');
}

