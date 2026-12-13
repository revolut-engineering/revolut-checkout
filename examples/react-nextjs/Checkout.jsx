'use client'

import { useEffect, useState } from 'react'
import { startCheckout } from './checkoutLifecycle'

// Pass an order token from your own sandbox backend.
// This example demonstrates lifecycle ownership, not payment submission.
export default function Checkout({ orderToken }) {
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    setStatus('loading')
    const lifecycle = startCheckout(
      async () => {
        const { default: initialize } = await import('@revolut/checkout')
        return initialize(orderToken, 'sandbox')
      },
      () => setStatus('ready'),
      () => setStatus('initialization failed')
    )
    return () => lifecycle.stop()
  }, [orderToken])

  return <p role="status">Checkout: {status}</p>
}
