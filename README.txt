BIBLICAL EXEGESIS STUDY ASSISTANT — ANDROID PWA 2.1
===================================================

WHAT IS INCLUDED
- Mobile-first installable Progressive Web App.
- KJV Bible reader and search.
- 13-question observation/exegesis worksheet.
- Greek/Hebrew word-study worksheet with anti-fabrication safeguards.
- Doctrinal analysis prompt builder.
- Sermon and Sunday School lesson builder.
- Editable study profile and doctrinal framework.
- Save, import, and export studies locally.
- ChatGPT prompt handoff: copies the prompt and opens ChatGPT. You manually choose a conversation and paste.
- Offline app shell and locally stored KJV corpus after first download.

IMPORTANT AI LIMITATION
This is not an embedded AI model. It does not use ChatGPT credentials, private ChatGPT history, or a paid API. It prepares prompts for you to send to ChatGPT manually. Offline features include Bible reading, search, study notes, and prompt creation; AI-generated answers require an AI service.

KJV LIBRARY
On first use, press "Download / Update KJV". The app fetches the KJV JSON (about 4.1 MB) from Offline Bible / eBible.org and stores it in IndexedDB. An internet connection is required for the first download. After that, the KJV reader and search work offline on that browser/device.
If the download fails, visit https://offlinebible.org/download/ on the phone, download the KJV JSON file (kjv.json), return to this app and use "Import KJV JSON".
The KJV is public domain outside the United Kingdom. UK Crown rights restrictions may apply to printing. Source and licensing information: https://offlinebible.org/download/

INSTALL / DEPLOY TO GITHUB PAGES
1. Extract this ZIP.
2. Upload the contents of the extracted folder (not the containing folder itself) to the root of your GitHub repository.
3. In GitHub: Settings > Pages > Deploy from a branch > main > /(root) > Save.
4. Wait for GitHub Pages deployment.
5. Open the published HTTPS URL on Android Chrome.
6. Tap Download / Update KJV once.
7. In Chrome menu, choose "Add to Home screen" or "Install app".
8. Open it from the home screen and test offline mode after the KJV has downloaded.

CUSTOM DOMAIN
Leave Custom Domain blank unless you own and have configured a domain. It is not required.

NOJEKYLL
An empty .nojekyll file is included. It tells GitHub Pages not to run Jekyll processing on the static app files.

LOCAL STORAGE / BACKUP
Studies, profile, and KJV are stored on this browser/device. They do not sync automatically to another phone or computer. Use Export All Studies (JSON) for backup. Clearing browser site data may erase locally stored information.

VERSION 1.0
Keep your existing Version 1.0 GitHub deployment and ZIP as a backup until Version 2.1 is tested successfully.

TROUBLESHOOTING
- If KJV download fails: try again on a stable connection, or download/import kjv.json manually.
- If ChatGPT does not open: allow pop-ups for the GitHub Pages site, then use Copy Only and open https://chatgpt.com/ yourself.
- If install is unavailable: open the HTTPS GitHub Pages URL in Chrome and use the browser menu > Add to Home screen.
- If offline reading fails after download: open the app online once, confirm KJV status says saved locally, then close and reopen the installed app.

This software is provided as a study aid. Always verify biblical quotations, original-language claims, and historical assertions against reliable sources.


VERSION 2.2.0 - GREEK & HEBREW CONCORDANCE MODULE
A new Concordance tab has been added. It supports local JSON dataset import, offline searching by lemma, original form, transliteration, Strong's number, or English gloss, occurrence details, and source/edition display.
The module includes a link to STEP Bible for online consultation. This release does NOT bundle STEP Bible datasets or claim that the local concordance is populated. Use the supplied CONCORDANCE-DATA-FORMAT.json as the import format reference only; its sample entry is illustrative.
See LICENSE-NOTES.txt for source and attribution notes. Check the license of each dataset before importing or redistributing it.


VERSION 2.2.1 DATABASE UPDATE
The Concordance tab now includes the STEPBible Greek New Testament (TAGNT) and Hebrew Old Testament (TAHOT) lexical/occurrence database.
After deployment, open Concordance and select "Install Greek & Hebrew Databases" while online. Wait for the success message.
The data is then stored in IndexedDB on that device and can be searched offline.
Database file: data/STEPBible_Original_Language_Concordance_v1.json
Approximate uncompressed JSON size: 32 MB.
See LICENSE-NOTES.txt for attribution, data transformations, and limitations.


VERSION 2.3.0 ADDITIONS
- Ang Dating Biblia (1905) download button. The ADB text is downloaded from getBible.net on first use and stored in IndexedDB for offline reading.
- Reader modes: KJV Reading, English-Tagalog parallel display, and Interlinear verse-level display.
- Interlinear records show Greek for NT verses and Hebrew for OT verses from the installed STEPBible concordance. These are verse-level occurrence records, not guaranteed word-for-word alignment.
- Verse Background & Exegetical Context prompt builder prepares a source-grounded grammatical-historical study prompt for manual ChatGPT handoff. It does not generate AI commentary inside the PWA.
- ADB source: https://api.getbible.net/v2/tagalog.json. Translation metadata identifies Ang Dating Biblia (1905), public domain, transcription typed from the Ang Biblia Tagalog by Richard & Dolores Long. See LICENSE-NOTES.txt.


VERSION 2.3.0 — BILINGUAL READER, ORDERED INTERLINEAR TEXT, AND EXEGETICAL CONTEXT
- Added Ang Dating Biblia (1905), retrieved from the getBible v2 public JSON endpoint, normalized to the app's 66-book structure, and stored locally in IndexedDB.
- Reader display modes: KJV Reading; English–Tagalog parallel view; Interlinear view with KJV + ADB 1905 + ordered original-language words. Desktop shows KJV and ADB in two columns; mobile stacks them.
- Added separate on-demand installation of ordered Greek NT and Hebrew OT verse text. The Greek data preserves the source's word order and includes translation gloss, Strong's ID, morphology and edition labels. The Hebrew data preserves source word order and includes Hebrew form, transliteration, translation rendering, Strong's ID and morphology. Tap a word to inspect details; full concordance details appear when the concordance index is also installed.
- Greek source includes multiple editions (NA27/28, TR, SBL, Byzantine, WH, Tregelles and others) and is not a pure Textus Receptus transcription. Hebrew source is STEPBible TAHOT, based on Leningrad Codex / Westminster data with source-specific notes. Greek versification can differ from KJV at some passages.
- The original-language words are displayed in source order, but the KJV and ADB translations are not asserted to align word-for-word.
- Added Verse Background & Exegetical Context prompt builder. It combines KJV and ADB text, adds installed ordered Greek/Hebrew source words when available, and prepares a grammatical-historical prompt for manual ChatGPT handoff. Editable background notes can be saved locally by passage reference. It does not generate AI commentary inside the PWA.
- Ordered source files are gzip-compressed and installed separately: Greek about 1.0 MB compressed; Hebrew about 10.4 MB compressed. Decompression requires browser support for DecompressionStream.
