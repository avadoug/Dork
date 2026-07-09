const examples = [
  "look",
  "take sonic",
  "scan crack",
  "use sonic on console",
  "travel london",
  "talk to Sarah Jane",
  "ask Sarah Jane about signal",
  "give jelly babies to watchman",
  "use scarf on cables",
  "scan Dalek",
  "ask Dalek about mercy",
  "inventory",
  "map",
  "save"
];

export function CommandGuide({
  open,
  onClose,
  onInsertCommand
}: {
  open: boolean;
  onClose: () => void;
  onInsertCommand: (command: string) => void;
}) {
  if (!open) return null;

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section className="modal-card wide" role="dialog" aria-modal="true" aria-labelledby="guide-title" onMouseDown={(event) => event.stopPropagation()}>
        <button className="modal-close" type="button" onClick={onClose} aria-label="Close command guide">
          ×
        </button>
        <p className="eyebrow">Parser reference</p>
        <h2 id="guide-title">Command Guide</h2>
        <div className="command-guide-grid">
          <section>
            <h3>Movement</h3>
            <p>N, S, E, W, U, D, ENTER TARDIS, EXIT, TRAVEL LONDON</p>
          </section>
          <section>
            <h3>Objects</h3>
            <p>LOOK, X CONSOLE, TAKE ITEM, DROP ITEM, READ ARCHIVE, OPEN PANEL</p>
          </section>
          <section>
            <h3>Doctor Tools</h3>
            <p>SCAN TARGET, SONIC TARGET, USE ITEM ON TARGET, COMBINE ITEM WITH ITEM</p>
          </section>
          <section>
            <h3>People</h3>
            <p>TALK TO NPC, ASK NPC ABOUT TOPIC, GIVE ITEM TO NPC, DISTRACT NPC WITH IDEA</p>
          </section>
          <section>
            <h3>Meta</h3>
            <p>HELP, MAP, INVENTORY, JOURNAL, ACHIEVEMENTS, SAVE, LOAD, RESTART</p>
          </section>
        </div>
        <div className="example-commands">
          {examples.map((example) => (
            <button
              key={example}
              type="button"
              onClick={() => {
                onInsertCommand(example);
                onClose();
              }}
            >
              {example}
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
