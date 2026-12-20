import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
test('all local assets referenced in markup exist',()=>{for(const [,src] of html.matchAll(/(?:src|href)="([^"]+)"/g)){if(src.startsWith('assets/'))assert.ok(fs.existsSync(new URL('../'+src,import.meta.url)),src);}});
test('catalogue remains exactly seven official designs and contains order links',()=>{assert.equal((html.match(/class="specimen"/g)||[]).length,7);for(const slug of ['foreshore','halfmile','ninth-meridian','cullet','mode','pencil-sketch','orbit-timeline'])assert.ok(html.includes('design='+slug+'#pesan'));});
test('four demonstrations and three real projects, with explicit order bridge',()=>{assert.equal((html.match(/class="exhibit" id=/g)||[]).length,4);assert.ok(html.includes('nalarhakim.com'));assert.ok(html.includes('assyababpesantren-multimedia.vercel.app'));assert.ok(html.includes('lazarus-ethereal-scent.vercel.app'));assert.ok(html.includes('layanan.html#pesan'));});
test('showroom leads to seven directions then one minimal live strip',()=>{
 const sections=[...html.matchAll(/<section id="([^"]+)"/g)].map(m=>m[1]);
 assert.deepEqual(sections.slice(0,4),['exhibits','directions','projects','price']);
 assert.equal(html.match(/class="ticker"/g).length,1);
 assert.ok(html.includes('href="#directions">7 desain'));
});
