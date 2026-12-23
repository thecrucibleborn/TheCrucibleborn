import { png, font, kit, ON, TOP, PANELS, MAINB, QUIET, half } from './kit.mjs';
// The fan page family. G is the original; G2 and G3 change the paper, the colors, the trim and who lives in the icons.
export const px = 'image-rendering:pixelated;';
export const up = (c, K, n = 2) => `background:${c}!important;border-style:solid!important;border-width:${n}px!important;border-color:color-mix(in srgb,${c} 25%,#fff) color-mix(in srgb,${c} 62%,${K}) color-mix(in srgb,${c} 62%,${K}) color-mix(in srgb,${c} 25%,#fff)!important;`;
export const dn = (c, K, n = 2) => `background:${c}!important;border-style:solid!important;border-width:${n}px!important;border-color:color-mix(in srgb,${c} 62%,${K}) color-mix(in srgb,${c} 25%,#fff) color-mix(in srgb,${c} 25%,#fff) color-mix(in srgb,${c} 62%,${K})!important;`;
export const fan = o => {
  const W = '#ffffff', { K, I, P, Q, A, V, Y, btn, tabb, bar, G, S, pal, bg, bgs, bgc, bgx = '', edge, edgeT, palB, trim, count, fill, fills, fillp, sel, sendc, sendt = W, more = '', set, c, tile, line = P, head = 'Coral', body = 'Dot', faces = font('Coral', 'coral-pixels') + font('Dot', 'dotgothic16') } = o, U = (x, n) => up(x, K, n), D = (x, n) => dn(x, K, n);
  const t = { ink: K, ink2: I, paper: W, line: I, hot: P, pale: Y, pick: Y, onCss: `${D(Y)}color:${K}!important;`, head: `"${head}"`, body: `"${body}"`, headCss: 'font-weight:400!important;letter-spacing:0;font-palette:--fan;', g: G, s: S, thumb: Q, thumbB: `2px outset ${Q}`, thumbW: 18, track: tabb, trackB: `2px inset ${V}`, trackH: 16, onBg: P, onInk: sendt, onKnob: W, ring: P, heart: P, twirl: Y, bgc, bgi: bg, bgs, bgx: px + bgx };
  return {
    css: faces + `@font-palette-values --fan{font-family:"Coral";base-palette:0;override-colors:${pal.map((x, i) => `${i} ${x}`).join(',')}}` + (palB ? `@font-palette-values --fanb{font-family:"Coral";base-palette:0;override-colors:${palB.map((x, i) => `${i} ${x}`).join(',')}}` : '') + kit(t) + `
body{font-weight:400}body,button,input,select,textarea{-webkit-font-smoothing:none}
.swatch.on{outline-style:dashed!important}
#hdr,#ed .edtop{${U(bar, 3)}border-left:0!important;border-right:0!important;border-top:0!important}
${edge ? `#hdr::after{content:"";position:absolute;left:0;right:0;top:100%;height:${edge[2]}px;background:${png(edge[0])} 0 0/${edge[1]} repeat-x;${px}pointer-events:none}` : ''}${edgeT ? `body:has(#nav) #hdr::after{height:${edgeT[2]}px;background:${png(edgeT[0])} 0 0/${edgeT[1]} repeat-x}` : ''}${palB ? '#hdr .htitle b,#hdr .htitle,#ed .edtitle{font-palette:--fanb!important}' : ''}body:has(#nav) #hdr .htitle{flex:0 1 auto;margin-right:auto}
#hdr .htitle b,#hdr .htitle{font-size:22px!important;line-height:1}#hdr .tbtn,#hdr .hlink,#hdr .laypick,#hdr .issuepick{font-size:14px!important;white-space:nowrap;letter-spacing:-.03em}#hdr .hrow{gap:7px}#hdr .tools{gap:5px}#hdr .tools .tbtn:not(.icon){padding-left:7px;padding-right:7px}#hdr .htitle small{font-family:"${body}"!important;font-size:14px;color:${K};line-height:1.2}
#ed .edtitle{font-size:20px}#ed .edname{color:${I}}
${TOP}{${U(btn)}color:${K}!important;font-weight:400!important}
#hdr .tbtn:disabled{opacity:.5}
#hdr .sendbtn{${U(sendc || P, 3)}color:${sendt}!important;outline:1px solid ${K}}#hdr .sendbtn::before{content:"";width:18px;height:18px;margin:0 -2px 0 -4px;background:${png(trim[1])} 50%/contain no-repeat;${px}}#hdr .sendbtn svg{display:none}
#hdr .sdot{${U(Y)}color:${K}!important;top:-10px}
#hdr .crumb.here{${D(Y)}}
.status>span{background:${W}!important;border:2px solid ${I}!important;color:${K}}
${ON}{${D(Y)}color:${K}!important}
.bartabs,.tabs,.seg,.heroseg{${D(V)}gap:0!important;padding:0!important}
.bartab,.tabbtn,.seg button,.heroseg button{${U(tabb)}color:${K}!important}.bartab.on,.tabbtn.on,.seg button.on,.heroseg button.on{${D(Y)}}
.bartab.on::before,.tabbtn.on::before{content:"";width:20px;height:18px;margin-right:4px;background:${png(trim[0])} 50%/contain no-repeat;${px}}.bartab.on::after,.tabbtn.on::after{content:"";width:20px;height:18px;margin-left:4px;background:${png(trim[2] || trim[0])} 50%/contain no-repeat;${px}}
.barhead b{font-size:27px!important;line-height:1}.mkhead b{font-size:19px!important}.sectitle,.card h3{font-size:25px!important}.sh-head h3{font-size:30px!important}.sh-head h3 small{font-family:"${body}"!important;font-palette:normal;color:${I};font-size:15px}.pct-big{font-size:36px!important}.pgpct{font-size:25px!important}.irow b,.ipct{font-size:21px!important}.stat b{font-size:28px!important}
.lgrp h5,.edghead span,.edboxhead b{font-size:17px!important}
.edghead,.edboxhead{background:none!important;border-color:transparent!important}
.lgrp,.edgroup,.edbox,details.tpl.inpop{border:2px ridge ${V}!important;outline:1px solid ${I}}
${PANELS}{background:${W}!important;border:4px double ${line}!important}
.brow,.brow.open,.pgbar,.minibars{border:2px ridge ${V}!important}
#bar .in{border:6px double ${line}!important;padding:6.5px 8.5px 8.5px;outline:2px solid ${W}}.hero{border:6px double ${line}!important}
${QUIET}{${U(btn)}color:${K}!important;font-weight:400!important}#bar .golink,#bar .act{font-size:14.5px}#bar textarea,.field textarea,.field input,.addrow input,.stepper input{${D(W)}}
.lchip{border-style:dashed!important;border-color:${I}!important;background:${W}!important}
${MAINB}{${U(sendc || P, 3)}color:${sendt}!important;font-weight:400!important}
.act.warn,.btn.warn{${U('#ff99aa')}}
.edgroup .edtool{${U(W)}}.edgroup .edtool.on{${D(Y)}}
.outkey button{${U(W)}}.outkey button.on{${D(Y)}}.outkey button b{font-weight:400!important}.outkey button small{color:${I}}
.mgrid .outkey button small{font-size:12px!important;letter-spacing:-.05em}
.open{background:none!important;border-color:transparent!important}
.tile,.tile.fixed{border:2.5px solid ${I}!important}.tile.story,.tile.fixed{box-shadow:0 0 0 2px ${W},0 0 0 3px ${line}!important}
.tile.fixed .lab{color:${K}!important}
.tile.hasart .num,.pg .num{${U(A)}color:${K}!important;font-size:18px!important;line-height:1!important;padding:1px 5px 2px!important;min-width:0!important;top:-6px!important;left:-6px!important}
.pg.arton .num{left:auto!important;right:-5px!important;top:-5px!important}
.tile .pctg{background:${W}!important;color:${K}!important;font-weight:400}
.tile.marked{box-shadow:0 0 0 2px ${W},0 0 0 7px var(--mk)!important}.tile.marked.maybe{box-shadow:0 0 0 2px ${W},0 0 0 7px color-mix(in srgb,var(--mk) 42%,${W})!important}
.tile.sel{outline:5px dashed ${sel || P}!important;outline-offset:4px!important}.tile.sel.marked{outline-offset:8px!important}
.mksign,.outkey button i,.edmark i{border:2px outset ${W}!important}
.turnstar{filter:none!important;opacity:1!important}
.zoomctl{${U(tabb)}opacity:1}
.bar{${D(tabb)}}.bar .fill{background:${fill}!important;border-color:transparent!important}.pgfill::before{background:${fillp || fill}!important;border-color:transparent!important}.bar .fill::after{display:none}
.pbar{${D(W, 1)}}.pbar i{background:${fills || fill}!important}
.chip,.sic{border:2px outset ${W}!important;background:var(--c)!important}.xrow,.pill,.secbadge,.srow,.stat,.icard{background:${W}!important;border:2px ridge ${V}!important}.twirl{${U(Y)}}
.box{${D(tabb)}}${half(P, W)}:is(.srow,.check).on .box{${D(P)}}
.fxbadge,.tabcount,.kfx{background:${I}!important;color:${W}!important;border-color:${W}!important}
#nav{border-top:6px double ${line}!important;background:${W}!important}.backdrop{background:color-mix(in srgb,${I} 58%,transparent)!important}
.edpage{box-shadow:0 0 0 2px ${W},0 0 0 5px ${line}!important}.edside{border-color:${I}!important}.syncdot,.sbadge{${U(A)}color:${K}!important}
.tg .track{${D(tabb)}}.tg.on .track{${D(P)}}.tg .track::after{border:2px outset ${W};background:${W}!important}
${count ? `.hc{display:inline-grid;place-items:center;min-width:.86em;height:1.24em;margin-right:2px;font-family:"${body}"!important;font-palette:normal;font-size:1em;line-height:1;color:${count[0]};background:linear-gradient(${count[1]} 0 49%,${count[2]} 49% 51%,${count[1]} 51%);border:2px inset ${count[3]}}.hc.p{min-width:.9em}` : ''}
.chip{font-size:14px!important;letter-spacing:-.05em;padding-left:6px!important;padding-right:6px!important}
@media(max-width:700px){.mkhead b{font-size:17px!important;letter-spacing:-.03em}.tabbtn{font-size:13.5px!important;padding:0 1px!important;gap:3px!important}.outkey button b{letter-spacing:-.05em}.bartab.on::before,.bartab.on::after,.tabbtn.on::before,.tabbtn.on::after{display:none!important}}
${more}`,
    cfg: { ink: K, c, sw: [3, 5], join: 'miter', cap: 'butt', pixel: 26, tile: tile || [A, Y], count: true,
      pxface: "const x=Math.round(cx),y=Math.round(cy),k=ink,c='#ff6699';const v=n%4;if(v===0){px(x-4,y,k);px(x-3,y-1,k);px(x-2,y,k);px(x+1,y,k);px(x+2,y-1,k);px(x+3,y,k)}else if(v===1){px(x-3,y-1,k,1,2);px(x+2,y-1,k,1,2)}else if(v===2){px(x-4,y-1,k);px(x-3,y,k);px(x-4,y+1,k);px(x+3,y-1,k);px(x+2,y,k);px(x+3,y+1,k)}else{px(x-4,y,k,3,1);px(x+1,y,k,3,1)}px(x-5,y+2,c,2,1);px(x+3,y+2,c,2,1);v===1?px(x-1,y+2,k,2,1):v===2?(px(x-1,y+2,k),px(x,y+3,k),px(x+1,y+2,k)):px(x-1,y+3,k,2,1)" },
    icons: set, bar,
  };
};
export const G1 = { K: '#330066', I: '#663399', P: '#ff66aa', Q: '#ffccee', A: '#99ffff', V: '#ccccff', Y: '#ffffcc', btn: '#eeddff', tabb: '#e6dbff', bar: '#ffbbdd', G: ['#ffccee', '#ccffcc', '#ffffcc', '#ccccff', '#ffcc99'], S: ['#ffccee', '#ccffcc', '#ffffcc', '#ccccff', '#ffcc99', '#99ffff', '#eeccff'], pal: ['#cc3399', '#ff66aa', '#9966ff', '#66ccee', '#ff99cc', '#cc66cc', '#993399', '#cc3399'], bg: png('fantile'), bgs: '160px 160px', bgc: '#fff0fa', edge: ['ph_heart', '22px 20px', 20], trim: ['ph_heart', 'ph_star'], sendc: '#e23a8e', count: ['#99ffff', '#000', '#555', '#999'], fill: 'repeating-linear-gradient(90deg,#ff99cc 0 10px,#fff 10px 12px)', fills: 'repeating-linear-gradient(90deg,#ff99cc 0 6px,#fff 6px 7px)', c: { w: '#ffffff', y: '#ffee99', p: '#ff99cc', b: '#99eeff', g: '#aaeebb', v: '#ccbbff', o: '#ffcc99' },
  more: `.turnstar svg{visibility:hidden}.turnstar{background:${png('ph_star0')} center/84% no-repeat!important;${px}}.turnstar.gut{background-image:${png('ph_heart0')}!important}.turnstar.on{background-image:${png('ph_star')}!important}.turnstar.gut.on{background-image:${png('ph_heart')}!important}` };
