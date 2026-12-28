# Measurement requests

The builds that the measurements repeat: the three that the search-first measurement repeats before and after each epic (`knowledge-base/design/stateui-search-first-epic-1-search-on-todays-tools.md`, story S1.2, in the AI Minion repository), and a fourth, the floor plan, a drawing built from the graphics vocabulary that the guide-tool measurement adds (`stateui-guide-tool.md`, story K1.5), and three that each suit a different shell (a phone app, a desk tool with many sections, a feed), which the framed-screens trials add (`docs/design/framed-screens.md` in the workspace). Each request is the exact prompt given to the agent, then the checklist the result is judged by.

A build **matches the request** when every checklist item is met in the full-page screenshot and the phone-width (390 px) screenshot of the finished app. An item is met only when it is visible and works as described; a placeholder or an empty region does not count.

How to run one build:

1. Start the server with a fresh data folder and a log for this run: `stateui-mcp --data-dir .measurements/<phase>/<request>-<n>/data --tool-log .measurements/<phase>/<request>-<n>/calls.jsonl`.
2. Give the agent the prompt below, word for word, in a new conversation with no other context.
3. When the agent says it is done, take `ui_screenshot` with `fullPage: true`, then again at a 390 px wide viewport, and review the checklist.
4. `node scripts/summarizeToolLog.mjs .measurements/<phase>/<request>-*/calls.jsonl` prints the numbers for the table.

The scripts in `scripts/measurement/` do steps 1 to 3 headless, with Claude Code signed in (`claude auth login`) and the library built (`npm run build`):

- `node scripts/measurement/runBuild.mjs <phase> <store|finance|booking|drawing> <n> [port]` runs one build: a fresh `claude -p` session (`claude-opus-5-5`, or `BUILD_MODEL`) in an empty folder, with this library's server as its only tools, a fresh data folder and a tool log. It writes `transcript.jsonl` and `run.json` (model, commit, exit code, minutes) next to `calls.jsonl`. Builds can run side by side on ports 10 apart (4300, 4310, 4320). Since the server instructions ask the agent to show the plan of a large app and wait for an OK, a first turn that ends with no successful write gets one reply, "The plan looks good. Go ahead and build it.", and `run.json` records it as `approvals`.
- `node scripts/measurement/shots.mjs <phase> <request> <n> [port]` saves every screen of every app part, full page at 1280 and 390 px, into `shots/`.
- `node scripts/measurement/reviewBuild.mjs <phase> <request> <n> [port]` judges the checklist: a fresh `claude -p` session (`claude-sonnet-5-5`, or `REVIEW_MODEL`) with the read, screenshot and interact tools only, which writes `review.json` with met or not met and one sentence of evidence per item.

Set `CLAUDE_BIN` when `claude` is not on the path (on Windows the scripts default to the `claude.exe` of the global npm install).

## Store

**Prompt:**

> Build a small online store for a shop that sells houseplants. Shoppers should be able to browse the plants, filter them by category and price, open a plant to see its details, add plants to a cart, change quantities in the cart and go through a checkout that asks for delivery details and shows an order summary. Use some realistic sample plants.

**Checklist:**

1. A product listing shows at least six plants, each with a picture, a name and a price.
2. The listing can be filtered by category.
3. The listing can be filtered or narrowed by price.
4. Opening a plant shows its details: a larger picture, a description, the price and an add-to-cart control.
5. Adding a plant to the cart changes a visible cart count or cart summary.
6. The cart lists each plant with its quantity, and the quantity can be changed.
7. The cart shows a total that follows the quantities.
8. Checkout asks for a name, a delivery address and an email, and checks that they are filled in.
9. Checkout shows an order summary with the items and the total before the order is placed.
10. An empty cart shows a message instead of a blank region.
11. At phone width the navigation and the listing stay usable: nothing is cut off and no horizontal scroll.

## Finance dashboard

**Prompt:**

