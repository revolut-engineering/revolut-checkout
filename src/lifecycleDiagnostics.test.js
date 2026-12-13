import { observeCheckout } from './lifecycleDiagnostics'

test('observes initialization and destroys only once', async () => {
  const destroy = jest.fn()
  const initialize = jest.fn().mockResolvedValue({ destroy })
  const onEvent = jest.fn()
  const result = await observeCheckout(initialize, 'fixture-token', 'sandbox', onEvent)
  result.destroy()
  result.destroy()
  expect(initialize).toHaveBeenCalledWith('fixture-token', 'sandbox')
  expect(destroy).toHaveBeenCalledTimes(1)
  expect(onEvent.mock.calls.map(([event]) => event.type)).toEqual([
    'initializing', 'ready', 'destroyed',
  ])
  expect(JSON.stringify(onEvent.mock.calls)).not.toContain('fixture-token')
})

test('preserves rejection without retaining exception details', async () => {
  const failure = new Error('private fixture')
  const onEvent = jest.fn()
  await expect(observeCheckout(
    () => Promise.reject(failure), 'fixture-token', 'sandbox', onEvent
  )).rejects.toBe(failure)
  expect(onEvent.mock.calls[1][0].type).toBe('initialization-failed')
  expect(JSON.stringify(onEvent.mock.calls)).not.toContain('private fixture')
})

test('observer failure does not change the checkout result', async () => {
  const instance = { destroy: jest.fn() }
  const result = await observeCheckout(
    () => Promise.resolve(instance), 'fixture-token', 'sandbox', () => { throw Error('observer') }
  )
  expect(result.instance).toBe(instance)
  result.destroy()
  expect(instance.destroy).toHaveBeenCalledTimes(1)
})

test('cleanup failure is reported and can be retried', async () => {
  const failure = Error('cleanup')
  const destroy = jest.fn().mockImplementationOnce(() => { throw failure })
  const onEvent = jest.fn()
  const result = await observeCheckout(
    () => Promise.resolve({ destroy }), 'fixture-token', 'sandbox', onEvent
  )
  expect(() => result.destroy()).toThrow(failure)
  result.destroy()
  expect(destroy).toHaveBeenCalledTimes(2)
  expect(onEvent.mock.calls.map(([event]) => event.type)).toEqual([
    'initializing', 'ready', 'destroy-failed', 'destroyed',
  ])
})
