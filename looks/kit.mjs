// The parts every look is built from: pictures, fonts and the rules they all share.
import fs from 'node:fs'; import path from 'node:path';
const here = path.dirname(new URL(import.meta.url).pathname), b64 = f => fs.readFileSync(path.join(here, f)).toString('base64');
export const PNGS = new Map();   // which picture is which, so a color way can find the ones to change
export const png = n => { const d = b64(`img/${n}.png`); PNGS.set(d, n); return `url(data:image/png;base64,${d})`; };
export const font = (fam, pkg, w = 400) => `@font-face{font-family:"${fam}";font-weight:${w};src:url(data:font/woff2;base64,${b64(`fonts/${pkg}-${w}.woff2`)}) format("woff2")}`;
export const galm = (fam, file, w = 400) => `@font-face{font-family:"${fam}";font-weight:${w};src:url(data:font/woff2;base64,${b64(`fonts/${file}.woff2`)}) format("woff2")}`;
export const svgurl = s => `url("data:image/svg+xml,${encodeURIComponent(s)}")`;
// A burst balloon, for a button that shouts. The points are made here, so no page of the comic is in it.
export const burst = (fill, line, w = 2.5) => {
  const n = 26, p = [], j = [0, 5, -3, 7, 2, -5, 6, -2, 4, -6, 3, 8, -4];
  for (let k = 0; k < n * 2; k++) { const a = k * Math.PI / n - .06, o = k % 2 ? .76 + j[(k + 4) % 13] * .006 : 1 - Math.abs(j[k % 13]) * .012; p.push(`${(120 + 120 * o * Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** .62).toFixed(1)} ${(50 + 50 * o * Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** .62).toFixed(1)}`); }
  return svgurl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -6 252 112" preserveAspectRatio="none"><path d="M${p.join('L')}Z" fill="${fill}" stroke="${line}" stroke-width="${w}" stroke-linejoin="miter" vector-effect="non-scaling-stroke"/></svg>`);
};
// Brush drawn odds and ends for the comic look.
export const inkheart = c => svgurl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 46"><path d="M24 41C10 32 4 23 6 14C8 6 18 4 23.5 12C28 3 39 4 42 12C45 22 37 32 24 41Z" fill="${c}" stroke="#000" stroke-width="4.2" stroke-linejoin="round"/><path d="M36 11c2.2 2 3 4.5 2.6 7.5" fill="none" stroke="#000" stroke-width="2.2" stroke-linecap="round"/></svg>`);
export const qmark = svgurl('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 26 44"><path d="M5 12C5 5 9 3 14 3s9 3 9 9c0 8-9 8-9.5 17" fill="none" stroke="#000" stroke-width="5.6" stroke-linecap="round"/><circle cx="12.5" cy="38" r="3.6" fill="#000"/></svg>');
export const sparkles = svgurl('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><g stroke="#fff" stroke-width="3" stroke-linecap="round">' + [[16, 18, 6], [47, 46, 7], [50, 12, 4], [14, 50, 4]].map(([x, y, r]) => [0, 60, 120].map(a => `<path d="M${x - r} ${y}h${r * 2}" transform="rotate(${a + x} ${x} ${y})"/>`).join('')).join('') + '</g></svg>');
export const TITLES = '#hdr .htitle b,#hdr .htitle>span,#hdr .htitle,.edtitle,.sectitle,.card h3,.hero h2,.barhead b,.mkhead b,.edghead span,.edboxhead b,.sh-head h3,.pct-big,.pgpct,.stat b,.ipct,.tile .num,.pg .num,.ibadge,.lgrp h5,.irow b,.overhead b,details.tpl>summary span:first-child,.tnhead b';
export const ON = '.bartab.on,.seg button.on,.heroseg button.on,.tabbtn.on,#nav .tab.on,.crumb.here,.edtool.on,.ctab.on';
export const TOP = '#hdr .tbtn,#hdr .hlink,#hdr .laypick,#hdr .issuepick,#hdr .appbtn,#hdr .hbtn,#hdr .crumb,#ed .edtop .tbtn,#ed .edtop .verpick,.statbtn';
export const PANELS = '.card,.card.sec.closed,#bar .in,#sheet .panel,.pgbar,.brow,.brow.open,.minibars,.addmenu,details.tpl,.pcard';
export const MAINB = '.btn:not(.ghost):not(.small):not(.warn),#bar .barbody .act.draw';
export const QUIET = '.btn.ghost,.btn.small,.act,.x,.round,.ctab,.lchip,.chipbtn,.eddesel,.golink,.edundo .tbtn,.edzoom .tbtn,.stepper input,.addrow input,.field input,.field textarea,.field select,#bar textarea';
// What every look shares: square corners, no copied shadow, On and Off on the switches, a color for each group of buttons.
// Her red graph paper, for the looks that sit on it. It's part of the look, so it's there whatever background CLASSIC has.
const red = a => `rgba(214,48,49,${a})`, rule = (d, a, w) => `linear-gradient(${d}${red(a)} ${w}px,transparent ${w}px)`;
const GRAPH = `background-image:${[rule('', .4, 1.5), rule('90deg,', .4, 1.5), rule('', .16, 1), rule('90deg,', .16, 1)].join(',')}!important;background-size:100px 100px,100px 100px,20px 20px,20px 20px!important;background-position:0 0!important`;
// Colors that say something, kept in every look: what's picked, what's shut, a warning, and how saving is going.
const hexes = v => String(v).match(/#[0-9a-f]{6}/gi) || [v];
// A sign on a colored box keeps its color if that shows at least this much (1 is not at all, 21 is black on white), and
// otherwise takes the one that shows most out of white, the look's ink and near black.
const six = h => (h.length === 4 ? '#' + [...h.slice(1)].map(x => x + x).join('') : h), lum = h => [1, 3, 5].map(i => parseInt(six(h).slice(i, i + 2), 16) / 255).map(v => (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0);
const shows = (sign, box, least, ink) => { const b = lum(hexes(box)[0]), c = h => (Math.max(lum(h), b) + .05) / (Math.min(lum(h), b) + .05); return six(c(sign) >= least ? sign : ['#ffffff', ink, '#1a1a2e'].sort((x, y) => c(y) - c(x))[0]); };
function states(t) {
  const on = t.onCss || `background:${t.on ? t.on[0] : t.pick}!important;color:${t.on ? t.on[1] : t.ink}!important;`, [wb, wi, wl] = t.warn || ['#ffd7d7', t.ink, '#c22a30'], [ok, busy, bad, idle] = t.sync || ['#57c785', '#ffd42e', '#ff5a5a', '#cfd3dc'], h = 'html[data-skin] ';
  // #top is nobody: it only makes these count for more than the bars' own rules.
  return `
${h}:is(#top,.fxsugg .chipbtn,.typechips button,.mascotpick button,.lbtn,.edrrbtn,.statbtn.keychip,.skins button,.pgchip).on{${on}}
${h}.chip.on{outline:3px solid ${t.chipRing || t.ink}!important;outline-offset:2px!important}
${h}:is(.edlaylist,.edlayers) li.locked{background:color-mix(in srgb,${t.on ? t.on[0] : t.pick} 34%,${t.paper})!important}
${h}:is(#top,.statbtn,.tbtn${t.warnAll ? ',.btn,.act' : ''}).warn{border:2px solid ${wl}!important;background:${wb}!important;color:${wi}!important}
${h}:is(#top,.syncdot){background:${ok}!important}${h}:is(#top,.syncdot):is(.busy,.saving,.waiting){background:${busy}!important}${h}:is(#top,.syncdot):is(.need,.error,.conflict){background:${bad}!important}${h}:is(#top,.syncdot).off{background:${idle}!important}
${h}.sbadge{background:${(t.badge || ['#d9304f'])[0]}!important;color:#fff!important}${h}.sbadge.ok{background:${ok}!important;color:${t.badge ? t.ink : '#10241a'}!important}
${h}.tile.fixed.opening{border-style:dashed!important}
.pnchev{color:${shows(t.ink, t.pick, 3.3, t.ink)}!important}.pnl.open .pnchev{color:${shows(t.ink, t.hot, 3.3, t.ink)}!important}.pst .ok{color:${shows('#ffffff', t.hot, 2, t.ink)}!important}
`;
}
// A stage that's partway done: its box is half full, in the color a done one has.
export const half = (on, off = '#fff') => `.srow.part .box{background:linear-gradient(90deg,${on} 50%,${off} 50%)!important;color:transparent!important}`;
export function kit(t) {
  const G = t.g, grp = (s, k, prop) => `${s}{${prop}:${G[k]}!important}`, dc = n => { const a = hexes((t.s || G)[n]); return a[a.length >> 1]; };
  return `
*,*::before,*::after{border-radius:0!important}
*:where(:not(.tile,.edstage,.edpage,.pg,.cropbox,.cropframe)){box-shadow:none!important}
.cropbox{box-shadow:0 0 0 9999px rgba(18,18,22,.5)!important}.cropframe{box-shadow:0 0 0 2px #fff,0 0 0 9999px rgba(18,18,22,.45)!important}
:root,html[data-look],html[data-look="red"]{--r:0px;--sh:none;--ink:${t.ink};--ink2:${t.ink2};--b:2.5px solid ${t.line};--hot:${t.hot};--pink:${t.hot};--pinkpale:${t.pale};--blue:${t.paper};--bluedeep:${t.ink};--bluepale:${t.pale};--yellow:${t.pick};--yellowpale:${t.pale};--gold:${t.pick};--cream:${t.paper};--mint:${t.pale};--lilac:${t.pale}}
body,button:not(.fontnow,.tfont),input,select,textarea,output{font-family:${t.body}!important}
body{color:${t.ink}}
${TITLES}{font-family:${t.head}!important;${t.headCss || ''}}
${t.graph ? `body,.edstage{${GRAPH}}` : ''}${t.bgc ? `body,.edstage,#flip{background-color:${t.bgc}!important}` : ''}${t.bgi ? `body,.edstage,#flip{background-image:${t.bgi}!important;background-size:${t.bgs || 'auto'}!important;${t.bgx || ''}}` : ''}
.slide input[type=range]::-webkit-slider-runnable-track,.zrange input::-webkit-slider-runnable-track{height:${t.trackH || 8}px;background:${t.track || t.paper};border:${t.trackB || `2px solid ${t.line}`};border-radius:0!important}
.slide input[type=range]::-webkit-slider-thumb,.zrange input::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;width:${t.thumbW || 14}px;height:26px;margin-top:-${(26 - (t.trackH || 8)) / 2 + (t.trackB === 'none' ? 0 : 2)}px;background:${t.thumb || t.ink};border:${t.thumbB || 'none'};border-radius:0!important}
.zrange input{-webkit-appearance:none;appearance:none;background:none;height:26px}
.tg .track{width:60px;height:28px;border:2px solid ${t.line};background:${t.offBg || t.paper}!important}
.tg .track::before{content:"Off";position:absolute;right:7px;top:0;bottom:0;display:grid;place-items:center;font-family:${t.body};font-size:12.5px;font-weight:700;line-height:1;color:${t.offInk || t.ink}}
.tg .track::after{left:0;top:0;width:20px;height:100%;background:${t.offKnob || t.ink};border:0}
.tg.on .track{background:${t.onBg || t.ink}!important}
.tg.on .track::before{content:"On";left:9px;right:auto;color:${t.onInk || t.paper}}
.tg.on .track::after{left:auto;right:0;background:${t.onKnob || t.paper}}
:is(.tg.mini,.edopts .tg) .track{width:60px}:is(.tg.mini,.edopts .tg) .track::after{width:20px;height:100%}:is(.tg.mini,.edopts .tg).on .track::after{left:auto}
.swatch{border:2px solid ${t.line}!important}.swatch.on{outline:3px solid ${t.ring || t.ink}!important;outline-offset:3px}
.turnstar.on{filter:none}
.tile{border-color:${t.pageLine || t.line}!important}
${t.band ? `.tile.fixed,.tile.story:not(.hasart){opacity:1!important;background:linear-gradient(0deg,var(--c) 0 13%,${t.pageLine || t.line} 13% calc(13% + 1.5px),#fff calc(13% + 1.5px))!important}.tile.fixed .lab{color:${t.ink}!important}` : '.tile.fixed{opacity:1!important}'}
.tile.fixed{border:2.5px solid ${t.pageLine || t.line}!important}
${t.keep ? '' : `${grp('.lgrp[aria-label="Move this page"],.edgroup[aria-label="Panels"],.edbox .x', 0, 'background')}${grp('.lgrp[aria-label="Add a page"],.edgroup[aria-label="Pick and move"]', 1, 'background')}${grp('.lgrp[aria-label="Join"],.lgrp[aria-label="Split"],.edgroup[aria-label="Words"]', 2, 'background')}${grp('.lgrp[aria-label="Copy and cut"],.edbox', 3, 'background')}${grp('.lgrp[aria-label="Off the board"],.edgroup[aria-label="Draw"]', 4, 'background')}
details.tpl.inpop.stages,details.tpl.inpop.panels{background:${G[0]}!important}details.tpl.inpop.fx{background:${G[4]}!important}details.tpl.inpop.notes{background:${G[2]}!important}details.tpl.inpop.turn{background:${G[1]}!important}
${(t.s || G).map((c, i) => `.chips .chip:nth-child(${i + 1}),.stagelist li:nth-child(${i + 1}) .sic${i < 2 ? `,.tsbars .tsbar:nth-child(${i + 1})` : ''}{--c:${c}!important${i ? '' : `;--sc:${c}!important`}}`).join('')}
.tile .dots i:nth-child(1){--dc:${dc(0)}!important}.tile .dots i:nth-child(2){--dc:${dc(1)}!important}.tile .dots i:nth-child(3){--dc:${dc(2)}!important}.tile .dots i:nth-child(4){--dc:${dc(3)}!important}`}
.edghead .gdot,.edboxhead .gdot{display:none!important}
.srow.on,.outkey button.on,.check.on{background:${t.pale}!important}
.fliphead{padding:4px 10px;background:${t.paper};border:2px solid ${t.line};color:${t.ink}}
${t.bgi ? `button.setup-head,.setgrp-sum,.fine.setup-note,#main>.foot{padding:5px 11px;background:${t.paper};border:2px solid ${t.line};color:${t.ink}}button.setup-head{width:100%;margin-left:0;margin-right:0}.setup-head::after{opacity:.35}#main>.foot{width:max-content;margin-left:auto;margin-right:auto}` : ''}
.panel::before{display:none!important}#sheet .panel{padding-top:14px}
#mkart{border:2.5px solid ${t.pageLine || t.line}!important}
/* A page's number hangs off its corner here, so the chain between two pages sits to the left of it. In the small boards of the layouts picker the number stays inside its page. */
.board .linkchain.gut{left:calc(50% - 8px - clamp(11px,calc(var(--tw) * .1),14px));transform:translate(-50%,-78%)}
.miniboard .tile.hasart .num{top:1px!important;left:1px!important;min-width:0!important;padding:0 2px!important;font-size:calc(var(--tw) * .3)!important;line-height:1.15!important;border-width:1px!important;box-shadow:none!important;transform:none!important}
.act:disabled,.edundo .tbtn:disabled,.lbtn:disabled{opacity:1!important;background-color:#fff!important;color:color-mix(in srgb,${t.ink} 42%,#fff)!important}.act:disabled svg,.edundo .tbtn:disabled svg,.lbtn:disabled svg{opacity:.42;color:${t.ink}}
.kring{color:${t.ink}}.kbang,.verdemo{background:${t.on ? t.on[0] : t.pick}!important;color:${t.on ? t.on[1] : t.ink}!important}
details.tpl>summary::after{background-color:${t.twirl || t.pick}!important;border-color:${t.line}!important}
.syncheart.s-synced{--hc:${t.heart || t.pick}!important}
.pgpic>.noart{background:var(--c)!important}
@media(max-width:700px){.mgrid .outkey button small{font-size:11px!important;letter-spacing:-.045em}}
${states(t)}`;
}
// Every pale box in both apps, found by reading their own CSS, so a dark look can turn all of them dark, including any that get added later.
export const pale = () => {
  const out = new Set(), skip = /::|\.tile|\.art\b|\.edpage|\.edstage|\.flipbook|\.flippage|\.swatch|\.sw\b|\.pat\b|\.mk|\.track|\.pic|\.shot|\.burst|\.skins|#skin|\bimg\b|canvas|\.crop(box|pic|stage)|\.miniboard|\.thumb|\.bar\b|\.fill|\.dots|\.num|\.cover|\.sheetpage|:root|html/;
  for (const f of ['../shared/both.html', '../src/app.html', '../thumbthumb/app.html']) {
    const css = fs.readFileSync(path.join(here, f), 'utf8').match(/<style>([\s\S]*?)<\/style>/)[1].replace(/\/\*[\s\S]*?\*\//g, '');
    for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      const c = m[2].match(/(?:^|;)background(?:-color)?:\s*(#[0-9a-fA-F]{3,6}|rgba\(255, ?255, ?255, ?\.?[0-9.]+\))/); if (!c) continue;
      let h = c[1]; if (h[0] === '#') { h = h.slice(1); if (h.length === 3) h = [...h].map(x => x + x).join(''); const [r, g, b] = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); if (.3 * r + .59 * g + .11 * b < 205) continue; }
      m[1].split(',').map(s => s.trim()).filter(s => s && s[0] !== '@' && !skip.test(s)).forEach(s => out.add(s));
    }
  }
  return `:where(${[...out].join(',')})`;
};
