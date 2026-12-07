// p57 (7 Dec 2026): pages for business buyers (/business/<segment>/, /business/products/, /business/pilot/),
// the quarterly Transparency Index edition (/transparency-index/2026-q4/ and one page per country), and a block added to /business/.
// Everything here describes what works today and says plainly what is not offered yet. No invented prices, clients or testimonials.
const ORIGIN = 'https://kolaboro.com';
const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = n => Number(n || 0).toLocaleString('en-GB');
const slugify = s => String(s || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const crumbs = a => ({ '@type': 'BreadcrumbList', itemListElement: a.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c[0], item: ORIGIN + c[1] })) });
export const PATHS = /^\/business\/(?:lenders|insurers|investors|portals|escrow|relocation|ai-agents|research|products|pilot)\/?$|^\/transparency-index\/2026-q4(?:\/[a-z0-9-]{2,60})?\/?$/;

let REG = null, TI = null;
async function aj(env, path, cacheKey) {
  try { const r = await env.ASSETS.fetch(new Request(ORIGIN + path)); if (r.ok && !/html/i.test(r.headers.get('content-type') || '')) return await r.json(); } catch (e) {}
  return null;
}
async function regs(env) { if (!REG || Date.now() - REG.t > 6e5) { const v = await aj(env, '/_s/kolaboro.com/data/registers.json'); if (v) REG = { t: Date.now(), v }; } return REG ? REG.v : null; }
async function ti(env) { if (!TI) { const v = await aj(env, '/_s/kolaboro.com/data/ti/2026-q4.json'); if (v) TI = v; } return TI; }

