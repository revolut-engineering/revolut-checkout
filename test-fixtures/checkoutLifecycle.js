// Application-side test fixture only. It cannot authorize or execute payments.
export function createCheckoutLifecycleFixture() {
  let state = 'idle'
  let resolve
  let reject
  let cleanupCount = 0

  const initialize = () => {
    if (state !== 'idle') return Promise.reject(new Error('Fixture already used'))
    state = 'initializing'
    return new Promise((yes, no) => {
      resolve = yes
      reject = no
    })
  }

  const ready = () => {
    if (state !== 'initializing') throw new Error('Fixture is not initializing')
    state = 'ready'
    resolve({
      destroy: () => {
        if (state === 'destroyed') return
        state = 'destroyed'
        cleanupCount += 1
      },
    })
  }

  const fail = () => {
    if (state !== 'initializing') throw new Error('Fixture is not initializing')
    state = 'failed'
    reject(new Error('Synthetic initialization failure'))
  }

  return {
    initialize,
    ready,
    fail,
    getState: () => state,
    getCleanupCount: () => cleanupCount,
  }
}
