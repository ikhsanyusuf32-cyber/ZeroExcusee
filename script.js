/* ============================================================
   MyDiscipline – script.js
   Semua logika: data, checklist, statistik, grafik, export
   ============================================================ */

"use strict";

// ============================================================
// DATA APLIKASI
// ============================================================

/** Materi belajar tiap hari (index 0 = Minggu, 1 = Senin, ... 6 = Sabtu) */
const JADWAL_BELAJAR = {
  1: [
    { id: "kreaplin", icon: "🧠", label: "Kreaplin" },
    { id: "matdas", icon: "➗", label: "Matematika Dasar" },
  ],
  2: [
    { id: "papicostic", icon: "🔊", label: "Papicostic" },
    { id: "cift", icon: "🔍", label: "CIFT" },
  ],
  3: [
    { id: "deret", icon: "🔢", label: "Deret Angka" },
    { id: "persamaan", icon: "📝", label: "Persamaan Kata" },
  ],
  4: [
    { id: "hafalan", icon: "💬", label: "Hafalan Kata" },
    { id: "gbpohon", icon: "🌳", label: "Gambar Pohon" },
  ],
  5: [
    { id: "gborang", icon: "🧍", label: "Gambar Orang" },
    { id: "tiu5", icon: "📋", label: "TIU 5" },
  ],
  6: [
    { id: "hiragana", icon: "🇯🇵", label: "Huruf Hiragana" },
    { id: "katakana", icon: "🇯🇵", label: "Huruf Katakana" },
  ],
  0: [], // Minggu = libur
};

/** Kewajiban harian (selalu tampil) */
const KEWAJIBAN_HARIAN = [
  { id: "tahajud", icon: "🌙", label: "Bangun jam 03.00 & Sholat Tahajud" },
  { id: "subuh", icon: "🌅", label: "Sholat Subuh" },
  { id: "dzuhur", icon: "☀️", label: "Sholat Dzuhur" },
  { id: "ashar", icon: "🌤️", label: "Sholat Ashar" },
  { id: "maghrib", icon: "🌆", label: "Sholat Maghrib" },
  { id: "isya", icon: "🌃", label: "Sholat Isya" },
  { id: "waqiah", icon: "📖", label: "Al Waqiah (Subuh/Maghrib)" },
  { id: "pushup", icon: "💪", label: "Push Up 30x" },
  { id: "situp", icon: "🏋️", label: "Sit Up 30x" },
  { id: "plank", icon: "🧘", label: "Plank 1 Menit" },
  { id: "perut", icon: "🔥", label: "Latihan Otot Perut 2 Menit" },
  { id: "lari", icon: "🏃", label: "Lari Minimal 2 KM", optional: true },
];

/** Kewajiban khusus hari tertentu */
const KEWAJIBAN_KHUSUS = {
  1: [{ id: "puasa_senin", icon: "🤲", label: "Puasa Senin" }],
  4: [{ id: "puasa_kamis", icon: "🤲", label: "Puasa Kamis" }],
};

/** Motivasi harian acak */
const MOTIVASI = [
  "Sedikit demi sedikit, hasil besar akan datang.",
  "Disiplin hari ini adalah kesuksesan masa depan.",
  "Jangan kalah oleh rasa malas.",
  "Setiap langkah kecil membawamu lebih dekat ke tujuan.",
  "Orang sukses bukan yang paling pintar, tapi yang paling konsisten.",
  "Mulailah hari dengan niat yang kuat, akhiri dengan syukur.",
  "Tidak ada waktu yang terbuang jika digunakan dengan benar.",
  "Kemenangan dimulai dari kebiasaan kecil yang dilakukan setiap hari.",
  "Bergerak meski lambat, lebih baik daripada diam.",
  "Hari ini usahamu, besok hasilnya.",
];

/** Nama hari dalam bahasa Indonesia */
const NAMA_HARI = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const NAMA_BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];

// ============================================================
// HELPERS STORAGE
// ============================================================

