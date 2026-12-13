# Checkout lifecycle fixtures

These repository-only fixtures test application loading, failure and cleanup states. They do not emulate payment authorization, settlement, card entry, validation or the hosted checkout widget. They have no network calls or credentials and are not included in the published SDK.

```js
const fixture = createCheckoutLifecycleFixture()
const pending = fixture.initialize()
fixture.ready()
const instance = await pending
instance.destroy()
```

Use a new fixture for each test. Call `fail()` instead of `ready()` for initialization failure. Continue to use Revolut's documented sandbox for real payment integration verification.

Run `npm test -- --runInBand src/checkoutLifecycleFixture.test.js`.
