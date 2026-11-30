// Static site builder for the Bizcom Legal redesign.  Run: node build.mjs
import fs from 'node:fs';

const V = '2.0';
const B = 'M0 0H59C65.4 0 69 3.6 69 10V27.6L66.4 31L71 35.6V50.6C71 56.8 67.3 60.5 61.1 60.5H0V23.5H48.4L50.6 21.3V15.7L48.4 13.5H0ZM17 37H50.8L53 39.2V44.8L50.8 47H17Z';
const BL = 'M77.6 47H121.5V60.5H70.2C74.6 58.6 77.6 54.2 77.6 47Z';
const PHONE = '+61 3 9108 4865', TEL = 'tel:+61391084865', MOB = '+61 421 327 828', MOBTEL = 'tel:+61421327828';
const EMAIL = 'lynn@bizcomlegal.com.au', WA = 'https://wa.me/61414822108';
const ADDR = 'Suite 25, Third Floor, 2 Brandon Park Drive, Wheelers Hill VIC 3150';

const arrow = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const arrowL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>';
const markSvg = (cls) => `<svg class="${cls}" viewBox="-1 -1 123.5 62.5" aria-hidden="true"><path class="m-b" fill-rule="evenodd" d="${B}"/><path class="m-l" d="${BL}"/></svg>`;
const blade = '<i class="blade" aria-hidden="true"></i>';
const kicker = (t, light) => `<span class="kicker${light ? ' kicker--light' : ''}">${blade}${t}</span>`;

const NAV = [['index.html', 'Home'], ['about.html', 'About'], ['services.html', 'Services'], ['resources.html', 'Resources'], ['contact.html', 'Contact']];

