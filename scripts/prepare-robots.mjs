// Offline review only. Reads a captured response from stdin and writes a proposal
// to stdout. Never contact Cloudflare or alter the deployed or source files.
import { readFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';

const normalize = text => text.replaceAll('\r\n', '\n').trimEnd();
const owner = normalize(readFileSync('public/robots.txt', 'utf8'));
const live = normalize(readFileSync(0, 'utf8'));
const begin = '# BEGIN Cloudflare Managed content';
const end = '# END Cloudflare Managed Content';
const block = /(?:^|\n\n)User-agent: Google-Extended\nDisallow: \/(?=\n\n)/g;
const agents = /^User-agent:\s*Google-Extended\s*$/gim;

assert.equal(live.split(begin).length, 2, 'Expected one managed block');
assert.equal(live.split(end).length, 2, 'Expected one managed block terminator');
const [before, after] = live.split(end);
assert.equal(after.trim(), owner, 'Origin rules changed. Review the current policy first.');
assert.match(owner, /^User-agent: Google-Extended\nAllow: \/\nContent-Signal: ai-input=yes, ai-train=yes$/m);
assert.equal(live.match(agents)?.length, 2, 'Unexpected number of Google-Extended groups');
const [notice, managed] = before.split(begin);
assert.equal(managed.match(block)?.length, 1, 'Expected an isolated Google-Extended group');
const preserved = managed.replace(block, '').trim();
const proposal = [notice.trim(), '# Preserved crawler directives from the reviewed policy', preserved, owner]
  .filter(Boolean).join('\n\n');
assert.equal(proposal.match(agents)?.length, 1);
process.stdout.write(proposal + '\n');
