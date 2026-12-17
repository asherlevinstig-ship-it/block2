# Iron, tools and gathering

The export-orders panel now shows the existing iron → tools → faster gathering chain. Three compact cards report real ore stock, cargo or last recorded delivery; tool stock and listings; and equipped gathering workers. The expandable list names the worker, actual supplier and maker, where known. No additional HUD labels or required decisions are introduced.

## Existing simulation, clearer results

A gathering kit still costs 3 iron ore and 2 Heartwood with three productive smith efforts. Ordinary kits give the existing 5% work-speed benefit; masterwork and tempered kits give 10% and 15%. Nothing creates extra gold, ore, tools or bonuses. Existing import budgets, reserves, eligibility, supplier comparisons and explicit tool-equipment settings remain in force. The Steward continues routine purchasing and choosing eligible alternatives.

The iron card says **last delivery**. It does not pretend to trace a particular ore shipment into a particular kit. The panel is hidden until the kingdom has a completed Blacksmith, enabled tool supply, tool stock or relevant import history.

## Bounded provenance

Optional `toolStock` lots attach an existing maker mark and/or supplier to actual travelTools, masterworkKits and temperedKits inventory. Save normalization clips the lots to warehouse stock and caps the list at 64. Old unsigned tools remain unsigned; receipts are never used to invent signatures. Anonymous units are consumed first, then tracked lots in order. A new named shipment cannot rename older stock. Units stored with automatic equipment off keep their origin until later use.

Automatic exports and direct/allied supplies use homogeneous batches. Manual mixed listings stay anonymous rather than attributing multiple makers to one. Cancelling such a mixed listing restores goods without inventing names; homogeneous cancellation preserves its maker. Premium commission escrow retains its existing dedicated signatures. Withdrawal paths consume origin units with goods. Named worker equipment carries its actual maker and supplier through save/read and travel. Household equipment has no new provenance UI in this pass.

## Verification

Focused regressions include the real mining → ore import → finite crafting → paid kit shipment → worker equipment loop and the actual 5% work-rate change; anonymous/mixed stock; delayed equipment; listing cancellation; premium withdrawals; bounded save reads; and failed paired saves at dispatch and arrival followed by one successful equipment application. Existing trade, industry, shopping and worker tests are included. The apprenticeship fixture supplies food and postpones unrelated civic construction so it tests its original learning scenario.

Browser checks exercise the actual export-orders component, supplied maker names, expandable worker details and 390px layout. Production build, policy simulations, server build and live deployment checks are recorded under `outputs/tool-chain`.
