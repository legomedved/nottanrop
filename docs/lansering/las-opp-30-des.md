# Staging locks lifted, 30 December 2026

The new shop look no longer checks for `*.webflow.io`. It follows the next publish of the live domains.
Published to staging only on 30 Dec at 13:10 UTC. A full publish of the live domains is scheduled for 31 Dec at 16:00 Oslo time.

| Where | Before (locked) | Now |
|---|---|---|
| `/produkter`, header script `nanpv3head` | 1.0.7 | 1.0.8 |
| `/produkter`, footer script `nanpv3velg` | 1.0.10 | 1.0.11 |
| Site-wide footer script `nanproduktkort2` | 1.1.1 | 1.1.2 |
| Product template, page head | no flag | `<script>window.NAN_PU_PAA=true</script>`, above "Hero plass" |

**To lock again:** apply the "before" versions in the same places and remove the flag line, then publish.
Setting the flag to `false` also turns the product scenes off on staging.

Still tied to the address or the clock on purpose: the hidden consent box (staging only) and `nannyttaar` (New Year hero).
