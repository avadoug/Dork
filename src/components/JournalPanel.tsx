export function JournalPanel({ journal, achievements }: { journal: string[]; achievements: string[] }) {
  return (
    <section className="panel-body" aria-label="Journal panel">
      <div className="panel-heading">
        <h2>Lore Journal</h2>
        <p>Major clues, memory echoes, and endings.</p>
      </div>
      <div className="scroll-panel">
        {journal.map((entry) => (
          <p key={entry} className="journal-entry">
            {entry}
          </p>
        ))}
      </div>
      <h3>Achievements</h3>
      <div className="achievement-list">
        {achievements.length ? achievements.map((achievement) => <span key={achievement}>{achievement}</span>) : <span>None yet</span>}
      </div>
    </section>
  );
}
