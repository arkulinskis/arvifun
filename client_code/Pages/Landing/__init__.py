from anvil import *
import anvil.js
from anvil.js import window

from ._anvil_designer import LandingTemplate
from ... import catalog, state


class Landing(LandingTemplate):
    """#landing, the hub's front page. The hero is the Claw Machine: a 3D arcade claw machine full of toys, one per
    app; the prize you win opens its app (engine: theme/assets/claw3d.js, window.AFClaw, started and stopped here).
    Then the app list with section filters (Everything, Games, Creativity, Social; the Games section also has shelf
    filters), short addresses and the own domains, how it works, FAQ. Every app link goes through the hub's redirect (/<key>), never straight to the app,
    so visits are counted and an admin can point the subdomain games at their .anvil.app addresses while a subdomain
    isn't connected yet."""

    def __init__(self, args=(), **properties):
        super().__init__(**properties)
        self._sections = {"all": self.x_all, "games": self.x_games, "create": self.x_create, "social": self.x_social}
        self._segs = {"all": self.s_all, "play": self.s_play, "party": self.s_party, "move": self.s_move,
                      "make": self.s_make, "calm": self.s_calm}
        self._show("all", "all")

    def _show(self, section, shelf="all"):
        rows = catalog.items(shelf, section)
        self.game_panel.items = rows
        self.list_count.text = state.plural(len(rows), "game" if section == "games" else "app")
        self.shelf_row.visible = section == "games"
        for key, btn in self._sections.items():
            btn.role = ["seg", "on"] if key == section else ["seg"]
            state.set_control_attr(btn, "aria-pressed", "true" if key == section else "false")
        for key, btn in self._segs.items():
            btn.role = ["seg", "on"] if key == shelf else ["seg"]
            state.set_control_attr(btn, "aria-pressed", "true" if key == shelf else "false")

    @handle("x_all", "click")
    def x_all_click(self, **event_args):
        self._show("all")

    @handle("x_games", "click")
    def x_games_click(self, **event_args):
        self._show("games")

    @handle("x_create", "click")
    def x_create_click(self, **event_args):
        self._show("create")

    @handle("x_social", "click")
    def x_social_click(self, **event_args):
        self._show("social")

    @handle("s_all", "click")
    def s_all_click(self, **event_args):
        self._show("games", "all")

    @handle("s_play", "click")
    def s_play_click(self, **event_args):
        self._show("games", "play")

    @handle("s_party", "click")
    def s_party_click(self, **event_args):
        self._show("games", "party")

    @handle("s_move", "click")
    def s_move_click(self, **event_args):
        self._show("games", "move")

    @handle("s_make", "click")
    def s_make_click(self, **event_args):
        self._show("games", "make")

    @handle("s_calm", "click")
    def s_calm_click(self, **event_args):
        self._show("games", "calm")

    @handle("", "show")
    def form_show(self, **event_args):
        engine = getattr(window, "AFClaw", None)
        if engine:
            apps = [{"key": g["key"], "name": g["name"], "kind": g["kind"], "line": g["line"], "go": g["go"]}
                    for g in catalog.items()]
            engine.start(anvil.js.get_dom_node(self.claw), apps)

    @handle("", "hide")
    def form_hide(self, **event_args):
        engine = getattr(window, "AFClaw", None)
        if engine:
            engine.stop()

    @handle("browse_button", "click")
    def browse_button_click(self, **event_args):
        anvil.js.get_dom_node(self.games_wrap).scrollIntoView({"behavior": "smooth", "block": "start"})
