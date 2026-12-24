import { png, font, kit, burst, inkheart, qmark, sparkles, ON, TOP, PANELS, MAINB, QUIET, half } from './kit.mjs';
// A. Her comic: caption boxes, black ink, screentone. The only colors are her marks, her paper and the red graph paper.
const K = '#000', tone = (n, s, bg = '#fff') => `${png(n)} 0 0/${s}px ${bg}`;
const t = { ink: K, ink2: '#333', paper: '#fff', line: K, hot: K, pale: '#fff', pick: '#fff', on: ['#ffe14a', '#000'], graph: true, head: '"Shoulders"', body: '"ArchivoN"', headCss: 'font-weight:800!important;letter-spacing:.005em;', band: false, keep: true,
  g: [tone('t_dot', 48), tone('t_line', 48), tone('t_dash', 48), tone('t_sand', 96), tone('t_hatch', 48)], s: ['#fff', '#fff', '#fff', '#fff', '#fff', '#fff'], thumb: K, thumbW: 12, track: '#fff', ring: K, heart: '#ff8fc1', bgc: '#fff' };
export default {
  bar: K,
  css: [400, 600, 700].map(w => font('ArchivoN', 'archivo-narrow', w)).join('') + font('Shoulders', 'big-shoulders-display', 800) + kit(t) + `
body{font-weight:500;font-size:16px}
#hdr,#ed .edtop{background:${K}!important;border-bottom:3px solid #fff!important;box-shadow:0 3px 0 ${K}!important}
#hdr .htitle,#hdr .htitle b,#hdr .htitle>span,#hdr .htitle small,#ed .edname,#ed .edtitle{color:#fff!important}
#hdr .htitle b{font-size:29px!important;line-height:.95}#hdr .htitle{font-size:29px}#hdr .htitle small{font-family:"ArchivoN"!important;font-size:13.5px;font-weight:600}
#ed .edtitle{font-size:22px}.csep{color:#fff}
${TOP}{background:#fff!important;border-color:${K}!important;color:${K}!important;font-weight:700!important}
#hdr .tbtn:disabled{opacity:.45}
#hdr .sendbtn{background:${burst('#fff', K, 0)} center/100% 100% no-repeat!important;border-color:transparent!important;position:relative;padding:14px 20px 14px 18px!important;margin:-9px -7px!important;z-index:2}
#hdr .sdot{background:#fff!important;border:2px solid ${K}!important;top:-2px;right:-9px;font-weight:700}
${ON}{background:${K}!important;color:#fff!important}
.seg,.heroseg,.tabs,.bartabs{background:#fff!important;border-color:${K}!important;gap:0!important}
.seg,.heroseg,.tabs{padding:0!important}
.barhead b,.edtitle{font-size:24px!important;line-height:1}.mkhead b{font-size:21px!important}.sectitle,.card h3{font-size:25px!important}.sh-head h3{font-size:28px!important}.sh-head h3 small{font-family:"ArchivoN"!important;font-weight:500!important}.pct-big{font-size:46px!important}.pgpct{font-size:32px!important}.stat b{font-size:27px!important}.irow b,.ipct{font-size:21px!important}.edghead span,.edboxhead b{font-size:17px!important}.lgrp h5{align-self:flex-start;margin:0!important;padding:0 6px 1px;font-size:16px!important;background:#fff;border:1.5px solid ${K}}
.edghead{background:#fff!important;border:1.5px solid ${K}!important}.edboxhead{background:#fff!important;border:1.5px solid ${K}!important}
.lgrp,.edgroup,.edbox{border:2px solid ${K}!important}
${PANELS}{background:#fff!important;border-color:${K}!important}
#bar .in,#sheet .panel,.hero{border:4px solid ${K}!important}#bar .in{padding:8.5px 10.5px 10.5px}
${QUIET}{background:#fff!important;border-color:${K}!important;color:${K}!important;font-weight:600}
${MAINB}{background:${K}!important;color:#fff!important;border-color:${K}!important}
.btn .bic{border-color:#fff!important}
.outkey button{border:1.5px solid ${K}!important}.outkey button.on{border:1.5px solid ${K}!important;outline:3px solid var(--mk);background:#fff!important}
.open{background:none!important;border-color:transparent!important}
.tile.story{box-shadow:none!important}.tile{border-width:2px!important}
.tile.hasart .num,.pg .num{font-size:21px!important;line-height:1!important;background:#fff!important;border:3px solid ${K}!important;padding:0 5px 1px!important;min-width:0!important;top:-8px!important;left:-8px!important}
.pg.arton .num{top:-7px!important;left:auto!important;right:-7px!important}.pg .fxbadge{background:${K}!important;border-color:#fff!important}
.tile .pctg{background:#fff!important;color:${K}!important;font-weight:700}
.tile.sel .pctg{outline:2px solid ${K}}
.tile.marked{box-shadow:0 0 0 2px #fff,0 0 0 7px var(--mk)!important}.tile.marked.maybe{box-shadow:0 0 0 2px #fff,0 0 0 7px color-mix(in srgb,var(--mk) 40%,#fff)!important}
.tile.sel{outline:4px solid ${K}!important;outline-offset:9px!important}.tile.sel:not(.marked){outline-offset:3px!important}
.mksign,.outkey button i,.edmark i{border-color:${K}!important}
.tile.fixed.hasart .art{background:transparent!important}
.turnstar{filter:none!important;opacity:.55!important}.turnstar.gut svg{visibility:hidden}.turnstar.gut{background:${inkheart('#fff')} center/84% no-repeat!important}.turnstar.gut.on{background-image:${inkheart('#e8343c')}!important}.turnstar.on{opacity:1!important}.turnstar.turn.on svg [fill]{fill:#ffd42e}
.keychip svg{display:none}.keychip::before{content:"";width:13px;height:22px;margin:0 2px 0 5px;background:${qmark} center/contain no-repeat}
.zoomctl{border-color:${K}!important;opacity:.6}
.bar{border-color:${K}!important;background:#fff!important}.bar .fill,.pgfill::before{background:${K} ${sparkles} 0 0/44px!important;border-color:${K}!important}.bar .fill::after{display:none}
.pbar{background:#fff!important}.pbar i{background:${K}!important}
.chip,.xrow,.pill,.secbadge,.srow,.stat,.sic,.icard,.twirl{background:#fff!important;border-color:${K}!important}
:is(.srow,.check).on .box{background:${K}!important}.box{border-color:${K}!important}
details.tpl.inpop{border:2px solid ${K}!important}details.tpl.inpop>summary{background:#fff;border-bottom:2px solid ${K}}details.tpl.inpop .tplbody{padding-top:12px}
#nav{border-top:3px solid ${K}!important}#nav .tab{color:${K}}
.edside{border-color:${K}!important}.edpage{box-shadow:0 0 0 2.5px ${K},0 0 0 7px #fff!important}
.backdrop{background:rgba(0,0,0,.55)!important}.sbadge,.syncdot{border-color:${K}!important;background:#fff!important}
details:is(.mini,.tpl)>summary::after{background-color:#fff!important}.swatch{border-color:${K}!important}mark{background:${K}!important;color:#fff!important}.fxbadge,.tabcount,.kfx{background:${K}!important;color:#fff!important;border-color:${K}!important}
/* what a color tells you: which stage, which group, picked, done, saved, waiting to send */
${[['Move this page', 't_dot', 48, '#a6defa'], ['Add a page', 't_line', 48, '#9be8c4'], ['Join', 't_dash', 48, '#ffe55c'], ['Split', 't_dash', 48, '#ffe55c'], ['Copy and cut', 't_sand', 96, '#d9c8ff'], ['Off the board', 't_hatch', 48, '#ffb3ae']].map(([n, f, z, c]) => `.lgrp[aria-label="${n}"]{background:${png(f)} 0 0/${z}px,${c}!important;background-blend-mode:multiply!important}`).join('')}.edgroup{background:var(--gc)!important}.edbox{background:#e6d9ff!important}
.chip,.sic{background:var(--c)!important}#hdr .sdot{background:#ffe55c!important}.sbadge{background:#9be8c4!important}
:is(.srow,.check).on .box{background:#9be8c4!important;color:#000!important}${half('#9be8c4')}.tile.sel .pctg{background:#ffb3d3!important}.tile .side.wrong{background:#ffe14a!important}.act.warn,.btn.warn{background:#ffd0d0!important}
.outkey button.on{background:color-mix(in srgb,var(--mk) 22%,#fff)!important}
.turnstar.on{filter:none!important}
`,
  cfg: { ink: '#000000', c: { w: '#ffffff', y: '#ffffff', p: 'url(#at2)', b: 'url(#at1)', g: '#ffffff', v: 'url(#at1)', o: '#ffffff' }, sw: [2.4, 4.6], join: 'miter', cap: 'butt',
    defs: '<defs><pattern id="at1" width="3.4" height="3.4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="4" height="4" fill="#fff"/><rect width="4" height=".7" fill="#000"/></pattern><pattern id="at2" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="4" height="4" fill="#fff"/><circle cx="2" cy="2" r=".95" fill="#000"/></pattern></defs>' },
  // Manga faces: tall eyes with a light in them, a mouth, and three blush lines on each cheek.
  face: (cx, cy, s, n) => {
    const e = 4.2 * s, k = '#000', v = n % 4, L = (a, b, c, d, w) => `<path d="M${a} ${b}L${c} ${d}" stroke="${k}" stroke-width="${w * s}" fill="none"/>`;
    const eye = x => v === 2 ? L(x - 1.8 * s, cy - 1.6 * s, x + 1.6 * s, cy, 1.3) + L(x + 1.6 * s, cy, x - 1.8 * s, cy + 1.6 * s, 1.3) : `<ellipse cx="${x}" cy="${cy}" rx="${1.7 * s}" ry="${2.7 * s}" fill="${k}"/><circle cx="${x - .5 * s}" cy="${cy - 1.1 * s}" r="${.8 * s}" fill="#fff"/>`;
    const eye2 = v === 2 ? L(cx + e + 1.8 * s, cy - 1.6 * s, cx + e - 1.6 * s, cy, 1.3) + L(cx + e - 1.6 * s, cy, cx + e + 1.8 * s, cy + 1.6 * s, 1.3) : eye(cx + e);
    const brow = v === 1 ? L(cx - e - 2.4 * s, cy - 5 * s, cx - e + 2 * s, cy - 3.7 * s, 1.2) + L(cx + e + 2.4 * s, cy - 5 * s, cx + e - 2 * s, cy - 3.7 * s, 1.2) : v === 3 ? L(cx - e - 2.2 * s, cy - 3.6 * s, cx - e + 2 * s, cy - 5 * s, 1.1) + L(cx + e + 2.2 * s, cy - 3.6 * s, cx + e - 2 * s, cy - 5 * s, 1.1) : '';
    const m = v === 0 || v === 2 ? `<path d="M${cx - 2.6 * s} ${cy + 3 * s}H${cx + 2.6 * s}L${cx} ${cy + 6.4 * s}Z" fill="${k}"/>` : v === 1 ? `<path d="M${cx - 2.6 * s} ${cy + 4.4 * s}l${1.3 * s} ${-1.2 * s}l${1.3 * s} ${1.2 * s}l${1.3 * s} ${-1.2 * s}l${1.3 * s} ${1.2 * s}" fill="none" stroke="${k}" stroke-width="${1.1 * s}"/>` : `<ellipse cx="${cx}" cy="${cy + 4.4 * s}" rx="${1.3 * s}" ry="${1.8 * s}" fill="${k}"/>`;
    const bl = x => [0, 1, 2].map(i => L(x + (i * 1.3 + .5) * s, cy + 2.6 * s, x + (i * 1.3 - .5) * s, cy + 4.6 * s, .6)).join('');
    const patch = s > .82 ? `<ellipse cx="${cx}" cy="${cy + 1.2 * s}" rx="${9.4 * s}" ry="${6.6 * s}" fill="#fff"/>` : `<ellipse cx="${cx}" cy="${cy + 1 * s}" rx="${7 * s}" ry="${5.4 * s}" fill="#fff"/>`;
    return patch + eye(cx - e) + eye2 + brow + m + bl(cx - 8.6 * s) + bl(cx + 6 * s);
  },
};
