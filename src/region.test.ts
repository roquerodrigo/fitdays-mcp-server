import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { parseRegion } from './region.js';

describe('parseRegion', () => {
  it('accepts the regions FitDays has', () => {
    assert.deepEqual(
      ['cn', 'eu', 'us'].map((region) => parseRegion(region)),
      ['cn', 'eu', 'us'],
    );
  });

  it('defaults to us when the variable is missing or empty', () => {
    assert.equal(parseRegion(undefined), 'us');
    assert.equal(parseRegion(''), 'us');
  });

  it('names the valid regions when the value is another one', () => {
    assert.throws(() => parseRegion('br'), /FITDAYS_REGION must be cn, eu or us, not "br"/);
  });
});
