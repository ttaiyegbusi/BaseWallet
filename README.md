# BaseWallet

Flight booking for the web, built with Next.js (App Router), TypeScript and
Tailwind CSS. The first screen is seat selection for a group on a return trip.

## Run it

Needs Node.js 22.12 or later.

```bash
npm install
npm run dev
```

Open http://localhost:3000. It takes you to the sample booking at
`/booking/K3RM9A/seats`.

| Command             | What it does              |
| ------------------- | ------------------------- |
| `npm test`          | Runs the seat logic tests |
| `npm run typecheck` | Checks the types          |
| `npm run lint`      | Runs ESLint               |
| `npm run format`    | Formats the code          |
| `npm run build`     | Builds for production     |

## Where things are

- `src/app/booking/[ref]/seats` is the seat page.
- `src/app/api/bookings/[ref]/seats` returns the same booking as JSON.
- `src/features/seats/seat-reducer.ts` decides whose turn it is, what Next and
  Back do, and when each flight opens. `rules.ts` holds fees and who can sit
  where. Neither depends on React.
- `src/features/seats/components` draws the screen from that state.
- `src/components` holds what every booking page shares: header, sky, steps and
  modal.
- `src/features/seats/data/get-seat-booking.ts` is the only place that loads a
  booking. Change it to use real airline data.

## Not connected yet

- Bookings are sample data, and chosen seats are lost when the page reloads.
- The Pay button does not take payment. It needs Paystack keys and a server
  route.
- `/booking/[ref]/review` is a stand-in that "Skip" opens until that step is
  designed.
- The header items, "Back to search" and the other steps have no pages yet.
- The logo, clouds and profile picture were redrawn or cropped from a
  screenshot. Replace them with the original files.

## Deploy

Import the repository in Vercel. It needs no extra settings.