const AREAS = [
  { id: 'commercial', n: '01', t: 'Commercial & Business', short: 'Commercial', img: 'commercial-law',
    lead: 'Day-to-day and transactional counsel that keeps your business moving — from formation documents through to recovery and disputes.',
    blurb: 'Conveyancing, leases, contracts, e-commerce policies, franchising, employment and debt recovery.',
    chips: ['Contracts', 'Leasing', 'Franchising', 'Debt Recovery'],
    items: ['Business Conveyancing', 'Leases & Licensing', 'Contracts', 'E-commerce policies', 'Dispute Resolution', 'Debt Collection', 'Franchising', 'Employment law'] },
  { id: 'property', n: '02', t: 'Property', short: 'Property', img: 'property-law',
    lead: 'Conveyancing and property advisory across the eastern states, including guidance for investors and lenders.',
    blurb: 'Conveyancing across VIC, NSW, QLD, WA & ACT, investment property and guarantor & private lending advice.',
    chips: ['Conveyancing', 'Investment', 'Private Lending'],
    items: ['Conveyancing — VIC, NSW, QLD, WA, ACT', 'Investment property', 'Guarantor & private lending advice'] },
  { id: 'family-law', n: '03', t: 'Family Law', short: 'Family Law', img: 'family-law',
    lead: 'Considered, supportive advice on financial and parenting matters — formalised properly and built to last.',
    blurb: 'Property settlements, Binding Financial Agreements, Consent Orders, and parenting & child support.',
    chips: ['Settlements', 'BFAs', 'Consent Orders'],
    items: ['Property settlements', 'Binding Financial Agreements / Consent Orders', 'Parenting & Child Support'] },
  { id: 'litigation', n: '04', t: 'Litigation', short: 'Litigation', img: 'litigation',
    lead: 'Representation and dispute resolution across Victorian tribunals and courts, at every level.',
    blurb: 'VCAT and the Magistrates, County & Supreme Courts of Victoria — small claims to consumer law.',
    chips: ['VCAT', 'Courts', 'Disputes'],
    items: ['VCAT', 'Magistrates, County & Supreme Court of Victoria', 'Small Claims & Consumer Law'] },
  { id: 'wills-estates', n: '05', t: 'Wills & Estates', short: 'Wills & Estates', img: 'wills-estates',
    lead: 'Estate planning and administration handled with care — from your will today to probate when it matters.',
    blurb: 'Wills & Powers of Attorney, estate planning, probate and letters of administration.',
    chips: ['Estate Planning', 'Probate', 'Administration'],
    items: ['Wills & Powers of Attorney', 'Estate Planning', 'Probate', 'Letters of Administration'] },
];
const esc = (s) => s.replace(/&(?![a-z#0-9]+;)/g, '&amp;');

const TESTI = [
  [1, 'Lynn provided clear, practical advice on our commercial lease&hellip;', 'J. Mitchell', 'Small business owner'],
  [2, 'We needed help with a property settlement and wills&hellip;', 'S. Chen', 'Client'],
  [3, 'Professional, knowledgeable and focused on the best outcome&hellip;', 'M. Roberts', 'Property client'],
  [5, 'Bizcom Legal helped us navigate a complex commercial dispute&hellip;', 'D. Thompson', 'Business owner'],
  [6, 'Lynn made the process of updating our wills simple&hellip;', 'K. Williams', 'Estate planning client'],
  [7, 'Outstanding property law advice&hellip;', 'R. Anderson', 'Property investor'],
  [8, 'Professional, efficient, and results-driven&hellip;', 'L. Martinez', 'Corporate client'],
  [9, 'Highly recommend Bizcom Legal for commercial law&hellip;', 'T. Brown', 'Entrepreneur'],
];

const form = (id, title = 'Make a confidential enquiry', sub = 'Tell us about your matter and we will be in touch within one business day.') => `
<form class="form" data-form novalidate aria-labelledby="${id}-h">
  <h3 id="${id}-h">${title}</h3>
  <p>${sub}</p>
  <div class="fgrid">
    <div class="f"><label for="${id}-name">Full name <span class="req">*</span></label><input id="${id}-name" name="name" autocomplete="name" required placeholder="Jane Doe"><span class="f__err"></span></div>
    <div class="f"><label for="${id}-email">Email <span class="req">*</span></label><input id="${id}-email" name="email" type="email" autocomplete="email" required placeholder="jane@example.com"><span class="f__err"></span></div>
    <div class="f"><label for="${id}-phone">Phone <span class="req">*</span></label><input id="${id}-phone" name="phone" type="tel" autocomplete="tel" required placeholder="04xx xxx xxx"><span class="f__err"></span></div>
    <div class="f"><label for="${id}-area">Area of enquiry <span class="req">*</span></label><select id="${id}-area" name="area" required><option value="">Select&hellip;</option>${AREAS.map(a => `<option>${esc(a.short)}</option>`).join('')}<option>Other</option></select><span class="f__err"></span></div>
    <div class="f f--full"><label for="${id}-time">Preferred contact time</label><select id="${id}-time" name="time"><option>Anytime</option><option>Morning (9am–12pm)</option><option>Afternoon (12pm–5pm)</option><option>Evening (5pm–7pm)</option></select></div>
    <div class="f f--full"><label for="${id}-msg">Brief description of your matter</label><textarea id="${id}-msg" name="message" placeholder="A few lines about what you need help with…"></textarea></div>
  </div>
  <div class="form__foot">
    <p class="form__note">Confidential. By submitting you agree to our <a href="privacy.html">Privacy Policy</a> and consent to us contacting you about your enquiry.</p>
    <button class="btn btn--red" type="submit">Send request ${arrow}</button>
  </div>
  <div class="form__ok" role="status" aria-live="polite">${blade}<h4>Thank you — enquiry received.</h4><p>A member of the Bizcom Legal team will respond within one business day.</p></div>
</form>`;

const footerMark = fs.readFileSync('assets/brand/logo-horizontal-reverse.svg', 'utf8').replace('<svg ', '<svg aria-hidden="true" ');

function page({ file, title, desc, body }) {
  const nav = NAV.map(([h, t]) => `<a href="${h}"${h === file ? ' aria-current="page"' : ''}>${t}</a>`).join('');
  const drawer = NAV.map(([h, t], i) => `<a href="${h}">${t}<small>0${i + 1}</small></a>`).join('');
  return `<!doctype html>
<html lang="en-AU">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
<meta name="theme-color" content="#0D0F12">
<link rel="icon" href="assets/brand/favicon.svg" type="image/svg+xml">
<link rel="alternate icon" href="assets/favicon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="styles.css?v=${V}">
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="nav" data-nav>
  <div class="wrap nav__in">
    <a class="nav__logo" href="index.html" aria-label="Bizcom Legal — home">
      <img class="l-light" src="assets/brand/logo-horizontal-reverse.svg" alt="Bizcom Legal" width="160" height="40">
      <img class="l-dark" src="assets/brand/logo-horizontal.svg" alt="Bizcom Legal" width="160" height="40">
    </a>
    <nav class="nav__links" aria-label="Primary">${nav}</nav>
    <div class="nav__cta">
      <a class="nav__phone" href="${TEL}">${PHONE}</a>
      <a class="btn btn--red" href="contact.html">Book a consultation</a>
      <button class="burger" aria-label="Open menu" aria-expanded="false" aria-controls="drawer" data-burger><span></span></button>
    </div>
  </div>
</header>
<div class="drawer" id="drawer" aria-hidden="true">
  <button class="drawer__close" aria-label="Close menu" data-close>&times;</button>
  ${drawer}
  <div class="drawer__foot">
    <a class="btn btn--red" href="contact.html">Book a consultation ${arrow}</a>
    <a class="btn btn--line" href="${TEL}">Call ${PHONE}</a>
  </div>
</div>
<main id="main">
${body}
</main>
<footer class="foot">
  <div class="wrap">
    <div class="foot__big">
      <h2 class="rv">Practical advice. <em>Clear outcomes.</em></h2>
      <a class="btn btn--red rv" data-d="1" href="contact.html">Speak with Bizcom Legal ${arrow}</a>
    </div>
    <div class="foot__cols">
      <div>
        <p>A Victorian law firm delivering practical, trusted advice across commercial, property, family law and dispute resolution.</p>
      </div>
      <div><h4>Pages</h4>${NAV.map(([h, t]) => `<a href="${h}">${t}</a>`).join('')}<a href="privacy.html">Privacy Policy</a></div>
      <div><h4>Practice</h4>${AREAS.map(a => `<a href="services.html#${a.id}">${esc(a.short)}</a>`).join('')}</div>
      <div><h4>Office</h4><a href="${TEL}">${PHONE}</a><a href="${MOBTEL}">Mobile ${MOB}</a><a href="mailto:${EMAIL}">${EMAIL}</a><address>${ADDR}</address></div>
    </div>
    <div class="foot__auth"><span>Victorian Legal Jurisdiction</span><span>Law Institute of Victoria</span><span>Admitted — Supreme Court of Victoria</span></div>
    <div class="foot__base">
      <span>© <span data-year>2026</span> Bizcom Legal. All rights reserved. General information only — not legal advice.</span>
      <span>Developed &amp; managed by <a href="https://viralinbound.com" target="_blank" rel="noopener">Viral Inbound</a></span>
    </div>
    <div class="foot__mark">${footerMark}</div>
  </div>
</footer>
<a class="wa" href="${WA}" target="_blank" rel="noopener" aria-label="Message Bizcom Legal on WhatsApp"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22c5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2zm5.8 14.06c-.24.68-1.42 1.3-1.95 1.35-.5.05-.97.23-3.28-.68-2.78-1.1-4.55-3.95-4.69-4.13-.14-.18-1.12-1.49-1.12-2.85 0-1.35.71-2.02.96-2.29.25-.27.55-.34.73-.34l.52.01c.17 0 .39-.06.61.47.24.55.8 1.92.87 2.06.07.14.12.3.02.48-.09.18-.14.3-.27.46l-.41.48c-.14.14-.28.29-.12.56.16.27.71 1.17 1.52 1.9 1.05.93 1.93 1.22 2.2 1.36.27.14.43.11.59-.07.16-.18.68-.79.86-1.07.18-.27.36-.23.61-.14.25.09 1.59.75 1.86.89.27.14.45.2.52.32.06.11.06.66-.18 1.33z"/></svg></a>
<script src="script.js?v=${V}"></script>
</body>
</html>
`;
}

const phero = (crumb, kick, h1, p) => `
<section class="phero dark">
  <div class="hero__grid" aria-hidden="true"></div>
  ${markSvg('phero__mark').replace('class="m-b"', 'fill="#C8102E"').replace('class="m-l"', 'fill="#fff"')}
  <div class="wrap">
    <div class="crumbs rv"><a href="index.html">Home</a><span>/</span><span>${crumb}</span></div>
    <h1 class="split">${h1}</h1>
    <div class="rv" data-d="2">${kick ? '' : ''}<p>${p}</p></div>
  </div>
</section>`;

const ctaDark = (h, p) => `
<section class="sec dark" id="enquire">
  <div class="wrap cta">
    <div class="rv">
      ${kick('Get in touch')}
      <h2>${h}</h2>
      <p>${p}</p>
      <div class="cta__list">
        <a href="${TEL}"><span>Office</span>${PHONE}</a>
        <a href="${MOBTEL}"><span>Mobile</span>${MOB}</a>
        <a href="mailto:${EMAIL}"><span>Email</span>${EMAIL}</a>
        <a href="${WA}" target="_blank" rel="noopener"><span>WhatsApp</span>Message us — quick questions welcome</a>
        <div><span>Office</span>${ADDR}</div>
      </div>
    </div>
    <div class="rv" data-d="1">${form('q')}</div>
  </div>
</section>`;
function kick(t) { return kicker(t); }

/* ================= HOME ================= */
const home = `
<section class="hero dark">
  <div class="hero__grid" aria-hidden="true"></div>
  ${markSvg('hero__mark')}
  <div class="wrap hero__in">
    <span class="rv">${kicker('Bizcom Legal — Victorian law firm', true)}</span>
    <h1 class="split">Commercial, Property &amp; <em>Dispute Resolution</em></h1>
    <p class="hero__lead rv" data-d="2"><b>Practical</b> legal advice, tailored to you. <b>Trusted</b> expertise across commercial, property and dispute resolution. <b>Clear</b> communication and outcomes that matter.</p>
    <div class="hero__actions rv" data-d="3">
      <a class="btn btn--red" href="contact.html">Book a consultation ${arrow}</a>
      <a class="btn btn--line" href="${TEL}">${PHONE}</a>
    </div>
    <div class="hero__base rv" data-d="3">
      <div class="principal"><span class="principal__avatar">LS</span><div><b>Lynn Saldanha</b><span>Principal Legal Practitioner — LLB, GDLP, BA</span></div></div>
      <div><b>2009</b><span>Admitted — Supreme Court</span></div>
      <div><b>5</b><span>Practice areas</span></div>
      <div><b>VIC <em>+4</em></b><span>Conveyancing — NSW, QLD, WA, ACT</span></div>
    </div>
  </div>
</section>

<div class="marquee" aria-hidden="true"><div class="marquee__track">${[0, 1].map(() => AREAS.map(a => `<span>${esc(a.t)}</span>`).join('') + '<span>VCAT &amp; the Courts</span><span>Conveyancing</span>').join('')}</div></div>

<section class="sec">
  <div class="wrap statement">
    <div class="rv">
      ${kicker('About the firm')}
      <p class="statement__q">Lynn Saldanha is the Principal of Bizcom Legal — admitted to practice as a Solicitor and Barrister in the Supreme Court in <em>2009</em>, with expertise across commercial law, property law, family law and dispute resolution.</p>
      <div class="tags"><span class="tag">LLB</span><span class="tag">GDLP</span><span class="tag">BA</span><span class="tag">Supreme Court, 2009</span></div>
      <p style="margin-top:32px"><a class="link" href="about.html">More about Bizcom Legal ${arrow}</a></p>
    </div>
    <div class="rv" data-d="1">
      ${kicker('Why choose us')}
      <ul class="why">
        <li>Admitted Solicitor &amp; Barrister (Supreme Court, 2009)</li>
        <li>Commercial, property, family law &amp; dispute resolution</li>
        <li>Quality advice across a range of industries</li>
        <li>Focused on the best outcomes for you</li>
      </ul>
    </div>
  </div>
</section>

<section class="sec dark" id="practice">
  <div class="wrap">
    <div class="head">
      <div class="rv">${kicker('Practice areas')}<h2>Five capabilities, <em>one accountable</em> practice</h2></div>
      <p class="rv" data-d="1">Targeted advice across the matters Victorian businesses and families face most — from boardroom to settlement.</p>
    </div>
    <div class="pindex" data-pindex>
      ${AREAS.map(a => `<a class="prow rv" href="services.html#${a.id}" data-img="${a.img}">
        <span class="prow__n">${a.n}</span>
        <h3>${esc(a.t)}</h3>
        <div><p>${esc(a.blurb)}</p><div class="prow__chips">${a.chips.map(c => `<span>${c}</span>`).join('')}</div></div>
        <span class="prow__go">${arrow}</span>
      </a>`).join('\n      ')}
    </div>
  </div>
  <div class="ppreview" aria-hidden="true">${AREAS.map(a => `<img src="assets/${a.img}.png" data-k="${a.img}" alt="" loading="lazy">`).join('')}</div>
</section>

<section class="band" aria-label="The Bizcom approach">
  <img src="assets/litigation.png" alt="" data-parallax loading="lazy">
  <div class="wrap">
    <span class="rv">${kicker('The Bizcom approach', true)}</span>
    <p class="band__q rv" data-d="1" style="margin-top:20px">Quality advice across a range of industries — <em>focused on the best outcomes for you.</em></p>
  </div>
</section>

<section class="sec">
  <div class="wrap">
    <div class="head">
      <div class="rv">${kicker('How it works')}<h2>A clear path from first call to <em>favourable outcome</em></h2></div>
      <p class="rv" data-d="1">Three simple stages — and the same accountable practitioner with you through each of them.</p>
    </div>
    <div class="steps" data-steps>
      <div class="steps__bar"><i></i></div>
      <div class="step rv"><h3>Consultation</h3><p>Contact us via phone or email. Our staff books your consultation and a confirmation email is sent.</p></div>
      <div class="step rv" data-d="1"><h3>Strategise</h3><p>You receive tailored advice — clear next steps, with a focus on the results that matter to you.</p></div>
      <div class="step rv" data-d="2"><h3>Take action</h3><p>Our legal team supports you through to favourable outcomes, every step of the way.</p></div>
    </div>
  </div>
</section>

<section class="sec sec--mist">
  <div class="wrap">
    <div class="head"><div class="rv">${kicker('What clients say')}<h2>Trusted by Victorian <em>businesses and families</em></h2></div></div>
    <div class="tcar rv" data-carousel aria-roledescription="carousel" aria-label="Client testimonials">
      <div class="tcar__vp"><div class="tcar__track">
        ${TESTI.map(([i, q, n, r], k) => `<figure class="tslide" role="group" aria-roledescription="slide" aria-label="${k + 1} of ${TESTI.length}"><img src="assets/testimonial-${i}.png" alt="" loading="lazy" width="240" height="240"><div><blockquote>${q}</blockquote><cite>${n}<span>${r}</span></cite></div></figure>`).join('\n        ')}
      </div></div>
      <div class="tcar__ctrl">
        <span class="tcar__count" data-count>01 / 0${TESTI.length}</span>
        <div class="tcar__prog"><i data-prog></i></div>
        <div class="tcar__btns"><button class="circ" type="button" data-prev aria-label="Previous testimonial">${arrowL}</button><button class="circ" type="button" data-next aria-label="Next testimonial">${arrow}</button></div>
      </div>
    </div>
  </div>
</section>
${ctaDark('Speak with Bizcom Legal <em>about your matter</em>', 'New enquiries are typically acknowledged within one business day. Tell us what you need — we will point you in the right direction.')}`;

/* ================= ABOUT ================= */
const about = phero('About', 1, 'Bizcom’s <em>legal expertise</em>', 'A Victorian firm with a practical approach — advising on commercial law, property and conveyancing (VIC, NSW, QLD, WA &amp; ACT), family law, dispute resolution and litigation (VCAT &amp; the courts), and wills &amp; estates.') + `
<section class="sec">
  <div class="wrap profile">
    <div class="portrait rv">
      <span class="portrait__mono">LS</span>
      <div class="portrait__meta"><div><b>2009</b>Admitted</div><div style="text-align:right"><b>Supreme</b>Court of Victoria</div></div>
    </div>
    <div>
      <div class="rv">${kicker('The Principal')}<h2>Lynn Saldanha</h2><p class="profile__role">Principal Legal Practitioner — LLB, GDLP, BA</p>
      <p class="profile__bio">Lynn Saldanha is the Principal of Bizcom Legal. Admitted to practice as a Solicitor and Barrister in the Supreme Court in 2009. Expertise in commercial law, property law, family law and dispute resolution. Passionate about achieving the best outcomes for clients.</p>
      <p style="margin-top:32px"><a class="btn btn--red" href="contact.html">Arrange a consultation ${arrow}</a></p></div>
      <div class="rv" style="margin-top:64px">${kicker('Our approach')}<h2 style="font-size:clamp(1.8rem,3vw,2.6rem);margin-top:16px">Practical advice, <em>accountable delivery</em></h2>
      <p style="color:var(--muted);margin-top:14px;max-width:56ch">We keep advice clear and commercial — explaining your options in plain language and staying with you through to a favourable outcome.</p>
      <ul class="checks">${['Admitted Solicitor &amp; Barrister, Supreme Court of Victoria (2009)', 'Commercial, property, family law &amp; dispute resolution', 'Conveyancing across VIC, NSW, QLD, WA &amp; ACT', 'Litigation experience across VCAT and the courts', 'Quality advice across a range of industries', 'Estate planning, probate &amp; letters of administration', 'Clear communication at every stage', 'Focused on the best outcomes for you'].map(x => `<li>${x}</li>`).join('')}</ul></div>
    </div>
  </div>
</section>
<section class="sec dark">
  <div class="wrap">
    <div class="head"><div class="rv">${kicker('Areas of expertise')}<h2>Across business and <em>personal matters</em></h2></div></div>
    <div class="pindex" data-pindex>${AREAS.map(a => `<a class="prow rv" href="services.html#${a.id}" data-img="${a.img}"><span class="prow__n">${a.n}</span><h3>${esc(a.t)}</h3><div><p>${esc(a.blurb)}</p></div><span class="prow__go">${arrow}</span></a>`).join('')}</div>
  </div>
  <div class="ppreview" aria-hidden="true">${AREAS.map(a => `<img src="assets/${a.img}.png" data-k="${a.img}" alt="" loading="lazy">`).join('')}</div>
</section>
<section class="sec sec--mist">
  <div class="wrap">
    <div class="head"><div class="rv">${kicker('The team')}<h2>People behind <em>your matter</em></h2></div></div>
    <div class="team">
      <article class="member rv"><span class="member__i">LS</span><h3>Lynn Saldanha</h3><small>Principal Legal Practitioner</small><p>Principal of Bizcom Legal. Admitted as a Solicitor and Barrister in the Supreme Court (2009), with expertise across commercial, property, family law and dispute resolution.</p></article>
      <article class="member rv" data-d="1"><span class="member__i">JC</span><h3>James Chen</h3><small>Senior Lawyer</small><p>Focuses on commercial and property matters — contracts, leasing, conveyancing and business transactions for clients across a range of industries.</p></article>
      <article class="member rv" data-d="2"><span class="member__i">SM</span><h3>Sarah Mitchell</h3><small>Lawyer</small><p>Works across family law and dispute resolution — property settlements, agreements and parenting matters, handled with care and clarity.</p></article>
    </div>
  </div>
</section>
${ctaDark('Work with <em>Bizcom Legal</em>', 'New enquiries are typically acknowledged within one business day. Tell us about your matter and we will point you to the right next step.')}`;

/* ================= SERVICES ================= */
const services = phero('Services', 1, 'Legal services, <em>grouped by capability</em>', 'Five practice clusters covering the matters Victorian businesses and families face most — commercial, property, family law, litigation, and wills &amp; estates. One accountable practice across all of them.') + `
<nav class="svc-nav" aria-label="Practice clusters"><div class="wrap">${AREAS.map(a => `<a href="#${a.id}">${a.n} ${esc(a.short)}</a>`).join('')}</div></nav>
<div class="wrap" data-svc>
  ${AREAS.map(a => `<section class="svc" id="${a.id}">
    <div class="svc__media rv"><img src="assets/${a.img}.png" alt="${esc(a.t)}" loading="lazy" width="640" height="640"><span>${a.n}</span></div>
    <div class="rv" data-d="1">${kicker(`${a.n} — ${esc(a.short)}`)}<h2>${esc(a.t)}</h2><p>${a.lead}</p><ul>${a.items.map(i => `<li>${esc(i)}</li>`).join('')}</ul>
    <p style="margin-top:32px"><a class="link" href="contact.html">Enquire about ${esc(a.short.toLowerCase())} ${arrow}</a></p></div>
  </section>`).join('\n  ')}
</div>
${ctaDark('Not sure which area <em>fits your matter?</em>', 'Tell us briefly what you need. We will point you to the right practice area and the right next step.')}`;

/* ================= RESOURCES ================= */
const DOCS = [
  ['Wills, estates &amp; powers of attorney', [
    ['Making a Will in Victoria', 'What a valid will needs, executors, and keeping it up to date.'],
    ['Enduring Powers of Attorney — Overview', 'Financial and personal POA, when they apply, and safeguards.'],
    ['Estate Planning — Getting Started', 'Key documents and decisions to protect your family and assets.'],
    ['Probate &amp; Letters of Administration — Process Guide', 'Administering an estate, with and without a will.']]],
  ['Disputes, consumer &amp; property', [
    ['Your Consumer Rights in Victoria', 'Guarantees, refunds and where to go when something goes wrong.'],
    ['Resolving Disputes — Options Before Court', 'Negotiation, mediation and VCAT pathways explained.'],
    ['Buying Property — Conveyancing Checklist', 'From contract review to settlement, step by step.'],
    ['Guarantor &amp; Private Lending — What to Know', 'Risks, protections and questions to ask before you sign.'],
    ['Binding Financial Agreements — Explained', 'How agreements and consent orders formalise a settlement.'],
    ['Commercial Leasing — Tenant &amp; Landlord Basics', 'Key terms, obligations and common pitfalls in retail/commercial leases.']]],
];
const LINKS = [['Victoria Online', 'https://www.vic.gov.au'], ['OAIC', 'https://www.oaic.gov.au'], ['VCAT', 'https://www.vcat.vic.gov.au'], ['Consumer Affairs Victoria', 'https://www.consumer.vic.gov.au'], ['Law Institute of Victoria', 'https://www.liv.asn.au'], ['Supreme Court of Victoria', 'https://www.supremecourt.vic.gov.au'], ['City of Monash', 'https://www.monash.vic.gov.au'], ['Land Use Victoria', 'https://www.land.vic.gov.au'], ['Courts Victoria', 'https://www.courts.vic.gov.au']];
const resources = phero('Resources', 1, 'Important <em>information</em>', `The reference documents below are available free on request — by email to ${EMAIL} or in person at our office. They are general information only and not legal advice.`) + `
<section class="sec">
  <div class="wrap">
    <div class="head"><div class="rv">${kicker('Documents on request')}<h2>Free guides, <em>plain language</em></h2></div></div>
    <div class="docs">${DOCS.map(([g, list]) => `<div class="docgrp rv"><h3>${g}</h3>${list.map(([t, d]) => `<div class="doc"><div><b>${t}</b><span>${d}</span></div><a href="mailto:${EMAIL}?subject=${encodeURIComponent('Document request: ' + t.replace(/&amp;/g, '&'))}">Request</a></div>`).join('')}</div>`).join('')}</div>
    <div class="notice rv"><div><h3>Need one of these documents?</h3><p>Email ${EMAIL} or call the office — we will send it through at no cost. For advice specific to your situation, book a consultation.</p></div><a class="btn btn--red" href="mailto:${EMAIL}">Request a document ${arrow}</a></div>
  </div>
</section>
<section class="sec sec--mist">
  <div class="wrap">
    <div class="head"><div class="rv">${kicker('Helpful links')}<h2>Official Victorian &amp; <em>Australian resources</em></h2></div><p class="rv" data-d="1">External sites we are not responsible for, provided for your convenience.</p></div>
    <div class="links rv">${LINKS.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${t}${arrow}</a>`).join('')}</div>
  </div>
</section>
${ctaDark('Have a question about <em>your situation?</em>', 'General information is a starting point — for advice on your matter, speak with Bizcom Legal directly.')}`;

/* ================= CONTACT ================= */
const contact = phero('Contact', 1, 'Get in <em>touch</em>', 'New enquiries are typically acknowledged within one business day. Call us, email us, or send a confidential enquiry below.') + `
<section class="sec">
  <div class="wrap cgrid">
    <div>
      <div class="ccards">
        <a class="ccard rv" href="${TEL}"><span>Phone</span><div><b>${PHONE}</b><small>Office line — Mon–Fri</small></div></a>
        <a class="ccard rv" href="${MOBTEL}"><span>Mobile</span><div><b>${MOB}</b><small>Direct mobile</small></div></a>
        <a class="ccard rv" href="mailto:${EMAIL}"><span>Email</span><div><b>${EMAIL}</b><small>Lynn Saldanha — Principal Legal Practitioner</small></div></a>
        <a class="ccard rv" href="${WA}" target="_blank" rel="noopener"><span>WhatsApp</span><div><b>Message us</b><small>Quick questions welcome</small></div></a>
        <a class="ccard rv" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('2 Brandon Park Drive, Wheelers Hill VIC 3150')}" target="_blank" rel="noopener"><span>Office</span><div><b>Wheelers Hill</b><small>${ADDR} — open in Google Maps</small></div></a>
      </div>
      <div class="map rv"><iframe title="Bizcom Legal office — 2 Brandon Park Drive, Wheelers Hill VIC 3150" src="https://www.google.com/maps?q=2%20Brandon%20Park%20Drive%2C%20Wheelers%20Hill%20VIC%203150&output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe></div>
    </div>
    <div class="rv" data-d="1">${form('c', 'Send a confidential enquiry', 'Tell us about your matter. We will respond within one business day.')}</div>
  </div>
