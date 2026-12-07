const PASSWORD_DURATIONS = {
  "moaz2026": 120,
  "vip99": 240,
  "pass123": 60
};

const sampleNames = ["a***8", "m***2", "k***9", "s***1", "r***5", "t***4", "z***7", "o***3", "h***6"];

let timerInterval;
let feedInterval;

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("loginBtn").addEventListener("click", handleLogin);
  document.getElementById("logoutBtn").addEventListener("click", () => handleLogout());
  document.getElementById("predictBtn").addEventListener("click", generatePrediction);

  const savedSession = localStorage.getItem("aviator_session");
  if (savedSession) {
    const session = JSON.parse(savedSession);
    if (Date.now() < session.expiresAt) {
      openDashboard(session.playerId, session.expiresAt);
    } else {
      localStorage.removeItem("aviator_session");
    }
  }
});

function handleLogin() {
  const idVal = document.getElementById("playerIdInput").value.trim();
  const passVal = document.getElementById("passwordInput").value.trim();
  const errorMsg = document.getElementById("errorMsg");

  if (idVal.length > 0 && Object.prototype.hasOwnProperty.call(PASSWORD_DURATIONS, passVal)) {
    const durationMinutes = PASSWORD_DURATIONS[passVal];
    const expiresAt = Date.now() + durationMinutes * 60 * 1000;

    localStorage.setItem("aviator_session", JSON.stringify({
      playerId: idVal,
      expiresAt: expiresAt
    }));

    errorMsg.style.display = "none";
    openDashboard(idVal, expiresAt);
  } else {
    errorMsg.textContent = "بيانات الدخول غير صحيحة.";
    errorMsg.style.display = "block";
  }
}

function openDashboard(playerId, expiresAt) {
  document.getElementById("loginSection").style.display = "none";
  document.getElementById("dashboardSection").style.display = "block";
  document.getElementById("displayUserId").textContent = playerId;

  startSessionTimer(expiresAt);
  startLiveFeed();
}

function startSessionTimer(expiresAt) {
  clearInterval(timerInterval);

  function updateTimer() {
    const remainingMs = expiresAt - Date.now();

    if (remainingMs <= 0) {
      clearInterval(timerInterval);
      handleLogout("انتهت مدة صلاحية الكود الخاص بك.");
      return;
    }

    const totalSeconds = Math.floor(remainingMs / 1000);
    const hours = String(Math.floor(totalSeconds / 3600)).padStart(2, "0");
    const minutes = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, "0");
    const seconds = String(totalSeconds % 60).padStart(2, "0");

    document.getElementById("sessionTimer").textContent = `${hours}:${minutes}:${seconds}`;
  }

  updateTimer();
  timerInterval = setInterval(updateTimer, 1000);
}

function handleLogout(reasonMessage = "") {
  clearInterval(timerInterval);
  clearInterval(feedInterval);
  localStorage.removeItem("aviator_session");

  document.getElementById("dashboardSection").style.display = "none";
  document.getElementById("loginSection").style.display = "block";
  document.getElementById("passwordInput").value = "";

  if (reasonMessage) {
    const errorMsg = document.getElementById("errorMsg");
    errorMsg.textContent = reasonMessage;
    errorMsg.style.display = "block";
  }
}

function generatePrediction() {
  const btn = document.getElementById("predictBtn");
  const valEl = document.getElementById("predictionValue");
  const statusEl = document.getElementById("statusText");

  btn.disabled = true;
  statusEl.textContent = "جاري تحليل الجولة...";
  valEl.style.color = "#8b949e";

  setTimeout(() => {
    const rand = Math.random();
    let target;
    if (rand < 0.7) {
      target = (Math.random() * (3.2 - 1.15) + 1.15).toFixed(2);
    } else if (rand < 0.92) {
      target = (Math.random() * (8.0 - 3.2) + 3.2).toFixed(2);
    } else {
      target = (Math.random() * (25.0 - 8.0) + 8.0).toFixed(2);
    }

    valEl.textContent = target + "x";
    valEl.style.color = "#4cd964";
    statusEl.textContent = "إشارة مؤكدة";
    btn.disabled = false;
  }, 1200);
}

function renderFakeBets() {
  const tbody = document.getElementById("betsTableBody");
  tbody.innerHTML = "";

  for (let i = 0; i < 6; i++) {
    const name = sampleNames[Math.floor(Math.random() * sampleNames.length)];
    const bet = (Math.floor(Math.random() * 20) + 1) * 50;
    const mult = (Math.random() * (3.8 - 1.3) + 1.3).toFixed(2);
    const win = (bet * parseFloat(mult)).toFixed(0);

    tbody.innerHTML += `
      <tr>
        <td>${name}</td>
        <td>${bet} EGP</td>
        <td><span class="win-badge">${mult}x</span></td>
        <td style="color: #4cd964; font-weight: bold;">${win} EGP</td>
      </tr>
    `;
  }

  const playersCount = Math.floor(Math.random() * (480 - 390) + 390);
  document.getElementById("activePlayersCount").textContent = playersCount + " لاعب متصل";
}

function startLiveFeed() {
  renderFakeBets();
  clearInterval(feedInterval);
  feedInterval = setInterval(renderFakeBets, 3500);
}
