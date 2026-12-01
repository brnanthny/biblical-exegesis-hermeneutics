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