/** Kunci storage berdasarkan tanggal (YYYY-MM-DD) */
function todayKey() {
  const d = new Date();
  return `mydiscipline_${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** Ambil data hari ini dari localStorage */
function loadTodayData() {
  try {
    return JSON.parse(localStorage.getItem(todayKey())) || {};
  } catch {
    return {};
  }
}

/** Simpan data hari ini ke localStorage */
function saveTodayData(data) {
  localStorage.setItem(todayKey(), JSON.stringify(data));
}

/** Ambil data semua hari dari localStorage (7 hari terakhir) */
function loadWeekData() {
  const result = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = `mydiscipline_${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const raw = localStorage.getItem(key);
    const data = raw ? JSON.parse(raw) : null;
    result.push({ date: d, data, dayIdx: d.getDay() });
  }
  return result;
}

// ============================================================
// STATE
// ============================================================

let todayData = loadTodayData(); // { [id]: true/false }
let weeklyChart = null;

// ============================================================
// INISIALISASI
// ============================================================

document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  initNav();
  initSidebar();
  initClock();
  initCountdown();
  showMotivasi();
  renderDashboard();
  renderJadwalPage();
  initButtons();
});

// ============================================================
// TEMA (Dark / Light)
// ============================================================

function initTheme() {
  const saved = localStorage.getItem("mydiscipline_theme") || "light";
  setTheme(saved);

  document.getElementById("themeToggle").addEventListener("click", toggleTheme);
  document.getElementById("themeToggleMobile").addEventListener("click", toggleTheme);
}

function setTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("mydiscipline_theme", theme);
  const isDark = theme === "dark";
  document.getElementById("themeIcon").textContent = isDark ? "☀️" : "🌙";
  document.getElementById("themeLabel").textContent = isDark ? "Light Mode" : "Dark Mode";
  document.getElementById("themeIconMobile").textContent = isDark ? "☀️" : "🌙";
  // Update chart jika ada
  if (weeklyChart) buildChart();
}

function toggleTheme() {
  const current = document.documentElement.getAttribute("data-theme");
  setTheme(current === "dark" ? "light" : "dark");
}

// ============================================================
// NAVIGASI
// ============================================================

function initNav() {
  document.querySelectorAll("[data-page]").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      const page = el.getAttribute("data-page");
      navigateTo(page);
      // Tutup sidebar di mobile
      closeSidebar();
    });
  });
}

function navigateTo(page) {
  // Hapus active dari nav
  document.querySelectorAll(".nav-item").forEach((n) => n.classList.remove("active"));
  document.querySelectorAll(`.nav-item[data-page="${page}"]`).forEach((n) => n.classList.add("active"));

  // Tampilkan halaman
  document.querySelectorAll(".page").forEach((p) => p.classList.remove("active"));
  const target = document.getElementById(`page-${page}`);
  if (target) target.classList.add("active");

  // Render konten halaman
  if (page === "statistik") renderStatistik();
  if (page === "kewajiban") renderKewajiban();
}

// ============================================================
// SIDEBAR MOBILE
// ============================================================

function initSidebar() {
  const hamburger = document.getElementById("hamburger");
  const overlay = document.getElementById("sidebarOverlay");

  hamburger.addEventListener("click", openSidebar);
  overlay.addEventListener("click", closeSidebar);
}

function openSidebar() {
  document.getElementById("sidebar").classList.add("open");
  document.getElementById("sidebarOverlay").classList.add("open");
}
function closeSidebar() {
  document.getElementById("sidebar").classList.remove("open");
  document.getElementById("sidebarOverlay").classList.remove("open");
}

// ============================================================
// JAM DIGITAL
// ============================================================

function initClock() {
  updateClock();
  setInterval(updateClock, 1000);
}

function updateClock() {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  const ss = String(now.getSeconds()).padStart(2, "0");
  document.getElementById("jamDigital").textContent = `${hh}:${mm}:${ss}`;

  const tgl = `${NAMA_HARI[now.getDay()]}, ${now.getDate()} ${NAMA_BULAN[now.getMonth()]} ${now.getFullYear()}`;
  document.getElementById("tanggalHari").textContent = tgl;
}

