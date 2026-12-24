import { png, font, svgurl, kit, ON, TOP, PANELS, MAINB, QUIET, half } from './kit.mjs';
// G4. The chic one: somebody's shrine to a niche yaoi, around 2001. Flat aqua and white, thin lines, wide space age letters with a pink and cyan edge, stars, butterflies, and the lead in the corner.
const K = '#0f3a47', T = '#128ea4', Q = '#5ed0e4', A = '#c6f3fb', W = '#ffffff', PK = '#ff5fb4', L = '#8fdfec', px = 'image-rendering:pixelated;';
const G = ['#c3f1fa', '#c4f5df', '#fff5bd', '#dcd6fc', '#ffd3ec'], S = ['#c3f1fa', '#fff5bd', '#ffd3ec', '#dcd6fc', '#dfeaef', '#c4f5df', '#ffe2c8'], fr = 'text-shadow:-1px 0 0 #7ff3ff,1px 0 0 #ffa3da';
const st = (c, s = 14) => svgurl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" width="${s}" height="${s}"><path d="M10 .8L13 7L19.6 7.8L14.8 12.4L16 19.2L10 15.8L4 19.2L5.2 12.4L.4 7.8L7 7Z" fill="${c}"/></svg>`);
const lines = 'linear-gradient(#7fd3e3 1px,transparent 1px),linear-gradient(90deg,#7fd3e3 1px,transparent 1px),linear-gradient(rgba(255,255,255,.6) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.6) 1px,transparent 1px)';
const bg = (cw, ch, cy) => `background-image:${png('y2kcorner')},${lines},${png('y2ktile')}!important;background-size:${cw}px ${ch}px,100px 100px,100px 100px,20px 20px,20px 20px,400px 400px!important;background-position:-22px calc(100% + ${cy}px),0 0,0 0,0 0,0 0,0 0!important;`;
const t = { ink: K, ink2: '#3f7585', paper: W, line: L, hot: PK, pale: '#e2fafe', pick: T, on: ['#ffd3ec', K], head: '"Mic"', body: '"Ari"', headCss: `font-weight:400!important;letter-spacing:-.045em;${fr};`, g: G, s: S, thumb: PK, thumbB: `1px solid ${K}`, thumbW: 12, track: Q, trackB: `1px solid ${T}`, trackH: 5, onBg: T, onInk: W, onKnob: W, offBg: '#dff4f8', offInk: K, offKnob: W, ring: PK, band: false, heart: '#ff7cc8', twirl: '#e2fafe', bgc: A, pageLine: K, bgi: png('y2ktile'), bgs: '400px 400px' };
const btn = `background:${W}!important;border:1px solid ${T}!important;box-shadow:inset 0 -3px 0 ${A}!important;color:${K}!important;`, card = `background:${W}!important;border:1px solid ${T}!important;outline:0!important;box-shadow:inset 0 0 0 3px ${W},inset 0 0 0 4px ${L},inset 0 9px 0 ${Q},0 0 0 4px ${W},0 0 0 5px ${T}!important;`;
export default {
  bar: Q, icons: 'tutu', pal: ['pal_star', 'pal_street'],
  css: [400, 500, 600, 700].map(w => font('Ari', 'arimo', w)).join('') + font('Mic', 'michroma') + kit(t) + `
.edstage{background-repeat:no-repeat,repeat,repeat,repeat,repeat,repeat!important;background-attachment:fixed,scroll,scroll,scroll,scroll,scroll!important;${bg(264, 216, 30)}}
/* the stars in the corner stay put while the page scrolls. iPads ignore background-attachment: fixed, so on the page they're a layer of their own, the way g3.mjs does its meadow */
body{background-image:${lines},${png('y2ktile')}!important;background-size:100px 100px,100px 100px,20px 20px,20px 20px,400px 400px!important}
body::before{content:"";position:fixed;z-index:-1;left:-22px;bottom:-30px;width:264px;height:216px;pointer-events:none;background:${png('y2kcorner')} 0 0/100% 100% no-repeat}body:has(#nav)::before{bottom:56px;width:330px;height:270px}
#hdr,#ed .edtop{background:${png('y2khead')} 100% 0/600px 120px!important;border:0!important;border-bottom:2px solid ${W}!important;box-shadow:0 4px 0 ${T},0 5px 0 ${W}!important}
#hdr .htitle b,#hdr .htitle{font-size:18px!important;line-height:1.15;color:${K}!important;text-shadow:1.5px 1.5px 0 ${W}!important}#hdr .htitle small{font-family:"Ari"!important;font-weight:600;font-size:12px;letter-spacing:.02em;color:${K}!important;text-shadow:none}#hdr .htitle b{letter-spacing:-.06em}#ed .edtitle{font-size:16px;color:${K}!important;text-shadow:1.5px 1.5px 0 ${W}!important}#ed .edname{color:${K}!important;font-weight:600}.csep{color:${W}}
${TOP}{${btn}font-weight:600!important;font-size:13.6px!important}
#hdr .laypick,#hdr .issuepick,#ed .verpick{background-color:#eafbfe!important}#hdr .crumb.here{background:${T}!important;color:${W}!important;box-shadow:none!important}
#hdr .tbtn:disabled{opacity:.55}#hdr .tbtn,#hdr .hlink{white-space:nowrap}#hdr .hrow{gap:8px}#hdr .tools{gap:4px}#hdr .tools .tbtn:not(.icon){padding-left:8px;padding-right:8px}
.statbtn,.status>span{${btn}font-weight:600}
#hdr .sendbtn{background:#e23a8e!important;border:1px solid ${K}!important;box-shadow:inset 0 0 0 2px #ffc4e6!important;color:${W}!important;font-weight:700!important}#hdr .sendbtn svg{display:none}#hdr .sendbtn::before{content:"";width:16px;height:16px;background:${st('#fff')} 50%/contain no-repeat}
#hdr .sdot{background:${W}!important;color:${K}!important;border:1px solid ${K}!important}
${ON}{background:${T}!important;color:${W}!important}
.seg,.heroseg,.bartabs,.tabs{background:${W}!important;border:1px solid ${T}!important;gap:0!important;padding:0!important}.bartab,.tabbtn{font-weight:600!important}.bartab+.bartab,.tabbtn+.tabbtn{border-left:1px solid ${T}!important}
.bartab.on::before,.tabbtn.on::before{content:"";flex:none;display:inline-block;vertical-align:-2px;width:15px;height:15px;margin-right:7px;background:${st('#ffc4e6')} 50%/contain no-repeat}
.barhead b{font-size:22px!important;line-height:1.1}.mkhead b{font-size:13.6px!important}.sectitle,.card h3{font-size:18px!important}.sh-head h3{font-size:21px!important}.sh-head h3 small{font-family:"Ari"!important;letter-spacing:0;text-shadow:none;font-size:14px}.pct-big{font-size:34px!important;color:${T}!important}.pgpct{font-size:19px!important;color:${T}!important}.irow b,.ipct{font-size:15px!important}.stat b{font-size:20px!important;color:${T}!important}
.lgrp h5,.edghead span,.edboxhead b{font-size:12px!important}
.edghead,.edboxhead{background:none!important;border-color:transparent!important}
.lgrp,.edgroup,.edbox,details.tpl.inpop{border:1px solid ${T}!important}
${PANELS}{background:${W}!important;border:1px solid ${L}!important}
.card,.pcard,#bar .in,.hero{${card}}#bar .in{padding:14.5px 13.5px 12px}#sheet .panel{background:${W}!important;border:0!important;border-left:2px solid ${T}!important}
.brow,.brow.open,.pgbar,.minibars{border:1px solid ${L}!important}
${QUIET}{${btn}font-weight:600!important}#bar textarea,.field textarea,.field input,.field select,.addrow input,.stepper input{background:${W}!important;border:1px solid ${T}!important}
.lchip{border:1px dashed ${T}!important;background:#eafbfe!important}
${MAINB}{background:#e23a8e!important;color:${W}!important;border:1px solid ${K}!important;box-shadow:inset 0 0 0 2px #ffc4e6!important;font-weight:700!important}
.act.warn,.btn.warn{background:#ffd3ec!important;border-color:#c22f7f!important;box-shadow:none!important;color:#8a1656!important}
.edgroup .edtool{background:${W}!important;border:1px solid ${T}!important}.edgroup .edtool.on{background:${T}!important;color:${W}!important}.edside{border-color:${T}!important;background:${W}!important}.edundo{background:transparent!important}
.outkey button{background:${W}!important;border:1px solid ${L}!important}.outkey button.on{background:#d3f6fc!important;border-color:${T}!important;box-shadow:inset 0 0 0 1px ${T}!important}.outkey button b{font-weight:700!important;font-size:13px;letter-spacing:-.01em}.mgrid .outkey button small{font-size:11.4px!important}
.open{background:none!important;border-color:transparent!important}
.tile,.tile.fixed{border:1px solid ${K}!important}.tile.story,.tile.fixed{box-shadow:0 0 0 3px ${W},0 0 0 4px ${T}!important}.tile.fixed .lab{color:${K}!important;font-weight:600}
.tile.hasart .num,.pg .num{background:${T}!important;color:${W}!important;border:2px solid ${W}!important;box-shadow:0 0 0 1px ${T}!important;text-shadow:none!important;letter-spacing:-.03em!important;font-size:11px!important;line-height:1!important;padding:4px 5px 4px!important;min-width:0!important;top:-9px!important;left:-9px!important}
.pg.arton .num{left:auto!important;right:-8px!important;top:-8px!important}.tile .pctg{background:${W}!important;color:${K}!important;font-weight:700}
.tile.marked{box-shadow:0 0 0 2px ${W},0 0 0 7px var(--mk)!important}.tile.marked.maybe{box-shadow:0 0 0 2px ${W},0 0 0 7px color-mix(in srgb,var(--mk) 42%,${W})!important}
.tile.sel{outline:none!important;box-shadow:0 0 0 3px ${W},0 0 0 6px ${PK},0 0 0 9px ${W},0 0 0 10px ${K}!important}.tile.sel.marked{box-shadow:0 0 0 2px ${W},0 0 0 7px var(--mk),0 0 0 9px ${W},0 0 0 12px ${PK},0 0 0 13px ${K}!important}.tile.sel.marked.maybe{box-shadow:0 0 0 2px ${W},0 0 0 7px color-mix(in srgb,var(--mk) 42%,${W}),0 0 0 9px ${W},0 0 0 12px ${PK},0 0 0 13px ${K}!important}
.mksign,.outkey button i,.edmark i{border:1px solid ${K}!important}
.turnstar{filter:none!important;opacity:1!important}.turnstar:not(.on){filter:grayscale(1) brightness(1.35)!important;opacity:.75!important}
.zoomctl{${btn}box-shadow:none!important;opacity:1!important}
.bar{border:1px solid ${T}!important;background:${W}!important;box-shadow:0 0 0 3px ${W},0 0 0 4px ${L}!important}.bar .fill,.pgfill::before{background:${st('#ffffff', 16)} 2px 50%/20px 16px repeat-x,${Q}!important;border-color:${T}!important}.pbar i{background:${Q}!important}.bar .fill::after{display:none}.pbar{border:1px solid ${T}!important;background:${W}!important}
.chip,.sic{background:var(--c)!important;border:1px solid ${T}!important}.chip{font-weight:600;font-size:13.2px!important}.xrow,.pill,.secbadge,.srow,.stat,.icard{background:${W}!important;border:1px solid ${L}!important}.pill,.secbadge{border:0!important;background:none!important}.twirl{background:#e2fafe!important;border:1px solid ${T}!important}
.srow.on{background:#eafbfe!important}.box{border:1px solid ${T}!important}${half(T, W)}:is(.srow,.check).on .box{background:${T}!important;color:${W}!important}
.fxbadge,.tabcount,.kfx{background:#e23a8e!important;color:${W}!important;border:0!important}
#nav{background:${W}!important;border-top:1px solid ${T}!important;box-shadow:inset 0 5px 0 ${Q},0 -4px 0 ${W},0 -5px 0 ${T}!important}#nav .tab.on{background:${T}!important;color:${W}!important}.backdrop{background:rgba(15,78,94,.62)!important}
.edpage{box-shadow:0 0 0 3px ${W},0 0 0 4px ${T}!important}.syncdot,.sbadge{border:1px solid ${K}!important;background:#c4f5df!important;color:${K}!important}
.tg .track{border:1px solid ${T}!important}!important;background-size:400px 400px!important;background-position:0 0!important;background-repeat:repeat!important}
#skinpal{right:max(0px,calc(50vw - 648px))}body:has(#nav) #skinpal{--z:1.5;right:max(0px,calc(50vw - 410px - 112px*var(--z)));bottom:calc(44px + var(--safe-b,0px))}
@media(min-width:1180px) and (max-width:1279px){#bar{right:clamp(0px,calc(100vw - 1104px),90px)}}@media(max-width:1179px){body.hasbar #skinpal{display:none}}
@media(min-width:1180px){body:has(#nav) #skinpal{--z:2}}@media(min-width:1400px){#skinpal{--z:1.5;right:max(0px,calc(50vw - 724px))}}@media(min-width:1400px) and (min-height:760px) and (min-resolution:1.5dppx){body:has(#nav) #skinpal{--z:2.5}}@media(min-width:1600px) and (min-height:860px){body:has(#nav) #skinpal{--z:3}}@media(min-width:1700px) and (min-height:760px){#skinpal{--z:2;right:calc(50vw - 780px)}}
@media(max-width:700px){body,body:has(#nav){background-size:0 0,100px 100px,100px 100px,20px 20px,20px 20px,400px 400px!important}.mkhead b{font-size:12.4px!important}.bartab.on::before,.tabbtn.on::before{display:none}.tabbtn{font-size:13.4px!important;padding:0 1px!important}.outkey button b{font-size:12.4px}.mgrid .outkey button small{font-size:10.8px!important;letter-spacing:-.02em}.pct-big{font-size:28px!important}#hdr .htitle b{font-size:16.5px!important}}
`,
  cfg: { ink: K, inkOn: W, cOn: { w: '#5ed0e4' }, c: { w: '#ffffff', y: '#fff2a0', p: '#ffb0de', b: '#8fe6f4', g: '#b4f2e2', v: '#d0c8fa', o: '#ffd0b0' }, sw: [2.4, 4.4], join: 'miter', cap: 'butt', tile: ['#8fe6f4', '#fff2a0'] },
  face: () => '',
};
