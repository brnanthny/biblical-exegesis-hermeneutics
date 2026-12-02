BIBLICAL EXEGESIS STUDY ASSISTANT — ANDROID PWA 2.6.2
===================================================

WHAT IS INCLUDED
- Mobile-first installable Progressive Web App.
- KJV reader and search, plus Ang Dating Biblia (1905) download/import.
- Parallel English–Tagalog reading and an interlinear display mode.
- Verse Background & Exegetical Context worksheet.
- Greek/Hebrew word-study and STEP Bible concordance search.
- 13-question observation/exegesis worksheet, doctrine and sermon/lesson builders.
- Save, import, export, and ChatGPT prompt handoff.
- Offline app shell and locally stored Bible/concordance data after installation.

VERSION 2.3.1 DATABASE UPLOAD FIX
The original combined Greek/Hebrew concordance JSON was over 25 MB, exceeding GitHub's browser upload limit for an individual file. This release replaces it with two files:
- data/STEPBible_Greek_NT_Concordance_v1.json
- data/STEPBible_Hebrew_OT_Concordance_v1.json

Each file is below 25 MB. In the app, press "Install Greek & Hebrew Databases". The app downloads both files, validates their language and structure, merges them in the browser, and saves the combined database in IndexedDB for offline use. Do not rename either data file or upload only one of them.

IMPORTANT AI LIMITATION
This is not an embedded AI model. It does not use ChatGPT credentials, private ChatGPT history, or a paid API. It prepares prompts for you to send to ChatGPT manually. Offline features include locally installed Bible/data reading, search, study notes, and prompt creation; AI-generated answers require an AI service.

KJV / ADB LIBRARIES
Use the reader's download buttons to install the KJV and Ang Dating Biblia (1905) while online. They are stored locally for offline use after successful installation. First download requires an internet connection.

INSTALL / DEPLOY TO GITHUB PAGES
1. Extract this ZIP.
2. Upload the contents of the extracted folder (not the containing folder itself) to the root of your GitHub repository.
3. Upload both JSON files inside data/ as well as the other app files. Keep the data/ and icons/ folders.
4. In GitHub: Settings > Pages > Deploy from a branch > main > /(root) > Save.
5. Wait for GitHub Pages deployment, then open the published HTTPS URL.
6. On the device, refresh the app and press "Install Greek & Hebrew Databases" once while online.

IMPORTANT
- Replace the old files in the repository; do not leave the old combined 31 MB concordance JSON in data/.
- Do not upload the ZIP itself as the website content.
- Existing IndexedDB data may remain on a device; if the app displays an older version, close/reopen the PWA and refresh the site.

SOURCE / LICENSING
See LICENSE-NOTES.txt for source attribution, textual-basis notes, and license information. The concordance is derived from STEPBible-Data; retain the included attribution and license notes when redistributing.


VERSION 2.4.0 ADDITIONS
- Commentary workspace: prepare a source-grounded AI commentary prompt for a selected KJV passage, record the commentary source/author, and save/load notes locally by passage reference.
- Commentary read-aloud: uses the browser/device Web Speech API when available. Available languages and voice quality depend on the installed browser/system voices.
- Original-language pronunciation: the Greek/Hebrew word detail panel includes a synthesized pronunciation control using an available el-GR or he-IL voice. This is a modern/device-generated approximation, not reconstructed ancient audio.
- No copyrighted commentary library or paid AI voice model is bundled. AI commentary is generated only after the user copies the prompt to their own ChatGPT session.
- For historical accuracy, AI prompts instruct the model not to invent quotations, parsing, lexical definitions, historical details, source citations, or commentator attributions.


