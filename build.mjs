// Foundouble website build — no dependencies.
// Reads content/site.json, writes dist/index.html, copies public/ into dist/.
// Run: node build.mjs
import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';

const c = JSON.parse(readFileSync('content/site.json', 'utf8'));
// A short fingerprint of each file goes into its address, so browsers fetch the new one right after a change.
const ver = (file) => createHash('sha1').update(readFileSync(file)).digest('hex').slice(0, 8);
const cssV = ver('public/assets/site.css'), jsV = ver('public/assets/site.js');
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const prose = (ps, mutedFrom = 99) => `<div class="prose">${ps.map((p, i) => `<p${i >= mutedFrom ? ' class="muted"' : ''}>${esc(p)}</p>`).join('')}</div>`;
const br = (s) => esc(s).replace(/\. (?=\S)/, '.<br>');
const pad = (n) => String(n).padStart(2, '0');
const dots = (from, n) => Array.from({ length: n }, (_, i) => `<i style="--k:${from + i}"></i>`).join('');

// One background per scene: [image, tone, moving figure]. Tone d = dark tint, l = light tint.
// The figure is drawn over the photograph by site.js and is tied to what the scene says.
const plates = [
  ['dune-crest', 'd', 'tree'],      // Build. Compound. Repeat. — one becomes two becomes four
  ['horizon', 'l', 'rings'],        // experience compounds — each ring wider than the last
  ['slipface', 'd', ''],
  ['ridge', 'l', 'path'],           // the story from 2015 — one line through four chapters
  ['dawn', 'd', ''], ['ripples-rot', 'l', ''], ['crest-close', 'd', ''], ['slip-mirror', 'l', ''],
  ['grain', 'd', 'pair'],           // founders × Foundouble — two circles meeting
  ['sand-ripples', 'l', ''], ['ridge-mirror', 'd', ''], ['dune-field', 'l', ''],
  ['horizon-far', 'd', 'streaks'],  // the next ten years — change gathering speed
  ['night', 'd', ''], ['field-zoom', 'l', ''],
  ['dune-crest', 'd', 'tree'],      // the next company
];
const names = ['소개', '믿음', '미션과 비전', '시작', '창업의 시작', '성장과 매각', '통찰', '파운더블의 시작', '스튜디오', '만드는 방식', '함께하는 영역', '관점', '앞으로의 10년', '포트폴리오', '창업자의 경험', '함께 만들기'];
const groups = ['', 'about', 'about', 'about', 'about', 'about', 'about', 'about', 'studio', 'studio', 'studio', 'studio', 'studio', 'portfolio', 'portfolio', 'contact'];

let sceneNo = 0;
const scene = (inner, { id = '', cls = '' } = {}) => {
  const i = sceneNo++;
  const [img, tone, motif] = plates[i];
  const d = `assets/img/${img}-d.webp`, m = `assets/img/${img}-m.webp`;
  return `
<section${id ? ` id="${id}"` : ''} class="scene ${tone}${cls ? ' ' + cls : ''}" data-on="true" data-group="${groups[i]}" data-name="${esc(names[i])}" data-d="${d}" data-m="${m}"${motif ? ` data-motif="${motif}"` : ''}>
<div class="bg" aria-hidden="true"><picture><source media="(max-width: 760px)" srcset="${m}"><img src="${d}" alt="" loading="${i === 0 ? 'eager' : 'lazy'}" decoding="async" width="1920" height="1080"></picture><span class="tint"></span></div>${inner}
</section>`;
};
const head = (label, q) => `
<div class="in head rv"><span class="label">${esc(label)}</span><span class="b">${esc(q)}</span></div>`;
const title = (cls, t, sub, i = 1) => `<div class="rv" style="--i:${i}"><h2 class="${cls}" lang="en">${br(t)}</h2>${sub ? `<p class="dkr">${esc(sub)}</p>` : ''}</div>`;
const chapter = (n, q, ch, extra = '') => scene(`${head(`02 — Our Origin · Chapter ${pad(n)}`, q)}
<div class="in split">
<div class="rv" style="--i:1"><h2 class="dm" lang="en">${esc(ch.title)}</h2>${ch.sub ? `<p class="dkr">${esc(ch.sub)}</p>` : ''}${extra}</div>
<div class="panel rv" style="--i:3">${prose(ch.paragraphs)}</div>
</div>`);