const TODAY = [
  ['Public API v1', 'Project facts with their sources and dates, the change feed and signed project certificates as JSON. No key, 120 calls a minute per address.', '/docs/api/'],
  ['Pilot API key', 'Document reading and case status inside your product, free during the pilot, 200 calls a day.', '/api-keys/'],
  ['Register records', 'Over 130,000 buildings and projects read from official registers in Malaysia, Florida, New York and New South Wales, each with its own page and JSON.', '/projects/registry/'],
  ['Change feed and alerts', 'What changed on a project (handover date, price, permit, website) with the date we saw it; email alerts on the projects you follow.', '/alerts/'],
  ['Bulk check', 'Paste a list of project names or links and see which ones we track and what the registers say.', '/tools/bulk-check/'],
  ['Widgets and the "X-ray this project" button', 'Live project and market cards for listing pages, with a link back to the evidence.', '/tools/widget/'],
  ['Software clients and agent access', 'TypeScript and Python clients that check our signature on every answer, and an MCP server for AI assistants.', '/docs/sdk/'],
  ['Open data', 'Aggregate datasets, the Transparency Index and the delivery delay index, free to reuse with a link.', '/data/']
];
const T = Object.fromEntries(TODAY.map(x => [x[0], x]));
const SEG = {
  lenders: { h: 'Kolaboro for banks and mortgage lenders', nav: 'Banks and lenders', lead: 'Before you lend against a property that is not built yet: who the developer is, what the registers confirm, and whether the handover date has moved. Evidence for your own credit review, not a credit decision.',
    use: ['Check the developer and the project before an offer: permit, company, warning lists and the record of past projects.', 'Watch the projects in your book: a change in the handover date or a stalled build shows up in the change feed.', 'Read register records for Malaysia, Florida, New York and New South Wales directly by API.'],
    tools: ['Public API v1', 'Change feed and alerts', 'Register records', 'Software clients and agent access'],
    not: ['A credit score or a lending recommendation. We report evidence; your team decides.', 'Portfolio dashboards and service levels. A pilot is how we find out what you need.'] },
  insurers: { h: 'Kolaboro for insurers', nav: 'Insurers', lead: 'Construction status, delivery risk and location for off-plan projects, with the source and date of every fact, to support underwriting and claims teams.',
    use: ['See whether a project is registered, where it is and how far it has moved from its promised handover date.', 'Follow delays across a market with the delivery delay index.', 'Map exposure with project coordinates from the register records.'],
    tools: ['Public API v1', 'Register records', 'Open data', 'Change feed and alerts'],
    not: ['Premium or loss models. We supply sourced facts that your models can use.', 'Satellite monitoring on demand for every project. We use satellite images where they exist and say when they do not.'] },
  investors: { h: 'Kolaboro for funds, family offices and investment platforms', nav: 'Funds and family offices', lead: 'Independent evidence on the projects you hold or plan to buy into, and alerts when a promise changes. For crowdfunding platforms too: show your investors construction evidence, not marketing.',
    use: ['Run a list of projects through the bulk check and see what the registers say about each one.', 'Follow every project you hold and get an email when a key fact changes.', 'Order a written pre-purchase check for a single deal (€490, the published price).'],
    tools: ['Bulk check', 'Change feed and alerts', 'Public API v1', 'Register records'],
    not: ['Portfolio monitoring with a monthly invoice. Volume terms are not offered yet; tell us your list and we reply with what we can cover.', 'Investment advice. We report what is verified and what is not.'] },
  portals: { h: 'Kolaboro for property portals and listing sites', nav: 'Portals and listing sites', lead: 'Give buyers the evidence next to the listing: what the developer says, what the official register says, and the date we last checked.',
    use: ['Add the "X-ray this project" button or a live project card to a listing page.', 'Enrich listings with register facts and the date they were read, through the API.', 'Show a verification level with its scope and date, never a blanket "verified" badge.'],
    tools: ['Widgets and the "X-ray this project" button', 'Public API v1', 'Register records', 'Bulk check'],
    not: ['Paid badges. A developer or a portal cannot buy a better result for a project.', 'White-label reports. If you need them, a pilot is the place to start.'] },
  escrow: { h: 'Kolaboro for escrow, payment and crowdfunding platforms', nav: 'Escrow and payment platforms', lead: 'Before money is released for a construction stage: what evidence exists that the stage is done, where it comes from and how old it is.',
    use: ['Ask for the evidence we hold on a project before a stage payment: dated photos, register entries, the developer\'s own claims, each labelled by source.', 'Watch for changes in the handover date or the developer\'s company details.', 'Use our stage-by-stage payment checklist as a starting point for your own release rules.'],
    tools: ['Public API v1', 'Change feed and alerts', 'Pilot API key'],
    not: ['Holding or releasing money. Kolaboro never holds client funds and does not offer escrow.', 'Automatic payment approval. A person on your side decides.'] },
  relocation: { h: 'Kolaboro for relocation and expat services', nav: 'Relocation services', lead: 'When your clients buy a new-build home abroad: a documented shortlist, the questions to ask each developer and an independent check before they pay.',
    use: ['Compare projects in a market on what the developer publishes and what a register confirms.', 'Send clients our free project report before they choose.', 'Order a written check (€490) before the client signs or sends a deposit.'],
    tools: ['Bulk check', 'Widgets and the "X-ray this project" button', 'Public API v1'],
    not: ['Referral commissions. We do not pay them today.', 'Local site visits everywhere. We confirm a local agent for a location before the client pays.'] },
  'ai-agents': { h: 'Kolaboro for AI assistants and search engines', nav: 'AI assistants', lead: 'Answers about off-plan projects with a source, a date and a confidence level, so an assistant can say what is verified and what is only claimed.',
    use: ['Connect our MCP server and search projects, registers, Florida condos, New York buildings and New South Wales strata schemes.', 'Use the signed JSON answers: our software clients check the signature on every reply.', 'Cite a project page or a register record with its date.'],
    tools: ['Software clients and agent access', 'Public API v1', 'Register records', 'Open data'],
    not: ['Rankings of individual projects as "safe" or "unsafe". We report what is verified, unverified or contradicted.'] },
  research: { h: 'Kolaboro for researchers, journalists and public bodies', nav: 'Research and press', lead: 'Aggregate data on off-plan disclosure, delays and register coverage, with a public method, sample sizes and limits.',
    use: ['Cite the quarterly Transparency Index with its data date, or download it as CSV.', 'Use the delivery delay index and the open datasets.', 'Reproduce our numbers: the build scripts and the scoring rules are public.'],
    tools: ['Open data', 'Register records', 'Public API v1'],
    not: ['Personal data about buyers or individuals. We publish companies and projects only.'] }
};
const RULES = '<div class="krules"><h2>Rules that do not change for business clients</h2><ul><li>Developers never pay Kolaboro, and no one can pay to improve a project\'s result.</li><li>Every fact carries its source and date, and we say whether it was declared by the developer, confirmed in an official register or checked independently.</li><li>Errors are corrected in public on the <a href="/corrections/">corrections log</a>.</li><li>A Kolaboro founder develops a project in Sumba, Indonesia. We never review it and Sumba is left out of every ranking (<a href="/independence/">independence</a>, <a href="/conflicts-of-interest/">conflicts of interest</a>).</li></ul></div>';
const segNav = cur => '<nav class="kchips" aria-label="Business pages"><a href="/business/">Overview</a> ' + Object.entries(SEG).map(([k, s]) => k === cur ? '<b aria-current="page">' + esc(s.nav) + '</b>' : '<a href="/business/' + k + '/">' + esc(s.nav) + '</a>').join(' ') + ' <a href="/business/products/">Products</a> <a href="/business/pilot/">Free pilot</a></nav>';
const frame = (eyebrow, h1, lead, nav, inner, cls) => '<header class="kgen-h"><div class="wrap"><p class="eyebrow">' + esc(eyebrow) + '</p><h1>' + esc(h1) + '</h1><p class="lead">' + lead + '</p>' + (nav || '') + '</div></header><section class="kgen"><div class="wrap"><article class="' + cls + '">' + inner + '</article></div></section>';
const card = k => { const x = T[k]; return '<li><a href="' + x[2] + '"><b>' + esc(x[0]) + '</b></a><br>' + esc(x[1]) + '</li>'; };

