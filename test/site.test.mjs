// npm test -> run it before publishing. It checks the pages as they are built, and the opening-hours rules. No internet needed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { pages, SITE } from '../src/layout.mjs';
import { closedDays, doorText } from '../src/hours.js';

const root = new URL('../src', import.meta.url), list = pages(), redirects = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8')).redirects;
const at = s => Date.parse(`${s}+03:00`); // Addis Ababa time

test('every picture on every page exists', () => {
  for (const p of list) for (const [, src] of p.html.replaceAll(SITE, '').matchAll(/["'(](\/img\/[^"')\s]+)/g)) assert.ok(existsSync(new URL(`${root}${src}`)), `${p.path}: ${src} is missing`);
});

test('every link between pages leads somewhere', () => {
  const paths = new Map(list.map(p => [p.path, p.html]));
  for (const p of list) for (const [, href] of p.html.matchAll(/<a [^>]*href="(\/[^"]*|#[^"]*)"/g)) {
    const [path, id] = href.split('#'), page = paths.get(path || p.path);
    assert.ok(page, `${p.path}: no page for ${href}`);
    if (id && !['gym-only', 'gym-plus'].includes(id)) assert.ok(page.includes(`id="${id}"`), `${p.path}: ${href} has no matching section`); // those two only choose a plan
  }
  for (const r of redirects) assert.ok(paths.has(r.destination.split('#')[0]), `old address ${r.source} leads nowhere`);
});

test('one WhatsApp number everywhere, always with a message', () => {
  const links = list.flatMap(p => [...p.html.matchAll(/https:\/\/wa\.me\/(\d+)(\?text=\w)?/g)]);
  assert.ok(links.length); assert.equal(new Set(links.map(m => m[1])).size, 1); assert.ok(links.every(m => m[2]));
});

test('TeamUp decides the closed days', () => {
  const week = ['2027-01-04', '2027-01-05', '2027-01-06', '2027-01-08', '2027-01-09'].map(d => at(`${d}T07:00`)), shut = closedDays(week); // no classes on Thursday 7
  assert.equal(shut.size, 1);
  assert.match(doorText(at('2027-01-05T10:00'), shut), /Open now until 8PM\..*closed on Thursday 7 January/);
  assert.match(doorText(at('2027-01-06T21:00'), shut), /Doors open Friday at 6AM/);
  assert.match(doorText(at('2027-01-07T10:00'), shut), /^Closed today/);
  assert.match(doorText(at('2027-01-09T13:00')), /Doors open Monday at 6AM/); // Saturday closes at 12PM, Sunday is closed
});
