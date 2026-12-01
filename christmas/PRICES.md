# Morning price check

The page shows prices from `prices.json` on top of what's saved in the list.

Each morning:

1. Read `christmas/catalog.json`. It's refreshed daily by the "Save catalog" workflow and lists every item on the list with its options and links.
2. For each option that has a link, find today's best normal price from a mainstream US retailer: the linked store, Amazon, Best Buy, Target or Walmart.
3. Write `christmas/prices.json`. Only include options where the price was actually found today:

```json
{
  "updated": "2026-12-02T11:30:00Z",
  "items": {
    "rayban-meta": { "amz": { "price": "$284 on Amazon", "was": "$379", "checked": "2026-12-02" } }
  }
}
```

Rules:
- `price` is the price to show. Add the store when it isn't the linked one, for example "$229 at Best Buy".
- `was` is the regular price, shown crossed out. Leave it empty when there's no discount.
- Membership-only prices, such as Fabletics VIP, need "VIP" in `price`.
- Skip anything you aren't sure about. A missing entry falls back to the price saved in the list.
- Never change anything but `christmas/prices.json`.
