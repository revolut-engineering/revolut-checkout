import { createCheckoutLifecycleFixture } from '../test-fixtures/checkoutLifecycle'

test('initialization is controlled by the test and cleanup is idempotent', async () => {
  const fixture = createCheckoutLifecycleFixture()
  const pending = fixture.initialize()
  expect(fixture.getState()).toBe('initializing')
  fixture.ready()
  const instance = await pending
  expect(fixture.getState()).toBe('ready')
  expect(Object.keys(instance)).toEqual(['destroy'])
  instance.destroy()
  instance.destroy()
  expect(fixture.getCleanupCount()).toBe(1)
  expect(fixture.getState()).toBe('destroyed')
})

test('synthetic failure is deterministic', async () => {
  const fixture = createCheckoutLifecycleFixture()
  const pending = fixture.initialize()
  fixture.fail()
  await expect(pending).rejects.toThrow('Synthetic initialization failure')
  expect(fixture.getState()).toBe('failed')
  expect(() => fixture.ready()).toThrow()
})

test('each fixture is isolated and single-use', async () => {
  const first = createCheckoutLifecycleFixture()
  const second = createCheckoutLifecycleFixture()
  const pending = first.initialize()
  await expect(first.initialize()).rejects.toThrow('Fixture already used')
  expect(second.getState()).toBe('idle')
  first.ready()
  await pending
})
