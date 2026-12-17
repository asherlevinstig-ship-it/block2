# Food, meals and new neighbours

The Market Board kingdom-orders panel now offers two compact supply views: **Food & growth** and **Tools & work**. Only one chain is shown at a time. Food cards show real vegetables/grain, meal portions and per-break demand, and current residents or an actual settler inspection. The optional checklist explains homes, food, affordable prices and living conditions. Supplier names come from real paid cargo/history. Recent arrivals come from population records. A delivery is not claimed to cause a particular arrival. The view never creates food, money, reputation or citizens.

## Shared supply

The Steward previously requested food only when named workers had a Kitchen. It now considers full food-per-break demand, including household citizens and children, and accepts a completed Kitchen or Bakery as food service. Real warehouse bread counts as two portions per loaf, avoiding duplicate meal orders. When a Kitchen needs ingredients, vegetables remain the first choice and grain is an eligible fallback if vegetable suppliers have no eligible offer. An active household inspection can also replenish its actual shared-food buffer. Empty kingdoms without food demand or an inspection do not create speculative food orders.

Existing import enablement, price ceilings, hourly budget, payroll and treasury reserve, allied permissions, actual supplier goods and atomic transaction rules still apply. No automatic opt-in, free gifts or market rewards have been added. A Kitchen can seek a small ingredient buffer before emergency meals are exhausted, using the same budget. Paid cargo remains real cargo and arrives once. Existing local food reserves remain protected on exports.

## Settlement remains earned

Farmers still harvest through completed work, and cooks consume two vegetables or grain for each completed batch. Meal sharing and settlement run on the existing chronological server simulation. Households still inspect real homes, shared meals, food prices, appeal, happiness, reputation, safe routes and personal priorities. Food delivery does not waive those checks. There are no new update timers or scene actors. Food provenance is displayed as the last delivery, not a fabricated per-portion trace.

## Validation

The integration regression harvests vegetables, cooks finite meals, exports actual surplus, pays through the shared contract flow, delivers exactly once and advances a real household inspection into settlement. Other checks cover household-only Bakery food demand, real bread reserves, grain fallback and actual cooking, disabled imports, protected treasury, price ceilings, failed pair saves, empty kingdoms, expiry of an inspection buffer and rejection by non-food settlement requirements.

Browser checks exercise both supply tabs, keyboard navigation, real supplier names, arrival and paused-import states, existing order selection/progress, and 390px layout with no page errors. The focused regression suite, production/server builds, three four-hour policy simulations and live verification are recorded under outputs/food-chain.
