import { fan, px } from './fan.mjs';
import { png } from './kit.mjs';
// G3. The fan page on a sunny day: a sky with pixel clouds, the sun hanging from the top bar, and a meadow at the bottom of the screen.
// The percentage sits on a cloud instead of a hit counter. It's the look every device starts with.
const K = '#1f4d2a', I = '#3b7d45', L = '#79c257', Y = '#fff27a';
// A row of flowers in the meadow's four colors. The bar has sky behind them, and a page's tile has grass.
const flowers = n => `${png(n)} 4px 50%/88px 22px repeat-x`;
const grass = `${png('grassedge')} 0 0/288px 32px repeat-x`;
export default fan({ K, I, P: '#4faf3a', Q: '#fff27a', A: Y, V: '#cdeab0', Y, btn: '#fbfff2', tabb: '#eefadb', bar: '#9ad4fb', line: L, sel: '#ff9e2e', sendc: '#ffcf33', sendt: K,
  G: ['#c6e9ff', '#d2f0a8', '#fff3a6', '#ffe0bd', '#ffd3e4'], S: ['#c6e9ff', '#fff3a6', '#ffd3e4', '#d2f0a8', '#e2e8da', '#ffe0bd', '#e0d4fa'], pal: ['#2f7d3a', '#5cb034', '#e08a1e', '#3d8fd8', '#7cc442', '#f0a52e', '#1f5a2e', '#2f7d3a'],
  bg: `linear-gradient(rgba(255,255,255,.42) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.42) 1px,transparent 1px),linear-gradient(rgba(255,255,255,.17) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.17) 1px,transparent 1px),${png('meadow')}`, bgs: '100px 100px,100px 100px,20px 20px,20px 20px,1600px 1072px', bgx: 'background-attachment:scroll,scroll,scroll,scroll,fixed!important;background-position:0 0,0 0,0 0,0 0,50% 100%!important;', bgc: '#5cb034',
  edge: ['cloudedge', '280px 32px', 32], edgeT: ['cloudedge2', '210px 18px', 18], trim: ['daisy', 'daisy'], set: 'g3', tile: ['#c6e9ff', '#d2f0a8'],
  fill: `${flowers('daisies')},linear-gradient(#86ccff 0 50%,#62b2f4 50%)`, fills: 'linear-gradient(#86ccff 0 50%,#62b2f4 50%)', fillp: `${flowers('daisiesg')},linear-gradient(#9be05c 0 50%,#6cc03e 50%)`, c: { w: '#ffffff', y: '#ffe14d', p: '#ffb3d0', b: '#8fd4ff', g: '#a4e06a', v: '#d3c4f2', o: '#ffb25c' },
  more: `
#hdr,#ed .edtop{background:${png('sunbar')} calc(50% + 78px) -16px/1600px 128px repeat-x #fffef6!important;border-bottom:0!important;${px}}body:has(#nav) #hdr{background-position:calc(50% - 80px) -8px!important}
.pct-big{font-size:0!important;text-align:right}.pct-big small{margin-top:15px;font-size:13px}.hcs{display:inline-flex;box-sizing:content-box;justify-content:center;align-items:center;width:172px;height:72px;margin:-16px -8px -13px 0;background:${png('numcloud')} 50%/172px 72px no-repeat;${px}}.hc{all:unset;font-family:"Coral"!important;font-palette:--fan;font-size:36px;line-height:1;margin-top:7px}@media(max-width:700px){.hcs{margin:-10px -10px -6px 0;zoom:.86}}
#hdr .htitle b,#hdr .htitle{text-shadow:0 0 0 #fff}#hdr .logo{background:none}#hdr .htitle small{color:${K}}#hdr .htitle{padding:2px 6px;background:rgba(255,255,255,.82)}
.tile.fixed{background:color-mix(in srgb,var(--c) 45%,#fff)!important}
#bar .in{position:relative;border-color:${L}!important}#bar .in::before{content:"";position:absolute;left:-6px;right:-6px;top:-34px;height:32px;background:${grass};${px}pointer-events:none}
#nav::before{content:"";position:absolute;left:0;right:0;bottom:100%;height:26px;background:${grass};${px}pointer-events:none}#nav{border-top:0!important;box-shadow:0 -3px 0 #79c257!important}
.card.hero,.card.sec,.pcard{outline:3px solid #fff}.status>span,.statbtn{background:#fff!important}
.pgchip.on{background:#2f8a2a!important}.turnstar:not(.on){filter:grayscale(1) brightness(1.5)!important;opacity:.75!important}` });
