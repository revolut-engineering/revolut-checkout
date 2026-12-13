import { startCheckout } from '../examples/react-nextjs/checkoutLifecycle'

test('late completion after unmount cleans up without publishing readiness', async () => {
  let finish
  const destroy = jest.fn()
  const ready = jest.fn()
  const error = jest.fn()
  const flow = startCheckout(() => new Promise(resolve => { finish = resolve }), ready, error)
  await Promise.resolve()
  flow.stop()
  finish({ destroy })
  await flow.completion
  expect(destroy).toHaveBeenCalledTimes(1)
  expect(ready).not.toHaveBeenCalled()
  expect(error).not.toHaveBeenCalled()
})

test('normal readiness and repeated cleanup', async () => {
  const instance = { destroy: jest.fn() }
  const ready = jest.fn()
  const flow = startCheckout(() => Promise.resolve(instance), ready, jest.fn())
  await flow.completion
  expect(ready).toHaveBeenCalledWith(instance)
  flow.stop()
  flow.stop()
  expect(instance.destroy).toHaveBeenCalledTimes(1)
})

test('immediate unmount does not initialize', async () => {
  const initialize = jest.fn()
  const flow = startCheckout(initialize, jest.fn(), jest.fn())
  flow.stop()
  await flow.completion
  expect(initialize).not.toHaveBeenCalled()
})

test('active initialization failure is delivered', async () => {
  const failure = Error('fixture')
  const error = jest.fn()
  const flow = startCheckout(() => Promise.reject(failure), jest.fn(), error)
  await flow.completion
  expect(error).toHaveBeenCalledWith(failure)
})
