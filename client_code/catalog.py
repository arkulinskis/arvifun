"""The fifteen ArviFun games and toys, in shelf order (the landing's tile wall and game list draw from this).

Each game is its own Anvil app. Nine live on an arvifun.com subdomain (https://<key>.arvifun.com); six keep the
domain they already had (busybun.com, doremiroad.com, ...), and ArviFun lists that domain. Short addresses on the
hub (arvifun.com/<key> and arvifun.com/<alias>) are answered by server_code/Redirects.py, which keeps the same keys,
aliases and domains: tools/testing/test_server.py fails if the two lists drift apart.
"""

DOMAIN = "arvifun.com"

SHELVES = [
    ("all", "Everything"),
    ("play", "Play"),
    ("party", "Party"),
    ("move", "Move"),
    ("make", "Make"),
    ("calm", "Unwind"),
]

# home: None = lives at <key>.arvifun.com; a domain = keeps its own domain
GAMES = [
    {"key": "cityfuntime", "alias": "city", "name": "City Fun Time", "shelf": "play", "home": None,
     "kind": "3D life sim",
     "line": "Your real neighbourhood rebuilt in 3D: errands, friends, love, businesses and 150+ missions.",
     "who": "Teens and grown-ups"},
    {"key": "busybun", "alias": "bun", "name": "Busy Bun", "shelf": "play", "home": "busybun.com",
     "kind": "Arcade adventure",
     "line": "A little bao bun runs errands, smashes pest nests and reaches the steamer: 16 worlds, 118 levels.",
     "who": "Kids and families"},
    {"key": "doremiroad", "alias": "piano", "name": "Doremi Road", "shelf": "play", "home": "doremiroad.com",
     "kind": "Piano game",
     "line": "Play notes and chords on a MIDI keyboard, computer keys or touch screen to conquer the Realm of Harmony.",
     "who": "Piano beginners of any age"},
    {"key": "quickybricks", "alias": "cubes", "name": "QuickyBricks", "shelf": "play", "home": "quickybricks.com",
     "kind": "Silly 3D cubes",
     "line": "Roll, doodle and hatch a giggly family of squishy cubes, then hold hands to make cube babies.",
     "who": "Little kids with a grown-up"},
    {"key": "mafiacamp", "alias": "mafia", "name": "Mafia Camp", "shelf": "party", "home": None,
     "kind": "Video party game",
     "line": "3 to 10 friends on one video call, secret roles and a game of Mafia at Camp Moonlake. No accounts.",
     "who": "Friends, teams and game nights"},
    {"key": "photohunt", "alias": "hunt", "name": "PhotoHunt", "shelf": "party", "home": None,
     "kind": "Photo scavenger hunt",
     "line": "Snap things at home in five minutes; kids scan a QR code and race to find and photograph them.",
     "who": "Birthday parties and rainy days"},
    {"key": "snackpuncher", "alias": "punch", "name": "Snackpuncher", "shelf": "move", "home": None,
     "kind": "VR punching quest",
     "line": "Punch a horde of cartoon fast food across ten lands on Meta Quest. Also plays on screens.",
     "who": "VR owners who want a workout"},
    {"key": "poundfighter", "alias": "monsters", "name": "PoundFighter", "shelf": "move", "home": "poundfighter.com",
     "kind": "Workout monster game",
     "line": "Micro workouts at your desk or in bed, counted by voice, to capture 36 monsters.",
     "who": "Busy people who sit a lot"},
    {"key": "subsudo", "alias": "fight", "name": "Subsudo", "shelf": "move", "home": "subsudo.com",
     "kind": "Virtual fight club",
     "line": "Record a shadow-boxing round on camera, send it as a challenge and climb the city rankings.",
     "who": "Shadow boxers and friendly rivals"},
    {"key": "humbeat", "alias": "music", "name": "Humbeat", "shelf": "make", "home": None,
     "kind": "Music maker",
     "line": "Pick a style from hopecore to heavy metal, sing with auto-tune and hum a melody into any instrument.",
     "who": "Anyone who hums in the shower"},
    {"key": "toonyloony", "alias": "toons", "name": "ToonyLoony", "shelf": "make", "home": "toonyloony.com",
     "kind": "Cartoon studio for kids",
     "line": "Build characters with joints and sticks, then drag them around to record your own cartoon.",
     "who": "Kids who like to draw"},
    {"key": "vrtotoon", "alias": "vr", "name": "VRtoToon", "shelf": "make", "home": None,
     "kind": "3D cartoon studio",
     "line": "Perform every character yourself in a VR headset or with the mouse, then export the film.",
     "who": "Animators and VR tinkerers"},
    {"key": "imgnovella", "alias": "novel", "name": "ImgNovella", "shelf": "make", "home": None,
     "kind": "Visual novel maker",
     "line": "Scenes, characters, branching choices and endings, shared as a link or a playable game. No scripting.",
     "who": "Writers and story game fans"},
    {"key": "campfire", "alias": "fire", "name": "Campfire", "shelf": "calm", "home": None,
     "kind": "Live campfire",
     "line": "A fluid-simulated fire with crackles, charring logs, three campsites and a sleep timer.",
     "who": "Anyone winding down"},
    {"key": "taichiplease", "alias": "taichi", "name": "Tai Chi Please", "shelf": "calm", "home": None,
     "kind": "Gentle tai chi",
     "line": "Morning tai chi in a bamboo forest with a 3D teacher: qigong, lymph self-massage and the 24-step form.",
     "who": "Beginners and stiff backs"},
]


def address(game):
    """Where a game lives, without https://: its own domain, or <key>.arvifun.com."""
    return game["home"] or "%s.%s" % (game["key"], DOMAIN)


def shelf_name(shelf):
    return dict(SHELVES).get(shelf, "")


def find(word):
    """A game by key or alias (case-insensitive), or None."""
    word = (word or "").strip().lower()
    for g in GAMES:
        if word in (g["key"], g["alias"]):
            return g
    return None


def items(shelf="all"):
    """Rows for the RepeatingPanels: the game plus its number, address and hub link."""
    out = []
    for i, g in enumerate(GAMES):
        if shelf != "all" and g["shelf"] != shelf:
            continue
        row = dict(g)
        row.update(n=str(i + 1), sub=address(g), go="/" + str(g["key"]), shelf_name=shelf_name(str(g["shelf"])),
                   badge="Own domain" if g["home"] else "")
        out.append(row)
    return out
