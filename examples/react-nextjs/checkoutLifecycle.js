// Owns only the initialized instance; never submits or confirms a payment.
export function startCheckout(initialize, onReady, onError) {
  let stopped = false
  let instance
  const dispose = (value) => {
    value.destroy()
  }
  const completion = Promise.resolve()
    .then(() => {
      if (!stopped) return initialize()
      return undefined
    })
    .then((value) => {
      if (!value) return
      if (stopped) {
        dispose(value)
        return
      }
      instance = value
      onReady(value)
    })
    .catch((error) => {
      if (!stopped) onError(error)
    })

  return {
    completion,
    stop: () => {
      if (stopped) return
      stopped = true
      if (instance) {
        const owned = instance
        instance = undefined
        dispose(owned)
      }
    },
  }
}
