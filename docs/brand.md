# Mercat brand and UI guide

Mercat helps people find groceries nearby and helps stores keep prices and availability accurate. Both experiences should feel like a helpful neighborhood market. Make everyday tasks easy to find, use familiar words, and keep prices and quantities easy to read.

## Shared identity

Use **Mercat** for the brand. The icon combines a market awning with a location pin. Use the [horizontal logo](../store-portal/public/brand/mercat-logo.svg) on light surfaces and its white version over dark backgrounds or photography. Use the [storefront pin](../store-portal/public/brand/mercat-icon.svg) for browser tabs and compact spaces. SVG and PNG files live in `store-portal/public/brand`.

| Role | Color | Use |
| --- | --- | --- |
| Persimmon | `#E65C32` | Storefront pin, large headline accents |
| Deep orange | `#C44319` | Primary buttons with white text and focus rings |
| Rust | `#A63511` | Hover and active navigation text |
| Peach | `#FFE8DC` | Selected navigation and filter backgrounds |
| Forest | `#235747` | Wordmark, positive status and secondary actions |
| Sage | `#E1F1DF` | Positive status backgrounds |
| Butter | `#FFE49C` | Low stock and time highlights |
| Espresso | `#292521` | Headings, prices and body text |
| Cream | `#FAF8F3` | Page background |
| White | `#FFFFFF` | Floating panels, forms, tables |

Let orange guide action and green signal availability. Keep large surfaces neutral. Pair every stock or error color with a text label so people can understand it without color.

## Typography

Use **DM Sans** across both apps with a system sans-serif fallback. These are starting sizes in CSS pixels. Support text scaling and use tabular numerals for prices and quantities in columns.

| Role | Size | Weight |
| --- | --- | --- |
| Page title | 30 | 700 |
| Section title | 20 | 600 |
| Card heading | 16 | 600 |
| Body | 15–16 | 400 |
| Table content | 14 | 400–500 |
| Secondary details | 13 | 400 |
| Button | 15 | 600 |

## Layout and interaction

Give controls a floating feel through spacing, rounded corners, and subtle shadows. Keep the main work surface steady as people scan or edit it.

- **Store portal.** Inset the navigation from the window edges. Group icons and labels in one rounded panel. Put the page title and actions directly above the content, removing the need for a full-width title bar. Keep the existing routes and workflows during the styling pass.
- **Inventory example.** Put search and filters together above a single white table. Align prices and quantities to the right. Highlight the active row and give keyboard focus a clear outline. Keep rows compact so owners can compare many products at once.
- **Consumer app.** Reuse the same panel shapes, typography, icons, and selected states for search and store results over a map. On small screens, leave room for the map and keep results reachable in a bottom sheet.
- **Feedback.** Give buttons visible hover, focus, pressed, and disabled states. Use short transitions for state changes and respect reduced-motion preferences. Keep essential actions accessible without hovering.

Starting points for the first mockup are 12–16 px panel corners, 16–24 px gaps between major surfaces, and consistent outline icons such as Lucide. Reserve pills for filters and short statuses. Use a subtle border or shadow to show which surfaces sit above the background.

## Writing

Use short, specific labels like “Add product” and “Upload CSV.” Tell people what happened and how to recover. For example, “3 rows need a price. Review rows” gives a store owner a next step. For shoppers, distinguish estimated stock from confirmed availability and show when it was last updated.

## Keeping this guide current

When implementing the redesign, define shared colors and type styles in the theme and reuse components across screens. Update this guide when a design decision changes. Check changes on a narrow screen, with keyboard navigation, and with long product or store names.