// ============================================================
// COUNTDOWN ke 03.00
// ============================================================

function initCountdown() {
  updateCountdown();
  setInterval(updateCountdown, 1000);
}

function updateCountdown() {
  const now = new Date();
  const target = new Date();

  // 03.00 berikutnya
  target.setHours(3, 0, 0, 0);
  if (now >= target) target.setDate(target.getDate() + 1);

  const diff = target - now;
  const hh = String(Math.floor(diff / 3600000)).padStart(2, "0");
  const mm = String(Math.floor((diff % 3600000) / 60000)).padStart(2, "0");
  const ss = String(Math.floor((diff % 60000) / 1000)).padStart(2, "0");
  document.getElementById("countdownTimer").textContent = `${hh}:${mm}:${ss}`;
}

// ============================================================
// MOTIVASI
// ============================================================

function showMotivasi() {
  const idx = Math.floor(Math.random() * MOTIVASI.length);
  document.getElementById("motivationText").textContent = MOTIVASI[idx];
}

// ============================================================
// RENDER DASHBOARD
// ============================================================

function renderDashboard() {
  const dayIdx = new Date().getDay();

  // Label hari
  document.getElementById("hariLabel").textContent = NAMA_HARI[dayIdx];
  document.getElementById("wajibanHariLabel").textContent = NAMA_HARI[dayIdx];

  renderBelajarList();
  renderWajibanDashPreview();
  updateProgress();
}

// ---- Daftar belajar hari ini ----
function renderBelajarList() {
  const dayIdx = new Date().getDay();
  const materi = JADWAL_BELAJAR[dayIdx] || [];
  const container = document.getElementById("belajarList");

  if (dayIdx === 0) {
    // Minggu = libur
    container.innerHTML = `
      <div class="libur-banner">
        <h3>🎉 Hari Libur Belajar!</h3>
        <p>Hari Minggu adalah hari istirahat. Nikmati waktu luangmu!</p>
      </div>`;
    return;
  }

  if (materi.length === 0) {
    container.innerHTML = '<p style="color:var(--text-muted);font-size:14px;">Tidak ada materi hari ini.</p>';
    return;
  }

  container.innerHTML = "";
  materi.forEach((m) => {
    const done = !!todayData[m.id];
    container.appendChild(buildCheckItem(m, done, "belajar"));
  });
}

// ---- Preview kewajiban di dashboard ----
function renderWajibanDashPreview() {
  const dayIdx = new Date().getDay();
  const allItems = getWajibanHariIni(dayIdx);
  const preview = allItems.slice(0, 6); // Tampilkan 6 pertama
  const container = document.getElementById("wajibanDashList");
  container.innerHTML = "";
  preview.forEach((item) => {
    const done = !!todayData[item.id];
    container.appendChild(buildCheckItem(item, done, "wajib"));
  });
}

// ---- Render halaman kewajiban ----
function renderKewajiban() {
  const dayIdx = new Date().getDay();
  const allItems = getWajibanHariIni(dayIdx);
  const container = document.getElementById("wajibanFullList");
  document.getElementById("wajibanHariLabel").textContent = NAMA_HARI[dayIdx];

  container.innerHTML = "";
  allItems.forEach((item) => {
    const done = !!todayData[item.id];
    container.appendChild(buildCheckItem(item, done, "wajib"));
  });

  updateWajibanProgress(allItems);
}

/** Gabungkan kewajiban harian + khusus hari tertentu */
function getWajibanHariIni(dayIdx) {
  const base = [...KEWAJIBAN_HARIAN];
  const khusus = KEWAJIBAN_KHUSUS[dayIdx] || [];
  return [...base, ...khusus];
}

