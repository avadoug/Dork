"use client";

import { useState } from "react";
import type { Settings } from "@/game/types";

type SettingsPanelProps = {
  settings: Settings;
  onSettingsChange: (settings: Settings) => void;
  onGuide: () => void;
  onAbout: () => void;
  onResetSave: () => void;
  onExportSave: () => string;
  onImportSave: (raw: string) => void;
  onNewGame: () => void;
};

export function SettingsPanel({
  settings,
  onSettingsChange,
  onGuide,
  onAbout,
  onResetSave,
  onExportSave,
  onImportSave,
  onNewGame
}: SettingsPanelProps) {
  const [saveText, setSaveText] = useState("");

  return (
    <section className="panel-body settings-panel" aria-label="Settings panel">
      <div className="panel-heading">
        <h2>Settings</h2>
        <p>Readable first. Weird second. Always.</p>
      </div>

      <label className="setting-row">
        <span>Font size</span>
        <input
          type="range"
          min="0.9"
          max="1.25"
          step="0.05"
          value={settings.fontScale}
          onChange={(event) => onSettingsChange({ ...settings, fontScale: Number(event.target.value) })}
        />
      </label>

      <label className="setting-row">
        <span>Text speed</span>
        <select
          value={settings.textSpeed}
          onChange={(event) => onSettingsChange({ ...settings, textSpeed: event.target.value as Settings["textSpeed"] })}
        >
          <option value="instant">Instant</option>
          <option value="relaxed">Relaxed fade</option>
        </select>
      </label>

      <label className="toggle-row">
        <input
          type="checkbox"
          checked={settings.reduceMotion}
          onChange={(event) => onSettingsChange({ ...settings, reduceMotion: event.target.checked })}
        />
        <span>Reduce motion</span>
      </label>

      <label className="toggle-row">
        <input
          type="checkbox"
          checked={settings.highContrast}
          onChange={(event) => onSettingsChange({ ...settings, highContrast: event.target.checked })}
        />
        <span>High contrast</span>
      </label>

      <label className="toggle-row">
        <input type="checkbox" checked={settings.sound} onChange={(event) => onSettingsChange({ ...settings, sound: event.target.checked })} />
        <span>Sound placeholder</span>
      </label>

      <div className="settings-actions">
        <button type="button" onClick={onGuide}>
          Command Guide
        </button>
        <button type="button" onClick={onAbout}>
          Disclaimer
        </button>
        <button type="button" onClick={onNewGame}>
          New Game
        </button>
        <button type="button" onClick={onResetSave}>
          Reset Save
        </button>
      </div>

      <details className="save-tools">
        <summary>Export / import save</summary>
        <button type="button" onClick={() => setSaveText(onExportSave())}>
          Export Save
        </button>
        <textarea value={saveText} onChange={(event) => setSaveText(event.target.value)} aria-label="Save data JSON" />
        <button type="button" onClick={() => onImportSave(saveText)}>
          Import Save
        </button>
      </details>
    </section>
  );
}
