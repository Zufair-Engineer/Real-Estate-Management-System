# Property discovery

## Browse listings

Open `/properties` to browse available listings. The page provides:

- City/location search.
- A maximum-price slider.
- Property-type, bedroom-count, and furnishing filters.
- Sorting by latest, price low-to-high, price high-to-low, or most viewed.
- Grid and list layouts, a result count, and a reset-filters action.

The home page search and category cards open this page with location or type
query parameters. Search input is debounced. While listings load, the page
shows a loader; when no items match, it shows an empty state with a reset
option.

The page requests listing data from the API and falls back to the built-in
sample property data if that request fails. Some filter options are applied
client-side to the loaded results.

## View a property

Select a card or **View Details** to open `/property/:id`. The detail page
shows the available property information, price, location, status, bedrooms,
bathrooms, area, description, and amenities. When multiple photos exist, use
the previous/next controls to browse the image gallery. Missing or broken
images use a placeholder.

If the property cannot be loaded and no sample entry exists, the page shows a
not-found message and a link back to listings. API failures can fall back to
sample details for matching sample IDs.

## Purchase entry point

An available sale listing shows **Purchase this property** to a signed-in
buyer. A guest sees a login link that preserves the requested property path.
Rental listings and unavailable properties do not show this purchase action.
See [Buyer purchases](BUYER_PURCHASES.md) for checkout behavior.

## Implementation

Main files: `../../pages/Properties/Properties.jsx`,
`../../hooks/useProperties.js`, `../../components/property`, and
`../../pages/Properties/PropertyDetails.jsx`.
