import { png, font, galm, svgurl, kit, ON, TOP, PANELS, MAINB, QUIET } from './kit.mjs';
// I. Early 2000s, on a handheld, cute and sci-fi: a space age city at night outside, windows with cut corners and a lit rail, chunky keys, little screens, and robots.
const K = '#26305c', D = '#1c2552', M = '#8cf0d0', LI = '#cbf257', OR = '#ff9c40', PK = '#ff8fb8', LC = '#8dffdc', WN = '#f6fffc', SH = '#e8ecfb', px = 'image-rendering:pixelated;';
const bi = (n, sl, w, o = 0) => `border-style:solid!important;border-color:transparent!important;background:none!important;border-image:${png(n)} ${sl * 4} fill/${w}px/${o}px stretch!important;`;
const key = bi('fr_key', 4, 8), on = bi('fr_on', 4, 8), hot = bi('fr_hot', 4, 8), lcd = bi('fr_lcd', 4, 8), warn = bi('fr_warn', 4, 8), off = bi('fr_off', 4, 8), win = bi('fr_win', 8, 16, 3);
const two = (a, b, s = 50) => `linear-gradient(180deg,${a} 0 ${s}%,${b} ${s}%)`, haz = `repeating-linear-gradient(135deg,${OR} 0 7px,${D} 7px 14px)`;
const G = [two('#bdeefc', '#a2e2f6'), two('#dcf88c', '#cbee6a'), two('#fff0a0', '#ffe478'), two('#dccfff', '#cbb8fb'), two('#ffd0e0', '#ffb8d0')];
const S = [two('#bdeefc', '#9fe0f5'), two('#ffef9a', '#ffe070'), two('#ffcfe0', '#ffb2cd'), two('#dccfff', '#c8b4fa'), two('#dfe5f8', '#c6cfec'), two('#bff7e0', '#96ebcb')];
const t = { ink: K, ink2: '#5b659a', paper: WN, line: K, hot: OR, pale: '#e4fbf3', pick: LI, head: '"Pix"', body: '"Gal"', headCss: 'font-weight:600!important;letter-spacing:0;', g: G, s: S, thumb: two('#f0ff9c', LI), thumbB: `2px solid ${K}`, thumbW: 16, track: D, trackB: `2px solid ${K}`, trackH: 10, onBg: LI, onInk: K, onKnob: WN, offBg: '#c9d1ea', offInk: K, offKnob: WN, ring: OR, band: false, heart: PK, twirl: LI, bgc: '#0f1533',
  bgi: `linear-gradient(rgba(140,240,208,.13) 1px,transparent 1px),linear-gradient(90deg,rgba(140,240,208,.13) 1px,transparent 1px),linear-gradient(rgba(140,240,208,.045) 1px,transparent 1px),linear-gradient(90deg,rgba(140,240,208,.045) 1px,transparent 1px),${png('space')}`, bgs: '100px 100px,100px 100px,20px 20px,20px 20px,1600px 1072px', bgx: `${px}background-attachment:scroll,scroll,scroll,scroll,fixed!important;background-position:0 0,0 0,0 0,0 0,50% 100%!important;`, pageLine: K };
