# Waylune · UI design reference

**Design baseline — January 2, 2027 | Desktop**

Waylune is a design-first React portfolio project. These 28 screenshots were captured from the interactive HTML/CSS/JavaScript concept developed with AI-assisted design iteration. They are the visual specification for the upcoming React implementation, not screenshots of completed React code. Sample prices and booking details are illustrative.

![Waylune homepage hero](01-home-hero.jpg)

## 01 · Home & discovery

| Component | Reference |
| --- | --- |
| Entire homepage | [Full-page reference](00-full-homepage.jpg) |
| Hero and carousel | [Hero](01-home-hero.jpg) |
| Navigation and animated airplane indicator | [Navbar](02-navbar.jpg) |
| Travel search | [Default](03-travel-search.jpg) · [Style menu](04-travel-style-dropdown.jpg) |
| Curated destinations | [Cards](05-curated-destinations.jpg) |
| Experience categories | [Travel styles](06-travel-experiences.jpg) |
| Featured trips | [Package cards](07-featured-trips.jpg) |
| Trip-planning invitation | [CTA](08-planning-invitation.jpg) |
| Footer | [Footer](09-footer.jpg) |

![Curated destination cards](05-curated-destinations.jpg)

## 02 · Explore & destination details

[Explorer](10-destination-explorer.jpg) · [Filter menu](11-explorer-filter-open.jpg) · [No results state](12-explorer-empty-results.jpg) · [Destination details](13-destination-details.jpg)

![Destination details](13-destination-details.jpg)

## 03 · Packages

[Package collection](14-travel-packages.jpg) · [Side-by-side comparison](15-compare-packages.jpg) · [Package details](16-package-details.jpg)

![Wadi Rum package details](16-package-details.jpg)

## 04 · Favorites & saved trips

[Empty favorites](17-favorites-empty.jpg) · [Populated favorites](19-favorites-with-destinations.jpg) · [Empty trips](18-my-trips-empty.jpg) · [Saved itinerary](24-my-trips-populated.jpg)

![Saved destinations](19-favorites-with-destinations.jpg)

## 05 · Trip planner

[1. Choose places](20-planner-select-destination.jpg) · [2. Travel dates](21-planner-travel-dates.jpg) · [3. Preferences](22-planner-preferences.jpg) · [4. Editable itinerary and budget](23-planner-editable-itinerary.jpg)

![Trip planner preferences](22-planner-preferences.jpg)

## 06 · Simulated booking

[Booking form](25-booking-preview.jpg) · [Review](26-booking-review.jpg) · [Confirmation](27-booking-confirmation.jpg)

![Booking form and transparent pricing](25-booking-preview.jpg)

## Design-to-React checklist

- Reproduce layout, typography, color, spacing and imagery from the visual references.
- Use reusable components for cards, navigation, inputs, filters, panels, buttons and form states.
- Keep the midnight-blue and warm-amber visual language; use Playfair Display and DM Sans.
- Preserve purposeful motion: airplane indicator, cinematic carousel, blur-to-focus entrances and smooth hover fills; support reduced motion.
- Verify keyboard navigation, accessible names and focus, responsive breakpoints, empty states and form validation.
- Refine the open hero dropdown's stacking so it stays above the following section.
- Capture implementation screenshots at matching viewport sizes and compare against this baseline. Add mobile references and visual regression checks during implementation.

[Back to project overview](../README.md)
