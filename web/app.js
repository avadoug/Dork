const transcript = document.querySelector("#transcript");
const form = document.querySelector("#commandForm");
const input = document.querySelector("#commandInput");
const resetButton = document.querySelector("#resetButton");

const zoneLabel = document.querySelector("#zoneLabel");
const locationValue = document.querySelector("#locationValue");
const scoreValue = document.querySelector("#scoreValue");
const turnsValue = document.querySelector("#turnsValue");
const modeValue = document.querySelector("#modeValue");
const paradoxValue = document.querySelector("#paradoxValue");
const inventoryList = document.querySelector("#inventoryList");
const flagList = document.querySelector("#flagList");

const flagLabels = {
  console_stable: "Console stable",
  london_shard_claimed: "London shard",
  dalek_resolved: "Dalek resolved",
  slice_completed: "Slice complete",
};

function appendEntry(kind, text) {
  const entry = document.createElement("div");
  entry.className = `entry ${kind}`;
  entry.textContent = text;
  transcript.appendChild(entry);
  transcript.scrollTop = transcript.scrollHeight;
}

async function api(path, body) {
  const response = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body ?? {}),
  });
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }
  return response.json();
}

function renderState(state) {
  zoneLabel.textContent = state.zone;
  locationValue.textContent = state.location;
  scoreValue.textContent = state.score;
  turnsValue.textContent = state.turns;
  modeValue.textContent = state.mode.charAt(0).toUpperCase() + state.mode.slice(1);
  paradoxValue.textContent = `${state.paradox}/10`;

  inventoryList.replaceChildren();
  state.inventory.forEach((item) => {
    const li = document.createElement("li");
    const worn = state.worn.includes(item) ? " ●" : "";
    li.textContent = `${item}${worn}`;
    inventoryList.appendChild(li);
  });

  flagList.replaceChildren();
  Object.entries(flagLabels).forEach(([key, label]) => {
    const flag = document.createElement("div");
    flag.className = `flag ${state.flags[key] ? "on" : "off"}`;
    flag.textContent = `${state.flags[key] ? "◆" : "◇"} ${label}`;
    flagList.appendChild(flag);
  });
}

async function start(reset = false) {
  try {
    const data = await api(`/api/start${reset ? "?reset=1" : ""}`);
    transcript.replaceChildren();
    appendEntry("system", data.response);
    renderState(data.state);
  } catch (error) {
    appendEntry("system", "The web console failed to reach the TARDIS server.");
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  await sendCommand();
});

input.addEventListener("keydown", async (event) => {
  if (event.key !== "Enter" || event.shiftKey || event.ctrlKey || event.altKey || event.metaKey) {
    return;
  }
  event.preventDefault();
  await sendCommand();
});

async function sendCommand() {
  const command = input.value.trim();
  if (!command) {
    return;
  }
  input.value = "";
  appendEntry("command", `> ${command}`);
  try {
    const data = await api("/api/command", { command });
    appendEntry("response", data.response);
    renderState(data.state);
  } catch (error) {
    appendEntry("system", "The command vanished into the Vortex before the server could answer.");
  }
}

resetButton.addEventListener("click", () => {
  start(true);
  input.focus();
});

start();
