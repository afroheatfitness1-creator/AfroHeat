# AfroHeat Fitness website

The website of AfroHeat Fitness, the women-only gym in Addis Ababa: https://www.afroheatfitness.com

It is a plain, fast website with a 3D model of the gym on the home page. There is no framework and no database. Class times come live from TeamUp. Vercel hosts it.

Designed and built by **Fraol T** ([@Fraol123](https://github.com/Fraol123)).

## Run it on your computer

You need [Node.js](https://nodejs.org) 22 or newer.

```
npm ci          # once, to install
npm run dev     # opens the site at http://localhost:4173, with live TeamUp classes
npm test        # checks pictures, links and opening hours
npm run build   # writes the finished site to ./site
```

`npm run dev` picks up changes to `.css` and `.js` files by itself. After changing an `.html` file, `layout.mjs` or the prices, stop it and start it again.

## Publish

Vercel publishes every push to `main`. The settings are in `vercel.json`, so nothing needs to be set in the Vercel dashboard.

1. Make the change on a new branch and run `npm test`.
2. Push the branch. Vercel makes a preview link; check it on a phone.
3. Merge into `main`. The site updates in about a minute.

If something goes wrong: Vercel dashboard → project → Deployments → choose the last good one → **Instant Rollback**.

The website that was here before this one is kept under the tag `old-site`.

## Where to change things

| To change | Go to |
|---|---|
| Prices, plan names, what each plan includes | `src/plans.js` (used by the home page, Prices page and WhatsApp messages) |
| WhatsApp number | `whatsapp` in `src/plans.js` (one place) |
| Phone number (calls and WhatsApp, the same one) | search the project for `997030405` and `0997 03 04 05` |
| Text on a page | `src/pages/<page>.html` |
| Page title and Google description | the first line of `src/pages/<page>.html`; `share` and `shareText` there are the title and text shown when the link is shared |
| Menu, header, footer, phone buttons | `src/layout.mjs` |
| Class times, coaches of a class, free places | **TeamUp**, not here |
| Close for a holiday | cancel all of that day's classes in **TeamUp**, not here |
| Normal opening hours | search for `6AM to 8PM` and `6AM to 12PM`, then `src/hours.js` and `src/parts/gym.json` |
| Times shown when TeamUp is down | `USUAL` in `src/schedule.js` |
| Address, map link | search for `Liko Building` and `maps.app.goo.gl`, then `src/parts/gym.json` |
| Coaches' story, photos and certification cards | `src/parts/coaches.html`, `src/img/` |
| Transformations photos | `src/parts/transformations.html`, `src/img/transformations/` |
| The four photos on the home page | `src/parts/deck.html`, cropped in `src/img/deck/` so the subject is on the left: the next card covers the right side |
| Gallery photos | `src/parts/gallery.html`, `src/img/gallery/` |
| Colours of the 3D home page sections | `BG` and `FILL` in `src/main.js` |
| Picture shown when a link is shared | `tools/share-picture.mjs` explains how |

Pages can use these placeholders: `{{part:name}}` puts in `src/parts/name.html`, `{{wa:Your message}}` makes a WhatsApp link with that message, `{{ask}}` is the general WhatsApp question, `{{trial}}` is the Get a Free Trial button.

To add a page, copy a file in `src/pages/`, change the first line, and add it to `NAV` in `src/layout.mjs` if it belongs in the menu. The sitemap updates itself.

## How it is built

```
api/schedule.mjs     asks TeamUp for five weeks of classes (runs on Vercel, answers are kept for one minute)
build.mjs            puts the site together with esbuild
src/layout.mjs       page head, header, footer, sitemap
src/pages/           one file per page
src/parts/           sections used by the pages
src/app.css          all styles
src/main.js          home page script
src/page.js          script for the other pages (no 3D, so they open fast)
src/shared.js        phone menu, opening line, next class
src/schedule.js      the booking calendar
src/hours.js         open or closed, decided by TeamUp
src/world.js         3D: camera, light, scrolling between rooms
src/rooms.js         3D: gym floor, studio, kickboxing
src/comfort.js       3D: glam room, massage room, children's room
src/building.js      3D: Liko Building at the end
src/space.js, people.js, kit.js    3D: equipment, figures, helpers
src/coaches.js       coaches scene and cards
test/                the checks behind npm test
vercel.json          Vercel settings and the addresses of the old site (/services, /events, /contact)
```

### TeamUp

The site reads the public timetable only, so it needs no password. Booking happens on TeamUp's own page. The provider number is in `api/schedule.mjs`. Two optional settings can be added in Vercel, never in the code: `TEAMUP_PROVIDER_ID`, and `TEAMUP_TOKEN` for classes that are not listed publicly.

- A Monday to Saturday with no classes in TeamUp shows as closed.
- If TeamUp cannot be reached, the calendar shows the usual times and says so.

### Address of the site

Links, the sharing picture and the sitemap use `https://www.afroheatfitness.com`. To build for another address, set `SITE_URL`.

## Design rules

- Colours come from the AfroHeat posters: purples `#2a1048` `#3c1662` `#4a1a82`, pinks `#f2c6d8` `#f60696`, orange `#ee3a12`, lime `#c0f675`, aqua `#5adeea`, cream `#ead2ae`. No yellow.
- Text is set in Helvetica Neue, with Inter where a device does not have it. The logo is drawn in `src/logo.js`; do not stretch it or retype it in a font.
- Words never sit on top of the 3D equipment.
- Text must stay easy to read: keep a contrast of at least 4.5 to 1.
- Everything must work at 360 pixels wide, and for people who turn off animations.

## Content rules from the gym

- "Get a Free Trial" is the main button on every page. Its text and WhatsApp message are two lines, `OFFER` and `OFFER_MESSAGE`, in `src/layout.mjs`. Offers change with the season, so when the trial stops, change those two lines and the last line of the price picker (`src/parts/plans.html`). The trial is one gym visit and one class.
- "Gym-only access" does not include classes, and its list does not offer a pause. The longest pause on any plan is 4 weeks.
- The Build Muscle Burn Fat program (BUMBUFA) is the membership with the gym and the classes. It used to be called "Gym plus class pass".
- The coaches' cards list only what their certificates and CVs say. Hamrawit's ISSA certificate ends in August 2027, Fre's two in May 2028: update the cards when they are renewed.
- Only use photos of the new gym (Liko Building).
- Only use photos of members who agreed to be on the website.
- The About page says AfroHeat started "eight years ago", written at the end of 2026. Raise the number each year, in `src/parts/coaches.html` and `src/pages/about.html`.

## Never put in this project

Passwords, TeamUp or Vercel tokens, or members' details. Secret settings belong in Vercel → Settings → Environment Variables.