function segPage(k, R) {
  const s = SEG[k], url = ORIGIN + '/business/' + k + '/';
  const stat = R && R.total ? '<p class="k-small">Today: ' + num(R.total) + ' register records and the projects we research by hand, each with its sources. <a href="/projects/">Browse the database</a>.</p>' : '';
  const body = frame('Kolaboro for business', s.h, esc(s.lead), segNav(k), stat +
    '<h2>What you can do today</h2><ul>' + s.use.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>' +
    '<h2>The tools behind it</h2><ul class="kbiz-t">' + s.tools.map(card).join('') + '</ul>' +
    '<h2>Not offered yet</h2><ul class="knot">' + s.not.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>' + RULES +
    '<div class="kcta"><h2>Start with a free pilot</h2><p>Tell us the market and the questions your team needs answered. We set up a free pilot on real data and agree in writing what it covers.</p><a class="btn btn-hi" href="/business/pilot/">How a pilot works</a><a class="btn btn-line" href="/contact/">Contact</a></div>', 'kbiz');
  return { title: s.h + ' | Kolaboro', desc: s.lead.slice(0, 155), canon: url, body, alt: () => url, enOnly: true, lastmod: '2026-12-07',
    ld: { '@context': 'https://schema.org', '@graph': [{ '@type': 'WebPage', name: s.h, url, description: s.lead, about: { '@type': 'Organization', name: 'Kolaboro', url: ORIGIN + '/' } }, crumbs([['Kolaboro', '/'], ['Business', '/business/'], [s.nav, '/business/' + k + '/']])] } };
}

