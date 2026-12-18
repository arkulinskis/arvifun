from anvil import *

from ._anvil_designer import TileTemplate
from ... import state


class Tile(TileTemplate):
    """One tile of the landing's wall (one per app). item = a row from catalog.items(); the link goes through the hub's redirect
    (/<key>), which counts the visit and sends the visitor to the game's subdomain or own domain."""

    def __init__(self, **properties):
        super().__init__(**properties)
        state.set_attr(self, "href", self.item["go"])
        state.set_attr(self, "aria-label", "%s, %s" % (self.item["name"], self.item["sub"]))
        state.set_attr(self, "style", "--i: %s" % (int(self.item["n"]) - 1))
        self.classes.add("t-" + self.item["shelf"])
