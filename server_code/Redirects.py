"""The redirector: arvifun.com/<key> or /<alias> -> the app's address (302, counted per day).

ArviFun lists games, creativity apps and social apps. An app's address is https://<sub>.arvifun.com/ (sub = the key,
or SUBS[key] where the subdomain is shorter), or its own domain for the ones that kept one (busybun.com, ...).
While the subdomains aren't connected yet, an admin can switch the hub to send visitors to those apps' .anvil.app
addresses instead (Admin -> Games); apps without an .anvil.app address and own-domain apps ignore the switch. The
keys, aliases, subdomains and domains match client_code/catalog.py (tested).
"""
import datetime as dt

import anvil
import anvil.server
from anvil.tables import app_tables

from . import common as C

DOMAIN = "arvifun.com"
# key: (alias, name, own domain or None, the app's .anvil.app address or None)
GAMES = {
    "cityfuntime": ("city", "City Fun Time", None, "https://city-fun-time.anvil.app"),
    "busybun": ("bun", "Busy Bun", "busybun.com", None),
    "doremiroad": ("piano", "Doremi Road", "doremiroad.com", None),
    "quickybricks": ("cubes", "QuickyBricks", "quickybricks.com", None),
    "mafiacamp": ("mafia", "Mafia Camp", None, "https://mafia-camp-game.anvil.app"),
    "photohunt": ("hunt", "PhotoHunt", None, "https://photohunt.anvil.app"),
    "photobooth": ("booth", "Photobooth", None, None),
    "snackpuncher": ("punch", "Snackpuncher", None, "https://snackpuncher.anvil.app"),
    "poundfighter": ("monsters", "PoundFighter", "poundfighter.com", None),
    "subsudo": ("fight", "Subsudo", "subsudo.com", None),
    "humbeat": ("music", "Humbeat", None, "https://humbeat.anvil.app"),
    "toonyloony": ("toons", "ToonyLoony", "toonyloony.com", None),
    "vrtotoon": ("vr", "VRtoToon", None, "https://vrtotoon.anvil.app"),
    "imgnovella": ("novel", "ImgNovella", None, "https://imgnovella.anvil.app"),
    "campfire": ("fire", "Campfire", None, "https://campfire.anvil.app"),
    "taichiplease": ("taichi", "Tai Chi Please", None, "https://tai-chi-please.anvil.app"),
    # Creativity (the subdomain apps' old .anvil.app names are gone: no fallback)
    "reelstuber": ("reels", "Reelstuber", None, None),
    "videoblogbuddy": ("videoblog", "VideoBlog Buddy", None, None),
    "hookline": ("hooks", "Hookline", None, None),
    "walltracer": ("trace", "WallTracer", None, None),
    "makeyourownclothes": ("clothes", "Make Your Own Clothes", None, None),
    "yabanana": ("lyrics", "Yabanana", "yabanana.com", None),
    "oscreenplay": ("script", "OScreenplay", "oscreenplay.com", None),
    "littleherobooks": ("hero", "Little Hero App", "littleheroapp.com", None),
    # Social
    "perfectcast": ("cast", "PerfectCast", None, None),
    "funtoplan": ("chores", "Fun To Plan", "funtoplan.com", None),
    "planfriday": ("dinner", "Plan Friday", "planfriday.com", None),
    "adorablescience": ("science", "Adorable Science", "adorablescience.com", None),
}
# where the arvifun.com subdomain isn't the key
SUBS = {"videoblogbuddy": "videoblog", "makeyourownclothes": "clothes"}
MODES = ("subdomain", "anvil")


def mode():
    m = C.get_setting("redirect_mode", "subdomain")
    return m if m in MODES else "subdomain"


def target(key, how=None):
    alias, name, home, anvil_url = GAMES[key]
    if home:
        return "https://%s/" % home
    if (how or mode()) == "anvil" and anvil_url:
        return anvil_url + "/"
    return "https://%s.%s/" % (SUBS.get(key, key), DOMAIN)


def count(key, day=None):
    day = day or C.now().date()
    r = app_tables.clicks.get(game=key, day=day)
    if r is None:
        app_tables.clicks.add_row(game=key, day=day, n=1)
    else:
        r["n"] = (r["n"] or 0) + 1


def go(key):
    """The redirect response for one app (counting never blocks the visitor)."""
    try:
        count(key)
    except Exception as e:  # noqa: BLE001 (a missing table before the schema is accepted)
        print("count failed for %s: %s" % (key, e))
    return anvil.server.HttpResponse(302, "", headers={"Location": target(key), "Cache-Control": "no-store"})


def _handler(key):
    def handler(**kw):
        return go(key)
    handler.__name__ = "go_" + key
    return handler


_route = getattr(anvil.server, "route", None)
if _route is not None:
    for _key, (_alias, _name, _home, _url) in GAMES.items():
        _route("/" + _key)(_handler(_key))
        _route("/" + _alias)(_handler(_key))


@anvil.server.callable(require_user=True)
def admin_games():
    """Per app: visits in the last 30 days and all time, where the hub sends people now."""
    C.require_admin()
    since = C.now().date() - dt.timedelta(days=29)
    month, total = {}, {}
    for r in app_tables.clicks.search():
        k = r["game"]
        total[k] = total.get(k, 0) + (r["n"] or 0)
        if r["day"] and r["day"] >= since:
            month[k] = month.get(k, 0) + (r["n"] or 0)
    how = mode()
    rows = [{"key": k, "name": name, "alias": alias, "month": month.get(k, 0), "total": total.get(k, 0),
             "target": target(k, how).rstrip("/").replace("https://", "")}
            for k, (alias, name, home, url) in GAMES.items()]
    return {"mode": how, "games": rows, "month": sum(month.values()), "total": sum(total.values())}


@anvil.server.callable(require_user=True)
def set_redirect_mode(how):
    C.require_admin()
    if how not in MODES:
        return C.fail("Choose subdomains or .anvil.app addresses.")
    C.set_setting("redirect_mode", how)
    return C.ok(mode=how)


def month_visits():
    since = C.now().date() - dt.timedelta(days=29)
    return sum((r["n"] or 0) for r in app_tables.clicks.search() if r["day"] and r["day"] >= since)
