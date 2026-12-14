# Log website requests to Google Sheets

Every request and join form sent from the website can also be saved as a row in the
**Website log** tab of the *Kuch Bhi tracker* sheet, so nothing gets lost in WhatsApp.

It takes about 5 minutes, once:

1. Open the *Kuch Bhi tracker* sheet in Google Sheets.
2. **Extensions → Apps Script**. Delete what's there and paste in all of `Code.gs`. Press **Save**.
3. **Deploy → New deployment**. Click the gear next to "Select type" and choose **Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
4. Press **Deploy**, then **Authorize access** and allow it (Google warns because you wrote
   the script yourself: choose *Advanced → Go to … (unsafe)*; it only touches this sheet).
5. Copy the **Web app URL** (it ends in `/exec`).
6. In `index.html`, find `const SHEET_URL='';` and paste the URL between the quotes. Commit and push.

To test: send a request from the website, then look at the Website log tab.
If you change `Code.gs` later, use **Deploy → Manage deployments → Edit → New version**
so the same URL keeps working.
