# Design

**The moment:** evening, the family is hungry, one person holds the phone and the others call out what they want.
So: prices first, one thumb, and a total everybody can trust.

## Three things from the restaurant, each with one job

| Thing | Where | Job |
|---|---|---|
| The yellow sign with the rooster | First screen, how it works, last call | To call |
| The printed menu: black, yellow frame, double line | Menu, branches, footer | To choose |
| The paper ticket with a torn edge | Cart, checkout, order, staff | To add up |

The rooster is traced from the printed menu until the restaurant sends its logo file (`web/src/ui/Rooster.tsx`).
It stands on the black menu below the first screen. That is the one picture people should remember.
The big moment is the ticket: press + and the line prints, the total grows, choose a place and the fee is added.

## Rules

- **Colors** are at the top of `web/src/styles.css`. Yellow is what you press; on the yellow sign the button is black.
  Red means a mistake, green means done. Light and dark: the paper and its room change, the sign and menu do not.
- **Type:** Lalezar for headings (it looks painted, like a shop sign), Cairo for everything else. Both are free fonts
  (OFL) and are served from our own site. Digits are 0-9, as on the printed menu.
- **Touch:** everything is at least 44 px. A price is one button; after the first press it becomes − 1 + in the same place.
- **Motion:** only the printing line and small button moves. Nothing moves when the phone asks for less motion.
- **No photos yet.** Some poster pictures look generated, so none are used. The menu works without them, and a picture
  added in the staff screen appears by itself.
- **No decoration that pretends:** no invented reviews, numbers, or badges.

Screens were checked at 320, 360, 390, 768, 1024 and 1440 px, light and dark, and with letters at 200%.

Left for version 2, only when the owner asks: video, 3D and larger effects (tasks 24 to 27).
