# The Incredible Art website

A responsive, single-page website for The Incredible Art. The site uses the project photographs supplied in the conversation. No stock or third-party photography is included.

## Preview locally

1. Unzip the folder if you downloaded the ZIP.
2. Open `index.html` in a modern browser.
3. For the most reliable local preview, run a small static server from this folder:
   - Python: `python -m http.server 8000`
   - Then visit `http://localhost:8000`.

## Before publishing

### 1. Set the enquiry email

Open `script.js` and replace the empty value near the top:

```js
const CONTACT_EMAIL = "";
```

with the company's real enquiry address, for example:

```js
const CONTACT_EMAIL = "hello@thecompanydomain.com";
```

The contact form then opens the visitor's default email application with the form details filled in. This static version does not store or transmit form submissions to a server.

### 2. Replace or add business details

The company phone number, address, social links, and domain were not supplied, so the site does not invent them. Add those details when confirmed.

### 3. Photos

All nine gallery images and the two large feature images are based on photographs supplied for this website. They are stored locally in `assets/` and do not hotlink to image search or stock-photo sites.

## Files

- `index.html` – page content and structure
- `styles.css` – responsive styling, visual system and navbar animation
- `script.js` – navbar, gallery search, lightbox, scroll reveals and enquiry form
- `assets/` – locally stored project photographs and favicon

## Deployment

This is a static site and can be hosted on GitHub Pages, Cloudflare Pages, Netlify or any standard web host. Upload the contents of this folder as the site root. No build step is required.
