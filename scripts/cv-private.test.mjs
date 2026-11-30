import { test } from 'node:test'
import assert from 'node:assert/strict'
import { applyPrivateContent } from './cv-private.mjs'

test('private CV content replaces only the selected career bullet without changing public data', () => {
  const publicCv = {
    experience: [
      { company: 'Example', bullets: ['Public summary', 'Keep this'] },
    ],
  }
  const result = applyPrivateContent(publicCv, {
    experienceBullets: [
      {
        company: 'Example',
        match: 'Public summary',
        replacement: 'Private career detail',
      },
    ],
  })
  assert.deepEqual(result.experience[0].bullets, [
    'Private career detail',
    'Keep this',
  ])
  assert.equal(publicCv.experience[0].bullets[0], 'Public summary')
})
test('invalid or stale private content fails without disclosing its values', () => {
  const publicCv = {
    experience: [{ company: 'Example', bullets: ['Public summary'] }],
  }
  for (const content of [
    null,
    {},
    {
      experienceBullets: [
        {
          company: 'Missing',
          match: 'Public summary',
          replacement: 'Confidential detail',
        },
      ],
    },
    {
      experienceBullets: [
        {
          company: 'Example',
          match: 'Old summary',
          replacement: 'Confidential detail',
        },
      ],
    },
  ]) {
    assert.throws(
      () => applyPrivateContent(publicCv, content),
      (error) =>
        error.message ===
        'Private CV content is invalid or no longer matches the public CV.',
    )
  }
})