const PRODUCTS = [
  ['Project Passport', 'Who the developer is, the permit, the land title where a register shows it, and every document with its source.', 'Works today in part', 'Project pages, signed project certificates and the free project report.', '/report/sample/crown-penang/'],
  ['Construction Monitor', 'Dated evidence of progress on site, satellite images where they exist, milestones and delays.', 'Works today in part', 'Change feed and handover-date history; local site visits are being set up and confirmed per location.', '/index/delays/'],
  ['Risk Signals', 'Alerts when a key fact changes: handover date, company details, price, permit or the developer\'s website.', 'Works today', 'Email alerts on followed projects and the change feed in the API.', '/alerts/'],
  ['Market Intelligence', 'Disclosure, delays and register coverage by market.', 'Works today', 'Transparency Index, delivery delay index and open datasets.', '/transparency-index/2026-q4/'],
  ['Portfolio Monitor', 'Many projects followed at once, with one report.', 'Not offered yet', 'Today: bulk check plus alerts on each project. Volume terms are not offered yet.', '/tools/bulk-check/'],
  ['White label', 'Our evidence inside your product, under your brand.', 'Not offered yet', 'Today: widgets and the API, always with a link back to the evidence.', '/tools/widget/']
];
function productsPage() {
  const url = ORIGIN + '/business/products/';
  const body = frame('Kolaboro for business', 'Kolaboro products for business', 'The trust infrastructure for international property: six products, and for each one exactly what works today.', segNav('products'),
    '<div class="ktable-wrap"><table class="kfacts"><thead><tr><th>Product</th><th>What it is</th><th>Status</th><th>What you can use now</th></tr></thead><tbody>' +
    PRODUCTS.map(p => '<tr><td><a href="' + p[4] + '"><b>' + esc(p[0]) + '</b></a></td><td>' + esc(p[1]) + '</td><td><span class="ksm" style="' + (p[2] === 'Works today' ? 'color:var(--k-ok);background:var(--k-ok-bg)' : p[2] === 'Not offered yet' ? 'color:var(--k-muted);background:var(--k-sunken)' : '') + '">' + esc(p[2]) + '</span></td><td>' + esc(p[3]) + '</td></tr>').join('') + '</tbody></table></div>' +
    '<h2>Prices</h2><p>The API, the register records, the alerts and the open data are free today. A written pre-purchase check costs €490 (<a href="/pricing/">pricing</a>). Paid data licences, volume prices and service levels are not offered yet: we will set them with the first pilot clients and publish them here.</p>' + RULES +
    '<div class="kcta"><h2>Try it on your own data</h2><a class="btn btn-hi" href="/business/pilot/">Ask for a free pilot</a></div>', 'kbiz');
  return { title: 'Products for business: what works today | Kolaboro', desc: 'Project Passport, Construction Monitor, Risk Signals, Market Intelligence, Portfolio Monitor and White label: what works today and what is not offered yet.', canon: url, body, alt: () => url, enOnly: true, lastmod: '2026-12-07',
    ld: { '@context': 'https://schema.org', '@graph': [{ '@type': 'ItemList', name: 'Kolaboro products for business', url, itemListElement: PRODUCTS.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p[0], description: p[1] })) }, crumbs([['Kolaboro', '/'], ['Business', '/business/'], ['Products', '/business/products/']])] } };
}
function pilotPage() {
  const url = ORIGIN + '/business/pilot/';
  const body = frame('Kolaboro for business', 'A free pilot on real data', 'For portals, agencies, lenders, insurers and platforms: we test Kolaboro on your markets and your questions before anyone talks about a contract.', segNav('pilot'),
    '<h2>How it works</h2><ol><li><b>Weeks 1 to 4: your questions.</b> A call about the decisions your team makes, the markets you cover and the data you would pay for. We show you the API on your own examples.</li><li><b>Weeks 5 to 8: the pilot.</b> A pilot API key (200 calls a day) and, if useful, a set of written checks, in one market where the official sources are reliable.</li><li><b>Weeks 9 to 12: the numbers.</b> Together we measure time saved, coverage and errors found. If it works, we agree the terms in writing.</li></ol>' +
    '<h2>What we ask from you</h2><ul><li>The list of projects or markets you care about.</li><li>Honest feedback on what was useful and what was missing.</li></ul>' +
    '<h2>What a pilot never includes</h2><ul class="knot"><li>Paying for a better result for a project, or hiding a finding.</li><li>Personal data about buyers that is not needed.</li><li>Any review of a project in which a Kolaboro founder has an interest.</li></ul>' +
    '<div class="kcta"><h2>Start a pilot</h2><p>The founder answers within two working days.</p><a class="btn btn-hi" href="/contact/">Contact us</a></div>', 'kbiz');
  return { title: 'Free pilot for business clients | Kolaboro', desc: 'A 12-week free pilot on real data for portals, agencies, lenders, insurers and platforms: your questions, a pilot API key and measured results.', canon: url, body, alt: () => url, enOnly: true, lastmod: '2026-12-07',
    ld: { '@context': 'https://schema.org', '@graph': [{ '@type': 'WebPage', name: 'Free pilot for business clients', url }, crumbs([['Kolaboro', '/'], ['Business', '/business/'], ['Free pilot', '/business/pilot/']])] } };
}