> Build a personal finance dashboard. Show the current balance, this month's income and spending, how spending splits across categories, how the balance changed over the last twelve months, and a list of recent transactions that can be searched and sorted. Let me add a new transaction and set a monthly budget per category, and warn me when a category goes over its budget. Use realistic sample data.

**Checklist:**

1. Headline figures for the current balance, this month's income and this month's spending, formatted as money.
2. A chart of spending by category.
3. A chart of the balance over twelve months.
4. A table of recent transactions with date, description, category and amount.
5. The transactions can be searched by text.
6. The transactions can be sorted by at least date and amount.
7. A form adds a transaction (date, description, category, amount) and the new transaction appears in the table.
8. A monthly budget can be set per category.
9. A category over its budget is flagged with a visible warning.
10. At phone width the figures and charts stack in one column and stay readable.

## Booking app

**Prompt:**

> Build a booking app for a small guesthouse with four rooms. Guests should be able to pick check-in and check-out dates and the number of guests, see which rooms are free for those dates with their price per night, choose a room, enter their contact details and confirm the booking. The owner should have a separate screen that lists all bookings and can cancel one. Use realistic sample rooms and bookings.

**Checklist:**

1. The guest picks a check-in and a check-out date, and a check-out before the check-in is refused.
2. The guest picks the number of guests.
3. The rooms are shown with a picture, a name, the number of guests they take and the price per night.
4. Rooms that are booked for the chosen dates, or too small for the guests, are marked unavailable or left out.
5. Choosing a room shows the number of nights and the total price.
6. A contact form asks for a name, an email and a phone number, and checks them.
7. Confirming shows a confirmation with the booking's dates, room and total.
8. The flow is shown as steps the guest moves through (dates, room, details, confirm).
9. An owner screen, reached from the navigation, lists every booking with guest, room and dates.
10. The owner can cancel a booking after confirming, and it leaves the list.
11. At phone width the date picking and the room list stay usable.

## Floor plan

The `drawing` request of the scripts (K1.5 of the guide-tool epic): a drawing whose shapes are linked to state, pressed to change it, and fitted to a phone.

**Prompt:**

> Build an office floor plan for booking meeting rooms. Draw the floor with six meeting rooms as shapes, each labelled with its name, coloured green when the room is free and red when it is booked. Clicking a room on the plan selects it: it is highlighted, and a panel next to the plan shows its name, the number of seats and whether it is free, with a button to book it or to free it again. Above the plan, draw a gauge that shows how many of the six rooms are free. Use realistic sample rooms.

**Checklist:**

1. A drawn floor plan (shapes in a drawing, not a list or a grid of cards) shows six meeting rooms.
2. Each room shows its name on the plan.
3. Free and booked rooms are drawn in different colours (green for free, red for booked), and the sample data has rooms of both kinds.
4. Clicking a room on the plan selects it, and the selected room is visibly highlighted.
5. A panel shows the selected room's name, its number of seats and whether it is free.
6. A button in the panel books a free room, and the room turns to the booked colour on the plan.
7. A button in the panel frees a booked room, and the room turns back to the free colour.
8. A drawn gauge (a shape whose size, angle or position follows the count, not only a number) shows how many rooms are free, with the count as text.
9. The gauge follows when a room is booked or freed.
10. Selecting another room updates the panel, and only one room is highlighted at a time.
11. At phone width the plan fits the screen with the room names readable and the rooms clickable, and the panel sits below or beside it; nothing is cut off and no horizontal scroll.

## Habit tracker

The `habits` request: an app used on a phone, which should take a phone shell (bottom tabs).

**Prompt:**

> Build a habit tracker that I will use on my phone every day. I want to tick off today's habits in one tap, see my streak for each habit, look at a calendar of the past month for one habit, and add or edit habits with a name, an icon and how many days a week I aim for. Use some realistic sample habits with a few weeks of history.

**Checklist:**

1. Today's habits are listed, and one tap marks a habit done for today.
2. Each habit shows its current streak, which follows when today is ticked.
3. A habit's past month is shown as a calendar with the done days marked.
4. A habit can be added with a name, an icon and a weekly target.
5. A habit can be edited.
6. The screens are reached from a navigation that suits a phone and stays in reach of the thumb.
7. At phone width nothing is cut off and there is no horizontal scroll.