VERSION 2.5.0 BUILD NOTES
- Based on the supplied Version 2.4.0 archive.
- Adds a Biblical Hebrew reference guide covering consonants, niqqud, shewa, dagesh, Begadkephat, and contextual matres lectionis.
- Clarifies that STEPBible Hebrew glosses are not complete lexical definitions; extended Hebrew definitions were excluded in the supplied dataset for permission reasons.
- Adds the supplied Garner–Howes Baptist Commentary 1.2 as an offline searchable database.
- The SQLite/.twm source module was inspected; its RTF commentary records were converted to UTF-8 plain text and indexed by the source module's book, chapter, and inclusive verse ranges.
- Includes 11,631 searchable entries from 66 books and all 1,189 Bible chapters. One empty source record was excluded from the searchable dataset.
- Search accepts references such as Matthew 9:35-38, Galatians 5:16, or a whole chapter such as Genesis 1. Entries are displayed separately from user notes and AI-generated material.
- Selected Garner–Howes entries can be included in the manually prepared ChatGPT commentary prompt. The PWA does not generate AI commentary by itself.
- The compressed commentary database is precached by the service worker. Offline availability requires a successful app installation/cache update while online.
- The publisher describes the digital edition as public domain. Author identity is Baptist, but the individual authors' non-Calvinistic positions have not been independently verified; the app does not label this commentary as definitively non-Calvinistic.
- Existing Version 2.4.0 features, the previous 2.5.0 Hebrew guide, and bundled STEPBible concordance datasets are retained. TSK and a new independent Greek lexicon are not included.


VERSION 2.6.0 ADDITIONS
- Greek Grammar Library: Koine Greek alphabet, breathing marks, accents, nominal morphology, verbal categories, participles, infinitives, clauses, and interpretive cautions.
- Hebrew Grammar Library: consonants, niqqud, shewa, dagesh, Begadkephat, matres lectionis, nominal and verbal morphology, and syntax.
- Grammar & Text Analyzer: enter a Bible reference such as Matthew 9:35-38 or Genesis 1:1-3. The analyzer uses the locally installed KJV and the matching STEPBible ordered Greek/Hebrew data.
- 13-question observation report retains the established question wording and order. It reports passage observations and explicitly marks historical/contextual questions that require external verification.
- The analyzer displays only fields actually supplied by the dataset. Morphology codes are not automatically expanded where a verified code table is unavailable. Hebrew glosses are not treated as complete lexical definitions.
- To use the original-language analyzer offline, install the Ordered Greek NT Text and Ordered Hebrew OT Text from the KJV Bible tab while online. The KJV must also be installed for the 13-question report.
- The Grammar Library is an instructional reference, not a substitute for a standard Greek or Hebrew grammar. Pronunciation systems and reconstructed historical pronunciation must not be conflated.


VERSION 2.6.2 GRAMMAR ENHANCEMENTS
- Expands the Koine Greek reference with diphthongs, diaeresis, iota subscript, accentuation, declension patterns, irregular/contract/mi-verbs, principal parts, augment, reduplication, verbal aspect, participles, infinitives, conditional clauses, and discourse.
- Expands the Biblical Hebrew reference with composite shewas, qamets/qamets qatan, syllable structure, Masoretic accents, construct chains, pronominal suffixes, weak-root classes, clause syntax, and discourse.
- Adds a Grammar Examples Library using exact source fields from bundled STEPBible ordered-text records: Galatians 5:16, Matthew 9:35, Genesis 1:1, and Genesis 1:3.
- Adds analysis checklists that separate observed morphology, syntactical inference, contextual meaning, and exegetical conclusion.
- Adds links to supplementary grammar resources. These resources are external links; no copyrighted grammar text is bundled.
- Important limitation: this remains an instructional grammar reference, not a complete academic grammar. The app preserves source morphology codes but does not claim to decode every code or automatically parse syntax. Always consult a recognized grammar and morphology key for advanced analysis.


VERSION 2.6.2 ADDITION
The 13 Exegesis Questions now have an automatic preliminary answer generator. Enter or paste a KJV passage in the Study Workspace; when the passage field changes, draft answers populate all 13 question fields. You can also use the Generate Answers to All 13 Questions button. These are rule-based textual observations with explicit evidence limits, not AI-generated or independently researched conclusions. Review every answer and use the ChatGPT handoff for deeper grammatical-historical analysis.