const pc = x => Math.round(x * 100) + '%';
const tiRow = r => '<tr><td>' + r.rank + '</td><td>' + esc(r.market) + (r.small_sample ? '<span class="ksm">small sample</span>' : '') + '</td><td><a href="/transparency-index/2026-q4/' + slugify(r.country) + '/">' + esc(r.country) + '</a></td><td><span class="kbar"><b>' + r.index + '</b><i style="--v:' + Math.min(100, r.index) + '%"></i></span></td><td>' + r.projects + '</td><td>' + r.disclosure + '</td><td>' + r.confirmed + '</td><td>' + r.no_flags + '</td><td>' + pc(r.permit_public) + '</td><td>' + pc(r.deposit_protection) + '</td><td>' + r.flagged + '</td></tr>';
const tiHead = '<div class="ktable-wrap"><table class="kfacts"><thead><tr><th>Rank</th><th>Market</th><th>Country</th><th>Index</th><th>Projects</th><th>Disclosure (of 60)</th><th>Confirmed (of 30)</th><th>No flags (of 10)</th><th>Permit public</th><th>Deposit protection</th><th>Flagged</th></tr></thead><tbody>';
const TI_LIMITS = '<h2>Method and limits</h2><ul><li>Index = 60% what developers publish on six points + 30% what an official register or independent source confirms + 10% share of projects with no problem in news, court or regulator reports. Full rules: <a href="/how-we-score/">how we score</a>.</li><li>Only markets with at least 3 projects are ranked; markets with fewer than 10 are marked small sample, because one project can move them by several points.</li><li>A high index means developers in that market publish and back up more. It does not make any single project safe, and a low index does not make a project bad.</li><li>Sumba is left out: a Kolaboro founder develops a project there.</li><li>This edition is frozen; the <a href="/transparency-index/">live index</a> changes when the data does.</li></ul>' +
  '<h2>Right of reply</h2><p>A developer, a regulator or anyone named in the data can send documents that change a fact. We review them within 10 working days, log every change on the <a href="/corrections/">corrections log</a> and use the corrected data in the next edition.</p>';