</section>`;

/* ================= PRIVACY ================= */
const pbody = fs.readFileSync('src/privacy-body.html', 'utf8');
const toc = [...pbody.matchAll(/<section id="([^"]+)">\s*<h2>([^<]+)<\/h2>/g)].map(m => `<a href="#${m[1]}">${m[2]}</a>`).join('');
const privacy = phero('Privacy Policy', 1, 'Privacy <em>policy</em>', 'How Bizcom Legal collects, uses, stores, secures and discloses personal information in accordance with the Privacy Act 1988 (Cth) and the Australian Privacy Principles (APPs). Last updated: 2026.') + `
<section class="sec">
  <div class="wrap legal">
    <nav class="toc" aria-label="On this page" data-toc>${toc}</nav>
    <div class="prose">${pbody}</div>
  </div>
</section>`;

const pages = [
  { file: 'index.html', title: 'Bizcom Legal | Commercial, Property &amp; Dispute Resolution', desc: 'Bizcom Legal — a Victorian law firm led by Principal Lynn Saldanha. Practical, trusted advice across commercial, property, family law and dispute resolution.', body: home },
  { file: 'about.html', title: 'About | Bizcom Legal', desc: 'About Bizcom Legal and Principal Lynn Saldanha — admitted Solicitor and Barrister, Supreme Court of Victoria (2009).', body: about },
  { file: 'services.html', title: 'Services | Bizcom Legal', desc: 'Commercial, property, family law, litigation and wills & estates — one accountable Victorian practice.', body: services },
  { file: 'resources.html', title: 'Resources | Bizcom Legal', desc: 'Free reference documents on request and helpful official Victorian and Australian links.', body: resources },
  { file: 'contact.html', title: 'Contact | Bizcom Legal', desc: `Contact Bizcom Legal — ${PHONE}, ${EMAIL}, ${ADDR}.`, body: contact },
  { file: 'privacy.html', title: 'Privacy Policy | Bizcom Legal', desc: 'How Bizcom Legal handles personal information under the Privacy Act 1988 (Cth) and the APPs.', body: privacy },
];
for (const p of pages) fs.writeFileSync(p.file, page(p));
console.log('built', pages.map(p => p.file).join(', '));
