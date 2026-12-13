# React and Next.js checkout lifecycle example

Copy Checkout.jsx and checkoutLifecycle.js into a React client application or a Next.js App Router client component directory. Install @revolut/checkout using the documented package instructions. Pass a sandbox order token obtained from your own backend. Never embed merchant API credentials in client code.

The client component uses a dynamic import inside an effect, initializes the SDK only on the client and owns the returned instance. On unmount or token changes it destroys the instance; a late initialization completion is also destroyed. It does not submit payment, render a card field, or demonstrate a complete checkout. Follow the official checkout documentation for those steps and verify real flows in sandbox.

Run the isolated lifecycle tests with `npm test -- --runInBand src/reactNextCheckoutLifecycle.test.js`. These cover application ownership rather than a browser or React runtime E2E test.