function tiPage(X) {
  const url = ORIGIN + '/transparency-index/2026-q4/', top = X.rows.slice(0, 10), bot = X.rows.slice(-10).reverse();
  const cite = 'Kolaboro, Off-plan Transparency Index, Q4 2026 edition (data of ' + X.data_date + '). https://kolaboro.com/transparency-index/2026-q4/';
  const stats = '<div class="kti-stats"><div class="kti-stat"><b>' + X.markets_ranked + '</b><span>markets ranked</span></div><div class="kti-stat"><b>' + num(X.projects_ranked) + '</b><span>projects scored</span></div><div class="kti-stat"><b>' + X.median_index + '</b><span>median index of 100</span></div><div class="kti-stat"><b>' + X.countries.length + '</b><span>countries with 10+ projects</span></div></div>';
  const body = frame('Quarterly edition', 'Off-plan Transparency Index, Q4 2026', 'Which off-plan markets tell buyers the most, scored 0 to 100 on what developers publish and what official sources confirm. Data of ' + esc(X.data_date) + ', published ' + esc(X.published) + '.', '', stats +
    '<p class="kdl"><a href="/data/ti/2026-q4.csv">Download CSV</a><a href="/data/ti/2026-q4.json">JSON</a><a href="/open/ti-quarterly.py">Build script</a><a href="/transparency-index/">Live index</a></p>' +
    '<h2>Most transparent markets</h2>' + tiHead + top.map(tiRow).join('') + '</tbody></table></div>' +
    '<h2>Least transparent markets</h2>' + tiHead + bot.map(tiRow).join('') + '</tbody></table></div>' +
    '<h2>By country</h2><p>Countries with at least 10 ranked projects; the index is the average of their markets weighted by projects.</p><div class="ktable-wrap"><table class="kfacts"><thead><tr><th>Country</th><th>Index</th><th>Markets</th><th>Projects</th></tr></thead><tbody>' + X.countries.map(c => '<tr><td><a href="/transparency-index/2026-q4/' + slugify(c.country) + '/">' + esc(c.country) + '</a></td><td><b>' + c.index + '</b></td><td>' + c.markets + '</td><td>' + num(c.projects) + '</td></tr>').join('') + '</tbody></table></div>' +
    '<h2>All markets</h2>' + tiHead + X.rows.map(tiRow).join('') + '</tbody></table></div>' + TI_LIMITS +
    '<h2>Cite this edition</h2><p><code>' + esc(cite) + '</code></p><p class="k-small">Free to quote and republish with a link. SHA-256 of this edition: <code>' + esc(X.sha256) + '</code>. For press figures: <a href="/press/">press kit</a>.</p>', 'kti');
  return { title: 'Off-plan Transparency Index Q4 2026: ' + X.markets_ranked + ' markets ranked | Kolaboro', desc: 'Which off-plan markets tell buyers the most: ' + X.markets_ranked + ' markets and ' + num(X.projects_ranked) + ' projects scored on disclosure and register confirmation. Data of ' + X.data_date + '.', canon: url, body, alt: () => url, enOnly: true, lastmod: X.published,
    ld: { '@context': 'https://schema.org', '@graph': [{ '@type': 'Dataset', name: X.title, url, description: 'Quarterly edition of the Kolaboro Off-plan Transparency Index.', datePublished: X.published, dateModified: X.published, temporalCoverage: X.data_date, license: X.licence, creator: { '@type': 'Organization', name: 'Kolaboro', url: ORIGIN + '/' }, distribution: [{ '@type': 'DataDownload', encodingFormat: 'text/csv', contentUrl: ORIGIN + '/data/ti/2026-q4.csv' }, { '@type': 'DataDownload', encodingFormat: 'application/json', contentUrl: ORIGIN + '/data/ti/2026-q4.json' }] }, crumbs([['Kolaboro', '/'], ['Transparency Index', '/transparency-index/'], ['Q4 2026', '/transparency-index/2026-q4/']])] } };
}
function tiCountry(X, cs) {
  const rows = X.rows.filter(r => slugify(r.country) === cs); if (!rows.length) return null;
  const name = rows[0].country, c = X.countries.find(z => z.country === name), url = ORIGIN + '/transparency-index/2026-q4/' + cs + '/';
  const n = rows.reduce((s, r) => s + r.projects, 0), best = rows[0], worst = rows[rows.length - 1];
  const lead = 'How transparent are off-plan developers in ' + name + '? ' + rows.length + ' market' + (rows.length > 1 ? 's' : '') + ' and ' + num(n) + ' projects in the Q4 2026 edition' + (c ? ', country index ' + c.index + ' against a median of ' + X.median_index + ' across all ' + X.markets_ranked + ' markets' : '') + '. ' + (rows.length > 1 ? 'Highest: ' + best.market + ' (' + best.index + '); lowest: ' + worst.market + ' (' + worst.index + ').' : best.market + ' scores ' + best.index + ', rank ' + best.rank + ' of ' + X.markets_ranked + '.');
  const st = '<div class="kti-stats">' + (c ? '<div class="kti-stat"><b>' + c.index + '</b><span>country index (median ' + X.median_index + ')</span></div>' : '') + '<div class="kti-stat"><b>' + rows.length + '</b><span>market' + (rows.length > 1 ? 's' : '') + ' ranked</span></div><div class="kti-stat"><b>' + num(n) + '</b><span>projects scored</span></div></div>';
  const body = frame('Transparency Index Q4 2026', 'Off-plan transparency in ' + name, esc(lead), '', st + tiHead + rows.map(tiRow).join('') + '</tbody></table></div>' +
    '<h2>What this means for a buyer in ' + esc(name) + '</h2><ul><li>Ask the developer for the permit or licence number and look it up in the official register yourself.</li><li>Ask whether your payments go into an escrow or trust account in your name.</li><li>Ask for dated photos of the site before each stage payment.</li></ul><div class="kcta"><h2>Buying in ' + esc(name) + '?</h2><a class="btn btn-hi" href="/check/">Check a project for free</a><a class="btn btn-line" href="/transparency-index/2026-q4/">All countries</a></div>' + TI_LIMITS, 'kti');
  return { title: 'Off-plan transparency in ' + name + ', Q4 2026 | Kolaboro', desc: lead.slice(0, 155), canon: url, body, alt: () => url, enOnly: true, lastmod: X.published,
    ld: { '@context': 'https://schema.org', '@graph': [{ '@type': 'WebPage', name: 'Off-plan transparency in ' + name + ', Q4 2026', url, isPartOf: ORIGIN + '/transparency-index/2026-q4/' }, crumbs([['Kolaboro', '/'], ['Transparency Index', '/transparency-index/'], ['Q4 2026', '/transparency-index/2026-q4/'], [name, '/transparency-index/2026-q4/' + cs + '/']])] } };
}

