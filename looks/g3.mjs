import { fan, px } from './fan.mjs';
import { png, font } from './kit.mjs';
// G3. The fan page on a sunny day: a sky with pixel clouds, the sun hanging from the top bar, and a meadow at the bottom of the screen.
// The percentage sits on a cloud instead of a hit counter. It's the look every device starts with.
// Zach picked #fcacee for the boxes. It's too light to read as words, so the page outlines, the small text and the text are
// darker shades of the same pink. Sunset and Night are made from the green ones (see ways.mjs), so they keep their colors.
const INKS = {
  pink: { K: '#4c1a40', I: '#a23a8a', T: '#cf62b8', L: '#fcacee', P: '#c84cb8', V: '#f48fe0', btn: '#fffafe', tabb: '#fcacee', app: '#fcacee', edge: '#d656b0', pal: ['#9f3992', '#cf5bbf', '#e08a1e', '#3d8fd8', '#e583d4', '#f0a52e', '#602256', '#9f3992'] },
  green: { K: '#1f4d2a', I: '#3b7d45', T: '#3b7d45', L: '#79c257', P: '#4faf3a', V: '#cdeab0', btn: '#fbfff2', tabb: '#eefadb', app: '#d2f0a8', edge: '#4f9a3c', pal: ['#2f7d3a', '#5cb034', '#e08a1e', '#3d8fd8', '#7cc442', '#f0a52e', '#1f5a2e', '#2f7d3a'] }
};
// Coral Pixels lays 32 see-through colors over each other. The big titles keep them. The percent, the page numbers and the
// small group names get them painted from two, the text's own ink and a lighter edge, since orange and blue made them blur.
const SMALL = '.pct-big,.hc,.pgpct,.ipct,.stat b,.tile .num,.pg .num,.ibadge,.lgrp h5,.mkhead b,.edghead span,.edboxhead b,.tnhead b,details.tpl>summary span:first-child';
const CORAL = '#eb7a0826 #482f053d #0381d84f #0c77d424 #edf6001c #a92b02f0 #028eeef0 #ec7c02fc #44160826 #024bbbf5 #0711304a #03c0fa99 #faab02cf #3d026df0 #20e1054d #05f7f71f #41150380 #06012359 #889e009e #07ecf94f #fbe80542 #ed790261 #85090469 #fabc0399 #a84002c4 #015f6aa6 #f8e30175 #0047c38c #dc6503a6 #03c6879c #29015da1 #000000ff'.split(' ');
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
const calm = (K, edge) => CORAL.map((c, i) => { const v = rgb(c), a = parseInt(c.slice(7), 16) / 255, l = (.3 * v[0] + .59 * v[1] + .11 * v[2]) / 255; return `${i} rgba(${mix(rgb(K), rgb(l < .28 ? K : edge), v[0] > v[2] ? .75 : .3).join(',')},${Math.min(1, a * (1.2 - l * .55)).toFixed(2)})`; }).join(',');
// A row of flowers in the meadow's four colors, with sky behind them, on the progress bar. A page's tile fills up with a whole bed,
// and so do the little pages on the book map, with the flowers at half the size.
const flowers = `${png('daisies')} 4px 50%/88px 22px repeat-x`;
const bed = w => `${png('flowerbed')} 0 100%/${w}px ${w / 2}px #9be05c`;
const grass = `${png('grassedge')} 0 0/288px 32px repeat-x`;
const paper = 'linear-gradient(rgba(255,255,255,.42) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.42) 1px,transparent 1px),linear-gradient(rgba(255,255,255,.17) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.17) 1px,transparent 1px)', cells = '100px 100px,100px 100px,20px 20px,20px 20px';
// The meadow stays put while the page moves over it. iPads ignore background-attachment: fixed, so it's a layer of its own
// behind everything. It runs OVER past the screen both ways, with plain sky above the picture and plain grass below it.
const SKY = '#699fe1', FIELD = '#87c561', OVER = 120, pic = png('meadow');
const still = `body{background-image:none!important}body::before{content:"";position:fixed;z-index:-1;left:0;right:0;top:-${OVER}px;bottom:-${OVER}px;pointer-events:none;${px}background:${paper.replace(/\),/g, ')|').split('|').map((g, i) => `${g} 0 0/${cells.split(',')[i]}`).join(',')},${pic} 50% calc(100% - ${OVER}px)/1600px 1072px repeat-x,linear-gradient(${SKY} 50%,${FIELD} 50%)}.edstage,#flip{background-color:${SKY}!important;background-repeat:repeat,repeat,repeat,repeat,repeat-x!important}`;
// The letters of the small font sit closer together than DotGothic16's (draw/dot.py), so the bar and the chips don't squeeze them.
const loose = '#hdr .tbtn,#hdr .hlink,#hdr .laypick,#hdr .issuepick{letter-spacing:-.01em}.chip{letter-spacing:-.01em!important}.edlaylist .lname b{letter-spacing:-.07em}@media(max-width:700px){.mgrid .outkey button small{font-size:10.8px!important;letter-spacing:-.075em!important}#bar .bartab{letter-spacing:-.04em}}';
// The top bar's sky starts to thin out under the title and is gone DROP under the bar, before the first thing on the page. Any
// sooner, and the words scrolling behind it show through next to the title.
const DROP = 18, LONG = 38, thin = `linear-gradient(#000 calc(100% - ${LONG}px),rgba(0,0,0,.82) calc(100% - ${LONG - 10}px),rgba(0,0,0,.34) calc(100% - 13px),transparent)`, sky = `${png('sunbar')} calc(50% + 78px) -16px/1600px 128px repeat-x #fffef6`;
export const make = (kind = 'pink') => {
  const { K, I, T, L, P, V, btn, tabb, app, edge, pal } = INKS[kind], Y = '#fff27a';
  return fan({ K, I, P, Q: '#fff27a', A: Y, V, Y, btn, tabb, bar: '#9ad4fb', line: L, sel: '#ff9e2e', sendc: '#ffcf33', sendt: K,
    faces: font('Coral', 'coral-pixels') + font('Dot', 'dotyou') + font('Dot', 'dotyou', 700),
    G: ['#c6e9ff', '#d2f0a8', '#fff3a6', '#ffe0bd', '#ffd3e4'], S: ['#c6e9ff', '#fff3a6', '#ffd3e4', '#d2f0a8', '#e2e8da', '#ffe0bd', '#e0d4fa'], pal,
    bg: `${paper},${pic}`, bgs: `${cells},1600px 1072px`, bgx: 'background-position:0 0,0 0,0 0,0 0,50% 100%!important;', bgc: '#ffe9a6',
    trim: ['daisy', 'daisy'], set: 'g3', tile: ['#c6e9ff', app],
    fill: `${flowers},linear-gradient(#86ccff 0 50%,#62b2f4 50%)`, fills: 'linear-gradient(#86ccff 0 50%,#62b2f4 50%)', fillp: bed(88), c: { w: '#ffffff', y: '#ffe14d', p: '#ffb3d0', b: '#8fd4ff', g: '#a4e06a', v: '#d3c4f2', o: '#ffb25c' },
    more: `
@font-palette-values --calm{font-family:"Coral";base-palette:0;override-colors:${calm(K, edge)}}${SMALL}{font-palette:--calm!important}
${still}
#ed .edtop{background:${sky}!important;border-bottom:0!important;${px}}#hdr{background:none!important;border-bottom:0!important}
#hdr::before{content:"";position:absolute;z-index:-1;left:0;right:0;top:0;bottom:-${DROP}px;pointer-events:none;background:${sky};${px}-webkit-mask:${thin};mask:${thin}}body:has(#nav) #hdr::before{background-position:calc(50% - 80px) -8px}
.pct-big{font-size:0!important;text-align:right}.pct-big small{margin-top:15px;font-size:13px}.hcs{display:inline-flex;box-sizing:content-box;justify-content:center;align-items:center;width:172px;height:72px;margin:-16px -8px -13px 0;background:${png('numcloud')} 50%/172px 72px no-repeat;${px}}.hc{all:unset;font-family:"Coral"!important;font-size:36px;line-height:1;margin-top:7px}@media(max-width:700px){.hcs{margin:-10px -10px -6px 0;zoom:.86}}
#hdr .htitle b,#hdr .htitle{text-shadow:0 0 0 #fff}#hdr .logo{background:none}#hdr .htitle small{color:${K}}#hdr .htitle{padding:2px 6px;background:rgba(255,255,255,.82)}.edtitlewrap{background:rgba(255,255,255,.82);outline:4px solid rgba(255,255,255,.82)}
.tile.fixed{background:color-mix(in srgb,var(--c) 45%,#fff)!important}.tile,.tile.fixed,.pg{border-color:${T}!important}
#bar .in{position:relative;border-color:${L}!important}#bar .in::before{content:"";position:absolute;left:-6px;right:-6px;top:-34px;height:32px;background:${grass};${px}pointer-events:none}
#nav::before{content:"";position:absolute;left:0;right:0;bottom:100%;height:26px;background:${grass};${px}pointer-events:none}#nav{border-top:0!important;box-shadow:0 -3px 0 #79c257!important}
${loose}
.card.hero,.card.sec,.pcard{outline:3px solid #fff}.status>span,.statbtn{background:#fff!important}
.pgfill::before{border-top-color:#6cc03e!important}.mp::before{background:${bed(44)}!important;border-top-color:#6cc03e!important;opacity:.85!important;${px}}.legend .sw.fillsw{background:${bed(44)}!important;${px}}
.pg:not(.arton) .num{top:0!important;left:0!important}.pg:not(.arton) .dots{width:fit-content;margin:0 auto;padding:2px 3px;bottom:3px;background:rgba(255,255,255,.92)}
.turnstar:not(.on){filter:grayscale(1) brightness(1.5)!important;opacity:.75!important}` });
};
export default make();
