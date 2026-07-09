import type { stateSummary } from "@/game/engine";

type Summary = ReturnType<typeof stateSummary>;

export function MapPanel({ summary }: { summary: Summary }) {
  const currentZoneRooms = summary.visited.filter((room) => room.zone === summary.zone);

  return (
    <section className="panel-body" aria-label="Map panel">
      <div className="panel-heading">
        <h2>Known Map</h2>
        <p>{summary.zone}</p>
      </div>
      <div className="map-card">
        <strong>Current</strong>
        <span>{summary.location}</span>
      </div>
      <div className="map-card">
        <strong>Visible exits</strong>
        <span>{summary.exits.length ? summary.exits.join(", ") : "none"}</span>
      </div>
      <ol className="visited-list">
        {currentZoneRooms.map((room) => (
          <li key={room.id}>{room.name}</li>
        ))}
      </ol>
    </section>
  );
}
