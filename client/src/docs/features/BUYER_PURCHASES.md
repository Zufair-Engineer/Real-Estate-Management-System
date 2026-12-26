# Buyer purchases

Only buyers can use purchase routes. On an available **sale** listing, a
signed-in buyer can start checkout from its detail page. The client requests a
checkout session from the API and redirects the browser to the returned
Safepay checkout URL.

After checkout, `/purchase/result?purchaseId=...` requests the transaction
status. While the result is `pending`, the page polls again every two seconds
for a limited number of attempts. It displays the property and amount when
available, with distinct messages for confirmed, pending, and review-required
payments; errors and a missing purchase reference are shown explicitly.

Open **My Purchases** at `/purchases` to view transaction amounts and statuses.
Pending transactions include a link back to the result page. The page also
shows loading, error, and empty states.

The client does not mark a property sold based only on the checkout redirect.
The server verifies payment before changing property status. Checkout requires
the API and Safepay credentials/webhook to be configured; see the
[deployment guide](../../../../docs/DEPLOYMENT.md).

Implementation: `../../pages/purchase/MyPurchases.jsx`,
`../../pages/purchase/PurchaseResult.jsx`,
`../../services/purchaseService.js`, and
`../../pages/Properties/PropertyDetails.jsx`.