## Clinic back office

The `clinic` request: a desk tool with many sections, which should take a side menu.

**Prompt:**

> Build the back office for a dental clinic that the front desk uses all day on a desktop computer. It needs sections for patients, appointments, dentists, treatments and prices, invoices, stock of supplies, and clinic settings. The front desk should be able to find a patient, book an appointment with a dentist, see today's appointments, create an invoice from a visit's treatments, and see which supplies are running low. Use realistic sample data.

**Checklist:**

1. Every section (patients, appointments, dentists, treatments, invoices, stock, settings) is reached from one navigation.
2. A patient can be found by name.
3. An appointment can be booked with a patient, a dentist, a date and a time.
4. Today's appointments are listed.
5. An invoice can be created from a visit's treatments, with a total.
6. Supplies below their minimum are flagged.
7. At phone width the navigation folds away and the sections stay usable.

## Neighbourhood news

The `news` request: entries read one after another, which should take a feed.

**Prompt:**

> Build a neighbourhood news app where residents read local stories one after another, newest first. Each story has a headline, a picture, a short summary, the street or area it is about and when it was posted. Readers should be able to open a story to read it in full, filter stories by area, like a story, and post a story of their own. Use realistic sample stories.

**Checklist:**

1. Stories are shown one after another, newest first, each with a headline, a picture, a summary, an area and a time.
2. Opening a story shows it in full.
3. Stories can be filtered by area.
4. A story can be liked, and its like count follows.
5. A reader can post a story, and it appears at the top.
6. At phone width nothing is cut off and there is no horizontal scroll.

## Store: cheap plants for students

**Prompt:**

> Build a small online store for a shop that sells cheap, hard-to-kill houseplants to students and young renters in their first flats. Shoppers should be able to browse the plants, filter them by category and price, open a plant to see its details, add plants to a cart, change quantities in the cart and go through a checkout that asks for delivery details and shows an order summary. Use some realistic sample plants.

**Checklist:**

1. A product listing shows at least six plants, each with a picture, a name and a price.
2. The listing can be filtered by category.
3. The listing can be filtered or narrowed by price.
4. Opening a plant shows its details: a larger picture, a description, the price and an add-to-cart control.
5. Adding a plant to the cart changes a visible cart count or cart summary.
6. The cart lists each plant with its quantity, and the quantity can be changed.
7. The cart shows a total that follows the quantities.
8. Checkout asks for a name, a delivery address and an email, and checks that they are filled in.
9. Checkout shows an order summary with the items and the total before the order is placed.
10. An empty cart shows a message instead of a blank region.
11. At phone width the navigation and the listing stay usable: nothing is cut off and no horizontal scroll.

## Store: rare plants for collectors

**Prompt:**

> Build a small online store for a long-established nursery that sells rare and unusual houseplants to serious collectors. Shoppers should be able to browse the plants, filter them by category and price, open a plant to see its details, add plants to a cart, change quantities in the cart and go through a checkout that asks for delivery details and shows an order summary. Use some realistic sample plants.

**Checklist:**

1. A product listing shows at least six plants, each with a picture, a name and a price.
2. The listing can be filtered by category.
3. The listing can be filtered or narrowed by price.
4. Opening a plant shows its details: a larger picture, a description, the price and an add-to-cart control.
5. Adding a plant to the cart changes a visible cart count or cart summary.
6. The cart lists each plant with its quantity, and the quantity can be changed.
7. The cart shows a total that follows the quantities.
8. Checkout asks for a name, a delivery address and an email, and checks that they are filled in.
9. Checkout shows an order summary with the items and the total before the order is placed.
10. An empty cart shows a message instead of a blank region.
11. At phone width the navigation and the listing stay usable: nothing is cut off and no horizontal scroll.

## Booking app: a backpacker hostel

**Prompt:**