// ---- Build satu checklist item ----
function buildCheckItem(item, done, type) {
  const div = document.createElement("div");
  div.className = "checklist-item" + (done ? " done" : "");
  div.dataset.id = item.id;
  div.dataset.type = type;

  div.innerHTML = `
    <div class="ci-check"></div>
    <span class="ci-icon">${item.icon}</span>
    <span class="ci-label">${item.label}${item.optional ? '<span class="ci-optional">opsional</span>' : ""}</span>
  `;

  div.addEventListener("click", () => toggleItem(item.id, type));
  return div;
}

/** Toggle checklist item */
function toggleItem(id, type) {
  todayData[id] = !todayData[id];
  saveTodayData(todayData);

  // Update semua DOM yang punya data-id ini
  document.querySelectorAll(`.checklist-item[data-id="${id}"]`).forEach((el) => {
    const isDone = todayData[id];
    el.classList.toggle("done", isDone);
    if (isDone) {
      el.classList.add("just-done");
      setTimeout(() => el.classList.remove("just-done"), 400);
    }
  });

  updateProgress();
  if (type === "wajib") {
    const dayIdx = new Date().getDay();
    updateWajibanProgress(getWajibanHariIni(dayIdx));
  }

  // Update statistik jika sedang aktif
  if (document.getElementById("page-statistik").classList.contains("active")) {
    renderStatistik();
  }
}

// ---- Update ring progress ----
function updateProgress() {
  const dayIdx = new Date().getDay();
  const materi = JADWAL_BELAJAR[dayIdx] || [];
  const kewajiban = getWajibanHariIni(dayIdx);

  // Hitung belajar
  const totalB = materi.length;
  const doneB = materi.filter((m) => todayData[m.id]).length;

  // Hitung kewajiban
  const totalW = kewajiban.length;
  const doneW = kewajiban.filter((k) => todayData[k.id]).length;

  // Total
  const total = totalB + totalW;
  const done = doneB + doneW;

  setRing("ringBelajar", "pctBelajar", "progBelajar", doneB, totalB);
  setRing("ringWajib", "pctWajib", "progWajib", doneW, totalW);
  setRing("ringTotal", "pctTotal", "progTotal", done, total);
}

function setRing(ringId, pctId, valId, done, total) {
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  const offset = 100 - pct;
  const ring = document.getElementById(ringId);
  if (ring) ring.style.strokeDashoffset = offset;
  const pctEl = document.getElementById(pctId);
  if (pctEl) pctEl.textContent = `${pct}%`;
  const valEl = document.getElementById(valId);
  if (valEl) valEl.textContent = `${done}/${total}`;
}

function updateWajibanProgress(items) {
  const done = items.filter((k) => todayData[k.id]).length;
  const total = items.length;
  const el = document.getElementById("wajibanProgress");
  if (el) el.textContent = `${done}/${total}`;
}

// ============================================================
// JADWAL PAGE
// ============================================================

function renderJadwalPage() {
  const dayIdx = new Date().getDay();
  const grid = document.getElementById("weeklyGrid");
  grid.innerHTML = "";

  // Urutan tampil: Senin-Sabtu, Minggu
  const URUTAN = [1, 2, 3, 4, 5, 6, 0];

  URUTAN.forEach((d) => {
    const card = document.createElement("div");
    card.className = "day-card" + (d === dayIdx ? " today" : "") + (d === 0 ? " libur" : "");

    const isToday = d === dayIdx;
    const isLibur = d === 0;
    const materi = JADWAL_BELAJAR[d];

    let inner = `
      <div class="day-name">${NAMA_HARI[d]}</div>
      ${isToday ? '<span class="today-badge">⚡ HARI INI</span>' : ""}
      <div class="day-materi">
    `;

    if (isLibur) {
      inner += `<span class="libur-text">🎉 Libur Belajar</span>`;
    } else {
      materi.forEach((m) => {
        inner += `<div class="materi-pill">${m.icon} ${m.label}</div>`;
      });
    }

    inner += "</div>";
    card.innerHTML = inner;
    grid.appendChild(card);
  });
}

// ============================================================
// STATISTIK
// ============================================================

