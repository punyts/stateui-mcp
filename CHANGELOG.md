# Changelog

## Unreleased
- **`ui_interact` clicks an animated shape.** Fix: a click on an SVG shape that pulses or spins, or sits in a group that does, timed out waiting for its box to hold still; such a shape is now clicked at once (`force`), after the modal check. Not covered by a browser test yet.
- **Communication models and the stream module.** The library's `common.communication` gains `conversation` (direct, group or room), `member` (with the name the person's account shows), `delivery` and `readPosition`; `thread` gains its conversation, kind, start, end, last message and count, and `message` its conversation, a sender stamped `actor`, `contentKind`, `editedAt` and `deleted`, losing `read`. The module `common.communication.stream` keeps each conversation's main thread and each thread's last message and count on the authority, marks edits, empties deleted messages, and keeps each person's open conversation and thread, topics, messages, read positions and unread counts under `$.work.inbox` on their device; opening a conversation joins it. The local server's person has a name (`TEST_NAME`). Breaking. Covered by `test/communicationStream.test.ts`.
- **The job runner test runs the timer core's runner.** `src/config/jobRunner.test.ts` fires a stored `after` through stateui-app's `JobRunner` with `AppWake` as its firer and a test `Clock`; the runner's own retry and `every` tests moved to stateui-app's `jobRunner.test.ts`.
- **Pattern tests bind the record field a pick path reaches into.** `test/patternCreate.test.ts` gives `chatInbox`'s `$.data.inbox.current.conversation` its record and field, typed as the test model types it.
- **Mail, texts, calls and speech as connection templates and library logic.** The library's
  `universal.connection.templates` replaces the read-only `gmail` with one that sends (`send`, `{ raw }` from
  `mailBuild`), reads the mailbox history as a feed (`changes`, cursor `historyId`, nudged by the Pub/Sub `pushes`
  hook) and fetches a message with format raw (`message`), and adds `jmap` (`session`, `inbox`, `send` through
  EmailSubmission, a token-checked `pushes` hook), `twilio-sms` (`send` as a form, `inbound` answering `<Response/>`
  and `status` hooks, both checked by Twilio's url-form SHA-1 signature), `twilio-voice` (a `calls` hook whose TwiML
  plays a `mediaLink` of the `call-replies` record the app prepared and records the caller; `recording` keeps the
  audio as media), `deepgram` (`listen` sends a stored recording) and `elevenlabs` (`speak` keeps the sound as media).
  The `communication` bundle gains the reference `messageState`, the message's `state` and `providerId`, the models
  `mailChange` and `textIn`, and the module `common.communication.logic`: an outbox message is sent one at a time
  through the http effect (a text through Twilio, mail as Gmail's raw), a mailbox change is fetched and read with
  `mailRead` into an inbound message keyed `g<provider id>`, and a stored text becomes an inbound message. Tests:
  `test/communicationLogic.test.ts`, statenet-server `src/connections/communication.test.ts`.
- **The guide tests know the queries and schedules topics and the 8000-character cap.** The functions test lists 400 functions so the grouped line is still reached. Covered by `src/infrastructure/mcp/guide.test.ts` and `instructions.test.ts`.
- **Stripe and the online payment's machine are library data.** `connectionTemplates.mjs` adds the record `stripe`:
  the endpoints `checkout` (a Checkout Session for one payment record, amount in the minor unit, `leave: "url"`,
  return URLs on `{app.page}`) and `payment`, `leaveHosts: ["checkout.stripe.com"]`, and the hook `payments`, checked
  as data (hmac sha256 hex over `{timestamp}.{body}`, the `t` and `v1` pairs of `Stripe-Signature`), which writes what
  Stripe reported (`reported`, `refunded`, provider id, amount in major units, zero-decimal currencies kept) into the
  record `metadata.payment` names. `business.payment.onlinePayment` gains `reported` and `refunded`, and the logic
  module `business.payment.onlinePaymentLogic` moves `state` only forward: pending, then paid or failed, then refunded
  when `refunded` equals the amount (also when the refund is heard first), `paidAt` set once, and any other change of
  `state` refused. Fix: the online payment's summaries had a broken apostrophe. Test: `test/onlinePaymentLogic.test.ts`.
- **Connection templates are library records.** The library's `universal.connection` bundle holds the model
  `universal.connection.template` and the dataset `universal.connection.templates`, one record per provider
  (`scripts/library/connectionTemplates.mjs`: github, openweather, mapbox-geocoding, gmail, google-calendar, slack,
  postmark, typeform), which statenet's edge reads in place of templates in code. The instructions point to the
  `communication` and `connections` topics. Covered by `npm run library:check` and `instructions.test.ts`.
- **The scene build writes `runs: "client"`.** The motion modules' units and the tests use the client lane (stateui-app). Covered by `test/scene.test.ts` and `test/logicTools.test.ts`.
- **A family without readers makes no member.** Covered by `datasetHub.test.ts` ("should open only a member that exists
  for a family without readers, and make none").
- **Tide & Timber is paid on delivery.** Breaking. The demo checkout no longer calls `payment.charge` (removed from
  statenet): the order is saved as `placed` with no card name or payment reference, and the admin counts placed orders.
  The library build adds `business.payment.onlinePayment`, its state set and sample records (`scripts/library/business.mjs`).
  Test: `test/showcase.test.ts` (the committed seeds are the build).
- **The preview and view host set `$.runtime.me`** for the local owner with the test party `TEST_PARTY`. Tests:
  `src/infrastructure/sync/AppLogic.test.ts` ("should let server-lane logic read who the instance acts for"),
  `src/config/datasetHub.test.ts` ("should open the member of a dataset family").
- **Tests for AppWake and the job runner.** `src/config/appWake.test.ts` and `src/config/jobRunner.test.ts` cover raising an event, firing a pending job after a restart, retries with backoff and the `job.failed` event.

- **The tool list pins `ui_prompt_write`.** 45 tools. Tests: `test/toolSet.test.ts`, `test/libraryTools.test.ts` ("ui_prompt_write").

- **The library has a chat inbox.** The composed parts `conversationRail` (rooms, groups and directs in sections, each list over the same conversations by `kind`, with mention and unread counts as `hideZero` badges and presence on the directs' avatars) and `threadList` (subject, last message, reply count, last activity and unread count per thread), and the screen pattern `chatInbox`: the rail, the threads of the open room and the messages with their typing line and a composer. On a phone the three panes are the tabs Chats, Threads and Messages, one at a time: a pick in the rail turns to Threads, a pick of a thread to Messages. The params link every copy at once. The sample datasets `universal.screen.sample-conversations`, `-threads`, `-messages` and `-inbox` fill its preview. `chatView` exposes `children.messages.typing`. Covered by the library seed check.

- **The chat view tells the agent to mark the reader's own messages.** `chatView`'s records description adds `own`, true on the reader's messages, which sit at the end of the line, as bubbles where the theme draws them. Covered by the library seed check.

- **Four presentations draw chat messages as bubbles.** material, cupertino, playful and roomy set `message.appearance: bubbles`. Covered by themePresets.test.ts.
- **The showcase's conversation screen is one column.** A category file may say `"layout": "column"`; its examples stack full width with no spans. The conversation screen, with the new `message` example and `own` messages in its data, otherwise matched the feedback screen's layout. Covered by showcase.test.ts and showcase.integration.test.ts.

- **Light palettes put white on a mid accent.** A light-mode tone that white reaches 3:1 on is darkened until white reads at 4.5:1, instead of taking dark text: solarized, nord, one, nightOwl, rosePine and tokyoNight buttons now carry white. Chart colours keep their own. zinc's chart colours 6 and 7 are a muted violet and rose in place of indigo and pink. Covered by themePresets.test.ts.
- **Each presentation sets the controls', fields', overlays', charts' and content's looks.** `MORE_LOOKS` in `scripts/themes/presentations.mjs` gives each of the twelve presentations its choices of the new looks (material underlines a focused field and draws smooth charts; playful draws radio buttons, thick striped progress and pill bars; the focus styles come from `focus()` over the fourteen boxed fields), and the theme seed is rebuilt. Tests: `themes:check`, `test/cardLooks.test.ts`, and `test/themePresets.test.ts`, which now installs the theme org that a preset's presentation is linked from.
- **Each presentation offers two more card looks.** Seven card looks (outlined, raised, soft, ruled, capped, sectioned, bare) each set a card's variant, elevation, accent and dividers; every presentation offers two beside its own, as the presentations `universal.presentation.<name><Look>` (`classicCapped`), written by `themes:build` with the rest of the presentation kept. A card look also keeps the cards in panels boxed (panel `sections: card`; `plain` for bare), since a presentation that unboxes them (roomy, stage) would otherwise draw every look as bare text. A look that repeats the presentation's own card frame is refused. Test: `test/cardLooks.test.ts`.
- **Material lists drop an inset that drew nothing, and cupertino opens modals as bottom sheets on a phone.** `dividerInset` needs `divided`, which material turns off. Test: `themes:check`.
- **Each presentation draws buttons, cards, stats, alerts, tables, lists, trees, the nav, tabs and modals its own way.** `LOOKS` in `scripts/themes/presentations.mjs` gives the 12 presentations the new looks of docs/design/component-looks.md, and `checkLooksDiffer`, run by `themes:build`, refuses two presentations that differ in fewer than six of them. The theme seed is rebuilt. Test: `themes:check` and stateui-components `test/catalog.test.ts`.
- **Three measurement requests that each suit a shell.** `habits` (a phone app), `clinic` (a desk tool with seven sections) and `news` (stories read in turn) join `test/measurement/requests.md`, and `runBuild.mjs` takes them.
- **A record grid's cards keep their description lists and take a click after the records shrink.** Test: `test/browser.integration.test.ts` ("should fill the description list of each card in a record grid, and click a card after its records shrink").
- **Pattern slot texts name components as the tools do.** `booking` and `chatFirst` say `confirmDialog` and `chatView`, not their library part names, which agents passed to `ui_component_get`. The library seed is rebuilt. Test: `test/patternCreate.test.ts`.
- **`ui_interact` diagnoses the option a choose clicks.** A choose that times out on its option says why that option took no click; a control inside a disabled element across shadow roots reads as disabled, and a node's own parts over its control are not called a cover. Test: `test/browser.integration.test.ts`.
- **`ui_interact` says why a control took no action.** When a click, fill, press or select is not taken within 5 seconds, the error says the control is disabled (a submit button waits for a valid form), not shown (hidden, closed, of no size, or in a folded menu), covered by another node (named by its path), or was drawn again, instead of the browser's timeout. Test: `test/browser.integration.test.ts` ("should say that a disabled button takes no click, not that it timed out").
- **The top navigation and website shells have arrangements and a header choice.** `topNavigation` and `marketing` offer `bar`, `brand-led` and `centred`, and a `header` choice of `plain` or `band`. `settings`'s `tabs` sets the menu's `collapseBelow` to `none` and `overflow` to `scroll`, so its tabs stay a scrolling row on a phone. The library seed is rebuilt. Tests: `test/patternCreate.test.ts` (every arrangement and choice of every library pattern).
- **The showcase install test has five minutes.** It installs every seed owner and passed 120 s under a full parallel run. Test: `test/showcase.test.ts`.
- **Five shells frame screens.** `topNavigation`, `sideNavigation`, `bottomTabs`, `feed` and `marketing` name `frame: { content: "content", menu: "menu" }`, so `ui_app_create` frame takes them, and the library seed is rebuilt. `signatures.mjs` reads a framed screen from its content. Tests: `patternCreate.test.ts` ("framed screens": a frame made with its menu, a screen put in it or left out, a pattern that is not a shell refused).
- **Measurement builds run their own server, and read parts from the statenet store.** `startBuildServer` starts a build's statenet, view page and shared server and waits until it answers before the session starts; `partsOf` reads the parts a build made from `data/state` (or the older `data/<kind>`), leaving out the seeded starters. `patternCreate.test.ts` checks that a create without an arrangement follows the latest search's match.
- **Arrangements that regroup a screen.** Breaking: five patterns gain a wrapper node, which moves their paths. `dashboard`'s figures sit in a `figures` panel (the `figures` slot is now `children.body.children.figures.children`), laid out as before or, in `figures-beside-chart`, as a rail beside the chart. `recordDetail` holds a `key` band (param `key`, four fields of the record, before `terms`, which then starts after them) that its arrangements leave out but `key-band`. `settings` adds `tabs`: the menu as a row over the sections; its menu now marks the first section current (`active: general`). `recordTable` and `recordCards` put the heading and toolbar in a `top` panel, over each other (`title-over-tools`) or in one row (`title-in-toolbar`). Covered by `test/patternCreate.test.ts`, which applies every arrangement of every pattern.
- **Sign-in, settings and the card grids vary too.** `signInForm` holds a welcome (params `welcome`, `note`) that its arrangements leave out (`centred-card`), set beside the form (`split-with-welcome`) or over it (`welcome-over`). `settings` has `side-sections` and `one-page` (no menu, so no `menu` slot). `recordCards` and `productGrid` take a `cards` choice: `fit`, `pairs` or `rows`. `scripts/measurement/signatures.mjs <phase>...` counts the distinct screen signatures of measured builds. Tests: `patternCreate.test.ts` (every arrangement and every choice option of every library pattern).
- **The library's screens come in arrangements, with a header choice.** Ten screen patterns (dashboard, recordTotals, recordChart, recordDetail, masterDetail, threePane, stepByStep, feed, magazine, homeTiles) offer two or three arrangements, and the fourteen that open with a heading wrap it in a `header` panel with a `header` choice: `plain`, `band` (a raised strip) or `display`. Breaking: their title param and slots under the heading move to `children.header.children.heading`. The editorial presentation divides its sections; minimal and roomy leave them plain. Tests: `patternCreate.test.ts` ("arrangements and header choices of the library screen patterns"), `StateUiPatternCatalog.test.ts` ("arrangements").
- **The live app's language is tested through the `live` ask of an app with the window.** Three tests open the app in the page (`?surface=page`) and ask it for a language as the editor does: it keeps the language through a new load and shows its own again, ignores text that is not a language code, and keeps the language it shows when the runtime refuses one, with no preview error. They replace the tests of `stateuiHost.view`, which is gone. Test: `test/browser.integration.test.ts`.
- **The theme build gives each colour a text that reads on its soft fill.** `scripts/themes/themeParts.mjs`: a tone's `text` is its base moved toward the page's text until it reaches 4.6:1 on its soft fill, the page and a raised surface, and the build throws when any family's text falls below 4.5:1 on its soft fill or the page. The theme, showcase and demo seeds are rebuilt. Tests: `test/showcase.test.ts`, `test/themes.test.ts`.
- **Presentations underline open fields and set no shared elevation; neutral tones show text on soft.** `scripts/themes/presentations.mjs`: editorial, nativeForm, stage and Cupertino fields are `underline`; the shared `elevation` is gone (editorial and minimal set `card: { elevation: 'flat' }`). `scripts/themes/sources.mjs`: the shadcn, zinc, Fluent and Cupertino neutral tones get a strong `base`, which was the same as `soft`. The theme, showcase and demo seeds are rebuilt. Tests: `test/showcase.test.ts`, `test/themes.test.ts`.
- **The library, showcase, demo and shape sources use the renamed look properties.** Every source node (`indicator`,
  `justify`, `variant: outline`, `shape`, `iconPosition`, `canvasWidth`, `underline`, `titlePosition`) and the
  rebuilt seeds: `library:build` released 720 parts at a new major version. Tests: `test/library.test.ts`,
  `test/showcase.integration.test.ts`.
- **The theme org's presentations set the new settings.** Required marks, help in tips, error styles, filled icons,
  where actions sit, media controls, timeline markers, and components' own settings (heading rules, table headers,
  calendar events, window title bars and more), per presentation. Test: `themes:check`.
- **The instructions point to the `presentation` topic.** Test: `src/infrastructure/mcp/instructions.test.ts`.
- **The theme org has presentation facets.** `themes:build` writes twelve: Material, Cupertino and Fluent, named by
  their platform themes, and nine hand-made ones, each for a kind of app (`editorial`, `denseData`, `playful`,
  `nativeForm`, `compactForm`, `minimal`, `classic`, `roomy`, `stage`), in a new Presentations pack. Those that
  put titles beside fields put them on top while the app is narrow. None sets the shared `variant`, which would recolour
  every button. Source: `scripts/themes/presentations.mjs`. Test: `npm run themes:check`.
- **The library keeps its button variants.** `library:build` writes each composed and pattern part with `fixed` naming
  every `button`, `toggleButton` and `buttonGroup` `variant`, so a theme's presentation leaves a dialog's main action
  solid; the library's other look values become suggestions. `StateUiAppValidator.resolveNode` leaves a themed
  default out. Test: `src/infrastructure/StateUiAppValidator.test.ts`.
- **The server loads one archetype kit at a time.** The local server and the node's server keep a kit session per MCP
  session: they list the core tools and the loaded kit's, advertise `tools.listChanged` and send
  `notifications/tools/list_changed` while the call that changed the list is open. `--kits all` (env
  `STATEUI_MCP_KITS`) lists every kit's tools from the start, for a client that does not list the tools again; the
  shared server takes it per session as `/mcp?kits=all`, which the bridge sends. The node's kits come with its tools
  (`NodeTools.kits`). Tests: `test/toolSet.test.ts`, `src/config/options.test.ts`,
  `src/infrastructure/mcp/guide.test.ts`, `src/infrastructure/mcp/instructions.test.ts`.
- **The seed builds write assets.** `icons:build`, `shapes:build`, `scene:build` and `images:build` write through
  `ui_assets_write` with a taxonomy (`shapeAsset`, `shapeTaxonomy`, `propAsset`, `clipAsset`, `PROP_TAXONOMY`, `imageAsset`,
  `imageTaxonomy`) and bundle `parts.assets`; props drop empty `sockets`. The walker, pacer, flyer and swimmer
  controllers read their family's clip set at `$.runtime.assets.universal.<family>.clips` and run in the browser; they no
  longer need a `clips` binding. Tests: `test/icons.test.ts`, `test/shapes.test.ts`,
  `test/scene.test.ts`, `test/images.test.ts`.
- **The tests follow the asset tools.** `test/iconTools.test.ts` is `test/assetTools.test.ts`; the pinned tool list, the
  instructions and the library take use `ui_assets_search`, `ui_assets_write` and `universal.asset.<name>`. Tests:
  `test/assetTools.test.ts`, `test/toolSet.test.ts`, `test/tools.test.ts`, `test/libraryTake.test.ts`.
- **The tests follow the shorter tool list.** The working loop is pinned on `ui_list` only, and the presets' description
  on its shared shadcn/ui phrase. Tests: `test/toolSet.test.ts`, `test/themePresets.test.ts`.
- **The tests follow the archetypes.** The pattern search tests drop `kind`, the pinned topics gain `archetypes`, and
  an unknown guide topic lists the archetypes too. Tests: `test/tools.test.ts`,
  `src/infrastructure/StateUiPatternCatalog.test.ts`, `src/infrastructure/mcp/guide.test.ts`.
- **The guide test of the operator's functions lists 200.** Fix: with the built-ins line shorter, 60 fit in one
  "Also:" line and the cap was not reached. Test: `src/infrastructure/mcp/guide.test.ts`.
- **The local and hosted servers have distinct names.** Breaking: the shared server is `stateui-local` and a node
  server is `stateui-<first host label>` (`stateui-magnetic`; `nodeServerName`), or `stateui-node-<port>` on an address,
  so a client with both lists them apart. Test: `test/serverName.test.ts`. Tests: `test/nodeTools.test.ts`, `test/partAppTools.test.ts`, `test/themeTools.test.ts`, `test/tools.test.ts`
  cover the tool changes in statenet and stateui-app.
- **The showcase's `circle` card is a 2D game.** Space starts it, a ball bounces off two circles and a paddle the
  arrow keys move; the showcase seed is rebuilt. The topic `drawing-play` is pinned. Tests: `test/showcase.test.ts`,
  `test/toolSet.test.ts`.
- **A showcase example of `nodePreview`.** A sign-up card at half size in `showcase/examples/content.json`; the
  showcase seed is rebuilt. Test: `test/showcase.test.ts`.
- **The shapes and the scene build into the universal org.** Breaking. `buildShapeSeed.mjs` and `buildSceneSeed.mjs`
  write owner 6, the universal org; the scene's parts are named `universal.*`. Tests: `test/shapes.test.ts`,
  `test/scene.test.ts`, `test/library.test.ts`, `test/libraryTake.test.ts`; `test/composedTools.test.ts` covers a
  component's app.
- **The library, the showcase and the demos title a section with a heading child.** Breaking. `kit.mjs` has
  `heading(title)` and `titled(title, children, layout)`: a titled panel holds `heading` (and `description`) before its
  children, and a panel with a row or grid layout becomes a column of the heading and a `body` panel with that layout.
  Pattern params that named `_title` name `children.heading._text`, and slot paths go through `children.body`.
  Test: `test/patternWrite.test.ts`, `test/patternCreate.test.ts`, `test/showcase.test.ts`, the library build.
- **Fix: the rect's events in the tools test are those stateui-2d gives it** (`press`, `hover`, `dragEnd`, `drop`).
  Test: `test/tools.test.ts`.
- **The showcase's slide deck reads its look from data, not from the deck.** The deck and its presenter views link
  aspect, accent and narration to `$.data.decks.talk` (a `deck` model and `decks` dataset), since a link to
  another node's setting is `SUI-LINK-SETTING`. Test: `test/showcase.test.ts`; `StateUiAppValidator.test.ts` expects
  a link to a list's `divided` refused.
- **General screen patterns and drawn parts replace per-model ones.** Breaking. `universal.screen.record{Table,Cards,
  Calendar,Board,Detail,Totals,Map,Chart,Tree}` take the dataset and fill their fields from its model;
  `universal.composed.{slotBoard,siteMarks,routeLine,paperForm,nestingSheet,fillLevels,bodySites,depthLog}` draw from
  records of one fixed shape. The 290 per-model patterns that only configured those shapes and the 131 family drawings
  are removed. Test: `npm run library:check`.
- **The theme org's duplicate facets are merged.** Shape, spacing and elevation facets with the same values are one
  facet each (`scripts/themes/facets.mjs`, `themeParts.mjs`). Test: `test/libraryTake.test.ts`.
- **Two composed parts for a twelfth hundred businesses.** `universal.composed.bundle` adds the drawings the twelfth hundred
  businesses' screens needed that no part already served: `lightningProtectionPlan` (air terminals, the conductor loop,
  down conductors and ground rods on a roof) and `courtLayout` (a court's lines, net posts, fence and drainage slope).
  The other 198 screens are patterns or reuse 38 existing parts. The library holds 473 parts.
  Test: `test/library.test.ts`.
- **Composed parts consolidated: pattern-shaped parts removed, near copies merged.** Breaking. `universal.composed.bundle` drops the
  1,148 parts whose components a screen pattern already places (a table, filters, stats, alerts, a chart, a calendar, a
  board or a form, with made-up rows), keeping those that fill three or more screens, those on a shared app's screen and
  the building blocks; merges 64 parts that copied another for a different trade into the one they copied; and drops 6
  that no screen uses. Parts renamed for the job: `bookmobileStops` is `stopRouteMap`, `chimneyReport`
  `inspectionReport`, `airfieldInspection` `inspectionChecklist`, `horseHaulStops` `haulStops`, `poolWaterTest`
  `waterTestDose`, `aquariumReadings` `waterReadingsChart`, `beadWall` `stockBinWall`, `culinaryStations`
  `kitchenStations`, `intakeDiagnostics` `deviceIntake`, `sheriffPatrolZones` `patrolZones`, `treeBlocks` `blockMap`,
  `rentalFleetBoard` `fleetStatusBoard`, `complaintMap` `caseMap`, `discCourseMap` `holeCourseMap`, `cheeseCase`
  `displayCase`, `stallBoard` `horseStalls` and `hoopPlacement` `embroideryPlacement`. The library holds 471 parts.
  Test: `test/library.test.ts`, `test/libraryTake.test.ts`.
- **Sixteen composed parts for an eleventh hundred businesses, filled reuse first.** `universal.composed.bundle` adds the parts
  the eleventh hundred businesses' screens needed that no part already served: `skidSpeed`, `expertReport`, `pileDrivingLog`, `siteForecast`, `roundRobinPool`,
  `terrazzoFloor`, `pondLinerPlan`, `pilePlan`, `securementPlan`, `cabinDeckPlan`, `gemGradingReport`, `crashSceneDiagram`, `corneaEvaluation`, `spineCurve`, `bmxTrackMap`, `masterKeyChart`. `expertReport` is a signed report written for the job rather than one trade, and fills five
  businesses' report screens. The hundred's other screens are patterns (97) or existing parts (87).
  Test: `test/library.test.ts`, `test/libraryTake.test.ts`.
- **A hundred and ninety-seven composed parts for a tenth hundred businesses.** `universal.composed.bundle` adds the
  screens of the tenth hundred businesses in the catalog: forms and entries (`velvetAntlerHarvest`, `greenRiceBuys`,
  `barrelMeasurements`, `letterpressTicket`, `playgroundAudit`, `foamTakeoff`, `foamThicknessCheck`, `coinGrading`,
  `reptileFeeding`, `honorBoxTally`, `wigHeadMeasure`, `placardCheck`, `crateQuote`, `recruitScreener`,
  `installmentPlanCalc`, `apostilleOrder`, `fireAssayBatch`, `sweepDebrisLog`, `ventAirflowReadings`,
  `nannyPlacementSteps`, `poleClimbLog`, `culinaryPracticals`, `eslPlacement`, `curfewLog`, `pantryVisits`,
  `dragTimeSlips`, `cartDailyTally`, `treeInspections`, `houseboatCheckout`, `hookTimingCheck`, `phoneIntake`,
  `ringResize`, `easementMonitoring`), documents (`truckSpecSheet`, `hazmatShippingPaper`, `soilNutrientReport`,
  `assayCertificate`, `timeshareListing`), lists, boards, calendars and charts (`quailHatchRates`, `shrimpTankWater`,
  `truffleHunts`, `sorghumBrix`, `canoeBuildLog`, `gunsmithJobs`, `mosaicCommissions`, `patternStorage`,
  `reflowProfile`, `saunaKitOrders`, `tideWorkWindows`, `particleCounts`, `sidingOrder`, `hideLots`, `tanningDrums`,
  `bellPartials`, `coinBuyOffers`, `stampApprovals`, `fishLandings`, `standHarvestBoard`, `kiteRepairs`,
  `riverFlowReport`, `hearingFollowUps`, `wigOrders`, `scrubOrders`, `trophyTeamOrders`, `trailerLotStock`,
  `forkliftLoadChart`, `forkliftServicePlans`, `truckRecon`, `oilDegreeDays`, `packageHoldLog`, `cardRackReorders`,
  `engravingQueue`, `sheetRoyalties`, `foleyCueSheet`, `roleBreakdown`, `auditionSlots`, `giftRangeChart`,
  `campaignMilestones`, `comparableDeals`, `catalogEarnings`, `catalogBids`, `taxNoticeTracker`, `apostilleRoute`,
  `trademarkDocket`, `markClearance`, `towerRentLadder`, `hangarWaitlist`, `soilSampleIntake`, `timeshareWeeks`,
  `taxAppealTracker`, `assessedValueCompare`, `mappingDeliverables`, `subtitleTiming`, `subtitleQueue`, `pollQuotas`,
  `pollCallShifts`, `birdSiteVisits`, `cleaningOutputGain`, `sharpsKioskPickups`, `sharpsContainers`, `cleanoutRooms`,
  `keepItems`, `nannyMatches`, `eslLevels`, `reentryGoals`, `gripStrengthChart`, `prostheticFittings`, `lasikDayList`,
  `geneticTestResults`, `limbVolumeChart`, `compressionGarmentOrders`, `mohsDayCases`, `medicalEquipmentLoans`,
  `nurseAssignmentBoard`, `nurseCredentials`, `pinballFaults`, `dragElapsedTimes`, `dogVaccineCheck`,
  `farmSchoolVisits`, `orchestraRehearsals`, `jazzSetTimes`, `wineByGlass`, `openBottleTracker`, `tortillaCounts`,
  `supperSeatings`, `fishFryCounts`, `sewingRepairQueue`, `phonePartsStock`, `jewelryEnvelopes`, `petMemorials`,
  `societyArtifacts`, `civilProcessPapers`) and drawings and maps (`quailBrooderPens`, `elkPastureRotation`,
  `shrimpRaceways`, `truffleTreeGrid`, `wildRiceBeds`, `sorghumEvaporator`, `canoeStations`, `mosaicCartoon`,
  `letterpressForm`, `castingPattern`, `pcbPlacement`, `saunaPlan`, `playgroundFallZones`, `seawallSection`,
  `cleanroomLayout`, `sidingElevation`, `bellProfile`, `stampAlbumPage`, `reptileRack`, `fishIceCase`, `kiteFrame`,
  `flyBins`, `audiogramChart`, `scrubEmbroideryProof`, `trophyPlateLayout`, `horseTrailerPlan`, `horseVanStalls`,
  `horseHaulStops`, `boatTrailerLoad`, `boatTransportRoute`, `exportCrateDrawing`, `oilDeliveryRoute`, `mailboxWall`,
  `cardFoldLayout`, `foleyPits`, `focusRoomSetup`, `valuationBridge`, `leasedTowerSites`, `hangarRow`,
  `droneFlightGrid`, `birdNettingPlan`, `lotSweepRoute`, `panelArrayCleaning`, `poleYard`, `culinaryStations`,
  `pantryShelves`, `handSplintMeasure`, `residualLimbMeasure`, `cornealMap`, `familyPedigree`, `mohsStageMap`,
  `pinballFloor`, `dogParkYards`, `pettingBarns`, `orchestraSeating`, `jazzTables`, `salsaBarWells`,
  `hotDogCartSpots`, `treehouseMap`, `houseboatDock`, `browMapping`, `petPlotMap`, `historyWalkTour`, `easementMap`,
  `sheriffPatrolZones`).
  Test: `test/library.test.ts`, `test/libraryTake.test.ts`.
- **A hundred and eighty-five composed parts for a ninth hundred businesses.** `universal.composed.bundle` adds the
  screens of the ninth hundred businesses in the catalog: forms and entries (`leafGrades`, `slabMoistureTest`,
  `poleBarnQuote`, `headFitting`, `climbChecklist`, `runnerFitSession`, `refillSales`, `skateSetupBuilder`,
  `inflatableSetup`, `bikeReturnCheck`, `benefitsChecklist`, `wetlandPlotForm`, `vetVisitRecord`, `pumpOutManifest`,
  `barrierTreatment`, `groomSkillSignoffs`, `qualificationScores`, `naturopathIntake`, `catchWeighOut`,
  `tableStampCards`, `winterizingChecklist`, `intermentRecord`), documents (`lightingQuote`, `jewelryLineSheet`,
  `oysterMenuBoard`), charts (`firingCurve`, `smokeTemperatures`, `moromiReadings`, `flowAndOutput`, `horseWorkHours`,
  `speciesTally`, `eggGradeResults`, `sortStations`, `scanPageCounts`, `lienRedemptions`, `reserveFundingPlan`,
  `recoveryClassSplit`, `analyteResults`, `mattressMaterials`, `commoditySales`, `barberStudentHours`,
  `readingLevelGains`, `tubingSessions`, `aquariumReadings`), lists, boards and calendars (`kindlingDates`,
  `logHomeStages`, `bootBench`, `gamePrintRun`, `scanBatches`, `treatmentTimeline`, `robotBuilds`, `advocateCaseload`,
  `drinkQueue`, `dollRepairWard`, `summerWeeks`, `certificateRequests`) and drawings and maps (`hutchRows`,
  `shadeBeds`, `tobaccoBarnTiers`, `spawnShelves`, `logCourses`, `postLayout`, `stairSection`, `boreProfile`,
  `towerAntennaStack`, `kilnCarSetting`, `smokerRacks`, `toyCutList`, `guideSpacing`, `footTracing`,
  `penstockProfile`, `hairColorWall`, `footPressureScan`, `beadWall`, `homeSalesLot`, `modelFloorPlan`,
  `dispenserLevels`, `lakeHops`, `weightAndBalance`, `launchSites`, `carriageRoute`, `sightingChart`, `fuelingRoute`,
  `eggPalletPack`, `baleYard`, `gameComponentSheet`, `rvSpaceMap`, `huntingTractMap`, `modelSiteBase`,
  `failureSiteSketch`, `delineationMap`, `testPitGrid`, `houseCallRoute`, `teardownStations`, `yardSprayRoute`,
  `clinicFloorChairs`, `hvacLabStations`, `droneCourseField`, `primaryToothChart`, `loungeChairs`, `graftZones`,
  `furnitureFloor`, `tubingLanes`, `emergenceCase`, `payPondMap`, `dimSumCarts`, `cottageMap`, `meadowPlots`,
  `unitStatusMap`, `wardenZones`, `infestationMap`).
  Test: `test/library.test.ts`, `test/libraryTake.test.ts`.
- **A hundred and twenty-nine composed parts for an eighth hundred businesses.** `universal.composed.bundle` adds the
  screens of the eighth hundred businesses in the catalog: forms and entries (`uPickTally`, `fleeceGrades`,
  `peanutGrades`, `pipeVoicing`, `hoseAssembly`, `moveSurvey`, `refurbGrades`, `crateReturns`, `poolWaterTest`,
  `stickLog`, `dailySheet`, `boardScores`), documents (`stopList`, `estateBinder`, `floodCertificate`,
  `screeningReport`, `procedureQuote`), charts (`frostProtection`, `flockRecord`, `weightLoss`, `fermentLog`,
  `drawWeightTest`, `cureProfile`, `strengthGain`, `planPayments`, `taskSuccess`, `voidingDiary`, `seizureLog`,
  `prenatalFlow`, `weighIns`, `unitHeadcount`), lists, boards and calendars (`bowBench`, `lensJobs`, `vehicleRuns`,
  `machineRepairTickets`, `taxCaseBoard`, `parentingCalendar`, `dentureCases`, `placementBoard`, `housekeepingBoard`,
  `clockBench`) and drawings and maps (`curingBarn`, `greenhouseBays`, `paddockRotation`, `charcuterieRoom`,
  `saltPans`, `shedElevation`, `boxBlank`, `ovenRacks`, `platingLine`, `frameTrace`, `waterTaxiStops`, `trolleyLoop`,
  `fuelIslands`, `showroomLayout`, `toolCribBins`, `cheeseCase`, `cellarBins`, `ventingLayout`, `serverRack`,
  `spliceMap`, `floodZoneMap`, `roomStaging`, `parcelLayers`, `rampSlope`, `sprinklerCoverage`, `treeSurvey`,
  `keyBoard`, `lightPlan`, `rangeLayout`, `mazeMap`, `ziplineCourse`, `triCourse`, `boardMovement`, `agingCabinet`,
  `catSuiteBoard`, `mooringField`, `bookmobileStops`).
  Test: `test/library.test.ts`, `test/libraryTake.test.ts`.
- **A pass over every notation: 250 more shapes and redrawn ones.** The clip art notations in `scripts/shapes/` gain
  five or more shapes each, traced from Pinhead and Twemoji as path data placed by `centre`, with their own colours;
  the diagram notations gain the standard symbols they lacked and fix the drawings that broke their standard. Each
  file's header credits its sources. Five purposes are shortened to the 60-character limit; the genogram's obligate
  carriers drop "in a family tree" when it would go over. The seed holds 1091 shapes; the showcase board fits under
  stateui-app's raised node limit. Covered by `test/shapes.test.ts`, which now counts 88 shapes with text slots.
- **The animals and sports are traced from Pinhead and Twemoji.** `scripts/shapes/animals.mjs` and `sports.mjs` draw
  Pinhead's map icons (CC0 1.0) and Twemoji's emoji (CC-BY 4.0: the cow, turtle, stopwatch, goal and yoga pose) as path
  data in the source's box, placed by `centre` in `scripts/shapes/trace.mjs`; the goal's net is two paths, as one is
  over the path data limit. Each file credits its sources; the own colours follow the new parts. Covered by
  `test/shapes.test.ts`.
- **A hundred and thirty-four composed parts for a seventh hundred businesses.** `universal.composed.bundle` adds the
  screens of the seventh hundred businesses in the catalog: forms and entries (`gradeOut`, `stillRuns`, `plateTuning`,
  `unitTally`, `colorOrder`, `tradeInGrading`, `dishAim`, `rescueReport`, `repoCondition`, `endScores`), documents
  (`blendSheet`, `stitchOut`, `benefitEstimate`, `placementSlip`, `rateIndication`, `haccpPoints`, `mediationAgenda`,
  `termsSheet`, `homeStudyChecklist`, `skillSheet`), charts (`storageTemps`, `chillHours`, `smokehouseLog`,
  `springLoadTest`, `reeferTrace`, `sizeRun`, `fittingResults`, `drawSchedule`, `coverageReport`, `radonResult`,
  `spirometry`, `tympanogram`, `licenseHours`, `sweatEquity`, `bloodSupply`, `fryPlan`, `scaleHouseTickets`), lists,
  boards and calendars (`hullerReceipts`, `violinBench`, `riderBoard`, `bestByList`, `shotBoard`, `pitchTracker`,
  `petClaims`, `virtualWaitingRoom`, `benefitClaims`, `procedureBoard`, `courtBookings`, `counterQueue`) and drawings
  and maps (`shakeMap`, `flightPens`, `trapLines`, `panelNesting`, `trussProfile`, `crateDrawing`, `hoopPlacement`,
  `flatPattern`, `armoredStops`, `truckLoadPlan`, `stowagePlan`, `tireRackMap`, `paperCutDown`, `bayPlanogram`,
  `roomMeasure`, `tinWall`, `sheetIndex`, `programLayers`, `exchangeTimeline`, `boothPlan`, `facadeSurvey`, `beamCheck`,
  `soundingsMap`, `registerPlan`, `jointCount`, `pocketChart`, `puttingCourse`, `preserveFields`, `houseTourRoute`,
  `boatLineups`, `curlingDraw`, `glampMap`, `boatYardMap`, `lashMap`, `landfillCells`).
  Test: `test/library.test.ts`, `test/libraryTake.test.ts`.
- **A hundred and fifty composed parts for a sixth hundred businesses.** `universal.composed.bundle` adds the
  screens of the sixth hundred businesses in the catalog: forms and entries (`roundupSheet`, `hullLayup`,
  `sailMeasurements`, `gearInspection`, `bindingRelease`, `seatingAssessment`, `merchantApplication`, `workingLengths`,
  `diveLog`, `claimingSlips`, `inspectionResult`), documents (`packoutReport`, `cycleRecord`, `repairBilling`,
  `scheduleOfAccounts`, `bindingAuthority`, `experienceMod`, `scheduleOfLoss`, `holterSummary`, `beneficiaryBudget`),
  lists and boards (`inBondLog`, `standingOrderGrid`, `surfacingQueue`, `submissionQueue`, `echoWorklist`, `taxRoll`,
  `delinquentNotices`) and drawings and maps (`berryRows`, `baleStack`, `tubeLayout`, `deckLayout`, `sailPlan`,
  `dieLayout`, `harnessBoard`, `ringCourses`, `seatMap`, `escortRoutes`, `deliveryPath`, `adPlacement`, `tourRoute`,
  `trailerYard`, `scaffoldElevation`, `fundsTracing`, `plantingPlan`, `turningCounts`, `signalTiming`, `boringPlan`,
  `boringLog`, `photometricGrid`, `seatAssignments`, `veinMap`, `targetScores`, `tableFloor`, `ropesLayout`,
  `tableSeating`, `carSpots`, `stationAssignments`, `dippingCabinet`, `engravingProof`, `gutterRun`, `inspectionRoute`,
  `canalMap`).
  Test: `test/library.test.ts`, `test/libraryTake.test.ts`.
- **A hundred and forty-one composed parts for a fifth hundred businesses.** `universal.composed.bundle` adds the
  screens of the fifth hundred businesses in the catalog: forms and entries (`kilnLog`, `phLog`, `lambingRecord`,
  `cuppingScores`, `provisionOrder`, `lamenessExam`, `visitObservation`, `scaleTests`), documents (`scheduledProcess`,
  `orthoticPrescription`, `escrowAnalysis`, `divisionOrder`, `splitSheet`, `editDecisionList`, `wardAccounting`,
  `simulationOrder`), lists and boards (`lossTriangle`, `interestDeck`, `delinquencyQueue`, `respiteBookings`,
  `recordingQueue`, `indexBook`, `caseloadBoard`) and drawings and maps (`bogMap`, `trellisMap`, `bladeSpec`,
  `panelCartoon`, `frameGeometry`, `hideNesting`, `railingElevation`, `turbineLayout`, `uldPlan`, `kitchenLayout`,
  `boothMap`, `stoneLayout`, `ladderDiagram`, `towerElevation`, `stackingPlan`, `noiseContours`, `dewarMap`,
  `discCourseMap`, `midwayMap`, `bodyChart`, `audioWiring`).
  Test: `test/library.test.ts`, `test/libraryTake.test.ts`.
- **A hundred and twenty-six composed parts for a fourth hundred businesses.** `universal.composed.bundle` adds the
  screens of the fourth hundred businesses in the catalog: forms and entries (`hiveInspections`, `serveAttempts`,
  `intakeDiagnostics`, `saddleFit`, `shoeingRecord`, `feedingLog`, `screeningOrder`), documents (`deviceHistoryRecord`,
  `hazmatBol`, `eobDocument`, `affidavitOfService`, `banquetEventOrder`, `adverseAction`, `custodyForm`), lists and
  boards (`switchList`, `newsRundown`, `shareRegister`, `evidenceLog`, `zoningCases`, `lifeguardRotation`,
  `immunizationSchedule`) and drawings and maps (`udiLabel`, `lawTag`, `capacityPlate`, `irrigationZones`, `standMap`,
  `tapLines`, `tileLayout`, `compartmentLoad`, `towMakeup`, `rampMap`, `familyTree`, `parcelMap`, `shellfishTags`,
  `leaseGear`, `boardShape`, `dockLayout`, `frameDesign`, `stallBoard`).
  Test: `test/library.test.ts`, `test/libraryTake.test.ts`.
- **The people are traced from Pinhead.** The ten figures of `scripts/shapes/people.mjs` are Pinhead's map icons (CC0 1.0):
  their path data made absolute and split at its moves into a head, a body and props (`pin` fits each to the shape's
  units), drawn in the kit's colours with outlines; the board, wave marks and rays stay drawn. Presenting is the person
  holding branches without the branches, waving the person reaching up, and the desk's torso and top split along the
  desk's edge. Their own colours follow the new parts. Covered by `test/shapes.test.ts`.
- **A hundred and forty composed parts for a third hundred businesses.** `universal.composed.bundle` adds the screens
  of the third hundred businesses in the catalog: forms and entries (`feedCall`, `grainShrink`, `goldBuy`,
  `lensOrder`, `principalLimit`, `infusionRecord`, `driverBank`, `smokerLog`), documents (`batchTicket`,
  `ginSettlement`, `exciseReturn`, `ownerStatement`, `postageStatement`, `hoodReport`, `birthRecord`, `nightAudit`),
  lists and boards (`penSheet`, `runList`, `courtDocket`, `ballotTracking`, `prenatalFlowsheet`, `amortizationSchedule`)
  and drawings and maps (`orchardRows`, `seamPlan`, `deckFraming`, `pickPlan`, `binLevels`, `cartLoad`, `panelLayout`,
  `vinCertLabel`, `stallMap`, `rollGang`, `skinTestGrid`, `rackMap`, `rollOffs`, `pipelinePatrols`, `roadCondition`).
  Fix: stat values in 76 parts were text with commas, signs or units ("60,500", "$3.87", "37%"), which the stat shows
  as a dash; they are numbers now, with `format`, `currency`, `fractionDigits` and `_unit`.
  Test: `test/library.test.ts`, `test/libraryTake.test.ts`.
- **A hundred and eighteen composed parts for a hundred new businesses.** `universal.composed.bundle` adds the screens
  of the hundred businesses newly in the catalog: forms and entries (`killSheet`, `lyeCalculator`, `charterQuote`,
  `feeBill`, `rentCalculation`, `weightBalance`, `checkCashing`), documents (`houseBill`, `wasteManifest`,
  `calibrationCertificate`, `planOfCare`, `ceremonyScript`, `financeAgreement`), lists and boards (`locateTickets`,
  `taskCards`, `legalNotices`, `biopsyLog`, `roommateMatch`) and drawings and maps (`treeBlocks`, `stripingLayout`,
  `fenceLayout`, `signElevation`, `haulerLoad`, `consolidationPlan`, `surveyPlat`, `footExam`, `lesionMap`,
  `tournamentBracket`, `printTemplate`, `fleetMap`, `billboardMap`). `lesionMap` draws the Commons body outlines.
  Test: `test/library.test.ts`, `test/libraryTake.test.ts`.
- **A hundred and sixty-one composed parts for a second hundred businesses.** `universal.composed.bundle` adds the
  screens 71 businesses lacked and the last eight the catalog marked missing: forms and records (`heatEntry`,
  `cellarOperation`, `labCaseIntake`, `newPawn`, `mdsAssessment`, `soilCarbonSamples`, `catchEntry`, `childCheckIn`,
  `childSignOut`), documents (`closingStatement`, `injurySettlement`, `certificateOfInsurance`, `callSheet`,
  `acordApplication`, `fireInspectionReport`), lists and boards (`signalQueue`, `policeHolds`, `courtDeadlines`,
  `storageLienSteps`, `accountsToWork`, `teeSheet`, `credentialVault`, `proofSelection`) and drawings and maps
  (`sprinklerLayout`, `trussLayout`, `nestParts`, `droneMission`, `airspaceCheck`, `termiteGraph`, `removalPlan`,
  `deviceMap`, `propertyMeasure`). The body charts `acupuncturePoints` and `soapBodyNote` draw the CC0 gender-neutral
  front and back outlines from Wikimedia Commons as path shapes. Test: `test/library.test.ts`,
  `test/libraryTake.test.ts`.
- **A test of the reused assembly.** `instanceStates.test.ts` checks that an instance whose parts are watched
  assembles its app once while nothing changes and again after a part is written.
- **The sheet viewer has an Edit link.** `universal.sheets.viewer` puts its tabs in a row with an Edit link on the
  right (`children.bar.children.edit`), shown only to people who may write the workbook (the sheet's `viewOnly`); the
  app sets the screen and params it opens. Breaking: the tabs moved to `children.bar.children.tabs`. Covered by the
  library seed tests.
- **The spreadsheet editor has a Conditional format menu, and a chart part charts a range.**
  `universal.sheets.spreadsheet` (2.3) adds a toolbar menu of comparisons with the active value, top and bottom 10,
  averages, duplicates, errors, colour scales, data bars and clearing. The new composed part `universal.sheets.chart`
  is a hidden sheet linked to a workbook record and a chart of its `dataRange`. Covered by the library seed tests.
- **The spreadsheet editor has sheet tabs, and a viewer shows a workbook record.** `universal.sheets.spreadsheet` (2.x)
  places its sheet's `sheets` and a tab strip below the grid (tabs, a menu with rename, add and delete, a + button and
  the shown sheet's name); the editor pattern's `cells` slot is `sheets`. The bundle adds the model
  `universal.sheets.workbook`, the sample dataset `universal.sheets.sampleWorkbooks` and the composed part
  `universal.sheets.viewer`, a read-only sheet with its tabs to place in a screen, document page or slide, linked
  `<-sheets` to a record. The showcase example is a workbook of two sheets. Covered by the library and showcase seed
  tests.
- **The hands are traced from Twemoji.** The waving hand, pointing hand, thumbs up and handshake are Twemoji's emoji (CC-BY 4.0), their path data fitted to each shape's units by `scripts/shapes/trace.mjs` (`fit`) and drawn in the kit's colours with outlines; `scripts/shapes/people.mjs` credits the source. Covered by `test/shapes.test.ts`.
- **Sixty-four composed parts for a hundred more businesses.** `universal.composed.bundle` adds forms and records
  (`leakSurvey`, `tireRegistration`, `tradeInCheck`, `notaryJournal`, `conditionReport`, `patientCareReport`,
  `intraopRecord`, `clerkingSheet`, `incidentLocation`, `phoneCheckIn`), documents (`givingStatement`, `advanceSheet`,
  `termReportCard`, `generalPriceList`, `cueSheet`, `metroExport`, `statusPage`), lists and boards (`shelterBeds`,
  `leagueStandings`, `leagueScores`, `flightWatch`, `skuForecast`, `camReconciliation`, `allocationRules`, `termBase`,
  `redirectMap`, `selections`, `plateMembers`, `noticeDeadlines`, `flatplan`, `rehearsalConflicts`, `photoMatch`,
  `reportTemplates`, `passScan`, `leadScan`, `carpoolLine`, `plateCheck`, `colorMatch`, `templateCard`,
  `questionLogic`, `formBuilder`, `videoVisit`, `realtimeFeed`, `proofPins`), maps (`sensitiveSites`, `gearMap`,
  `noGoZones`, `walkTrack`, `turfMap`) and drawings (`roofPlan`, `moistureMap`, `poolPlan`, `mazePlan`, `wellLog`,
  `cabinetPlan`, `sitePlan`, `tentLayout`, `injectionMap`, `audiogram`, `floorSketch`, `stagePlot`, `plotMap`,
  `roastCurve`, `seatPicker`). Test: `test/library.test.ts`, `test/libraryTake.test.ts`.
- **Twelve composed parts for a machine shop, an airport services desk, home health, a mine and a courier.**
  `universal.composed.bundle` adds `machineJobs`, `jobTraveler`, `conformanceCertificate`, `oeeBoard`, `costRollup`,
  `trainingMatrix` and `mrpSuggestions` for the shop, `flightArrivals` and `fuelOrders` for the airport desk,
  `oasisAssessment`, `gradeControl` (a bench plan drawing) and `custodyScan`. Test: `test/library.test.ts`,
  `test/libraryTake.test.ts`.
- **Four composed parts for a dry cleaner.** `universal.composed.bundle` adds `garmentTicket` (garments on a ticket),
  `ticketAssembly` (assembly to tickets), `driverRoute` (the driver's route with bag scans) and `solventLog` (solvent
  purchases and usage). Test: `test/library.test.ts`, `test/libraryTake.test.ts`.
- **Twelve composed parts for an auto repair shop, a bakery and an accounting firm.** `universal.composed.bundle` adds
  `vinDecode`, `laborGuide`, `partsCatalog`, `partsQuotes`, `estimateSend` and `repairAuthorizations` for the shop,
  `pickupSchedule` for pre-orders by pickup time, `helpCenter` and `myCases` for the help desk, and `documentRequests`,
  `accountMapping` and `leadSchedule` for the firm. Test: `test/library.test.ts`, `test/libraryTake.test.ts`.
- **Two composed parts for a plumber and a daycare.** `universal.composed.bundle` adds `planTakeoff` (runs measured,
  fixtures counted and areas traced on a plan drawing, with quantities by cost code) and `ratioSchedule` (each room's
  children and staff by hour against its ratio, with the hours short). Test: `test/library.test.ts`,
  `test/libraryTake.test.ts`.
- **Eleven composed parts for farms, a vending operator and a uniform service.** `universal.composed.bundle` adds
  `taskTimer`, `chuteSide` (working cattle at the chute), `milkShipments`, `fieldOperation` (an application with its
  products, weather and re-entry time), `binCards`, `scaleWeighing` and `scaleTicket`, `pieceRateTickets` (piece pay
  topped up to the minimum wage), `floorPlan` (a room's fixtures in a drawing), `visitProof` (photos and a signature) and
  `scanInOut` (tagged garments against an account). Test: `test/library.test.ts`, `test/libraryTake.test.ts`.
- **Six composed parts for a veterinary clinic.** `universal.composed.bundle` adds `vaccineCertificate` (a rabies
  certificate on a page), `healthCertificate` (a travel health certificate), `dispensingLabel` (the fill beside a
  label preview), `treatmentSheet` (inpatient orders by hour), `anesthesiaRecord` (drugs, vital signs on a chart and
  events) and `reportCard` (a pet's day for its owner). Test: `test/library.test.ts`, `test/libraryTake.test.ts`.
- **Nine composed parts for a dental office.** `universal.composed.bundle` adds `toothChart` (a drawing of the 32
  teeth with five surfaces each), `perioChart`, `clinicalImages` (a record grid and a lightbox), `visitCoding`,
  `eligibilityCheck`, `prescriptionEntry`, `controlledSigning` (EPCS with a PIN and a token code), `noteSigning` and
  `accessAudit`, which also fill the shared health apps. The tooth chart and the perio grid scroll sideways on a
  phone. Test: `test/library.test.ts`, `test/libraryTake.test.ts`.
- **Fifty composed parts for single businesses.** `universal.composed.bundle` adds the parts the catalog's liquor
  store, car dealership, realtor, pharmacy, hotel and resort lacked, most of which also fill the shared apps (INV,
  BUY, POS, SHOP, CRM, PEOPLE, SUBS, MKT, DOCS, ASSET, MAIL, BOOK): `idCheck`, `receivingCheck`, `lotTrace`,
  `purchaseOrderDocument`, `tenderPanel`, `openTickets`, `cashCount`, `saleReceipt`, `facetedSearch`,
  `customerAccount`, `shippingRates`, `contactLog`, `shiftRoster`, `availabilityGrid`, `timeClock`, `expenseClaim`,
  `memberPortal`, `segmentBuilder`, `mailDesigner`, `signupFormBuilder`, `planogram`, `templateFill`,
  `signatureRequest`, `signingStatus`, `assetCheckout`, `maintenanceCalendar`, `depreciationSchedule`, `assetAudit`,
  `mailRules`, `bookingChange`, `resourceDay`, `staffHours`, `listingEditor`, `threeWayReconciliation`,
  `offerComparison`, `agreementDocument`, `commissionSplits`, `drugReview`, `controlledRegister`, `restrictedSaleLog`,
  `provenanceLedger`, `batchRecord`, `roomGrid`, `rateCalendar`, `kitchenTickets`, `eventOrderDocument`,
  `guestItinerary`, `spotMap`, `dealWorksheet`, `productMenu`. Each is a tree of existing components with sample
  records and exposes that say what to link and which values the app's logic computes; the planogram, the spot map,
  the kitchen board and the timeline calendars scroll sideways on a phone. Test: `test/library.test.ts`,
  `test/libraryTake.test.ts`.
- **The spreadsheet editor is a composed part.** `scripts/library/sheets/spreadsheet.composed.json` builds
  `universal.sheets.spreadsheet` (1.0.0): the toolbar, formula bar and sheet in its context menu, as one node an app
  places in any screen or panel and follows by version. Its nodes reach the sheet as
  `#spreadsheet.children.grid.trigger` instead of `@id sheet`, so two editors on a screen stay apart; it exposes the
  sheet's cells, columns, rows, counts and frozen panes. The pattern `universal.sheets.editor` (6.0.0) is a screen
  whose root is the part, with its slots at the same paths. Breaking: the pattern no longer copies the tree, and the
  sheet has no `@id`. Checked by `library:build` (each part written and validated through the tools) and in the live
  preview.
- **The hands, the bevel gear and the heart are redrawn.** The waving hand, pointing hand, thumbs up and handshake were boxes laid over each other, with seams where they crossed; each is now one outline (the waving hand's splayed fingers and thumb, the pointing hand's index and curled fingers, the thumbs up's fist), and the handshake is a hand closing over the other's back with its thumb across. The bevel gear's two cones overlapped; they now narrow to one apex and mesh along their shared slant. The heart's aorta read as a horseshoe magnet; it is an arch with its three branches. Covered by `test/shapes.test.ts`.
- **The shapes contact sheet draws chosen shapes enlarged.** `scripts/shapes/render.mjs` takes the shape names (comma-separated) and a scale after the scheme, to look at one shape's detail.
- **The shapes board's scheme select shows the active scheme.** It links its value to `$.theme.active.theme` instead of holding a `{{ }}` text, which a node value never evaluates; a pick switches the scheme on both screens. Fix: the select was blank until a pick. Covered by `test/shapes.test.ts`.
- **The statenet bridge tells the pages whether it saves their changes.** `AppBridge` sends
  `{ type: 'saving', on, clientId }`: on after it reconciles the statenet with the instance attached, off when the
  instance's session closes, and the current value in answer to a page's hello; `StatenetLink` exposes its `clientId`
  for `statenet.left`. A page's change made while the instance was not attached was dropped without a word. Checked in
  the live preview (stopping and starting the daemon); the page side is tested in statenet's
  `statenetChannel.test.ts`.
- **The shapes showcase is one board.** `scripts/shapes/showcase.mjs` builds `shape-showcase-board`: a `viewport` over one `drawing` of all 841 shapes, a frame per notation in a column per field (`FIELDS`), a floating header with the scheme select, the effect and clip art colours pickers and zoom and fit buttons, and a details card that a press on a shape fills; the drawing controls are its second screen. The tiles, the per-notation screens and their selection rules are gone. Breaking. Covered by `test/shapes.test.ts` and `test/showcase.test.ts`.
- **The spreadsheet editor's toolbar folds on narrow screens.** It is a `toolbar` with `overflow: collapse`: one line
  at any width, with what does not fit in its more menu. Test: `test/libraryTake.test.ts`.
- **Fix: the spreadsheet editor fills the screen without scrolling the page.** The grid starts at 16rem and grows into
  the height the toolbar and formula bar leave, so only the sheet scrolls; it was a fixed 36rem, which with a wrapped
  toolbar made the page taller than the window. Test: `test/libraryTake.test.ts`.
- **Clip art in its own colours.** The 19 clip art notations keep colours of their own in `scripts/shapes/own/` (the gift box blue with white dots and a red bow), which the kit writes onto each shape's nodes with their patterns and exposes with `colors`; a drawing or shape set to `colors: theme` draws them in the theme's diagram colours. `own/check.mjs` lists any painted node without one and renders the set's sheet (`render.mjs … own`); a shape past 100 exposes keeps only its direct parts' own colours. The clip art showcases add an Own colours / Theme picker that carries across screens. Covered by `test/shapes.test.ts`.
- **The spreadsheet editor's Text size items show their keys.** Small, Medium and Large carry Ctrl+Alt+Shift+S, N and G.
  Test: `test/libraryTake.test.ts`.
- **The spreadsheet editor's alignment segments show their keys.** Each align and vertical align option's tip names its
  Ctrl+Alt+Shift key. Test: `test/libraryTake.test.ts`.
- **Thirteen composed parts for business screens.** `universal.composed.bundle` adds `filterBar`, `objectHeader`,
  `kpiTile`, `activityTimeline`, `approvalPanel` (approve and reject through `request.approve` and `request.reject`,
  reject asking for a reason), `lineItemEditor`, `posKeypad`, `slotPicker`, `barcodeField` (keyboard-wedge scanners),
  `pivotTable`, `reconciliationMatcher`, `ganttChart` (a drawing of bars) and `importMapper`, each a tree of existing
  components whose exposes say what to link and which values the app's logic computes. Each holds sample records
  and values, so it shows filled where it is placed. At phone width the pivot table stays a table, and the Gantt
  chart's bars keep a 44rem width and scroll sideways. Breaking: the Gantt drawing moved to
  children.panes.end.children.chart. Test: `test/library.test.ts`,
  `test/libraryTake.test.ts` (the library seed builds them through `ui_composed_write`).
- **Shapes expose every part's colours, shading and effect; a vivid scheme.** The kit exposes the fill and stroke of every painted node of each part, `children.body.shading` (depth by default) and `children.body.effect` and `effectColor`. The theme org adds `universal.diagram.vivid` (accent bodies, solid secondary and tertiary parts, light and shade on). Each shape showcase's header has the vivid scheme and an effect picker (Flat, Shadow, Lift, Glow), which takes the place of the menu's footer to stay under the node limit. Tests: `test/shapes.test.ts`, `test/showcase.test.ts`, `test/libraryTake.test.ts`.
- **The spreadsheet editor shows the border, colour and size keys.** Every border item, the row height and column width
  presets, and new Next colour and Next fill items carry their Ctrl+Alt+Shift keys. Test: `test/libraryTake.test.ts`.
- **Every key of the spreadsheet editor shows where its action is.** The decimals, import and export buttons' tips, the
  Format submenu's alignments and number formats, and new Larger, Smaller, More decimals and Fewer decimals items.
  Test: `test/libraryTake.test.ts`.
- **The spreadsheet editor's toolbar sets vertical alignment and text size.** A segmented control linked to
  `#sheet.style.valign` sits after the alignment, and a select linked to `#sheet.style.size` before the text colour.
  Test: `test/libraryTake.test.ts`.
- **The spreadsheet editor has a Borders menu and a Format submenu.** The toolbar's border select is a menu of the
  sheet's border commands; the context menu's Format submenu holds text styles, alignment, text size, number format,
  colours, fill, borders, row height and column width. Test: `test/libraryTake.test.ts`.
- **The wrap text button's tip shows Ctrl+Alt+W.** Test: `test/libraryTake.test.ts` (the library seed builds it).
- **The strikethrough button's tip shows Ctrl+5.** Test: `test/libraryTake.test.ts` (the library seed builds it).
- **183 more shapes, ten new notations and text slots where people write.** `layouts` (Venn sets, cycles, hub and spokes, timeline, step arrows, matrices, SWOT, scale, road, mind map, every segment a text slot), `people`, `business`, `office`, `education`, `maps`, `animals`, `construction`, `sports` and `music`; more shapes in infographic, pictogram, medical, devices, transport, food, nature, buildings, geometry and safety; text slots on the gauge, battery, progress ring, card fan, conversation, callouts, banner and plaque (76 shapes have them). Two more showcase apps, `shape-showcase-work` and `shape-showcase-world`. `render.mjs` draws text slots. Test: `test/shapes.test.ts`, `test/showcase.test.ts`.
- **The spreadsheet editor's toolbar tips show the keys.** Undo, redo, bold, italic, underline, clear formatting,
  insert and delete rows and columns, the sorts, filter, clear filter and freeze carry `shortcut`. Test:
  `test/libraryTake.test.ts` (the library seed builds it).
- **Clear filter shows its key.** Ctrl+Alt+L in the spreadsheet editor's context menu. Test:
  `test/libraryTake.test.ts` (the library seed builds it).
- **The sort and freeze items of the spreadsheet editor's context menu show their keys.** Ctrl+Alt+↑, Ctrl+Alt+↓
  and Ctrl+Alt+F. Test: `test/libraryTake.test.ts` (the library seed builds it).
- **Row below and Column right show their keys.** Row above shows Ctrl+=, Row below Ctrl+Shift+=, Column right
  Ctrl+Alt+Shift+=. Test: `test/libraryTake.test.ts` (the library seed builds it).
- **Fix: a shape's turned groups turn about their own point.** The kit's `group` gives a rotated group `origin: [0, 0]`; a drawing turns a group about the centre of its bounds otherwise, which pulled apart the 21 turned groups of the clip art (the thermometer's mercury, the capsule's halves, the pencil, the telescope, the card fan, the gauge needle, the turbine blades). Test: `test/shapes.test.ts`.
- **The column items of the spreadsheet editor's context menu show their keys.** Column left shows Ctrl+Alt+= and
  Delete columns Ctrl+Alt+-. Test: `test/libraryTake.test.ts` (the library seed builds it).
- **The spreadsheet editor's context menu shows its keys.** Row above shows Ctrl++, Delete rows Ctrl+-, Filter by
  this value Ctrl+Shift+L and Clear formatting Ctrl+\, beside the cut, copy, paste and clear contents keys. Test:
  `test/libraryTake.test.ts` (the library seed builds it).
- **The spreadsheet editor's context menu separates its groups.** Dividers set off cut, copy and paste, insert and
  delete, sort and freeze, and clear, and the sort from the filter items in Sort and filter. Test:
  `test/libraryTake.test.ts` (the library seed builds it).
- **Named text slots on shapes.** A shape definition's `texts` (the kit's `text(title, box, place)`) become placed `drawText` nodes under `children.body.children.texts`, each exposing its `_text` and its `place` (`center`, `top`, `bottom`, `left`, `right`); eleven shapes have them, and the showcase numbers them in their tiles and lists them in the details card. `scripts/shapes/layers.d.mts` types the tone layers for the test. Test: `test/shapes.test.ts`.
- **The spreadsheet editor has a context menu.** `universal.sheets.editor` puts the sheet in a `menu` with
  `anchor: pointer` (slot `menu`): cut, copy and paste, then submenus Insert, Delete, Sort and filter and Clear, and
  freeze, with the column items hidden on a row and the row items on a column.
  The slot `cells` moves to `children.grid.trigger.cells`. Test: `test/libraryTake.test.ts` (the library seed builds
  it).
- **169 clip art, infographic and subject shapes in thirteen notations.** `objects`, `nature`, `transport`, `buildings`, `food`, `games`, `infographic`, `pictogram`, `decorative`, `science`, `medical`, `devices` and `energy`, each picture two to four parts in tone layers so duotone and tritone colour it; two showcase apps, `shape-showcase-clipart` and `shape-showcase-infographics`. `scripts/shapes/render.mjs` renders a notation to a PNG contact sheet. Test: `test/shapes.test.ts`, `test/showcase.test.ts`.
- **The spreadsheet editor sorts, filters, freezes, imports and exports.** `universal.sheets.editor` adds toolbar
  buttons for sort ascending and descending, filter by the active cell, clear filter, freeze, import CSV, export CSV
  and export workbook. Test: `test/libraryTake.test.ts` (the library seed builds it).
- **The sheets editor pattern has undo and redo buttons.** `universal.sheets.editor` starts its toolbar with buttons that send `undoEdit` and `redoEdit` to `#sheet`. Test: the library seed check (`npm run library:check`).
- **Shapes paint their parts in tone layers, and duotone and tritone colour each shape.** `kit.mjs` `layerOf` puts the outline and body parts (leads, pins, ports, a fold, a rim) in layer 1 and other parts in 2; `scripts/shapes/layers.mjs` sets the rest by shape (a gear pair's pitch circle, a valve's actuator, UML compartments as body). Layers 2 and 3 paint from the slot's `fill2`/`stroke2` and `fill3`/`stroke3`. The cube, banner and thought bubble are split into parts. `universal.diagram.duotone` puts every shape's body in the accent and its parts in the secondary, `tritone` its details in the tertiary; mono, outline and spectrum stay one tone. Test: `test/shapes.test.ts` (the tone layers).
- **A spreadsheet pattern and example.** The library's `sheets` bundle (`universal.sheets.bundle`) holds `universal.sheets.editor`: a toolbar of `toggleButton`, `segmented`, `select` and `button` nodes and a formula bar linked to `#sheet`, over a `sheet` (slots `toolbar` and `cells`). The showcase's data group has a budget `sheet` example. Test: `scripts/library` build, `test/showcase.test.ts`; `src/infrastructure/mcp/instructions.test.ts` lists the new topic.
- **The library's empty state and the deck's style panel are compositions.** `universal.composed.emptyState` (a panel of
  an icon, a title, a text and a toolbar slot) replaces the `emptyState` component, and the collection empty-state pattern
  places it (slot `children.empty.children.actions.children`). The deck pattern's `look` is a panel of three `segmented`
  controls linked to the deck's `themeName`, `mode` and `accent`, with a `themes` slot; `deckLook` is gone. The
  showcase drops the drawer, toast, emptyState and deckLook examples, and the measurement needs ask for modal and
  toastRegion. Test: `npm run library:build`'s checks, the showcase seed test.
- **The shapes showcase shows each shape as a tile you can select.** A notation screen is a details card and a wrapping
  row of interactive cards, each holding a drawing of one shape framed to its own size; a press fills the details card
  with the shape's component name, slot, size and anchors, and a browser rule per screen selects the pressed tile. The
  notations are shared among four apps; `shape-showcase-mechanical` is new. Test: `test/showcase.test.ts`.
- **Four shape sets that are not diagrams.** `scripts/shapes/` adds `mechanical` (31 machine elements), `fluidpower`
  (26 ISO 1219 symbols), `electronics` (19 components electrical lacks) and `geometry` (26 complex shapes: stars,
  polygons, block arrows, callouts, banners, picture shapes), each on its diagram slots. Test: `test/shapes.test.ts`.
- **Shapes on diagram slots.** `scripts/shapes/slots.mjs` gives every shape a slot (a default per notation and the
  shapes that differ) and lists the shapes that keep their tones; `kit.mjs` repaints each outline from its slot. The
  shapes showcase lists the default palette with each diagram scheme and has a picker in every screen's header. Test:
  `test/shapes.test.ts`, `test/showcase.test.ts`.
- **The theme org's palettes set secondary, tertiary and categorical fills, and five diagram schemes.**
  `themeParts.mjs` takes the ranked colours from the source theme or its data colours farthest in hue, and fails a
  palette whose `text.base` on a `soft` is under 4.5:1; `facets.mjs` adds `universal.diagram.mono`, `outline`,
  `duotone`, `tritone` and `spectrum`. Test: `test/themePresets.test.ts`.
- **Secondary and tertiary skip near greys.** A palette's ranked colours come from its data colours that are not near
  grey; nord, gruvbox, rose, green and ayu are at 1.2.0. Shapes with an inside label on a solid fill take the slot's
  fill and text, so the label stays readable. Test: `test/shapes.test.ts`.
- **The shapes showcase drawings fit their width.** Every sheet and controls drawing in `scripts/shapes/showcase.mjs`
  uses `fit: "width"` instead of a fixed pixel height, so a sheet 1400 units tall is no longer 1400 px tall on a phone.
  The seed is rebuilt in stateui-2d. Test: `test/shapes.test.ts`.
- **A new owner starts with the shapes showcase too.** statenet's `installStarters` adds the three shapes showcase apps,
  linked to the shapes org's shapes, and logs a second line when it does; an owner that holds parts gets them as well.
  Test: `test/showcase.test.ts` (the three apps valid with no errors or warnings, beside a part).
- **`shapes:build` makes the shapes showcase and writes stateui-2d's seed; `showcase:build` writes
  stateui-components'.** After the shapes and bundles are released, `buildShapeSeed.mjs` creates the three showcase
  apps of `scripts/shapes/showcase.mjs` through `ui_app_create`, `ui_screen_create` and `ui_nodes_write` (each
  screen made first, since every menu links to the others), validates them, and `--sheets` screenshots each of their
  screens; the per-notation sheet apps are gone. Both builders find their folders through statenet's `seedDirOf`.
  Test: `test/shapes.test.ts` ("should hold the showcase apps").
- **The library has documents.** The bundle `universal.docs` holds composed pages (`titlePage`, `contentsPage`,
  `chapterPage`, `twoColumnPage`, `referencesPage`, `letterPage`) and the patterns `universal.docs.report` and
  `universal.docs.letter`; the showcase has examples of `document`, `page`, `figure` and `heading`. Tests:
  `src/infrastructure/mcp/instructions.test.ts`, the library check (`npm run library:check`).
- **Shapes carry their anchors in the tree, and the lines notation is gone.** The shapes kit writes each shape's
  anchors onto its `body` group, where connectors find them; the line ends are the connector's own marks, so
  `lines.mjs` is removed (387 shapes in 18 notations). The showcase has a connector example: a flow arranged in layers
  from its connectors, with ends a person can drag. Tests: `test/shapes.test.ts`, `test/libraryTake.test.ts`,
  `test/composedTools.test.ts`, `src/infrastructure/StateUiComponentCatalog.test.ts`.
- **The library's deck is composed.** `universal.slides.deck` gives the `slideDeck` a header (`deckClock`, the
  counter), a presenter column (the shown slide fitted to the room beside `deckNotes` and `deckLook`, then the
  labelled previous and next `slideView`s, flat and bordered) and a footer (previous, next, play, the view switch, full screen), each linked
  to the deck by node reference. The showcase shows the composed deck and a card for each part. Tests:
  `test/library.test.ts` (the seed is the build of its sources), stateui-components `test/seeds.test.ts`.
- **Licensed under Apache-2.0 instead of MIT.** Apache-2.0 is as permissive as MIT and adds a patent grant. Releases
  before this one remain under MIT.
- **The library has a narration model.** `universal.slides.narration` (`slide`, `clip` an object with default `{}`, `script`) ships in `universal.slides.bundle`, for the clips of a deck. Test: `npm run library:check`.
- **The frame policy allows `blob:` media.** The test of the runtime frame policy now expects `blob:` in `media-src` only, which statenet's `runtimeCsp` allows for stored media. Test: `test/http.test.ts`.
- **The slide layouts expose narration.** Every `universal.slides` layout whose root is a `slide` exposes `narration`, a clip spoken over the slide; they are released as 1.1.0 in statenet's `seed/4`. Test: `npm run library:check`.
- **The guide caps are doubled.** The server instructions may be as long as before K1.2 (15,669 characters, was half that) and each topic 4,000 characters; the tests read `MAX_TOPIC_CHARS` instead of a literal (owner, 2026-12-10). Tests: `test/toolSet.test.ts`, `src/infrastructure/mcp/instructions.test.ts`.

- **The library's slide decks.** `scripts/library/slides/` holds `universal.slides.bundle`: fourteen slide layouts
  (title, section, titleAndPoints, twoColumns, comparison, imageLeft, imageRight, fullImage, statement, quote,
  codeAndPoints, pointGrid, agenda, closing), the `point` they place, and the screen pattern `universal.slides.deck`.
  The showcase gains `slide` and `slideDeck` examples. `npm run library:check`, `test/showcase.test.ts`.
- **The headless preview recovers from a closed or crashed Chromium.** Fix: `BrowserPreview` and `SharedChromium`
  kept the promise of a browser that had died, so every later `ui_preview`, `ui_screenshot`, `ui_interact` and
  `ui_tree rendered` failed with "Target page, context or browser has been closed" until the server restarted. The
  browser's `disconnected` event now drops it with its pages (and, in `SharedChromium`, every context), and a browser
  found disconnected before that event is dropped too, so the next call starts a new one. Covered by
  `src/infrastructure/preview/BrowserPreview.test.ts`.

- **The images org takes photos from public-domain collections.** A manifest image may name a source,
  `{ collection: met | artic | nasa, id }`, and a `size` (its longest side) in place of a recipe.
  `scripts/images/sources.mjs` asks the collection's open API about the object and refuses it unless the Met marks it
  `isPublicDomain`, the Art Institute of Chicago `is_public_domain`, or NASA's Image and Video Library names a NASA
  center and no third-party credit; the record's `source` (the object's page), `licence` (`CC0-1.0`, or
  `public-domain` for NASA) and `credit` come from that answer, and the manifest's licence and credit must agree.
  Answers and downloads are cached in `scripts/images/.cache` (git-ignored). The build decodes and scales a download
  in its headless Chromium page and encodes it as lossy 256-pixel blocks. The new `photos` pack holds 19 photos and
  artworks (8 from the Art Institute, 6 from the Met, 5 from NASA), each under 500 KiB; its terms carry no credit and
  its `sources` name the three collections. Pack sources now read `<credit> (<licence>)` per image. The sample
  (`images:sample`) stays generated, so the seed test needs no network. Tests: `test/images.test.ts` ("the photos
  taken from collections").
- **The shared server can serve other computers on the network.** `--mcp-host 0.0.0.0` (or `::`, env `STATEUI_MCP_HOST`) makes `daemon` listen on every address; requests from other computers must carry `Authorization: Bearer <token>` with the token in the data folder's `shared-token` (made at the first network start), and get 401 without it. Requests from this computer to a loopback name need no token, so bridges are unchanged. Covered by `test/sharedServer.test.ts` ("should answer another computer only with the token when it listens on every address").
- **Media records replace stream records.** Breaking. The shared server's `/streams/<app>/<steps>` route
  (`streamRoute`) is `/paths/<app>/<steps>` (`mediaRoute`), which joins a media record's `init` and segments over
  statenet's `MediaEdge`; the dev view forwards `/paths/` there (`stateuiView`'s `streamsServer` option is
  `mediaServer`). The statenet view's relay answers `GET` and `POST /paths/<steps>` in place of `/streams/<steps>`.
  The showcase build writes `landscape.png` and `box.glb` as media records (`toMediaRecord`) with their bytes inline
  as base64url text, and `statenet/seed/3` has no `streams/` folder; `showcaseStreams` is `showcaseMedia`. Tests:
  `src/config/mediaRoute.test.ts`, `test/showcase.test.ts`, `test/glbUpload.test.ts`, `test/http.test.ts`,
  `test/statenetBridge.test.ts`.
- **The library build writes pack terms, the screens and the composed components.** Every bundle gets
  `terms: { licence: 'free' }` with a `credit` joining its CC BY sources (`termsOf`); a preview with a credit shows it as
  a caption on its home screen. `scripts/library/screens.mjs` writes the 22 screen patterns
  (`universal.screen.<name>`, from `screens/`) and the 8 composed components (`universal.composed.<name>`, from
  `composed/`, each placed after the ones it places) as two packs. Tests: `test/libraryTake.test.ts` (free terms and
  credit, a lease refused).
- **The themes and shapes builds write packs.** `themes:build` adds ten bundles (`scripts/themes/themeBundles.mjs`): one
  per facet kind and one per group of whole themes, free, credited to their MIT and Apache-2.0 sources. `shapes:build`
  adds one free bundle per notation (`shapeBundles`). Both release a changed bundle and delete a dropped one.
- **Pattern tests run on the library's patterns.** `test/patternCreate.test.ts` installs the screen patterns as the
  library seed and creates a screen and an app from each; `StateUiPatternCatalog.test.ts` reads them from
  `scripts/library/screens/`. The composed components leave the showcase examples and the component search fixture.
- **The scene org's build.** `npm run scene:build` writes `statenet/seed/9` through the tools from
  `scripts/scene/`: 12 rigged figures in six families with 48 clips, the clip and mover models, the walker, pacer,
  flyer and swimmer controllers, 44 props in five kits with sockets, 7 mechanism clips, 6 light rigs, 7 camera moves and
  a pack per family, kit and staging. It releases changed parts, validates a sheet app per family and kit and, with
  `--sheets <dir>`, saves their screenshots. `npm run scene:check` fails when the seed is stale. Test:
  `test/scene.test.ts`.
- **Material facets in the theme org.** `universal.material.natural`, `toy`, `industrial` and `night` restyle the
  material tokens; `npm run themes:build` released them into `statenet/seed/5`.
- **images:build makes the images org's seed.** `npm run images:build` generates the 44 CC0 images of
  `scripts/images/manifest.json` (24 tileable textures, 11 backgrounds, 9 patterns) from their recipes
  (`scripts/images/generate.mjs`), encodes them as raster state (lossy through headless Chromium, lossless through
  zlib), and writes one dataset of `universal.media.image` per image and one free pack per subject (`terms: { licence: "free", credit }`) to statenet's
  `seed/built/8`; `images:sample` writes the committed sample to `seed/8` and `images:check` checks it. An image with
  a `url` is refused until photo sourcing is decided. Tests: `test/images.test.ts`.
- **The icons org's build.** `npm run icons:build` writes `statenet/seed/7` through the tools from the pinned `@tabler/icons` (`scripts/buildIconSeed.mjs`, `scripts/icons/tabler.mjs`, `scripts/icons/convert.ts`): every icon but `brand-*` as an icon part, the semantic names `close`, `delete`, `warning`, `error`, `success` and `info` drawn like their target, a `core` pack of the icons the components draw and a pack per Tabler category, each with `terms: { licence: "free", credit }`. `icons:check` fails when the seed is stale. `test/library.test.ts` installs every seed owner but the icons org, whose 4,800 parts double the install. Tests: `test/icons.test.ts`, `test/iconConvert.test.ts` (moved from stateui-components), `test/iconTools.test.ts`.
- **The shapes org's build.** `npm run shapes:build` writes `statenet/seed/6` through the tools from
  `scripts/shapes/`: a drawing kit and 19 notation files of 405 shapes, each a `drawGroup` with a scaled `body` and a
  `label`, in theme tokens only. It releases changed shapes, validates a sheet app per notation and, with
  `--sheets <dir>`, saves light and dark screenshots of each; `shapes:check` fails when the seed is stale. Covered by
  `test/shapes.test.ts` and `test/libraryTake.test.ts`.
- **Library tables stack into cards on a phone.** Every table in the library's patterns and previews
  (`scripts/library/*.mjs`, `industry/shared.mjs`'s `miniTable`) sets `stackBelow` `sm`, so below 480 px of layout
  its rows are cards of label and value lines. The library seed (`statenet/seed/4`) is rebuilt: 476 parts take a
  new patch version. Test: `npm run library:check`.
- **The theme org is built as facets.** `npm run themes:build` writes each source theme's palette and other kinds as
  facets (`universal.<kind>.<name>`; the shadcn/ui themes share one facet per kind but their palettes), adds the
  hand-made facets of `scripts/themes/facets.mjs` (spacing, shape, typography, elevation, motion), and writes each
  theme as a composition with no tokens of its own; a facet that differs between themes sharing it fails the build.
  `flatTheme` gives the showcase a resolved theme. Tests: `test/themeTools.test.ts` (facet writes, a mixed theme, the
  facet of each token), `test/libraryTake.test.ts` (linking a theme links its facets; a theme mixed from org addresses).
- **The showcase and demo sources use corners and density.** avatar and image examples set shared `corners` in place
  of `shape` and `radius`, the recipes timeline sets `density` in place of `appearance`; the seeds are regenerated.
  The catalog test expects image's `radius` token. Tests: `src/infrastructure/StateUiComponentCatalog.test.ts`, the
  showcase and seed tests.
- **Stored audio and video play in the statenet view.** The shared server answers `GET`/`HEAD /streams/<app>/<steps>`
  with the stream record at that path of the owner's instance (byte ranges, inline, the file policy), the view page's
  Vite server forwards its `/streams/` there (`streamsServer`, `STATEUI_MCP_PORT`, default 4205) and writes
  `data-streams`. Fix: a `mediaPlayer` of a stored file had no URL in the preview and stayed silent. Test:
  `src/config/streamRoute.test.ts`.
- **The system seed's build moved to magnetic.** Breaking: `scripts/buildSystemSeed.mjs`, `scripts/system/`,
  `test/systemSeed.test.ts` and `npm run system:build` are `@punyts/magnetic`'s now.
- **The guide has scene3d-surface and scene3d-character** (statenet). Tests: the topics in `test/toolSet.test.ts`
  and `src/infrastructure/mcp/instructions.test.ts`.
- **ui_state_get shows a stored picture, and the guide has scene3d-staging** (statenet). Tests:
  `test/glbUpload.test.ts` ("should return a stored picture at the path as an image"), the topic in
  `test/toolSet.test.ts` and `src/infrastructure/mcp/instructions.test.ts`.
- **A bridge survives a restart of the shared server.** Fix: a bridge kept the session it opened at start, so after the
  shared server restarted every request failed with "Unknown session" until the client restarted its MCP connection.
  Now a bridge whose session is gone starts the server if none answers, opens a new session by replaying its client's
  `initialize` and `initialized`, and sends the request again. Test: `test/sharedServer.test.ts` ("should open a new
  session and send the request again when the shared server restarted").
- **Several clients share one data folder.** `stateui-mcp shared` is a stdio bridge to a shared server
  (`stateui-mcp daemon`, `startSharedServer`) that holds the data folder and serves MCP over Streamable HTTP on a
  loopback port, a session per client; the bridge starts it, detached, when none answers. Before, a second client on
  the same folder (another Claude session, or Copilot reading `.mcp.json`) exited with `DataFolderLockedError`. New
  option `--mcp-port` (env `STATEUI_MCP_PORT`, default 4205); `--port` is still refused. The shared server answers only
  its loopback names without an `Origin`, and a bridge refuses one that holds another data folder. Covered by
  `test/sharedServer.test.ts` and `src/config/options.test.ts`.
- **The screens board has no data.** `magnetic-screens` marks the canvas's `x`, `y`, `zoom`, `inset` and `hand` and
  the board's `records`, `columns` and `movable` as `own:`, so the seed has no model `magnetic-screens` and the app
  binds no `$.data.screens`; Space sets the canvas's own `hand`. Covered by `systemSeed.test.ts`.
- **The system seed has the error page.** `scripts/system/error.mjs` makes `magnetic-error`: not found, refused or
  failed as the server says, with Back to Magnetic and Try again, in en, de, fr and es. Covered by magnetic's
  `sitePages.test.ts`.
- **The screens board has its screen menu.** `scripts/system/editor/screens.mjs` adds the dialog `screenMenu` (work on
  it, title, name, move earlier or later, open on it, copy, delete with a question), its fields each a node's own
  state, and the texts it needs in en, de, fr and es. Covered by e2e `screens.spec.ts`.
- **The system seed has every page of Magnetic.** `scripts/system/` makes the org pages (`orgPages.mjs`:
  `magnetic-orgs`, `magnetic-org` with a screen per role, `magnetic-support`, `magnetic-invite`, `magnetic-shared`),
  the settings pages (`billing.mjs`, `connections.mjs`, `data.mjs`, `requests.mjs`, over `settingsPage.mjs`) and
  `beta.mjs`, `privacy.mjs` and `busy.mjs`, with their words in en, de, fr and es (`orgTexts.mjs`,
  `settingsTexts.mjs`, `smallPagesTexts.mjs`). `buildSystemSeed.mjs` makes a page's other screens
  (`app.screens`, each a root) and their locales, and a view may name its screen (`'@screen'`). Checked with
  `node scripts/buildSystemSeed.mjs --only <pages> --shots <dir>`.
- **Library table columns give minWidth in rem.** The library sources write each column's `minWidth` as a rem length
  (pixels over 16, to a quarter rem), since a bare number no longer validates; the library seed is rebuilt. Test:
  `test/library.test.ts`.
- **Library bundles, previews and composed parts** (docs/design/library-bundles.md). `scripts/library/author.mjs`
  writes each bundle's `<scope>.<subject>.bundle` part (title, summary, sources, `fits`, its parts) and its
  `<scope>.<subject>.preview` app: one screen per screen pattern in the new `universal.preview.theme`, binding the
  sibling datasets its patterns read; `library:build` names any screen it leaves out. Totals over lines are kept by
  `sumWhere` rules (`kit.mjs` `rollupInto`: a line moved or removed is followed, a missing parent never
  written) and the samples hold the sums; detail screens filter their linked records with
  `where`. New: the `personal.health.observationToVital` lens, the `incompatibleStorage` rules of `science.material`, a
  work effort's `critical` flag and a project's `criticalPath`, and composed models and components for about 75
  subjects. The library seed is rebuilt. Tests: `test/library.test.ts` (seed staleness, the lens samples).
- **`ui_bundle_write` is registered.** The tool list (`test/expectedTools.ts`) has 44 tools. Tests:
  `test/libraryTools.test.ts` ("ui_bundle_write"), `test/libraryTake.test.ts` ("ui_version take of a bundle").
- **The showcase and Your apps use overflow collapse.** The showcase's `tabs` card has six tabs with
  `overflow: collapse`, and its `toolbar` card adds an editor toolbar whose buttons collapse beside a search box that
  stays. Magnetic's Your apps tab strip collapses on a phone instead of scrolling. The system and showcase seeds are
  rebuilt. Tests: the seed staleness checks (`test/showcase.test.ts`); e2e's `HomePage.openTab` opens a tab from the
  more menu when the strip has no room for it.
- **The theme org's themes set spacing and fonts** (docs/design/shared-themes.md). Material, Fluent and Cupertino set
  `space.inset`, `space.gap` and `space.stack` to their platform's values, still scaled by `density.factor`, and
  shadcn/ui's themes set Tailwind's. Every theme names a sans and a mono family: the platforms their system fonts, the
  editor themes the pair their project uses or suits it. 22 themes are released at 1.1.0; the showcase and Tide &
  Timber seeds are rebuilt. Test: `test/themePresets.test.ts`.
- **The library has its 8 science verticals** (docs/design/statenet-library.md, "Science verticals").
  `scripts/library/science/` defines ecology, chemistry, biology, clinical, earth, astronomy, physics and social: 32
  subjects, each with reference sets, models over the science ones (samples, instruments, observations, taxa,
  materials), sample datasets, a logic module and three or four screen patterns, and nine lenses into science and common
  models. Part names are `science.<vertical>.<subject>.<part>`. Test: `test/library.test.ts` (the lens test covers the
  science vertical lenses).
- **The seed sources use the behaviour vocabulary** (docs/design/component-behaviour-vocabulary.md): toolbars
  `overflow: wrap`, buttons `width: fill`, lists and panels `overflow`, field widths in `ch`. The system, demo, showcase
  and library seeds are rebuilt. Tests: the seed staleness checks (`test/showcase.test.ts`, `test/library.test.ts`).
- **The library has its 15 industry verticals** (docs/design/statenet-library.md, "`industry`").
  `scripts/library/industry/` defines software, retail, manufacturing, healthcare, travel, hospitality, education,
  construction, real estate, agriculture, legal, finance, insurance, professional services and the public sector: 56
  subjects, each with reference sets, models over the common and business ones, sample datasets, a logic module and
  screen patterns, and a lens per vertical (software excepted) to a business or common model. Part names are
  `industry.<vertical>.<subject>.<part>`. Sensitive fields stay empty in the samples. Tests: `test/library.test.ts`
  (the seed is current; the lens check now covers the industry lenses).
- **The theme org's seed is built here** (docs/design/shared-themes.md). `scripts/themes/sources.mjs` holds the 23
  themes' published palettes and `themeParts.mjs` makes each a theme part, deriving the soft tones, the text on each
  tone and the chart ramps and moving any colour short of 4.5:1 (text) or 3:1 (charts) until it passes.
  `npm run themes:build` releases changed themes into statenet's `seed/5`; `themes:check` fails when it is stale.
  The showcase switches between eight of the org's themes, Tide & Timber starts from slate, and Magnetic's own theme
  keeps its base in `scripts/system/magneticTheme.json`, unchanged. Breaking: the old presets are gone. Tests:
  `test/themePresets.test.ts` (every theme valid, body text passing 4.5 in light, dark and contrast),
  `test/libraryTake.test.ts` (link, copy and find a theme org theme), `test/showcase.test.ts`.
- **The server instructions tell the agent to open the live view for the person.** From statenet's build steps: once
  the app exists, call `ui_preview` and open its url in a browser for the user if the client can. Covered by
  `test/toolSet.test.ts` (the instructions name it and stay under their size cap).
- **The editor's rail stays clear of the top corners and the chat bar on a short window.** Fix: the rail is centred
  on the left, so on a window under about 600px high it ran up over the name corner and down under the chat bar. It
  now has `maxHeight: calc(100% - 148px)` and scrolls (`scripts/system/editor/editor.mjs`). Covered by
  `test/systemSeed.test.ts` (the seed matches its source).
- **The node client sends back the cookies the node sets, so its calls stay on one server.** Fix: `NodeClient` sent
  no cookies, so behind Magnetic's balancer (Caddy, sticky by the `magnetic_server` cookie) each tool call landed on
  either server; the parts' and instances' namespaces and the agent's headless page then moved between servers on
  each call, which made `ui_screenshot` answer `not-rendered` and some calls "The part is busy on another server". It
  keeps each cookie an answer sets for the life of the process and sends them with every request. Test:
  `NodeClient.test.ts` ("should send the cookie the node set back with every later call").
- **The editor's Preview / Code switch and Code pane.** `editor.mjs`: a `codeMode` segmented control beside the view
  selector and `codePanel` over the views' area (part, Stored/Expanded, Format, Reload, Save, status and a
  `codeEditor`), the `code` record of the editor's data and its texts; the system seed is rebuilt. The showcase's
  forms screen shows `codeEditor`. Test: `systemSeed.test.ts`, `showcase.test.ts`.
- **The node client keeps the workspace the agent chose.** `NodeClient`: a successful `ui_workspace` call keeps the
  chosen id beside the tokens (`workspace`), and `tools()` and `call()` send it. Test: stateui-pg `agent.test.ts`
  ("should let a standalone stateui-mcp sign in as the person in their browser and change their app").
- **The Share sheet shares a branch with a person, and the Appearance sheet's menus show the look in use.**
  `editor.mjs`: `shareSheet` puts the links on a Links tab and adds a People tab, "Share part of your state with a
  person": a note, the person (`branchPerson`), the path (`branchPath`), Read or Read and write (`branchRight`),
  Share the branch (`branchShare`) and the branches shared now (`$.data.branches`) with Revoke (`branchRevoke`), or a
  note when there is no one to choose; `prefsSheet`'s menus are bound to `lookMode`, `lookMotion` and `lookLanguage`
  of the `appearance` record instead of `$.theme.active` and `$.locale`. `texts.mjs`: the `branch.*` and
  `share.linksTab` texts in en, de, fr and es. The system seed (`statenet/seed/1`) rebuilt. Test: `test/systemSeed.test.ts`, e2e `mounts.spec.ts` and `personas.spec.ts`.
- **The editor's Mounts sheet and its Appearance sheet's Motion and persona menus** (statenet's
  docs/design/instance-layers-and-history.md, "Mounts", and person-settings.md). `editor.mjs`: a layers button
  (`mounts`, its own three-layer icon) beside Share opens `mountsSheet`: a note, the layers lowest first
  (`$.data.mounts`, model `magnetic-mount`) with Move up, Move down and Remove per row, and "Shared with you"
  (`$.data.mountable`) with Mount per share. `prefsSheet` gains Motion and "This device uses" with the persona note,
  using the Profile tab's texts. `texts.mjs` holds the new texts in en, de, fr and es; the system seed is rebuilt.
  Test: `systemSeed.test.ts`.
- **Motion and personas on Your apps' Profile tab** (statenet's docs/design/person-settings.md). Beside Appearance and
  Language, a Motion menu (`settingsMotion`), and a note while this device uses a persona. A Personas section has the
  menu "This device uses" (`settingsPersona`, moved from the settings row), New persona and a card per persona; a card
  or New persona opens a form for the name and the persona's own mode, motion and language ("As in the base settings"
  leaves one to the base), which posts `edit` to `/settings/person` and loads the page again. Texts in en, de, fr,
  es. Test: `test/systemSeed.test.ts`; e2e `personas.spec.ts`.
- **The editor page script's own map is checked against the seed's editor**: `buildSystemSeed.mjs` exports
  `EDITOR_OWN`, and a test compares it with statenet's `contractOf('magnetic-editor', …).own`. Test:
  `test/systemSeed.test.ts`.
- **The editor's Team defaults switch** (statenet's docs/design/instance-layers-and-history.md). The Share sheet of an
  org's app has a switch that runs the preview over the org's team defaults (`teamDefaults.change`), with a note,
  in en, de, fr and es. The system seed is rebuilt.
- **The `personSettings` model and the pages' settings menus.** The system seed holds `personSettings`
  (`scripts/system/personSettings.mjs`): `mode`, `motion` and `language` from closed lists, and `persona`, marked
  `@local` on export. Your apps' Profile menus show `$.theme.active.mode` and `$.locale` and raise their change
  (`settingsMode`, `settingsLanguage`), and a persona menu (`settingsPersona`) shows while the person has a
  persona; the page writes the settings. The `prefs` request, its rules and the `mode`/`language` fields are gone,
  and the editor's Appearance sheet shows the settings the same way (its `magnetic-editor-preferences` model is
  `magnetic-editor-appearance`, the status only). The system seed is rebuilt.
