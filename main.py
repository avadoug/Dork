from engine.commands import Game


def main() -> None:
    game = Game()
    print(game.start_text())

    while True:
        try:
            raw = input("\n> ")
        except (EOFError, KeyboardInterrupt):
            print("\nThe TARDIS hums a courteous goodbye.")
            break

        response = game.handle(raw)
        if response:
            print(response)

        if game.should_quit:
            break


if __name__ == "__main__":
    main()
