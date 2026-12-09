from anvil import *
import anvil.js

from ._anvil_designer import LandingTemplate
from ... import catalog, state


class Landing(LandingTemplate):
    """#landing, the hub's front page: the wall of fifteen game tiles (hero), short addresses and the six own domains,
    the game list with shelf filters, how it works, FAQ. Every game link goes through the hub's redirect (/<key>),
    never straight to the game, so visits are counted and an admin can point the subdomain games at their .anvil.app
    addresses while a subdomain isn't connected yet."""

    def __init__(self, args=(), **properties):
        super().__init__(**properties)
        self.wall_panel.items = catalog.items()
        self._segs = {"all": self.s_all, "play": self.s_play, "party": self.s_party, "move": self.s_move,
                      "make": self.s_make, "calm": self.s_calm}
        self._show("all")

    def _show(self, shelf):
        rows = catalog.items(shelf)
        self.game_panel.items = rows
        self.list_count.text = state.plural(len(rows), "game")
        for key, btn in self._segs.items():
            btn.role = ["seg", "on"] if key == shelf else ["seg"]
            state.set_control_attr(btn, "aria-pressed", "true" if key == shelf else "false")

    @handle("s_all", "click")
    def s_all_click(self, **event_args):
        self._show("all")

    @handle("s_play", "click")
    def s_play_click(self, **event_args):
        self._show("play")

    @handle("s_party", "click")
    def s_party_click(self, **event_args):
        self._show("party")

    @handle("s_move", "click")
    def s_move_click(self, **event_args):
        self._show("move")

    @handle("s_make", "click")
    def s_make_click(self, **event_args):
        self._show("make")

    @handle("s_calm", "click")
    def s_calm_click(self, **event_args):
        self._show("calm")

    @handle("browse_button", "click")
    def browse_button_click(self, **event_args):
        anvil.js.get_dom_node(self.games_wrap).scrollIntoView({"behavior": "smooth", "block": "start"})
