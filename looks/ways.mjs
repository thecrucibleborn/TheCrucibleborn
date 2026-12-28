// Color ways: every look comes in three, and YOUTOPIA in four. The first is the look as it's written in its own file. The
// others are made here by moving its colors. A color keeps how light it is and only turns to another hue, so words stay as easy to read.
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
import { PNGS, pale as boxes } from './kit.mjs';
const sharp = createRequire('/opt/npm-tools/node_modules/')('sharp'), here = path.dirname(new URL(import.meta.url).pathname);
/* ---- colors as lightness, strength and hue (OKLCH) ---- */
const lin = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, gam = v => Math.round(255 * (v <= .0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - .055));
export const toLCH = ([r, g, b]) => { r = lin(r); g = lin(g); b = lin(b); const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b), L = .2104542553 * l + .793617785 * m - .0040720468 * s, A = 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, B = .0259040371 * l + .7827717662 * m - .808675766 * s; return [L, Math.hypot(A, B), (Math.atan2(B, A) * 180 / Math.PI + 360) % 360]; };
export const toRGB = (L, C, H) => {
  const f = c => { const a = c * Math.cos(H * Math.PI / 180), b = c * Math.sin(H * Math.PI / 180), l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3; return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s]; }, bad = v => v.some(x => x < -.0005 || x > 1.0005);
  let v = f(C); if (bad(v)) { let lo = 0, hi = C; for (let i = 0; i < 18; i++) { const c = (lo + hi) / 2; if (bad(f(c))) hi = c; else lo = c; } v = f(lo); }
  return v.map(x => gam(Math.min(1, Math.max(0, x))));
};
export const hexOf = a => '#' + a.map(v => v.toString(16).padStart(2, '0')).join(''), rgbOf = h => ((h = h.replace(/^(#|%23)/, '')), h.length === 3 ? [...h].map(x => x + x).join('') : h).match(/../g).map(x => parseInt(x, 16));
/* ---- turning colors ---- */
// Saved, saving, stuck, off and warnings mean the same thing everywhere, so they never change.
const FIXED = new Set(['#d9304f', '#ffd7d7', '#ff5a5a', '#c22a30', '#ffd42e', '#57c785', '#10241a', '#cfd3dc']);
// rules: [from hue, to hue, the middle it turns to, strength x, spread x, light +, only if this is true of (L, C)]. exact: colors picked by hand.
export const turner = (rules, exact = {}) => { const memo = {}; return h => {
  h = h.toLowerCase(); if (h.length === 4) h = '#' + [...h.slice(1)].map(c => c + c).join('');
  if (exact[h]) return exact[h]; if (FIXED.has(h)) return h; if (memo[h]) return memo[h];
  const [L, C, H] = toLCH(rgbOf(h)); let o = h;
  if (C > .008) for (const [a, b, to, k = 1, sp = 1, up = 0, only] of rules) { const w = a > b, inside = w ? H >= a || H < b : H >= a && H < b; if (!inside || (only && !only(L, C))) continue; const mid = w ? ((a + b + 360) / 2) % 360 : (a + b) / 2, d = ((H - mid + 540) % 360) - 180; o = hexOf(toRGB(Math.min(1, L + up), C * k, (to + d * sp + 360) % 360)); break; }
  return memo[h] = o; }; };
const text = (s, turn) => s.replace(/(#|%23)([0-9a-fA-F]{6}|[0-9a-fA-F]{3})(?![0-9a-zA-Z_-])/g, (m, p, h, at) => (p === '#' && h.length === 3 && !/[:,( "'=]/.test(s[at - 1] || ' ') ? m : p + turn('#' + h).slice(1))).replace(/rgba?\((\d+),\s*(\d+),\s*(\d+)/g, (m, r, g, b) => m.replace(/\d+,\s*\d+,\s*\d+/, rgbOf(turn(hexOf([+r, +g, +b]))).join(',')));
async function picture(d64, name, k, w) {
  const f = path.join(here, `img/${name}-${k}.png`); if (fs.existsSync(f)) return fs.readFileSync(f).toString('base64');
  if ((w.keep || []).includes(name)) return d64;
  const turn = (w.img || {})[name] || w.turn, { data, info } = await sharp(Buffer.from(d64, 'base64')).ensureAlpha().raw().toBuffer({ resolveWithObject: true }), seen = new Map();
  for (let i = 0; i < data.length; i += 4) { if (!data[i + 3]) continue; const key = data[i] << 16 | data[i + 1] << 8 | data[i + 2]; let c = seen.get(key); if (!c) seen.set(key, c = rgbOf(turn(hexOf([data[i], data[i + 1], data[i + 2]])))); data[i] = c[0]; data[i + 1] = c[1]; data[i + 2] = c[2]; }
  return (await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).png({ palette: seen.size < 250, compressionLevel: 9 }).toBuffer()).toString('base64');
}
// The same look in other colors. w: turn, the pictures to leave alone (keep), rules for one picture (img), more CSS at the end.
// A look that exports make() can be turned from another version of itself, named in base.
export async function recolor(look, k, w) {
  const fonts = [], pics = new Map(); let css = look.css.replace(/url\(data:font[^)]*\)/g, m => `@@F${fonts.push(m) - 1}@@`);
  for (const [, d] of css.matchAll(/url\(data:image\/png;base64,([^)]+)\)/g)) if (!pics.has(d)) pics.set(d, await picture(d, PNGS.get(d), k, w));
  const list = [...pics.values()], keys = [...pics.keys()]; css = css.replace(/url\(data:image\/png;base64,([^)]+)\)/g, (m, d) => `@@P${keys.indexOf(d)}@@`);
  css = (text(css, w.turn) + (w.css || '')).replace(/@@P(\d+)@@/g, (m, i) => `url(data:image/png;base64,${list[i]})`).replace(/@@F(\d+)@@/g, (m, i) => fonts[i]);
  const walk = v => (typeof v === 'string' ? text(v, w.turn) : Array.isArray(v) ? v.map(walk) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([a, b]) => [a, walk(b)])) : v);
  return { ...look, bar: w.turn(look.bar), css, cfg: walk(look.cfg), face: look.face && text(look.face.toString(), w.turn) };
}
// An icon set in another pair of inks. The packed ones hold three colors: white and RISA's first two inks.
export async function inks(set, [I, J]) {
  const to = { '#8a1450': rgbOf(I), '#7fe0c0': rgbOf(J) }, out = {};
  for (const k in set) { const { data, info } = await sharp(Buffer.from(set[k].split(',')[1], 'base64')).ensureAlpha().raw().toBuffer({ resolveWithObject: true }); for (let i = 0; i < data.length; i += 4) { const c = data[i + 3] && to[hexOf([data[i], data[i + 1], data[i + 2]])]; if (c) { data[i] = c[0]; data[i + 1] = c[1]; data[i + 2] = c[2]; } } out[k] = 'data:image/png;base64,' + (await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).png({ palette: true, compressionLevel: 9 }).toBuffer()).toString('base64'); }
  return out;
}
/* ---- the ways ---- */
// Two for every look, and three for YOUTOPIA, after its own colors. first is what those are called next to them.
const plain = h => h, dark = (L, C) => L < .62, pale = (L, C) => L >= .62;
const swap = (from, to) => { const m = {}; from.forEach((f, i) => { m[f] = to[i]; }); return m; };
export const WAYS = {
  // Paper and ink trade places, or the paper turns pink. Her pages and her marks keep their own colors.
  a: { first: 'Black ink', more: [
    { name: 'Negative', turn: turner([], swap(['#000000', '#ffffff', '#333333'], ['#ffffff', '#000000', '#cfcfcf'])), css: `
${boxes()}{background-color:#000!important;color:#fff}
.chip,.sic,.edgroup,.edbox,.lgrp h5,.rrpanel{background:#000!important}.chip,.sic{border-color:var(--c)!important}.chip.on{background:var(--c)!important;color:#000!important}
.tile,.tile.fixed .lab,.tile .side,.outkey button i,.mksign,.sdot,.sbadge,.ibadge{color:#000!important}.tile .num,.tile .pctg{color:#fff!important}.tile.story:not(.hasart) .num{color:#000!important}.tile.sel .pctg,.tile.sel .pctg *{color:#000!important}.turnstar svg [fill]{stroke:#fff}
.twirl,.ctwirl,details:is(.mini,.tpl)>summary::after,.sechead::after{background-color:#fff!important}.twirl,.ctwirl{color:#000!important}.keychip.on::before{filter:invert(1)}.backdrop{background:rgba(0,0,0,.74)!important}
.tilekey .kpn,.skins button:not(.on),.pg .dots i:not(.on),.pldots i:not(.on),.tilekey .kdots i:not(.on){background-color:#000!important}:is(.pg .dots,.pldots,.tilekey .kdots) i.part{background:linear-gradient(90deg,#fff 50%,#000 50%)!important}:is(.pg .dots,.pldots) i.na{background:linear-gradient(135deg,#000 40%,#fff 40% 60%,#000 60%)!important}
:is(.srow,.check).on .box,.kbang,.verdemo,.act.warn,.btn.warn,html[data-skin] :is(#top,.fxsugg .chipbtn,.typechips button,.mascotpick button,.lbtn,.edrrbtn,.statbtn.keychip,.skins button,.pgchip).on,html[data-skin] :is(#top,.statbtn,.tbtn).warn{color:#000!important}
` },
    { name: 'Pink paper', turn: turner([], swap(['#ffffff'], ['#ffdbe6'])), css: `
${boxes()}{background-color:#ffdbe6!important}
.pctdemo{color:#655b75!important}
` } ] },
  c: { first: 'Yellow highlighter', more: [
    { name: 'Pink highlighter', turn: turner([[88, 102, 352, .8, 1, -.06], [20, 34, 165, .9, 1, .02, (L, C) => L > .75], [118, 130, 97, 1.4], [60, 75, 300, .8]]), keep: ['tape', 'tape2'] },
    { name: 'Green highlighter', turn: turner([[88, 102, 126, 1.25, 1, -.01], [20, 34, 62, 1.35, 1, .01, (L, C) => L > .75], [118, 130, 352, .9], [60, 75, 97, 1.3]]), keep: ['tape', 'tape2'] }] },
  g: { first: 'Strawberry', more: [
    { name: 'Grape', turn: turner([[262, 286, 235, .8, 1, 0, pale], [333, 8, 300, 1, .5], [286, 330, 178, .9, .4, .01, pale], [98, 112, 350, .8, 1, -.05], [190, 225, 100, 1, .5, .02]]) },
    { name: 'Lemonade', turn: turner([[333, 8, 93, 1.75, .4, .055], [286, 330, 352, .8, .4, .01, pale], [286, 330, 340, .8, .5, 0, dark], [98, 112, 205, .9, 1, -.05], [190, 225, 140, .9, .5]], { '#ff66aa': '#ffc933', '#e23a8e': '#d9468c', '#cc3399': '#e0559b', '#cc3366': '#d99a1c' }), css: ':is(.srow,.check).on .box,.pst .ok{color:var(--ink)!important}' }] },
  g2: { first: 'Midnight', more: [
    { name: 'Deep sea', turn: turner([[262, 312, 205, .62, .5], [315, 335, 165, .8, .6, .01]]), keep: ['starlace'] },
    { name: 'Baby blue', turn: turner([[262, 312, 258, 1, .4]], { '#37278a': '#a3d2f7', '#46359f': '#b8defa', '#291c6e': '#24477f', '#5b4f96': '#5f86c4', '#b9aef2': '#ffffff' }), keep: ['starlace'], img: { nightflat: turner([], { '#291c6e': '#5a8edb', '#b9aef2': '#ffffff' }) }, css: '#ed .edname{color:#fff!important}' }] },
  // Times of day. The skies and the city are drawn again for each one, and the picture's name ends in -2 or -3. Sunset and Night
  // come from YOUTOPIA's green boxes (base), so the pink ones Zach picked for Noon leave them alone. Cotton Candy is Noon in a pink field.
  g3: { first: 'Noon', more: [
    { name: 'Sunset', base: 'green', turn: turner([[112, 156, 20, .72, .5, 0, dark], [112, 156, 48, .8, .6, 0, pale], [230, 255, 20, 1, .5, -.02, (L, C) => C > .07], [85, 111, 82, 1, .8]], { '#fffef6': '#ffe9c8', '#7cc442': '#839657', '#6cc03e': '#6d8552', '#a4e06a': '#9ba65c', '#9be05c': '#a8a65e', '#ffe9a6': '#ff9a6c', '#699fe1': '#6f5cc0', '#87c561': '#6d8552' }) },
    { name: 'Night', base: 'green', turn: turner([[112, 156, 276, .85, .4, 0, dark], [112, 156, 280, .5, .5, 0, pale], [230, 255, 272, 1.15, .5, -.34, (L, C) => C > .07]], { '#fffef6': '#b2bdf2', '#7cc442': '#346462', '#6cc03e': '#2c575a', '#a4e06a': '#3f7a74', '#9be05c': '#3f7a74', '#ffe9a6': '#1a2258', '#699fe1': '#151b4c', '#87c561': '#254a50' }), css: '#hdr .csep{color:#dfe4ff!important}' },
    { name: 'Cotton Candy', turn: turner([], { '#79c257': '#eaa0d8', '#9be05c': '#ffc2ea', '#6cc03e': '#f29ad6', '#87c561': '#e597cb' }) }] },
  g4: { first: 'Aqua', more: [
    { name: 'Strawberry', turn: turner([[195, 240, 354, 2.1, .6, 0, (L, C) => L < .7 && L > .5], [195, 240, 352, 1.45, .6], [335, 360, 208, .8, .5, -.07, (L, C) => L < .66], [335, 360, 208, .75, .5, .04], [0, 5, 208, .75, .5]]) },
    { name: 'Lime', turn: turner([[195, 240, 130, 1.5, .5, .01], [160, 180, 215, 1, .5]]) }] },
  h: { first: 'Spring', more: [
    { name: 'Fall', turn: turner([[266, 283, 14, .85, .5]]) },
    { name: 'Winter', turn: turner([[266, 283, 172, .55, .5, -.06, (L, C) => L > .4 && L < .7], [266, 283, 172, .55, .5]]) }] },
  i: { first: 'Night', more: [
    { name: 'Sunrise', turn: turner([[262, 278, 312, 1.05, .5], [110, 135, 84, .95, .4, -.02], [165, 175, 30, .9, 1, .0]]) },
    { name: 'Day', turn: turner([[262, 278, 255, 1.1, .5], [110, 135, 215, .75, .4, -.04]]) }] }
};
export const PAIRS = [['Mint and burgundy'], ['Lemon and violet', ['#47288c', '#ffe04d']], ['Bubblegum and pine', ['#1d4d3d', '#ffa3c8']]];