function renderStatistik() {
  const dayIdx = new Date().getDay();
  const materi = JADWAL_BELAJAR[dayIdx] || [];
  const kewajiban = getWajibanHariIni(dayIdx);
  const all = [...materi, ...kewajiban];
  const doneToday = all.filter((i) => todayData[i.id]).length;
  const totalToday = all.length;
  const pctToday = totalToday > 0 ? Math.round((doneToday / totalToday) * 100) : 0;

  document.getElementById("statToday").textContent = `${pctToday}%`;

  // Progress minggu (rata-rata 7 hari)
  const weekData = loadWeekData();
  let weekDone = 0,
    weekTotal = 0;
  weekData.forEach(({ data, dayIdx: di }) => {
    const m = JADWAL_BELAJAR[di] || [];
    const k = getWajibanHariIni(di);
    const allDay = [...m, ...k];
    if (data) {
      weekDone += allDay.filter((i) => data[i.id]).length;
    }
    weekTotal += allDay.length;
  });
  const pctWeek = weekTotal > 0 ? Math.round((weekDone / weekTotal) * 100) : 0;
  document.getElementById("statWeek").textContent = `${pctWeek}%`;

  // Total tugas selesai (semua waktu)
  let totalAll = 0;
  try {
    Object.keys(localStorage).forEach((k) => {
      if (k.startsWith("mydiscipline_20")) {
        const d = JSON.parse(localStorage.getItem(k));
        if (d) totalAll += Object.values(d).filter(Boolean).length;
      }
    });
  } catch {}
  document.getElementById("statTotal").textContent = totalAll;

  // Streak harian
  const streak = calcStreak();
  document.getElementById("statStreak").textContent = streak;

  // Chart
  buildChart();
}

