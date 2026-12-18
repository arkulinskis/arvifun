# ArviFun

The front door of ArviFun (arvifun.com): one page that lists twenty-seven browser apps in three sections (Games: 15,
Creativity: 8, Social: 4; approved 2026-12-15, master list APP_MAKER/portfolio.json) and sends visitors to each app's
own address. Fifteen live on a subdomain (`<key>.arvifun.com`, or `videoblog.` / `clothes.` where the subdomain is
shorter than the key); twelve kept their own domain and the hub names and links that domain. Each app is its own
Anvil app; this one is the hub and the redirector. Built on
[Anvil](https://anvil.works) as native Anvil Forms (Python + HTML templates, a layout, custom components,
RepeatingPanels). Made 2026-12-09 from the YourUpskill hub.

- **App repo:** github.com/arkulinskis/arvifun (branch `master`). Anvil pulls `master`.
- **Live:** https://arvifun.com (custom domain in Anvil; DNS on Cloudflare, `APP_MAKER/dns/arvifun.py`)

## What it does

**Visitors**
- Landing: the Claw Machine (hero, since 2026-12-18): a 3D arcade claw machine full of toys, one per app; click a toy
  or steer (pad, arrow keys) and press Drop, Lucky grab or Shake machine; the prize you win opens a ticket with a Play
  link through the hub redirect (engine theme/assets/claw3d.js, three.js r128 bundled as three.r128.min.js). Then the
  app list with section filters (Everything, Games, Creativity, Social; Games also has shelf filters Play, Party, Move,
  Make, Unwind), a short-address explainer with the twelve own domains listed, how it works, FAQ.
- Short addresses: `arvifun.com/<key>` and `arvifun.com/<alias>` answer with a 302 to the game's address (server
  routes in `server_code/Redirects.py`). `arvifun.com/#<key or alias>` works too (router.py hands it to the route).

| Game | Address | Alias | .anvil.app fallback |
|---|---|---|---|
| City Fun Time | cityfuntime.arvifun.com | /city | city-fun-time.anvil.app |
| Busy Bun | busybun.com (own domain) | /bun | - |
| Doremi Road | doremiroad.com (own domain) | /piano | - |
| QuickyBricks | quickybricks.com (own domain) | /cubes | - |
| Mafia Camp | mafiacamp.arvifun.com | /mafia | mafia-camp-game.anvil.app |
| PhotoHunt | photohunt.arvifun.com | /hunt | photohunt.anvil.app |
| Snackpuncher | snackpuncher.arvifun.com | /punch | snackpuncher.anvil.app |
| PoundFighter | poundfighter.com (own domain) | /monsters | - |
| Subsudo | subsudo.com (own domain) | /fight | - |
| Humbeat | humbeat.arvifun.com | /music | humbeat.anvil.app |
| ToonyLoony | toonyloony.com (own domain) | /toons | - |
| VRtoToon | vrtotoon.arvifun.com | /vr | vrtotoon.anvil.app |
| ImgNovella | imgnovella.arvifun.com | /novel | imgnovella.anvil.app |
| Campfire | campfire.arvifun.com | /fire | campfire.anvil.app |
| Tai Chi Please | taichiplease.arvifun.com | /taichi | tai-chi-please.anvil.app |

| Creativity | Address | Alias | .anvil.app fallback |
|---|---|---|---|
| Reelstuber | reelstuber.arvifun.com | /reels | - |
| VideoBlog Buddy | videoblog.arvifun.com | /videoblog | - |
| Hookline | hookline.arvifun.com | /hooks | - |
| WallTracer | walltracer.arvifun.com | /trace | - |
| Make Your Own Clothes | clothes.arvifun.com | /clothes | - |
| Yabanana | yabanana.com (own domain) | /lyrics | - |
| OScreenplay | oscreenplay.com (own domain) | /script | - |
| Little Hero App | littleheroapp.com (own domain) | /hero | - |

| Social | Address | Alias | .anvil.app fallback |
|---|---|---|---|
| PerfectCast | perfectcast.arvifun.com | /cast | - |
| Fun To Plan | funtoplan.com (own domain) | /chores | - |
| Plan Friday | planfriday.com (own domain) | /dinner | - |
| Adorable Science | adorablescience.com (own domain) | /science | - |

