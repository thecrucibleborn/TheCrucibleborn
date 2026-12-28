import { font, kit, ON, TOP, PANELS, MAINB, QUIET, half } from './kit.mjs';
// B. Two inks and nothing else. Fills print a little off from their lines, the way a second pass on a risograph does.
const pair = ['#8a1450', '#7fe0c0'];
export const make = ([I, J]) => {
  const dots = (n, a = J, bg = '#fff') => `radial-gradient(circle at 50% 50%,${a} 0 ${n}%,transparent ${n + 2.5}%) 0 0/7px 7px ${bg}`, off = c => `linear-gradient(${c},${c}) 4px 4px/100% 100% no-repeat`, mix = (c, n) => `color-mix(in srgb,${c} ${n}%,#fff)`;
  const t = { ink: I, ink2: mix(I, 82), paper: '#fff', line: I, hot: I, pale: '#fff', pick: J, warn: [mix(I, 14), I, I], warnAll: true, graph: true, sync: [J, dots(26), I, '#fff'], badge: [I], head: '"Dela"', body: '"Zen"', headCss: 'font-weight:400!important;', band: true,
    g: [J, dots(26), `repeating-linear-gradient(45deg,${J} 0 3px,#fff 3px 8px)`, dots(16, I), mix(J, 38)], s: [J, '#fff', mix(J, 45), '#fff', J, mix(J, 45), '#fff'], thumb: J, thumbB: `2px solid ${I}`, thumbW: 18, onBg: J, onInk: I, onKnob: I, ring: I, bgc: '#fff' };
  return {
    bar: J, two: true,
    css: font('Dela', 'dela-gothic-one', 400) + [400, 700, 900].map(w => font('Zen', 'zen-kaku-gothic-new', w)).join('') + kit(t) + `
body{font-weight:500}
#hdr{background:${J}!important;border-bottom:5.5px solid ${I}!important}
#ed .edtop{background:${J}!important;border-bottom:3px solid ${I}!important}
#hdr .htitle,#hdr .htitle b,#hdr .htitle>span{color:${I}!important;text-shadow:2.5px 2.5px 0 #fff}
#hdr .htitle{font-size:25px}#hdr .htitle b{font-size:21px!important;letter-spacing:-.03em;line-height:1.15}#hdr .htitle small{font-family:"Zen"!important;font-weight:900;font-size:12px;align-self:flex-start;padding:0 5px;color:#fff;background:${I};text-shadow:none;line-height:1.35}
#ed .edtitlewrap{background:#fff;padding:0 6px 3px}@media(max-width:560px){#ed .edtitlewrap{padding:0 3px 3px}}#ed .edtitle{font-size:16px}
${TOP}{background:#fff!important;border-color:#fff #fff ${I}!important;color:${I}!important;font-weight:900!important;font-size:14px!important}
#hdr .laypick,#hdr .issuepick,#ed .verpick{border-color:${I}!important}
#hdr .tbtn:disabled{opacity:.4}
#hdr .sendbtn{background:${I}!important;border-color:${I}!important;color:#fff!important;box-shadow:4px 4px 0 #fff!important}
#hdr .sdot{background:${J}!important;border-color:${I}!important;font-weight:900}
${ON}{background:${off(J)},#fff!important;color:${I}!important}
.bartab.on,.tabbtn.on,#nav .tab.on,.edtool.on{outline:2px solid ${I};outline-offset:-2px}
.seg,.heroseg,.tabs,.bartabs{background:#fff!important;border-color:${I}!important;gap:0!important}.seg,.heroseg,.tabs{padding:0!important}
.barhead b{font-size:20px!important}.sh-head h3 small{font-family:"Zen"!important;font-weight:700!important}.pct-big{font-size:42px!important;letter-spacing:-.05em;text-shadow:4px 4px 0 ${J}}.lgrp h5{align-self:flex-start;padding:0 6px;background:#fff;border:1.5px solid ${I};font-size:12px!important}
.edghead{background:#fff!important;border:2px solid ${I}!important}.edghead span,.edboxhead b{font-size:13px!important}.edboxhead{background:#fff!important;border:2px solid ${I}!important}
.lgrp,.edgroup,.edbox{border:2px solid ${I}!important}
${PANELS}{background:#fff!important;border-color:${I}!important}
#bar .in,.hero,.card{border-top:7px solid ${I}!important}#bar .in{padding-top:5.5px}
${QUIET}{background:#fff!important;border-color:${I}!important;color:${I}!important;font-weight:700}
${MAINB}{background:${I}!important;color:#fff!important;border-color:${I}!important;outline:2px solid ${J};outline-offset:-6px}
.outkey button{border:2px solid ${I}!important}.outkey button.on{background:${off(mix(J, 60))},#fff!important}
.open{background:none!important;border-color:transparent!important}
.tile{border-width:2px!important}.tile.story{box-shadow:none!important}
.tile.hasart .art::after{content:"";position:absolute;inset:0;background:${I};mix-blend-mode:screen;pointer-events:none;z-index:1}.tile.fixed.hasart .art{background:transparent!important}.tile.fixed.hasart .art::after{display:none}
.tile.hasart .num,.pg .num{top:-1px!important;left:-1px!important;background:${I}!important;color:#fff!important;border:0!important;padding:2px 7px 4px!important;min-width:0!important;font-size:15px!important;line-height:1!important}
.pg.arton .num{left:auto!important;right:-1px!important}
.tile .pctg{background:#fff!important;color:${I}!important;font-weight:900}
.tile.marked{box-shadow:0 0 0 2px #fff,0 0 0 7px var(--mk)!important}.tile.marked.maybe{box-shadow:0 0 0 2px #fff,0 0 0 7px color-mix(in srgb,var(--mk) 40%,#fff)!important}
.tile.sel{outline:4px solid ${I}!important;outline-offset:9px!important}.tile.sel:not(.marked){outline-offset:3px!important}.tile.sel{box-shadow:0 0 0 2px #fff,0 0 0 7px var(--mk,#fff),7px 7px 0 13px ${J}!important}.tile.sel:not(.marked){box-shadow:7px 7px 0 7px ${J}!important}.tile.sel.maybe{box-shadow:0 0 0 2px #fff,0 0 0 7px color-mix(in srgb,var(--mk) 40%,#fff),7px 7px 0 13px ${J}!important}
.turnstar{filter:none!important;opacity:.7!important}.turnstar.on{opacity:1!important}.turnstar:not(.on) svg [fill="#7fe0c0"]{fill:#fff!important}
.zoomctl{border-color:${I}!important;opacity:.7}
.bar{border-color:${I}!important}.bar .fill,.pgfill::before{background:${dots(36)}!important;border-color:${I}!important;border-right-width:6px!important}.bar .fill::after{display:none}
.pbar i{background:${J}!important;border-right:3px solid ${I}}
.chip,.xrow,.pill,.secbadge,.srow,.stat,.icard,.twirl{border-color:${I}!important}.xrow,.pill,.secbadge,.srow,.stat,.twirl{background:#fff!important}
${half(J)}:is(.srow,.check).on .box{background:${J}!important;color:${I}!important}
.fxbadge,.tabcount,.kfx{background:${I}!important;color:#fff!important;border-color:#fff!important}
#nav{border-top:6px solid ${I}!important}.backdrop{background:color-mix(in srgb,${I} 62%,transparent)!important}
.edpage{box-shadow:0 0 0 2.5px ${I},10px 10px 0 ${J}!important}.syncdot,.sbadge{background:${J}!important;color:${I}!important}
.logo svg,.appic svg,.sectitle svg,.mascot svg,.sic svg,.chip svg,#nav .tab svg,.ib svg,.stat svg,.turnstar svg{filter:url(#roughb)}
@media(max-width:700px){#hdr .htitle b{font-size:17px!important}.mkhead b{font-size:14px!important}.mgrid .outkey button small{letter-spacing:-.04em}}
:is(.pgart,.cpic):has(img){background:${I}!important}:is(.pgart,.cpic) img{mix-blend-mode:screen}
`,
    cfg: { ink: I, c: { w: '#ffffff', y: J, p: J, b: mix(J, 40), g: J, v: mix(J, 40), o: J }, sw: [3.4, 6], join: 'miter', cap: 'butt', off: [2.4, 2.4], tile: ['#fff', J], defs: '<filter id="roughb" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.6"/></filter>' },
    // The punk faces, crossed eyes and stitches and all, in this look's two inks.
    face: new Function('cx', 'cy', 's', 'n', `
    const e = 4.3 * s, k = '${I}', v = n % 4, L = (d, w, c) => \`<path d="\${d}" stroke="\${c || k}" stroke-width="\${w * s}" fill="none"/>\`, X = x => L(\`M\${x - 2 * s} \${cy - 2 * s}l\${4 * s} \${4 * s}M\${x + 2 * s} \${cy - 2 * s}l\${-4 * s} \${4 * s}\`, 1.5), O = x => \`<circle cx="\${x}" cy="\${cy}" r="\${2 * s}" fill="\${k}"/><rect x="\${x - 3 * s}" y="\${cy - 3.2 * s}" width="\${6 * s}" height="\${2.2 * s}" fill="\${k}"/>\`;
    const patch = \`<ellipse cx="\${cx}" cy="\${cy + 1.4 * s}" rx="\${(s > .82 ? 8.6 : 6.8) * s}" ry="\${(s > .82 ? 6.6 : 5.2) * s}" fill="#fff"/>\`;
    const eyes = v === 0 ? X(cx - e) + X(cx + e) : v === 1 ? X(cx - e) + O(cx + e) : v === 2 ? L(\`M\${cx - e - 2.4 * s} \${cy - 2.4 * s}l\${4.6 * s} \${2 * s}M\${cx + e + 2.4 * s} \${cy - 2.4 * s}l\${-4.6 * s} \${2 * s}\`, 1.7) + \`<circle cx="\${cx - e + .3 * s}" cy="\${cy + .9 * s}" r="\${1.2 * s}" fill="\${k}"/><circle cx="\${cx + e - .3 * s}" cy="\${cy + .9 * s}" r="\${1.2 * s}" fill="\${k}"/>\` : O(cx - e) + O(cx + e);
    const st = L(\`M\${cx - 4 * s} \${cy + 4.6 * s}H\${cx + 4 * s}\`, 1.3) + [-3, -1, 1, 3].map(i => L(\`M\${cx + i * s} \${cy + 3.3 * s}v\${2.7 * s}\`, 1)).join('');
    const m = v === 0 ? st : v === 1 ? L(\`M\${cx - 3 * s} \${cy + 4 * s}H\${cx + 3 * s}\`, 1.3) + \`<path d="M\${cx + .2 * s} \${cy + 4 * s}h\${2.4 * s}v\${3 * s}h\${-2.4 * s}Z" fill="${J}" stroke="\${k}" stroke-width="\${.8 * s}"/>\` : v === 2 ? \`<path d="M\${cx - 3 * s} \${cy + 3.6 * s}h\${6 * s}l\${-1.2 * s} \${2.4 * s}h\${-3.6 * s}Z" fill="\${k}"/><path d="M\${cx - 2 * s} \${cy + 3.6 * s}l\${.8 * s} \${1.7 * s}l\${.8 * s} \${-1.7 * s}Z" fill="#fff"/>\` : L(\`M\${cx - 3 * s} \${cy + 5 * s}l\${1.5 * s} \${-1.4 * s}l\${1.5 * s} \${1.4 * s}l\${1.5 * s} \${-1.4 * s}l\${1.5 * s} \${1.4 * s}\`, 1.3);
    return patch + eyes + m;
  `),
  };
};
export default make(pair);
