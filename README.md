# BaseWallet

Flight booking for the web, built with Next.js (App Router), TypeScript and
Tailwind CSS. It takes a group from flight results to payment on a return trip.

## Run it

Needs Node.js 22.12 or later.

```bash
npm install
npm run dev
```

Open http://localhost:3000. It takes you to the flight results.

## The booking flow

| Step                  | Page                        |
| --------------------- | --------------------------- |
| Available flights     | `/flights`                  |
| Flight details        | `/booking/[ref]/details`    |
| Passenger information | `/booking/[ref]/passengers` |
| Select Seat           | `/booking/[ref]/seats`      |
| Review and Pay        | `/booking/[ref]/review`     |

`[ref]` is the chosen flight, for example `air-france-2026-11-13`.

`/bookings` lists the flights already booked. It opens from the menu under the
profile picture. `/bookings/[ref]` shows one booking, for example
`/bookings/K3RM9A`, and `/bookings/[ref]/seats` changes its seats. Adding bags,
correcting a name and cancelling open as pop-ups on the booking.

| Command             | What it does          |
| ------------------- | --------------------- |
| `npm test`          | Runs the logic tests  |
| `npm run typecheck` | Checks the types      |
| `npm run lint`      | Runs ESLint           |
| `npm run format`    | Formats the code      |
| `npm run build`     | Builds for production |

## Where things are

- `src/features/flights` has the flights, filters, sorting and the results page.
  `filters.ts` decides what is shown. `smart-filters.ts` reads the sentence typed
  into Smart Filters.
- `src/features/travellers` has the passenger form and its checks.
- `src/features/seats` has the seat map. `seat-reducer.ts` decides whose turn it
  is, what Next and Back do, and when each flight opens. `rules.ts` holds fees
  and who can sit where.
- `src/features/booking` has what the steps share. `draft-provider.tsx` keeps the
  user's choices while they move between steps, and `price.ts` adds up the trip.
- `src/features/bookings` has the list of booked flights. `bookings.ts` decides
  which tab a booking is in and what the search and filter find. `changes.ts`
  works out bag prices and refunds.
- `src/components` holds the header, account menu, sky, steps, panels and form controls.
- `src/features/flights/data/get-offers.ts`,
  `src/features/seats/data/get-seat-booking.ts` and
  `src/features/bookings/data/get-bookings.ts` are the only places that load
  data. Change them to use real airline data.

## Not connected yet

- Flights and seat maps are sample data. Connecting trips have one seat map in
  each direction, not one for each plane.
- The six travellers start filled in from
  `src/features/travellers/data/sample-travellers.ts`, so the flow is quick to
  try. Empty those fields for real customers.
- Everything chosen is lost when the page reloads.
- Booked flights are sample data, and paying for a trip does not add one. On a
  booking, Change flight, Contact support, Check In and the buttons below them
  don't work yet, and neither do the other account menu items.
- Adding bags, name corrections and cancelling only change what the page shows.
  Nothing is charged, uploaded or sent. The bag and cancellation fees in
  `src/features/bookings/data/sample-fees.ts` are made up.
- The Pay button does not take payment. It needs a payment provider and a server
  route.
- Review and Pay is put together from the other pages' cards until it is
  designed.
- "Back to search", "Edit Search", "Sign in" and the header items have no pages
  yet.
- The logo, clouds, profile picture, airline logos and the pictures in
  `public/illustrations` were redrawn or cropped from screenshots. Replace them
  with the original files.

## Deploy

Import the repository in Vercel. It needs no extra settings.