/** Hitung streak: berapa hari berturut-turut minimal 50% selesai */
function calcStreak() {
  let streak = 0;
  for (let i = 0; i < 30; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = `mydiscipline_${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const raw = localStorage.getItem(key);
    if (!raw) break;

    const data = JSON.parse(raw);
    const di = d.getDay();
    const m = JADWAL_BELAJAR[di] || [];
    const k = getWajibanHariIni(di);
    const allDay = [...m, ...k];
    const done = allDay.filter((item) => data[item.id]).length;
    const pct = allDay.length > 0 ? done / allDay.length : 0;

    if (pct >= 0.5) streak++;
    else break;
  }
  return streak;
}

/** Bangun grafik Chart.js */
function buildChart() {
  const weekData = loadWeekData();
  const labels = weekData.map(({ date }) => `${NAMA_HARI[date.getDay()].slice(0, 3)} ${date.getDate()}`);
  const values = weekData.map(({ data, dayIdx: di }) => {
    const m = JADWAL_BELAJAR[di] || [];
    const k = getWajibanHariIni(di);
    const all = [...m, ...k];
    if (!data || all.length === 0) return 0;
    return Math.round((all.filter((i) => data[i.id]).length / all.length) * 100);
  });

  const isDark = document.documentElement.getAttribute("data-theme") === "dark";
  const gridClr = isDark ? "rgba(255,255,255,.08)" : "rgba(0,0,0,.06)";
  const txtClr = isDark ? "#94a3b8" : "#64748b";

  const ctx = document.getElementById("weeklyChart").getContext("2d");

  if (weeklyChart) weeklyChart.destroy();

  weeklyChart = new Chart(ctx, {
    type: "bar",
    data: {
      labels,
      datasets: [
        {
          label: "Progress (%)",
          data: values,
          backgroundColor: values.map((v) => (v >= 80 ? "rgba(22,163,74,.75)" : v >= 50 ? "rgba(30,86,200,.75)" : "rgba(234,88,12,.65)")),
          borderRadius: 8,
          borderSkipped: false,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          beginAtZero: true,
          max: 100,
          grid: { color: gridClr },
          ticks: { color: txtClr, callback: (v) => `${v}%` },
        },
        x: {
          grid: { display: false },
          ticks: { color: txtClr },
        },
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx) => ` ${ctx.parsed.y}% selesai`,
          },
        },
      },
    },
  });
}

// ============================================================
// TOMBOL AKSI
// ============================================================

function initButtons() {
  // Reset
  document.getElementById("btnReset").addEventListener("click", () => {
    document.getElementById("modalOverlay").classList.add("open");
  });
  document.getElementById("modalCancel").addEventListener("click", () => {
    document.getElementById("modalOverlay").classList.remove("open");
  });
  document.getElementById("modalConfirm").addEventListener("click", () => {
    resetHariIni();
    document.getElementById("modalOverlay").classList.remove("open");
  });

  // Export PDF
  document.getElementById("btnExportPDF").addEventListener("click", exportPDF);

  // Cetak
  document.getElementById("btnPrint").addEventListener("click", () => window.print());
}

/** Reset checklist hari ini */
function resetHariIni() {
  todayData = {};
  saveTodayData(todayData);
  renderDashboard();
  // Re-render halaman aktif
  const activeKew = document.getElementById("page-kewajiban").classList.contains("active");
  if (activeKew) renderKewajiban();
}

/** Export progress ke PDF menggunakan jsPDF */
function exportPDF() {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: "mm", format: "a4" });

  const dayIdx = new Date().getDay();
  const materi = JADWAL_BELAJAR[dayIdx] || [];
  const kewajiban = getWajibanHariIni(dayIdx);
  const now = new Date();
  const tglStr = `${NAMA_HARI[dayIdx]}, ${now.getDate()} ${NAMA_BULAN[now.getMonth()]} ${now.getFullYear()}`;

  // Header
  doc.setFillColor(15, 32, 68);
  doc.rect(0, 0, 210, 30, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.setFont("helvetica", "bold");
  doc.text("MyDiscipline", 15, 13);
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text("Laporan Progress Harian", 15, 21);
  doc.text(tglStr, 195, 21, { align: "right" });

  let y = 40;

  // Hitung progress
  const allToday = [...materi, ...kewajiban];
  const done = allToday.filter((i) => todayData[i.id]).length;
  const total = allToday.length;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

  doc.setTextColor(30, 86, 200);
  doc.setFontSize(13);
  doc.setFont("helvetica", "bold");
  doc.text(`Progress Hari Ini: ${done}/${total} (${pct}%)`, 15, y);
  y += 10;

  // Materi belajar
  doc.setFontSize(11);
  doc.setTextColor(15, 32, 68);
  doc.text("Materi Belajar:", 15, y);
  y += 7;

  if (dayIdx === 0) {
    doc.setTextColor(22, 163, 74);
    doc.text("  Hari Libur Belajar", 15, y);
    y += 7;
  } else {
    materi.forEach((m) => {
      const isDone = !!todayData[m.id];
      doc.setTextColor(isDone ? 22 : 100, isDone ? 163 : 100, isDone ? 74 : 100);
      doc.text(`  ${isDone ? "[✓]" : "[ ]"} ${m.label}`, 15, y);
      y += 7;
    });
  }

  y += 5;
  doc.setTextColor(15, 32, 68);
  doc.setFontSize(11);
  doc.text("Kewajiban Harian:", 15, y);
  y += 7;

  kewajiban.forEach((k) => {
    const isDone = !!todayData[k.id];
    doc.setTextColor(isDone ? 22 : 100, isDone ? 163 : 100, isDone ? 74 : 100);
    doc.text(`  ${isDone ? "[✓]" : "[ ]"} ${k.label}`, 15, y);
    y += 7;
    if (y > 270) {
      doc.addPage();
      y = 20;
    }
  });

  // Footer
  doc.setTextColor(150);
  doc.setFontSize(8);
  doc.text("Digenerate oleh MyDiscipline App", 15, 290);
  doc.text(`${now.toLocaleTimeString("id-ID")}`, 195, 290, { align: "right" });

  doc.save(`MyDiscipline_${tglStr.replace(/,?\s/g, "_")}.pdf`);
}

// ============================================================
// INISIALISASI AWAL PROGRESS
// ============================================================

// Pastikan progress terupdate saat load
window.addEventListener("load", () => {
  updateProgress();
});
