STEPBible Concordance split package (v1)

The original combined concordance JSON is approximately 30.08 MiB and exceeds GitHub's
25 MB browser-upload limit for a single file.

This package contains two valid JSON datasets:
- STEPBible_Greek_NT_Concordance_v1.json
- STEPBible_Hebrew_OT_Concordance_v1.json

Each file is approximately 15 MiB and is independently valid JSON.

IMPORTANT:
The existing app loader may still expect the original combined filename:
  data/STEPBible_Original_Language_Concordance_v1.json

Do NOT simply replace that file with either split file. The app's installer/loader
must be updated to fetch both files, combine their `entries` arrays, and combine
their `morphologyCodes` objects before saving the combined dataset to IndexedDB.
The metadata fields can be taken from either file (or retained as shared metadata).

Source and attribution:
STEP Bible Data repository; data based on work by Tyndale House Cambridge.
https://github.com/STEPBible/STEPBible-Data
CC BY 4.0 for source datasets; see the app's attribution and license notes.
