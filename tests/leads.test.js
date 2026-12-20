const { test } = require('node:test');
const assert = require('node:assert/strict');
const { loadWorkflow, code, items, run, nodes, gemini, dateOffset } = require('./n8n-runner');


const WF = loadWorkflow('lead-qualification.json');

async function clean(body) {
  const [cfg] = await run(code(WF, 'Config'));
  const $ = nodes({ 'Website Form': items([{ json: { body } }]), Config: items([cfg]) });
  const [out] = await run(code(WF, 'Clean & Spam Check'), { $ });
  return { cfg, lead: out.json };
}

test('a genuine enquiry is cleaned and not flagged as spam', async () => {
  const { lead } = await clean({ name: 'Tola Ade', email: 'Tola@Shop.NG', company: 'Tola Foods', budget: 'NGN 900,000', timeline: 'This month', message: 'We need a new website and Google ads' });
  assert.equal(lead.spam, false);
  assert.equal(lead.email, 'tola@shop.ng');
});

test('bots are caught before any AI cost', async () => {
  const { lead } = await clean({ name: 'x', email: 'bot@mailinator.com', message: 'http://a http://b http://c', website_url: 'spam' });
  assert.equal(lead.spam, true);
  assert.deepEqual(lead.spamReasons, ['honeypot filled', 'disposable email', 'too many links']);
});

test('a high AI score makes a Hot lead', async () => {
  const { cfg, lead } = await clean({ name: 'Tola Ade', email: 'tola@shop.ng', message: 'Website and ads this month' });
  const $ = nodes({ Config: items([cfg]), 'Clean & Spam Check': items([{ json: lead }]) });
  const [out] = await run(code(WF, 'Parse or Fallback'), { $, $json: gemini({ score: 82, tier: 'Warm', reason: 'Clear need', service: 'Website', nextStep: 'Call', reply: 'Hi' }).json });
  assert.equal(out.json.score, 82);
  assert.equal(out.json.tier, 'Hot');
});

test('if the AI fails, the lead is kept for a human instead of lost', async () => {
  const { cfg, lead } = await clean({ name: 'Tola Ade', email: 'tola@shop.ng', message: 'Website' });
  const $ = nodes({ Config: items([cfg]), 'Clean & Spam Check': items([{ json: lead }]) });
  const [out] = await run(code(WF, 'Parse or Fallback'), { $, $json: { error: 'timeout' } });
  assert.equal(out.json.tier, 'Needs review');
});
