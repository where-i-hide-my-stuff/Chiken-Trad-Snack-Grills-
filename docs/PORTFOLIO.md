# Portfolio page and interview questions

Before showing this: **ask the restaurant for permission**, and never show a real customer's data.
The pictures use sample data.

## Chicken Trad: ordering without the phone call

**The problem.** A grill restaurant in south Lebanon takes orders by phone. Its printed menu has more than 100 items in
short prices ("700"), and nobody knows the total or the delivery fee until the call ends.

**What I made.** An Arabic ordering site for phones, and the screens the restaurant runs it with.

| | | |
|---|---|---|
| ![Home](pictures/phone-home.jpg) | ![Menu](pictures/phone-menu.jpg) | ![Order](pictures/phone-order.jpg) |

**Decisions, and why**

- *The order looks like a paper ticket.* Everybody knows how to read one, and the total is always at the bottom.
- *The menu looks like their printed menu.* Regular customers already know it.
- *The site saves the order before WhatsApp opens.* The restaurant wants to answer in WhatsApp, but a message can be
  changed or never sent. The saved order has the real prices.
- *Sign-in is inside the checkout.* The cart is never lost to a login page.
- *Nothing invented.* Dishes without a price say "ask by phone"; there are no fake reviews.

**Measured on my computer, not on the live site:** Lighthouse 100 for speed, accessibility and search on the home and
menu pages; about 90 KB of compressed code on the first visit.

**Result:** [PLACEHOLDER: only true numbers, after it is live]

**Honest note.** I led the project and made the choices with the client. AI wrote most of the code and the tests.
I checked the result and can explain how it works.

## How it works, in simple words

- **Sign-in** (`api/src/auth`): the password is stored as a scramble that cannot be turned back. After signing in, the
  browser keeps a signed cookie that page code cannot read. Signing out makes all old cookies useless.
- **An order** (`api/src/orders/orders.service.ts`): the browser sends only item numbers and amounts. The server looks up
  prices, adds the fee, checks the hours, and saves everything together or nothing.
- **A double click** (`web/src/pages/Checkout.tsx`): each order carries its own id. The database accepts an id once.
- **Security rules** (`api/src/auth/auth.guard.ts`): every address is locked unless it is marked public, and the server
  asks "is this yours?" each time. Hiding a button is only for looks.
- **Going live** (`.github/workflows/ci.yml`): every push is built and tested. Only when all checks pass is a package made
  that the host can run.

## Ten questions a company may ask

Answer each one aloud in your own words first, then look at the file.

1. Why does the server calculate the total when the browser already did? (`orders.service.ts`)
2. A customer presses "send", the connection drops, they press again. What happens? (`Checkout.tsx`, `idFor`)
3. A price changes while the dish is in someone's cart. What do they see? (`orders.service.ts`, `store.tsx`)
4. How do you stop one customer from reading another's order? (`orders.service.ts`, `visibleTo`)
5. Why is the session in a cookie and not in `localStorage`? (`auth.controller.ts`)
6. What is CSRF, and which two checks stop it here? (`api/src/app.ts`)
7. Why are amounts whole numbers and not decimals? (`money.ts`, `schema.prisma`)
8. The site is a React app. How does WhatsApp still show the right title and picture? (`pages.service.ts`)
9. How do you know that a blind person can order? What did you test, and what did you not? (`REPORT.md`)
10. What did AI do in this project, and how did you check it?

To practise, ask your AI: "Ask me question 1 from docs/PORTFOLIO.md, wait for my answer, then help me say it better."
