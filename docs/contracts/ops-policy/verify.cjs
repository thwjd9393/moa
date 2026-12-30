const assert = require('node:assert/strict')
const logic = require('json-logic-js')
const seed = require('./seed.json')

function validate_versions(parents, versions, key, foreign_key) {
  assert.equal(new Set(parents.map(p => p[key])).size, parents.length)
  assert.equal(versions.length, parents.length)
  for (const p of parents) {
    assert.equal(versions.filter(v => v[foreign_key] === p[key] &&
      v.version === p.current_version).length, 1, String(p[key]))
  }
}

validate_versions(seed.legal_policies, seed.legal_policy_versions, 'id', 'legal_policy_id')
validate_versions(seed.channel_specs, seed.channel_spec_versions, 'spec_channel', 'spec_channel')
assert.equal(seed.legal_policies.length, 13)
for (const p of seed.legal_policies) {
  assert.equal(p.status, 'inactive')
  assert.ok(Number.isInteger(p.id) && p.id >= 90001 && p.id <= 90013)
}
for (const v of seed.legal_policy_versions) {
  assert.equal(v.on_violation, 'block')
  assert.equal(new URL(v.source_url).protocol, 'https:')
  assert.ok(v.values.citation.trim())
}

const items = seed.channel_spec_versions.flatMap(v => v.items)
const by_id = new Map(items.map(item => [item.item_id, item]))
assert.equal(by_id.size, 6)
assert.equal(items.length, by_id.size)
for (const item of items) {
  assert.ok(['verified', 'needs_check'].includes(item.verify_state))
  if (item.verify_state === 'verified') assert.equal(new URL(item.source_url).protocol, 'https:')
}

for (const [id, count] of [['RULE-016', 9], ['RULE-043', 23]]) {
  const rule = require('./' + id + '.json')
  assert.equal(rule.rule_id, id)
  assert.equal(rule.rows.at(-1).when, true)
  assert.equal(rule.test_cases.length, count)
  const hits = new Set()
  const covered = new Set()
  for (const [index, test] of rule.test_cases.entries()) {
    if (test.item_id) {
      const item = by_id.get(test.item_id)
      assert.ok(item)
      covered.add(test.item_id)
      for (const key of ['required', 'verify_state']) assert.equal(test.input[key], item[key])
      for (const key of ['min', 'max']) assert.equal(test.input[key], item.value[key])
      assert.equal(test.input.advisory, item.value.advisory ?? false)
    }
    const row = rule.rows.find(r => logic.apply(r.when, test.input))
    assert.equal(row.result, test.expected, id + ' case ' + (index + 1))
    hits.add(row.row_id)
  }
  if (id === 'RULE-043') assert.equal(covered.size, items.length)
  assert.equal(hits.size, rule.rows.length)
  console.log(id, count, 'cases passed, rows covered:', hits.size)
}
