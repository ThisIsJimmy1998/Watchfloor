import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdirSync, mkdtempSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {buildFingerprint} from '../build.mjs';

test('build IDs ignore checkout path, file creation order, non-source files and line endings', t => {
  const dir = mkdtempSync(join(tmpdir(),'watchfloor-id-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const a = join(dir,'first'), b = join(dir,'staged copy');
  for (const root of [a,b]) mkdirSync(join(root,'ui'),{recursive:true});
  writeFileSync(join(a,'main.js'),'start();\n');
  writeFileSync(join(a,'ui/theme.css'),'body {\n  color: teal;\n}\n');
  writeFileSync(join(b,'ui/theme.css'),'body {\r\n  color: teal;\r\n}\r\n');
  writeFileSync(join(b,'extra.md'),'Ignored');
  writeFileSync(join(b,'main.js'),'start();\r\n');
  const id = buildFingerprint(a);
  assert.match(id,/^[0-9A-F]{8}$/);
  assert.equal(buildFingerprint(a),id);
  assert.equal(buildFingerprint(b),id);
  writeFileSync(join(a,'main.js'),'restart();\n');
  writeFileSync(join(b,'ui/theme.css'),'body {}\n');
  assert.notEqual(buildFingerprint(a),id);
  assert.notEqual(buildFingerprint(b),id);
});
