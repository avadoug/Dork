type InventoryItem = {
  id: string;
  name: string;
  worn: boolean;
};

export function InventoryPanel({
  items,
  onInsertCommand
}: {
  items: InventoryItem[];
  onInsertCommand: (command: string) => void;
}) {
  return (
    <section className="panel-body" aria-label="Inventory panel">
      <div className="panel-heading">
        <h2>Inventory</h2>
        <p>Click an item to prepare an examine command.</p>
      </div>
      <ul className="inventory-grid">
        {items.map((item) => (
          <li key={item.id}>
            <button type="button" onClick={() => onInsertCommand(`examine ${item.name}`)}>
              <span>{item.name}</span>
              {item.worn && <em>worn</em>}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
