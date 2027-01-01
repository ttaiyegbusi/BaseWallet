# BaseWallet

Flight booking for the web, built with Next.js (App Router), TypeScript and
Tailwind CSS. It takes a group from a flight search to payment, one way, return or
multi city.

## Run it

Needs Node.js 22.12 or later.

```bash
npm install
npm run dev
```

Open http://localhost:3000. It opens on the flight search.

## The booking flow

| Step                  | Page                        |
| --------------------- | --------------------------- |
| Search                | `/`                         |
| Available flights     | `/flights?q=[search]`       |
| Flight details        | `/booking/[ref]/details`    |
| Traveller information | `/booking/[ref]/travellers` |
| Select Seat           | `/booking/[ref]/seats`      |
| Review and Pay        | `/booking/[ref]/review`     |

`[search]` is the whole search as text, for example
`los-lhr-2027-01-12_lhr-los-2027-01-19_economy_2-1-0_1`: each flight, the cabin,
the adults, children and infants, then checked bags. `[ref]` is the airline and
the same text. Both can be reloaded or shared. `/?q=[search]` opens the search
page with it filled in. `search.ts` in `src/features/flights` reads and writes
them. On `/flights`, a flight can also have a whole month, such as `2027-01`, to
get its cheapest day.

`/trip-planner` plans a whole trip. The first message opens
`/trip-planner/plan?ask=[message]`, where the user chats on one side and sees a
checklist, then a day-by-day plan, on the other. **Book flights** goes to
`/booking/[ref]/details`. A flight in the plan opens in a panel over the trip,
where the user can see all of it, switch to another one or take it out.

`/flight-tracker` finds a flight by its number, airline or route, and
`/flight-tracker/[flight]` follows it on a map, for example
`/flight-tracker/VS412-LOS-LHR-2027-01-20`. A globe spins to the route and opens
out into the map, then the plane flies to the destination and stays there. A tap
skips this. **Where it is now** takes the plane to its real place. The darker blue
part of the map is where it is night.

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

- `src/features/search` has the home page. `form.ts` decides what each field
  changes, when Search can be pressed and which field opens next. The calendar
  gets its fares from `/api/fares`.
- `src/features/sky` has the sky of the first pages, which follows the visitor's
  clock. `time-of-day.ts` says when each sky starts and `sky.css` has its colours.
  `lights.tsx` has the lights of the tower and the plane at night, and `depth.tsx`
  moves the scene with the mouse. Add `?sky=night` to the address, or `sunrise`,
  `day` or `sunset`, to see that sky and a bar to switch between them.
- `src/features/flights` has the flights, filters, sorting and the results page.
  `search-progress.tsx` sets how long the blue loading line takes, 2 seconds for
  now, and `results-skeleton.tsx` has the grey shapes shown with it.
  `filters.ts` decides what is shown. `smart-filters.ts` reads the sentence typed
  into Smart Filters.
- `src/features/travellers` has the traveller form and its checks.
- `src/features/seats` has the seat map. `seat-reducer.ts` decides whose turn it
  is, what Next and Back do, and when each flight opens. `rules.ts` holds fees
  and who can sit where. `flight-tabs.tsx` has the tabs above the map, and
  `use-sliding-row.ts` slides them sideways when they don't all fit.
  `seat-view.ts` works out what someone sees from a seat, and
  `components/seat-view.tsx` draws it from the pictures in `public/seat-views`.
- `src/features/booking` has what the steps share. `draft-provider.tsx` keeps the
  user's choices while they move between steps, and `price.ts` adds up the trip.
- `src/features/boarding-pass` has the boarding pass shown after paying.
  `passes.ts` decides what is printed on each one, `pass-stage.tsx` plays the
  folding and printing, and `pass-deck.tsx` keeps the passes in a stack that can
  be swiped. Groups pick a flight and a person in `group-picker.tsx`.
  `use-tilt.ts` follows the mouse or the phone, and `save-pass.ts`
  turns a pass into a picture.