const o = c.origin, s = c.studio, t = c.thesis, p = c.portfolio, bw = c.build, f = bw.form;
const scenes = [
  // 01 Hero
  scene(`
<div class="in">
<p class="label" style="margin:0 0 20px">${esc(c.hero.label)}</p>
<h1 class="dxl" lang="en"><span class="w"><span>Build.</span></span><span class="w"><span>Compound.</span></span><span class="w"><span>Repeat.</span></span></h1>
<div class="hero__lede text rv" style="--i:3"><p class="lede">${esc(c.hero.lede)}</p></div>
</div>`, { id: 'top', cls: 'hero' }),

  // 02 Belief
  scene(`${head('01 — Vision & Mission', '우리가 무엇을 믿는가')}
<div class="in">
${title('dl', c.belief.title, c.belief.sub)}
<div class="text rv" style="margin-top:32px;--i:3"><p class="lede" style="margin-bottom:12px">${esc(c.belief.lede)}</p><p class="body muted">${esc(c.belief.body)}</p></div>
</div>`, { id: 'about' }),

  // 03 Mission & Vision
  scene(`${head('01 — Vision & Mission', '미션과 비전')}
<div class="in">
<div class="decl rv" style="--i:1"><span class="label">Our Mission</span><div><p>${esc(c.mission)}</p></div></div>
<div class="decl rv" style="--i:3"><span class="label">Our Vision</span><div><p>${esc(c.vision)}</p></div></div>
</div>`),

  // 04 Origin
  scene(`${head('02 — Our Origin', '우리는 왜 시작했는가')}
<div class="in split split--wide">
${title('dl', o.title, o.sub)}
<div class="rv" style="--i:3">
<p class="body" style="margin-bottom:16px">${esc(o.intro)}</p>
<ol class="toc" lang="en">${[o.beginning, o.journey, o.learned, o.next].map((x, i) => `<li><span class="num">${pad(i + 1)}</span>${esc(x.title)}</li>`).join('')}</ol>
</div>
</div>`, { id: 'origin' }),

  // 05 Chapter 01
  chapter(1, '2015년, 창업의 시작', o.beginning),

  // 06 Chapter 02
  scene(`${head('02 — Our Origin · Chapter 02', '성장과 매각까지')}
<div class="in">
<div class="rv" style="--i:1;margin-bottom:24px"><h2 class="dm" lang="en">${esc(o.journey.title)}</h2><p class="dkr">${esc(o.journey.sub)}</p></div>
<div class="panel journey rv" style="--i:3">
<div class="tabs" role="group" aria-label="Chapter 02" data-auto="true">${o.journey.parts.map((x, i) => `<button type="button" data-tab="${i}" aria-pressed="${i === 0}"><span class="num">${pad(i + 1)}</span><span lang="en">${esc(x.tag)}</span></button>`).join('')}</div>
<div class="cols3" data-tab="0" aria-live="off">${o.journey.parts.map((x, i) => `
<div><h3 class="h4">${esc(x.title)}</h3>${prose([x.text])}</div>`).join('')}
</div>
</div>
</div>`),

  // 07 Chapter 03
  chapter(3, '사업을 통해 얻은 통찰', o.learned),

  // 08 Chapter 04
  chapter(4, '파운더블을 시작한 이유', o.next, `<blockquote class="quote quote--sm">${esc(o.next.quote)}</blockquote>`),

  // 09 Studio
  scene(`${head('03 — Our Studio', '우리는 어떻게 기업을 만드는가')}
<div class="in">
<div class="split split--wide split--base">
${title('dm', s.title, s.sub)}
<div class="rv" style="--i:2"><p class="body">${esc(s.lede)}</p></div>
</div>
<div class="panel panel--eq rv" style="--i:4" role="group" aria-label="Founders × Foundouble = New Ventures" lang="en">
<div class="eq">
<div><span class="label">You bring</span><h3>Founders</h3><ul>${s.founders.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
<div class="eq__op" aria-hidden="true">×</div>
<div><span class="label">We bring</span><h3>Foundouble</h3><ul>${s.foundouble.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
<div class="eq__op" aria-hidden="true">=</div>
<div class="eq__out"><span class="label">Together</span><h3>New Ventures</h3><ul>${s.together.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
</div>
</div>
</div>`, { id: 'studio' }),

  // 10 How We Build
  scene(`${head('03 — Our Studio · How We Build', '기업을 만드는 네 단계')}
<div class="in">
<div class="rv" style="--i:1;margin-bottom:36px"><h2 class="dl" lang="en">Discover. Found.<br>Build. Compound.</h2></div>
<div class="steps">${s.steps.map((x, i) => `
<div class="step rv" style="--i:${i + 2}"><span class="num">${pad(i + 1)}</span><div><h3 class="h4" lang="en">${esc(x.name)}</h3><p>${esc(x.text)}</p></div><div class="dots" aria-hidden="true">${dots(2 ** i - 1, 2 ** i)}</div></div>`).join('')}
</div>
</div>`),

  // 11 What We Bring
  scene(`${head('03 — Our Studio · What We Bring', '함께할 수 있는 영역')}
<div class="in split split--even">
<div class="rv" style="--i:1"><h2 class="dm" lang="en">${br(s.bringTitle)}</h2><p class="dkr">${esc(s.bringSub)}</p>
<ul class="bring" style="margin-top:24px" lang="en">${s.bring.map((x, i) => `<li><span class="num">${pad(i + 1)}</span>${esc(x)}</li>`).join('')}</ul></div>
<div class="panel rv" style="--i:3">
<p class="label" style="margin:0 0 12px">Our Partnership Philosophy</p>
${prose(s.partnership, 1)}
</div>
</div>`),

  // 12 Thesis
  scene(`${head('04 — Our Thesis', '우리는 어떤 가능성을 찾는가')}
<div class="in split">
<div class="rv" style="--i:1"><h2 class="dm" lang="en">${br(t.title)}</h2><p class="dkr">${esc(t.sub)}</p>
<p class="body muted hide-m" style="margin-top:20px">${esc(t.intro)}</p></div>
<div class="panel rv" style="--i:3">
<ul class="rows">${t.criteria.map((x, i) => `<li><span class="num">${pad(i + 1)}</span><h3 class="h4" lang="en">${esc(x.title)}</h3><p>${esc(x.text)}</p></li>`).join('')}</ul>
</div>
</div>`, { id: 'thesis' }),

  // 13 What We Believe
  scene(`${head('04 — Our Thesis · What We Believe', '앞으로의 10년')}
<div class="in">
<p class="quote rv" style="max-width:20em;--i:1">${esc(t.believeQuote)}</p>
<div class="text rv" style="margin-top:28px;--i:3"><p class="lede">${esc(t.believeBody)}</p></div>
</div>`),

  // 14 Portfolio — each tile shows the logo; hover, focus or tap shows what the company is
  scene(`${head('05 — Our Portfolio', '우리는 어떤 기업과 함께하는가')}
<div class="in">
${title('dm', p.title, p.sub)}
<p class="label rv" style="margin:24px 0 10px;--i:2">Venture Building</p>
<div class="making rv" style="--i:2"><span><span class="num">No. 001</span><strong>${esc(p.making.title)}</strong><span class="sub">${esc(p.making.sub)}</span></span>
<span class="breathe" aria-hidden="true">${dots(0, 8)}</span></div>
<p class="label rv" style="margin:20px 0 10px;--i:3">Strategic Investments</p>
<div class="pgrid rv" style="--i:3">${p.investments.map((x) => `
<button type="button" class="tile" aria-expanded="false" aria-label="${esc(x.name)} — ${esc(x.description)}">
<span class="tile__logo"><span class="logo lg-${esc(x.logo)}"></span></span>
<span class="tile__info"><span><strong>${esc(x.name)}</strong><span class="s">${esc(x.description)}</span></span><span class="tile__foot"><span class="label" lang="en">${esc(x.sector)}</span></span></span>
</button>`).join('')}
</div>
</div>`, { id: 'portfolio' }),

  // 15 Track Record
  scene(`${head("05 — Our Portfolio · Founder's Track Record", '파운더블 설립 이전의 경험')}
<div class="in split">
<div class="rv" style="--i:1"><h2 class="dm" lang="en">${esc(p.trackTitle)}</h2><p class="dkr">${esc(p.trackSub)}</p>
<p class="body muted" style="margin-top:20px">${esc(p.trackNote)}</p></div>
<div class="panel rv" style="--i:3">
<ul class="acq">${p.trackRecord.map((x) => `
<li><span><strong>${esc(x.name)}</strong><span class="sub" lang="en">${esc(x.sector)}</span></span><span class="arrow" aria-hidden="true">→</span><span><span class="label">매각</span><span class="logo lg-${esc(x.logo)}" role="img" aria-label="${esc(x.acquirer)}"></span></span></li>`).join('')}
</ul>
</div>
</div>`),

  // 16 Build with Us
  scene(`${head('06 — Build with Us', '다음 기업을 함께 만들다')}
<div class="in split split--wide">
<div class="rv" style="--i:1"><h2 class="dl" lang="en">${esc(bw.title)}</h2><p class="dkr">${esc(bw.sub)}</p>
<p class="cta" style="margin:28px 0 0"><button type="button" class="btnreset lnk lnk--xl" id="open-form">함께 만들기 <span class="arr">↗</span></button></p>
</div>
<div class="rv" style="--i:3">
<div id="who">
<ol class="who">${bw.who.map((x, i) => `<li><span class="num">${pad(i + 1)}</span>${esc(x)}</li>`).join('')}</ol>
<p class="body muted" style="margin-top:14px">${esc(bw.closing)}</p>
</div>
<form class="panel form" id="contact-form" hidden novalidate data-err-empty="${esc(f.errEmpty)}" data-err-email="${esc(f.errEmail)}" data-err-send="${esc(f.errSend)}">
<label class="field"><span class="label">${esc(f.name)}</span><input name="name" type="text" autocomplete="name" required></label>
<label class="field"><span class="label">${esc(f.email)}</span><input name="email" type="email" autocomplete="email" required></label>
<label class="field"><span class="label">${esc(f.message)}</span><textarea name="message" rows="3" required></textarea></label>
<input type="checkbox" name="botcheck" tabindex="-1" autocomplete="off" hidden>
<p class="form__msg" id="form-msg" role="alert" hidden></p>
<div class="form__foot"><button type="submit" class="btnreset lnk form__send">보내기 <span class="arr">↗</span></button><button type="button" class="btnreset label" id="close-form">취소</button></div>
<p class="form__note">${esc(bw.privacy)}</p>
</form>
<div class="panel" id="form-done" role="status" hidden><p class="quote quote--sm">${esc(f.done)}</p></div>
</div>
</div>
<footer class="foot">
<span class="brand brand--foot hide-m" role="img" aria-label="foundouble"></span>
<span>Foundouble<br><span class="muted">Venture Studio &amp; Investor</span></span>
<span><a href="mailto:${esc(c.contact.email)}">${esc(c.contact.email)}</a><br><span class="muted">${esc(c.contact.address)}</span></span>
<span class="muted">© Foundouble.</span>
</footer>`, { id: 'contact', cls: 'scene--last' }),
];

