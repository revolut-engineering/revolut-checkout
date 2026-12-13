import { fireEvent } from '@testing-library/dom'

afterEach(() => {
  jest.resetModules()
  document.querySelectorAll('script').forEach((script) => script.remove())
})

const params = {
  src: 'https://example.invalid/fixture.js',
  id: 'fixture-script',
  name: 'Fixture',
}
const getScript = () => document.getElementById(params.id)

test('detached script load resolves and successful cache is retained', async () => {
  const { loadScript } = require('./utils')
  const first = loadScript(params)
  const second = loadScript(params)
  expect(first).toBe(second)

  const script = getScript()
  script.remove()
  fireEvent.load(script)
  await expect(first).resolves.toBeUndefined()
  expect(loadScript(params)).toBe(first)
  expect(getScript()).toBeNull()
})

test('detached script error rejects and clears pending cache for retry', async () => {
  const { loadScript } = require('./utils')
  const first = loadScript(params)
  const script = getScript()
  script.remove()
  const rejected = expect(first).rejects.toThrow('Network error encountered')
  fireEvent.error(script)
  await rejected

  const retry = loadScript(params)
  const retryScript = getScript()
  expect(retryScript).not.toBeNull()
  expect(retry).not.toBe(first)
  // A duplicate event on the old node must not evict the new request.
  fireEvent.error(script)
  expect(loadScript(params)).toBe(retry)
  fireEvent.load(retryScript)
  await expect(retry).resolves.toBeUndefined()
})

test('moved script is cleaned up from its current parent', async () => {
  const { loadScript } = require('./utils')
  const pending = loadScript(params)
  const script = getScript()
  document.body.appendChild(script)
  fireEvent.load(script)
  await expect(pending).resolves.toBeUndefined()
  expect(script.parentNode).toBeNull()
})
