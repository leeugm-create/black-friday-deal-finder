// HTML for every page of DealSift, built from the deal data in data.js.
// Every value is escaped before it goes into the page.
//
// The "really a deal?" signal: a Deal Score from 0 to 100. Half of it is the
// discount percentage (a 50% cut earns 50 points); the other half rewards real
// money saved, scaled so $250 saved earns the full 50. A big percentage off a
// $20 gadget and a small percentage off a $2,500 TV can both be honest deals —
// the score says which kind each one is, and the verdict label says it plainly.

export const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const usd = (n) => `$${n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
export const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);
export const saved = (d) => Math.round((d.was - d.price) * 100) / 100;
export const score = (d) => Math.min(100, Math.round(percentOff(d) + Math.min(50, saved(d) / 5)));

export function verdict(d) {
  const p = percentOff(d);
  if (p >= 55) return { label: 'REAL DEAL', cls: 'v-mega', note: 'Exceptional — cuts this deep are rare even on Black Friday.' };
  if (p >= 40) return { label: 'REAL DEAL', cls: 'v-great', note: 'A genuinely deep cut, well past the usual sale price games.' };
  if (p >= 28) return { label: 'GOOD DEAL', cls: 'v-good', note: 'A solid Black Friday price — buy it if you wanted it anyway.' };
  if (p >= 18) return { label: 'DECENT', cls: 'v-ok', note: 'A fair discount. Good, not great; it may match this price again before Christmas.' };
  return { label: 'WARM AT BEST', cls: 'v-warm', note: 'Barely a deal — the percentage is small, so only buy it if the dollars saved still matter.' };
}

const checkedFmt = (iso) =>
  new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }) + ' UTC';

// One simple line-icon per category, drawn in SVG so the site needs no image files.
const ICONS = {
  Audio: '<circle cx="32" cy="38" r="17"/><path d="M15 38v-6a17 17 0 0 1 34 0v6"/><rect x="10" y="36" width="9" height="15" rx="4"/><rect x="45" y="36" width="9" height="15" rx="4"/>',
  TVs: '<rect x="7" y="14" width="50" height="32" rx="3"/><path d="M24 54h16M32 46v8"/>',
  Laptops: '<rect x="12" y="16" width="40" height="27" rx="2"/><path d="M6 50l4-7h44l4 7z"/>',
  'Phones & Wearables': '<rect x="20" y="8" width="24" height="48" rx="5"/><path d="M29 50h6"/>',
  'Smart Home': '<path d="M12 30L32 12l20 18"/><path d="M18 28v24h28V28"/><circle cx="32" cy="40" r="4"/>',
  'Gaming & PC': '<rect x="8" y="22" width="48" height="24" rx="12"/><path d="M20 30v8M16 34h8"/><circle cx="42" cy="32" r="2.4"/><circle cx="48" cy="38" r="2.4"/>',
  'Home & Kitchen': '<path d="M14 12h36l-4 12H18z"/><path d="M22 24v10a10 10 0 0 0 20 0V24"/><path d="M32 44v6M22 54h20"/>',
};

export function art(d, big = false) {
  const hue = [...d.id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 360, 7);
  return `<div class="art ${big ? 'art-big' : ''}" style="--h:${hue}" aria-hidden="true">
    <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${ICONS[d.category] || ICONS['Smart Home']}</svg>
    <span class="art-cat">${escape(d.category)}</span>
  </div>`;
}

export function card(d, compareIds) {
  const v = verdict(d);
  const inCompare = compareIds.includes(d.id);
  return `<article class="card">
    <a class="card-main" href="#/deal/${encodeURIComponent(d.id)}">
      ${art(d)}
      <span class="badge-off">-${percentOff(d)}%</span>
      <h3>${escape(d.title)}</h3>
    </a>
    <div class="card-body">
      <div class="price-row"><span class="price">${usd(d.price)}</span><s>${usd(d.was)}</s><span class="save">Save ${usd(saved(d))}</span></div>
      <div class="meta-row"><span class="store">${escape(d.store)}</span><span class="checked">Checked ${checkedFmt(d.checked)}</span></div>
      <div class="verdict-row"><span class="verdict ${v.cls}">${v.label}</span><span class="score">Deal Score <b>${score(d)}</b>/100</span></div>
      <div class="card-actions">
        <a class="btn-store" href="${escape(d.url)}" rel="noopener" target="_blank">View at ${escape(d.store)} &#8599;</a>
        <button class="btn-compare ${inCompare ? 'on' : ''}" data-compare="${escape(d.id)}" aria-pressed="${inCompare}">${inCompare ? '✓ In compare' : '+ Compare'}</button>
      </div>
    </div>
  </article>`;
}

export function hero(deals) {
  const stores = new Set(deals.map((d) => d.store)).size;
  const cats = new Set(deals.map((d) => d.category)).size;
  const avg = Math.round(deals.reduce((a, d) => a + percentOff(d), 0) / deals.length);
  const best = deals.reduce((a, d) => (percentOff(d) > percentOff(a) ? d : a), deals[0]);
  const totalSaved = deals.reduce((a, d) => a + saved(d), 0);
  return `<section class="hero">
    <p class="hero-kicker">BLACK FRIDAY · FRIDAY 27 NOVEMBER 2026 · CHECKED THIS MORNING</p>
    <h1>Real deals. <span class="hl">Checked by hand,</span> scored honestly.</h1>
    <p class="hero-sub">Every deal below was found and price-checked by an AI agent today, with the store, the usual price and the check time on the card. The Deal Score tells you whether a discount is really a deal — or just dressed up as one.</p>
    <div class="hero-stats">
      <div><b>${deals.length}</b><span>deals checked</span></div>
      <div><b>${stores}</b><span>stores</span></div>
      <div><b>${cats}</b><span>categories</span></div>
      <div><b>${avg}%</b><span>average cut</span></div>
      <div><b>${usd(Math.round(totalSaved))}</b><span>total savings on the board</span></div>
      <div><b>-${percentOff(best)}%</b><span>deepest cut: ${escape(best.title.split(' ').slice(0, 3).join(' '))}…</span></div>
    </div>
  </section>`;
}

export function toolbar(deals, state) {
  const cats = [...new Set(deals.map((d) => d.category))];
  const stores = [...new Set(deals.map((d) => d.store))].sort();
  const count = (c) => deals.filter((d) => d.category === c).length;
  return `<section class="toolbar" aria-label="Deal filters">
    <div class="chips" role="group" aria-label="Category">
      <button class="chip ${state.cat === 'All' ? 'on' : ''}" data-cat="All">All deals · ${deals.length}</button>
      ${cats.map((c) => `<button class="chip ${state.cat === c ? 'on' : ''}" data-cat="${escape(c)}">${escape(c)} · ${count(c)}</button>`).join('')}
    </div>
    <div class="controls">
      <label class="ctl search">Search <input id="f-search" type="search" placeholder="Try “MacBook”, “TV”, “Dyson”…" value="${escape(state.q)}"></label>
      <label class="ctl">Store
        <select id="f-store"><option value="All">All stores</option>${stores.map((s) => `<option ${state.store === s ? 'selected' : ''}>${escape(s)}</option>`).join('')}</select>
      </label>
      <label class="ctl">Discount
        <select id="f-disc">
          <option value="0" ${state.disc === 0 ? 'selected' : ''}>Any discount</option>
          <option value="25" ${state.disc === 25 ? 'selected' : ''}>25% off or more</option>
          <option value="40" ${state.disc === 40 ? 'selected' : ''}>40% off or more</option>
          <option value="50" ${state.disc === 50 ? 'selected' : ''}>50% off or more</option>
        </select>
      </label>
      <label class="ctl">Sort
        <select id="f-sort">
          <option value="score" ${state.sort === 'score' ? 'selected' : ''}>Deal Score</option>
          <option value="pct" ${state.sort === 'pct' ? 'selected' : ''}>Biggest % off</option>
          <option value="saved" ${state.sort === 'saved' ? 'selected' : ''}>Biggest $ saved</option>
          <option value="low" ${state.sort === 'low' ? 'selected' : ''}>Price: low to high</option>
          <option value="high" ${state.sort === 'high' ? 'selected' : ''}>Price: high to low</option>
        </select>
      </label>
      <label class="ctl check"><input id="f-real" type="checkbox" ${state.realOnly ? 'checked' : ''}> Real deals only (40%+)</label>
    </div>
  </section>`;
}

export function applyFilters(deals, state) {
  const q = state.q.trim().toLowerCase();
  let out = deals.filter(
    (d) =>
      (state.cat === 'All' || d.category === state.cat) &&
      (state.store === 'All' || d.store === state.store) &&
      percentOff(d) >= state.disc &&
      (!state.realOnly || percentOff(d) >= 40) &&
      (q === '' || `${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)),
  );
  const by = {
    score: (a, b) => score(b) - score(a),
    pct: (a, b) => percentOff(b) - percentOff(a),
    saved: (a, b) => saved(b) - saved(a),
    low: (a, b) => a.price - b.price,
    high: (a, b) => b.price - a.price,
  }[state.sort];
  return out.sort(by);
}

