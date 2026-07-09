"use client";

import { useEffect, useRef, useState } from "react";

type CommandInputProps = {
  value: string;
  onValueChange: (value: string) => void;
  onSubmit: (command: string) => void;
};

export function CommandInput({ value, onValueChange, onSubmit }: CommandInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number | null>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  function submit() {
    const command = value.trim();
    if (!command) return;
    setHistory((current) => [command, ...current.filter((item) => item !== command)].slice(0, 40));
    setHistoryIndex(null);
    onSubmit(command);
    onValueChange("");
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.preventDefault();
      submit();
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (!history.length) return;
      const nextIndex = historyIndex === null ? 0 : Math.min(historyIndex + 1, history.length - 1);
      setHistoryIndex(nextIndex);
      onValueChange(history[nextIndex]);
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (historyIndex === null) return;
      const nextIndex = historyIndex - 1;
      if (nextIndex < 0) {
        setHistoryIndex(null);
        onValueChange("");
      } else {
        setHistoryIndex(nextIndex);
        onValueChange(history[nextIndex]);
      }
    }
  }

  return (
    <form
      className="command-bar"
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      <label htmlFor="command-input" className="command-prompt">
        &gt;
      </label>
      <input
        ref={inputRef}
        id="command-input"
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
        onKeyDown={onKeyDown}
        autoComplete="off"
        spellCheck={false}
        aria-label="Type a parser command"
        placeholder="try: examine console"
      />
      <button type="submit" aria-label="Submit command">
        ↵
      </button>
    </form>
  );
}