- **The library under dotted names.** `scripts/library/lib.mjs` names a library part `<scope>.<subject>.<name>` in
  camelCase, its address without `library.<kind>.` (`addressOf` prefixes it), and the `--` names and their
  `kebab`/`camel` mapping are gone; `kit.mjs` finds a unit set by a name ending `Unit`. The library seed is rebuilt
  with `npm run library:build`. Tests: `test/library.test.ts`, `test/libraryTake.test.ts`, `npm run library:check`.
- **Magnetic's settings in the system seed.** `scripts/system/settings.mjs` defines the model `magnetic-settings` and
  the dataset `settings` with one record `site` at its defaults; `buildSystemSeed.mjs` writes them and marks
  `data/settings` kept (`statenet/seed/1/kept.json`), so the seed fills it only while it is empty. The admin page has a
  Settings tab (`/admin/settings`): a field per setting with a hint, and Save, which posts the whole record. Test:
  `test/systemSeed.test.ts`, stateui-pg `server/admin.test.ts`.
- **Your apps keeps the tab shown.** `home.mjs` has `tabNow` and `tabKept`: a tab changed by the person (not the one
  the server opened on) posts to `/home/tab`. Test: e2e `home.spec.ts` ("keeps the tab last shown").
- **The screens board pans while Space is held.** The canvas links `<-hand` to `$.data.screens.hand`, set by the
  bindings `key.space` and `keyup.space`; `SCREENS_HEARING` hears both as `hand`. Test: `test/systemSeed.test.ts`.
