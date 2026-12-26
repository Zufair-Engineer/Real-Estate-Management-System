# Account and contact

## Profile

Signed-in users can open **Edit profile** at `/profile` to update their display
name, phone number, and optional profile photo. The email address is read-only.
Photo selection supports JPEG, PNG, and WebP files up to 2 MB. Users can crop
and zoom the square avatar before applying it, preview the current image, and
save changes. Save and validation/API errors are shown in the page.

## Contact

The contact page is currently protected and available at `/contact`. It shows
contact information and a form for name, email, subject, and message. Client
validation requires a name of at least two characters, a valid email, a
subject of at least three characters, and a message of at least ten
characters.

**Current limitation:** submitting a valid form only simulates a short delay
and displays a success notification. It does not send the message to a server
or email service yet.

## Implementation

Main files: `../../pages/profile/EditProfile.jsx`,
`../../utils/avatar.js`, `../../utils/cropAvatar.js`, and
`../../pages/contact/Contact.jsx`.
