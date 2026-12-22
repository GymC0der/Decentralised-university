import { abi, evm } from "../scripts/compile.js";
import ganache from "ganache";
import { BrowserProvider, ContractFactory } from "ethers";
import assert from "node:assert/strict";
const chain = ganache.provider({ logging: { quiet: true } });
const p = new BrowserProvider(chain);
p.pollingInterval = 50;
const admin = await p.getSigner(),
  s = await p.getSigner(1);
const c = await new ContractFactory(abi, evm.bytecode.object, admin).deploy();
await c.waitForDeployment();
const user = c.connect(s),
  id = await c.credentialId(s.address, 1);
await assert.rejects(user.enroll.staticCall(4));
await assert.rejects(c.issue.staticCall(s.address, 1));
await (await user.enroll(1)).wait();
await assert.rejects(user.enroll.staticCall(1));
await assert.rejects(user.issue.staticCall(s.address, 1));
await (await c.issue(s.address, 1)).wait();
assert.equal((await c.awards(id)).student, s.address);
await assert.rejects(c.issue.staticCall(s.address, 1));
await assert.rejects(user.revoke.staticCall(id));
await (await c.revoke(id)).wait();
assert.equal((await c.awards(id)).revoked, true);
await assert.rejects(c.revoke.staticCall(id));
console.log("Registry lifecycle and permission checks passed");
await chain.disconnect();
