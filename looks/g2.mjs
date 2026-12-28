import { fan, px } from './fan.mjs';
import { png } from './kit.mjs';
// G2. The same fan page after midnight, around 1998: winged bunnies flying through space on the wallpaper, a starry strip across the top with yellow stars and moons hanging from it, wings, and table borders.
const K = '#333366', I = '#666699', L = '#9966cc', V = '#ccccff';
export default fan({ K, I, P: '#9966cc', Q: '#ffccff', A: '#ffffff', V, Y: '#ffccff', btn: '#e6e6ff', tabb: '#ddddff', bar: '#663399', line: L, sel: '#663399', sendc: '#ffccff', sendt: K,
  G: ['#ffddf2', '#d6eaff', '#ffffdd', '#e2d6ff', '#d6f5ea'], S: ['#ffddf2', '#ffffcc', '#d6eaff', '#e2d6ff', '#dcdcf0', '#d6f5ea', '#ffe2d0'], pal: ['#663399', '#9966cc', '#6699cc', '#cc66aa', '#9999cc', '#cc99ff', '#333399', '#663399'],
  bg: png('bunnyspace'), bgs: '600px 600px', bgc: '#37278a', edge: ['starlace', '72px 20px', 20], trim: ['sparkv', 'sparkv'], count: ['#ffccff', '#291c6e', '#4f3fa6', '#9999cc'], set: 'g2', tile: ['#d6eaff', '#ffddf2'],
  fill: `${png('pearlbead')} 0 50%/18px 18px repeat-x,#fff`, fills: `${png('pearlbead')} 0 50%/9px 9px repeat-x,#fff`, c: { w: '#ffffff', y: '#ffffcc', p: '#ffccee', b: '#ccddff', g: '#ccf0dd', v: '#ccccff', o: '#ffddcc' },
  more: `
#hdr{background:${png('nightflat')} 50% 0/1200px 128px!important;border-bottom:0!important;${px}}#hdr .htitle,#ed .edtitle{background:${V};border:2px outset #e6e6ff;padding:2px 7px 3px!important}#hdr .htitle b{color:${K}!important}#hdr .htitle small{color:${K}!important}#hdr .csep{color:#ccccff}#ed .edtop{background:${png('nightflat')} 50% 0/1200px 128px!important;${px}}#ed .edname{color:#ffccff!important}#ed .edtitle{margin:0}
#hdr .tbtn:disabled{opacity:.72}
#hdr .sendbtn{position:relative;margin:0 15px;outline:1px solid #fff!important}#hdr .sendbtn::before,#hdr .sendbtn::after{content:"";position:absolute;top:50%;width:26px;height:20px;margin:-13px 0 0;background:${png('wingL')} 50%/contain no-repeat;${px}}#hdr .sendbtn::before{right:calc(100% - 4px)}#hdr .sendbtn::after{left:calc(100% - 4px);background-image:${png('wingR')}}#hdr .sendbtn svg{display:block}#hdr .sdot{z-index:2;right:-14px}
.card,.pcard,#bar .in,.hero,#sheet .panel{border:6px ridge ${V}!important;outline:2px solid ${L}!important;outline-offset:-8px;box-shadow:0 0 0 2px #fff,0 0 0 4px ${L}!important}#sheet .panel{outline:0!important}
#bar .in{background:${[['4px', '4px'], ['calc(100% - 4px)', '4px'], ['4px', 'calc(100% - 4px)'], ['calc(100% - 4px)', 'calc(100% - 4px)']].map(([x, y]) => `${png('sparkv')} ${x} ${y}/18px 18px no-repeat`).join(',')},#fff!important;${px}}
.bartabs,.tabs,.seg,.heroseg{border:2px ridge ${V}!important;background:#fff!important}
.tile.hasart .num,.pg .num{background:#fff!important}.tile.story,.tile.fixed{box-shadow:0 0 0 2px #fff,0 0 0 4px ${L}!important}.tile.marked{box-shadow:0 0 0 2px #fff,0 0 0 8px var(--mk)!important}
.tile.sel{outline:3px dashed #663399!important;outline-offset:6px!important}.tile.sel.marked{outline-offset:10px!important}
.tile.fixed{background:color-mix(in srgb,var(--c) 42%,#fff)!important}
.turnstar:not(.on){filter:grayscale(1) sepia(1) hue-rotate(205deg) saturate(2) brightness(.62)!important}#nav{border-top:6px ridge ${V}!important}.status>span,.statbtn{background:#fff!important;border:2px outset ${V}!important}
.lgrp,.edgroup,.edbox,details.tpl.inpop{outline:1px solid ${L}!important}` });
