import { fireEvent } from '@testing-library/dom'

afterEach(() => {
  jest.resetModules()
  document.querySelectorAll('script').forEach((script) => script.remove())
  delete window.__REV_PAY_VERSION__
})

const versionScript = () =>
  document.querySelector('script#revolut-pay-version')

test('retries after failure and caches a recovered version', async () => {
  const { RevolutPaymentsVersionLoader: load } = require('./versionLoader')
  const first = load('sandbox')
  fireEvent.error(versionScript())
  await expect(first).resolves.toBe('')
  expect(versionScript()).toBeNull()

  const second = load('sandbox')
  const script = versionScript()
  expect(script).not.toBeNull()
  window.__REV_PAY_VERSION__ = 'fixture-version'
  fireEvent.load(script)
  await expect(second).resolves.toBe('fixture-version')

  await expect(load('sandbox')).resolves.toBe('fixture-version')
  expect(versionScript()).toBeNull()
})

test('concurrent failures share a request and do not prevent retry', async () => {
  const { RevolutPaymentsVersionLoader: load } = require('./versionLoader')
  const first = load('sandbox')
  const second = load('sandbox')
  expect(document.querySelectorAll('script#revolut-pay-version')).toHaveLength(1)
  fireEvent.error(versionScript())
  await expect(Promise.all([first, second])).resolves.toEqual(['', ''])

  const retry = load('sandbox')
  expect(versionScript()).not.toBeNull()
  fireEvent.error(versionScript())
  await expect(retry).resolves.toBe('')
})

test('successful unversioned discovery preserves existing caching', async () => {
  const { RevolutPaymentsVersionLoader: load } = require('./versionLoader')
  const first = load('sandbox')
  window.__REV_PAY_VERSION__ = ''
  fireEvent.load(versionScript())
  await expect(first).resolves.toBe('')
  await expect(load('sandbox')).resolves.toBe('')
  expect(versionScript()).toBeNull()
})
