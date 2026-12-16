# AGENTS.md: the header

The header of the site and its dropdown cards. The system is in `DESIGN.md` ("Navigation").

## The bar

82px, on the surface of the page or of the hero band, with no line at the bottom: it runs into the hero. The logo is at the left, the links start 40px after it, the actions are at the right. "Get Started" is a pill button.

- The links (`.labelMedium`) are 40px pills like the chips. One tint pill (`--surface-inverse-faint`) slides between the items (300ms, `cubic-bezier(0.3, 0, 0, 1)`): to the item under the cursor or with the focus, else it rests on the open item or on the group of the page that the visitor reads.
- The header sticks to the top. When the visitor scrolls down past it, by 10px or more, it slides up out of view; when the visitor scrolls up by 100px or more, it slides back (200ms, the same curve). It stays while a card or the mobile menu is open, and while the pointer or the focus is in it.
- After a scroll of more than its height it is 64px tall and on the page ground on all pages, with a hairline at the bottom.
- While it shows, `--header-offset` is its height (82px or 64px), else 0. Each sticky element adds it to its top (or uses `--sticky-offset`, which contains it), thus it moves down with the header.

## Dropdown cards

a card hangs from the bottom of the header under its item, with a width that comes from its columns (one for Customers and Partners, two for Product and Resources). The item of the tint pill (under the cursor, open, or of the page) is wide: its label has the 16px of a button at each side, and the other items have 10px, because the bar has no room for six wide items. When the wide item changes, the labels slide to their new places with the duration and the curve of the pill (a translate, not a change of layout at each frame). This is the one place where a hover moves its neighbours. The text of a card starts under the label of its item. A card with one column and no promo is compact: 40px of air on all sides, and no heading when the heading repeats the label of the item. Philosophy and Pricing are plain links.

- The card is a field of the deep of the page theme (light text), as the footer, with no border: it stands apart from a page hero and from an accent hero. The tint pill of the open item stays the faint tint.
- The air is one step: 40px around the card and between its sections, 16px under a heading, 12px between the links. Muted headings, `.title` links, muted descriptions.
- One shell holds every card: from closed it grows down from the header (260ms) and the rows arrive 20ms apart; from another card it glides to the new place and size (300ms, the same curve) while the two contents cross-fade. With reduced motion, the swaps are instant.
- The Product card has a field at its right with the ground of the footer: the invitation to the demo (title, muted line with a face, solid button, and a pixel hand that stands on the bottom edge). The face plays and the hand mounts when the menu opens for the first time on the page: the hand comes in once and stays in its OK pose, and it pauses when the menu closes.
- No other card has a field, and the mobile menu has none: the menus are a map of pages, the demo is the one action, and the demo is not usable on a phone.