Subdomain apps without an .anvil.app fallback always go to their subdomain, whatever the admin switch says.

**Admins**
- Admin -> Games: visits per game (last 30 days, all time; one row per game per day in table `clicks`, no personal
  data) and the switch **Subdomains / .anvil.app addresses** (setting `redirect_mode`): while a game's subdomain
  isn't connected in Anvil, send people to the .anvil.app addresses so no link breaks. Own-domain games always go to
  their domain.
- The template's admin tabs: overview, feedback inbox (old), users, demo data (demo people only).

**Adding a game:** add it to `client_code/catalog.py` (GAMES, shelf order; `home` = own domain or None) AND
`server_code/Redirects.py` (GAMES: alias, name, own domain, .anvil.app address), same order; the server test fails if
they differ. For a subdomain game: add the key to `APP_MAKER/dns/arvifun.py` and run `apply`, then set the custom
domain in that game's Anvil app.

## Setting it up in Anvil (once)

1. Anvil editor: **Create app → Clone from GitHub**, paste `https://github.com/arkulinskis/arvifun`.
2. Check the **Users** service (email + password, Continue with Google, sign-up on).
3. Accept the **Schema Mismatch** alert with **"The schema of the source code is correct"**.
4. **App Secrets**: create `admin_emails` = your email (never written in the code). Run it, sign in with **Continue with
   Google** using that email (it becomes the admin), then **Publish**.
5. Admin status report (users, rows, errors): `/_/api/admin/status` while signed in as an admin.
6. Lifetime access ($34, optional): everything stays free until you add the App Secret `stripe_secret_key`.
   Gate a paid feature with `lifetime.gate("Name")` (client) and `Lifetime.unlocked(user)` (server); review buyers
   in Admin → Lifetime sales. Steps: `APP_MAKER/money/lifetime/STRIPE_SETUP.md`.

<!-- libraries:start -->
## Libraries and outside services

What this project uses besides its own code. Generated by `APP_MAKER/tools/libraries.py`; to change it, edit `APP_MAKER/libraries/catalog.py` and re-run the script.

| Name | How it gets in | Used here for |
|---|---|---|
| [Stripe Payment Links](https://stripe.com/payments/payment-links) | Outside web service | A ready-made Stripe checkout page for one product or price, shared as a link. |
| [Google Fonts](https://fonts.google.com) | Loaded from a CDN | Fredoka, Nunito |

**Built into the browser:** localStorage.

**Anvil platform:** Anvil, Anvil Data Tables, Anvil JS bridge (anvil.js), Anvil Secrets, Anvil Users, Anvil Email, Anvil Google service, Anvil HTTP, Anvil timezones (anvil.tz).

**Build and test tools (not shipped):** axe-core, Node.js, Headless Chrome (DevTools Protocol), PyYAML.

<!-- libraries:end -->

## Working on it

See `.claude/skills/arvifun/SKILL.md`. In short:

```
python tools/check.py                    # Anvil's validator, JS syntax, asset hashes, server tests -> ALL CHECKS PASSED
python -I tools/ui_test.py               # the real app in the Anvil App Server (Docker) driven by headless Chrome
python -I tools/ui_test.py --shots DIR   # + screenshots of every page (desktop/phone, light/dark, guest/member)
git push origin master                   # deploy
```

## Project layout

```
client_code/    catalog.py (all 27 apps, 3 sections), startup.py, router.py, state.py, auth.py, legal.py; Layouts/Shell, Pages/*, Components/*, Items/*, Dialogs/*
server_code/    common.py, Redirects.py (routes + visit counts), Accounts.py, Admin.py, DemoData.py, Feedback.py, SchemaCheck.py, legal_server.py
theme/assets/   app.css, icons.css (generated), app-kit.js, theme.css (spinner), icon.svg + PNG icons
tools/          check.py, assets.py, build_icons.py, make_icons.py, ui_test.py + ui/, live/drive.mjs, testing/
```
