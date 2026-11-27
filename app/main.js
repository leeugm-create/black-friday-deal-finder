// DealSift: a Black Friday deal finder. Every deal, with search and filters by
// category, store and discount, a per-deal page, and a side-by-side compare view.
// The deals live in data.js, so the site itself needs no network; each deal links
// out to its store.
//
//   #/                    the board: hero, filters, deal grid, compare tray
//   #/deal/<id>           one deal, with its verdict and where its price was read
//   #/compare?ids=a,b,c   the chosen deals side by side
//
// window.__shotReady is false while a page renders and true once it is on screen,
// so a screenshot script knows when to capture.

import { deals } from './data.js';
import { applyFilters, comparePage, compareTray, dealPage, grid, hero, missing, toolbar } from './views.js';

const app = document.getElementById('app');

const state = { cat: 'All', q: '', store: 'All', disc: 0, sort: 'score', realOnly: false };
let compareIds = [];

function paintBoard() {
  const shown = applyFilters(deals, state);
  app.innerHTML = `${hero(deals)}${toolbar(deals, state)}
    <p class="result-count" role="status">${shown.length} of ${deals.length} deals shown</p>
    <div id="results">${grid(shown, compareIds)}</div>
    <div id="tray">${compareTray(compareIds, deals)}</div>`;
  wireBoard();
}

function repaintResults() {
  const shown = applyFilters(deals, state);
  document.getElementById('results').innerHTML = grid(shown, compareIds);
  document.querySelector('.result-count').textContent = `${shown.length} of ${deals.length} deals shown`;
  document.getElementById('tray').innerHTML = compareTray(compareIds, deals);
  wireCompareButtons(document.getElementById('results'));
  wireCompareButtons(document.getElementById('tray'));
}

function toggleCompare(id) {
  if (compareIds.includes(id)) compareIds = compareIds.filter((x) => x !== id);
  else if (compareIds.length < 3) compareIds = [...compareIds, id];
  else return;
  if (location.hash.startsWith('#/deal/')) render();
  else repaintResults();
}

function wireCompareButtons(root) {
  root.querySelectorAll('[data-compare]').forEach((b) => b.addEventListener('click', () => toggleCompare(b.dataset.compare)));
  root.querySelectorAll('[data-uncompare]').forEach((b) =>
    b.addEventListener('click', () => {
      compareIds = compareIds.filter((x) => x !== b.dataset.uncompare);
      repaintResults();
    }),
  );
}

function wireBoard() {
  app.querySelectorAll('[data-cat]').forEach((b) =>
    b.addEventListener('click', () => {
      state.cat = b.dataset.cat;
      paintBoard();
    }),
  );
  const search = document.getElementById('f-search');
  search.addEventListener('input', () => {
    state.q = search.value;
    repaintResults();
  });
  document.getElementById('f-store').addEventListener('change', (e) => {
    state.store = e.target.value;
    repaintResults();
  });
  document.getElementById('f-disc').addEventListener('change', (e) => {
    state.disc = Number(e.target.value);
    repaintResults();
  });
  document.getElementById('f-sort').addEventListener('change', (e) => {
    state.sort = e.target.value;
    repaintResults();
  });
  document.getElementById('f-real').addEventListener('change', (e) => {
    state.realOnly = e.target.checked;
    repaintResults();
  });
  wireCompareButtons(app);
}

function render() {
  window.__shotReady = false;
  const hash = location.hash || '#/';
  const dealMatch = hash.match(/^#\/deal\/([^/?]+)/);
  const compareMatch = hash.match(/^#\/compare\?ids=([^&]+)/);
  if (dealMatch) {
    const found = deals.find((d) => d.id === decodeURIComponent(dealMatch[1]));
    document.title = `${found ? found.title : 'Not found'} | DealSift`;
    app.innerHTML = found ? dealPage(found, compareIds) : missing();
    wireCompareButtons(app);
  } else if (compareMatch) {
    const ids = decodeURIComponent(compareMatch[1]).split(',').filter(Boolean).slice(0, 3);
    compareIds = ids.filter((id) => deals.some((d) => d.id === id));
    document.title = 'Compare deals | DealSift';
    app.innerHTML = comparePage(compareIds.map((id) => deals.find((d) => d.id === id)));
  } else {
    document.title = 'DealSift — Real Black Friday Deals, Checked & Scored';
    paintBoard();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
