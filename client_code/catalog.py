"""Everything on the ArviFun shelf, in shelf order (the landing's tile wall and app list draw from this).

ArviFun has three sections: Games (sixteen games and toys), Creativity (eight apps for making things) and Social
(four apps for doing things with other people). Each one is its own Anvil app. Most live on an arvifun.com subdomain
(https://<sub>.arvifun.com, where <sub> is the key unless the entry names a "sub"); the rest keep the domain they
already had (busybun.com, yabanana.com, ...), and ArviFun lists that domain. Short addresses on the hub
(arvifun.com/<key> and arvifun.com/<alias>) are answered by server_code/Redirects.py, which keeps the same keys,
aliases, subdomains and domains: tools/testing/test_server.py fails if the two lists drift apart.
"""

DOMAIN = "arvifun.com"

SECTIONS = [
    ("all", "Everything"),
    ("games", "Games"),
    ("create", "Creativity"),
    ("social", "Social"),
]

# the Games section's own shelves (the shelf filter shows while Games is picked)
SHELVES = [
    ("all", "All games"),
    ("play", "Play"),
    ("party", "Party"),
    ("move", "Move"),
    ("make", "Make"),
    ("calm", "Unwind"),
]

# section: games / create / social. shelf: a Games shelf, or the section for the other two (it picks the colour).
# home: None = lives at <sub>.arvifun.com (sub defaults to the key); a domain = keeps its own domain
GAMES = [
    {"key": "cityfuntime", "alias": "city", "name": "City Fun Time", "section": "games", "shelf": "play", "home": None,
     "kind": "3D life sim",
     "line": "Your real neighbourhood rebuilt in 3D: errands, friends, love, businesses and 150+ missions.",
     "who": "Teens and grown-ups"},
    {"key": "busybun", "alias": "bun", "name": "Busy Bun", "section": "games", "shelf": "play", "home": "busybun.com",
     "kind": "Arcade adventure",
     "line": "A little bao bun runs errands, smashes pest nests and reaches the steamer: 16 worlds, 118 levels.",
     "who": "Kids and families"},
    {"key": "doremiroad", "alias": "piano", "name": "Doremi Road", "section": "games", "shelf": "play", "home": "doremiroad.com",
     "kind": "Piano game",
     "line": "Play notes and chords on a MIDI keyboard, computer keys or touch screen to conquer the Realm of Harmony.",
     "who": "Piano beginners of any age"},
    {"key": "quickybricks", "alias": "cubes", "name": "QuickyBricks", "section": "games", "shelf": "play", "home": "quickybricks.com",
     "kind": "Silly 3D cubes",
     "line": "Roll, doodle and hatch a giggly family of squishy cubes, then hold hands to make cube babies.",
     "who": "Little kids with a grown-up"},
    {"key": "mafiacamp", "alias": "mafia", "name": "Mafia Camp", "section": "games", "shelf": "party", "home": None,
     "kind": "Video party game",
     "line": "3 to 10 friends on one video call, secret roles and a game of Mafia at Camp Moonlake. No accounts.",
     "who": "Friends, teams and game nights"},
    {"key": "photohunt", "alias": "hunt", "name": "PhotoHunt", "section": "games", "shelf": "party", "home": None,
     "kind": "Photo scavenger hunt",
     "line": "Snap things at home in five minutes; kids scan a QR code and race to find and photograph them.",
     "who": "Birthday parties and rainy days"},
    {"key": "photobooth", "alias": "booth", "name": "Photobooth", "section": "games", "shelf": "party", "home": None,
     "kind": "Party photobooth",
     "line": "Bunny ears that follow your face, strips, GIFs and boomerangs, and a live photo wall for the party.",
     "who": "Weddings, office parties and birthdays"},
    {"key": "snackpuncher", "alias": "punch", "name": "Snackpuncher", "section": "games", "shelf": "move", "home": None,
     "kind": "VR punching quest",
     "line": "Punch a horde of cartoon fast food across ten lands on Meta Quest. Also plays on screens.",
     "who": "VR owners who want a workout"},
    {"key": "poundfighter", "alias": "monsters", "name": "PoundFighter", "section": "games", "shelf": "move", "home": "poundfighter.com",
     "kind": "Workout monster game",
     "line": "Micro workouts at your desk or in bed, counted by voice, to capture 36 monsters.",
     "who": "Busy people who sit a lot"},
    {"key": "subsudo", "alias": "fight", "name": "Subsudo", "section": "games", "shelf": "move", "home": "subsudo.com",
     "kind": "Virtual fight club",
     "line": "Record a shadow-boxing round on camera, send it as a challenge and climb the city rankings.",
     "who": "Shadow boxers and friendly rivals"},
    {"key": "humbeat", "alias": "music", "name": "Humbeat", "section": "games", "shelf": "make", "home": None,
     "kind": "Music maker",
     "line": "Pick a style from hopecore to heavy metal, sing with auto-tune and hum a melody into any instrument.",
     "who": "Anyone who hums in the shower"},
    {"key": "toonyloony", "alias": "toons", "name": "ToonyLoony", "section": "games", "shelf": "make", "home": "toonyloony.com",
     "kind": "Cartoon studio for kids",
     "line": "Build characters with joints and sticks, then drag them around to record your own cartoon.",
     "who": "Kids who like to draw"},
    {"key": "vrtotoon", "alias": "vr", "name": "VRtoToon", "section": "games", "shelf": "make", "home": None,
     "kind": "3D cartoon studio",
     "line": "Perform every character yourself in a VR headset or with the mouse, then export the film.",
     "who": "Animators and VR tinkerers"},
    {"key": "imgnovella", "alias": "novel", "name": "ImgNovella", "section": "games", "shelf": "make", "home": None,
     "kind": "Visual novel maker",
     "line": "Scenes, characters, branching choices and endings, shared as a link or a playable game. No scripting.",
     "who": "Writers and story game fans"},
    {"key": "campfire", "alias": "fire", "name": "Campfire", "section": "games", "shelf": "calm", "home": None,
     "kind": "Live campfire",
     "line": "A fluid-simulated fire with crackles, charring logs, three campsites and a sleep timer.",
     "who": "Anyone winding down"},
    {"key": "taichiplease", "alias": "taichi", "name": "Tai Chi Please", "section": "games", "shelf": "calm", "home": None,
     "kind": "Gentle tai chi",
     "line": "Morning tai chi in a bamboo forest with a 3D teacher: qigong, lymph self-massage and the 24-step form.",
     "who": "Beginners and stiff backs"},
    # ---- Creativity
    {"key": "reelstuber", "alias": "reels", "name": "Reelstuber", "section": "create", "shelf": "create", "home": None,
     "kind": "Reels maker",
     "line": "Drop in a long video: it finds the best moments, crops them to 9:16, adds captions and exports MP4 reels.",
     "who": "YouTubers, podcasters and streamers"},
    {"key": "videoblogbuddy", "alias": "videoblog", "name": "VideoBlog Buddy", "section": "create", "shelf": "create",
     "home": None, "sub": "videoblog",
     "kind": "Screen recorder and editor",
     "line": "Record your screen and camera, edit, then publish YouTube videos, Shorts and Reels. Recordings stay on your computer.",
     "who": "People who make videos about the apps they build"},
    {"key": "hookline", "alias": "hooks", "name": "Hookline", "section": "create", "shelf": "create", "home": None,
     "kind": "LinkedIn writing studio",
     "line": "Hooks that survive the see-more fold, posts in your own voice, a calm calendar and honest analytics.",
     "who": "Professionals and founders who post on LinkedIn"},
    {"key": "walltracer", "alias": "trace", "name": "WallTracer", "section": "create", "shelf": "create", "home": None,
     "kind": "VR wall tracing",
     "line": "Pin a picture to your real wall with a Quest headset, put the controllers down and trace it with a pencil.",
     "who": "DIY muralists and parents painting a kid's room"},
    {"key": "makeyourownclothes", "alias": "clothes", "name": "Make Your Own Clothes", "section": "create", "shelf": "create",
     "home": None, "sub": "clothes",
     "kind": "Sewing patterns",
     "line": "Made-to-measure sewing patterns, a 3D fitting on a mannequin with your measurements and a step-by-step making book.",
     "who": "Home sewists, from beginners to pattern drafters"},
    {"key": "yabanana", "alias": "lyrics", "name": "Yabanana", "section": "create", "shelf": "create", "home": "yabanana.com",
     "kind": "Lyrics over beats",
     "line": "Write bars, poems and hooks over twelve beats with rhymes, similes and metaphors on tap, then share them.",
     "who": "Rappers, poets and songwriters"},
    {"key": "oscreenplay", "alias": "script", "name": "OScreenplay", "section": "create", "shelf": "create",
     "home": "oscreenplay.com",
     "kind": "Screenwriting studio",
     "line": "Story sparks you can remix, characters that react like people, structure guides and a proper script editor.",
     "who": "Screenwriters working alone on a script"},
    {"key": "littleherobooks", "alias": "hero", "name": "Little Hero App", "section": "create", "shelf": "create",
     "home": "littleheroapp.com",
     "kind": "Picture books starring your child",
     "line": "Design a cartoon look-alike of your child, then read, colour or print fairy tales starring them, or write your own.",
     "who": "Parents and grandparents of kids aged 3 to 6"},
    # ---- Social
    {"key": "perfectcast", "alias": "cast", "name": "PerfectCast", "section": "social", "shelf": "social", "home": None,
     "kind": "Romantasy fan-casting",
     "line": "Dream-cast every character of the newest romantasy books, make a collage and see the fans' pick for each role.",
     "who": "Romantasy readers and BookTok fans"},
    {"key": "funtoplan", "alias": "chores", "name": "Fun To Plan", "section": "social", "shelf": "social",
     "home": "funtoplan.com",
     "kind": "Family chore board",
     "line": "One shared board for chores, events and wish lists, with family chat, turn-taking tasks and brownie points.",
     "who": "Families and households of 2 to 4"},
    {"key": "planfriday", "alias": "dinner", "name": "Plan Friday", "section": "social", "shelf": "social",
     "home": "planfriday.com",
     "kind": "Weekend dinner planner",
     "line": "Send one link on Friday: friends pick the day and say what they're bringing. Guests need no account.",
     "who": "Hosts who want friends over this weekend"},
    {"key": "adorablescience", "alias": "science", "name": "Adorable Science", "section": "social", "shelf": "social",
     "home": "adorablescience.com",
     "kind": "Community science news",
     "line": "Cheerful, well-sourced science stories that anyone can write and a Lab Director reviews before they go live.",
     "who": "Science fans, students and writers"},
]