- **Fix: `hearingIds` (`scripts/system/editor/common.mjs`) cuts an id at its first dot**, so an event such as
  `key.space` leaves the id whole. Test: `test/systemSeed.test.ts`.
- **The `shortcuts` and `texts` guide topics cover key release and plural forms.** Test:
  `src/infrastructure/mcp/instructions.test.ts`.
- **Your apps' Profile edits and resets Your apps again.** Its Your pages panel has Edit Your apps (`POST /home`, then
  the editor on the person's copy) and Reset Your apps, asked first in a dialog (`POST /home/reset`, then `/`), before
  the editor's two buttons; texts in en, de, fr and es. `statenet/seed/1` rebuilt. Tests: `test/systemSeed.test.ts`, e2e
  `pages.spec.ts`.
- **Fix: admin's feedback and pages rows fit their height.** The rows of four lines were drawn in `xl` rows of two,
  so on a phone a row's Done lay under the next row. Each list sets its row height (`recordlist.row`) and cuts the
  row's texts to it (`truncate`). Test: e2e `admin.spec.ts`.
- **Fix: the system seed's pages send their requests, and their confirmations answer.** A request rule wrote
  `$.data.<page>.<effect>.request` below a holder the server's data does not carry, which logic refuses, so making an
  app, answering a share or an invite, a choice of mode or language, the editor's buttons, signing out, admin's actions,
  a remix and a test person's sign-in did nothing. The rules now set the holder (`{ request }`), and the models of Your
  apps, sign-in, the link page and admin declare their holders. The rejection and reset confirmations listened for
  presses at `children.keep`/`children.go` instead of the modal's `footer` slot. `statenet/seed/1` rebuilt. Tests:
  `test/systemSeed.test.ts`, e2e `home.spec.ts`, `profile.spec.ts`, `signin.spec.ts`.
- **The library take test names `SUI-VERSION-LINKED`.** A write to a linked part answers with the new code.
  Test: `test/libraryTake.test.ts`.
- **The use cases, tools without a browser, guide, seeds and HTTP server left for statenet** (docs/design/statenet-seed.md,
  stage 5c). Breaking: `createStateUiTools` is gone (the edge takes its tools from statenet's `createWorkspaceTools`,
  `createAgentTools` and `createBrowserTools`); `createBrowserTools`, `buildServerInstructions`, the guide, the HTTP
  server, the seeds, `installStarters` and `copyAppParts` are `@punyts/statenet/stateui`'s. stateui-mcp keeps its MCP
  server (`createStateUiMcpServer`), `BrowserPreview` and `SharedChromium`, the node client, its servers and CLI;
  `createServices` passes the component library from `componentLibrary.ts`. The services report as
  `statenet.preview` and `statenet.storage` (were `stateui-mcp.preview`, `.storage`). Tests moved with the code;
  `test/toolSet.test.ts` and `test/library.test.ts` cover the rest.
- **The per-workspace services left for statenet** (docs/design/statenet-seed.md, stage 5b). Breaking: parts and the
  part index, instances, instance views, the preview hub, datasets and dataset sessions, the stream edge, library
  releases, their ports and domain types, `RunPartApp`, `RunCommand`, `LOCAL_OWNER_ID` and `LIBRARY_OWNER_ID` are
  `@punyts/statenet/stateui`'s and no longer exported here. `createServices` builds on `createWorkspaceServices`
  and passes it the component library, the icon catalog, `CORE_ICON_NAMES` and the component functions; `Services`
  extends `WorkspaceServices`. The seed scripts read the moved names from statenet. Their 22 tests moved with them;
  the rest of the suite covers `createServices`.