const N = scenes.length;
const url = c.meta.url.replace(/\/$/, '');
const ld = {
  '@context': 'https://schema.org', '@type': 'Organization', name: 'Foundouble', alternateName: '파운더블', url: url + '/',
  logo: url + '/assets/brand/foundouble-v2-symbol-black-512.png', description: c.meta.description, email: c.contact.email,
  address: { '@type': 'PostalAddress', streetAddress: '강남대로 354, 905호', addressLocality: '강남구', addressRegion: '서울', addressCountry: 'KR' },
};

const html = `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(c.meta.title)}</title>
<meta name="description" content="${esc(c.meta.description)}">
<link rel="canonical" href="${url}/">
<meta name="theme-color" content="#0e0e0d">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Foundouble">
<meta property="og:title" content="${esc(c.meta.title)}">
<meta property="og:description" content="${esc(c.meta.description)}">
<meta property="og:url" content="${url}/">
<meta property="og:image" content="${url}/assets/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="ko_KR">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/svg+xml" href="assets/brand/foundouble-v2-favicon.svg">
<link rel="icon" type="image/png" sizes="32x32" href="assets/brand/favicon-32x32.png">
<link rel="apple-touch-icon" sizes="180x180" href="assets/brand/apple-touch-icon-180x180.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@300..700&family=Geist+Mono:wght@400;500&display=swap">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<link rel="preload" as="image" href="assets/img/dune-crest-d.webp" media="(min-width: 761px)">
<link rel="preload" as="image" href="assets/img/dune-crest-m.webp" media="(max-width: 760px)">
<link rel="stylesheet" href="assets/site.css?v=${cssV}">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body>
<a class="skip" href="#about">본문으로 건너뛰기</a>
<div class="site" data-motion="off" data-form-key="${esc(c.contact.formAccessKey)}" data-email="${esc(c.contact.email)}">

<header class="nav">
<div class="nav__in"><div class="nav__row">
<a class="brand" href="#top" aria-label="foundouble"></a>
<nav aria-label="Primary" lang="en"><ul class="navlinks"><li><a href="#about" data-group="about">About</a></li><li><a href="#studio" data-group="studio">Studio</a></li><li><a href="#portfolio" data-group="portfolio">Portfolio</a></li><li><a href="#contact" data-group="contact">Contact</a></li></ul></nav>
<button type="button" class="burger" aria-label="메뉴" aria-expanded="false" aria-controls="menu"><span></span><span></span></button>
</div></div>
</header>

<nav class="menu" id="menu" aria-label="Sections" lang="en" hidden><div class="menu__in">
<ol>
<li><a href="#about">About <span>01</span></a></li>
<li><a href="#origin">Origin <span>02</span></a></li>
<li><a href="#studio">Studio <span>03</span></a></li>
<li><a href="#thesis">Thesis <span>04</span></a></li>
<li><a href="#portfolio">Portfolio <span>05</span></a></li>
<li><a href="#contact">Contact <span>06</span></a></li>
</ol>
<p class="label" style="margin:0;color:#a19e98">Independent Venture Studio &amp; Investor</p>
</div></nav>

<div class="hud"><div class="hud__in">
<div class="ticks" aria-hidden="true">${'<i></i>'.repeat(N)}</div>
<div class="pager"><span class="where"><span id="where-no">01 / ${N}</span><span id="where-name"></span></span><button type="button" id="prev" aria-label="이전 장면">↑</button><button type="button" id="next" aria-label="다음 장면">↓</button></div>
</div></div>

<div class="stage" aria-hidden="true"><canvas class="motif"></canvas></div>

<main>${scenes.join('\n')}
</main>
</div>
<script src="assets/site.js?v=${jsV}" defer></script>
</body>
</html>
`;

rmSync('dist', { recursive: true, force: true });
mkdirSync('dist', { recursive: true });
cpSync('public', 'dist', { recursive: true });
writeFileSync('dist/index.html', html);
writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${url}/sitemap.xml\n`);
writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${url}/</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod></url>\n</urlset>\n`);
writeFileSync('dist/CNAME', url.replace(/^https?:\/\//, '') + '\n');
writeFileSync('dist/.nojekyll', '');
console.log(`Built dist/index.html — ${N} scenes, ${(html.length / 1024).toFixed(1)} KB`);