- `src/features/bookings` has the list of booked flights. `bookings.ts` decides
  which tab a booking is in and what the search and filter find. `changes.ts`
  works out bag prices and refunds.
- `src/features/booking/steps` has the moves between the booking steps. Parts
  marked with `data-step` carry on to the next page, and `step-move.ts` says what
  each name means. Link to a step with `StepLink` to get the move.
- `src/features/trips` has the trip planner. `read-message.ts` finds places,
  dates, people and interests in a message, and `chat.ts` decides what the
  planner answers. `plan.ts` fills the days between the flights. `flight-choices.ts`
  compares other flights with the one in the trip. `move.ts` and
  `move.css` have the moves between its pages.
- `src/features/tracker` has the flight tracker. `progress.ts` works out where a
  plane is, and `sample-flights.ts` in `data` makes up the flights. The map uses
  [MapLibre](https://maplibre.org). `route.ts` has the line on it, the moves of the
  opening and the night, `world-style.ts` its colours, and `world.ts` the names of
  cities. The coasts and borders are in `public/illustrations/world.json`, made
  from [Natural Earth](https://www.naturalearthdata.com), which is free to use, so
  the map needs no account or key.
- `src/components` holds the header, account menu, sky, steps, panels and form controls.
  `card-lift.css` says how cards answer to a press or the pointer.
- `src/features/flights/data/get-offers.ts`,
  `src/features/seats/data/get-seat-booking.ts`,
  `src/features/tracker/data/get-flights.ts` and
  `src/features/bookings/data/get-bookings.ts` are the only places that load
  data. Change them to use real airline data.

## Not connected yet

- The trip planner is not a real AI yet. It looks for words it knows, and has
  sample ideas for 7 cities and up to 5 days in
  `src/features/trips/data/sample-guides.ts`. The places are real, but the stays
  and their prices are made up and can't be booked. To connect a real AI, replace
  `answerMessage` in `chat.ts`. Attaching files doesn't work yet, and a reload
  starts the chat again from the first message.
- Flights and seat maps are sample data. Lagos to London has the times and fares
  from the design. Other routes are worked out from the distance, with the same
  airlines. Connecting trips have one seat map in
  each direction, not one for each plane.
- The first three adults, two children and one infant start filled in from
  `src/features/travellers/data/sample-travellers.ts`, so the flow is quick to
  try. Empty that list for real customers.
- Names, seats and filters are lost when the page reloads. The search is kept.
- Booked flights are sample data, and paying for a trip does not add one. On a
  booking, Change flight, Contact support, Check In and the buttons below them
  don't work yet, and neither do the other account menu items.
- Adding bags, name corrections and cancelling only change what the page shows.
  Nothing is charged, uploaded or sent. The bag and cancellation fees in
  `src/features/bookings/data/sample-fees.ts` are made up.
- The Pay button does not take payment. It waits a moment, then shows sample
  boarding passes. It needs a payment provider and a server route. The booking
  code and the bars on a pass are made up, and the gate is never known.
- Review and Pay is put together from the other pages' cards until it is
  designed.
- The flight tracker is not live. Its flights leave at the same times every day,
  with made-up delays, gates and bag belts, and the plane's place, height and speed
  are worked out from the timetable. It needs a flight data provider.
- The From, To, Cabin class, Travellers and Bags menus are simple versions, until
  their designs are ready.
- The city pictures in `public/destinations` are drawings made with an image
  model, not photos. `public/illustrations/world-map.svg` is drawn from Natural
  Earth's public domain map data.
- The view from each seat is an example, not a photo of the real plane. The
  pictures in `public/seat-views` were made with an image model. Where the wing
  is comes from the seat map.
- The logo, clouds, profile picture, airline logos and the pictures in
  `public/illustrations` were redrawn or cropped from screenshots. The plane,
  tower and bushes on the home page are drawings made from its design. Replace
  them with the original files.

## Deploy

Import the repository in Vercel. It needs no extra settings.
