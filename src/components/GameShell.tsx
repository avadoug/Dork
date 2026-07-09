"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CommandInput } from "./CommandInput";
import { CommandGuide } from "./CommandGuide";
import { InventoryPanel } from "./InventoryPanel";
import { JournalPanel } from "./JournalPanel";
import { MapPanel } from "./MapPanel";
import { SettingsPanel } from "./SettingsPanel";
import { TitleScreen } from "./TitleScreen";
import { OutputLog } from "./OutputLog";
import { handleCommand, newGameWithIntro, stateSummary } from "@/game/engine";
import { createNewGameState } from "@/game/gameState";
import { clearSave, exportSave, hasSave, importSave, loadGame, loadSettings, saveAutosave, saveGame, saveSettings } from "@/game/saveLoad";
import type { GameState, LogEntry, Settings } from "@/game/types";

const defaultSettings: Settings = {
  fontScale: 1,
  textSpeed: "instant",
  reduceMotion: false,
  highContrast: false,
  sound: false
};

type Panel = "inventory" | "map" | "journal" | "settings";

function log(kind: LogEntry["kind"], text: string): LogEntry {
  return {
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    kind,
    text
  };
}

export function GameShell() {
  const [phase, setPhase] = useState<"title" | "game">("title");
  const [state, setState] = useState<GameState>(() => createNewGameState());
  const [entries, setEntries] = useState<LogEntry[]>([]);
  const [activePanel, setActivePanel] = useState<Panel>("inventory");
  const [guideOpen, setGuideOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [saveAvailable, setSaveAvailable] = useState(false);
  const [inputDraft, setInputDraft] = useState("");
  const [lastCommand, setLastCommand] = useState("");
  const [mounted, setMounted] = useState(false);
  const autosaveReady = useRef(false);

  useEffect(() => {
    setMounted(true);
    setSaveAvailable(hasSave());
    const loadedSettings = loadSettings(defaultSettings);
    setSettings(loadedSettings);
    document.documentElement.dataset.motion = loadedSettings.reduceMotion ? "reduced" : "full";
    document.documentElement.dataset.contrast = loadedSettings.highContrast ? "high" : "standard";
  }, []);

  useEffect(() => {
    if (!mounted) return;
    document.documentElement.dataset.motion = settings.reduceMotion ? "reduced" : "full";
    document.documentElement.dataset.contrast = settings.highContrast ? "high" : "standard";
    saveSettings(settings);
  }, [mounted, settings]);

  useEffect(() => {
    if (!mounted || phase !== "game") return;
    if (!autosaveReady.current) {
      autosaveReady.current = true;
      return;
    }
    saveAutosave(state, entries);
    setSaveAvailable(true);
  }, [mounted, phase, state, entries]);

  const summary = useMemo(() => stateSummary(state), [state]);

  function startNewGame(skipConfirm = false) {
    if (!skipConfirm && saveAvailable && !window.confirm("Start a new timeline and overwrite the current autosave?")) return;
    const started = newGameWithIntro();
    const nextEntries = [log("system", started.response)];
    autosaveReady.current = false;
    setState(started.state);
    setEntries(nextEntries);
    setLastCommand("");
    setPhase("game");
    clearSave();
    saveAutosave(started.state, nextEntries);
    setSaveAvailable(true);
  }

  function continueGame() {
    const save = loadGame();
    if (!save) {
      startNewGame(true);
      return;
    }
    autosaveReady.current = false;
    setState(save.state);
    setEntries(save.log?.length ? save.log : [log("system", "The saved timeline reopens around you.")]);
    setLastCommand("");
    setPhase("game");
  }

  function submit(command: string) {
    const trimmed = command.trim();
    if (!trimmed) return;

    const commandEntry = log("command", `> ${trimmed}`);
    const result = handleCommand(state, trimmed, lastCommand);
    const nextEntries = [...entries, commandEntry];

    if (result.event === "save") {
      const responseEntry = log("response", result.response);
      const savedEntries = [...nextEntries, responseEntry];
      saveGame(state, savedEntries);
      setSaveAvailable(true);
      setEntries(savedEntries);
      return;
    }

    if (result.event === "load") {
      const save = loadGame();
      if (!save) {
        setEntries([...nextEntries, log("warning", "No saved timeline found. Start exploring, then type SAVE or use the settings panel.")]);
        return;
      }
      setState(save.state);
      setEntries([...(save.log ?? []), log("system", "Loaded saved timeline.")]);
      return;
    }

    if (result.event === "restart") {
      if (window.confirm("Restart the game from the beginning?")) startNewGame(true);
      else setEntries([...nextEntries, log("system", "Restart cancelled.")]);
      return;
    }

    const responseEntry = log(result.response.includes("Ending") ? "achievement" : "response", result.response);
    setState(result.state);
    setEntries([...nextEntries, responseEntry]);
    if (trimmed.toLowerCase() !== "again" && trimmed.toLowerCase() !== "g") setLastCommand(trimmed);
  }

  function manualSave() {
    const saved = saveGame(state, entries);
    setSaveAvailable(true);
    setEntries((current) => [...current, log("system", `Manual save written at ${new Date(saved.savedAt).toLocaleTimeString()}.`)]);
  }

  function resetSaveData() {
    if (!window.confirm("Delete the saved timeline from this browser?")) return;
    clearSave();
    setSaveAvailable(false);
    setEntries((current) => [...current, log("warning", "Saved timeline deleted from this browser.")]);
  }

  function exportCurrentSave() {
    saveGame(state, entries);
    const raw = exportSave();
    if (!raw) return "";
    return raw;
  }

  function importSaveData(raw: string) {
    const imported = importSave(raw);
    if (!imported) {
      setEntries((current) => [...current, log("warning", "That save file could not be read.")]);
      return;
    }
    setState(imported.state);
    setEntries(imported.log?.length ? imported.log : [log("system", "Imported save timeline.")]);
    setSaveAvailable(true);
    setPhase("game");
  }

  function insertCommand(command: string) {
    setInputDraft(command);
  }

  return (
    <main
      className="site-shell"
      style={{ "--font-scale": settings.fontScale } as React.CSSProperties}
      aria-label="The Fractured Vortex web game"
    >
      <div className="vortex-field" aria-hidden="true" />
      {phase === "title" ? (
        <TitleScreen
          saveAvailable={mounted && saveAvailable}
          onStart={() => startNewGame()}
          onContinue={continueGame}
          onGuide={() => setGuideOpen(true)}
          onAbout={() => setAboutOpen(true)}
        />
      ) : (
        <section className="game-console" aria-label="Parser game console">
          <header className="console-header">
            <div>
              <p className="eyebrow">Forbidden terminal / library archive</p>
              <h1>The Fractured Vortex</h1>
            </div>
            <div className="console-stats" aria-label="Game status">
              <span>{summary.zone}</span>
              <strong>Paradox {summary.paradox}/10</strong>
              <button type="button" className="small-button" onClick={manualSave}>
                Save
              </button>
            </div>
          </header>

          <div className="game-grid">
            <section className="terminal-frame" aria-label="Game output and command input">
              <div className="room-ribbon">
                <span>{summary.location}</span>
                <span>Score {summary.score}</span>
                <span>Turns {summary.turns}</span>
              </div>
              <OutputLog entries={entries} textSpeed={settings.textSpeed} />
              <CommandInput value={inputDraft} onValueChange={setInputDraft} onSubmit={submit} />
            </section>

            <aside className="dashboard" aria-label="Game panels">
              <nav className="panel-tabs" aria-label="Dashboard tabs">
                {(["inventory", "map", "journal", "settings"] as Panel[]).map((panel) => (
                  <button
                    key={panel}
                    type="button"
                    className={activePanel === panel ? "active" : ""}
                    onClick={() => setActivePanel(panel)}
                  >
                    {panel}
                  </button>
                ))}
              </nav>
              {activePanel === "inventory" && <InventoryPanel items={summary.inventory} onInsertCommand={insertCommand} />}
              {activePanel === "map" && <MapPanel summary={summary} />}
              {activePanel === "journal" && <JournalPanel journal={summary.journal} achievements={summary.achievements} />}
              {activePanel === "settings" && (
                <SettingsPanel
                  settings={settings}
                  onSettingsChange={setSettings}
                  onGuide={() => setGuideOpen(true)}
                  onAbout={() => setAboutOpen(true)}
                  onResetSave={resetSaveData}
                  onExportSave={exportCurrentSave}
                  onImportSave={importSaveData}
                  onNewGame={() => startNewGame()}
                />
              )}
            </aside>
          </div>
        </section>
      )}

      <CommandGuide open={guideOpen} onClose={() => setGuideOpen(false)} onInsertCommand={insertCommand} />
      {aboutOpen && (
        <div className="modal-backdrop" role="presentation" onMouseDown={() => setAboutOpen(false)}>
          <section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="about-title" onMouseDown={(event) => event.stopPropagation()}>
            <button className="modal-close" type="button" onClick={() => setAboutOpen(false)} aria-label="Close about panel">
              ×
            </button>
            <p className="eyebrow">About</p>
            <h2 id="about-title">A Free Fan-Made Parser Adventure</h2>
            <p>
              This is a free, non-commercial fan-made interactive fiction project. It is an original tribute and is not affiliated with or
              endorsed by the owners of Doctor Who. All original code, writing, and artwork in this project are fan-created.
            </p>
            <p>
              The imagery uses an original parody sci-fi time-machine aesthetic. It avoids official logos, actor likenesses, episode stills,
              exact prop designs, and copied dialogue.
            </p>
          </section>
        </div>
      )}
    </main>
  );
}
