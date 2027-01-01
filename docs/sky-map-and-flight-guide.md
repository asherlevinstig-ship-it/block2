# Sky Map and flight guidance

Press **M** or use the existing map control. Sky Map is the default; **Kingdom details & ferries** retains the existing strategic map, diplomacy, trading and ferry controls.

- Search island/ruler names and filter Kingdoms, Wild islands or Egg sightings.
- Select a kingdom to fetch its current funded buying requests, with prices. Requests are refreshed on selection/opening and at most every 15 seconds while open. No kingdom-detail polling runs with the map closed.
- **Pin landing** uses the public entrance of a completed Airship Dock when available. Wild destinations use their existing landing locations. The map supports dragging, arrow-key panning and zoom buttons; the island buttons provide a keyboard alternative.
- Only saved player discoveries or currently sensed nests receive resource/egg markers. Past sightings explicitly warn that a shared egg may already be collected. The map does not expose undiscovered nest coordinates.

Loading a dragon stone order automatically prioritises its saved buyer-Dock destination and closes the Market Board. The small camera-relative arrow shows distance and the next action: mount/fly, land at the glowing Dock, press E, wait for a resident. It clears after unloading/cancellation/expiry. If the buyer relocates a Dock, the server updates the saved route and discards stale unloading proof.

Manual pins are stored in sessionStorage under the character's public kingdom ID. They are separate from the delivery reservation, which remains authoritative in server profiles. Pins never move a player or bypass flight/arrival checks. The landing beacon uses two simple local primitives, no dynamic lights or background world objects. It only appears within 110m. The guide hides during modals, interiors and airship travel; duplicate guest banners are suppressed while it is visible.

Validation: shared navigation/discovery/public-Dock tests; the existing two-client isolated Colyseus delivery protocol now verifies the map-detail Dock response and guidance stages. A browser fixture uses actual map, cargo, resident, transaction and PlayCanvas-camera code for the order-to-payment flow without a journal, plus manual wild-island pins, a 390px layout, and access to the prior strategic map. Fixture positions are controlled; this is not a claimed manual production flight or performance measurement on a student laptop.