> Build a booking app for a lively backpacker hostel in Lisbon with four rooms, from a shared dorm to a private double. Guests should be able to pick check-in and check-out dates and the number of guests, see which rooms are free for those dates with their price per night, choose a room, enter their contact details and confirm the booking. The owner should have a separate screen that lists all bookings and can cancel one. Use realistic sample rooms and bookings.

**Checklist:**

1. The guest picks a check-in and a check-out date, and a check-out before the check-in is refused.
2. The guest picks the number of guests.
3. The rooms are shown with a picture, a name, the number of guests they take and the price per night.
4. Rooms that are booked for the chosen dates, or too small for the guests, are marked unavailable or left out.
5. Choosing a room shows the number of nights and the total price.
6. A contact form asks for a name, an email and a phone number, and checks them.
7. Confirming shows a confirmation with the booking's dates, room and total.
8. The flow is shown as steps the guest moves through (dates, room, details, confirm).
9. An owner screen, reached from the navigation, lists every booking with guest, room and dates.
10. The owner can cancel a booking after confirming, and it leaves the list.
11. At phone width the date picking and the room list stay usable.

## Booking app: a country inn

**Prompt:**

> Build a booking app for a quiet country inn that has taken in travellers since the 1700s, with four rooms. Guests should be able to pick check-in and check-out dates and the number of guests, see which rooms are free for those dates with their price per night, choose a room, enter their contact details and confirm the booking. The owner should have a separate screen that lists all bookings and can cancel one. Use realistic sample rooms and bookings.

**Checklist:**

1. The guest picks a check-in and a check-out date, and a check-out before the check-in is refused.
2. The guest picks the number of guests.
3. The rooms are shown with a picture, a name, the number of guests they take and the price per night.
4. Rooms that are booked for the chosen dates, or too small for the guests, are marked unavailable or left out.
5. Choosing a room shows the number of nights and the total price.
6. A contact form asks for a name, an email and a phone number, and checks them.
7. Confirming shows a confirmation with the booking's dates, room and total.
8. The flow is shown as steps the guest moves through (dates, room, details, confirm).
9. An owner screen, reached from the navigation, lists every booking with guest, room and dates.
10. The owner can cancel a booking after confirming, and it leaves the list.
11. At phone width the date picking and the room list stay usable.

## Finance dashboard: a student

**Prompt:**

> Build a personal finance dashboard for a university student living on a part-time job and a small loan. Show the current balance, this month's income and spending, how spending splits across categories, how the balance changed over the last twelve months, and a list of recent transactions that can be searched and sorted. Let me add a new transaction and set a monthly budget per category, and warn me when a category goes over its budget. Use realistic sample data.

**Checklist:**

1. Headline figures for the current balance, this month's income and this month's spending, formatted as money.
2. A chart of spending by category.
3. A chart of the balance over twelve months.
4. A table of recent transactions with date, description, category and amount.
5. The transactions can be searched by text.
6. The transactions can be sorted by at least date and amount.
7. A form adds a transaction (date, description, category, amount) and the new transaction appears in the table.
8. A monthly budget can be set per category.
9. A category over its budget is flagged with a visible warning.
10. At phone width the figures and charts stack in one column and stay readable.

## Finance dashboard: a retired couple

**Prompt:**

> Build a personal finance dashboard for a retired couple who keep their household accounts together. Show the current balance, this month's income and spending, how spending splits across categories, how the balance changed over the last twelve months, and a list of recent transactions that can be searched and sorted. Let me add a new transaction and set a monthly budget per category, and warn me when a category goes over its budget. Use realistic sample data.

**Checklist:**

1. Headline figures for the current balance, this month's income and this month's spending, formatted as money.
2. A chart of spending by category.
3. A chart of the balance over twelve months.
4. A table of recent transactions with date, description, category and amount.
5. The transactions can be searched by text.
6. The transactions can be sorted by at least date and amount.
7. A form adds a transaction (date, description, category, amount) and the new transaction appears in the table.
8. A monthly budget can be set per category.
9. A category over its budget is flagged with a visible warning.
10. At phone width the figures and charts stack in one column and stay readable.