- **A release diffs against the body kept at the last one.** Every released version's body is kept by part id and
  version (`ReleasedBodies`, `ServicesStorage.releases`; `FileReleasedBodies` under `data/releases/`): `PartNamespaces`
  keeps a part's body when a change lands whose `@version` hash is that of its content, and `installSeed` keeps every
  release of a seed. `ReleasePart` reads it (`UiPartRepository.released(kind, id, version)`). Breaking: `bodyAt` is
  gone, and a rename keeps `@version` whole. Tests: `test/libraryTake.test.ts` ("should diff a release against the body
  kept at the last one…"), `src/infrastructure/storage/releasedBodyStores.test.ts`.
- **Library parts are linked or copied across owners.** `ui_version` takes `take` (`link` or `copy`) and `from` (a
  library address with a range, `4/<key>/<name>`, or a name); `ui_parts_search` takes `library: true` and answers
  `from` and `version`. A link stores `@link` and reads as the newest library release in its range (`UiPart.link`,
  `ui_get`'s `link`) and refuses writes; a copy is released as derived from the release and merged over a newer one
  when taken again; what a part names is linked too (a dataset copied). `TakeLibraryPart`, `LibraryReleases`. No new
  tool. Test: `test/libraryTake.test.ts`.
- **An agent's part writes name the agent.** `createServices({ agent })` and `statenetParts({ agent })` take a function
  that answers the agent acting at the moment; each part write and step device then goes as `{ subject: owner, agent }`,
  so the node logs the agent as the actor (the owner while it answers undefined). Test:
  `src/config/statenetParts.test.ts`.
- **The system seed holds Magnetic's apps boards and the editor's pages.** `npm run system:build` builds
  `magnetic-apps` (`scripts/system/apps.mjs`: a level bar over a canvas of cards, with key bindings to zoom in and
  out and onLoad `node-command` rules that centre the selected card or fit them all) and the editor, screens,
  statenet, theme, logic, locale and side pages (`scripts/system/editor/`) into `statenet/seed/1`. A text with no
  key (a number, a language's own name) is written as it is in every language, and a page may add locale entries
  of its own (`locales`). Test: `test/systemSeed.test.ts`.
- **Guide topics `shortcuts` and `texts`; `node-command` in the logic topic.** `shortcuts` covers key bindings
  and the logic command that runs a node's command, `texts` the placeholders of templated texts and their
  translations. The logic topic lost an example sentence to stay under the topic cap. Tests:
  `src/infrastructure/mcp/instructions.test.ts`, `src/infrastructure/mcp/guide.test.ts`.
- **The system seed's admin page is English only.** Fix: `test/systemSeed.test.ts` asked for German, French and
  Spanish texts on `magnetic-admin`, which names its languages (`[]`); the test skips such a page. It also checks that
  sign-in and the share link page use only `core`'s components. Tests: `test/systemSeed.test.ts`.
- **`ui_screenshot` fails with `not-rendered` when the runtime never mounted.** Fix: the "Loading" page came back
  with no error. Tests: none (browser).
- **`ui_model_write` writes a model's `fits`.** `{ form?, field?, jurisdiction? }` lists of code names; the library
  author script keeps them, and `npm run library:build` released 18 models at 1.0.1. Tests:
  `test/libraryTools.test.ts` ("should write and keep the fits of a model").
- **`ui_lens_write` checks a lens over the source's sample records.** It applies the lens to the source model's
  datasets and warns SUI-LENS-SAMPLE (at most 20) for each record the target refuses. Release does not check. Tests:
  `test/libraryTools.test.ts`.
- **`ui_theme_create` names the overlays a preset made.** The result lists `overlays` by name and kind. Tests:
  `test/themePresets.test.ts`.
- **`startViewServer(services, report)`.** Starts the view server for a build script; `scripts/buildSystemSeed.mjs`
  uses it. Tests: none.
- **The logic guide says rules run on change.** The `logic` topic names `onLoad` and `call` in a rule; the `functions`
  topic shows a step into a call's result. The demo (`tide`) and system (`pages`, `home`) sources mark their deriving
  rules `onLoad`. Tests: `src/config/datasetHub.test.ts`, `src/config/instanceStates.test.ts`,
  `src/infrastructure/sync/AppLogic.test.ts`.
- **The servers serve the runtime packages.** Breaking. `RuntimeBundle` has `page` (required) and `packages`, the
  `extended` and `graphics` scripts read from the manifest (`packageScript`); `HttpServer` serves them at
  `/runtime/<hash>.js` and `/assets/page/<hash>.js`, and the view plugin serves and emits them. The app host of a page
  awaits `stateuiPage.loadPackages(document)` before it mounts a preview and takes `page.functions()`. A manifest
  without a page or packages is refused. Tests: `src/infrastructure/http/runtimeBundle.test.ts` (fixtures updated, not
  run).
- **The system seed: Magnetic's sign-in and link pages.** `scripts/buildSystemSeed.mjs` (`npm run system:build`) builds
  the `magnetic` theme and the `magnetic-signin` and `magnetic-link` apps through the tools, with their de/fr/es locales
  and their logic (rules that show each part while its data is there, request effects to the server's sign-in and remix
  routes, `navigate` to the page the server answers), and writes `statenet/seed/1`; `--shots <dir>` also writes a
  screenshot of each page at full page, 375 px and dark. Tests: `test/systemSeed.test.ts`.
- **A page's panel may leave the page and run the app's logic on its writes.** `stateuiHost.mount` takes `leave: true`
  for an app that is the page itself (a `navigate` to `/…` loads that page of the window's origin), and
  `panel.write(writes, { logic: true })` writes as the app's own changes. The `requests` guide topic names leaving for a
  page. Tests: `test/systemSeed.test.ts` (built through these), the browser suites at the end.
- **Uploads go through the instance's guards, logic and shared datasets.** Fix: `StreamEdge` writes the record with
  `InstanceViews.write` (`AuthorityInstanceStates.write` takes a `person`, and a value may be a function of the value
  at the path, read and written in one step), so an append to a list lands once per upload and answers its index, and
  a refusal is `409`. Imported JSON that makes up a stream record or brings a refused key is `415`. Bytes an upload
  stored are removed on refusal only when no later upload stored them again. Tests: `test/http.test.ts` ("should give
  two uploads to one list at once an item each", "should refuse imported JSON that makes up a stream record").
- **The stream guard knows what the namespace held.** Fix: `guardStreamRecords(authority, admissions?)` keeps every
  record of the state when it opened and of each change applied since, server writes included, so an undo that brings
  a removed record back is taken; it guards datasets too, and `StreamAdmissions` lets a record the upload edge wrote in
  the last 5 minutes reach a shared dataset through the hub (one server's). Test: `src/infrastructure/sync/streamGuard.test.ts`.
- **`/paths` checks the session or the token first.** Fix: a request with no session is `401` before its path is
  looked at; a token is verified before its owner's tenant is made; a session that may edit the app reaches the test
  run (`.test`). Reads are piped (`stream.pipeline`) so a reader that leaves ends the read; an upload is piped into its
  parser and cut off after 30 idle seconds. A Word, Excel or PowerPoint file over 16 MiB is refused as `415`, and the
  message says so. Tests: `test/http.test.ts`; Magnetic's `src/server/sharing.test.ts`.
- **The stream collection sweeps safely.** Fix: one sweep at a time over a shared store (`exclusive`); a stream is
  removed only when not stored again since the sweep listed it; partial uploads are cleaned up; without a list of the
  states the index keeps the references it last collected. A seed owner with streams is reported and left out instead
  of stopping the install. Relay reads (`StatenetViews`) are at most `MAX_RELAY_READ_BYTES` (32 MiB). Test:
  `src/infrastructure/statenet/StreamCollection.test.ts`.
- **Stored media are streams, uploaded and read by record path** (docs/design/statenet-media.md, stage 2). Breaking.
  `POST /paths/<owner>/instance/<app>[.test]/<steps>` (multipart, one field `file`) uploads to a state path of the
  session's own instance: `StreamEdge` puts the bytes in the owner's stream store, checks the type by magic number,
  and writes the stream record at the path through the instance's authority (appended when a list is there):
  `201 { path, record }`; `413` too large or over the owner's 1 GiB (`quota`), `415` a refused type, `409` a path the
  app refuses, `404` `$.runtime`, `$.server`, another app or owner, `403` a view link. Text (`.txt`, `.md`, `.csv`,
  `.json`) is imported as state and keeps no stream. `GET`/`HEAD` of the same URL reads the bytes of the record at
  that path, with the session or the page's `/paths` token (`?g=`, now signed for the instance address,
  `addressPattern`): one byte range, the hash as `ETag`, immutable, `nosniff` and the file CSP, inline only for
  pictures, audio and video. A hash alone reads nothing: a path that holds no record, or a record whose bytes the
  store lacks, is `404`, and a client change that brings a record the namespace does not hold is rejected
  (`guardStreamRecords`). Signed-out reads without a token are `401`. The page's `data-paths` names the instance and
  the runtime's `load.streams` carries it. The statenet views take the same requests over the relay as
  `/streams/<steps>`. Tests: `test/http.test.ts` (uploads, refusals, reads, ranges, grants, a hash alone),
  `test/glbUpload.test.ts`, `test/statenetBridge.test.ts`, `src/infrastructure/sync/streamGuard.test.ts`,
  `src/infrastructure/http/PathTokens.test.ts`.
- **The stream collection.** `StreamCollection` derives `<owner>/system/streams` from every stored state
  (`ServicesStorage.streams.states`) after uploads and removes a stream no record held for the 24-hour grace; only the
  owner's node runs it, and a storage that cannot list its states removes nothing. Reports carry counts, never a hash.
  `ServicesStorage.streams` (`{ store, states }`) replaces `files` and `fileStore`. Test: `test/http.test.ts`.
- **The app file store is removed.** Breaking. `UiFile`, `UiFileRepository`, `UiFileStore`, `FileUiFileRepository`,
  `FsUiFileStore`, `UploadFile`, `ReadFile`, `ReadFileText`, `ReleaseFile`, `SweepAppFiles`, `POST`/`DELETE
  /apps/:appId/files`, the old `/paths/<owner>/apps/<app>/files/<id>` and the browser's `fileRead`, `fileRelease` and
  `filesSource` are gone; the host answers the runtime's `upload`, `uploadCancel` and `streamRead` messages instead
  (`src/browser/streamRead.ts`, `src/browser/settleGate.ts`). `ui_file_read` is removed: text uploads are state, read
  with `ui_state_get` (43 tools). Test: `test/runTools.test.ts` ("should import an uploaded CSV as state that
  ui_state_get reads"), `test/toolSet.test.ts`.
- **The showcase files are stream records in seed 3.** `npm run showcase:build` writes `@file:<name>` as the file's
  stream record and its bytes to `seed/3/streams/<hash>` (`showcaseStreams`); `installStarters` takes
  `streams: { store, owner }` and puts a seed's streams in the owner's store (`seedStreamsOf`), replacing
  `showcaseFileId`. Tests: `test/showcase.test.ts`.
- **Seed owners follow their seed.** `installStarters` takes `seedOwner`, and `StatenetPartRepository.installSeed`
  and `IndexedUiPartRepository.installSeed` take `{ update }` (`SeedInstallOptions`): a seed owner that holds parts
  reads its seed at each start and gets every namespace that differs replaced in one batch (statenet's `installSeed`
  `update`), each release at the revision it lands at; a person's owner is still installed once. `installSeedOwners`
  installs this way. Test: `test/library.test.ts`, "should replace the parts of a seed owner whose seed changed, each
  release at the revision it lands at" and "should leave a seed owner that holds its seed as it is".
- **The part index is rebuilt as one change.** `PartNamespaces` writes the entries a rebuild adds and removes as one
  replace of `<owner>/system/parts`, not one durable write per part (311 for the library). Covered by the part store
  tests and `test/library.test.ts`.
- **The library is built from the repo and installed in its seed owner** (docs/design/statenet-library.md,
  docs/design/statenet-seed.md). `npm run library:build` (`scripts/buildLibrarySeed.mjs`) writes the universal and
  common bundles of `scripts/library/` (`universal.mjs`, `common.mjs`, helpers in `lib.mjs`, the tool calls in
  `author.mjs`) through the tools into a fresh owner, installs the committed `statenet/seed/4` into a second owner,
  writes each part the bundles changed over it and releases it again (`ui_version`: the next version `planRelease`
  gives; a new part 1.0.0; a dropped part deleted), and writes the seed with starter ids and the showcase's fixed time
  (`BUILT_AT`, imported from `buildShowcase.mjs`), and `statenet/seed/4.digest.json` (`scripts/library/digest.mjs`: a
  hash of the sources and one of the seed's files). `npm run library:check` builds it and compares each file as text.
  A server started with the starters installs seed 4 at `LIBRARY_OWNER_ID` (`…0004`) beside its own owner, never as
  copies (`installSeedOwners`, `SEED_OWNER_IDS`, `Services.installSeedOwner`, which runs a node of that owner over the
  same storage for the install; `createStatenetParts` takes an `ownership` store), and brings it up to the seed at
  each start. A seeded part's release is checked by statenet's install through `checkRelease`
  (`seedReleaseProblem`): `@version` must be valid at revision 1 and its hash that of the content (`SeedPartError`
  otherwise). The install's report reads "Installed seeds in the new workspace". Tests: `test/library.test.ts` (the
  digest against the sources and the files, starter ids and hashes, no hash changed without a version against the
  last commit, the install at the seed owner's addresses, an installed part plans as unchanged at 1.0.0, a release
  whose hash does not fit refused).
- **The functions topic lists the built-in functions.** `ui_guide` topic `functions` starts with every function a
  logic expression calls by name (`LOGIC_FUNCTION_NAMES`: `count`, `round`, `lookup`, `countWhere`, `matches` and the
  rest), before the operator's, and its intro tells the built-ins, called with no path, from the operator's functions,
  called by path. Fix: agents found the built-ins only by trying them (stateui-mcp-kinks.md). Test: `guide.test.ts`,
  "should list every function the logic engine builds in, with or without the operator's".
- **Every server answers the demo seed's `payment.charge` with a mock** (docs/design/statenet-seed.md, stage 2).
  `DEMO_PROCEDURES` (exported, with `PAYMENT_PROCEDURE`) is registered under a server's own procedures: it accepts any
  amount above zero with a made-up reference and reads nothing else. Tide & Timber's checkout sends only the amount,
  currency and order number, and its `paying` state gives up after 20 seconds. Covered by `test/showcase.test.ts`.
- **paintField's browser test follows the raster contract.** Fix: it expected a PNG file; it now checks the raster in
  state, the blocks a later stroke writes, and that no file is stored. Covered by `test/browser.integration.test.ts`
  (browser suite).
- **The starters are installed from statenet's seeds** (docs/design/statenet-seed.md, stage 2). Breaking.
  `installStarters` replaces `installShowcase`: it installs the showcase seed (`statenet/seed/3`) and the demo seed
  (`statenet/seed/2`: Tide & Timber, Northwind Ops, the Lumen desktop) as one batch through the owner's node, in an
  owner with no part, then the showcase's files, only when the seed was just installed. An owner whose index lists a
  part is answered before the seed is read. Each seeded part must have its starter id (`starterId`, exported) and a
  valid body; a seed that is not valid throws `SeedPartError`, which `installStarters` reports as an error before the
  owner opens without it. `npm run showcase:build` writes `statenet/seed/3` (`partsSeed`), and `npm run demo:build`
  builds Tide & Timber through the tools into `statenet/seed/2` (`scripts/buildDemoSeed.mjs`); `showcase/parts` and
  `showcase/starters` are gone. Covered by `test/showcase.test.ts` (both seeds up to date, `landscape.png`, refused
  seeds, no read once installed, files only on install).
- **The showcase uses the new image sources.** `image`, `card` media and `lightbox` show an SVG data URL, and
  `drawImage` draws `showcase/files/landscape.png` by its file reference. Covered by `test/showcase.test.ts`.
- **The drawing guide says what `drawImage` takes.** Fix: it still said a `data:` URL; it now names a linked
  `raster` or a file reference `src`, and `vector` on `image` and `avatar`. Covered by
  `src/infrastructure/mcp/instructions.test.ts`.
- **A dataset's records are checked against the model it names, read first** (docs/design/statenet-seed.md,
  "Proposed, not yet decided"). Fix: a data write, `createAll` or rename that named a model not read yet left its
  records unchecked, and a renamed model stayed cached under its old name. `StatenetPartRepository` takes `models`
  (`ModelReads`) and reads every model a step names before ordering it, taking a model written in the same step from
  its body; a bad record answers `invalid`. A model is checked with its bases applied (`extends`). `DatasetModels` gains `prime`, `loaded`, `prepare`,
  `recordsProblem` and `forget`, and empties its model cache on any model change; the dataset handler refuses a
  write while the dataset's model is unread (`MODEL_NOT_READ`, `modelUnread`). Tests:
  `src/infrastructure/statenet/StatenetPartRepository.test.ts`.
- **A rename overtaken by a write answers conflict and loses nothing.** Tests in
  `src/infrastructure/statenet/StatenetPartRepository.test.ts`: a record written to the dataset between the rename's
  read and its token, and a write to a dataset a model rename rewrites; both renames answer `conflict`, and the
  written records are kept.
- **The owner's parts are statenet namespaces** (docs/design/statenet-seed.md, stage 1). Breaking:
  `StatenetPartRepository` keeps each part at `<owner>/<key>/<name>` over `createFileEpochStorage` (locked, so a
  second server on one data folder is refused); the file part repository, the per-kind folders and the convert command
  are gone. A save that failed, or a part held elsewhere past the claim's wait, throws `PartsUnavailableError`, which
  the tools answer as `unavailable`, instead of reporting success. `createAll` lands several parts as one batch under
  one write token; `rename` checks every namespace again once the token is held, lands the new name first and the
  emptied old name last, and keeps `@version` without its release revision. The index `<owner>/system/parts` is
  derived from each part's `@part`, retried on failure, rebuilt from the stored namespaces at a node's first read,
  and refuses every change but its own derives; a change of `@part` is refused. `WritePart` keeps the stored
  `@version` on a write without one and refuses one that differs. A dataset replace that names another model checks
  its records against that model once it was read. The showcase installs its parts only into an empty owner, in one
  batch. Tests: `src/infrastructure/statenet/StatenetPartRepository.test.ts`,
  `src/application/use-cases/WritePart.test.ts`, `src/config/partRename.test.ts`,
  `src/infrastructure/storage/partRepository.contract.test.ts`, `test/showcase.test.ts`.
- **An app page may load fonts from its own origin.** `APP_PAGE_CSP` allows `font-src data: 'self'`, so a host serves
  its own typefaces with no external host. Test: "should allow what the runtime frame
  allows of images and media, its own origin standing for the host origin, and fonts of its own origin" in
  `src/infrastructure/http/security.test.ts`.
- **`createServices` takes an `ownerLocale`.** An option that answers the owner's locale; each instance starts with it
  laid under the app's translations (`applyOwnerLocale` in `assembleInstance`). Absent, an app runs with its own
  translations only. No test covers it yet.
- **A test run reading an app no longer restarts the other instances over its shared dataset.** Fix: the definition
  an instance started from was compared with its bindings as resolved, and a test run's person bindings never equal a
  person's shared ones, so every read by the test run (each time a part the app shows changed, such as the dataset a
  save wrote) stopped the other instances; their views reconnected and a save waiting for its durable result lost it.
  `definitionText` now compares each binding as declared (its dataset or its model). Test: "should say Saved when the
  test run reads the app while the save waits, without restarting the instance" in `src/config/datasetHub.test.ts`.
- **The view page runs an app in the visitor's browser language.** `GET /apps/:appId` sets `data-locale` to the
  language of the app the `Accept-Language` header asks for first (`matchLanguage`), and none when the app holds
  none of them, so the app shows its default. Test: "should name the language of the visitor's browser the app holds
  in data-locale, and none it lacks" in `test/http.test.ts`.
- **`ui_state_set` with `remove: true` drops an instance's value at a node property.** At `$.app…` or
  `$.screens.<screen>…` and a property, content included, a removal takes out what the running instance holds there
  (a rule's write to `#name._text`, say), so the definition's value shows again and stays after a reload; a property
  the instance holds nothing at answers as written. Setting content is still refused (`definition-path`). Test:
  "should drop a rule's write to a content property at a removal, …" in `test/runTools.test.ts`.
- **The contrast report reads a theme in each mode as the runtime layers it.** Fix: `themeContrast` laid the theme's
  tokens over its own mode overlay, so a colour set for one mode was reported against the theme's every-mode colour.
  It now uses stateui-app's `themeTokens`: the shipped overlay, the theme's tokens, then its own overlay.
  Test: `src/infrastructure/contrast.test.ts`.
- **`stateuiHost.snapshot()` says the language the live view shows.** The snapshot carries `locale` when the view
  shows the app in a language it asked for (`view({ locale })`, `?locale=`, `data-locale`) and the runtime did not
  refuse it, so a page over the view, such as Magnetic's editor, can say which language the board shows after each
  load. Test: "should keep the language it shows when the runtime refuses one, and record no preview error for it" in
  `test/browser.integration.test.ts`.
- **A screen is not renamed `app`.** Fix: `ui_rename` of a screen to `app` is refused as `invalid-name`, as
  `ui_screen_create` already refused the name: the node tools and `ui_locale_write` read `screen: "app"` as the app
  node, so such a screen could not be written or translated, and Magnetic's Locale view filed its texts under the app
  node. Test: "should refuse to rename a screen to app, which names the app node in the node tools" in
  `src/application/use-cases/RenamePart.test.ts`.
- **`loadComponentOverlay` is exported.** A host reads the shipped overlay of one component for one language
  (`<name>.locale.<code>.json`) the way the validator does, for a code the catalog lists: Magnetic's Locale view shows
  a component's own translation of a text left at its default. Test: Magnetic's `src/server/viewRoutes.test.ts`
  ("should list the texts of the app node and two screens …").
- **A text added under a stale overlay path is refused.** Fix: the validator reports a stale path once, at its first
  missing segment, so when that segment is a node (`children.box.children` after a composed component lost its
  children) a `ui_locale_write` adding a new text anywhere under it gave the same error as the stored stale path and
  saved. `WriteLocale` now compares the overlay's leaves under each stale path of the written tree and language with
  the stored ones: a write that adds one is `invalid-app` with that `SUI-LOCALE-PATH` error, and one that changes or
  removes a stale text still saves. Tests: `test/nodeTools.test.ts` ("should refuse a write that adds a text under a
  stale path whose missing part is a node, and save one that changes a stale text"; "should save past stale paths it
  does not add …" now also translates in a tree and language that still hold a stale path).
- **A part removed or replaced and made again at the same key starts untranslated.** Fix: `carryOverlays` followed
  only `move` operations and kept every overlay entry whose node still existed after the write, so removing a
  translated toast and adding one at the same key, or setting a new `messages` map, kept the old translations on the
  new text. It now follows the write's operations in order: a `remove` drops the overlay at its path, and a `set` of a
  node or part (not of a `_` text) drops the overlay it replaces, for the app node and for screens. Test:
  `test/nodeTools.test.ts` ("should drop the translations of a part a write removes or replaces, even when its key
  comes back").
- **The live view ignores a language that is not a code and keeps the one it shows when the runtime refuses one.**
  Fix: `stateuiHost.view({ locale: 'German' })` held the text and sent it with every later load, which the runtime
  drops as invalid, so the view stayed loading after the next edit; and a well-formed code the app lacks (`ja`) was
  sent again with each load and its `SUI-LOCALE-UNKNOWN` recorded as the app's preview error. The host now takes only
  a language code (`isLanguageCode` of `@punyts/stateui-app/protocol`, also for `?locale=` and `data-locale`), and
  on `SUI-LOCALE-UNKNOWN` goes back to the language before (or the app's own, after a refused load) and does not
  report the error. Tests: `test/browser.integration.test.ts` ("should ignore text that is not a language code, so
  the next load still shows the app", "should keep the language it shows when the runtime refuses one, and record no
  preview error for it").
- **A stale overlay path no longer blocks translating** (docs/design/magnetic-editor-locale.md, stage LC1). Fix: one
  overlay path whose text went (a composed or library component changed under the stored app) refused every write of
  the app, and no single `ui_locale_write` could remove stale paths of two trees or languages. `ui_locale_write` now
  compares the `SUI-LOCALE-PATH` errors after the write with those the stored app had: one it does not add comes back
  as a warning, so a translation saves while stale paths remain and they are removed one tree and language at a time.
  A path the write adds is still refused, and every other tool keeps refusing while a stale path remains.
  `checkPartApp` takes `tolerate` and `UiAppValidator.validateAssembled` goes on past a tolerated error; the
  warnings of one path in two languages both come back. Test: `test/nodeTools.test.ts` ("should save past stale paths
  it does not add, remove them per tree and language, and refuse a write that adds one").
- **The app node's translations move with its parts** (stage LC1). Pinned: `ui_nodes_write` on the app node carries the
  app's `locales` as a screen write carries the screen's: a moved toast action keeps its translation, and removing a
  translated part drops it instead of being refused with `SUI-LOCALE-PATH`. Test: `test/nodeTools.test.ts` ("should
  move an app node part's translations with it and drop those of a removed part").
- **`LiveView.view({ locale })` shows the live app in another language** (stage LC1), also as `stateuiHost.view`. It
  does what the server's `locale` message does: posted to the runtime once it is ready, else held and sent with the
  next load. Nothing is synced. Tests: `test/browser.integration.test.ts` ("should post one locale message, show the
  overlay, and show the default again", "should hold a language asked for before the runtime is ready and send it
  once, with the load").
- **An app with no `locale` is in English, and the tools say so.** Breaking: `ui_locale_write` with `en` on an app that
  names no `locale` is `invalid-app` with `SUI-LOCALE-BASE` (stateui-app's validator now takes such an app to be in
  `en`, as the runtime does, which dropped that overlay silently). The `language` description of `ui_locale_write`
  and the `locale` description of `ui_app_configure` say an app with none is in `en`, and build step 6 of the
  instructions and guide says to set `locale` first when the texts are not in English. The README's `ui_locale_write`
  row names `"app"` (not `"shell"`) as the app node's target. Test: `test/nodeTools.test.ts` ("should refuse an
  overlay in en in an app that names no default language").
- **`ui_app_configure` sets an app's default language: `locale`** (docs/design/magnetic-editor-locale.md, stage LC0).
  `locale` alone is a change; the app is checked as a whole, so a code that is not a language code is `invalid-app`
  with `SUI-BLUEPRINT-SHAPE` at `$.locale`, and a language the app has translations in is `invalid-app` with
  `SUI-LOCALE-BASE`, which `ui_locale_write` also gives for an overlay in the default language. `ui_locale_write`
  judges `language` by stateui-app's `LANGUAGE_CODE` (its own pattern is gone) and its input schema carries the
  pattern; a tool string field takes `pattern` for that. The tool list is unchanged. Tests:
  `test/partAppTools.test.ts` ("should write the default language alone and read it back", "should refuse a default
  language that has translations, and one that is not a language code"), `test/nodeTools.test.ts` ("should refuse an
  overlay in the app's default language and a code that is not a language code").
- **A press rule saves on the app server and its clear and navigate reach the view** (docs/design/magnetic-editor-links-and-presses.md,
  stage L6). Pinned, no code change: a client change of a button's transient `pressed` runs a server rule triggered by
  `#addBook.pressed` that saves the typed title into a checked dataset; the rule on the accepted result (the save waits with `await: 'applied'`) clears the
  field and navigates, and both reach the view. A required number source given as `#pages.value` is refused while the
  field is empty and saved as its number once typed. Test: `src/infrastructure/sync/AppLogic.test.ts` ("AppLogic a
  press that saves a record").
- **A node write that links a translated property drops its translations.** Fix: linking `_text` of a text that a
  locale overlay translated was refused with `SUI-LOCALE-LINKED` (an overlay may not set a linked property), so the
  editor's Link chooser could never link a translated text. `carryOverlays` now drops an overlay entry whose node
  links that property, as it drops one whose node is gone, and `ui_nodes_write` on the app node carries the app's
  `locales` too (a removed or moved app node left them behind). Test: `test/nodeTools.test.ts` ("should drop the
  translations of a property a write links, on a screen and on the app node").
- **A screen a press or a link still goes to is not deleted.** Fix: `ui_delete` of a screen checks the app without it as a
  node write checks it, and when a navigate command, a link's or a menu item's `screen` (also one a composed
  component brings) names the screen, answers `in-use` with the paths of each and the app as `users`, and deletes
  nothing. Before, the delete went through and every later write of the app was refused with `SUI-ROUTE-SCREEN`
  until the place was found. Errors of the app that are not this delete's do not stop it. Magnetic's Screens
  panel shows the reason. `test/partTools.test.ts` ("should refuse to delete a screen a
  press or a link still goes to, name where, and delete nothing").
- **Northwind Ops' logic names its nodes by id.** The rules write nodes of screens other than the one shown (a new
  order counts on the dashboard and in the orders table while the order screen shows), which logic now finds by id
  (`@punyts/stateui-app`, "Find a node of another screen by id in logic"). Thirty-one nodes carry an `@id`, each
  unique in the app and no node's key: the dashboard's `revenueStat`, `openOrdersStat`, `customersStat`,
  `fulfilmentBar`, `pendingBadge`, `cancelledBadge`, `statusChart`, `attentionList`, `attentionCount`,
  `recentOrders` and `lowStockList`; `ordersTable`; the order screen's `orderLabel`, `orderStatusBadge`,
  `orderPriority`, `orderAvatar`, `orderCustomer`, `orderFacts`, `orderItems`, `orderSteps`, `orderProgress` and
  `orderNote`; `newOrderCustomer` and `newOrderProduct`; `customerName`, `customerAvatar`, `customerFacts` and
  `customerOrders`; `editorName`, `editorPrice` and `editorStock`. Every `target`, `from`, `into` and bare path
  value of the rules that named one of them by `$.screens.…` is `#id.property` (46 references). What stays a state
  path: a rule trigger (`ordersFilter`'s `when.path`), and a path read inside an expression (`if`, `filter`,
  `{{ … }}`), neither of which takes a `#` reference. The committed showcase is regenerated. Test:
  `test/showcase.integration.test.ts` ("should label a new Northwind order with its number after a hash and count it
  on the screens that do not show"), which reads the orders table's total and the dashboard's open-orders figure,
  both written by id from the order screen, and expects no `logic.failed`.
- **The Lumen window's maximize control is tested.** `windowPlace` writes `maximized` on the window node by its id
  and the placement into the window's record. Test: `test/showcase.integration.test.ts` ("should maximize and
  restore a Lumen window with its control, writing maximized and the placement on the window"): focus on the window,
  four Tabs to the maximize control, Enter; `maximized` turns true and the placement fills the surface, and the same
  press turns both back.
- **The Lumen desktop's logic names its nodes by id.** Each window carries `@id` `{app}Window` and each taskbar
  button `{app}Task`, and the tables `windowShow` and `windowPlace` write `#{app}Window.hidden`,
  `#{app}Task.hidden`, `#{app}Task.variant` and `#{app}Window.maximized`. The file listing (`fileListing`), the
  Viewer's picture (`viewerPicture`), the wallpaper (`deskWallpaper`) and the delete dialog (`deleteDialog`) have ids
  too, which the rules' `into` and `copy` targets and the Delete button's `open` name, so a node can move without the
  logic changing. Rule triggers stay `$.raised.…` paths (a trigger takes no `#` reference). Test: `test/showcase.integration.test.ts` ("should open, minimize, restore and close
  a Lumen window, …"), which now presses the window's close control with the keyboard (focus on the window, Tab to
  the control, Enter) where it wrote the data.
- **Fix: `ui_state_get` with a `path` reads a node property the instance has not changed.** The instance keeps
  `$.app` and `$.screens` sparse, so a property that still had its definition value (a closed window's
  `hidden: true`) answered `unknown-path`. A node path the instance does not have is now read from the assembled
  definition, with `source: "definition"`; `unknown-path` names the closest step of either. The read without a
  `path` is unchanged: the instance alone. Tests: `test/runTools.test.ts` ("should read a node property the instance
  has not changed from the definition, …"), `test/showcase.integration.test.ts` (the Lumen window's state before
  anything wrote it). Two 3D tests of `test/browser.integration.test.ts` that took `unknown-path` to mean "the
  camera was not moved" now read `source`.
- **The showcase and the starter apps validate with no warnings.** The Lumen desktop keeps what a window shows on its
  nodes, not in `$.data`: each window node holds its own `hidden` and `maximized`, each taskbar button its own `hidden`
  and `variant`, as literals, and the tables `windowShow` and `windowPlace` write them at their state paths
  (`$.screens.home.children.surface.children.{app}.hidden`, `…taskbar.children.tasks.children.{app}.hidden` and
  `.variant`). The model `lumen-window` and the dataset `lumen-windows` lose `hidden`, `closed`, `variant` and
  `maximized` (`SUI-LINK-OWN`). Northwind Ops writes a new order's label as one expression
  (`{{ '#' + string(…) }}`), where `#{{ … }}` read as a node reference with a template in it
  (`SUI-LOGIC-TEXT-PATH`). Tests: `test/showcase.test.ts` ("should install every starter app beside the showcase,
  each valid with no warnings", "should install the parts … and validate with no errors or warnings"),
  `test/showcase.integration.test.ts` ("should open, minimize, restore and close a Lumen window, …", "should label a
  new Northwind order with its number after a hash").
- **The view keeps its app in IndexedDB** (docs/design/state-definitions-and-instances.md, offline). The view host's
  sync client keeps the confirmed state, the outbox, the device's `@local` changes and the document in IndexedDB
  (`openIndexedDbLocalStore` of `@punyts/state-sync`, database `stateui-sync`) in place of `localStorage`; `start`
  opens it first and falls back to memory. Breaking: what a browser kept in `localStorage` is no longer read. Tests:
  `test/browser.integration.test.ts`.
- **The host reads an app by ids** (docs/design/state-definitions-and-instances.md). Breaking. The view host takes the
  runtime's `raised` message: an event of a node with an `@id` is queued for `ui_events_read` as `<id>.<event>` with
  the report `{ id, event, value?, row? }` as its payload, raised on `window` (and on a panel's element) as
  `stateui:raised`, and handed to an attached `embeddedApp` through `onRaised`. `ui_interact` answers `raised` in
  place of `emits`. Server logic has no `emit`; the guide, the logic tool and the starter app `lumen-desktop` drop it.
  Tests: `test/browser.integration.test.ts` (the form app's `save.press`, a panel's `stateui:raised`, a site page's
  raised events), `test/statenet.integration.test.ts`, `test/tools.test.ts`.
- **Each instance sees its peers' shared branches in `$.peers`** (docs/design/state-definitions-and-instances.md).
  `PeerShares` groups an app's running instances and writes each one's `$.peers.<path>` with the values of the
  people on the same `by` value, following changes, joins and leaves; client writes there are refused. The saving
  topic of the guide names `@share` and `$peers`. Test: `src/infrastructure/sync/PeerShares.test.ts`.
- **Definitions have an address: `<owner>/components/<app>`** (docs/design/state-definitions-and-instances.md).
  `StateBranch` adds `components`, `$.components.<app>` of the owner's tree, with the app id lower-cased as under
  `apps`; `definitionStateAddress` and `definitionOfAddress` write and read it. Test: `src/domain/StateAddress.test.ts`
  ("should put an app's definition under components in its owner's tree, …").
- **Assembly knows the component library.** The validator's `assembleApp` and an instance's assembly
  (`src/infrastructure/sync/InstanceStart.ts`) pass the library, so a component's own marks (a button's `@transient`
  `pressed`) reach the document's `ephemeral` list and the authority never stores a press. Covered by stateui-app's
  `src/core/meta/metadataPaths.test.ts`.
- **A person's app instance keeps an undo history.** Each app authority keeps the last `INSTANCE_HISTORY` (100)
  client changes (`src/infrastructure/sync/AppAuthorities.ts`), and the browser host hands the runtime's `history`
  message to its sync client's `undo()` or `redo()` (`src/browser/host.ts`). An undo is a server write, so the app's
  logic does not run for it. The `saving` guide topic names the commands. Test:
  `src/infrastructure/sync/AppLogic.test.ts` ("should run no logic for an undo of a client change").
- **`@local`, `@secret` and `@transient` reach the sync layer**. The browser host gives its sync client the
  document's `local` and `secret` lists, and updates them with each new document (`src/browser/host.ts`).
  Each app authority takes the document's `secret` list, and its `ephemeral` list, which now holds the `@transient`
  paths too (`src/infrastructure/sync/AppAuthorities.ts`). The guide's `paths` topic explains `#name` and `@id`, and
  its `saving` topic explains the three marks. Covered by state-sync's `src/Client.meta.test.ts` and
  `src/authority/Secret.test.ts`, and by stateui-app's assemble test.
- **Node references are `#name` in the guide, the starter apps and the showcase**
  (docs/design/state-definitions-and-instances.md). The committed showcase is regenerated. Tests:
  `test/showcase.integration.test.ts`, `test/starters.test.ts`.
- **The tools run an owner app as a test run, whose shared datasets are copies.** The run time tools, the view host
  and a view with no person use the instance of the reserved person `test-<ownerId>` (`testPersonOf`), at
  `<owner>/apps/<appId>.test`. A shared binding of a dataset with a model is a person binding there that names its
  dataset: it starts as the dataset's records, takes each later change of the dataset as that change (`DatasetHub`
  follows it read-only, as the owner), is checked against the model, and never writes the dataset; `ui_state_reset`
  drops it. The owner's own instance is real use. `createUiBuilder` takes `ownInstances` beside `instances`, and
  deleting an app resets both. A page with `data-run="test"` is a test run: its socket
  sends `run=test`. Breaking: `ui_state_set` writes a shared dataset's copy instead of
  refusing it (`shared-dataset` is left for a dataset with no model); the tools' instance is no longer the owner's own.
  docs/design/stateui-test-runs.md. Tests: `src/config/datasetHub.test.ts` (the copy follows the dataset),
  `src/config/instanceStates.test.ts`, `test/runTools.test.ts` (a copy written and reset),
  `src/config/placement.test.ts`.
- **The logic guide says `is` and `was` take a list, and which rules run at start.** Follows stateui-app. Test:
  `test/toolSet.test.ts` (the guide's size).
- **Server logic reads a screen value nobody wrote as the definition's.** Fix: `AppLogic` read `$.screens` only
  from the authority, which keeps it sparse, so a rule saw nothing for a field left at its default; it now lays the
  stored value over the document's with the shape defaults, as for `$.app`. Test:
  `src/infrastructure/sync/AppLogic.test.ts` ("AppLogic screens").
- **Northwind Ops and the Lumen desktop install with the showcase** (docs/design/magnetic-starter-apps.md). Two
  starter apps of parts, rebuilt from the example's apps with no host functions, are committed as part bodies in
  `showcase/starters/` and built into `showcase/parts` by `npm run showcase:build` (`STARTER_APPS`, `starterParts`);
  a part not named with its app's prefix fails the build. A new data directory or workspace gets them with the
  showcase. Tests: `test/showcase.test.ts` ("the starter apps").
- **An instance is keyed by the person, and personas are gone** (docs/design/person-state.md). Breaking.
  `InstanceKey` is `{ person, ownerId, appId }` with text `{person}.{ownerId}.{appId}`; a person is an owner id, and
  the owner's own instance is the one whose person is the owner. `DEFAULT_PERSONA` and `isPersonaName` are removed;
  `isPersonId` checks an id that reaches a path. `userStateAddress(person, appId, owners?)` and
  `instanceOfAddress(address, owners?)` no longer take the workspace, and `instanceOfAddress` answers the person's id.
  The run-time tools lose their `persona` argument (an unknown argument is refused). The binding scope is
  `scope: "person"` in tool descriptions and the guide; `WritePersonaData` is `WritePersonData` (`not-person`), and
  `PersonaDataset` is `PersonDataset`. File storage keeps instances under `people/<person>/` (the owner's own under
  the owner's id), and `PartFolders.personDataDir` and `personDataFile` take the person. Tests:
  `src/domain/InstanceKey.test.ts`, `src/domain/StateAddress.test.ts`, `src/config/instanceStates.test.ts`,
  `src/config/placement.test.ts`, `test/runTools.test.ts`.
- **Views sync over protocol 4** (docs/design/statenet-wire-format.md, W2). Breaking: a view's socket
  (`GET /apps/:appId/sync`), the view page's statenet socket and the server's link to the statenet speak state-sync's
  protocol 4: a `hello` as text, then binary frames (`binaryType = 'arraybuffer'` in the browser), with
  `{ type: 'view' }` frames still text. The statenet bridge reads and writes its instance session through a wire
  (`StatenetViews`). A tenant that may only look has every change acked `rejected` (`access`) and its emits dropped,
  found by `wireTypeOf`; one wire per socket reads those changes, since they carry the paths the view numbers. Tests:
  `test/http.test.ts` ("should reject every change of the view with access, the path sent first by number after, and
  drop its emits"), and the socket and session tests over `src/testing/syncWire.ts`.
- **`CatalogFileComponent` has `layout`**: true for a component that lays out children of its own, as the catalog file already carried it. Magnetic's editor library reads it to drop into an empty panel. Type only; covered by Magnetic's typecheck.
- **The guide topic `scene3d-modeling`** (docs/design/stateui-mesh-editor.md, V4): custom geometry, `edit`, the
  operations of `editRequest` with the counter that repeats one, writing `geometry` from a tool, and the limits. The
  3D topic points to it. Tests: `src/infrastructure/mcp/instructions.test.ts`, `test/toolSet.test.ts`.
- **`datasetSessions` follows a dataset's records** (docs/design/statenet-requests.md, follow-ups). Breaking: `Services.datasetRequests` and `DatasetRequests` are now `Services.datasetSessions` and `DatasetSessions` (exported with `DatasetRecordsListener`), which gains `follow(dataset, access, listener)`: a session with the dataset's authority, here or through the placement, that passes the records on once it has them and after every change until closed; undefined for a missing dataset. Test: `src/infrastructure/sync/DatasetSession.test.ts` ("should follow a dataset's records from the authority, and stop when closed").
- **Statenet views pass requests on.** The `StatenetViews` bridge sends the instance's emits to the pages (`sync.requests`) and a page's `sync.decide`, and `sync.requests` without a value, to the instance's authority. Test: `test/statenetBridge.test.ts` ("should pass a page's call for the requests of the instance's shared bindings to it, and its answer back").
- **Services decide a dataset's requests: `datasetRequests`** (docs/design/statenet-requests.md, R3c). `Services.datasetRequests` (`DatasetRequests`, exported with `DatasetRequestList`) opens a short session with a dataset's authority as a given access, here or through the placement: `list(dataset, access)` gives the records and the pending requests the access may decide (not its own), `decide(dataset, access, action, id, note?)` sends an approval or rejection and resolves with the request as decided, or undefined when the dataset or request is not there or no answer comes within `ANSWER_MS` (5 seconds). Test: `src/infrastructure/sync/DatasetSession.test.ts` ("should list a pending request to the owner with the records, and apply it on approval").
- **A dataset session refused for access reconnects with a fresh access** (R3c). A change rejected with code `access` closes the connection, so the sync client reconnects and reads its access again (at most once a minute, `ACCESS_RETRY_MS`): an owner changing what app users may do reaches running instances without a restart. Test: `src/infrastructure/sync/DatasetSession.test.ts`.
- **The 3D guide topic names custom mesh geometry** (docs/design/stateui-mesh-editor.md, V1): `kind` `custom` with
  `vertices`, `faces` (3 to 32 indices, counter-clockwise, flat and convex), `shading` and the 4,000 limits, so an agent
  can write a shape of its own. Test: `src/infrastructure/mcp/guide.test.ts` (topic sizes).
- **A dataset session renews its access before its grant expires** (docs/design/statenet-requests.md, R3b). Breaking. `DatasetSessionOptions.access` is a function, read on every connection; a connection made with a grant closes `renewBeforeMs` (default `RENEW_BEFORE_MS`, 10 minutes) before the grant expires, so the client reconnects with a fresh token and sends its unanswered changes again. Fix: an instance running longer than its token's life no longer has its shared writes refused. Test: `src/infrastructure/sync/DatasetSession.test.ts`.
- **An instance's shared binding is a sync session with the dataset, as the person** (docs/design/statenet-requests.md, R3b). Breaking. `DatasetHub` opens a `DatasetSession` (a protocol 3 sync client over the in-process `sessionTransport`, through the placement when the dataset runs elsewhere) per shared binding, as the instance's persona, and no longer subscribes through the relay or writes through `WriteData`; its constructor takes the models, an existence check and a session opener, and `attach` takes the persona. Each dataset's authority checks records against the model in its change handler (`DatasetModels`, `recordsReason`) and, with the new `ServicesOptions.datasetAccess` (`context`, `accessFor`, `requests`), checks each session's access and keeps requests. `DatasetNamespaces` takes an options object (`owners`, `placement`, `models`, `context`, `requests`), and a dataset's sync namespace is its address with dots (`syncNamespaceOf`). A refused change, or one kept as a request, is taken out of the instance; `durable` fails with the refusal. The bindings' requests reach the instance's clients as the emit `sync.requests`, and `sync.decide` decides one; the view host lists them in `$.runtime.requests` and sends decisions on them (`BOUND_REQUESTS`, `BOUND_DECIDE`). Test: `src/config/datasetHub.test.ts`.
- **`ui_interact` holds a key, and waits for a game to rest** (docs/design/stateui-game-loop.md, F3). A `key` or
  `press` action takes `hold` (1 to `MAX_HOLD_MS`, 5000 ms): the key goes down, stays down that long and comes up, as
  a player steering a scene3d game does. `hold` on any other action is refused before the page opens
  (`invalid-argument`, `actions.N.hold`). After the actions the call waits up to 5 s for no scene to be marked
  `data-play="moving"`, and lists in `moving` the scene paths still moving then. Tests: `test/tools.test.ts`,
  `test/chunk3d.integration.test.ts` ("F3").
- **The guide topic `scene3d-play`**: `play`, `body`, `velocity`, collisions, the writes at contact and rest, `contact`
  and its `$.raised` path, copies that need a `$row` position, spawning with `after`, and trying a game with
  `ui_interact`. Tests: `src/infrastructure/mcp/instructions.test.ts`, `test/toolSet.test.ts`.
- **A dataset's records live in its own namespace** (docs/design/statenet-requests.md, R3a). Breaking. The records of a data part move to the namespace `<owner>/data/<dataset>` at `$.data.records.<key>` (`datasetStateAddress`, `datasetOfAddress`), run by an authority per dataset (`DatasetNamespaces`) and saved through `ServicesStorage.datasets` (new, required); the stored part keeps the model only. `DatasetParts` serves the part with the namespace's records and revision, turns a write into server writes checked against that revision, makes the namespace on create, moves it one revision up on rename and removes it on delete. A dataset's revision now rises once per changed path, not once per write. With a placement the namespace is claimed like an instance's, and `hostInstance`/`releaseInstance` take dataset addresses. `DatasetHub` follows each namespace through the relay and reconciles every binding with it, skipping a member while its write-throughs are pending; `IndexedUiPartRepository` builds its usage index from the stored parts (a second argument) so it opens no dataset. The file server stores namespaces in `data/namespaces/` (`FileNamespaceStore`) and a data directory from before keeps its records in the part files, unread; the showcase installs its records as namespaces (`seededDataset`). Tests: `src/infrastructure/storage/DatasetParts.test.ts`, `src/config/datasetHub.test.ts`, `test/dataTools.test.ts` (the revision).
- **The view host passes requests that wait for the owner to the app** (docs/design/statenet-requests.md, R2). It
  writes the client's requests to `$.runtime.requests` (on every `onRequests` and with the load), raises `sync.requested`
  once for each own pending request made in this session, and answers the frame's `decide` with `approve`, `reject` or
  `withdraw`. The guide's `saving` topic teaches the notice, the list and the `request.*` commands. Tests:
  `src/browser/requestsView.test.ts`, `src/infrastructure/mcp/guide.test.ts`.
- **The guide teaches the 3D gizmo** (docs/design/stateui-3d-gizmo.md): the `scene3d-behavior` topic says `gizmo` (move, rotate, scale) adds handles that write position, rotation or scale once on release, as a drag does; the hover, key and `random` sentences are shorter to keep the topic under its 2,000-character cap. Tests: `src/infrastructure/mcp/instructions.test.ts`, `test/toolSet.test.ts`.
- **The guide teaches the `scene3d` GLB export** (docs/design/stateui-3d-glb-export.md): the `scene3d-models` topic says a set `exportRequest` saves the scene as a GLB file and what `exported` holds after. Test: `test/toolSet.test.ts` (the topic's size).
- **The guide teaches dragging `repeat3d` copies** (docs/design/stateui-3d-drag-copies.md): the `scene3d-behavior` topic says a draggable copy needs `"<-position": "$row.<field>"` and that the drag writes that record field; three phrases of the topic are shorter to keep it under its 2,000-character cap. Tests: `src/infrastructure/mcp/guide.test.ts` (the cap), `test/toolSet.test.ts` (the topic's size).
- **The guide teaches `group3d` rows** (docs/design/stateui-3d-group-rows.md): the `scene3d-models` topic says a `repeat3d` row is a mesh or a `group3d` of meshes and groups (at most 16 meshes), each mesh drawn as one instanced mesh. Tests: `src/infrastructure/mcp/instructions.test.ts` (scene3dSection), `test/toolSet.test.ts` (the topic's size).
- **`ui_interact` drags a draggable 3D node** (docs/design/stateui-3d-drag.md): `drag` with an offset `+dx,+dy` on a 3D node with `draggable` moves it on its ground, written once on release with `dragEnd`; the draggable check takes the canvas cursor `grab` as well as `move`, and the refusal names the 3D axes (`x`, `z`, `ground`). The `scene3d-behavior` guide topic says how a node drags. Test: `test/browser.integration.test.ts` ("should drag a draggable mesh by an offset with ui_interact…").
- **The guide teaches scene keys and `random`** (docs/design/stateui-game-input.md). The `scene3d-behavior` topic says how `keys` raises `key`, where each press is recorded for a rule, and how to seed `random(seed, n)` from state; its `when` names keys over a scene. Tests: `src/infrastructure/mcp/guide.test.ts`, `src/infrastructure/mcp/instructions.test.ts`, `test/toolSet.test.ts` (the caps).
- **`/paths` reads with a signed grant token; `PathGrants` is gone** (docs/design/statenet-permissions.md, S14c). A view's token is a state-sync grant token signed with the owner's key for `read` of `$.apps.<app>.files`, for 15 minutes, renewed every 10, naming the tenant's `reader` (`HttpTenant.reader`: a subject and the entry they hold the app by) as subject and entry. The route checks it as relays do (`verifyGrant`), with the entries named revoked by `GrantKeys.revoked`. Breaking: the option `pathGrantKey` and `pathGrantKey()` are replaced by `grantKeys` (`GrantKeys`: `signing`, `keyOf`, `revoked`); without it the server keeps its own keys in memory (`MemoryGrantKeys`). Tests: `src/infrastructure/http/PathTokens.test.ts`, `test/http.test.ts`.
- **Permission entries and a file store** (S14c). `PermissionStore` (`list`, `make`, `revoke`, `allows`, `revoked`), the rules `allowsIn` and `checkNewEntry` (a passed-on entry under the same owner, with a contained pattern and no more rights, its end cut to its parent's, at most `MAX_PERMISSION_DEPTH` 8 long), and `FilePermissionStore`, one JSON file per owner. Test: `src/infrastructure/storage/FilePermissionStore.test.ts`.
- **The `/paths` route takes its matcher from `@punyts/state`**, which stateui-mcp now depends on (S14a).
- **The runtime frame reads files at `/paths` with the grant.** The host's `load` carries `files: { url, grant }`, the absolute files URL of `data-paths` and `data-grant` (`filesSource`, `src/browser/filesSource.ts`), and each `grant` of the view's socket is forwarded to the frame as the runtime's `grant` message. Test: `test/hostFilesSource.test.ts`.
- **Files are read by their statenet path, `/paths/<owner>/apps/<app>/files/<id>`** (docs/design/statenet-paths-route.md, "Files"). The route matches the path against a sources table with the logic engine's `compilePattern` and `matchPattern`, exactly; whoever may open the app reads its files, with the session or a read grant `?g=` (`PathGrants`: HMAC-SHA-256, one app, 15 minutes; `pathGrantKey`, `HttpServerOptions.pathGrantKey` and `ownerTenant`). Pictures, audio and video are inline, one byte range is served (`206`, `416`, `byteRange`), and the answer is immutable with the SHA-256 as the `ETag` (`304`); `HEAD` answers the headers. An unknown or unreadable path is `404`. The app page carries `data-paths` and `data-grant`, the view's socket sends a new grant every 10 minutes (`ViewMessage` `grant`), and the host keeps it in `data-grant`. `UiFileStore.open` takes a `ByteRange`, `ReadFile.execute` a `PickBytes`, and `InstanceViews` names its `owner`. `runtimeCsp` adds the host origin to `img-src` and `media-src`, `APP_PAGE_CSP` adds `'self'`. Breaking: `GET /apps/:appId/files/:fileId` is removed; the host's `readStoredFile` and `directChannel` take the files URL. Tests: `test/http.test.ts` ("GET /paths/<owner>/apps/:appId/files/:fileId"), `src/infrastructure/http/PathGrants.test.ts`, `src/infrastructure/http/byteRange.test.ts`, `src/infrastructure/http/security.test.ts`, `test/hostFileRead.test.ts`.
- **Many owners can share one headless Chromium: `SharedChromium`.** `source(key, prepare)` gives a `PageSource` whose pages open in a browser context of that key, prepared once before its first page (Magnetic sets the agent's cookie there). Contexts close after `idleMs` (10 minutes) without a call, the least recently used closes past `maxContexts` (4), the oldest page closes past `maxPagesPerContext` (3), and the browser closes with its last context. Breaking: `BrowserPreview` takes `(hub, pageUrl, { launchArgs?, pages? })`; `createServices` takes `pages`. Test: `test/sharedChromium.integration.test.ts`.
- **A loopback request gets loopback origins behind public ones.** With `publicOrigins`, a request to `localhost`, `127.0.0.1` or `[::1]` is answered with its own origins, so a page loaded on the machine (a headless browser) points its frame at the loopback runtime and that runtime allows it as an ancestor. Test: `test/http.test.ts` ("should give a request to a loopback name loopback origins behind public ones…").
- **Deleting an app removes every persona's instance of it, and a page can delete what the browser kept of others.** `ServicesStorage.removeApp?(appId)` is called by `DeletePart` while the app's instances are stopped (`AppCleanup.removeApp`), after the default persona's reset; file storage has none. `HttpTenant.forget` lists namespaces the page's `data-forget` names, and the host deletes them before it opens the app (`forgetListed`, `src/browser/forgetListed.ts`). Breaking: `RevokedApp.name` is `title`, which is never the app's name. Tests: `test/hostForget.test.ts`; stateui-pg `src/workspace/workspaceStorage.test.ts` and Magnetic `src/server/sharing.test.ts` cover the storage and the pages.
- **A refused change reaches the app with its kind.** The view-only ack of the HTTP view channel says `code: 'access'`, `StatenetViews` passes the relay's code on, and the host page puts `code` in the `sync.rejected` payload, so the app shows the unsaved-changes notice when a node with no link refuses. Tests: `test/http.test.ts`, `test/browser.integration.test.ts` (unchanged, passing).
- **Uploads take audio and video.** `ALLOWED_FILE_TYPES` gains MP3, M4A, Ogg, WAV, MP4 and WebM under the 10 MiB limit, and `detectMediaType` (`src/domain/UiFile.ts`) sniffs them from the bytes: an ID3 tag or an MPEG frame, an `ftyp` box (`M4A ` is audio; QuickTime `qt  ` is refused), an EBML header whose document type is `webm` (Matroska is refused), `OggS` and RIFF `WAVE`. Test: `src/domain/UiFile.test.ts` ("audio and video detection").
- **The showcase shows `map` and `treeSelectField`.** Data gains a map of three markers (no tiles: the showcase has no tile route), forms a department picker; the parts are regenerated. Test: `test/showcase.test.ts`.
- **The runtime frame and app pages play https media.** `runtimeCsp` and `APP_PAGE_CSP` add `media-src https:`, as `img-src` allows https pictures, so a `mediaPlayer` loads its video, audio and captions; nothing else of the network is opened. Test: `src/infrastructure/http/security.test.ts`.
- **The showcase shows the media components.** Content gains `qrCode` and `mediaPlayer` (a CC0 clip from MDN), overlays `lightbox`, and forms a `fileField` that crops a profile picture to a square; the parts are regenerated. Test: `test/showcase.test.ts`.
- **The showcase shows `meter` and `sparkline`.** The data category gains an example of each; the parts are regenerated. Test: `test/showcase.test.ts`.
- **The weak search floor is 5.3.** With the conversation components of C2 in the catalog a need matching one word of one summary scored 4.93, above the old floor of 4.9; `WEAK_SCORE_FLOOR` now sits between that and a one-word purpose match (5.77). The showcase gains examples of `composer`, `sources`, `steps` and `actionConfirm`, and its `chatView` example sets the new composer's placeholder. Test: `src/infrastructure/StateUiComponentCatalog.test.ts` ("should call a need weak…").
- **The authority exports a grid's records as CSV.** `POST /apps/:appId/export` (and the same request over a statenet relay) takes `{ source, name, request }` from the runtime's `fileExport`, reads the records at `source` in the requesting persona's own instance, filters, sorts and cuts them to the columns with `@punyts/stateui-app/core`'s `exportRecords`, and answers a CSV attachment with `X-Export-Rows`; no row comes from the browser and nothing is stored. It logs the app, the source and the row count. The host page answers `fileExport` by posting the settings and saving the file (`src/browser/fileExport.ts`). Tests: `test/http.test.ts` ("POST /apps/:appId/export"), `test/hostFileExport.test.ts`, `test/statenetBridge.test.ts` ("should answer an export over the relay as the HTTP route does, from the app's instance").
- **The showcase has `richTextField`.** The forms examples place a `richTextField` holding release notes (a heading, a paragraph with a bold word and a list), after `textareaField`; the showcase parts are regenerated. Test: `test/showcase.test.ts` (the committed showcase is current).
- **The live app in the page opens no app of the page's.** Fix: the live app's runtime had no app host, so an `embeddedApp` inside it raised a request nothing in it answered, which went on to the page's mount around it: a page of the site, or the live app itself, was opened inside the live app. With Magnetic's editor edited as an app, its canvas pages asked for the board and the live app, and took the live app from the editor's own board card, which then stayed empty. The live app's runtime now answers with `NO_APPS`, which refuses every app (`src/browser/host.ts`). Test: `test/browser.integration.test.ts` ("should refuse an app asked for inside the live app, so the request never reaches the page's own pages").
- **Assembling an app reads only the parts the owner has.** `loadPartSource` read each name an app reaches by itself, so every library component in a tree (`stack`, `text`, `button`…) was a query, each in its own transaction: about 28 reads before each assembly of Magnetic's Your apps, which assembles two or three times per state read or write. It now lists each kind once and reads only the names in the list; the rest of its behaviour, loading every part of a kind when a name is missing so errors can name the nearest, is unchanged. Magnetic's GET / with 120 apps made 87 transactions and took 201 ms; it now takes 47–82 ms. Test: `src/application/partSource.test.ts` ("should read no part for a name the owner has none of, listing each kind once").
- **stateui-mcp reports its tool calls, use cases, views and storage, and listens to the libraries' reports** (docs/design/reporting.md). Under `@punyts/core`'s default reporter, off unless turned on: `stateui-mcp.tool` a tool call (`tool`, `ms`, `outcome` ok, refused with the error `code`, or failed; at a node too), `stateui-mcp.usecase` each use case run (`useCase`, `ms`, `outcome` from the result's kind), `stateui-mcp.preview` the headless browser started and closed, a page loaded, a preview opened, a screenshot taken and an interaction run with their durations, the view server listening, a view page served, a view attached, detached and a revision it rendered, `stateui-mcp.storage` a part read, created, written (or refused for an older revision), deleted and renamed by kind, id and revision, an instance written or reset and a persona dataset written. Never arguments, bodies or values. The server also listens to the default reporter (`listenToLibraries`): warnings, errors and the categories of `PUNYTS_REPORT` (`PUNYTS_REPORT=stateui-mcp.*,state-sync.*`) go to stderr in its own line format, so the libraries' warnings and errors reach its log; `createStderrReporter` takes `PUNYTS_REPORT` too. Its operational `info` lines stay. Tests: `test/reporting.test.ts` ("should report tool calls, use cases, storage and views under stateui-mcp.*, with names and durations and no value", "should write warnings, errors and the PUNYTS_REPORT categories of the default reporter to stderr, and nothing else").
- **The showcase has `richText`.** The content examples place a `richText` with a heading, a paragraph with a mark and a link, nested list items, a checked item and a quote, after `markdown`; the showcase parts are regenerated. Test: `test/showcase.test.ts` (the committed showcase is current).
- **The page's app host opens the site's own pages by name: `stateuiHost.pages(provider)`.** The provider's `open(name)` answers a page's `{ document, icons?, keys?, title? }`, or undefined for a name that is not one. An `embeddedApp` that asks for such a name gets the page as a panel in the page, filling its frame; the provider's `mounted(name, panel, element)` is handed the panel (as `mount` returns it) and `disposed(name, panel)` is called with that panel when the `embeddedApp` lets it go. The page's emits reach the `embeddedApp` and `stateui:emit` on its element. Magnetic's editor places its side panel this way. Test: `test/browser.integration.test.ts` ("should open a page of the site's own by name in an embeddedApp, hand its provider the panel and pass its emits on").
- **A panel can run in the page: `stateuiHost.mount(element, { …, inPage: true })`.** In the page surface the panel's runtime is the page bundle's `createRuntime` on an element of the page (`div.stateui-panel`, a region named by the title) instead of a frame from the runtime origin, with the same messages handed over by call; its `embeddedApp` nodes reach `stateuiHost.apps`. `frame()` gives that element. Test: `test/browser.integration.test.ts` ("should mount a panel in the page, with no frame, whose embeddedApp shows the live app synced").
- **A preview waits for the live app, and each mount of the live app raises `stateui:ready`.** `stateuiHost.apps.open` of a preview resolves once the live app is mounted in the page, on that mount's store; each mount (a load, an `attach`) raises `stateui:ready` on `window`, so a page opens its previews again on the new store. Test: `test/browser.integration.test.ts` ("should give a preview asked for while the live app moves once it is mounted again, after stateui:ready").
- **A live app can run in the page instead of a frame.** `GET /apps/:appId?surface=page` serves the page with the page bundle of `@punyts/stateui-app` (`/assets/page/<hash>.js`, with the 3D chunk beside it) and `data-surface="page"`; `LiveView` then runs the runtime in the page (`stateuiPage.createRuntime`) on `[data-app-frame]`, with the same messages handed over by call, the same sync client and the same reports. `LiveView.attach(element, request)` moves the app to an element the page names, and `window.stateuiHost.apps` is the page's `AppHost`: the live app is attached where an `embeddedApp` asks for it, and a preview is its document following the live store. The page's policy is `APP_PAGE_CSP` (no frames, `'unsafe-eval'`, `data:` and `https:` images). `loadRuntimeBundle` reads the page bundle (`RuntimeBundle.page`). Tests: `test/browser.integration.test.ts`, "the live app in the page, B3a of the screens board".
- **The embedded endpoint can take a POST from another origin on paths the embedding server names** (docs/design/statenet-network.md, S12). `startHttpServer` takes `crossOriginPost(path)`: a `POST` to such a path of the main origin is passed to `routes` even with an `Origin` of another host, as a SAML identity provider's page posts its answer. Every other request from another origin is still refused. Tests: `test/http.test.ts`, "should take a POST from another origin only on a path the embedding server names", and Magnetic's `server/saml.test.ts`.
- **stateui-mcp can run its tools at a node, signed in as the person** (docs/design/statenet-network.md, S10b). `--statenet` naming a node (`https://…`, or `http://` on loopback only) starts it as that node's client: it signs in through the node's own sign-in in the browser (the authorization code flow with PKCE, the code sent back to a port on `127.0.0.1` it opens for that one answer), keeps the tokens in `<data dir>/node-sign-in.json` (by origin, readable by this user only), renews them, and serves the node's tools and instructions on stdio, each call run at the node in the person's workspace. A refused sign-in changes nothing: the call answers `signed-out` and a new browser sign-in starts. `stateui-mcp sign-in --statenet <url>` signs in ahead of an MCP client starting it; `--statenet-ca <file>` (`STATEUI_MCP_STATENET_CA`) trusts a certificate authority for the node, such as a local Magnetic's `authority.crt`. New exports: `NodeClient`, `SignedOut`, `NODE_SIGN_IN_MS`, `NODE_TOKENS_FILE`, `startNodeServer`, `createNodeMcpServer` and their types. Tests: `infrastructure/statenet/NodeClient.test.ts`, `config/options.test.ts`, and Magnetic's `server/agent.test.ts` against a real node.
- **The embedded endpoint can also listen on the local network over HTTPS** (docs/design/statenet-network.md, S10). `startHttpServer` takes `network` (`NetworkListener`: a host, and a TLS key and certificate in PEM) and then serves the pages, sockets and runtime frame on that address too, on the same two ports, while `host` stays loopback. A page reached there names `https://<Host>:<port>` for both origins, and `isNetworkRequest` tells a request that came over it. `RunningHttpServer.networkOrigin` is its origin. Tested in Magnetic's `server/network.test.ts`.
- **An address is an owner and a path under its `$`** (docs/design/statenet-network.md, "`$` is the owner"). Breaking: a persona's state of an app is at `<owner>/apps/<appId>`, not `<owner>/<appId>/user`; `StateAddress` is `{ owner, branch, key }` (`StateBranch`), and `appStateAddress` and `StateScope` are removed. `OwnerNames` (`of`, `idOf`) is the names owners go by in addresses, their ids by default (`OWNER_IDS`); `userStateAddress` and the new `instanceOfAddress` take one, and `createServices` takes `owners`. The file storage is unchanged. Tests: `domain/StateAddress.test.ts`.
- **An instance can be kept as one stored namespace** (docs/design/statenet-network.md, S11a). `UiInstanceRepository` has the optional `loadWhole` and `saveWhole` (`WholeInstance`); with them a running instance loads in one read and saves in one write, with the change ids its authority applied, and its revision never goes back. `NamespaceUiInstanceRepository` is that repository over an `InstanceNamespaceStore` (state-sync's `EpochStorage` with `remove`): the diff, `localData`, the persona records under `data` and their models under `models`. `WritePersonaData` (the builder's `writePersonaData`) now stops the running instance and writes while it is stopped, so the instance does not save its own records over the new ones and its views reconnect to them. The file storage is unchanged. Tests: `config/instanceStates.test.ts`, "kept as one stored namespace".
- **`copyAppParts`' `functions` is the server's entries.** Breaking: `CopyAppOptions.functions` takes `readonly FunctionEntry[]` (what `Services.functions` holds) in place of a `FunctionTable`. Tests: `copyAppParts.test.ts`.
- **Functions come from catalogs, and the components' catalog is always installed.** Breaking: `startServer`'s `logicFunctions` is replaced by `functions`, a list of `InstanceCatalog` (a `FunctionCatalog` that may have `loadFor(id, instance)` to build the code for one running app; `catalogFor` binds it). `createServices` installs `COMPONENT_FUNCTIONS` from `@punyts/stateui-components` before the operator's catalogs, for the validator, the guide and each app's logic. Tests: `AppLogic.test.ts`, `AppEffects.test.ts`, `test/logicTools.test.ts` ("should install the component library's functions on every server and list them in the guide").
- **The agent sees the functions.** The guide has the topic `functions` (the operator's functions by path, kind, where they run and schemas, capped), `SUI-LOGIC-FUNCTION` points at it, and `ui_validate` answers with `functions`: each function the app names, its entry or `{ path, missing: true }`. The validator warns of a function the server does not run and refuses a compute that does not fit its function. Tests: `guide.test.ts`, `StateUiAppValidator.test.ts` ("should list each function the app names, with what the server runs or missing").
- **`copyAppParts` lists missing functions.** Given `functions`, it answers with `missingFunctions`, the paths the copied app and its parts name that the target server does not run. Test: `copyAppParts.test.ts`.
- **The showcase has `treeDiagram` and `viewport`**: the diagram, drawing its own cards, in the graphics screen, and a viewport around a diagram that brings the chosen card into view in the layout screen. Test: the showcase staleness test.
- **The showcase has a logic module.** `showcase-tasks` needs the `tasks` dataset (model `showcase-task`) and has one rule, `unassignOnTodo`: a task whose column becomes `todo` loses its assignee, so a card dragged back to To do on the board's example comes back unassigned. The app uses it through `uses.logic`. Only a new or empty data directory gets it, as with the rest of the showcase. Tests: `test/showcase.test.ts` (the committed parts and validation), `test/showcase.integration.test.ts` ("should unassign a task moved back to To do…").
- **Any screen may be deleted.** `ui_delete` of a screen no longer refuses the start screen: the start passes to the next screen, else the previous one, and the last screen deleted leaves an app with none (`appWithoutScreen`). The answer carries the start now (`start`, `null` when none is left). `ui_screen_create` makes the first screen of an app with none its start. Breaking: the start-screen rule is gone (`deleteRule` has no screens branch; `UsageIndex.usedBy('screens')` and `startScreen` are removed). Tests: `partTools.test.ts`, "should delete any screen with the app's revision, the start passing on and the last leaving none"; `renameReferences.test.ts`.
- **Fix: removing or moving a translated node works.** `ui_nodes_write` refused to remove a node that a screen's locale overlay translated (`SUI-LOCALE-PATH`: the overlay named a path that no longer existed), so a translated app could not lose a node. A screen's overlays now follow the write (`carryOverlays`, `src/domain/overlayCarry.ts`): a moved node's translations move with it, those of a removed or replaced node go, and a language left empty is dropped. Test: `nodeTools.test.ts`, "should move a node's translations with it and drop those of a removed node".
- **The authority runs the server units only, and `ui_logic_write` says where each unit runs.** `AppLogic` runs `logicFor(logic, 'server')`: a unit with `runs: "browser"` runs in the person's page (stateui-app's `mountApp`), and its writes reach the authority as the person's changes. `ui_logic_write`'s description names `runs` and `SUI-LOGIC-RUNS`, and each unit of its answer carries `runs` (`"server"` when the unit does not say, or `"browser"`; `WrittenUnit.runs`). Tests: `AppLogic.test.ts`, "should run the server units and skip a unit that runs in the browser"; `logicTools.test.ts`, "should answer with where each unit runs, and refuse a guard that runs in the browser with SUI-LOGIC-RUNS".
- **A watcher hears where open popovers are.** `stateuiHost.watch(paths, listener)` now calls `listener(nodes, floating)`, `floating` being the boxes of the popovers open in the frame (the runtime's `watched.floating`, empty when none). Breaking: listeners take a second argument. Covered by Magnetic's e2e test "a tip that reaches past its panel is shown whole".
- **An app frame shows nothing until it is ready, in the person's mode and language.** The host sent the mode and the language after the runtime's `ready`, so the app painted in the light theme and the document's language first and then switched: a light flash before dark on every load, in Magnetic's editor and on an app's own page. The `load` now carries them (`active: { mode }`, `locale`), and the screen to open (`?screen=`, `navigate` before ready) as `open`; the runtime applies them before the first paint. Each frame, the live view's and every `mount`ed one, stays `visibility: hidden` until `ready`. Test: stateui-app's `startRuntime.browser.test.ts`, "should mount with the mode, the language and the screen a load names…".
- **`ui_app_configure` orders and retitles screens.** `screens` (`ConfigureAppInput.screens`, `ScreenEntry`) lists every screen of the app once, `{ name, title? }`, in the order the app keeps them; a title sets that screen's title and `""` removes it. A list that leaves a screen out, names one twice or names one the app does not have is refused (`invalid-app`, `SUI-PART-SHAPE`) and nothing changes. Magnetic's editor reorders and retitles screens with it. Test: `partAppTools.test.ts` "should reorder and retitle the screens…".
- **Deleting an app whose instance runs on another server works.** `DeletePart` deleted the app and then stopped its instance; stopping claims it, and the server running it could not hand it over, as it starts the instance from an app that was gone. The claim was refused until it gave up (about 12 seconds), so `ui_delete` failed with "The app's instance is busy on another server" after deleting the part, and left the instance running there. It now stops the instance first, while the app is there, and deletes the part and what the app kept while it stays stopped. Test: Magnetic's `server/statenet.test.ts`, which failed with that error before.
- **Logic functions per running instance.** `logicFunctions` (and `AppLogicOptions.functions`) can be a factory that each running instance calls with its `{ appId, persona?, namespace }` (`LogicFunctionsSource`, `LogicInstance`, both exported). An effect can then know whose app it runs for: Magnetic binds its `http` effect to the app's workspace and app.
- **An editor can move the app frame and read what it shows.** `window.stateuiHost.navigate(screen, params?)` moves the live view to a screen, as `?screen=` does (once the app is ready, if it is not yet). `snapshot()` returns the document, its icons and revision, and the synced `data` and `route` (undefined before a document came). Magnetic draws an app's other screens beside the live one with them. The showcase parts are built again for the catalog's new `card` drag and `searchBox` `input`.
- **Public origins behind a proxy.** `startHttpServer` takes `publicOrigins: { main, runtime }` (the `PublicOrigins` type is exported): the pages name the runtime origin in the frame URL and `frame-src`, the runtime page names the main origin in `frame-ancestors`, and only the two host names and loopback are answered (`isPublicHost`), on both ports and the sockets. Without it nothing changes. Test: `security.test.ts`.
- **Part changes from other servers.** `Services.partChangedElsewhere(kind, name)` takes a change another server made on the same storage: the usage index reads the part again (`IndexedUiPartRepository.changedElsewhere`) and the open views, running instances and shared datasets catch up as for a change made here; `resyncParts` rebuilds the index after changes may have been missed.
- **Instances on several servers.** `createServices` takes a `placement` (`InstancePlacement`, from `@punyts/statenet`'s owner mesh): an instance then runs only on the server that owns its address. The tools claim it first, its saves carry the owner's epoch (`InstanceWriteFence` on `UiInstanceRepository.write` and `writeData`), a view's socket gets its session wherever the instance runs (`InstanceViews.connect`, tunnelled to the owner), `uses.external` reads through the placement's upstream, and the owner node starts and stops instances by address (`Services.hostInstance`, `releaseInstance`). Without a placement nothing changes. Test: `placement.test.ts`.
- **Logic that reads another app.** `createServices` runs an in-process relay over the workspace's instances, by statenet address. An instance whose app has `uses.external` subscribes to the person's own state of each other app and gets it at `$.external.<alias>`: read only, ephemeral (never stored) and run through its logic. Test: `externalReads.test.ts`.
- **Saved means stored.** An app's logic gets `durable`: the instance's own save and, through `DatasetHub.durable`, the shared dataset writes it made; a write-through that fails rejects the save with its reason, so a form never says Saved for a record that was put back. An instance's authority gets the app's `ephemeral` paths, and `ui_app_configure` sets them. The guide has a `saving` topic. Tests: `datasetHub.test.ts`, `AppLogic.test.ts`.
- **Records by meaning: `embed` and the `similar` call.** `ui_model_write` sets `embed` on a string field. A server procedure now learns the persona whose instance calls it (`AppProcedureContext.persona`, exported with `AppProcedure`), so a server can answer `similar` over a persona binding with that person's records. The guide has a `similar` topic: `call` with target `similar` and `{ binding, field, text, limit? }`, answered with `{ results: [{ key, score }] }`. Tests: `AppCalls.test.ts`, `instructions.test.ts`.
- **The catalog searches rank by meaning when their words are weak.** `createServices` takes `catalogMeanings` (the new `CatalogMeanings` port); `ui_components_search` and `ui_patterns_search` ask it only when the keyword result is weak, merge the two rankings by reciprocal rank, keep to the category, tier or kind asked for, mark a hit found by meaning `byMeaning: true`, and stay weak only when the meaning is not close. Without it nothing changes. Tests: `SearchComponents.test.ts`, `StateUiComponentCatalog.test.ts`, `StateUiPatternCatalog.test.ts`.
- **The showcase shows the new `chipList`** on its Content screen (a list of filter chips), and its parts are built again.
- **New tool `ui_icons_write`: an app's own icons.** It sets an icon by name (outline paths in a 24×24 view box, and optionally a filled variant) or removes one, checked with the whole app and written as one change (`WriteIcons`). A node names an app icon as it names any icon, and it wins over a set icon of the same name. `ui_app_create` takes `icons` too, so `home` may name them from the start. `ui_icons_list` takes `app`: the app's matching icons come first, with `source` and `category` `app`, and every listed icon now has a `source`. The view of an app gets its own icons in the document, so the attach message looks up only the other names in the icon set, and `ui_state_set` accepts an app icon name. The guide's `keys` topic and build steps name the tool, and `SUI-DOC-ICON` points to `keys`. Tests: `iconTools.test.ts`, `LiveViews.test.ts`, `toolSet.test.ts`.
- **The host takes bare keys and Escape** in `data-host-keys` and a panel's `keys`, as the runtime now does (`KEY_CHORD`). The showcase parts are built again for the image's new properties.
- **A page can be made of panels.** A page with no `data-app-id` has no app of its own and only mounts panels (`stateuiHost.mount`). A mounted panel now also has `inspect`, `watch(paths, listener)`, `view({ locale?, mode? })` and `frame()`, takes key chords (`keys`, raised as `stateui:key`) and gets the page's language and mode when it is ready. Magnetic draws its editor, its sign-in page and its share-link pages this way.
- **A page can set its views' language and mode.** The host script reads `data-locale` and `data-mode` on the page's `body` (the address's `?locale=` and `?mode=` still win), and a panel mounted with `stateuiHost.mount` gets the same language and mode when it is ready. Magnetic sets them from each person's choice.
- **Fix: `ui_tree` with `rendered: true` lists the screen.** Without a `path` it listed only what is below `$.app` (the app node and its toasts), so an agent could not find the rows and cards of a screen to click. It now lists the app node and the screens the page draws (the screen asked for is opened first); the page root, which has no box, is left out. Test: `treeTool.test.ts`.
- **Every event reaches the server's logic.** With `@punyts/stateui-app` writing each event into state (`$.raised.<node path>.<event>`), the page syncs the `raised` branch and the guide's `logic` topic says so: a trigger on `$.raised.screens.home.children.save.press` runs on each press, with the event's data as the value, and `hover` only when the logic names it, at most every 250 ms. Test: `statenet.integration.test.ts` (two presses of a card run its rule twice; a hover writes nothing while no rule uses it, and runs the rule once one does).
- **Fix: a page always hears that its app was deleted.** When a deletion was slow, the bridge of the app could stop before the deletion told the pages, and they kept showing it. A bridge whose app part is gone now tells its pages `deleted` itself before it stops, and its statenet socket closes gracefully so that last message goes out. Test: `statenetBridge.test.ts`.
- **The guide's `logic` topic** says that every press of a button sets its `clicked` to `true`, so a trigger on that path runs on each press, in place of "a Save button sets a flag the machine watches". Test: `statenet.integration.test.ts` (a plain button with no `on` command, pressed three times in Chromium, runs the server rule on its `clicked` three times).
- **A press that sets a value it already holds runs the server's logic every time.** With `@punyts/state` hearing such a set, the change travels through the statenet to the app's authority like any other; `AppLogic` marks a person's change (`onApplied`) and a tool's write (`ui_state_set`) `explicit`, so the rules on that path fire each time, and a second `ui_state_set` of the same value fires them again. A shared dataset's fan-out is not explicit. Tests: `statenet.integration.test.ts` (three presses of a button that sets its `busy` to `false` fire the server rule three times).
- **Breaking: the server serves no HTTP.** It speaks MCP on stdio only and listens on no port. Its tools write each app's live state to a statenet (`--statenet`, `STATEUI_MCP_STATENET`, default `ws://127.0.0.1:4200/sync`), and the view page that shows the apps is static: the Vite dev server of `view/` locally (`npm run view`, http://127.0.0.1:5180/, the runtime frame on 5181 from the Vite plugin `@punyts/stateui-mcp/vite`), a CDN in production (`npm run view:build` writes `dist/view/`; `STATEUI_VIEW_BASE`, `STATEUI_VIEW_RUNTIME_URL` and `VITE_STATENET_URL` set where things are). `--view-url` (`STATEUI_MCP_VIEW_URL`, default http://127.0.0.1:5180/) is the page `ui_preview` names and the headless browser opens: `<view url>?app=<id>&statenet=<url>`. `npm run dev` starts the statenet and the view page together. Removed: MCP over streamable HTTP (`/mcp`, `McpHttpSessions`, `startHttpServer`'s `mcp` option and `McpEndpoint`), the options `--port`, `--runtime-port`, `--host` and `--runtime-dir` (passing one says what replaced it) and their `STATEUI_MCP_*` variables; `--stdio` is accepted and does nothing. `startServer` takes `statenetUrl`, `viewUrl` and `transport` (`'stdio'`, `'none'` or a transport) and returns `{ statenetUrl, viewUrl, services, views, viewOf, stop }`. **Upgrade:** start `npm run dev` (or a statenet that lets in your view page's origin, and the page), and register the server as a stdio command (README, "Register it in an MCP client").
- **New: `StatenetViews`** (`src/infrastructure/statenet/`): the server's side of the views in a statenet. It keeps the directory `stateui.apps` (`$.apps.<appId>`: name, namespace, revision, updatedAt) and bridges each app a page asks for (`stateui.open`) to its instance's namespace both ways: the authority's changes go to the statenet, a page's changes go to the authority as client changes (adjusted or refused ones are put back, and the pages get `rejected`, raised as `sync.rejected`), and the statenet is made equal to the authority on every reconnect. Documents, commands, reports, app events and file uploads, reads and releases ride the protocol's `emit` in envelopes of at most 600,000 characters (`src/domain/viewRelay.ts`), which the statenet relays. `StatenetLink`, `diffState` and `diffWrites` are exported.
- **The view in the page takes a channel** (`src/browser/viewChannel.ts`): `directChannel` for a page its own server serves (`startHttpServer`, `hostPage.ts`, still `/assets/host.js`) and `statenetChannel` for the view page. `host.ts` exports `LiveView` and `installHostApi` and no longer starts itself. The report and upload code moved into the channels; `takeViewReport` (`src/infrastructure/preview/viewReports.ts`) takes a report from either.
- **`startHttpServer` stays for embedders** (Magnetic): a statenet has no authentication to hand to signed-in browsers. `createServices` takes `viewPage` (the page of an app's view, when it is not `<origin>/apps/<id>`) and `Services` has `onPartChange`; `BrowserPreview` takes the page of an app instead of an origin.
- **Apps open from another computer on the network.** With `--host 0.0.0.0` the pages are plain HTTP on a
  network address, which is not a secure context, so `crypto.randomUUID` was missing and the host script stopped
  before making the frame. The host script, the statenet channel's file requests and the runtime bundle (through state-sync) now use
  `randomId()`.
- **`logicRunOrder` is exported** (from `@punyts/stateui-app/core`): the units of an app's logic in run order with the
  paths each reads and writes. Magnetic's State tab shows them beside each path.
- **An editor can work over the page (`window.stateuiHost`).** `inspect({ at: { x, y } } | { paths })` asks the app
  frame about its nodes (the runtime's `inspect` message) and resolves with the `inspected` answer, or undefined after
  2 s. Every change of the synced state is raised on `window` as `stateui:change` (`detail.path`, `detail.value`,
  `detail.origin`: `user` or `server`). `mount(element, { document, icons? })` puts a second runtime frame in
  `element`, driven by the page alone in `standalone` mode: it takes `write(writes)` and `command(...)`, raises its
  emits on `element` as `stateui:emit`, and never syncs. Magnetic draws its inspector with it.
- **A page can take keys and hear events.** A host page may name keys in `data-host-keys` (space-separated chords
  such as `mod+shift+e`). The host script sends them in `load`, and a key the runtime posts back is raised on
  `window` as the `stateui:key` event (`detail.key`). Every `emit` of the app is raised as `stateui:emit`
  (`detail.name`, `detail.payload`), so a page built from a StateUI app can act on its buttons. Magnetic uses both.
- **The showcase header saves the theme once** (fix): its theme and mode pickers both linked
  `$.data.preferences.current` and set it on change, which `SUI-ON-LINKED` now refuses. The set is gone; the link
  saves the choice.
- **A page can place the app frame.** The host script appends the frame to the element marked `data-app-frame`
  when the page has one, and to the body otherwise. Magnetic puts it in a frame on a canvas.
- **A json argument can carry a schema.** `JsonField.schema` gives the JSON Schema of the value when it has one shape.
  `ui_app_create` uses it for `themes` (`{ type: "array", items: { type: "string" } }`). Before, `themes` had no
  type, and Haiku 5.5 sent the list as a JSON string, which was refused.
- **Sharing an app with other people** (for M6 of `@punyts/magnetic`):
  - **Persona instances.** An instance is keyed by its persona too. `FileUiInstanceRepository` takes a persona
    (default `DEFAULT_PERSONA`), keeps its files under `personas/<persona>/` and locks per persona.
    `AuthorityInstanceStates.authority(app, persona)` runs one authority per persona. When the default instance
    restarts over a changed definition, the other personas' instances of that app restart too. Stopping an app stops
    them all. `InstanceViews.namespace` and `authority` take the persona. `isPersonaName` checks a name.
  - **Tenants of other people.** `HttpTenant` takes `persona` (whose instance the views sync with) and `access`
    (`owner`, `use` or `view`). `use` and `view` may not upload or release the app's files. A `view` socket has
    each change rejected (`ack` `rejected`) and its events dropped.
  - **Revoked apps.** The tenant function may answer `{ revoked: { message, namespace, name } }`. The app's page then
    carries `data-revoked`, and the host script deletes what the browser keeps under the namespace. The socket opens,
    sends the sync error `revoked` and closes with 1008. `retain`'s close function takes `revoked`, so a view that
    is open is sent the same error before it closes. The host script answers it as it does a deleted app.
  - **`copyAppParts(from, to, appId, { name? })`** copies an app and every part it reaches into another owner's parts,
    as a remix does. A part the target already has with the same body is reused. One whose name the target uses
    otherwise is renamed (`-2`), and the bodies that name it are rewritten. No state and no uploaded files are
    copied.
  - `createServices` returns `parts`. The package exports `appNamespace`, `DEFAULT_PERSONA`, `isPersonaName`,
    `copyAppParts` and `RevokedApp`.
  - Tests: `copyAppParts.test.ts` and `instanceStates.test.ts` (instances of other personas).
- **The agent's instructions and tool types for an embedding server** (for `@punyts/magnetic`, which runs its own agent over `createStateUiTools`): the package exports `buildServerInstructions` (the text MCP clients get as the server's `instructions`) and the types `UiToolDefinition` and `ToolOutcome`; and `hostPageCsp` and `requestHostName`, so its editor page can hold an app frame as `/apps/<id>` does.
- **One browser endpoint for many owners** (for `@punyts/magnetic`): `startHttpServer` takes `tenant` in place of `useCases`, `hub`, `liveViews` and `instances`: either one `HttpTenant` (a local server, as `startServer` passes) or a function that finds the tenant of each request, or refuses it (`{ refuse: 401 | 403 | 404, location? }`; a page request with a `location` is redirected there, such as to a sign-in page). Every route and the view socket go through it, so an app id of another owner is not found. A tenant's `retain(close)` is told when a view socket opens, with a function that closes it (1008 and a reason), and returns the function called when it closes. `mcp` is optional (`/mcp` is not found without it), `routes` adds the embedding server's routes before the endpoint's own, and `socketMessagesPerSecond` closes a view socket that sends more text frames than that (with a burst of twice as many; 1008 `Too many messages`). The package exports `startHttpServer`, `HttpError`, `installShowcase`, `loadHostScript`, `loadRuntimeBundle`, `loadChunk3d`, `loadCatalogFile`, `BrowserPreview`, `escapeHtml`, `PAGE_CSS`, `COMMON_HEADERS`, `isSameOrigin` and `LOCAL_OWNER_ID` for it.
- **Logic other people wrote**: `createServices` takes `agentAnswers` (default true): false makes a `call` with no procedure and an effect with no function fail at once, as on a server where no agent answers them, instead of waiting for `ui_call_answer` or `ui_effect_answer`. `logicLimits.timerRunsPerSecond` bounds the `after` and `debounce` timers that may fire in any one second per instance: one more stops the instance's logic until its document changes, with a `logic.failed` of kind `chain` named `timers`. Test in `AppLogic.test.ts` (a machine that flips every 10 ms stops after the limit and reports once).
- **A stale runtime bundle stops the start**: `startServer` compares the `components` of the runtime bundle's manifest with the component catalog and, when the bundle lacks some, stops with their names and "npm run build:runtime-bundle" in `@punyts/stateui-app`. Before, the server started and the preview drew those components as `SUI-NODE-UNKNOWN`. A manifest without the list (an older build) is not checked. Test: `src/infrastructure/http/runtimeBundle.test.ts`.
- **Compute units and effects for the agent** (L3.6 of the logic epic 3): `ui_logic_write` writes `computes.<name>` and `effects.<name>` beside machines, rules and tables. `ui_tree` with `logic: true` shows a compute unit (`compute tax runs pricing.tax inputs amount → tax …`) and an effect with its request, records, window and cache, and a line with its status from state (`status ready, total 120, token abc (at …)`). In Full mode an effect whose function the server does not have is asked of the agent (`AppEffects`, at most 100 waiting per app): a `logic.effect` event `{ id, name, token, request }` in `ui_events_read`, answered with the new tool `ui_effect_answer` (`records`, `first`, `total`, `value`, or `error`); a newer request drops the older one, whose id is then `not-waiting`. `ui_logic_trace` returns `effects` (each effect's token, whether a call is running and its cache size). The guide has a new topic `effects` (the three tiers, computes, the request-token pattern, records by key and the window); the `logic` topic points to it. `EXPECTED_TOOLS` has 37 names. Tests: `AppEffects.test.ts`, `AppLogic.test.ts` (an effect the agent answers), `formatLogic.test.ts`.
- **Logic functions on the app server** (follows L3.4 and L3.5 of the logic epic 3 in `@punyts/stateui-app`): `startServer` (and `createServices`) take `logicFunctions` (`LogicFunctions`: `compute`, `expressions`, `effects`), the same module a browser host passes to `mountApp`. Full-mode logic (`AppLogic`) runs compute units and effects with them on the authority, so the API keys an effect needs stay on the server; an effect whose `records.into` is a `$.server` map keeps its records there, and the views get only the window and the status. Test in `AppLogic.test.ts`.
- **Lookup tables** (follows L3.2 and L3.3 of the logic epic 3 in `@punyts/stateui-app`, breaking): `ui_logic_write` takes tables as `{ inputs, outputs, rows }` (rows of input conditions and output values, or `{ from }` a data map) and its validation now reports `SUI-LOGIC-GAP`, `SUI-LOGIC-UNREACHABLE`, `SUI-LOGIC-SIZE` and `SUI-LOGIC-CYCLE`. `ui_tree` with `logic: true` shows a table's inputs with their values (`country (NL, *)`, `total (breaks 50)`, `keys of …`), where its rows come from, its outputs and one line per row (`country NL, total >=50 → fee 0`). The guide has a new topic `tables`; the `logic` topic points to it and is now read before a machine or rule.
- **An app is its screens (breaking)**: an app part no longer has a `shell`. It has an app node, `app: { "component": "app" }` (its `layout` places the screens, `_title` is the document title, `toasts` and `on` are app-wide), and its screens, each a layout and components; there is no outlet and no `page`. `ui_app_create` takes `app?` and `home?` (the first screen's root: a node tree or `{ pattern, params? }`, a bare `panel` when left out) instead of `shell`; `ui_app_configure` sets `app._title` with the title. `ui_nodes_write` and `ui_locale_write` take `screen: "app"` for the app node (`APP_TREE`), and a screen may not be named `app`. Patterns have one kind, `screen` (`ui_pattern_write`, `ui_patterns_search`). `ui_tree` draws the app node with each screen below it under its name. The `SUI-VIEWPORT-NARROW` warning is gone with the shell grid it checked. The guide says a header or menu shared by several screens is one composed component (`ui_composed_write`) placed in each screen.
- **Showcase rebuilt for screens**: every screen of `component-showcase` is a `region` panel holding two new owner components, `showcaseHeader` (north: the title and the theme preset and light or dark switches) and `showcaseMenu` (west: a `nav` with `collapseBelow: md`, so a phone gets a menu button), around its content; the app node holds the toasts. The switches show `$.data.preferences.current` (a new dataset) and write it together with the active theme, so every screen's header shows the same choice. The `page` and `outlet` examples are gone and `settingsPage` is `settingsPanel`; `app` is excluded, as the showcase itself runs in one. `.gitignore` now ignores only the top-level `/data` and `/data-*` folders, so `showcase/parts/data/` (the showcase datasets) is committed; it was ignored before.
- **Theme choice kept in the instance**: the live view of an owner app syncs `$.theme.active` (the theme of `uses.themes` and the overlay of each kind the user picked) with the persona's instance, as the owner-tree design has it (O1.13: the persona's choice is run-time state in the instance). Before, it stayed in the view, so a reload, a preview or a screenshot reopened the first theme while the controls that switched it, whose values are synced, still showed the user's pick, and pressing the shown choice changed nothing (the showcase's theme switch looked broken). Another view's pick arrives as writes to `$.theme.active`, the theme first. An overlay the server applies to one view (the `mode` of `ui_screenshot`, `?mode=`) stays in that view. `ui_state_get` shows `theme: { active }` once there is a choice.
- **Theme switches agree with the theme on load**: when an instance loads, each control whose `on.change` sets `$.theme.active.<kind>` from its `.value` shows the theme the page shows. An instance saved before the theme choice was kept, with the user's pick only in the control, takes its theme from the control; a control that disagrees with the kept theme is set to it, and one that names a theme the app no longer has goes back to its starting value.
- **Showcase without warnings**: rebuilt for the `playful` preset fix of `@punyts/stateui-components`, and its integration test now fails on any problem a preview reports, warnings included, so a contrast note of a library preset shows up as a test failure.
- **Showcase rebuilt** for the `clean` preset fix of `@punyts/stateui-components` (`color.data.categorical.7` in its light overlay); the calendar heading fix needs no change to the showcase parts.
- **Component showcase**: the server ships an app, `component-showcase`, with a live example of every component of the library (97 now, none excluded): a side-menu shell with a theme preset switcher and a light and dark switch, a home screen with the components per category, and one screen per catalog category, each component in a card with its name and catalog summary. The examples read small sample datasets (people, sales, tasks, events, folders, messages); the graphics screen draws every 2D shape and every 3D node, the `model` from the MIT fixture `box.glb` of `@punyts/stateui-3d` (`showcase/files/`). The parts are generated by `scripts/buildShowcase.mjs` (`npm run showcase:build`) from `showcase/examples/` and the catalog, with fixed ids, revisions and dates, and committed in `showcase/parts/`, which the package now ships. `installShowcase` (`src/config/showcase.ts`) copies them, with `names.json` and the app's file, onto a data directory that holds no parts (an old app's `app.json` counts as parts) and logs one line; it never overwrites. `startServer` runs it when its new option `showcase` is true (default false); the CLI sets it unless `--no-showcase` or `STATEUI_MCP_SHOWCASE=off` (`false`, `no`, `0`). Tests: `test/showcase.test.ts` (the committed parts match a fresh build, every catalog component has a card on its category's screen and the exclusion list gives reasons, the installed app validates with no errors, an empty, missing, non-empty, legacy and already-seeded directory, the server option on and off), `test/showcase.integration.test.ts` (each screen previews with no runtime error, no `logic.failed` event and a page screenshot; skipped without Chromium) and the options tests.
- **Guide measurement and docs** (K1.5 of the guide-tool epic): the tool-call log records `ui_guide` calls like any other and, once per session when the client has initialized, a line `{ at, instructionsChars }` with the length of the served instructions (`InstructionsEntry` on the `ToolCallLog` port; the text is never written). `scripts/summarizeToolLog.mjs` counts `ui_guide` answers with the catalog tokens and prints per build the tokens read (instructions plus catalog plus guide), the instructions tokens and the guide tokens apart (`GUIDE_TOOL`; the summary gains `tokensRead`, `instructionsTokens` and `guideTokens`). `test/measurement/requests.md` gains a fourth request, the floor plan (`drawing` in the scripts): a drawing with linked colours, pressable rooms and a drawn gauge, with an 11-item checklist; the reviewer may no longer call `ui_pattern_write`. The runs are in `test/measurement/k1.5-results.md`: checklist medians held (store 11, finance 10, booking 9, floor plan 10 of 11), tokens read fell for booking only, because 11 of 12 builds also read the topic `start`, which repeats the instructions. The README documents the guide's topics, the `start` fallback and the `guide` field of errors.
- **Error topics** (K1.3 of the guide-tool epic): an error body names the `ui_guide` topic that explains it. `guide.ts` gains the map from error code to topic: `TOOL_CODE_TOPICS` (16 tool codes of `fail()`, such as `conflict` to `revisions` and `missing-path` to `paths`), `VALIDATION_PREFIX_TOPICS` (17 prefixes of the catalog's validation codes, a family of `ERROR_PREFIXES` or a longer part of one, such as `SUI-LOGIC` to `logic`, `SUI-USES-NEEDS` to `modules` and `SUI-STATE-PAINT` to `drawing`) and `guideFor(code)` (a tool code by name, a validation code by its longest prefix, `undefined` when none fits; `SUI-LOGIC` covers `SUI-LOGIC-PATH`, not `SUI-LOGICAL`). `fail()` in `toolKit.ts` adds `guide: '<topic>'` to the body when its code is mapped, and guides the entries of `errors` and `warnings` in its details; the new `withGuides(entries)` does the same for the `errors` and `warnings` of the validation answers that succeed (`ui_validate`, the warnings of `ui_nodes_write`, `ui_locale_write`, `ui_logic_write`, `ui_model_write`, `ui_theme_create`, `ui_theme_write`, `ui_app_create`, `ui_app_configure` and `ui_screen_create`; for the warnings of a part write, the `errors` of each app it reaches). Messages and unmapped bodies are unchanged; runtime errors (`ui_preview`, `ui_interact`, `ui_state_get`) get no `guide`. New `errorGuide.test.ts`: every mapped topic is in the table, every mapped prefix lies in a catalog family and covers a catalog code, a mapped failure and validation entry carry the field and an unmapped one does not.
- **Guide tool** (K1.1 of the guide-tool epic): new `src/infrastructure/mcp/guide.ts` holds the topic table `GUIDE_TOPICS` (`{ name, when, text, alwaysOn }`; `text` takes a `GuideContext` of the catalog's category index and preset names; also `GUIDE_TOPIC_NAMES`, `guideTopic`, `guideText`, `MAX_TOPIC_CHARS` = 2,000). The instruction texts moved there from `instructions.ts`, which now builds `buildServerInstructions` from the table (an always-on topic in full, any other as the line "Before <when>, read ui_guide topic <name>."; a new optional third argument takes another table); every topic is always on for now, and the built instructions are byte-identical to before for every input. Sixteen topics: `start` and `sections` (the build steps, split after step 5 to stay under the cap, with the presets and the category index in `sections`), `parts`, `paths`, `revisions`, `keys` (icon and token names, integer-like keys, a set through a missing parent, resolved values), `modules`, `logic`, `live-view`, `files`, `drawing`, `paint-field`, `scene3d`, `scene3d-models` and `scene3d-behavior` (the 3D section split in three, 3,828 characters in one), `safety`. `searchWorkflowSection`, `graphicsSection`, `paintFieldSection` and `scene3dSection` stay exported and now return the topic texts. New tool `ui_guide` (`guideTools.ts`, read-only, description starting with `Guide:` and listing the topic names): `{}` answers `{ topics: [{ name, when }] }`, `{ topic }` answers `{ topic, text }`, an unknown topic fails with the new tool error code `unknown-topic` and `topics` in its details. `EXPECTED_TOOLS` has 36 names; the prefix test skips `ui_guide` by name.
- **Graphics guidance in topics** (K1.4 of the guide-tool epic): the drawing, paint-field and 3D guidance of G1.11, G2.11 and G3.11 is read through `ui_guide` (topics `drawing`, `paint-field`, `scene3d`, `scene3d-models`, `scene3d-behavior`); the instructions keep one pointer line per topic (made so by K1.2) and the graphics category stays in the category index. A test of the served instructions checks each graphics topic is a pointer and not given in full; the release 1A acceptance test reads the topic `drawing` with `ui_guide`.
- **Short instructions** (K1.2 of the guide-tool epic): the server instructions hold only what every build needs and point to the rest. With the library catalog (nine categories) and its four presets, the catalog and presets of the measurement runs, they are 5,157 characters, down from 15,669 (33%); `test/toolSet.test.ts` records 15,669 and fails once they grow past half of it. `buildServerInstructions` gives the opening line, then a new second paragraph on `ui_guide` (`GUIDE_INTRO`, exported: what it is, that its description lists the topics, read a topic before the step it names, and that the topic `start` repeats the text), then the always-on topics in full (`start`, `sections` and `keys`: the build steps with the category index and presets, and the rules that cost a failed call), then one line per other topic as a block at the end, "Before <when>, read ui_guide topic <name>." (new export `pointerLine`). All other topics, `parts`, `paths`, `revisions`, `modules`, `logic`, `live-view`, `files`, `safety` and the graphics topics `drawing`, `paint-field`, `scene3d`, `scene3d-models` and `scene3d-behavior`, are now `alwaysOn: false`: the graphics ones had to be pointers too, as their 6,236 characters alone would have kept the text over half. No topic is renamed or merged and every rule is still in exactly one topic. `CONTINUES` keeps only `sections`. `ui_guide` with the topic `start` answers the whole server instructions (new export `GUIDE_FALLBACK_TOPIC` in `guideTools.ts`), the fallback for a client that does not show them; it is the one answer over the 2,000-character cap, and the server test exempts it by name (its table text, build steps 1 to 5, stays under the cap). `START_HERE` names `ui_guide` once (the topic `start` when the instructions are not shown). Tests: the second paragraph, the always-on rules, the pointer block in table order, each topic in full or as a pointer but never both, the size cap, `start` answering the served instructions, and `START_HERE` naming `ui_guide` once; the graphics section tests now check pointer lines, and the drawing acceptance test of `test/browser.integration.test.ts` reads the topic `drawing` with `ui_guide` beside the instructions' pointer line.
- **3D, release 3B: kit instructions and documentation, second pass** (G3.11 of the graphics epic 3): `scene3dSection()` is reorganised into a header and one bullet per topic, in the order a scene is built: `_title`, `_fallback` and the 16-scene warning; the node values; the default camera, `environment` and `controls`; model files; texture files (`material.map`); `repeat3d`; press and hover with `ui_tree` and `ui_interact`; `label3d`; motion (`transition`, `animate`, model clips); the `ui_screenshot` check, which now says it waits for textures and transitions too and not for a playing `animate` or clip. The merged lines (16 contexts with the screenshot, models with textures, the camera with the node values) are split, so the section is 11 lines (its cap in `instructions.test.ts` goes from 10 to 11, with the reason; the drawing section has 12), and its doc comment no longer says the second pass adds `label3d`. A new test pins the topic order. The README's instructions and 3D paragraphs describe releases 3A and 3B (no "`material.map` is not drawn yet" or "joins with release 3B"), name `repeat3d` and `material.map` files, and say the screenshot waits for textures and transitions.
- **`label3d` in the kit instructions** (G3.6b of the graphics epic 3): `scene3dSection()` names `label3d` among the nodes that draw and gains a line on it (plain `_text` in the page font, facing the camera, `fontSize` in scene units, 0.3 by default, the theme text colour by default, an empty text draws nothing); to stay at ten lines the 16-contexts and screenshot lines are merged. `instructions.test.ts` no longer lists `label3d` as not built and checks the new line; `StateUiComponentCatalog.test.ts` counts 20 graphics components and finds `label3d`.
- **`animate` and model clips in the kit instructions** (G3.9b of the graphics epic 3): `scene3dSection()` says, in its transition line (still ten lines), that `animate` (`spin`, `bob`, `pulse`) plays on a 3D node and a model plays its GLB clip named by `animation` while `playing` is true, that neither writes state, that an unknown clip is `SUI-RUN-3D` naming the file's clips, and that neither plays with reduced motion. The test that `animate` was not named is replaced by one for the new text.
- **Press and hover on 3D nodes** (G3.8 of the graphics epic 3): no tool change; a 3D node with `interactive: true` has a proxy button like a 2D shape's, so `ui_tree` with `rendered: true` lists it and `ui_interact` acts on its path. `scene3dSection()` gains a line (10 of its 10 lines): an interactive 3D node with a `_label` runs its `on` entries on press (a click, not a camera drag) and hover (once on entry), a `repeat3d` copy with `$row`, and the agent tools list and act on those paths, a drag turning the camera of a scene with controls; `press` and `hover` leave the words the section must not name. Tests: `instructions.test.ts`, and a describe in `test/browser.integration.test.ts` (validates, `ui_tree` rendered lists the interactive mesh and not the other, `ui_interact click` sets a state value, hover, focus and Enter press it, a mesh that is not interactive is refused, a drag orbits the camera and raises no press). The README says the same.
- **Textures from files in the kit instructions** (G3.7c of the graphics epic 3): `scene3dSection()` no longer says `material.map` is not drawn: a mesh's material lists `map`, the reference of an uploaded png, jpeg, gif or webp image wrapped around the mesh and tinted by its colour; another type is `SUI-STATE-INVALID`, a file that cannot be read `SUI-RUN-FILE` with the colour drawn. No new line (the section stays at 9 of its 10 lines); `instructions.test.ts` changes with it.
- **`repeat3d` in the kit instructions** (G3.6 of the graphics epic 3): `scene3dSection()` names `repeat3d` among the nodes that draw and gains a line: its row (one `mesh`) is drawn once per record as one instanced mesh, linked like a list row (`$row`), each record with its own position, rotation, scale, visible and `material.color`, the rest shared (`SUI-RUN-DRAW` when records differ there), at most 20,000 records (`SUI-RUN-CAP`), and an app's data is at most 512 KiB. `repeat3d` leaves the list of words the section must not name; a test checks the new line. The graphics category of the catalog now has 19 components (`StateUiComponentCatalog.test.ts`, and a search for "draw one 3D mesh per record" finds `repeat3d`). The README says the same.
- **Transition in 3D** (G3.9 of the graphics epic 3): `scene3dSection()` gains a line saying a 3D node with `transition` eases position, rotation, scale, material colour and opacity, a light's intensity and a camera's position and target, jumps with reduced motion, and that `ui_screenshot` waits for it; `transition` leaves the list of words the section must not name. The README says the same.
- **3D, release 3A: kit instructions and documentation, first pass** (G3.11 of the graphics epic 3): the server instructions gain `scene3dSection()` (exported from `src/infrastructure/mcp/instructions.ts`, after the painting section, seven lines): `scene3d` and the nodes release 3A draws (`camera`, `light`, `mesh`, `model`, `group3d`; not `repeat3d`, `label3d`, `press`, `hover`, `transition` or `animate`), that a scene needs `_title` and `_fallback`, the vectors, geometry, material and environment, that `model.src` is the file reference of an uploaded GLB of at most 10 MiB and which models are refused (`SUI-RUN-3D`, `SUI-RUN-FILE`), that `material.map` is not drawn yet, that `controls` write the camera's `position` and `target` once on release, the 16-scene warning, and that `ui_screenshot` waits for the scene and its models. Tests in `instructions.test.ts` (the facts, at most ten lines, only registered tools, the place in the instructions). The README names the section and has a 3D paragraph beside the drawings one. The version stays 0.1.0.
- **`model` from a GLB file** (G3.7b of the graphics epic 3): no server change. `test/browser.integration.test.ts` uploads the fixture `box.glb` of `@punyts/stateui-3d` through `POST /apps/:id/files`, writes a `scene3d` with a `model` whose `src` is that file, and checks the screenshot shows its embedded texture under the frame policy.
- **Headless 3D: WebGL, readiness and `ui_screenshot`** (G3.10 of the graphics epic 3, release 3A): `BrowserPreview.launch()` still starts Chromium with no arguments: G3.1 found that headless Chromium 149 draws WebGL2 on SwiftShader as it is, so no constant is added and `isInstalled()` and the `BrowserUnavailableError` text are unchanged. `ui_screenshot` (and a `fullPage` growth) now waits for the drawings, settles, and waits once more (`waitSettled`): a scene that loses its WebGL context while the page settles (Chromium loses the contexts made early in the first page after it starts, and restores them about a second later) is `pending` until its redraw, so the capture never shows a broken canvas. New test-only option `browserArgs` (`startServer`, `createServices`, the third `BrowserPreview` argument; the `httpHarness` `extra`) passes extra Chromium arguments, such as `--disable-3d-apis` for a browser without WebGL. Tests in `test/browser.integration.test.ts`: the release 3A scene (`_title`, a light, a red `mesh`, `controls: "orbit"`) validates and its `ui_screenshot`, the first page of the server's newly started browser, has the lit red within 12 per channel and nothing pending; a page capture shows the canvas (the context has `preserveDrawingBuffer: false`); a `mode: "dark"` capture recolours the background token (fails until G3.5b re-reads tokens on a theme switch); the first page after a fresh launch keeps the scene pending from each context loss to the redraw after the restore; an app with no scene never requests the workspace's built chunk; a browser with `--disable-3d-apis` shows `_fallback` and the capture returns at once; WebGL2 exists in Chromium launched as the preview launches it; timings of the first frame and the screenshot calls are logged. `test/chunk3d.integration.test.ts`: a fake chunk that loses and restores its context after the first frame makes `ui_screenshot` wait for the frame after the restore, and one that never draws gives `scenes: "pending"` with the scene's path.
- **Loading the 3D chunk** (G3.3 of the graphics epic 3, release 3A): `loadChunk3d` and `resolveChunk3dDir` in `src/infrastructure/http/runtimeBundle.ts` read `@punyts/stateui-3d/runtime-chunk/manifest.json` when that optional dependency is installed (a folder without a manifest means no chunk; a manifest without a valid hash throws at start). `startServer` takes `chunk3dDir` (for tests; default the installed package) and the runtime origin serves `GET /runtime/<chunk hash>.js` with the runtime script's immutable `Cache-Control`. `appPage` writes `data-chunk-3d` beside `data-runtime-url` (`AppPageOptions.chunk3d`), and the host page adds `chunks: { "3d": hash }` to the `load` it sends. A server without the chunk starts normally and sends no `chunks`. The frame policy is unchanged. Tests: `test/http.test.ts` (the route, the page attribute, a server without a chunk, `runtimeCsp`), `test/chunk3d.integration.test.ts` (an app with no scene requests only the runtime page, stylesheet and script; `ui-load-3d` in the frame loads a fake chunk once with no policy violation).
- **3D components in the catalog** (G3.4 of the graphics epic 3, release 3A): no server change. The component library now ships `scene3d` and the 3D nodes `camera`, `light`, `mesh`, `model` and `group3d` (category `graphics`, 18 members now), so `ui_component_get` and `ui_components_search` answer for them; `test/tools.test.ts` and `StateUiComponentCatalog.test.ts` check it. The kit instructions do not name them yet (G3.11, once the renderer draws).
- **GLB acceptance in the file store** (G3.7 of the graphics epic 3, release 3A): `model/gltf-binary` joins `ALLOWED_FILE_TYPES` (12 types; new export `GLB_TYPE`). `detectMagicType(head, size?)` takes the size of the whole file as a second argument (`UploadFile` passes `saved.size`; it defaults to the head's length) and recognises a GLB by the `glTF` magic number, version 2 and a header length equal to the size. `detectBodyType` refuses `.glb` and `.gltf` names and bytes that start with `glTF`, so a `.gltf`, a truncated GLB, a wrong version or length and HTML renamed `.glb` are `415 unsupported_type` and nothing is stored (a text file that starts with `glTF` is refused too). `TEXT_READABLE_TYPES` is unchanged, so `ui_file_read` answers a GLB with its reference and `text: null`. The live view's host (`src/browser/host.ts`) imports `ALLOWED_FILE_TYPES` from `src/domain/UiFile.ts` in place of its own copy; `tsconfig.browser.json` has `rootDir: "src"` for that import. The README notes what the shared 10 MiB limit means for models. Tests: `src/domain/UiFile.test.ts`, `test/glbUpload.test.ts`.
- **`drawImage` through the agent tools** (G1.9b of the graphics epic 1): the instructions' drawing section (`graphicsSection`) gains one line: `drawImage` `src` is a `data:` URL of a png, jpeg, gif or webp picture or the reference `{ id, name, size, type }` of such a stored file (an SVG is refused), `width` and `height` size its box, `fit` places the picture, and a file that cannot be read is `SUI-RUN-FILE`. `test/browser.integration.test.ts` uploads a PNG (green and blue halves) to the app's files, writes an SVG and a canvas drawing whose `drawImage` points at it with `ui_nodes_write`, and checks that `ui_validate` passes and each `ui_screenshot` shows both halves' colours. No server code changed. Tests: `src/infrastructure/mcp/instructions.test.ts`, `test/browser.integration.test.ts`.
- **Graphics documentation, second pass** (G1.11 of the graphics epic 1, release 1B): the README's drawings paragraph names where a drag offset is read (`dragTargetOf`, `src/infrastructure/preview/dragTarget.ts`), that a shape that is not `interactive` and `draggable` is refused before the mouse goes down, and that a drag writes once on release (the shape's `x` and `y`, or a `drawRepeat` copy's record). The live view's file-read example is a `paintField` background image (`drawImage` is not built yet). Documentation only.
- **`chart` on canvas through the agent tools** (G2.3 of the graphics epic 2): `test/browser.integration.test.ts` gains a canvas `chart` (two bars, `renderer: "canvas"`) whose `ui_screenshot` waits for `ui-chart[data-render="ready"]`, is not blank and has the first series' token colour at the centre of a known bar (read from the bar's proxy, within 2 per channel); helper `readPixelAt`. No source change: `ui_screenshot` already waits for `data-render`.
- **`drag` on shapes** (G1.10b of the graphics epic 1): `ui_interact` `drag` takes as `value` either the state path of a drop target, as before, or an offset `+dx,+dy` in page pixels (signed whole numbers, a sign optional, spaces around the comma allowed): the mouse goes down at the middle of the node's box and moves by the offset in 12 steps. The parsing is `dragTargetOf` in the new `src/infrastructure/preview/dragTarget.ts` (with `DRAG_OFFSET_FORM`, `formatDragOffset`): a value that starts with a sign, a digit or a comma is an offset, and one that is not a whole offset is refused up front by `ui_interact` (`invalid-argument`, `argument: "actions.<i>.value"`, `form: "+dx,+dy"`, before the page is opened) and by `BrowserPreview` as an `InteractionError`, both showing the accepted form. An offset that would end off the screen is refused. `drag` joins `SHAPE_ACTIONS`. A drag of a shape that is not draggable is refused before the mouse goes down, so nothing moves or is written, and the error (`notDraggableError` in `shapeTargets.ts`) says a shape drags with `interactive: true` and `draggable`: an SVG shape is draggable when it carries `data-draggable` (`DRAGGABLE_ATTRIBUTE`), a canvas shape when the canvas shows the `move` cursor with the mouse on its proxy's box (a canvas drag is pressed on the canvas beneath the proxy, which takes no pointer events). This check runs for a drag onto a path too. The tool description and the server instructions' drawing section say `draggable` works only with `interactive: true` and that `ui_interact` drags a shape by `+dx,+dy`. Tests: `dragTarget.test.ts`, `shapeTargets.test.ts`, `instructions.test.ts`, `tools.test.ts` (the up-front check), and `test/browser.integration.test.ts`: an SVG rect dragged by `+40,+20` writes its linked dataset record once (counted by an app rule that increments on each write of `x`), a `drawRepeat` copy dragged by `+0,+30` changes its own record only, a non-draggable shape on SVG and on canvas is refused and nothing is written or pressed, a canvas rect is dragged by offset, and `ui_interact` `click` presses a canvas shape through its proxy.
- **`paintField` documentation** (G2.11 of the graphics epic 2, release 2B; the G2.5a gate is closed): the server instructions gain `paintFieldSection()` (exported from `src/infrastructure/mcp/instructions.ts`, after the drawing section): two lines saying `paintField` (category `forms`) saves itself as a PNG whose file reference is its value, that a form waits for the save, and that a form that must work without a pointer adds a `textField` for a typed signature. The README says so beside the drawing section. Tests in `instructions.test.ts`.
- **Graphics documentation, first pass** (G1.11 of the graphics epic 1, release 1A): the README says how the tools work on a drawing (write, validate, screenshot, `ui_tree` with `rendered: true`, `ui_interact` on a shape path) and points to the component library's README for the shapes.
- **`paintField` saving** (G2.8 of the graphics epic 2): the live view's host holds a runtime `fileRelease` back until its sync client has no change waiting for the authority's ack (`createReleaseGate` in `src/browser/fileRelease.ts`, `RELEASE_SETTLE_MS` 5 s at most; at once when not online), so a release that follows the write letting go of the file is not answered `409` because the server's live state still held it. Tests: the gate in `test/hostFileRelease.test.ts`; in `test/browser.integration.test.ts` a `paintField` in a live page is painted with the mouse, saves after the pause, and the stored file read back with `GET /apps/:appId/files/:fileId` is a 200 by 100 PNG named `Signature.png` with the painted pixel; ten saves leave one PNG (counted with `FileUiFileRepository.list`), and that file is still served after the 24-hour grace period has passed and another upload has run the sweep (the gate check).
- **Agent tooling for shapes** (G1.10 of the graphics epic 1): `BrowserPreview.elementAt` falls back to the element whose `data-shape-path` is the path (searching shadow roots; a clip shape in `defs` is not it) when no `ui-*` element has that scope, and `rendered()` lists the interactive shapes at or below a path (`[data-shape-path][role="button"]` and canvas proxy `button[data-shape-path]`, component from `data-shape-kind`, `…rows.<recordKey>` copies included), so `ui_tree` `rendered: true` shows them. `ui_interact` on a shape: `click` is a real pointer click on an SVG shape and `element.click()` on a canvas proxy (`pointer-events: none`), `hover` moves the mouse to the middle of its box, `focus` focuses it, `press` and `key` with its path focus it and press the key; `fill`, `select` and `choose` are an `InteractionError` naming the actions a shape takes (`click, press, hover, focus, key`). `key` with a path that is not a shape keeps pressing on whatever has focus, but a path that names nothing is now the usual "Nothing is rendered at …" error. `screenshot`, `rendered` and `interact` wait (up to `RENDER_TIMEOUT_MS`) for every `[data-render="pending"]` in the runtime frame after `waitRendered` and before `settle`; in `screenshot` after the viewport resize and the `mode` message, and again after each full-page growth. A drawing still pending is named in the result: `ui_screenshot` and `ui_interact` add `scenes: "pending"` and `pending` (state paths), and the capture is still taken. The path logic is in the new `src/infrastructure/preview/shapeTargets.ts` (`shapeSelector`, `isAtOrBelow`, `shapeActionError`, `INTERACTIVE_SHAPE_SELECTOR`) with `renderedUnder` in `BrowserPreview.ts`, tested in `shapeTargets.test.ts`. The server instructions gain `graphicsSection()` (its own function, for a later move into a guide topic): the shape vocabulary and rules in about ten lines. `test/browser.integration.test.ts` has the release 1A scenario: a drawing written with `ui_nodes_write` (a token-filled rect, a circle whose `<-cx` links a dataset value and whose press sets a state value, a `drawText`) validates, its screenshot has the token colour at the centre, `ui_tree` rendered lists the circle, `ui_interact` click, hover, focus and press reach it, a dataset write moves it in the next screenshot, and a `mode: "dark"` capture differs at the centre.
- **Child reorder reaches the preview** (bug fix): a `ui_nodes_write` `move` that only reorders a container's children (or a child added between two others) now shows in the open live view. The host compared documents ignoring key order, so a reorder was "no change", and a write of the container whole would not help either: the runtime store merges a value into the old one and keeps the old key order. `planDocumentUpdate` now counts key order in every record that is not a node (a node's own property order still means nothing): the children from the first one out of place on are removed and written again in the new order (the runtime appends a new key, and the keyed repeat follows), and a lifted node write keeps the removal of its own path before it. A reorder inside a node that is itself written whole (its component changes too) is a full load. The synced-state diffs (`$.data`, the articulation) still ignore key order. The document diff (`planDocumentUpdate`, `diffComplete`, `deepEqual` and helpers) moved from `host.ts` to `src/browser/documentUpdate.ts`, bundled into the host. Tests: `test/hostDocumentUpdate.test.ts`, and a `browser.integration.test.ts` case that moves a child before its first sibling and checks the rendered order.
- **File release** (G2.5 of the graphics epic 2): `DELETE /apps/:appId/files/:fileId` (same host and same-origin checks as every non-GET route; both ids must be UUIDs, else `400`) runs the new use case `ReleaseFile` (`src/application/use-cases/ReleaseFile.ts`, `useCases.releaseFile`): `204` when it removed the file's row and bytes, `409 referenced` when the app part's definition or its instance's live state still holds the id, `404` for a file the app does not have (never stored, released or swept before, or another app's). "Referenced" is `isFileReferenced` over the app part (`UiPartRepository.findById`) and `InstanceStates.state`, the read and the definition `SweepAppFiles` uses, so a release never removes a file live state holds. The check and the removal of the row run under the per-app files lock through the new `UiFileRepository.deleteUnlessReferenced(appId, fileId, isReferenced)` (outcome `ReleaseUiFileOutcome`: `deleted`, `referenced`, `not-found`). The live view's host answers the runtime's new `fileRelease` with that request and posts `fileReleased`: `204`, `404` and `409` are `ok: true`, a network failure `offline`, any other status `internal`, and a non-UUID id `ok: true` without a request (`src/browser/fileRelease.ts`, `releaseStoredFile`). Tests: `ReleaseFile.test.ts`, `storage.test.ts`, `http.test.ts` (statuses, idempotence, another app, host and origin checks), `fileSweep.test.ts` (a file a running view holds answers `409` and is released once the view lets go), `hostFileRelease.test.ts`.
- **File reads into the frame** (G1.9 of the graphics epic 1): the live view's host answers the runtime's new `fileRead` (`requestId`, `id`): it checks the id is a UUID (else `not_found` without a request), fetches `GET /apps/:appId/files/:fileId` from the page's own origin (`connect-src 'self'`) and posts `fileData` with the reference (the requested id, the `Content-Disposition` name, the bare `Content-Type` and the byte count) and the bytes in the transfer list, or a code: 404 `not_found`, 401 and 403 `unauthorized`, any other status `internal`, a network failure `offline`, and a body over 10 MiB (by `Content-Length` or as it streams) cut off and `too_large`. The host's `post()` takes a transfer list. The mapping and the read are in `src/browser/fileRead.ts` (`readStoredFile`, `fileReadCode`, `isFileId`, `dispositionName`), bundled into the host script and tested in `test/hostFileRead.test.ts`. The frame's policy is unchanged.
- **Paint and token checks of a drawing** (G1.3 of the graphics epic 1): the validator adapter passes stateui-app's `themeTokenLookup(library)` as `hasToken` to the assembled and part checks, so an unknown `{token}` in a `color` property is `SUI-STATE-TOKEN`, an unknown paint name `SUI-STATE-PAINT` and an interactive shape without `_label` warns `SUI-STATE-LABEL`. With the new `graphics` category in stateui-components, the category tests list `graphics` (12 entries: `drawing` and the 11 shapes), and `ui_components_search` and `ui_component_get` find the shapes (new tests).
- **Graphics validators in `ui_component_get`** (G1.2b of the graphics epic 1): a test shows that the compact property view keeps the options of the new `color`, `vector`, `fields` and `fileRef` validators whole, so the field list of a `fields` object (`viewBox`: `x`, `y`, `width`, `height`) reaches the agent. No code change.
- **Shape components in the validator** (G1.1b of the graphics epic 1): the validator adapter's library now holds shape entries (from `libraryFromCatalog`), so a shape node outside a slot that names it is `SUI-NODE-CHILD`, and `checkProperty` and the runtime-property filter read a shape component's properties as a root one's (`entryShape`), so a property edit on a shape node is checked instead of being an unknown component.
- **Shape components in the catalog** (G1.1 of the graphics epic 1): `ComponentTier` gains `shape`, with a `ShapeComponentEntry` (`shape`, `events`, no slots or commands). `ui_component_get` shows a shape component with `tier: "shape"`, its properties, events and tokens; `ui_components_search` ranks it by its purposes and property names and takes `tier: "shape"` once the library has one. A catalog entry's `tag` is optional. `tsconfig.json` gains `DOM.Iterable`, which two integration tests needed to typecheck.
- **`https:` images in the runtime page** (owner decision after the field test of search epic 2): the runtime page's policy is `img-src data: https:`, so an `image` or `avatar` with an `https:` src (which stateui-app's URL rule now accepts) is drawn. Scripts still have no network (`connect-src 'none'`); an image request is the one way out of the frame, so a src bound to app data can send that data to the image's host.
- **Field test fixes** (search epic 2): the contrast report checks `color.text.inverse` on `color.text.base`, the fill it is drawn on (tooltips), instead of on `color.surface.base`, where it failed in every mode, and leaves out `color.text.disabled`, which WCAG exempts. `ui_component_get` compacts the properties of a map's `items` (table columns, select options) like the top-level ones, so they no longer carry `reflect`, false flags and empty validators.
- **Deriving rules run when an instance starts** (field test of search epic 2, with stateui-app's derive at start): `AppLogic.setDocument(document, { derive? })` runs the engine's start pass by default, and the new `AppLogic.derive()` runs it later. An instance with shared datasets starts its logic without it and `AuthorityInstanceStates.open` calls the new `AppAuthorities.deriveInstance(key)` once the instance is attached to the dataset hub, so the derived values (a gross per product, a cart total) are written through to the dataset at start. A dataset may gain a revision per derived record when the first instance starts; an instance that derives the same values writes nothing.
- **Library presets tested** (S2.7b of the search-first epic 2): `test/themePresets.test.ts` creates a theme from each of the four presets of stateui-components and checks its own light and dark modes, body text and tone pairs at 4.5 in every mode, and that any two presets differ in the accent, a surface and a spacing or shape token. The unknown-preset case now lists the four names.
- **Contrast of a theme's own light and dark**: the contrast report of `ui_theme_create` and `ui_theme_write` checks a theme's `mode` overlay named `light`, `dark` or `contrast` merged over the shipped mode, in its place, as the runtime now applies it (stateui-app); it used to check the shipped mode and ignore the theme's.
- Theme presets for `ui_theme_create` (S2.7a of search epic 2): `preset` is an enum of the catalog's `themePresets` names, built when the tools are created, and its description gives each name with its summary; an unknown name is `invalid-argument` naming the presets there are (`use one of`, `allowed`). `ThemePresetEntry` gains an optional `summary`, which is not copied into the theme. `StateUiToolDependencies.presets` and `Services.presets` are now `ThemePresetSummary[]` (`{ name, summary }`) rather than names; `createThemeTools` takes them as a second argument.
- Owner components in `ui_components_search` (S2.9 of search epic 2): the search reads the owner's `components` parts at each call and ranks them with the library's; every hit has `source` `library` or `owner`. An owner component with `summary`, `category` and `purposes` is ranked by them like a library one, and may repeat a library purpose phrase (both rank). One without them (`searchable: false`) is found by the words of its name only, and is left out of a category search. **Breaking for implementers of `ComponentCatalog`:** `search` takes an optional second argument, the owner components, and `ComponentSearchHit` gains `source`. `SearchComponents` takes the parts and is async.
- Owner patterns in search and creation (S2.8 of search epic 2): `ui_patterns_search`, `ui_app_create` (`shell: { pattern }`) and `ui_screen_create` (`pattern`) read the owner's `patterns` parts at each call and use them with the library's. Each search result has `source` `library` or `owner`; an owner pattern lists its components through the library. Owner patterns may repeat a library pattern's purposes, and both rank; purpose uniqueness stays a check of the library build. An owner part with a library pattern's name is left out, so a name means one pattern. **Breaking for implementers of `PatternCatalog`:** it gains `withOwner(owner)`, and `PatternEntry` an optional `source`. `SearchPatterns` takes the parts and is async. `StateUiPatternCatalog` takes the component library as a second argument.
- `ui_pattern_write` (owner-tree O3.9, shipped with search epic 2; `patternTools.ts`, `WritePattern.ts`): writes an owner shell or screen pattern, given as a tree or copied once from an owner app (`from: { app, screen }`, `"shell"` for its shell), refusing the name of a library pattern. A `patterns` part is now checked with the library's `readPattern` and `checkPattern`, so its errors are `SUI-PATTERN-SHAPE` at `patterns/{name}.pattern.json` (was a shape check, `SUI-PART-SHAPE`). The server has the design's 35 tools.
- The full workflow in the server instructions (S2.10 of search epic 2): `searchWorkflowSection(index, presets)` lists the eight build steps (plan, theme, data, app and shell, screens, sections, logic, check) with their tools, says the order is guidance and an edit starts at the step it needs, keeps the plan-and-wait rule for a large app, and lists the theme presets when the catalog has any. The old build-steps paragraph of the owner tree is folded into it; `START_HERE` names `ui_patterns_search` and `ui_screen_create`. **Breaking for implementers of `PatternCatalog`:** it gains `presets()` (the preset names). `StateUiToolDependencies` gains an optional `presets`.
- Creating from a pattern (S2.6 of search epic 2): `ui_app_create` (`shell: { pattern, params? }`) and `ui_screen_create` (`pattern`, `patternParams`) copy the pattern once with `applyPattern` of `@punyts/stateui-app/core`, each param left out taking its default, as ordinary nodes: nothing refers to the pattern afterwards. Both results gain `slots`, each `{ name, path, description }` with the node path in the app (`$.app...` or `$.screens.<name>...`) for `ui_nodes_write`, empty for a node tree. An unknown pattern comes back with `nearest` pattern names; a pattern of the other kind names the tool that takes it; an unknown param, a missing required one or a value of the wrong type is `invalid-argument` naming each param (`params`). A path param that points under `$.data` at nothing is still refused by the whole-app check (nothing stored), and the error adds a hint on what to bind first. `PatternCatalog` gains `names()` (**breaking for implementers of the port**); `treeOf` takes the tree's base path and returns the slots.
- Pattern search (S2.5 of search epic 2): `ui_patterns_search` (read-only, `catalogTools.ts`) takes a `need`, `kind` (`shell` or `screen`) and `limit` (5, at most 20) and answers with `PatternCatalog.search` through the new use case `SearchPatterns`: `{ results, weak }`, each result `{ name, kind, summary, matched, slots, params, components, source: "library" }` (slots as name to description, params without their tree paths). `StateUiPatternCatalog` ranks with the engine of `ui_components_search` over purposes (3), the words of the name (2), the summary (1) and slot and param names (0.5). The component score floor does not carry over to a catalog this small: a result is `weak` when nothing matched or when the best match holds none of its purpose phrases. A need that matches nothing gets the patterns of the kind, or of both kinds when no kind is given or the kind has none. `PatternCatalog` gains `search` (**breaking for implementers of the port**); `InvalidSearchArgumentError` takes `kind`. `CatalogFile.patterns` is required and `isCatalogFile` refuses a catalog without it (rebuild `@punyts/stateui-components`). `EXPECTED_TOOLS` has 34 names (the design's 35 less `ui_pattern_write`).

- **Breaking:** `ui_component_get` answers with a compact view, about half the size (fix for the failed token gate of search epic 1). `GetComponent` returns `toComponentView(entry)` (`src/application/componentView.ts`): `name`, `tier`, `category`, `size`, `summary`, `example`, then for a root component `properties` (from the shape, each with `type` and only the keys that apply: `default`, `values`, `items`, `requiredWhen`, non-empty `validators`, `kind`, and the flags `required`, `runtime`, `row` and `exposed` when true) and the shape's other settings (`shared`, `layout` unless false, `childComponents`, `commandValues`), `slots`, `events` and `commands` when not empty; for a composed component `tree` and `exposes`; then `tokens` and `locales` when not empty. Dropped: the `shape` wrapper and its copies of the summary, events, commands and tokens, the `reflect` flag, the false flags and empty validators of every property, and `purposes` (`ui_components_search` returns them). The catalog port's `ComponentEntry` is unchanged, so the server's own checks still read the full shape.
- Part validation gains what only the removed document validator had: `ui_validate` (and every check of an assembled app, `validateAssembled`) warns `SUI-VIEWPORT-NARROW` for a page whose side nav never collapses, in the shell and in each screen, adds the `SUI-LOCALE-MISSING` warnings of each language the shell or a screen declares in `locales`, and refuses an assembled app over the size limit (`checkDocumentLimits`: 1 MiB, 2000 nodes, `SUI-DOC-LIMIT-BYTES`, `SUI-DOC-LIMIT-NODES`). An unknown component already comes back as `SUI-USES-MISSING` with the nearest names. The validator tests that ran through `validate(document)` now run through `validateAssembled`.
- Fix: `ui_delete` of an app removes its side folder (`errors.json`, `files.json`, `files/`) and stops its running instance before removing its stored instance and persona records, so the instance cannot save its state again. New port `AppFolderStore` (`FsAppFolderStore`); `DeletePart` takes an `AppCleanup` (`instances`, `folder`, `states?`) instead of the instances alone, and `UiBuilderPorts` has `appFolders`.
- **Breaking:** the single-document app store and its tools are removed (O3.12b of the owner-tree epic 3), with no alias or fallback. Deleted tools: `ui_app_write`, `ui_outline` (`ui_tree` with `content: true` and `logic: true` replaces it), `ui_app_list` (`ui_list` with `kind: "apps"`), `ui_app_get` (`ui_get`) and `ui_app_delete` (`ui_delete`); calling one is an `unknown-tool` error. `ui_app_create` needs `shell` and has no `document` or `sync`; `ui_validate`, `ui_tree` and every run time tool take `app` (the name of an app part) only, and an `appId` is refused. Deleted code: the use cases `WriteApp`, `OutlineApp`, `ListApps`, `GetApp`, `DeleteApp`, `CreateApp`, `GetState`, `SetState`, `ResetState`, `ValidateApp` and `GetUiApp`; the port `UiAppRepository` and `FileUiAppRepository`; the method `validate(document)` of `UiAppValidator` (**breaking for implementers of the port**); the live state request (`LiveStateReader`, `HubLiveState`, the `state` view message and report); `AppAuthorities` keeps only instances (its storage argument and the methods for old apps are gone, and `FileNamespaceStorage` is now only `InstanceNamespaceStorage`). `UiBuilderPorts` and `UiBuilderUseCases` no longer have `repository`, `liveState`, `coreIconNames` and the optional parts: `parts`, `instances` and `instanceStates` are required. `SweepAppFiles` reads the app part and the state of its instance. Persisted apps and the statenet are removed with the store, since only old apps used them: the `--statenet` option (`STATEUI_MCP_STATENET`), `sync: "persisted"`, `PersistedStates`, `StatenetRelayStorage`, the statenet client and the host page's Persisted mode. `GET /` lists app parts only. **Upgrade:** stop the server, run `stateui-mcp convert --dry-run`, then `stateui-mcp convert` (README, "Converting the old apps"); `convert` still reads `app.json` and `state.json` and is the only code that does. The server instructions describe the owner tree (parts, build and run time, paths, modules and params, revisions per part, the build steps) and name only registered tools; `START_HERE_TOOLS` is `ui_list`, `ui_theme_create`, `ui_app_create` and `ui_components_search`. `test/expectedTools.ts` holds `EXPECTED_TOOLS`, 33 names (the design's 35 less `ui_pattern_write` and `ui_patterns_search`), which `test/toolSet.test.ts` checks against the registered tools.
- Server instructions generated from the catalog (S1.8 of search epic 1): `SERVER_INSTRUCTIONS` is now `buildServerInstructions(index)`. Its first section, `searchWorkflowSection(index)` (exported on its own so the owner-tree instructions can change without it), says to plan the sections, layout, theme mood, data and behavior before any catalog call, then search by need, get the component and build; that a large app (more than three screens, or writes to a shared dataset) waits for the user's OK on the plan; and that the order is guidance. It ends with the category index: one line per category that has members, with its count and three typical members. `StateUiToolDependencies` and `Services` gain `categoryIndex` (**breaking for callers that build the dependencies themselves**).
- **Breaking:** `ui_components_search` replaces `ui_components_list` (S1.7b of search epic 1), with no alias. It takes a `need` in plain words and `category`, `tier` and `limit`, and answers with `ComponentCatalog.search`: `{ results, weak, categories? }`. An absent `need` and an unknown `category` or `tier` are `invalid-argument` (with `allowed`); a blank need is the weak result. The use case `SearchComponents` replaces `ListComponents` (deleted); `UiBuilderUseCases.searchComponents` replaces `listComponents`. `ComponentSummary` gains `category` and `purposes`, so `ui_component_get` returns them. The working loop, `START_HERE` and the first tool descriptions name the new tool.
- End-to-end proof of the owner tree (O3.12a of the owner-tree epic 3): `test/endToEnd.integration.test.ts` builds a two-screen app from a theme, models, a seeded dataset and a logic module through the registered tools only, validates it, checks each screen's text in Chromium after `ui_screenshot`, follows a `navigate` link with `ui_interact`, and builds a second app on the same theme and dataset with no copy of either. `ui_theme_write` without `expectedRevision` now creates the theme from no tokens (its result has `created`; a theme that exists is a `conflict`, a bad name `invalid-name`), since `ui_theme_create` needs a theme or a preset to copy and the library has no presets yet.
- `ui_tree` takes over `ui_outline` (O3.11 of the owner-tree epic 3): it takes `app` (an app part, shown as its default persona's instance runs it, through the new use case `OutlinePartApp`) or `appId`, and `screen`, `content` and `logic`. For an app part the shell is drawn with the screens at its outlet under their runtime paths (`$.screens.<name>`); `content: true` gives the content outline and `logic: true` the logic of the app and its modules, each machine in its current state. `rendered: true` works for app parts too, and with `screen` opens that screen first. `formatTree` and `formatOutline` take `screens` (drawn at the `outlet`, exported as `OUTLET`) and `formatTree` a `trailer`. `createAppTools` takes the instance views as a third argument. `ui_outline` stays until O3.12.
- Composed tool (O3.7 of the owner-tree epic 3): `ui_composed_write` (`WriteComposed`, `composedTools.ts`) creates or updates an owner component: its tree, its exposed paths and the search fields `summary`, `category` and `purposes`, checked by `searchFieldProblem` (`src/domain/composedSearch.ts`) with the library's `MAX_SUMMARY_LENGTH`, `COMPONENT_CATEGORIES` and `checkPurposes`. The search fields are stored beside the tree; a write that leaves one out keeps it (`mergeSearch`) and an empty one removes it. The result says whether the component is `searchable` (all three present). The part goes through `WritePart`, so a component that contains itself is refused and the apps a write breaks come back as `appWarnings`. A library component name is refused, as the library reserves those names.
- Logic tool (O3.5 of the owner-tree epic 3): `ui_logic_write` (`WriteLogic`, `logicTools.ts`) sets or removes machines, rules and tables by name in an app's own `logic` or in a logic module; the first write of a module creates it with its `needs` and `params`. An app is checked as a whole with `checkPartApp`, a module through `WritePart`. The result places each written unit in the run order with the paths it reads and writes, from `logicRunOrder` of `@punyts/stateui-app/core` (new in this release of the library). The description teaches triggers, commands, tables, `$previous`, timers, `call` and `$params`. Needs `@punyts/stateui-app` with `logicRunOrder`.
- Data tools (O3.8 of the owner-tree epic 3): `ui_data_write` and `ui_data_query` (`dataTools.ts`) call `WriteData` and `QueryData`. `WriteData` takes `model` and creates a missing dataset with it on its first write (the model must exist); its `written` result has `created`, `not-found` has the `nearest` dataset names, and the new results are `invalid-name`, `model-not-found` and `model-mismatch` (**breaking for callers that switch on the result**). A refused record comes back with its `record` key and `field`. A query returns 20 records unless the window says otherwise, at most 100. A write reaches the open views of every app bound to the dataset through the part change, as outside writes did since O2.9.
- Model tool (O3.6 of the owner-tree epic 3): `ui_model_write` (`WriteModel`, `modelTools.ts`) sets a field's whole declaration (`type`, `default`, `required`, `validators`) or removes a field; with no `expectedRevision` it creates the model. Unknown types and validators fail with the allowed names; the library's model reader checks the rest, including a default against its own validators. The model goes through `WritePart`, so the datasets whose records no longer fit come back as `datasetWarnings` and broken apps as `warnings`. For removed fields, `readers` lists the apps and logic modules whose paths read them (`fieldReaders` in `src/domain/fieldReaders.ts`, a scan for `$.data.<binding>.<record>.<field>` over the bindings that hold the model's records).
- Run-time tools on instances (O3.10 of the owner-tree epic 3): `ui_state_get`, `ui_state_set`, `ui_state_reset`, `ui_preview`, `ui_screenshot`, `ui_interact`, `ui_command`, `ui_events_read`, `ui_call_answer`, `ui_logic_trace` and `ui_file_read` take `app` (an app part, run on the default persona's instance) or `appId` (an app of the old store, until the old tools go), and `persona` (only `default`). Their descriptions start with `Run time:`. `ui_preview` and `ui_screenshot` take `screen` and `params`. The state tools move to `stateTools.ts`; the shared resolution is `runTarget.ts`. New use cases `FindPartApp`, `GetPartState` and `RunPartCommand` (`RunPartApp.ts`); `RunCommand.runOn` checks a command against a given document. `ResetInstance` takes `expectedRevision`, reports the part revision and, with `InstanceStates`, stops the running instance first through the new port method `InstanceStates.stop` (**breaking for implementers of the port**). `InstanceViews.view` gives the view revision and screens, `AppAuthorities.traceOf` and `clearTraceOf` read an instance's trace. Files and preview errors are kept for app parts too (`appStored`).
- Theme tools (O3.4 of the owner-tree epic 3): `ui_theme_create` (`CreateTheme`) copies a theme of the owner (`from`) or a library preset (`preset`, through `PatternCatalog.preset`; none exist yet); `ui_theme_write` (`WriteTheme`, `themeTools.ts`) sets and removes tokens at the base or in one overlay and adds or removes overlays, then writes through `WritePart`, so the theme is checked on its own and the apps it breaks come back as warnings. Both report the WCAG contrast of each text pair in each mode (`src/infrastructure/contrast.ts`) and the components each written token reaches (`tokenReach`). `UiAppValidator` gains `themeContrast(theme)` (**breaking for implementers of the port**). `removePruning` takes how many leading segments to keep.
- Node and locale tools (O3.3 of the owner-tree epic 3): `ui_nodes_write` (`WriteNodes`, `nodeTools.ts`) changes the nodes of one screen or the shell with `add`, `set`, `merge`, `remove` and `move`, on paths relative to the tree (`root.children.hero`, or `$.screens.home.children.hero`); `add` makes a key from the component when none is given and returns the new path. `ui_locale_write` (`WriteLocale`) sets or removes the texts of one language's overlay for one tree and returns its untranslated paths as `SUI-LOCALE-MISSING` warnings. Both check the app as a whole before they store it. `src/domain/nodeOperations.ts` holds the tree paths and `add`. `UiAppValidator` gains `validateLocale(document, code, screen?)`, which `StateUiAppValidator` runs with the library's `validateAppLocale` (**breaking for implementers of the port**).
- App and screen tools (O3.2 of the owner-tree epic 3): `ui_app_create` with `shell` creates an app of parts (`CreatePartApp`) with its title, `uses` and shell and a first screen `home`; `ui_app_configure` (`ConfigureApp`) changes an app's title, `uses` or start screen; `ui_screen_create` (`CreateScreen`) adds a screen. Each checks the app as a whole before it stores it (`checkPartApp`): missing parts come back with the nearest names, blocking errors with their part. A new `PatternCatalog` port (`get`, `preset`) reads the optional `patterns` and `themePresets` sections of `catalog.json`. Neither section exists yet, so a `pattern` argument fails with "No such pattern".
- Generic part tools (O3.1 of the owner-tree epic 3): `ui_list`, `ui_get`, `ui_delete` and `ui_rename` for every part kind and the screens of an app (`ListParts`, `GetPart`, `DeletePart` and `partTools.ts`); `ui_delete` and `ui_rename` are annotated destructive. `ui_validate` takes `app` (an app of parts, `ValidatePartApp`) besides `appId`. `RenamePart` takes `expectedRevision` for a part; `UiAppValidator.assembleApp` gives the assembled app for `ui_get` with `resolved`. The old tools stay until O3.12.

**Upgrade (breaking, with the tools release of the owner tree):** the owner-tree storage below ships together with the per-part tools as one major version. After installing it, stop the server, run `stateui-mcp convert --dry-run`, read the report, run `stateui-mcp convert`, check the apps, then `stateui-mcp convert --purge` (README, "Converting the old apps"). Do not run `convert` with this version alone: its tools still read `app.json`.

- Converter runner (O2.10). `stateui-mcp convert [--data-dir <dir>] [--dry-run] [--purge]` (`convertDataDir`, `formatConvertReport` in `src/config/convertDataDir.ts`; `parseConvertOptions`) splits each old app folder's `app.json` and `state.json` with `splitDocument` into parts, keeps the app id as the app part's id, clears the default persona's instance and moves the two files to `.converted/<appId>/`; an app it cannot split stays in place and is reported. `--dry-run` writes nothing and reports the same; `--purge` deletes `.converted/`. `CreateUiPartInput` takes an optional `id` (a UUID that the kind does not have yet; `PART_ID_PROBLEM`, `PART_ID_TAKEN`).
- Dataset hub (O2.9). `DatasetHub` keeps the running instances bound to one shared dataset in step: a change is checked against the model before it is applied (a client change in `onChange`, a logic or tool write through the new `InstanceDataGate` of `AppAuthorities`, which `AppLogic` asks in `commit`, `write` and as `LogicHost.guard`), written through to the dataset part with `WriteData`, and applied to every other bound instance with `writeAll` (`AppAuthorities.receiveInstance`, `AppLogic.receive`); a failed write-through puts the stored records back. Outside writes of the dataset fan out too, and a records-only change no longer restarts an instance. `InstanceBinding` has `dataset`. `AppAuthorities` and `AuthorityInstanceStates` take the hub as a new last argument; `AppLogic` takes a `DataGate`. Needs `@punyts/stateui-app` with `LogicHost.guard`.
- Dataset records (O2.6). `WriteData` edits a dataset part's records with `add`, `set`, `merge`, `remove` and `move`, checks each touched record against the model and refuses a write that leaves one invalid; `expectedRevision` is optional, and a write without it is applied again to the newest records after a race. `QueryData` filters, sorts and windows records with `queryRecords` (re-exported by `src/domain/recordQuery.ts`). Both are in `useCases` with parts; no tool calls them yet. Needs `@punyts/stateui-app` with `queryRecords`.
- Renames with a journal (O2.5). `RenamePart` renames a part and rewrites every part that names it (theme lists, bindings' datasets and models, `uses.logic` keys, `needs` models, datasets' models, composed names in nodes) with the id kept, or renames a screen of an app with the app's revision (`start` and `navigate` targets follow). **Breaking for implementers of `UiPartRepository`:** `rename` takes `rewrites` and its `renamed` result has `rewritten`; it can return `conflict` naming a rewritten part. `FilePartRepository` writes a multi-file rename through `rename.pending.json` and finishes a journal left by a crash in `recover`, which `startServer` runs at start (`Services.recoverParts`). `PartFolders.renameJournal`; `FilePartRepositoryOptions.afterRenameWrite` for tests.
- Live views of owner apps (O2.11). `/apps/<appId>` with an app part's id shows the assembled app with the default persona's instance and syncs with the instance's authority (`InstanceViews`, `HttpServer` option `instances`, `Services.instanceViews`). The page (`data-namespace`) syncs `$.screens` and `$.route` besides `$.data` and `$.app`, mounts with the runtime's new `instance` load field and follows a remote route with `navigate`; `?screen=&params=` opens it at a screen, as `BrowserPreview.open(appId, revision, at)` does. `IndexedUiPartRepository.onChange` tells listeners of each part change, and `LiveViews.partChanged` sends the new assembled document to the views of every app that shows the part. An owner app's runtime errors are kept by the hub only. `collectIconNames` (in `GetUiApp.ts`) is exported. Needs the `@punyts/stateui-app` runtime bundle with the `instance` load field.
- New (not used by the tools yet): one authority per running instance (O2.8). `AppAuthorities` keys its authorities by sync namespace, so an instance of an owner app (`instances.<persona>.<ownerId>.<appId>`, from `appNamespace(key)`) runs beside the old apps (`apps.<appId>`): `instance`, `writeInstance`, `instanceState` and `forgetInstance`. The instance's state is the assembled view with the persona's instance laid over it, and its logic is the assembled logic (the app's rules plus the bound modules, such as `cart` deriving totals from a persona bag). `InstanceNamespaceStorage` loads and saves that state as the instance (O2.7) and the persona records; the shared datasets' copies and `$.server` are never saved. The `InstanceStates` port and its adapter `AuthorityInstanceStates` re-assemble the app on every call and restart a running instance whose definition changed. `SetPartState` (in `SetState.ts`) writes to the instance only, refusing definition paths and shared datasets. `InstanceKey` (domain) names an instance.
- New (not used by the tools yet): instances and persona datasets (O2.7). The `UiInstanceRepository` port and `FileUiInstanceRepository` keep the default persona's instance of each owner app as the diff over its definition (`<dataDir>/personas/default/apps/<ownerId>/<appId>.json`, removed when nothing differs) and the records of each persona binding (`<dataDir>/personas/default/data/<appId>/<binding>.json`, `{ model, records }`). A missing file reads as the definition; an unreadable one is ignored and returned as a `problem`, which never quotes the file. `WritePersonaData` checks the records against the binding's model; `ResetInstance` (in `ResetState.ts`, beside the old `ResetState`) removes both. `createServices` takes `ownerId` (default `LOCAL_OWNER_ID`) and wires `instances`.
- New (not used by the tools yet): part writes with checks of dependents (O2.4). `WritePart` refuses a part with errors of its own, writes it, then returns the dependent apps it breaks as `warnings: [{ app, errors }]` (at most 20, `moreApps` for the rest) and, for a model, `datasetWarnings` with the first invalid record keys. `ValidatePartApp` validates one assembled app. `UiAppValidator` gains `validateAssembled(blueprint, parts, name)` and `validatePart(kind, name, body, parts)`; `StateUiAppValidator` implements them (`src/infrastructure/partChecks.ts`). A part whose body has the wrong shape, where the library has no reader, is `SUI-PART-SHAPE`.
- New (not used by the tools yet): the usage index of owner parts (O2.3). `UsageIndex` answers `usedBy(kind, name)` (and `usedBy('screens', screen, app)` for a start screen), `uses(app)` and `appsUsing(kind, name)`; `deleteRule` refuses a delete while a part is used and names the users; `IndexedUiPartRepository` builds the index at the first call and updates it on every change, and the server wraps `FilePartRepository` in it. `partReferences` (domain) lists the parts a body names.
- New (not used by the tools yet): file storage for owner parts (O2.2). `FilePartRepository` keeps one file per part in `<dataDir>/<kind>/<id>.json` and the name index in `<dataDir>/names.json` (rebuilt from the part files when missing or out of step); the server wires it as `parts`. `AppFolders` is renamed `PartFolders` and also builds the part paths. The shared contract test runs against both part repositories.
- New (not used by the tools yet): owner parts (O2.1). `UiPart` with `createUiPart`, `reviseUiPart` and `renameUiPart`; `partName` re-exports the slug rule of `@punyts/stateui-app/core`; the `UiPartRepository` port (`create`, `findByName`, `findById`, `list`, `write`, `delete`, `rename`) and its in-memory fake `InMemoryUiPartRepository` in `src/testing/`. `UiBuilderPorts` takes an optional `parts` beside `repository`.
- `ui_command` takes `navigate` with a screen name as `target` and the params as an object `value` (a screen the app does not have is `unknown-screen`, with the screens it has), and component commands on screen nodes (`screens.home.children.list`). The preview host passes a `navigate` target through without the `$.` prefix.
- Server logic runs `navigate`: `AppLogic` gives the engine the document's screens and resolves `#key` in the current screen (`$.route.screen` on the authority) before the shell; guards also cover `$.screens` and `$.route`.
- New (no tool yet): component search in the catalog. `ComponentCatalog.search({ need, category?, tier?, limit? })` ranks components with the shared BM25 engine of `@punyts/stateui-app/core` over their purposes, name words, summary, and property and event names. It returns `{ results: [{ name, category, tier, summary, matched, example }], weak, categories? }` and is never empty: below `WEAK_SCORE_FLOOR` (4.9) the result is `weak`, and a need with no match gets the category index and the entries of the category nearest the need by letter trigrams (or of the asked `category`). `limit` defaults to 5, capped at 20; an unknown `category` or `tier` throws `InvalidSearchArgumentError` naming the allowed values. `categoryIndex()` lists each category that has members with its count and three typical members. The catalog loader now refuses a `catalog.json` without `category` and `purposes` and says to rebuild `@punyts/stateui-components`. `ui_components_list` and `ui_component_get` are unchanged; `ui_components_search` replaces the list tool once the baseline runs are recorded.
- New: the search-first measurement kit. `test/measurement/requests.md` holds the three requests (store, finance dashboard, booking app) with their checklists and how to run a build; `test/measurement/needs.json` lists 26 needs in plain words with the component that should be found; `scripts/summarizeToolLog.mjs <calls.jsonl>...` prints catalog tokens read, failed writes and first-write validation errors per build, and the median and range over several. Run logs go in `.measurements/` (ignored).
- New: `--tool-log <file>` (`STATEUI_MCP_TOOL_LOG`, and `toolLog` of `startServer` and `createServices`) appends one JSON line per tool call: `{ at, tool, ok, errorCode?, requestChars, responseChars, target?, errorCount?, warningCount? }`, for measuring how agents use the tools. Arguments and response bodies are never written. A failed append is reported once and never fails the call. The port is `ToolCallLog`, the adapter `FileToolCallLog`.
- Fix: the file sweep no longer deletes a file that only the running state holds when the server has a statenet or the app is Persisted. It searched `app.json` and `state.json`, and with a statenet no `state.json` is written, so a `fileField` value set in a view was removed on the next upload 24 hours later. The sweep now reads the state through the app repository (what `ui_state_get` returns) in every mode, and keeps every file when the app or its state cannot be read. `$.server` is not part of that state, so a file referenced only there is not kept. `UiFileRepository.findUnreferenced` is replaced by `findOlderThan`; `isFileReferenced` is the one definition of a referenced file.
- Fix: a `ui_app_write` that changes the document's `data` writes those changes into the running state at the paths that changed (no guard asks, no rule fires), so open views show them without `ui_state_reset`; the rest of `$.data` keeps what users and tools changed.
- New: `ui_screenshot` takes `fullPage: true`: the viewport grows to everything the app can scroll to, in its document or a scrolling element of a component, up to 16000 px, measured again as the view grows. Page captures only.
- Fix: `ui_component_get` returns the component's `tokens` (path, type and default, such as `image.fill`); the catalog had them but the entry dropped them, though the instructions sent agents there for component token names.
- Change: the server instructions say that rules and tables wait for the results of rules and tables, that a unit runs after the units that write under its trigger, and that `on` commands take `from`.
- Fix: a document write that adds or replaces a node, changes a node's `component` or adds, changes or removes a `<-` link reaches an open view as a write of the whole node, which the runtime mounts live (component defaults, composed components and links), instead of a load or a plain store write. A plain write left the node half-mounted: a `stat` swapped for a `panel` reported "Binding or controller of runtime failed at $" and a new node's `<-value` stayed unlinked ("—"). A change that belongs to the root node, or to theme, locales or composed, is still a load.
- New: `ui_state_get` reads the state live: with a view open (the headless page or a tab a person opened) it asks that view for the state it holds and returns `source: "live"`; with none open, or none answering within 2 seconds, it returns the stored copy with `source: "stored"`. The `preview` block is unchanged.
- Fix: a repeat `ui_preview` loads the headless page again, so it shows the current document and state. It returns the same `url`.
- Fix: `ui_interact` refuses every action on a node behind an open modal (`fill`, `choose`, `press`, `hover`, `select`, `focus`, as `click` did) instead of reporting ok.
- Fix: `ui_interact` `choose` takes an option value or label on every choice component (radioField, segmented, selectField); when nothing matches the error lists the values and the labels.
- New: `ui_tree` lists the structure of an app as a nested list: one line per node with its key, component and state path, indented two spaces per level with bullets alternating `-` and `*`, slot nodes marked `[slot]`. `path`, `depth` and `paths: false` narrow it. `rendered: true` lists what the headless page draws instead, so the rows of a list and the cards of a board show with the state paths they have while the app runs (the paths `ui_interact` takes); a node with no box is `(hidden)` and its subtree is counted.
- New: `ui_state_reset` puts an app's state back to its document (`$.data` from the document, `$.app` with no articulation) without running the logic, then starts the logic again.
- New: `ui_logic_trace` returns the last runs of an app's logic: the cause, the changed paths and one event per machine, rule, table or guard whose trigger matched, with the outcome (fired, failed, debounced, already-fired, unchanged, parent-removed, other-state, condition, refused) and the writes.
- New: `ui_state_set` takes `logic: false` to write a value past the guards with no rule firing.
- New: `ui_state_get` takes `path` to read one part of the state and shortens `data:` URIs and long strings unless `full: true`.
- New: `ui_interact` has `choose` (a radio option by value or label), `focus`, `key` (a key on whatever has focus, no path) and `drag` (onto the node whose path is `value`; both ends are scrolled into view before the button goes down, since a board reads its column boxes when a drag starts). An action whose element was re-rendered while it ran is tried again instead of failing with "not attached to the DOM".
- New: `ui_events_read` accepts `cursor` as well as `since`.
- Change: every path argument takes a path with or without the leading `$.` (`ui_app_get`, `ui_outline`, `ui_app_write` and `ui_command` refused `$.app...`, `ui_state_set` refused `data...`). The tool descriptions and server instructions are shorter and correct: `ui_state_get` has no `source` field, `focus` tries the control inside the node first, `drag` needs both ends on screen, `ui_outline` ends with the logic.
- New: `ui_validate` warns `SUI-VIEWPORT-NARROW` for a page whose side nav never collapses (`navBreakpoint` 0).
- Fix: a stored record collection (`records`, `items` of a record view) replaces the document's records in the live view instead of merging into them, so records a query left out do not come back.
- Change: `logic.failed` events and the server log name the unit with `kind` and `name` (was `machine`).

- New: logic epic 2 in Full mode. The authority gives the logic `$previous` (the value a client change or a tool write replaced) and runs the `after` and `debounce` timers on the server. A `call` command runs a procedure of the new `procedures` option of `startServer` and `createServices`, or is queued as a `logic.call` event (`{ id, name, payload }`) for `ui_events_read`; the new tool `ui_call_answer` answers it (`not-waiting` when none waits). At most 100 calls wait per app. `ui_outline` lists decision tables with their rows, and shows `after`, `was`, `debounce` and the `call` target. The server instructions describe tables, timers and calls.
- New: app logic in Full mode. Each app's authority runs the document's `logic` (`AppLogic`): a client change runs it after it is applied, guard rules refuse a client change before (the view gets `sync.rejected`), `ui_state_set` asks the guards and runs the logic too, and a transition's writes reach the views as one `changes` message. `$.app` is read as the document's value with the shape defaults under the authority's sparse value. `notify` and `logic.failed` reach the views as app events; `emit` and failures are queued for `ui_events_read`. A value a guard refuses is `logic-guard` from `ui_state_set`.
- New: `ui_outline` of the root ends with the logic: each machine with its current state and transitions, then the rules and guards. The server instructions describe the logic.
- Depends on `@punyts/state-sync` ^0.8.0.
- Fix: the runtime errors a view reported stop showing once their cause is gone. The view counts its loads (a mount, or a new revision rendered in place) and sends the count with its `ready`, `rendered` and `errors` reports. A `ready` or `rendered` report keeps only that view's errors from that load on, since each view reports again what the document still causes. `errors.json` stores each error with its view and load and still reads the older format.
- New: `ui_state_set` takes `remove: true` instead of `value` to remove an entry under `$.data`, such as a deleted record. The authority applies a `delete` change, so every open view drops the record; a `null` value left an empty row behind and there was no other way to remove a record short of rewriting its whole map. A missing entry and `$.data` itself are refused (`unknown-path`), and `value` with `remove` is an `invalid-argument`.
- Fix: `ui_screenshot` of a modal or drawer by its path shows the dialog. The host is `display: contents`, so it has no box and the shot was refused as `not-rendered` while the modal was open; the shot now takes the first drawn element of the host's shadow root.
- Fix: a `ui_interact` click or hover on a node behind an open modal dialog fails with "is behind an open modal dialog" instead of a bare 5 s Playwright timeout.

- New: `--statenet <url>` (`STATEUI_MCP_STATENET`) keeps the app state in a `@punyts/statenet`: each app's authority loads its namespace from the statenet and relays every accepted change to it, with the change ids, so a restarted server picks the state up again. `$.server` is relayed encrypted as `$.sealed`.
- New: `--secret-key-file` (`STATEUI_MCP_SECRET_KEY_FILE`, or the key in `STATEUI_MCP_SECRET_KEY`) sets the key that encrypts `$.server` at rest; an app whose state has `$.server` without a key fails with a message that names the options. The tools and the app API never read `$.server`.
- New: Persisted apps. `ui_app_create` takes `sync: "persisted"`: the state lives only in the statenet (seeded from the document's `data`), the page's sync client connects to the statenet directly and the server socket carries only the view frames; `ui_state_set` is refused (`persisted-app`). Creating one without a statenet is refused (`no-statenet`). `app.json` has `sync` for these apps, and the app API returns `sync`.
- Change: the live view syncs the app state over a WebSocket with `@punyts/state-sync` (Full mode). `GET /apps/:appId/events` (server-sent events) and the `state`, `emit` and `snapshot-reply` reports are gone; `GET /apps/:appId/sync` carries the sync protocol and the view messages. Each app has an authority whose state, sync revision and change log are `state.json`; it starts from the document's `data` and creates missing parents, since `$.app` holds only the articulation. A view keeps its state, its unsent changes and the document in `localStorage`, opens and takes changes offline and sends them when the socket is back; two views of one app see each other's changes at once. The host script is bundled with esbuild (`scripts/build-host.mjs`).
- Change: `ui_state_set` writes through the authority and no longer raises the document revision; `ui_state_get` returns `state` (no `source` or `snapshot`), the authority's state. Runtime-computed values (a formatted `shown`, a measured size) are no longer saved.
- Fix: the live view shows in browsers that refuse a frame with an opaque origin. Some embedded browsers (such as the browser pane of the Claude desktop app) blocked the `sandbox="allow-scripts"` frame, so the page stayed on "Loading…". The runtime page, bundle and stylesheet are now served from a second origin, the runtime port (`--runtime-port`, `STATEUI_MCP_RUNTIME_PORT`, default the next port, 4101), and the frame is sandboxed with `allow-scripts allow-same-origin`: it keeps that origin, which is not the page's, so it still cannot reach the page. The host page allows frames only from the runtime origin, the runtime page allows only the host page to frame it, both by the host name the page was opened with, and the host posts to and accepts messages from the runtime origin only. The main port no longer serves `/runtime/*`.

- Fix: `ui_state_set` of a new key (a new record, a new object under `data`) reaches the open views. The host wrote the leaves of the new value, which the store refuses without their parent, and the next snapshot of the view then dropped the key from the stored state. A new key is now written whole.
- Fix: `ui_screenshot` of a node that is rendered but not visible (such as the body of a closed modal) answers `not-rendered` at once. It waited 30 s for the node to show and then failed with `internal-error` and the raw Playwright log. A visible node that never settles now fails after 5 s, also as `not-rendered`.
- Fix: the runtime page in the frame has a stylesheet (`/runtime/runtime.css`). The browser's 8 px body margin framed every app in white, in a dark theme too, and the root component was only as tall as its content; it now fills the frame and paints its own background to the edges.
- Fix: `ui_state_set` writes only the path it set into the open views. The views diffed the whole stored snapshot, which also holds runtime properties a view reported earlier (a formatted `shown`, a measured size); when the view's later reports lost to quicker tool writes, those stale values were written back over what the view had computed, so a stat bound to a linked number kept its old text. The state message now names the written path, the view replaces only that path (removing keys the new value no longer has), and the host plans the next write on its own copy until the view reports again. A live `ui_state_get` is answered after a ping round trip to the runtime, so it includes every write the view was sent.

## 0.1.0

- First version: a standalone MCP server for building StateUI apps, ported from the `ui-builder` bounded context of AI Minion for one local user (no workspaces, users, approval policy or Postgres).
- The 16 `ui-builder` tools with the same names, arguments, results and error codes: `ui_components_list`, `ui_component_get`, `ui_icons_list`, `ui_tokens_list`, `ui_app_create`, `ui_app_list`, `ui_app_get`, `ui_validate`, `ui_outline`, `ui_state_get`, `ui_app_write`, `ui_state_set`, `ui_preview`, `ui_command`, `ui_file_read` and `ui_app_delete`. `ui_app_list` has no `ownerId`.
- New tools: `ui_screenshot` (PNG image of the page or of one node, with viewport size and theme mode), `ui_interact` (click, fill, press, hover and select by node state path) and `ui_events_read` (the `emit` events the views raised, with a cursor, at most 500 per app).
- `ui_preview` opens a headless Chromium page of the app and returns `{ appId, revision, url, rendered, errors }`; `ui_state_get` reads the state live from an open view (`source: "live"`) and falls back to the stored snapshot; `ui_command` is delivered to every open view, the headless page included.
- The working-loop guidance of `ui-builder` is in the server `instructions` and in the descriptions of `ui_components_list` and `ui_app_create`.
- Storage as one folder of JSON files per app under `--data-dir` (default `./data`), written atomically, one writer at a time per app, with the key order of `children` and keyed data maps kept.
- Transports: streamable HTTP with sessions at `/mcp` (`--port`, default 4100, `--host`, default `127.0.0.1`) and stdio (`--stdio`; the HTTP server still listens and all logs go to stderr).
- Browser endpoint: `GET /` lists the apps; `GET /apps/:appId` runs an app with the content-hashed StateUI runtime bundle in a sandboxed iframe and follows writes, state sets, commands and theme or locale switches over server-sent events; uploads from a `fileField` go to `POST /apps/:appId/files` (10 MiB, the ui-builder type rules). The pages have a strict Content-Security-Policy and the `Host` and `Origin` headers are checked.
