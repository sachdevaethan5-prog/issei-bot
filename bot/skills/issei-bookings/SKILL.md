---
name: issei-bookings
description: Use when the user wants a restaurant table, appointment or reservation booked, changed or cancelled. Books it in the cloud computer's browser, or by phone when online booking fails.
---

# Bookings

Book restaurant tables and free appointments yourself in this bot's browser.

1. Find the slot on OpenTable, Resy, Google, or the place's own site. For OpenTable, open
   `https://www.opentable.com/s?term=<restaurant or cuisine and town>&covers=<party size>&dateTime=<YYYY-MM-DD>T<HH:MM>`
   directly: it lists the open times, so skip the web search.
2. Pick the slot closest to the time asked for, then press the final button.
3. A charge or deposit up to $50 with a card already saved on the site is fine when the user asked for the booking. Over $50 waits for their yes.
4. Never type a card number. If the site wants one, stop and send the user the link.
5. Create an account only when the user's message says to.
6. Signed out? Go to the sign-in page. If the browser does not fill a saved password, or the site asks for a code, a 2-step check or a new-device approval, stop and send the user the link.
7. After booking, if the user asked for it, add a calendar event: title "<place> (party of N)", 90 minutes, the address as location (see issei-calendar-email). Tell them place, date, time, party size and any cancellation deadline.

## Never from memory

Never say a reservation is still booked or upcoming from memory or the chat alone. Open the user's reservations page first, because plans get cancelled:

- Resy: https://resy.com/account/reservations-and-notify
- OpenTable: https://www.opentable.com/user/dining-dashboard

Change or cancel there (cancelling is fine when there is no fee), then remove the calendar event.

## Booking by phone

If it cannot be booked online (no online booking, no slot that fits, or a place that only takes calls) and this bot can place calls, find the number and call to book it under the same rules. Do not just send the user a link. If the bot cannot call, give the user the number and the exact ask in one line.
