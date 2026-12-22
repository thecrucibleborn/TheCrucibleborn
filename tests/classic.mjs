// Every test starts on a device that has picked CLASSIC, so the older ones see the apps they were written for. run.sh
// loads this before each test: node --import ./tests/classic.mjs tests/test50.mjs. A test about the look a new device
// starts with sets process.env.START_LOOK to 1 before it opens a browser context.
import { createRequire } from 'node:module';
const { chromium } = createRequire('/opt/npm-tools/node_modules/')('playwright'), launch = chromium.launch.bind(chromium);
chromium.launch = async (...a) => {
  const b = await launch(...a), make = b.newContext.bind(b);
  b.newContext = async o => {
    const c = await make(o);
    // Some tests clear the storage when they start, so a device with nothing saved answers CLASSIC instead.
    if (!process.env.START_LOOK) await c.addInitScript(() => { const get = Storage.prototype.getItem; Storage.prototype.getItem = function (k) { const v = get.call(this, k); return v === null && k === 'crucibleborn-skin' ? '{"look":"","icons":"","fit":0}' : v; }; });
    return c;
  };
  b.newPage = async o => (await b.newContext(o)).newPage();
  return b;
};
