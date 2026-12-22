import { png, font, kit, svgurl, ON, TOP, PANELS, MAINB, QUIET, half } from './kit.mjs';
// C. The drawing table: graphite, a yellow highlighter, a pink eraser and masking tape. Corners cross the way drafting lines do.
const D = '#39373a', Y = '#ffe14a', P = '#f6b1aa';
const box = (l = D, w = 1.5, o = 3, fill = '') => `linear-gradient(${l},${l}) 0 ${o}px/100% ${w}px no-repeat,linear-gradient(${l},${l}) 0 calc(100% - ${o}px)/100% ${w}px no-repeat,linear-gradient(${l},${l}) ${o}px 0/${w}px 100% no-repeat,linear-gradient(${l},${l}) calc(100% - ${o}px) 0/${w}px 100% no-repeat${fill ? `,${fill}` : ''}`;
const swipe = c => `${svgurl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 40" preserveAspectRatio="none"><path d="M1 5L60 3L130 5L198 2L199 20L197 37L140 36L70 38L2 36L0 18Z" fill="${c}"/><path d="M1 22L198 19V24L2 27Z" fill="${c}" style="mix-blend-mode:multiply" opacity=".45"/></svg>`)} 0 0/100% 100% no-repeat`;
const under = svgurl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 6" preserveAspectRatio="none"><path d="M1 3.6L48 2.6L112 3.4L160 2.4L199 3.2" fill="none" stroke="${D}" stroke-width="1.7" vector-effect="non-scaling-stroke"/></svg>`);
const pen = (c, bg = '#fff') => `repeating-linear-gradient(117deg,${c} 0 2.6px,color-mix(in srgb,${c} 45%,${bg}) 2.6px 4.2px,${c} 4.2px 6px,color-mix(in srgb,${c} 62%,${bg}) 6px 7px)`;
const G = ['#f7cfc9', '#d3e4b6', '#fdeb9c', '#dddad7', '#fbd2a6'];
const t = { ink: D, ink2: '#5d5a5e', paper: '#fff', line: D, hot: Y, pale: '#fff', pick: Y, warn: ['#ffe1dc', D, '#c2323a'], warnAll: true, graph: true, head: '"Yusei"', body: '"Klee"', headCss: 'font-weight:400!important;', g: G.map(c => pen(c)), s: ['#fdeb9c', Y, '#d3e4b6', P, '#dddad7', '#fbd2a6', '#cfe0ea'], thumb: P, thumbB: `1.5px solid ${D}`, thumbW: 24, trackH: 4, trackB: 'none', track: D, onBg: Y, onInk: D, onKnob: D, ring: D, heart: P, bgc: '#fff', pageLine: 'transparent' };
export default {
  bar: '#ffffff',
  css: [400, 600].map(w => font('Klee', 'klee-one', w)).join('') + font('Yusei', 'yusei-magic', 400) + kit(t) + `
body{font-weight:600}
#hdr,#ed .edtop{background:#fff!important;border-bottom:2.5px solid transparent!important;position:relative}#hdr{position:sticky!important}
#hdr::after,#ed .edtop::after{content:"";position:absolute;left:0;right:0;bottom:-3px;height:7px;background:${under} 0 0/100% 100%}
#hdr .htitle,#hdr .htitle b,#hdr .htitle>span,#hdr .htitle small,#ed .edtitle,#ed .edname{color:${D}!important}#hdr .htitle b{align-self:flex-start;padding:0 7px 1px 5px;margin-left:-5px;background:${swipe(Y)};font-size:23px!important}#hdr .htitle{font-size:25px}
#ed .edtitle{font-size:20px}
${TOP}{background:${under} 0 100%/100% 6px no-repeat!important;border-color:transparent!important;color:${D}!important;font-weight:600!important}
#hdr .laypick,#hdr .issuepick,#ed .verpick{background:${box()}!important}
#hdr .crumb.here{background:${swipe(Y)}!important}
#hdr .tbtn:disabled{opacity:.35}
#hdr .sendbtn{background:${box(D, 2, 3)},${swipe(Y)}!important}
#hdr .sdot{background:${P}!important;border-color:${D}!important}
${ON}{background:${swipe(Y)}!important;color:${D}!important}
.seg,.heroseg,.tabs,.bartabs{background:${box(D, 1.5, 3, '#fff')}!important;border-color:transparent!important}
.seg.mini{background:none!important}
.barhead b{font-size:22px!important}.mkhead b{font-size:18px!important}.sh-head h3{font-size:25px!important}.sh-head h3 small{font-family:"Klee"!important;font-weight:400!important}.pct-big{font-size:38px!important}.lgrp h5{font-size:14.5px!important}
.edghead{background:none!important;border-color:transparent!important}.edghead span,.edboxhead b{font-size:15.5px!important}.edboxhead{background:none!important;border-color:transparent!important}
.lgrp,.edgroup,.edbox,details.tpl.inpop{border:2px solid transparent!important;outline:1.5px solid ${D};outline-offset:-4px;background-clip:content-box}
.lgrp{outline-offset:-2px}
${PANELS}{border-color:transparent!important;background:#fff!important}
#bar .in,#sheet .panel,.card,.pcard{box-shadow:0 1px 2px rgba(57,55,58,.4),0 10px 26px rgba(57,55,58,.2)!important}
#bar .in{position:relative}#bar .in::before,#bar .in::after{content:"";position:absolute;top:-15px;width:84px;height:28px;background:${png('tape')} 0 0/100% 100%;z-index:3}#bar .in::before{left:46px;transform:rotate(-3deg)}#bar .in::after{right:46px;transform:rotate(2.4deg)}
${QUIET}{background:${box(D, 1.5, 2, '#fff')}!important;border-color:transparent!important;color:${D}!important;font-weight:600}
.lchip{background:none!important;border:1.5px dashed ${D}!important}
.edtool{background:#fff!important;border-color:transparent!important}.edgroup .edtool{background:${box(D, 1.5, 2, '#fff')}!important}.edgroup .edtool.on{background:${box(D, 2, 2)},${swipe(Y)}!important}
${MAINB}{background:${box(D, 2, 3)},${swipe(Y)}!important;color:${D}!important;border-color:transparent!important}
.outkey button{background:${box('#8f8b90', 1.2, 2, '#fff')}!important;border-color:transparent!important}.outkey button.on{background:${box(D, 1.8, 2)},${swipe(Y)}!important}
.open{background:none!important;border-color:transparent!important}
.tile{border-color:transparent!important}.tile.story,.tile.fixed{box-shadow:0 1px 2px rgba(57,55,58,.45),0 5px 11px rgba(57,55,58,.2)!important}
.tile.fixed{border:2.5px solid transparent!important}.tile.fixed .lab{color:${D}!important;font-weight:600}
.tile.story.hasart{background:#fff!important}.mgrid .outkey button small{font-size:11.6px!important;letter-spacing:-.02em}
.tile.hasart .num,.pg .num{background:${png('tape2')} 0 0/100% 100% no-repeat!important;border:0!important;color:${D}!important;font-size:18px!important;line-height:1!important;min-width:38px!important;padding:3px 6px 4px!important;top:-11px!important;left:-9px!important;transform:rotate(-4deg)}.tile.story:nth-child(even) .num{transform:rotate(3deg)}
.pg.arton .num{left:auto!important;right:-8px!important;top:-9px!important;transform:rotate(4deg)}
.tile .pctg{background:rgba(255,255,255,.94)!important;color:${D}!important;font-weight:600}
.tile.marked{box-shadow:0 0 0 2px #fff,0 0 0 6.5px var(--mk)!important}.tile.marked.maybe{box-shadow:0 0 0 2px #fff,0 0 0 6.5px color-mix(in srgb,var(--mk) 40%,#fff)!important}
.tile.sel{outline:6px solid ${Y}!important;outline-offset:7px!important}.tile.sel:not(.marked){outline-offset:1px!important}
.mksign,.outkey button i,.edmark i{border-color:${D}!important}
.turnstar{filter:none!important;opacity:.55!important}.turnstar.on{opacity:1!important}.turnstar:not(.on) svg [fill^="url"]{fill:#fff!important}
.zoomctl{background:${box(D, 1.5, 3, 'rgba(255,255,255,.9)')}!important;border-color:transparent!important;opacity:.75}
.bar{border-color:transparent!important;border-bottom-color:${D}!important;background:none!important}.bar .fill,.pgfill::before{background:repeating-linear-gradient(112deg,${D} 0 1.5px,transparent 1.5px 3.4px,#7a767b 3.4px 4.4px,transparent 4.4px 6.2px)!important;border-color:transparent!important}.bar .fill::after{display:none}
.pbar{border-color:${D}!important;background:#fff!important}.pbar i{background:repeating-linear-gradient(112deg,${D} 0 1.4px,transparent 1.4px 3.6px)!important}
.chip{border-color:transparent!important;background:${pen('var(--c)')}!important}.sic{border-color:transparent!important;background:${pen('var(--c)')}!important}
.xrow,.srow,.stat,.icard,.brow{background:${box('#8f8b90', 1.2, 2, '#fff')}!important;border-color:transparent!important}.brow .xrow{background:none!important}.pill,.secbadge{background:#fff!important;border-color:${D}!important}.twirl{background:none!important;border-color:transparent!important}
.box{border-color:${D}!important}${half('#f3b3a9')}:is(.srow,.check).on .box{background:none!important;color:#d8392f!important}
.fxbadge,.tabcount,.kfx{background:${P}!important;color:${D}!important;border-color:${D}!important}
#nav{border-top-color:transparent!important;background:#fff!important}#nav::before{content:"";position:absolute;left:0;right:0;top:-3px;height:6px;background:${under} 0 0/100% 100%}
.edside{border-color:${D}!important}.edpage{box-shadow:0 1px 3px rgba(57,55,58,.5),0 10px 26px rgba(57,55,58,.25)!important}
.backdrop{background:rgba(57,55,58,.5)!important}.syncdot,.sbadge{border-color:${D}!important;background:#d3e4b6!important}.syncheart svg path:first-child{fill:${P}}
#mkart{border-color:transparent!important;box-shadow:0 1px 3px rgba(57,55,58,.5),0 6px 16px rgba(57,55,58,.2)!important}
.chip{font-size:13.6px!important;letter-spacing:-.03em;padding-left:7px!important;padding-right:7px!important}
.srow.on{background:${box('#8f8b90', 1.2, 2, '#fff')}!important}
@media(max-width:700px){.mgrid .outkey button small{font-size:10.6px!important;letter-spacing:-.045em}}
`,
  cfg: { ink: D, c: { w: '#ffffff', y: 'url(#cy)', p: 'url(#cp)', b: 'url(#cg)', g: 'url(#cgr)', v: 'url(#cg)', o: 'url(#co)' }, sw: [2, 4], join: 'miter', cap: 'butt',
    defs: '<defs>' + [['cy', Y], ['cp', P], ['cg', '#d6d3d1'], ['cgr', '#c4dba0'], ['co', '#fbc58f']].map(([i, c]) => `<pattern id="${i}" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><rect width="3" height="3" fill="${c}" opacity=".45"/><rect width="2" height="3" fill="${c}"/></pattern>`).join('') + '</defs>' },
  // No faces. The drawings carry it.
  face: () => '',
};
