# Status

As of 2026-11-26, version 0.1.0 is live. It passed its device check on the
phone: it reads and writes the vault, the browser supports barcode reading,
Open Library answers, and storage is protected. The vault's INBOX change
(pull request #2 in the vault repository) is merged, so the curator picks up
the app's notes from `inbox/`. The vault token has been renewed, and the device
check passed again with the new one. The first real barcode scan did not work
(see Next).

## Waiting

Pull request #11, fixes from a UI review of every screen: test it on the phone
and merge. On the phone, scan a book (see Next), use Back on a book page opened
from the Desk and from the Read tab, and check the shelf tabs and the Passed
names.

When the vault token nears its expiry date, renew it: regenerate it on
GitHub (Settings → Developer settings → Fine-grained tokens), paste the new one
into the app at Settings → Change vault or token, and run the check.

## Next

Nothing is planned yet. One known problem, not urgent: **barcode scanning on
the S24**. On the first real scan the camera opened, with its frame and the hint
to hold the barcode inside it, but nothing was read: no book card and no message
appeared. The scanner gives no feedback when it finds nothing. It keeps looking
and ignores errors on individual frames, so a detector that fails on every frame
would look the same. (A successful scan looks the book up and shows its card; it
doesn't fill the ISBN field.) The device check only confirms that the browser
supports barcode reading, so it wouldn't catch this.

The scan screen now says what the reader is doing: "Looking for a barcode…"
while it reads frames, a hint after 12 seconds with nothing read, a note when
it reads a barcode that isn't an ISBN, and, when the reader fails on every
frame for about three seconds, a message with the reader's own error. The
browser test covers that last case with a scripted reader that always fails.
The next scan on the S24 should show which of these it is; if it's the error,
note its wording here.
