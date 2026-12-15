/**
 * 部署區設定自我檢查:npm test
 *   - 下游後端 port 範圍 51200–51500(BACKEND-GUIDE.md §3)
 */
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { GATEWAY_PORT_RANGE, isGatewayPort } from '../src/env.js';

describe('isGatewayPort(BACKEND-GUIDE.md §3)', () => {
  it('範圍 51200–51500,含兩端', () => {
    assert.equal(GATEWAY_PORT_RANGE, '51200–51500');
    assert.equal(isGatewayPort(51200), true);
    assert.equal(isGatewayPort(51500), true);
    assert.equal(isGatewayPort(51199), false);
    assert.equal(isGatewayPort(51501), false);
    assert.equal(isGatewayPort(51210.5), false);
  });
});
