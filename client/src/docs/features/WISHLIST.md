# Wishlist

Signed-in users can save listings from property cards using the heart button.
Open **Wishlist** at `/wishlist` to see saved properties, remove individual
items with their heart buttons, or choose **Clear All**.

The page shows the saved-item count. When it is empty, it offers a button to
return to property browsing. The page is protected: guests are redirected to
login. Guests cannot persist wishlist changes.

Wishlist IDs are stored in browser `localStorage`, under a key associated with
the signed-in user. The list is therefore browser-local and is not synced
between devices or stored on the server. Property details are reloaded from the
API when possible; saved IDs can fall back to matching sample properties.

Implementation: `../../pages/wishlist/Wishlist.jsx`,
`../../context/wishlistContext.jsx`, `../../hooks/useWishlist.js`, and
`../../pages/Properties/WishlistButton.jsx`.
