const $ = (id) => document.getElementById(id);
async function api(url, options={}) {
  const response = await fetch(url, options);
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Request failed");
  return data;
}
function showError(target, error){ $(target).textContent = error.message || String(error); }

$("contrastBtn").addEventListener("click", () => {
  document.body.classList.toggle("high-contrast");
  $("contrastBtn").setAttribute("aria-pressed", document.body.classList.contains("high-contrast"));
});
$("textBtn").addEventListener("click", () => document.body.classList.toggle("large-text"));

$("speakBtn").addEventListener("click", () => {
  const text = $("voiceText").value.trim();
  if (!text) { $("voiceStatus").textContent = "Type a message first."; return; }
  if (!("speechSynthesis" in window)) { $("voiceStatus").textContent = "Text-to-speech is not supported in this browser."; return; }
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(new SpeechSynthesisUtterance(text));
  $("voiceStatus").textContent = "Speaking your message.";
});

$("listenBtn").addEventListener("click", () => {
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition) { $("voiceStatus").textContent = "Speech recognition is not supported here. Try a supported Chromium browser."; return; }
  const recognition = new Recognition();
  recognition.lang = "en-IN";
  recognition.interimResults = false;
  recognition.onstart = () => $("voiceStatus").textContent = "Listening…";
  recognition.onresult = (event) => {
    const spoken = event.results[0][0].transcript;
    $("voiceText").value = spoken;
    $("voiceStatus").textContent = "Recognized: " + spoken;
  };
  recognition.onerror = (event) => $("voiceStatus").textContent = "Voice error: " + event.error;
  recognition.onend = () => $("listenBtn").textContent = "Start listening";
  recognition.start();
  $("listenBtn").textContent = "Listening…";
});

$("analyzeBtn").addEventListener("click", async () => {
  const file = $("imageInput").files[0];
  if (!file) { $("visionResult").textContent = "Choose an image first."; return; }
  const form = new FormData(); form.append("image", file);
  $("visionResult").textContent = "Checking image…";
  try { const data = await api("/api/vision", {method:"POST", body:form}); $("visionResult").textContent = data.result; refreshEvents(); }
  catch(error){ showError("visionResult", error); }
});

async function loadPhrases(){
  try {
    const data = await api("/api/phrases");
    $("phraseList").replaceChildren();
    data.phrases.forEach(item => {
      const button = document.createElement("button");
      button.type = "button"; button.textContent = item.label;
      button.addEventListener("click", () => {
        $("selectedPhrase").textContent = item.text;
        $("voiceText").value = item.text;
        if ("speechSynthesis" in window) speechSynthesis.speak(new SpeechSynthesisUtterance(item.text));
      });
      $("phraseList").append(button);
    });
  } catch(error){ $("phraseList").textContent = error.message; }
}

$("sosBtn").addEventListener("click", async () => {
  try {
    const data = await api("/api/sos", {method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({message:$("sosMessage").value})});
    $("sosResult").textContent = `${data.status} • ID ${data.alert_id}. ${data.notice}`;
    refreshEvents();
  } catch(error){ showError("sosResult", error); }
});

async function loadDevice(){
  try {
    const d = await api("/api/device");
    $("deviceStatus").textContent = `${d.device_name} | ${d.connected ? "Online (simulated)" : "Offline"} | Battery ${d.battery}% | ${d.wifi} | Vibration: ${d.vibration ? "ON":"OFF"} | Device SOS: ${d.sos_button ? "ON":"OFF"}`;
  } catch(error){ $("deviceStatus").textContent = error.message; }
}
async function updateDevice(payload){
  try { await api("/api/device", {method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(payload)}); await loadDevice(); refreshEvents(); }
  catch(error){ $("deviceStatus").textContent = error.message; }
}
$("vibrateBtn").addEventListener("click", async () => {
  const current = await api("/api/device");
  updateDevice({vibration:!current.vibration});
});
$("deviceSosBtn").addEventListener("click", async () => {
  const current = await api("/api/device");
  updateDevice({sos_button:!current.sos_button});
});

async function refreshEvents(){
  try {
    const data = await api("/api/events");
    const list = $("eventsList"); list.replaceChildren();
    if (!data.events.length) { list.textContent = "No activity yet."; return; }
    data.events.forEach(event => {
      const li = document.createElement("li");
      li.textContent = `${event.event_type} — ${new Date(event.created_at).toLocaleString()}`;
      list.append(li);
    });
  } catch(error){ $("eventsList").textContent = error.message; }
}
$("refreshEvents").addEventListener("click", refreshEvents);
loadPhrases(); loadDevice(); refreshEvents();
