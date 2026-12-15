import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const css = readFileSync(new URL('../src/imagery.css', import.meta.url), 'utf8');

// Check the space reserved by the short landscape rules without a DOM.
// Allow two toolbar rows and a three-line save warning at the narrowest size.
test('short landscape review reserves space for the image and comparison controls', () => {
  const layout = css.match(/@media \(min-width:(\d+)px\) and \(max-width:(\d+)px\) and \(max-height:(\d+)px\) \{([^@]+)\}/);
  assert.ok(layout);
  const [, minWidth, maxWidth, maxHeight, rules] = layout;
  const grid = rules.match(/grid-template:(\d+)px minmax\(0,1fr\) \/ minmax\(0,1fr\) (\d+)%/);
  assert.ok(grid);
  assert.match(rules,/\.im-panel \{height:auto/);
  assert.match(rules,/\.im-picker [^}]*max-width:calc\(50% - 28px\)/);
  const compact = css.match(/@container \(max-width:(\d+)px\) \{\s*\.wf-imagery \.im-tools \[data-reset\] svg,[^@]+/);
  assert.match(compact[0],/\[data-compare\] svg \{display:none\}/);
  const shortPhones = Array.from({length:40}, (_, i) => [500+i,320]);
  for (const [width,height] of [...shortPhones,[568,320],[667,375],[812,375]]) {
    assert.ok(width>=minWidth && width<=maxWidth && height<=maxHeight);
    const available = width * (1 - grid[2]/100);
    // The compact row omits two icons but keeps the Fit and Compare labels.
    const zoomRow = 24 + 6 + 2*38 + 54 + 44 + 8 + 82 + (available<=compact[1] ? 0 : 54);
    const toneRow = 24 + 2*116 + 2*8 + 38;
    assert.ok(available >= Math.max(zoomRow,toneRow), 'both toolbar rows fit at ' + width);
    const tools = 44 + 8 + 46 + 13;
    const warning = 12 + 3 * 13 * 1.4;
    assert.ok(height - grid[1] - tools - warning >= 90, 'visible photo at ' + height);
  }
});
