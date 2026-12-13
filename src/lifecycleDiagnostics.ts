import { Mode, RevolutCheckoutInstance } from './types'

export type CheckoutLifecycleEvent =
  | { type: 'initializing' }
  | { type: 'ready'; elapsedMs: number }
  | { type: 'initialization-failed'; elapsedMs: number }
  | { type: 'destroyed' }
  | { type: 'destroy-failed' }

export type CheckoutInitializer = (
  token: string,
  mode?: Mode
) => Promise<RevolutCheckoutInstance>

export type ObservedCheckout = {
  instance: RevolutCheckoutInstance
  destroy: () => void
}

/**
 * Opt-in observation of SDK initialization and application-owned cleanup.
 * The returned destroy method should be used instead of instance.destroy().
 * Events deliberately contain no tokens, payment data or exception messages.
 */
export async function observeCheckout(
  initialize: CheckoutInitializer,
  token: string,
  mode: Mode,
  onEvent: (event: CheckoutLifecycleEvent) => void
): Promise<ObservedCheckout> {
  const emit = (event: CheckoutLifecycleEvent) => {
    try {
      onEvent(event)
    } catch {
      // Observers must not change the checkout outcome.
    }
  }
  const start = Date.now()
  const elapsed = () => Math.max(0, Date.now() - start)
  emit({ type: 'initializing' })

  let instance: RevolutCheckoutInstance
  try {
    instance = await initialize(token, mode)
  } catch (error) {
    emit({ type: 'initialization-failed', elapsedMs: elapsed() })
    throw error
  }
  emit({ type: 'ready', elapsedMs: elapsed() })

  let destroyed = false
  return {
    instance,
    destroy: () => {
      if (destroyed) return
      // Guard reentrant calls; allow retry when the underlying destroy fails.
      destroyed = true
      try {
        instance.destroy()
      } catch (error) {
        destroyed = false
        emit({ type: 'destroy-failed' })
        throw error
      }
      emit({ type: 'destroyed' })
    },
  }
}
