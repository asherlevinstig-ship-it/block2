# Elderwild: free-roaming exploration

This first exploration pass makes Elderwild useful away from expedition stops. Visitors can leave the paths, follow recognisable silhouettes, uncover their map, collect useful resources and stumble across supplies without a Town Hall, Guild, quest acceptance or dragon.

## Landscape

The shared 600-metre island retains its camp, ferry stops, monster camps, Brightstone and existing Guild routes. The authoritative terrain function now adds rolling relief; the client mesh, path dressing and standing height use the same function. Mosswood, Sungrass Meadow and Pale Highlands have different ground palettes. Woodland has more clustered Synty trees, with clearings around landmarks.

Six visible landmarks are distributed away from the main stops: Mushroom Hollow, Windworn Arch, Crystal Rise, The Elder Pine, Forgotten Stones and Skyglass Overlook. They use existing Synty models and small procedural silhouettes. No additional AI, dynamic lights or shadows are introduced. World decoration is sector-culled and resource props render only within 90 metres.

The landscape and 56 resource positions use the same fixed seed for all visitors. Personal map knowledge and pickup timers are saved per character, consistent with the existing personal frontier caches. This pass does not introduce globally editable terrain or shared block destruction. Existing monster encounters remain the source of danger; this pass does not claim new wandering monster AI.

## Roaming and gathering

Walking uncovers the current 50-metre map cell. Approaching a landmark within 18 metres names it on the map. Flights do not survey. The client checks for a new area at most every 2.5 seconds and sends nothing when there is no new knowledge; the server independently checks location and mode. There are no rewards for survey packets and duplicate packets cannot reveal the whole island. Existing inspected expedition landmarks remain available on the chart, while unknown destination dots/cards are hidden.

E beside a fallen log or ore rock makes a strike. Three strikes at least 800ms apart produce 3 timber or 2 Iron Scrap. A small bar shows committed progress and the prop briefly rocks. Waiting more than twelve seconds resets the next strike's progress. The boar's existing real timber help can add its normal contribution and XP, subject to its cooldown.

Berries heal up to eight missing health, capped at 100; full-health players leave the bush unconsumed. Two hidden stashes pay 8 gold and 2 Iron Scrap each, once per character. Logs, ore and berries replenish after fifteen minutes on each visitor's record. Nearby living creatures within thirteen metres prevent gathering, and all interactions require a living player on foot within 3.4 metres of the resource. Stock caps reject an output without consuming the resource.

The updated frontier transaction copies explicit schema fields, saves first, then publishes health, gold, timber and loot. Save failure preserves reward, progress and pickup records; the existing profile lock blocks concurrent payments.

## UI

The map fills as the player roams and lists found landmarks. It does not advertise all unknown points as destinations. Explore Elderwild opens with a map and a short invitation; the existing expedition and settlement controls are in a collapsed section. E prompts remain close-range; ore and timber show their strike count and a progress bar. Landmark discoveries and rewards use the existing brief notification channel instead of another modal.

## Evidence

Focused tests cover the fixed layout, walkability, no-quest survey, flight/distance rejection, map persistence, strike timing, duplicate rewards, stock caps, healing, regrowth, boar help and transaction failure/locks. Existing frontier, ferry-facing journey, Brightstone, familiar-expedition and Guild actor tests remain in the regression set.

An isolated real Colyseus room exercised public survey and gathering messages, three timed timber strikes, one-time stash payment and saved map/resource records. Test positions were fixtures, not a visual journey, and no production profiles were set up or reset.

A browser fixture loaded six real Synty containers and the dungeon atlas, rendered Mushroom Hollow, Windworn Arch and Crystal Rise, observed saved map reveal, clicked the real gathering button three times, checked the bar and reward, and verified the map on a narrow screen without page errors. It does not establish a particular frame rate on student hardware; sector culling and existing Laptop mode remain in place.
