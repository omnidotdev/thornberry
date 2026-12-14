---
"@omnidotdev/thornberry": minor
---

Share dialog: every dropdown now looks the same. `RoleSelect` (beside the share input, on each person's row, and in the workspace members list) now uses the same select field as "Access ends" and every `OptionsSelect`: a bordered field with a down chevron, through the new `SelectFieldTrigger` they share. A read-only grant can set `roleLabel` (for example "Owner") to show a label other than its role, so the resource's owner can be listed first, and the workspace access summary now sits under the people listed instead of above them.