def address(game):
    """Where an app lives, without https://: its own domain, or <sub>.arvifun.com (sub defaults to the key)."""
    return game["home"] or "%s.%s" % (game.get("sub") or game["key"], DOMAIN)


def shelf_name(shelf):
    return dict(SHELVES).get(shelf) or dict(SECTIONS).get(shelf, "")


def section_name(section):
    return dict(SECTIONS).get(section, "")


def count(section="all"):
    return len([g for g in GAMES if section == "all" or g["section"] == section])


def find(word):
    """An app by key or alias (case-insensitive), or None."""
    word = (word or "").strip().lower()
    for g in GAMES:
        if word in (g["key"], g["alias"]):
            return g
    return None


def items(shelf="all", section="all"):
    """Rows for the RepeatingPanels: the app plus its number, address and hub link. section picks Games, Creativity
    or Social; shelf narrows the Games section to one shelf."""
    out = []
    for i, g in enumerate(GAMES):
        if section != "all" and g["section"] != section:
            continue
        if shelf != "all" and g["shelf"] != shelf:
            continue
        row = dict(g)
        row.update(n=str(i + 1), sub=address(g), go="/" + str(g["key"]), shelf_name=shelf_name(str(g["shelf"])),
                   section_name=section_name(str(g["section"])), badge="Own domain" if g["home"] else "")
        out.append(row)
    return out
