# Status

As of 2026-12-05, version 0.1.0 is live, with the fixes from a UI review of
every screen (pull request #11). It passed its device check on the phone: it
reads and writes the vault, the browser supports barcode reading, Open Library
answers, and storage is protected. The vault's INBOX change (pull request #2 in
the vault repository) is merged, so the curator picks up the app's notes from
`inbox/`. The vault token has been renewed, and the device check passed again
with the new one. Barcode scanning works on the phone (see Next).

## Waiting

When the vault token nears its expiry date, renew it: regenerate it on
GitHub (Settings → Developer settings → Fine-grained tokens), paste the new one
into the app at Settings → Change vault or token, and run the check.

## Next

Nothing is planned yet.

Barcode scanning on the S24 works: a scan on 2026-12-05 read the book and showed
its card. The first real scan, before pull request #11, read nothing and showed
no message, and its cause wasn't found. That version of the scanner gave no
feedback, so a reader that failed on every frame looked the same as one still
looking. If a scan fails again, the scan screen now says what the reader is
doing: "Looking for a barcode…" while it reads frames, a hint after 12 seconds
with nothing read, a note when it reads a barcode that isn't an ISBN, and the
reader's own error when it fails on every frame for about three seconds. Note
which one appears here.
