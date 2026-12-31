# Personal dragon stone deliveries

Land beside your own safe, completed Brightstone mining outpost with a grown dragon. Press E or click Load 12 stone. On foot, the dragon must already be summoned nearby. A visible bundle and the Dragon journal show availability. The cargo comes from actual mined stock; it cannot be taken from a booked airship, and only one bundle is carried at once.

Saddle bags appear on the existing animated dragon. Complete a continuous dragon flight covering at least 35m, then land at your completed home roost entrance and press E to offer the cargo. Walking, discontinuities, reconnects and airship movement do not satisfy the dragon-flight check. The proof is recorded once, not copied into state every frame.

Stay within eight metres of the roost while a paid Keeper unloads. The Steward assigns that work automatically, protecting essential meals and wages. The existing resident work engine supplies travel, shifts and breaks. Cargo stays aboard if you fly away, storage is full or no worker is ready. Successful unloading adds twelve stone to kingdom stock and creates a durable receipt naming the worker. The bags then disappear.

The Dragon journal and Steward card show unloading and observed construction use, including building names and committed stone amounts. Tracked cargo stock is consumed first when spending is observed; unrelated observed spending is removed without claiming it built something. The receipt list is bounded to eight, retaining unused stock. This is a material attribution convention, not extra stone or a second construction currency.

Automatic airship deliveries are preserved. Personal lifts count against each paid 24-stone mining batch; a partial remaining batch can still travel by airship. Once the paid batch has all been collected, another shift needs fresh wages and supplies. Collection, cargo, flight proof, unloading and receipts survive saves without paying twice.

## Validation

Tests exercise real stock removal, remote/unsafe/repeated pickup rejection, continuous-flight proof and anti-teleport behavior, paid unloading, one-time receipt and construction attribution, paid mining-batch conservation, ordinary ferry/outpost behavior and automatic resident construction. Chrome renders the actual animated Unka model with saddle bags and checks load/unload prompts and the resulting construction receipt. The isolated Colyseus test uses real movement input to fly cargo, then the real resident work engine automatically unloads it and completes a Stone Workshop using ten shipment stone, leaving two. It also checks save failure rollback; no production player setup is changed.
