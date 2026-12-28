import { png, font, galm, kit, pale, TITLES, ON, TOP, PANELS, MAINB, QUIET, half } from './kit.mjs';
// H. A 90s JRPG: banded blue windows with a white line, a tile map for a floor, a pencil for a cursor, and her tools as the party.
const D = '#0b0b2c', W = '#ffffff', GO = '#ffe35c', LV = '#c9cdfa', px = 'image-rendering:pixelated;';
const mx = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
const win = (a, b, n = 8) => `linear-gradient(180deg,${Array.from({ length: n }, (_, i) => `${mx(a, b, i / (n - 1))} ${i * 100 / n}% ${(i + 1) * 100 / n}%`).join(',')})`;
const BL = win('#5f69da', '#1a1b62'), LT = win('#6069de', '#343a9e', 5), DK = '#22246e', GD = win('#fff6a8', '#f0a832', 4);
const G = [['#2f7fb8', '#12386a'], ['#2f8f4c', '#0f4a2c'], ['#8a52c4', '#3a1a74'], ['#a87422', '#5a3410'], ['#b84c78', '#6a1c44']].map(([a, b]) => win(a, b));
const S = [['#4aa0dc', '#1b558c'], ['#b3861a', '#74490a'], ['#dc6a96', '#8e2f5c'], ['#8a78e8', '#43329a'], ['#7e88ac', '#424a6c'], ['#3fb896', '#17684f'], ['#c8743a', '#74360f']].map(([a, b]) => win(a, b, 4));
const t = { ink: W, ink2: LV, paper: DK, line: W, hot: GO, pale: LT, pick: GO, on: [GO, D], warn: ['#7c1f48', W, W], head: '"GalB"', body: '"Gal"', headCss: 'font-weight:700!important;letter-spacing:-.02em;', g: G, s: S, thumb: GO, thumbB: `2px solid ${D}`, thumbW: 16, track: D, trackB: `2px solid ${LV}`, trackH: 10, onBg: '#46c04a', onInk: D, onKnob: W, offBg: DK, offInk: LV, offKnob: LV, ring: W, band: false, heart: '#ff7fb8', twirl: GO, bgc: '#74bd55', bgi: png('map'), bgs: '640px 640px', bgx: px, pageLine: D };
const frame = `border:2px solid ${W}!important;box-shadow:inset 0 0 0 2px #6a70c8,0 0 0 2px ${D}!important;`, cur = `content:"";flex:none;width:26px;height:14px;background:${png('pencur')} 50%/contain no-repeat;${px}`;
export default {
  bar: '#5f69da', icons: 'party',
  css: galm('Gal', 'galmuri-400') + galm('Gal', 'galmuri-700', 700) + galm('GalB', 'galmuri-700', 700) + galm('GalC', 'galmuri-cond') + font('Jac', 'jacquard-24') + kit(t) + `
${pale()}{background-color:${DK}!important;color:${W}}
body,button,input,select,textarea{-webkit-font-smoothing:none;font-weight:400;letter-spacing:-.02em}body{text-shadow:1.5px 1.5px 0 ${D};color:${W}}
${TITLES}{color:${W}}
#hdr,#ed .edtop{background:${BL}!important;border:0!important;border-bottom:3px solid ${W}!important;box-shadow:0 3px 0 ${D}!important}
#hdr .htitle b{font-family:"Jac"!important;font-weight:400!important;font-size:34px!important;line-height:.82;letter-spacing:.01em;color:${GO}!important;text-shadow:2px 2px 0 ${D},-1px 0 0 ${D},0 -1px 0 ${D}}#hdr .htitle{font-size:25px;color:${W}!important}#hdr .htitle small{font-family:"Gal"!important;font-weight:400;font-size:12.5px;color:${LV}!important}#ed .edtitle{font-size:19px;color:${GO}!important}#ed .edname{color:${LV}!important}
${TOP}{background:transparent!important;border-color:transparent!important;color:${W}!important;font-weight:700!important;font-size:13.5px!important;letter-spacing:-.04em}
#hdr .laypick,#hdr .issuepick,#ed .verpick,#hdr .crumb.here{background:${DK}!important;border:2px solid ${LV}!important}#hdr .issuepick option{color:${D}}.statbtn{background:${BL}!important;${frame}}
.status>span{background:${BL}!important;${frame}color:${W}}
#hdr .tbtn:disabled{opacity:.4}#hdr .hrow{gap:7px}#hdr .tools{gap:3px}#hdr .tbtn,#hdr .hlink{white-space:nowrap}#hdr .tools .tbtn:not(.icon){padding-left:6px;padding-right:6px}#hdr .laypick{min-width:max-content}
.zoomctl button{background:${DK}!important;border:2px solid ${LV}!important;color:${W}!important}
#hdr .sendbtn{position:relative;background:${GD}!important;color:${D}!important;text-shadow:none;border:2px solid ${W}!important;box-shadow:0 0 0 2px ${D}!important;margin:0 4px 0 18px}#hdr .sendbtn::before{${cur}position:absolute;right:calc(100% - 3px);top:50%;margin-top:-7px}
#hdr .sdot{background:${D}!important;color:${GO}!important;border:2px solid ${W}!important;text-shadow:none}
${ON}{background:${LT}!important;color:${GO}!important}
.seg,.heroseg,.tabs,.bartabs{background:${DK}!important;border:2px solid ${LV}!important;gap:0!important;padding:0!important}.seg button,.heroseg button,.bartab,.tabbtn{color:${W}!important}.seg button.on,.heroseg button.on{background:${GD}!important;color:${D}!important;text-shadow:none}
.bartab.on::before,.tabbtn.on::before,#nav .tab.on::before{${cur}margin-right:4px}#nav .tab{position:relative;color:${W}!important}#nav .tab.on::before{position:absolute;left:6px;top:50%;margin-top:-7px}
.barhead b{font-size:24px!important;line-height:1;color:${GO}!important}.barhead small{color:${LV}!important}.mkhead b{font-size:16px!important;color:${GO}!important}.sectitle,.card h3{font-size:21px!important;color:${GO}!important}.sh-head h3{font-size:25px!important;color:${GO}!important}.sh-head h3 small{font-family:"Gal"!important;font-weight:400!important;font-size:14px;color:${LV}!important}.pct-big{font-size:42px!important;color:${GO}!important;letter-spacing:-.04em;text-shadow:3px 3px 0 ${D}}.pct-big small{letter-spacing:0;text-shadow:1.5px 1.5px 0 ${D}}.ibadge{color:${D};text-shadow:none}.pgpct{font-size:23px!important;color:${GO}!important}.irow b,.ipct{font-size:18px!important}.stat b{font-size:23px!important;color:${GO}!important}
.lgrp h5,.edghead span,.edboxhead b{font-size:13.5px!important;color:${W}!important}
.edghead,.edboxhead{background:none!important;border-color:transparent!important;color:${W}!important}
.lgrp,.edgroup,.edbox,details.tpl.inpop{border:2px solid ${W}!important;box-shadow:0 0 0 2px ${D}!important}
${PANELS}{background:${BL}!important;border-color:${W}!important;color:${W}!important}
.card,.pcard,#bar .in,#sheet .panel,.hero{border:3px solid ${W}!important;box-shadow:inset 0 0 0 2px #6a70c8,0 0 0 3px ${D}!important}#bar .in{padding:9.5px 11.5px 11.5px}
.brow,.brow.open,.pgbar,.minibars{background:${DK}!important;border:2px solid ${LV}!important}
${QUIET}{background:${DK}!important;border:2px solid ${LV}!important;color:${W}!important;font-weight:400!important}#bar textarea,.field textarea,.field input,.field select,.addrow input,.stepper input{background:${D}!important;color:${W}!important;text-shadow:none}
.act:disabled,.edundo .tbtn:disabled,.lbtn:disabled{background-color:${DK}!important;color:#7f84d0!important;border-color:#7f84d0!important}
.lchip{border-style:dashed!important}
${MAINB}{background:${GD}!important;color:${D}!important;border:2px solid ${W}!important;box-shadow:0 0 0 2px ${D}!important;font-weight:700!important;text-shadow:none}
.act.warn,.btn.warn{background:${win('#e0608c', '#7c1f48', 4)}!important}
.edundo{background:transparent!important}.edside{background:${BL}!important;border-color:${W}!important;color:${W}!important}.rrpanel{background:${win('#2a9a68', '#0f4a33')}!important;border-color:${W}!important}.edgroup .edtool,.edbox .lbtn{background:${DK}!important;border:2px solid ${LV}!important;color:${W}!important}.edlaylist li{background:${DK}!important;border-color:${LV}!important;color:${W}!important}.edgroup .edtool.on{background:${LT}!important;color:${GO}!important;border-color:${GO}!important}.edzoom,.zoomctl{background:${BL}!important;${frame}opacity:1!important;color:${W}}
.outkey button{background:${DK}!important;border:2px solid ${LV}!important;color:${W}!important}.outkey button.on{background:${LT}!important;border-color:${GO}!important}.outkey button b{font-weight:700!important;font-size:13px;letter-spacing:-.05em}.outkey button.on b{color:${GO}}.outkey button small{color:${LV}!important}.mgrid .outkey button small{font-family:"GalC"!important;font-size:12px!important;letter-spacing:-.03em}
.mside,.mside .mlab,.srow small,.cnt,.muted,.hint,small{color:${LV}}
.open{background:none!important;border-color:transparent!important}
.tile{border:2px solid ${D}!important;text-shadow:none}.tile.story,.tile.fixed{box-shadow:0 0 0 2px ${W},0 0 0 4px ${D}!important}.tile.fixed{border:2px solid ${D}!important}.tile.fixed .lab,.tile.story:not(.hasart) .num{color:${D}!important}.tile.fixed .lab{font-weight:700}
.tile.hasart .num,.pg .num{background:${DK}!important;color:${W}!important;border:2px solid ${W}!important;box-shadow:0 0 0 2px ${D}!important;font-size:14px!important;line-height:1!important;padding:2px 4px 3px!important;min-width:0!important;top:-8px!important;left:-8px!important}
.tile .side,.sidedemo{color:${D}!important;border-color:${D}!important}.pg.arton .num{left:auto!important;right:-7px!important;top:-7px!important}.tile .pctg{background:${DK}!important;color:${GO}!important;font-weight:700}
.tile.marked{box-shadow:0 0 0 2px ${W},0 0 0 8px var(--mk),0 0 0 10px ${D}!important}.tile.marked.maybe{box-shadow:0 0 0 2px ${W},0 0 0 8px color-mix(in srgb,var(--mk) 42%,${W}),0 0 0 10px ${D}!important}
.tile.sel{outline:none!important;box-shadow:0 0 0 2px ${W},0 0 0 7px ${GO},0 0 0 9px ${D}!important}.tile.sel.marked{box-shadow:0 0 0 2px ${W},0 0 0 8px var(--mk),0 0 0 13px ${GO},0 0 0 15px ${D}!important}.tile.sel.marked.maybe{box-shadow:0 0 0 2px ${W},0 0 0 8px color-mix(in srgb,var(--mk) 42%,${W}),0 0 0 13px ${GO},0 0 0 15px ${D}!important}
.mksign,.outkey button i,.edmark i{border:2px solid ${W}!important}mark{color:${D}!important}
:is(.pg .dots,.tilekey .kdots,.dotdemo,.pldots) i{background:${D}!important;border-color:${W}!important}:is(.pg .dots,.tilekey .kdots,.dotdemo,.pldots) i.on{background:${GO}!important}:is(.pg .dots,.tilekey .kdots,.dotdemo,.pldots) i.part{background:linear-gradient(90deg,${GO} 50%,${D} 50%)!important}:is(.pg .dots,.tilekey .kdots,.dotdemo,.pldots) i.na{background:linear-gradient(135deg,${D} 40%,${W} 40% 60%,${D} 60%)!important}
.turnstar{filter:none!important;opacity:1!important}.turnstar svg{visibility:hidden}.turnstar{background:${png('goldstar')} center/78% no-repeat!important;${px}}.turnstar.gut{background-image:${png('hpheart')}!important}.turnstar:not(.on){filter:grayscale(1) brightness(1.5)!important;opacity:.75!important}
.bar{border:2px solid ${W}!important;background:${D}!important;box-shadow:0 0 0 2px ${D}!important}.bar .fill,.pgfill::before,.pbar i{background:linear-gradient(180deg,#e4ffae 0 24%,#86e04e 24% 58%,#3fa636 58%)!important;border-color:${D}!important}.bar .fill::after{display:none}.pbar{border:2px solid ${W}!important;background:${D}!important}
.chip{background:var(--c)!important;border:2px solid ${W}!important;color:${W}!important;font-size:12.6px!important;letter-spacing:-.06em;padding-left:6px!important;padding-right:6px!important}.sic{background:var(--c)!important;border:2px solid ${W}!important}.xrow,.pill,.secbadge,.srow,.stat,.icard{background:${DK}!important;border:2px solid ${LV}!important;color:${W}!important}.pill,.secbadge{border:0!important}.twirl{background:${GD}!important;border-color:${W}!important;color:${D}!important}
.srow.on{background:${DK}!important}.skins button{background:${DK}!important;border-color:${LV}!important;color:${W}!important}.box{background:${D}!important;border:2px solid ${LV}!important}${half('#46c04a', D)}:is(.srow,.check).on .box{background:#46c04a!important;color:${W}!important;border-color:${W}!important}
.fxbadge,.tabcount,.kfx{background:${GO}!important;color:${D}!important;border-color:${D}!important;text-shadow:none}
#nav{background:${BL}!important;border-top:3px solid ${W}!important;box-shadow:0 -3px 0 ${D}!important}.backdrop{background:rgba(11,11,44,.66)!important}
.edpage{box-shadow:0 0 0 3px ${W},0 0 0 6px ${D}!important}.syncdot,.sbadge{border-color:${W}!important}.sbadge{background:${DK}!important;color:${GO}!important}
.tg .track{border:2px solid ${W}!important}#mkart{border:3px solid ${W}!important}.over,.sh-head,.sethead,.setin,.fxtop span{color:${W}}
input::placeholder,textarea::placeholder{color:${LV}!important}
@media(max-width:700px){.mkhead b{font-size:14.5px!important}.outkey button b{letter-spacing:-.09em;font-size:12.4px}.mgrid .outkey button small{letter-spacing:-.07em}.bartab.on::before,.tabbtn.on::before,#nav .tab.on::before{display:none}.tabbtn{font-size:13px!important;letter-spacing:-.06em;padding:0 2px!important}#hdr .htitle b{font-size:30px!important}#hdr .sendbtn{margin-left:20px}}
`,
  cfg: { ink: D, inkOn: '#ffffff', cOn: { w: '#3c42a4' }, c: { w: '#ffffff', y: '#ffe35c', p: '#ff9cc8', b: '#8fd4ff', g: '#8fe07a', v: '#b8a8f0', o: '#ffb25c' }, sw: [3, 5], join: 'miter', cap: 'butt', pixel: 26, tile: ['#4aa0dc', '#4cb86a'], pxface: '' },
};
