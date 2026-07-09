from pathlib import Path
import sys


ROOT = Path(__file__).resolve().parent.parent
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from engine.commands import Game


def run_commands(commands: list[str]) -> Game:
    game = Game()
    game.start_text()
    for command in commands:
        response = game.handle(command)
        assert response, f"No response for command: {command}"
        assert "I do not understand" not in response, f"Parser failed on {command}: {response}"
    return game


def main() -> None:
    commands = [
        "take sonic",
        "scan crack",
        "open panel",
        "use sonic on console",
        "east",
        "take psychic paper",
        "take scarf",
        "take fez",
        "wear fez",
        "west",
        "south",
        "take artron battery",
        "take vortex manipulator",
        "combine artron battery with vortex manipulator",
        "north",
        "travel london",
        "use psychic paper on watchman",
        "south",
        "east",
        "talk to sarah jane",
        "ask sarah jane about signal",
        "east",
        "scan television",
        "use sonic on television",
        "down",
        "use scarf on cables",
        "east",
        "take lens",
        "east",
        "scan dalek",
        "ask dalek about mercy",
        "north",
        "read archive",
        "south",
        "west",
        "west",
        "up",
        "west",
        "west",
        "south",
        "unlock police box",
        "enter tardis",
        "use shard on console",
        "save smoke",
        "load smoke",
    ]
    game = run_commands(commands)
    assert game.state.has_flag("console_stable")
    assert game.state.has_flag("london_shard_claimed")
    assert game.state.has_flag("dalek_encounter_resolved")
    assert game.state.has_flag("thal_archive_read")
    assert game.state.has_flag("slice_completed")
    assert game.state.score >= 100
    print("Smoke test passed.")


if __name__ == "__main__":
    main()
