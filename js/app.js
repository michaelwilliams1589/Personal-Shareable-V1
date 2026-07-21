const store = {
    get(key, fallback = null) {
      try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
      catch { return fallback; }
    },
    set(key, value) { localStorage.setItem(key, JSON.stringify(value)); }
  };

  const defaultClasses = [
    {time: "8:00 AM", title: "Instrumentation Capstone", detail: "DWR 143"},
    {time: "10:05 AM", title: "Motors & Controls", detail: "SET 009"},
    {time: "2:30 PM", title: "Digital Systems", detail: "SET 11A"}
  ];

  function updateClock() {
    const now = new Date();
    const hour = now.getHours();
    document.getElementById("greeting").textContent =
      `${hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening"}, Michael`;
    document.getElementById("clockTime").textContent =
      now.toLocaleTimeString([], {hour: "numeric", minute: "2-digit"});
    document.getElementById("clockDate").textContent =
      now.toLocaleDateString([], {weekday:"long", month:"long", day:"numeric"});
  }

  function showSection(id) {
    document.querySelectorAll(".section").forEach(s => s.classList.toggle("active", s.id === id));
    document.querySelectorAll(".nav-btn").forEach(b => b.classList.toggle("active", b.dataset.target === id));
    window.scrollTo({top:0, behavior:"smooth"});
  }

  document.querySelectorAll(".nav-btn").forEach(btn => btn.addEventListener("click", () => {
    showSection(btn.dataset.target);
    document.querySelectorAll(".nav-btn").forEach(b => b.classList.toggle("active", b.dataset.target === btn.dataset.target));
  }));

  function saveNotes() {
    store.set("quickNotes", document.getElementById("quickNotes").value);
    alert("Notes saved.");
  }

  function saveField(id) {
    store.set(id, document.getElementById(id).value);
    alert("Saved.");
  }

  function addWatchItem() {
    const title = document.getElementById("watchTitle").value.trim();
    if (!title) return alert("Enter a title first.");
    const items = store.get("watchItems", []);
    items.unshift({
      id: Date.now(),
      title,
      service: document.getElementById("watchService").value,
      progress: document.getElementById("watchProgress").value.trim(),
      link: document.getElementById("watchLink").value.trim()
    });
    store.set("watchItems", items);
    ["watchTitle","watchProgress","watchLink"].forEach(id => document.getElementById(id).value = "");
    renderWatchList();
  }

  function deleteWatchItem(id) {
    store.set("watchItems", store.get("watchItems", []).filter(i => i.id !== id));
    renderWatchList();
  }

  function renderWatchList() {
    const items = store.get("watchItems", []);
    const list = document.getElementById("watchList");
    list.innerHTML = items.length ? items.map(i => `
      <div class="list-item">
        <div class="left">
          <strong>${escapeHtml(i.title)}</strong>
          <small>${escapeHtml(i.service)}${i.progress ? " • " + escapeHtml(i.progress) : ""}</small>
        </div>
        <div class="action-row" style="margin:0">
          ${i.link ? `<a class="btn primary" href="${safeUrl(i.link)}" target="_blank">Watch</a>` : ""}
          <button class="btn danger" onclick="deleteWatchItem(${i.id})">×</button>
        </div>
      </div>`).join("") : '<p class="muted">No saved shows yet.</p>';

    const home = document.getElementById("continueWatchingHome");
    if (items.length) {
      const i = items[0];
      home.innerHTML = `<strong>${escapeHtml(i.title)}</strong><br><span class="muted">${escapeHtml(i.service)}${i.progress ? " • " + escapeHtml(i.progress) : ""}</span>`;
    } else home.textContent = "Nothing saved yet.";
  }

  function logWeight() {
    const input = document.getElementById("weightInput");
    const value = Number(input.value);
    if (!value || value < 100 || value > 500) return alert("Enter a valid weight.");
    const history = store.get("weightHistory", []);
    history.push({date: new Date().toISOString(), weight: value});
    store.set("weightHistory", history);
    input.value = "";
    updateWeight();
  }

  function updateWeight() {
    const history = store.get("weightHistory", []);
    const current = history.length ? history[history.length - 1].weight : 264;
    const start = 264, goal = 214;
    const progress = Math.max(0, Math.min(100, ((start - current) / (start - goal)) * 100));
    document.getElementById("currentWeightDisplay").textContent = `${current} lb`;
    document.getElementById("homeWeight").textContent = `${current} lb`;
    document.getElementById("homeProgress").style.width = `${progress}%`;
    document.getElementById("healthProgress").style.width = `${progress}%`;
    document.getElementById("healthProgressText").textContent =
      `${(start-current).toFixed(1)} lb lost • ${(current-goal).toFixed(1)} lb remaining`;
  }

  function savePlaylist(id) {
    store.set(id, document.getElementById(id).value.trim());
    alert("Playlist saved.");
  }

  function openSavedLink(id) {
    const url = document.getElementById(id).value.trim();
    if (!url) return alert("Paste and save a playlist link first.");
    window.open(safeUrl(url), "_blank");
  }

  function renderClasses() {
    const classes = store.get("classes", defaultClasses);
    const semester = store.get("semesterName", "Current Semester");
    const schedule = document.getElementById("classSchedule");
    if (schedule) {
      schedule.innerHTML = `<p class="muted tiny" style="margin-bottom:8px">${escapeHtml(semester)}</p>` +
        (classes.length ? classes.map(c => `
          <div class="schedule-item">
            <div class="schedule-time">${escapeHtml(c.time)}</div>
            <div class="schedule-title"><strong>${escapeHtml(c.title)}</strong><span>${escapeHtml(c.detail)}</span></div>
          </div>`).join("") : '<p class="muted">No classes have been added.</p>');
    }
    renderSettingsClasses();

function openUpdateComposer(){document.getElementById('updateModal').classList.add('open')}function closeUpdateComposer(){document.getElementById('updateModal').classList.remove('open')}function saveImportantUpdate(){const t=document.getElementById('updateTitleInput').value.trim();if(!t)return alert('Enter an update title.');const a=store.get('importantUpdates',[]);a.unshift({id:Date.now(),title:t,detail:document.getElementById('updateDetailInput').value.trim(),date:document.getElementById('updateDateInput').value,priority:document.getElementById('updatePriorityInput').value});store.set('importantUpdates',a);closeUpdateComposer();renderImportantUpdates()}function deleteImportantUpdate(id){store.set('importantUpdates',store.get('importantUpdates',[]).filter(x=>x.id!==id));renderImportantUpdates()}function renderImportantUpdates(){const e=document.getElementById('importantUpdatesList'),a=store.get('importantUpdates',[]);if(e)e.innerHTML=a.length?a.map(u=>`<div class="update-item ${u.priority}"><div><strong>${escapeHtml(u.title)}</strong>${u.detail?`<small>${escapeHtml(u.detail)}</small>`:''}${u.date?`<small>🗓️ ${new Date(u.date).toLocaleString()}</small>`:''}</div><button class="btn danger" onclick="deleteImportantUpdate(${u.id})">×</button></div>`).join(''):'<p class="muted">No important updates yet.</p>'}
let penCanvas,penCtx,penDrawing=false,penMode='draw',penLast=null;function initializePenCanvas(){penCanvas=document.getElementById('penCanvas');if(!penCanvas)return;penCtx=penCanvas.getContext('2d');resizePenCanvas();addEventListener('resize',resizePenCanvas);penCanvas.addEventListener('pointerdown',e=>{e.preventDefault();penDrawing=true;penLast=penPoint(e)});penCanvas.addEventListener('pointermove',movePen);addEventListener('pointerup',()=>{penDrawing=false;penLast=null});const s=store.get('penCanvasImage','');if(s){const i=new Image;i.onload=()=>penCtx.drawImage(i,0,0,penCanvas.getBoundingClientRect().width,penCanvas.getBoundingClientRect().height);i.src=s}document.getElementById('typedNote').value=store.get('typedPenNote','')}function resizePenCanvas(){const r=penCanvas.getBoundingClientRect(),d=devicePixelRatio||1;penCanvas.width=r.width*d;penCanvas.height=r.height*d;penCtx.setTransform(d,0,0,d,0,0);penCtx.lineCap='round';penCtx.lineJoin='round'}function penPoint(e){const r=penCanvas.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top,p:e.pressure||.5}}function movePen(e){if(!penDrawing)return;e.preventDefault();const p=penPoint(e),b=+document.getElementById('penSize').value,q=e.pointerType==='pen'?Math.max(.2,p.p):.65;penCtx.globalCompositeOperation=penMode==='erase'?'destination-out':'source-over';penCtx.strokeStyle=document.getElementById('penColor').value;penCtx.lineWidth=penMode==='erase'?b*3:b*(.45+q);penCtx.beginPath();penCtx.moveTo(penLast.x,penLast.y);penCtx.lineTo(p.x,p.y);penCtx.stroke();penLast=p}function setPenMode(m){penMode=m}function clearPenCanvas(){if(confirm('Clear the pen notebook?')){penCtx.clearRect(0,0,penCanvas.width,penCanvas.height);store.set('penCanvasImage','')}}function savePenNote(){store.set('penCanvasImage',penCanvas.toDataURL('image/png'));store.set('typedPenNote',document.getElementById('typedNote').value);alert('Pen note saved.')}async function shareNoteToKeep(){savePenNote();const text=document.getElementById('typedNote').value||'Pro Hub handwritten note',blob=await new Promise(r=>penCanvas.toBlob(r,'image/png')),file=new File([blob],'pro-hub-note.png',{type:'image/png'});if(navigator.canShare?.({files:[file]}))await navigator.share({title:'Pro Hub Note',text,files:[file]});else if(navigator.share)await navigator.share({title:'Pro Hub Note',text});else{await navigator.clipboard.writeText(text);open('https://keep.google.com/','_blank');alert('Text copied. Paste it into Keep.')}}function downloadPenNote(){const a=document.createElement('a');a.href=penCanvas.toDataURL('image/png');a.download='pro-hub-note.png';a.click()}
let scoreLeague='nba',scoreDate=new Date();function selectScoreLeague(l,b){scoreLeague=l;document.querySelectorAll('.score-tab').forEach(x=>x.classList.remove('primary'));b.classList.add('primary');loadLiveScores()}function changeScoreDate(d){scoreDate.setDate(scoreDate.getDate()+d);loadLiveScores()}function scoreUrl(){const d=scoreDate.toISOString().slice(0,10).replaceAll('-',''),m={nba:`https://site.api.espn.com/apis/site/v2/sports/basketball/nba/scoreboard?dates=${d}`,nfl:`https://site.api.espn.com/apis/site/v2/sports/football/nfl/scoreboard?dates=${d}`,'college-football':`https://site.api.espn.com/apis/site/v2/sports/football/college-football/scoreboard?dates=${d}&limit=100&groups=80`};return m[scoreLeague]}async function loadLiveScores(){const l=document.getElementById('scoreDateLabel'),s=document.getElementById('liveScoresStatus'),g=document.getElementById('liveScoresList');if(!g)return;l.textContent=scoreDate.toLocaleDateString([],{weekday:'short',month:'short',day:'numeric'});s.textContent='Loading scores…';try{const r=await fetch(scoreUrl()),d=await r.json(),e=d.events||[];s.textContent=e.length?`${e.length} games`:'No games scheduled.';g.innerHTML=e.map(x=>{const c=x.competitions?.[0]||{},t=c.competitors||[],a=t.find(z=>z.homeAway==='away')||t[0]||{},h=t.find(z=>z.homeAway==='home')||t[1]||{};return`<div class="score-card"><div class="score-state">${escapeHtml(x.status?.type?.shortDetail||'')}</div><div class="score-team"><span>${escapeHtml(a.team?.displayName||'Away')}</span><span class="score-value">${escapeHtml(a.score||'-')}</span></div><div class="score-team"><span>${escapeHtml(h.team?.displayName||'Home')}</span><span class="score-value">${escapeHtml(h.score||'-')}</span></div><div class="score-meta">${escapeHtml(c.broadcasts?.[0]?.names?.join(', ')||'')}</div></div>`}).join('')}catch{s.textContent='Scores could not be loaded.'}}
let gmailAccessToken='',gmailTokenClient=null;function connectGmail(){const id=document.getElementById('gmailClientId').value.trim();if(!id)return alert('Paste your Google OAuth Web Client ID.');if(!google?.accounts?.oauth2)return alert('Google authorization is still loading.');store.set('gmailClientId',id);gmailTokenClient=google.accounts.oauth2.initTokenClient({client_id:id,scope:'https://www.googleapis.com/auth/gmail.readonly',callback:r=>{if(r.error)return setGmailStatus('Permission not granted.');gmailAccessToken=r.access_token;refreshGmail()}});gmailTokenClient.requestAccessToken({prompt:'consent'})}async function refreshGmail(){if(!gmailAccessToken)return setGmailStatus('Connect Gmail first.');try{const r=await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=8&q=in:inbox',{headers:{Authorization:`Bearer ${gmailAccessToken}`}}),d=await r.json(),m=await Promise.all((d.messages||[]).map(async x=>(await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${x.id}?format=metadata&metadataHeaders=Subject&metadataHeaders=From`,{headers:{Authorization:`Bearer ${gmailAccessToken}`}})).json()));document.getElementById('gmailMessages').innerHTML=m.map(x=>{const h=Object.fromEntries((x.payload?.headers||[]).map(y=>[y.name.toLowerCase(),y.value]));return`<div class="list-item"><div class="left"><strong>${escapeHtml(h.subject||'(No subject)')}</strong><small>${escapeHtml(h.from||'')}</small><small>${escapeHtml(x.snippet||'')}</small></div><a class="btn primary" target="_blank" href="https://mail.google.com/mail/u/0/#inbox/${x.id}">Open</a></div>`}).join('');setGmailStatus(`${m.length} recent messages`)}catch{setGmailStatus('Gmail could not be loaded. Connect again.')}}function disconnectGmail(){if(gmailAccessToken)google.accounts.oauth2.revoke(gmailAccessToken);gmailAccessToken='';document.getElementById('gmailMessages').innerHTML='';setGmailStatus('Disconnected.')}function setGmailStatus(t){const e=document.getElementById('gmailStatus');if(e)e.textContent=t}function initializeGmailSettings(){const e=document.getElementById('gmailClientId');if(e)e.value=store.get('gmailClientId','')}

  renderImportantUpdates();
  initializePenCanvas();
  initializeGmailSettings();
  loadLiveScores();
  }

  let currentLinkCategory = "";
  function openLinkManager(category) {
    currentLinkCategory = category;
    document.getElementById("linkCategory").value = category;
    document.getElementById("linkModal").classList.add("open");
  }
  function closeModal() { document.getElementById("linkModal").classList.remove("open"); }

  function saveProjectLink() {
    const name = document.getElementById("linkName").value.trim();
    const url = document.getElementById("linkUrl").value.trim();
    if (!name || !url) return alert("Enter a name and URL.");
    const links = store.get("projectLinks", []);
    links.push({id: Date.now(), category: currentLinkCategory, name, url});
    store.set("projectLinks", links);
    document.getElementById("linkName").value = "";
    document.getElementById("linkUrl").value = "";
    closeModal();
    renderProjectLinks();
  }

  function deleteProjectLink(id) {
    store.set("projectLinks", store.get("projectLinks", []).filter(l => l.id !== id));
    renderProjectLinks();
  }

  function renderProjectLinks() {
    const links = store.get("projectLinks", []);
    document.getElementById("workLinks").innerHTML = links.map(l => `
      <div class="list-item">
        <div class="left"><strong>${escapeHtml(l.name)}</strong><small>${escapeHtml(l.category)}</small></div>
        <div class="action-row" style="margin:0">
          <a class="btn primary" href="${safeUrl(l.url)}" target="_blank">Open</a>
          <button class="btn danger" onclick="deleteProjectLink(${l.id})">×</button>
        </div>
      </div>`).join("");
  }

  function exportBackup() {
    const data = {};
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      data[key] = localStorage.getItem(key);
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], {type:"application/json"});
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "michael-pro-hub-backup.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  document.getElementById("importFile").addEventListener("change", async e => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      Object.entries(data).forEach(([k,v]) => localStorage.setItem(k,v));
      location.reload();
    } catch { alert("That backup file could not be imported."); }
  });

  function resetHub() {
    if (confirm("Reset all saved Hub data on this device?")) {
      localStorage.clear();
      location.reload();
    }
  }

  function escapeHtml(str="") {
    return str.replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m]));
  }

  function safeUrl(url) {
    try {
      const parsed = new URL(url.startsWith("http") ? url : `https://${url}`);
      return ["http:","https:"].includes(parsed.protocol) ? parsed.href : "#";
    } catch { return "#"; }
  }

  function loadSavedFields() {
    ["quickNotes","sportsNotes","shoppingNotes","water","protein","workout","calories","workoutPlaylist","drivingPlaylist"].forEach(id => {
      const val = store.get(id, "");
      const el = document.getElementById(id);
      if (el) el.value = val;
    });
  }

  let deferredPrompt;
  const installBtn = document.getElementById("installBtn");
  window.addEventListener("beforeinstallprompt", e => {
    e.preventDefault();
    deferredPrompt = e;
    installBtn.style.display = "grid";
  });
  installBtn.addEventListener("click", async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      deferredPrompt = null;
    } else {
      alert("Open your browser menu and choose Add to Home screen or Install app.");
    }
  });

  if ("serviceWorker" in navigator) navigator.serviceWorker.register("./service-worker.js");

  updateClock();
  setInterval(updateClock, 30000);
  loadSavedFields();
  renderWatchList();
  updateWeight();
  renderClasses();
  renderProjectLinks();

  const wallpaperPresets = [
    {id:"space", name:"Space", image:"linear-gradient(135deg,#07111f,#111b3a 50%,#2d1b5f)"},
    {id:"sunset", name:"Sunset", image:"linear-gradient(135deg,#ff9966,#ff5e62 50%,#3a1c71)"},
    {id:"ocean", name:"Ocean", image:"linear-gradient(135deg,#001f3f,#0074d9 50%,#39cccc)"},
    {id:"forest", name:"Forest", image:"linear-gradient(135deg,#0b3d2e,#14532d 50%,#1f7a4c)"},
    {id:"thunder", name:"Thunder", image:"linear-gradient(135deg,#0b1f44,#1677ff 55%,#ff8a00)"},
    {id:"anime", name:"Anime", image:"linear-gradient(135deg,#2b1055,#7597de 55%,#ff8bd1)"},
    {id:"gaming", name:"Gaming", image:"linear-gradient(135deg,#080808,#341c5c 50%,#006d77)"},
    {id:"industrial", name:"Industrial", image:"linear-gradient(135deg,#1f2937,#4b5563 55%,#111827)"}
  ];

  function applyWallpaperImage(image, id="custom") {
    document.documentElement.style.setProperty("--wallpaper-image", image);
    store.set("wallpaperImage", image);
    store.set("wallpaperId", id);
    renderWallpaperGrid();
  }

  function renderWallpaperGrid() {
    const selected = store.get("wallpaperId", "space");
    const grid = document.getElementById("wallpaperGrid");
    if (!grid) return;
    grid.innerHTML = wallpaperPresets.map(w => `
      <button class="wallpaper-option ${selected===w.id?'active':''}" style="background-image:${w.image}" onclick="applyWallpaperImage('${w.image}','${w.id}')">
        <span>${w.name}</span>
      </button>`).join("");
  }

  document.getElementById("wallpaperFile").addEventListener("change", e => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => applyWallpaperImage(`url("${reader.result}")`, "custom");
    reader.readAsDataURL(file);
  });

  function clearCustomWallpaper() {
    applyWallpaperImage(wallpaperPresets[0].image, "space");
  }

  document.getElementById("wallpaperBrightness").addEventListener("input", e => {
    const value = Number(e.target.value)/100;
    document.documentElement.style.setProperty("--wallpaper-brightness", value);
    store.set("wallpaperBrightness", value);
  });

  document.getElementById("wallpaperBlur").addEventListener("input", e => {
    const value = `${e.target.value}px`;
    document.documentElement.style.setProperty("--wallpaper-blur", value);
    store.set("wallpaperBlur", value);
  });

  function setAccent(color) {
    document.documentElement.style.setProperty("--accent", color);
    store.set("accentColor", color);
  }

  function setDisplayMode(mode) {
    document.body.classList.remove("light-mode","oled-mode","glass-mode");
    if (mode === "light") document.body.classList.add("light-mode");
    if (mode === "oled") document.body.classList.add("oled-mode");
    if (mode === "glass") document.body.classList.add("glass-mode");
    store.set("displayMode", mode);
  }

  function applyThemePack(pack) {
    const map = {
      thunder: {wallpaper:"thunder", accent:"#7cb5ff", mode:"dark", effect:"rain"},
      anime: {wallpaper:"anime", accent:"#b48cff", mode:"glass", effect:"stars"},
      gaming: {wallpaper:"gaming", accent:"#7ee2a8", mode:"oled", effect:"stars"},
      industrial: {wallpaper:"industrial", accent:"#ffad66", mode:"dark", effect:"none"}
    };
    const t = map[pack];
    const w = wallpaperPresets.find(x => x.id === t.wallpaper);
    applyWallpaperImage(w.image, w.id);
    setAccent(t.accent);
    document.getElementById("accentSelect").value = t.accent;
    setDisplayMode(t.mode);
    setLiveEffect(t.effect);
    document.getElementById("effectSelect").value = t.effect;
  }

  function setLiveEffect(effect) {
    const layer = document.getElementById("effectLayer");
    layer.innerHTML = "";
    store.set("liveEffect", effect);
    if (effect === "stars") {
      for (let i=0;i<55;i++) {
        const s = document.createElement("span");
        s.className = "star";
        s.style.left = Math.random()*100 + "%";
        s.style.top = Math.random()*100 + "%";
        s.style.animationDelay = Math.random()*3 + "s";
        layer.appendChild(s);
      }
    } else if (effect === "rain") {
      for (let i=0;i<45;i++) {
        const d = document.createElement("span");
        d.className = "rain-drop";
        d.style.left = Math.random()*100 + "%";
        d.style.animationDuration = (0.8 + Math.random()*1.2) + "s";
        d.style.animationDelay = Math.random()*2 + "s";
        layer.appendChild(d);
      }
    }
  }

  function toggleAutoWallpaper() {
    const enabled = !store.get("autoWallpaper", false);
    store.set("autoWallpaper", enabled);
    applyAutoWallpaper();
    alert(`Automatic Day/Night ${enabled ? "enabled" : "disabled"}.`);
  }

  function applyAutoWallpaper() {
    if (!store.get("autoWallpaper", false)) return;
    const h = new Date().getHours();
    const id = h < 7 || h >= 20 ? "space" : h < 12 ? "ocean" : h < 18 ? "forest" : "sunset";
    const w = wallpaperPresets.find(x => x.id === id);
    applyWallpaperImage(w.image, w.id);
  }

  function loadThemeSettings() {
    const image = store.get("wallpaperImage", wallpaperPresets[0].image);
    const id = store.get("wallpaperId", "space");
    document.documentElement.style.setProperty("--wallpaper-image", image);
    document.documentElement.style.setProperty("--wallpaper-brightness", store.get("wallpaperBrightness", .72));
    document.documentElement.style.setProperty("--wallpaper-blur", store.get("wallpaperBlur", "0px"));
    const accent = store.get("accentColor", "#7cb5ff");
    setAccent(accent);
    const accentSelect = document.getElementById("accentSelect");
    if (accentSelect) accentSelect.value = accent;
    const brightness = document.getElementById("wallpaperBrightness");
    if (brightness) brightness.value = Math.round(store.get("wallpaperBrightness", .72)*100);
    const blur = document.getElementById("wallpaperBlur");
    if (blur) blur.value = parseInt(store.get("wallpaperBlur", "0px"));
    setDisplayMode(store.get("displayMode", "dark"));
    const effect = store.get("liveEffect", "none");
    const effectSelect = document.getElementById("effectSelect");
    if (effectSelect) effectSelect.value = effect;
    setLiveEffect(effect);
    applyAutoWallpaper();
    renderWallpaperGrid();
  }

  loadThemeSettings();

  const weatherCodes = {
    0:["Clear sky","☀️"],1:["Mostly clear","🌤️"],2:["Partly cloudy","⛅"],3:["Overcast","☁️"],
    45:["Fog","🌫️"],48:["Fog","🌫️"],51:["Light drizzle","🌦️"],53:["Drizzle","🌦️"],55:["Heavy drizzle","🌧️"],
    61:["Light rain","🌦️"],63:["Rain","🌧️"],65:["Heavy rain","🌧️"],71:["Light snow","🌨️"],
    73:["Snow","❄️"],75:["Heavy snow","❄️"],80:["Rain showers","🌦️"],81:["Rain showers","🌧️"],
    82:["Heavy showers","⛈️"],95:["Thunderstorm","⛈️"],96:["Thunderstorm","⛈️"],99:["Severe thunderstorm","⛈️"]
  };

  async function loadWeatherBySearch() {
    const input = document.getElementById("weatherLocationInput");
    const query = input ? input.value.trim() : "";
    if (!query) return alert("Enter a city, state, or ZIP code.");
    await geocodeAndLoadWeather(query);
  }

  async function saveWeatherFromSettings() {
    const input = document.getElementById("settingsWeatherLocation");
    const query = input ? input.value.trim() : "";
    if (!query) return alert("Enter a city, state, or ZIP code.");
    store.set("weatherSearch", query);
    await geocodeAndLoadWeather(query);
    alert("Weather location saved.");
  }

  async function geocodeAndLoadWeather(query) {
    setWeatherStatus("Finding location...");
    try {
      const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1&language=en&format=json`;
      const response = await fetch(url);
      if (!response.ok) throw new Error("Location search failed.");
      const data = await response.json();
      if (!data.results || !data.results.length) throw new Error("Location not found.");
      const place = data.results[0];
      const label = [place.name, place.admin1, place.country_code].filter(Boolean).join(", ");
      store.set("weatherSearch", query);
      store.set("weatherCoords", {lat:place.latitude, lon:place.longitude, label});
      await loadWeather(place.latitude, place.longitude, label);
    } catch (error) {
      setWeatherStatus(error.message || "Weather could not be loaded.");
    }
  }

  function loadWeatherFromDevice() {
    if (!navigator.geolocation) return alert("This browser does not support location access.");
    setWeatherStatus("Requesting your location...");
    navigator.geolocation.getCurrentPosition(
      pos => {
        const coords = {lat:pos.coords.latitude, lon:pos.coords.longitude, label:"Current location"};
        store.set("weatherCoords", coords);
        loadWeather(coords.lat, coords.lon, coords.label);
      },
      () => alert("Location permission was not granted. Enter a city instead."),
      {enableHighAccuracy:false, timeout:10000, maximumAge:600000}
    );
  }

  async function loadWeather(lat, lon, label) {
    setWeatherStatus("Loading weather...");
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&temperature_unit=fahrenheit&wind_speed_unit=mph&timezone=auto&forecast_days=5`;
      const response = await fetch(url);
      if (!response.ok) throw new Error("Weather service is unavailable.");
      const data = await response.json();
      const current = data.current;
      const info = weatherCodes[current.weather_code] || ["Current conditions","🌤️"];
      const locationLabel = document.getElementById("weatherLocationLabel");
      if (locationLabel) locationLabel.textContent = label;
      const temp = document.getElementById("weatherTemp");
      if (temp) temp.textContent = `${Math.round(current.temperature_2m)}°`;
      const condition = document.getElementById("weatherCondition");
      if (condition) condition.textContent = info[0];
      const icon = document.getElementById("weatherIcon");
      if (icon) icon.textContent = info[1];
      const details = document.getElementById("weatherDetails");
      if (details) details.textContent = `Feels like ${Math.round(current.apparent_temperature)}° • Humidity ${current.relative_humidity_2m}% • Wind ${Math.round(current.wind_speed_10m)} mph`;
      const forecast = document.getElementById("weatherForecast");
      if (forecast) {
        forecast.innerHTML = data.daily.time.map((date, i) => {
          const dayInfo = weatherCodes[data.daily.weather_code[i]] || ["Forecast","🌤️"];
          const day = new Date(date + "T12:00:00").toLocaleDateString([], {weekday:"short"});
          return `<div class="forecast-day"><strong>${day}</strong><div style="font-size:1.5rem">${dayInfo[1]}</div><span>${Math.round(data.daily.temperature_2m_max[i])}° / ${Math.round(data.daily.temperature_2m_min[i])}°</span></div>`;
        }).join("");
      }
    } catch (error) {
      setWeatherStatus(error.message || "Weather could not be loaded.");
    }
  }

  function setWeatherStatus(message) {
    const condition = document.getElementById("weatherCondition");
    if (condition) condition.textContent = message;
  }

  function initializeWeather() {
    const savedSearch = store.get("weatherSearch", "");
    const coords = store.get("weatherCoords", null);
    const searchInput = document.getElementById("weatherLocationInput");
    const settingsInput = document.getElementById("settingsWeatherLocation");
    if (searchInput) searchInput.value = savedSearch;
    if (settingsInput) settingsInput.value = savedSearch;
    if (coords) loadWeather(coords.lat, coords.lon, coords.label);
    else if (savedSearch) geocodeAndLoadWeather(savedSearch);
  }

  function addClassFromSettings() {
    const time = document.getElementById("classTimeInput").value.trim();
    const title = document.getElementById("classNameInput").value.trim();
    const detail = document.getElementById("classLocationInput").value.trim();
    if (!title) return alert("Enter a course name.");
    const classes = store.get("classes", defaultClasses);
    classes.push({time:time || "TBA", title, detail:detail || "Location TBA"});
    store.set("classes", classes);
    ["classTimeInput","classNameInput","classLocationInput"].forEach(id => document.getElementById(id).value = "");
    renderClasses();
  }

  function deleteClassAt(index) {
    const classes = store.get("classes", defaultClasses);
    classes.splice(index, 1);
    store.set("classes", classes);
    renderClasses();
  }

  function moveClass(index, direction) {
    const classes = store.get("classes", defaultClasses);
    const next = index + direction;
    if (next < 0 || next >= classes.length) return;
    [classes[index], classes[next]] = [classes[next], classes[index]];
    store.set("classes", classes);
    renderClasses();
  }

  function renderSettingsClasses() {
    const semesterInput = document.getElementById("semesterName");
    if (semesterInput) semesterInput.value = store.get("semesterName", "Current Semester");
    const list = document.getElementById("settingsClassList");
    if (!list) return;
    const classes = store.get("classes", defaultClasses);
    list.innerHTML = classes.length ? classes.map((c,i) => `
      <div class="list-item">
        <div class="left"><strong>${escapeHtml(c.title)}</strong><small>${escapeHtml(c.time)} • ${escapeHtml(c.detail)}</small></div>
        <div class="class-actions">
          <button class="btn" onclick="moveClass(${i},-1)">↑</button>
          <button class="btn" onclick="moveClass(${i},1)">↓</button>
          <button class="btn danger" onclick="deleteClassAt(${i})">×</button>
        </div>
      </div>`).join("") : '<p class="muted">No classes added.</p>';
  }

  function saveSemesterName() {
    const input = document.getElementById("semesterName");
    store.set("semesterName", input.value.trim() || "Current Semester");
    renderClasses();
    alert("Semester saved.");
  }

  function resetClasses() {
    if (!confirm("Reset the class list to the original examples?")) return;
    store.set("classes", defaultClasses);
    store.set("semesterName", "Current Semester");
    renderClasses();
  }


  const onboardingDefaults = {
    interests:["Sports","Gaming","Technology","Music","Movies & TV","Anime","Fitness","Travel","Cooking","Reading","Cars","Outdoors"],
    apps:[
      {name:"YouTube",url:"https://www.youtube.com/",icon:"▶️"},
      {name:"YouTube Music",url:"https://music.youtube.com/",icon:"🎵"},
      {name:"Netflix",url:"https://www.netflix.com/",icon:"🎬"},
      {name:"Crunchyroll",url:"https://www.crunchyroll.com/",icon:"🍥"},
      {name:"Spotify",url:"https://open.spotify.com/",icon:"🎧"},
      {name:"Disney+",url:"https://www.disneyplus.com/",icon:"🏰"},
      {name:"Hulu",url:"https://www.hulu.com/",icon:"📺"},
      {name:"Prime Video",url:"https://www.primevideo.com/",icon:"📽️"},
      {name:"ChatGPT",url:"https://chatgpt.com/",icon:"🤖"},
      {name:"Gmail",url:"https://mail.google.com/",icon:"✉️"}
    ],
    sections:["Entertainment","Sports","Weather","Health","Notes","Classes","Email","Pen Notebook","AI Tools"]
  };
  let wizardStep=1, wizardEditing=false, wizardCustomInterests=[], wizardTeams=[];

  function profileData(){
    return store.get("userProfile",{
      name:"",displayName:"",interests:[],teams:[],apps:["YouTube","YouTube Music","Netflix","Crunchyroll","ChatGPT","Gmail"],
      weather:"",sections:onboardingDefaults.sections
    });
  }

  function openOnboarding(editing=false){
    wizardEditing=editing;
    wizardStep=1;
    const p=profileData();
    document.getElementById("profileNameInput").value=p.name||"";
    document.getElementById("profileDisplayNameInput").value=p.displayName||p.name||"";
    document.getElementById("profileWeatherInput").value=p.weather||store.get("weatherSearch","");
    wizardCustomInterests=(p.interests||[]).filter(x=>!onboardingDefaults.interests.includes(x));
    wizardTeams=[...(p.teams||[])];
    renderWizardChoices(p);
    renderWizardTeams();
    showWizardStep();
    document.getElementById("onboardingModal").classList.add("open");
  }

  function renderWizardChoices(p){
    document.getElementById("interestChoices").innerHTML=onboardingDefaults.interests.map(x=>`
      <label class="choice-chip"><input type="checkbox" name="wizardInterest" value="${escapeHtml(x)}" ${(p.interests||[]).includes(x)?"checked":""}> ${escapeHtml(x)}</label>`).join("");
    document.getElementById("appChoices").innerHTML=onboardingDefaults.apps.map(x=>`
      <label class="choice-chip"><input type="checkbox" name="wizardApp" value="${escapeHtml(x.name)}" ${(p.apps||[]).includes(x.name)?"checked":""}> ${x.icon} ${escapeHtml(x.name)}</label>`).join("");
    document.getElementById("sectionChoices").innerHTML=onboardingDefaults.sections.map(x=>`
      <label class="choice-chip"><input type="checkbox" name="wizardSection" value="${escapeHtml(x)}" ${(p.sections||[]).includes(x)?"checked":""}> ${escapeHtml(x)}</label>`).join("");
    renderCustomInterestChips();
  }

  function addCustomWizardInterest(){
    const input=document.getElementById("customInterestInput"),v=input.value.trim();
    if(v&&!wizardCustomInterests.some(x=>x.toLowerCase()===v.toLowerCase())) wizardCustomInterests.push(v);
    input.value=""; renderCustomInterestChips();
  }
  function removeCustomInterest(i){wizardCustomInterests.splice(i,1);renderCustomInterestChips()}
  function renderCustomInterestChips(){
    document.getElementById("customInterestChips").innerHTML=wizardCustomInterests.map((x,i)=>`<span class="profile-chip">${escapeHtml(x)} <button onclick="removeCustomInterest(${i})" aria-label="Remove">×</button></span>`).join("");
  }

  function addWizardTeam(){
    const league=document.getElementById("teamLeagueInput").value,name=document.getElementById("teamNameInput").value.trim();
    if(!name)return alert("Enter a team name.");
    wizardTeams.push({league,name});document.getElementById("teamNameInput").value="";renderWizardTeams();
  }
  function removeWizardTeam(i){wizardTeams.splice(i,1);renderWizardTeams()}
  function renderWizardTeams(){
    document.getElementById("wizardTeamList").innerHTML=wizardTeams.length?wizardTeams.map((t,i)=>`
      <div class="list-item"><div class="left"><strong>${escapeHtml(t.name)}</strong><small>${escapeHtml(t.league)}</small></div>
      <button class="btn danger" onclick="removeWizardTeam(${i})">Remove</button></div>`).join(""):'<p class="muted">No teams added yet.</p>';
  }

  function showWizardStep(){
    document.querySelectorAll(".wizard-step").forEach(x=>x.classList.toggle("active",Number(x.dataset.step)===wizardStep));
    document.getElementById("wizardProgressBar").style.width=`${wizardStep/6*100}%`;
    document.getElementById("wizardBackBtn").style.visibility=wizardStep===1?"hidden":"visible";
    document.getElementById("wizardNextBtn").textContent=wizardStep===6?"Finish Setup":"Next";
    if(wizardStep===6)renderProfileSummary();
  }
  function wizardBack(){if(wizardStep>1){wizardStep--;showWizardStep()}}
  function wizardNext(){
    if(wizardStep===1&&!document.getElementById("profileNameInput").value.trim())return alert("Enter your first name.");
    if(wizardStep<6){wizardStep++;showWizardStep()}else finishOnboarding();
  }
  function checkedValues(name){return [...document.querySelectorAll(`input[name="${name}"]:checked`)].map(x=>x.value)}
  function collectWizardProfile(){
    return {
      name:document.getElementById("profileNameInput").value.trim(),
      displayName:document.getElementById("profileDisplayNameInput").value.trim()||document.getElementById("profileNameInput").value.trim(),
      interests:[...checkedValues("wizardInterest"),...wizardCustomInterests],
      teams:wizardTeams,
      apps:checkedValues("wizardApp"),
      weather:document.getElementById("profileWeatherInput").value.trim(),
      sections:checkedValues("wizardSection")
    };
  }
  function renderProfileSummary(){
    const p=collectWizardProfile();
    document.getElementById("profileSummary").innerHTML=`
      <strong>Welcome, ${escapeHtml(p.displayName)}!</strong>
      <p>${p.interests.length} interests • ${p.teams.length} favorite teams • ${p.apps.length} app shortcuts</p>
      <p>Weather: ${escapeHtml(p.weather||"Not selected")}</p>`;
  }
  async function finishOnboarding(){
    const p=collectWizardProfile();
    store.set("userProfile",p);store.set("onboardingComplete",true);
    document.getElementById("onboardingModal").classList.remove("open");
    applyPersonalization();
    if(p.weather){store.set("weatherSearch",p.weather);await geocodeAndLoadWeather(p.weather)}
    if(document.getElementById("saveProfileBackup").checked)exportProfile();
  }

  function applyPersonalization(){
    const p=profileData(),name=p.displayName||p.name||"";
    const hour=new Date().getHours(),part=hour<12?"Good morning":hour<18?"Good afternoon":"Good evening";
    const greeting=document.getElementById("greeting");
    if(greeting)greeting.textContent=name?`${part}, ${name}`:part;
    const welcome=document.getElementById("welcomeHeading");
    if(welcome)welcome.textContent=name?`Welcome back, ${name}`:"Welcome back";
    renderPersonalInterests();
    renderFavoriteTeams();
    renderPersonalApps();
  }

  function renderPersonalInterests(){
    const el=document.getElementById("personalInterestGrid"),items=profileData().interests||[];
    if(el)el.innerHTML=items.length?items.map(x=>`<div class="interest-card"><strong>${escapeHtml(x)}</strong></div>`).join(""):'<p class="muted">Add interests in Settings.</p>';
  }
  function teamSearchUrl(t){return `https://www.google.com/search?q=${encodeURIComponent(t.name+" "+t.league+" scores")}`}
  function renderFavoriteTeams(){
    const el=document.getElementById("favoriteTeamsGrid"),teams=profileData().teams||[];
    if(el)el.innerHTML=teams.length?teams.map(t=>`<div class="interest-card"><strong>${escapeHtml(t.name)}</strong><span class="tiny muted" style="display:block;margin:4px 0 9px">${escapeHtml(t.league)}</span><a class="btn primary" target="_blank" href="${teamSearchUrl(t)}">Team Updates</a></div>`).join(""):'<p class="muted">Add favorite teams during setup.</p>';
  }
  function renderPersonalApps(){
    const grid=document.querySelector("#home .quick-grid");if(!grid)return;
    const selected=profileData().apps||[];
    grid.innerHTML=onboardingDefaults.apps.filter(a=>selected.includes(a.name)).map(a=>`<a class="quick-link" href="${a.url}" target="_blank"><span class="emoji">${a.icon}</span><strong>${escapeHtml(a.name)}</strong></a>`).join("");
  }

  function exportProfile(){
    const blob=new Blob([JSON.stringify(profileData(),null,2)],{type:"application/json"});
    const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="personal-pro-hub-profile.json";a.click();URL.revokeObjectURL(a.href);
  }
  function importProfile(event){
    const file=event.target.files?.[0];if(!file)return;
    const reader=new FileReader();reader.onload=()=>{try{const p=JSON.parse(reader.result);store.set("userProfile",p);store.set("onboardingComplete",true);applyPersonalization();alert("Profile imported.");}catch{alert("That profile file could not be read.");}};reader.readAsText(file);
  }
  function resetPersonalization(){
    if(!confirm("Erase this profile and run first-time setup again?"))return;
    localStorage.removeItem("prohub_userProfile");localStorage.removeItem("prohub_onboardingComplete");location.reload();
  }
  function initializeOnboarding(){
    applyPersonalization();
    if(!store.get("onboardingComplete",false))setTimeout(()=>openOnboarding(false),250);
  }

  initializeOnboarding();
  initializeWeather();
  renderSettingsClasses();