const br = (c, w = 4, l = 18) => ['0 0', '100% 0', '0 100%', '100% 100%'].map(p => `linear-gradient(${c},${c}) ${p}/${l}px ${w}px no-repeat,linear-gradient(${c},${c}) ${p}/${w}px ${l}px no-repeat`).join(',');
const LED = ['#5cc8f0', OR, PK, '#8bd13c'], notch = (n, c = K) => `linear-gradient(135deg,${c} 0 ${(n + 2.8) / 1.414}px,transparent ${(n + 2.8) / 1.414}px),linear-gradient(315deg,${c} 0 ${(n + 2.8) / 1.414}px,transparent ${(n + 2.8) / 1.414}px)`, cut = n => `clip-path:polygon(0 ${n}px,${n}px 0,100% 0,100% calc(100% - ${n}px),calc(100% - ${n}px) 100%,0 100%);`;
export default {
  bar: '#e4e8f8', icons: 'bots',
  css: galm('Gal', 'galmuri-400') + galm('Gal', 'galmuri-700', 700) + galm('GalC', 'galmuri-cond') + font('Pix', 'pixelify-sans', 600) + galm('Pix', 'galmuri-700', 600).replace('src:', 'unicode-range:U+25,U+2E,U+30-39;size-adjust:90%;ascent-override:104%;descent-override:26%;line-gap-override:0%;src:') + font('PS', 'press-start-2p') + kit(t) + `
body,button,input,select,textarea{-webkit-font-smoothing:none;letter-spacing:-.02em}body{font-weight:400}
#hdr,#ed .edtop{background:radial-gradient(circle at 10px 10px,#8d99c8 0 2px,transparent 2.5px) 0 0/100% 100% no-repeat,radial-gradient(circle at calc(100% - 10px) 10px,#8d99c8 0 2px,transparent 2.5px),linear-gradient(180deg,#fff 0 3px,transparent 3px),repeating-linear-gradient(90deg,transparent 0 118px,#c3cbe8 118px 120px),${two('#eef1fd', '#d8def4', 52)}!important;border:0!important;border-bottom:3px solid ${K}!important}
#hdr::after,#ed .edtop::after{content:"";position:absolute;left:0;right:0;top:calc(100% + 0px);height:6px;background:${haz};border-bottom:3px solid ${K};pointer-events:none}#ed .edtop{position:relative;z-index:5}
#hdr .htitle{${lcd}padding:4px 10px 5px!important;color:${LC}!important;font-size:22px!important;line-height:1.05!important}#hdr .htitle b{font-size:22px!important;line-height:1;color:${LI}!important}#hdr .htitle small{font-family:"Gal"!important;font-weight:400;font-size:12px;color:${LC}!important;margin-top:1px}body:has(#nav) #hdr .htitle{flex:0 1 auto;margin-right:auto}
#ed .edtitle{font-size:20px;color:${K}!important}#ed .edname{color:#5b659a!important}.csep{color:#7f8abb}
${TOP}{${key}color:${K}!important;font-weight:700!important;font-size:13.5px!important;letter-spacing:-.05em;text-shadow:none!important}
#hdr .laypick,#hdr .issuepick,#ed .verpick{${key}}#hdr .crumb.here{${on}}#hdr .issuepick{appearance:none;padding-right:25px!important;border-image:${png('fr_key')} 16/8px stretch!important;background:${svgurl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 8"><path d="M1.5 1.5L6 6L10.5 1.5" fill="none" stroke="${K}" stroke-width="2.2"/></svg>`)} right 7px center/11px 8px no-repeat #f3f6ff!important;background-clip:padding-box!important}
#hdr .tbtn:disabled{${off}opacity:.6}#hdr .hrow{gap:7px}#hdr .tools{gap:3px}#hdr .tbtn,#hdr .hlink{white-space:nowrap}#hdr .tools .tbtn:not(.icon){padding-left:7px;padding-right:7px}#hdr .laypick{min-width:max-content}
.statbtn,.status>span{${key}color:${K}!important;font-weight:700}
#hdr .sendbtn{${hot}color:${K}!important;margin:0 3px}
#hdr .sdot{${lcd}color:${LI}!important;top:-9px;border-width:2px!important}
${ON}{background:${LI}!important;color:${K}!important}
.seg,.heroseg{background:${D}!important;border:2px solid ${K}!important;gap:0!important;padding:0!important}.seg button,.heroseg button{background:${two('#ffffff', '#e8ecfb')}!important;color:${K}!important}.seg button.on,.heroseg button.on{background:${two('#e4ff94', LI)}!important}
.bartabs,.tabs{background:none!important;border:0!important;gap:4px!important;padding:0!important}.bartab,.tabbtn{${key}color:${K}!important;font-weight:700!important}.bartab.on,.tabbtn.on{${on}color:${K}!important}
.bartab::before,.tabbtn::before{content:"";flex:none;display:inline-block;vertical-align:-2px;width:9px;height:14px;margin-right:7px;border:2px solid ${K};background:var(--led)}${LED.map((c, i) => `.bartab:nth-child(${i + 1}),.tabbtn:nth-child(${i + 1}){--led:${c}}`).join('')}
.barhead b{font-size:27px!important;line-height:1}.mkhead b{font-size:19px!important}.sectitle,.card h3{font-size:24px!important}.sh-head h3{font-size:28px!important}.sh-head h3 small{font-family:"Gal"!important;font-weight:400!important;font-size:14px}.pct-big{${lcd}font-size:33px!important;line-height:1;padding:5px 11px 6px!important;color:${LC}!important}.pgpct{font-size:25px!important}.irow b,.ipct{font-size:20px!important}.stat b{font-size:26px!important}
.lgrp h5,.edghead span,.edboxhead b{font-size:16.5px!important}
.edghead,.edboxhead{background:none!important;border-color:transparent!important}
${G.map((g, i) => [['.lgrp[aria-label="Move this page"],.edgroup[aria-label="Panels"]', '.lgrp[aria-label="Add a page"],.edgroup[aria-label="Pick and move"]', '.lgrp[aria-label="Join"],.lgrp[aria-label="Split"],.edgroup[aria-label="Words"]', '.lgrp[aria-label="Copy and cut"],.edbox', '.lgrp[aria-label="Off the board"],.edgroup[aria-label="Draw"]'][i], g]).map(([q, g]) => `${q}{background:${notch(8)},${g}!important;border:2px solid ${K}!important;${cut(8)}}`).join('')}
${PANELS}{background:${WN}!important;border:2px solid ${K}!important}
.card,.pcard,#bar .in,#sheet .panel,.hero{${win}}#bar .in{padding:10.5px 12.5px 12.5px}#sheet .panel{background:${WN}!important}
.brow,.brow.open,.pgbar,.minibars{background:#fff!important;border:2px solid #a9b4d8!important}
${QUIET}{${key}color:${K}!important;font-weight:400!important}.act:disabled,.lbtn:disabled,.edundo .tbtn:disabled{${off}opacity:.62}#bar textarea,.field textarea,.field input,.field select,.addrow input,.stepper input{background:#fff!important;border:2px solid ${K}!important}
.act,.golink{font-weight:700!important;font-size:13.4px;letter-spacing:-.04em}.lchip{border:2px dashed ${K}!important;background:#fff!important}
${MAINB}{${hot}color:${K}!important;font-weight:700!important}
.act.warn,.btn.warn{${warn}color:${K}!important}
.edside{background:${SH}!important;border-color:${K}!important}.edundo{background:transparent!important}.edgroup .edtool,.edbox .lbtn{${key}}.edlaylist li{background:#fff!important}.edgroup .edtool.on{${on}color:${K}!important}
.edzoom,.zoomctl{${win}opacity:1!important}
.outkey button{${key}}.outkey button.on{${on}}.outkey button b{font-weight:700!important;font-size:12.8px;letter-spacing:-.06em}.outkey button small{color:#4d578c!important}.mgrid .outkey button small{font-family:"GalC"!important;font-size:12px!important;letter-spacing:-.03em}
.open{background:none!important;border-color:transparent!important}
.tile,.tile.fixed{border:2px solid ${K}!important}.tile.story,.tile.fixed{box-shadow:0 0 0 2px ${M},0 0 0 4px ${K}!important}.tile.fixed .lab{color:${K}!important;font-weight:700}
.tile.hasart .num,.pg .num{${lcd}color:${LI}!important;border-width:2px!important;font-family:"PS"!important;letter-spacing:-.06em;font-size:12px!important;font-weight:400!important;line-height:1!important;padding:3px 5px 2px!important;min-width:0!important;top:-9px!important;left:-9px!important}
.pg.arton .num{left:auto!important;right:-8px!important;top:-8px!important}.tile .pctg{background:${WN}!important;color:${K}!important;font-weight:700}
.tile.marked{box-shadow:0 0 0 2px #fff,0 0 0 8px var(--mk),0 0 0 10px ${K}!important}.tile.marked.maybe{box-shadow:0 0 0 2px #fff,0 0 0 8px color-mix(in srgb,var(--mk) 42%,#fff),0 0 0 10px ${K}!important}
.tile.sel{outline:none!important}.tile.sel .art::before{content:"";position:absolute;inset:-24px;z-index:9;pointer-events:none;background:${br(K, 9, 32)}}.tile.sel .art::after{content:"";position:absolute;inset:-22px;z-index:9;pointer-events:none;background:${br(LI, 5, 28)}}.tile.sel,.tile.sel .art{overflow:visible!important}
.mksign,.outkey button i,.edmark i{border:2px solid ${K}!important}
.turnstar{filter:none!important;opacity:1!important}
.bar{border:3px solid ${K}!important;background:${D}!important;box-shadow:0 0 0 2px ${M},0 0 0 4px ${K}!important}.bar .fill,.pgfill::before,.pbar i{background:repeating-linear-gradient(90deg,transparent 0 10px,${D} 10px 13px),linear-gradient(180deg,#f2ffb4 0 26%,${LI} 26% 62%,#94cc2e 62%)!important;border-color:transparent!important}.bar .fill::after{display:none}.pbar{border:2px solid ${K}!important;background:${D}!important}
.chip{background:${notch(6)},var(--c)!important;border:2px solid ${K}!important;${cut(6)}font-size:12.4px!important;font-weight:700;letter-spacing:-.07em;padding-left:7px!important;padding-right:7px!important}.sic{background:var(--c)!important;border:2px solid ${K}!important}.xrow,.stat,.icard{background:#fff!important;border:2px solid #a9b4d8!important}.pill,.secbadge{border:0!important;background:none!important}.twirl{${on}}
.srow{${key}}.srow.on{background:none!important}.box{border:2px solid ${K}!important;background:#fff!important}.srow.on .box{background:${LI}!important;color:${K}!important}
.fxbadge,.tabcount,.kfx{background:${D}!important;color:${LI}!important;border-color:${K}!important}
.pgchip.on{color:${K}!important}
#nav{background:linear-gradient(180deg,#fff 0 3px,transparent 3px),${two('#eef1fd', '#d8def4', 52)}!important;border-top:3px solid ${K}!important}#nav::before{content:"";position:absolute;left:0;right:0;bottom:calc(100% + 3px);height:6px;background:${haz};border-top:3px solid ${K};pointer-events:none}#nav .tab.on{${on}color:${K}!important}.backdrop{background:rgba(28,37,82,.74)!important}
.edpage{box-shadow:0 0 0 3px ${M},0 0 0 6px ${K}!important}.syncdot,.sbadge{border-color:${K}!important;background:${LI}!important;color:${K}!important}
.tg .track{border:2px solid ${K}!important}#mkart{border:3px solid ${K}!important}
@media(max-width:700px){.bartab{gap:2px!important;font-size:12.2px!important;letter-spacing:-.09em}.mkhead b{font-size:17px!important}.outkey button b{letter-spacing:-.1em;font-size:12.2px}.mgrid .outkey button small{letter-spacing:-.07em}.bartab::before,.tabbtn::before{display:none}.tabbtn{font-size:12.6px!important;letter-spacing:-.07em;padding:0 1px!important}.act,.golink{letter-spacing:-.06em}}
`,
  cfg: { ink: K, c: { w: '#ffffff', y: '#ffe050', p: '#ff9ac4', b: '#92e0f6', g: '#a8e86a', v: '#b8a0f6', o: '#ffa44a' }, sw: [3, 5], join: 'miter', cap: 'butt', pixel: 26, tile: ['#92e0f6', '#cbf257'], pxface: '' },
};