export function urls(X) {
  const a = Object.keys(SEG).map(k => '/business/' + k + '/').concat(['/business/products/', '/business/pilot/', '/transparency-index/2026-q4/']);
  if (X) for (const c of new Set(X.rows.map(r => slugify(r.country)))) a.push('/transparency-index/2026-q4/' + c + '/');
  return a.map(p => ORIGIN + p);
}
export async function allUrls(env) { return urls(await ti(env)); }

export async function handle(req, u, env, ctx, shell) {
  const p = u.pathname;
  if (!p.endsWith('/')) return new Response(null, { status: 301, headers: { location: p + '/', 'cache-control': 'public, max-age=86400' } });
  let pg = null; const m = /^\/business\/([a-z-]+)\/$/.exec(p), t = /^\/transparency-index\/2026-q4\/(?:([a-z0-9-]+)\/)?$/.exec(p);
  if (m) pg = m[1] === 'products' ? productsPage() : m[1] === 'pilot' ? pilotPage() : SEG[m[1]] ? segPage(m[1], await regs(env)) : null;
  else if (t) { const X = await ti(env); if (X) pg = t[1] ? tiCountry(X, t[1]) : tiPage(X); }
  if (!pg) return null;
  const N = await import('./kbx_named.js');
  const html = await N.assemble(pg, 'en', await shell('/how-we-score/'));
  return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=600', 'content-language': 'en', 'last-modified': new Date(pg.lastmod + 'T00:00:00Z').toUTCString() } });
}

// The block added at the end of /business/ (English): segments, products, pilot.
const BIZ_BLOCK = '<section class="sec kbiz-more"><div class="wrap"><h2>The trust infrastructure for international property</h2><p>Banks, insurers, portals, platforms and AI assistants can check a project before they lend, insure, list, fund or answer. Pick your team:</p><ul class="kbiz-t">' +
  Object.entries(SEG).map(([k, s]) => '<li><a href="/business/' + k + '/"><b>' + esc(s.nav) + '</b></a></li>').join('') + '</ul><p><a href="/business/products/">Products and what works today</a> · <a href="/business/pilot/">Free pilot on real data</a> · <a href="/transparency-index/2026-q4/">Transparency Index Q4 2026</a></p></div></section>';
export async function bizAppend(res) {
  return new HTMLRewriter().on('main', { element(e) { e.append(BIZ_BLOCK, { html: true }); } }).transform(res);
}