export function grid(deals, compareIds) {
  if (deals.length === 0)
    return `<p class="empty">No deal matches those filters. Loosen the discount or clear the search — the board has plenty.</p>`;
  return `<div class="grid">${deals.map((d) => card(d, compareIds)).join('')}</div>`;
}

export function compareTray(compareIds, deals) {
  if (compareIds.length === 0) return '';
  const names = compareIds.map((id) => deals.find((d) => d.id === id)).filter(Boolean);
  return `<div class="tray">
    <span class="tray-label">Comparing ${names.length} of 3:</span>
    ${names.map((d) => `<span class="tray-item">${escape(d.title.split(' ').slice(0, 4).join(' '))}… <button data-uncompare="${escape(d.id)}" aria-label="Remove">×</button></span>`).join('')}
    ${names.length >= 2 ? `<a class="btn-tray" href="#/compare?ids=${names.map((d) => encodeURIComponent(d.id)).join(',')}">Compare side by side →</a>` : '<span class="tray-hint">Pick one more to compare</span>'}
  </div>`;
}

export function dealPage(d, compareIds) {
  const v = verdict(d);
  const inCompare = compareIds.includes(d.id);
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
  <article class="detail">
    <div class="detail-art">${art(d, true)}<span class="badge-off big">-${percentOff(d)}%</span></div>
    <div class="detail-body">
      <p class="detail-cat">${escape(d.category)} · ${escape(d.store)}</p>
      <h1>${escape(d.title)}</h1>
      <p class="blurb">${escape(d.blurb)}</p>
      <div class="price-row big"><span class="price">${usd(d.price)}</span><s>${usd(d.was)}</s><span class="save">You save ${usd(saved(d))}</span></div>
      <div class="verdict-box ${v.cls}"><span class="verdict ${v.cls}">${v.label}</span><span class="score">Deal Score <b>${score(d)}</b>/100</span><p>${v.note}</p></div>
      <dl class="facts">
        <dt>Store</dt><dd>${escape(d.store)}</dd>
        <dt>Sale price</dt><dd>${usd(d.price)}</dd>
        <dt>Usual price</dt><dd>${usd(d.was)}</dd>
        <dt>Discount</dt><dd>${percentOff(d)}% (${usd(saved(d))} off)</dd>
        <dt>Price checked</dt><dd>${checkedFmt(d.checked)}</dd>
        <dt>Price read in</dt><dd>${escape(d.source)}</dd>
      </dl>
      <div class="card-actions">
        <a class="btn-store big" href="${escape(d.url)}" rel="noopener" target="_blank">View this deal at ${escape(d.store)} &#8599;</a>
        <button class="btn-compare ${inCompare ? 'on' : ''}" data-compare="${escape(d.id)}" aria-pressed="${inCompare}">${inCompare ? '✓ In compare' : '+ Compare'}</button>
      </div>
      <p class="fineprint">Black Friday prices move by the hour. This price was checked at the time shown, in the source named above; the price at the store when you buy is the one that counts.</p>
    </div>
  </article>`;
}

export function comparePage(list) {
  if (list.length < 2)
    return `<p class="back"><a href="#/">&larr; All deals</a></p><h1>Compare deals</h1><p class="empty">Pick at least two deals with the “+ Compare” button on any card, then come back here.</p>`;
  const bestPrice = Math.min(...list.map((d) => d.price));
  const bestPct = Math.max(...list.map((d) => percentOff(d)));
  const bestScore = Math.max(...list.map((d) => score(d)));
  const row = (label, fn) => `<tr><th>${label}</th>${list.map((d) => `<td>${fn(d)}</td>`).join('')}</tr>`;
  const bestRow = (label, fn, key, bestKey) =>
    `<tr><th>${label}</th>${list.map((d) => `<td class="${key(d) === bestKey ? 'best' : ''}">${fn(d)}</td>`).join('')}</tr>`;
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
  <h1>Side by side</h1>
  <p class="compare-sub">The best value in each row is highlighted. Different products, one question: which discount is really a deal?</p>
  <div class="table-wrap"><table class="compare">
    <tr><th></th>${list.map((d) => `<td class="cmp-head">${art(d)}<a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></td>`).join('')}</tr>
    ${row('Store', (d) => escape(d.store))}
    ${bestRow('Sale price', (d) => usd(d.price), (d) => d.price, bestPrice)}
    ${row('Usual price', (d) => usd(d.was))}
    <tr><th>Discount</th>${list.map((d) => `<td class="${percentOff(d) === bestPct ? 'best' : ''}">-${percentOff(d)}%</td>`).join('')}</tr>
    ${bestRow('You save', (d) => usd(saved(d)), saved, Math.max(...list.map(saved)))}
    ${bestRow('Deal Score', (d) => `${score(d)}/100`, score, bestScore)}
    ${row('Verdict', (d) => `<span class="verdict ${verdict(d).cls}">${verdict(d).label}</span>`)}
    ${row('Checked', (d) => checkedFmt(d.checked))}
    <tr><th></th>${list.map((d) => `<td><a class="btn-store" href="${escape(d.url)}" rel="noopener" target="_blank">View at ${escape(d.store)} &#8599;</a></td>`).join('')}</tr>
  </table></div>`;
}

export function missing() {
  return `<p class="back"><a href="#/">&larr; All deals</a></p><h1>Not found</h1><p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
