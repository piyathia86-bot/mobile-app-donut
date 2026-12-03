/**
 * ระบบดูแลต้นไม้ส่วนตัว (Plant Care System)
 * แอปพลิเคชันหลัก (Main Application Controller - Vanilla JS)
 * จัดการ Router, State Management, View Rendering ทั้ง 13 หน้าจอ, และโหมดจำลอง Frontend
 */

(function () {
  'use strict';

  // State ปัจจุบันของระบบ (โหลดจาก MockStore ใน LocalStorage)
  let state = {
    currentUser: null,
    plants: [],
    schedules: [],
    careHistories: [],
    healthLogs: [],
    currentPlantId: null, // ต้นไม้ที่กำลังดูรายละเอียด
    selectedCalendarDate: "2026-11-17", // วันที่เลือกในปฏิทิน (เริ่มต้นวันปัจจุบัน)
    calendarYear: 2026,
    calendarMonth: 10 // 0-indexed: 10 = พฤศจิกายน (November)
  };

  // ไอคอนแทนรูปภาพจำลองสำหรับต้นไม้
  const PLANT_ICONS = ["🪴", "🌿", "🌱", "🌵", "🌸", "🍃", "🌾"];
  let selectedFormIcon = "🪴";

  function getPlantIcon(img) {
    if (!img || typeof img !== 'string') return "🪴";
    if (img.includes("/") || img.includes(".svg") || img.includes(".png")) {
      if (img.includes("monstera")) return "🪴";
      if (img.includes("snake")) return "🌿";
      if (img.includes("zz")) return "🌱";
      if (img.includes("lily") || img.includes("flower")) return "🌸";
      return "🪴";
    }
    return img;
  }

  // ==========================================================================
  // Initialization & State Management
  // ==========================================================================

  function initApp() {
    loadStateFromStorage();
    setupRouting();
    setupGlobalEvents();
    setupFormHandlers();
    setupModalEvents();

    // ตรวจสอบสถานะการเข้าสู่ระบบเริ่มต้น
    if (!state.currentUser) {
      window.location.hash = "#login";
    } else {
      updateUserUI();
      if (!window.location.hash || window.location.hash === "#login") {
        window.location.hash = "#dashboard";
      } else {
        handleRoute();
      }
    }
  }

  function loadStateFromStorage() {
    const data = MockStore.get();
    state.currentUser = data.currentUser || null;
    state.plants = data.plants || [];
    state.schedules = data.schedules || [];
    state.careHistories = data.careHistories || [];
    state.healthLogs = data.healthLogs || [];

    // กำหนด currentPlantId ตัวแรกหากมีข้อมูล
    if (state.plants.length > 0 && !state.currentPlantId) {
      state.currentPlantId = state.plants[0].id;
    }
  }

  function persistState() {
    MockStore.save({
      currentUser: state.currentUser,
      plants: state.plants,
      schedules: state.schedules,
      careHistories: state.careHistories,
      healthLogs: state.healthLogs
    });
  }

  // ==========================================================================
  // Toast & Prototype Feedback
  // ข้อกำหนดสำคัญ: ห้ามแสดงว่าบันทึกข้อมูลสำเร็จจริงหากยังไม่มี Backend
  // ทุกการแจ้งเตือนต้องระบุอย่างโปร่งใสว่าเป็นโหมดจำลอง (Frontend Prototype)
  // ==========================================================================

  function showToast(message, type = "success") {
    const container = document.getElementById("toastContainer");
    if (!container) return;

    const toast = document.createElement("div");
    toast.className = `toast ${type === "warning" ? "toast-warning" : "toast-success"}`;
    toast.setAttribute("role", "alert");

    const icon = type === "warning" ? "⚠️" : "💾";
    toast.innerHTML = `
      <span style="font-size:24px;">${icon}</span>
      <div>
        <div style="font-weight:700; font-size:15px; opacity:0.95;">[โหมดจำลอง Frontend Prototype]</div>
        <div style="font-size:16.5px; font-weight:600; margin-top:3px;">${escapeHtml(message)}</div>
        <div style="font-size:13.5px; opacity:0.88; margin-top:4px;">* ข้อมูลบันทึกในเบราว์เซอร์ชั่วคราว ยังไม่มี Backend/Database จริง</div>
      </div>
    `;

    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transition = "opacity 0.3s ease";
      setTimeout(() => toast.remove(), 300);
    }, 4500);
  }

  function updateUserUI() {
    const user = state.currentUser;
    const nameEl = document.getElementById("userHeaderName");
    const avatarEl = document.getElementById("userHeaderAvatar");
    const dashGreeting = document.getElementById("dashGreeting");
    const profileName = document.getElementById("profileNameDisplay");
    const profileEmail = document.getElementById("profileEmailDisplay");

    if (user) {
      if (nameEl) nameEl.textContent = user.name;
      if (avatarEl) avatarEl.textContent = user.avatar || "🌿";
      if (dashGreeting) dashGreeting.textContent = `สวัสดี, ${user.name} 🌿`;
      if (profileName) profileName.textContent = user.name;
      if (profileEmail) profileEmail.textContent = user.email;
    }
  }

  // ==========================================================================
  // Router & Navigation Controller
  // ==========================================================================

  function setupRouting() {
    window.addEventListener("hashchange", handleRoute);
  }

  function handleRoute() {
    const hash = window.location.hash || "#dashboard";
    const route = hash.replace("#", "").split("?")[0];

    // ตรวจสอบการยืนยันตัวตนเบื้องต้น
    if (!state.currentUser && route !== "login" && route !== "register") {
      window.location.hash = "#login";
      return;
    }

    if (state.currentUser && (route === "login" || route === "register")) {
      window.location.hash = "#dashboard";
      return;
    }

    // ซ่อนทุก Section ก่อนแสดง Section ปัจจุบัน
    const views = document.querySelectorAll(".view-section");
    views.forEach(v => v.classList.remove("active"));

    // ปิด Auth sheets ทุกครั้งเมื่อเปลี่ยนหน้า
    const sheetLogin = document.getElementById("sheetLogin");
    const sheetRegister = document.getElementById("sheetRegister");
    if (sheetLogin) sheetLogin.classList.remove("active");
    if (sheetRegister) sheetRegister.classList.remove("active");

    if (route === "login") {
      const loginView = document.getElementById("view-login");
      if (loginView) loginView.classList.add("active");
    } else if (route === "register") {
      const loginView = document.getElementById("view-login");
      if (loginView) loginView.classList.add("active");
      if (sheetRegister) sheetRegister.classList.add("active");
    } else {
      const targetView = document.getElementById(`view-${route}`);
      if (targetView) {
        targetView.classList.add("active");
      } else {
        const defaultView = document.getElementById("view-dashboard");
        if (defaultView) defaultView.classList.add("active");
      }
    }

    // ซ่อนหรือแสดง Header และ Bottom Nav ตามหน้า
    const isAuthPage = (route === "login" || route === "register");
    const header = document.getElementById("appHeader");
    const bottomNav = document.getElementById("bottomNav");

    if (header) header.style.display = isAuthPage ? "none" : "block";
    if (bottomNav) bottomNav.style.display = isAuthPage ? "none" : "flex";

    // ปรับสถานะ Active บน Bottom Nav
    updateBottomNavActive(route);

    // เลื่อนหน้าจอขึ้นด้านบน
    window.scrollTo({ top: 0, behavior: "smooth" });

    // เรียกฟังก์ชัน Render ตามแต่ละหน้าจอ
    renderView(route);
  }

  function updateBottomNavActive(route) {
    const navItems = document.querySelectorAll(".bottom-nav .nav-item");
    navItems.forEach(item => {
      const target = item.getAttribute("data-target");
      if (target === route || (target === "plants" && (route === "plant-detail" || route === "plant-form")) || (target === "schedule" && route === "schedule-form")) {
        item.classList.add("active");
      } else {
        item.classList.remove("active");
      }
    });
  }

  function renderView(route) {
    updateNotificationBadges();

    switch (route) {
      case "dashboard":
        renderDashboard();
        break;
      case "plants":
        renderPlantsList();
        break;
      case "plant-detail":
        renderPlantDetail();
        break;
      case "plant-form":
        setupPlantFormMode();
        break;
      case "schedule":
        renderScheduleList();
        break;
      case "schedule-form":
        populatePlantOptionsForSchedule();
        break;
      case "calendar":
        renderCalendar();
        break;
      case "care-history":
        renderCareHistory();
        break;
      case "health-log-form":
        populatePlantOptionsForHealth();
        break;
      case "health-history":
        renderHealthHistory();
        break;
      case "profile":
        renderProfile();
        break;
    }
  }

  // ==========================================================================
  // Helper Calculations (Tasks & Badges)
  // ==========================================================================

  function getTaskStats() {
    // กำหนดวันที่อ้างอิงเป็นวันนี้สำหรับข้อมูลจำลอง
    const todayStr = "2026-11-17";
    const overdue = state.schedules.filter(s => s.status !== "done" && s.dueDate < todayStr);
    const today = state.schedules.filter(s => s.status !== "done" && s.dueDate === todayStr);
    const done = state.schedules.filter(s => s.status === "done");
    const upcoming = state.schedules.filter(s => s.status !== "done" && s.dueDate > todayStr);

    return { overdue, today, done, upcoming };
  }

  function updateNotificationBadges() {
    const stats = getTaskStats();
    const urgentCount = stats.overdue.length + stats.today.length;
    const badge = document.getElementById("headerNotifBadge");
    if (badge) {
      badge.textContent = urgentCount;
      badge.style.display = urgentCount > 0 ? "flex" : "none";
    }
  }

  // ==========================================================================
  // Screen 3: หน้าหลัก (Dashboard - Wireframe 3)
  // ==========================================================================

  function renderDashboard() {
    const stats = getTaskStats();

    // ตัวเลขนับ
    const countToday = document.getElementById("countTodayTasks");
    const countOverdue = document.getElementById("countOverdueTasks");
    const countDone = document.getElementById("countDoneTasks");
    if (countToday) countToday.textContent = stats.today.length;
    if (countOverdue) countOverdue.textContent = stats.overdue.length;
    if (countDone) countDone.textContent = stats.done.length;

    // Badges แสดงประเภทกิจกรรมวันนี้
    const badgesContainer = document.getElementById("todayBadgesContainer");
    if (badgesContainer) {
      if (stats.today.length === 0) {
        badgesContainer.innerHTML = `<span class="badge badge-neutral">ไม่มีกิจกรรม</span>`;
      } else {
        const types = [...new Set(stats.today.map(t => t.activityType))];
        badgesContainer.innerHTML = types.map(type => `<span class="badge badge-today">${type}</span>`).join(" ");
      }
    }

    // 1. หมวดกิจกรรมที่เลยกำหนด
    const listOverdue = document.getElementById("listOverdueTasks");
    const badgeOverdue = document.getElementById("badgeOverdueCount");
    const cardOverdue = document.getElementById("cardOverdueSection");

    if (badgeOverdue) badgeOverdue.textContent = `${stats.overdue.length} รายการ`;

    if (listOverdue) {
      if (stats.overdue.length === 0) {
        listOverdue.innerHTML = `
          <div class="empty-state" style="padding:16px;">
            <p>ยอดเยี่ยม! ไม่มีกิจกรรมที่เลยกำหนด</p>
          </div>
        `;
      } else {
        listOverdue.innerHTML = stats.overdue.map(task => renderTaskItemHTML(task, "overdue")).join("");
      }
    }

    // 2. หมวดกิจกรรมวันนี้
    const listToday = document.getElementById("listTodayTasks");
    const badgeToday = document.getElementById("badgeTodayCount");
    if (badgeToday) badgeToday.textContent = `${stats.today.length} รายการ`;

    if (listToday) {
      if (stats.today.length === 0) {
        listToday.innerHTML = `
          <div class="empty-state" style="padding:16px;">
            <p>ไม่มีกิจกรรมที่ต้องทำสำหรับวันนี้</p>
          </div>
        `;
      } else {
        listToday.innerHTML = stats.today.map(task => renderTaskItemHTML(task, "today")).join("");
      }
    }

    // 3. หมวดกิจกรรมที่ทำเสร็จแล้ว
    const listDone = document.getElementById("listDoneTasks");
    const badgeDone = document.getElementById("badgeDoneCount");
    if (badgeDone) badgeDone.textContent = `${stats.done.length} รายการ`;

    if (listDone) {
      if (stats.done.length === 0) {
        listDone.innerHTML = `
          <div class="empty-state" style="padding:16px;">
            <p>ยังไม่มีกิจกรรมที่ทำเสร็จในขณะนี้</p>
          </div>
        `;
      } else {
        listDone.innerHTML = stats.done.slice(0, 3).map(task => renderTaskItemHTML(task, "done")).join("");
      }
    }

    // Mini Plant list ข้าง Dashboard
    const miniPlants = document.getElementById("dashboardPlantsMiniList");
    if (miniPlants) {
      miniPlants.innerHTML = state.plants.slice(0, 3).map(plant => `
        <div style="display:flex; align-items:center; justify-content:space-between; padding:10px; background:var(--bg-surface-alt); border-radius:var(--radius-md); border:1px solid var(--border-color);">
          <div style="display:flex; align-items:center; gap:10px;">
            <span style="font-size:24px;">${getPlantIcon(plant.image)}</span>
            <div>
              <div style="font-weight:700; font-size:16px;">${escapeHtml(plant.name)}</div>
              <div style="font-size:14px; color:var(--text-muted);">${escapeHtml(plant.location)}</div>
            </div>
          </div>
          <button type="button" class="btn btn-sm btn-outline" data-view-plant="${plant.id}">ดู</button>
        </div>
      `).join("");
    }
  }

  function renderTaskItemHTML(task, status) {
    const isDone = (status === "done" || task.status === "done");
    const isOverdue = (status === "overdue" || task.status === "overdue");

    let badgeClass = "badge-today";
    let badgeText = "🕒 ถึงกำหนด";
    if (isOverdue) {
      badgeClass = "badge-overdue";
      badgeText = "⚠️ เลยกำหนด";
    } else if (isDone) {
      badgeClass = "badge-done";
      badgeText = "✅ เสร็จแล้ว";
    }

    let actionButtons = "";
    if (!isDone) {
      actionButtons = `
        <div class="task-actions">
          <button type="button" class="btn btn-sm btn-success" data-action="mark-done" data-task-id="${task.id}">✓ ทำเสร็จแล้ว</button>
          <button type="button" class="btn btn-sm btn-secondary" data-action="reschedule" data-task-id="${task.id}">🕒 เลื่อนกำหนด</button>
        </div>
      `;
    } else {
      actionButtons = `
        <div class="task-actions" style="justify-content:flex-end;">
          <span style="font-size:15px; color:var(--status-done-text); font-weight:700;">เสร็จสิ้นแล้ว</span>
        </div>
      `;
    }

    return `
      <div class="task-item">
        <div class="task-header">
          <div class="task-title-group">
            <div class="task-icon">${getActivityIcon(task.activityType)}</div>
            <div>
              <div class="task-name">${escapeHtml(task.plantName)} : ${escapeHtml(task.activityType)}</div>
              <div class="task-meta">กำหนด: ${task.dueDate} เวลา ${task.dueTime} น. ${task.note ? '• ' + escapeHtml(task.note) : ''}</div>
            </div>
          </div>
          <span class="badge ${badgeClass}">${badgeText}</span>
        </div>
        ${actionButtons}
      </div>
    `;
  }

  function getActivityIcon(type) {
    switch (type) {
      case "รดน้ำ": return "💧";
      case "ใส่ปุ๋ย": return "🌱";
      case "ตัดแต่งกิ่ง": return "✂️";
      case "เปลี่ยนกระถาง": return "🪴";
      case "เช็ดใบ": return "🍃";
      default: return "🌿";
    }
  }

  // ==========================================================================
  // Screen 4: รายการต้นไม้ของฉัน (My Plants - Wireframe 4)
  // ==========================================================================

  let currentPlantFilter = "all";
  let searchKeyword = "";

  function renderPlantsList() {
    const container = document.getElementById("plantsContainer");
    if (!container) return;

    let filtered = state.plants;

    // กรองชนิดต้นไม้
    if (currentPlantFilter !== "all") {
      filtered = filtered.filter(p => p.type === currentPlantFilter);
    }

    // กรองคำค้นหา
    if (searchKeyword.trim() !== "") {
      const kw = searchKeyword.toLowerCase().trim();
      filtered = filtered.filter(p =>
        p.name.toLowerCase().includes(kw) ||
        (p.scientificName && p.scientificName.toLowerCase().includes(kw)) ||
        (p.location && p.location.toLowerCase().includes(kw))
      );
    }

    if (filtered.length === 0) {
      container.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <div class="empty-state-icon">🌱</div>
          <p>ไม่พบรายการต้นไม้ที่ตรงกับเงื่อนไข</p>
          <button type="button" class="btn btn-outline" id="btnResetPlantFilter">ล้างตัวกรอง</button>
        </div>
      `;
      const btnReset = document.getElementById("btnResetPlantFilter");
      if (btnReset) {
        btnReset.addEventListener("click", () => {
          currentPlantFilter = "all";
          searchKeyword = "";
          const searchInput = document.getElementById("inputPlantSearch");
          if (searchInput) searchInput.value = "";
          updateFilterPillsUI();
          renderPlantsList();
        });
      }
      return;
    }

    container.innerHTML = filtered.map(plant => `
      <article class="plant-card">
        <div class="plant-card-media">
          <span>${getPlantIcon(plant.image)}</span>
          <span class="location-tag">📍 ${escapeHtml(plant.location || 'ไม่ระบุ')}</span>
        </div>
        <div class="plant-card-body">
          <h2 class="plant-card-title">${escapeHtml(plant.name)}</h2>
          <div class="plant-card-subtitle">${escapeHtml(plant.scientificName || plant.type)}</div>

          <div class="plant-card-tags">
            <span class="badge badge-neutral">${escapeHtml(plant.type)}</span>
            <span class="badge badge-info">ปลูก: ${plant.plantDate || 'ไม่ระบุ'}</span>
          </div>

          <div class="plant-card-footer">
            <button type="button" class="btn btn-outline btn-block" data-view-plant="${plant.id}">
              ดูรายละเอียดต้นไม้
            </button>
          </div>
        </div>
      </article>
    `).join("");
  }

  function updateFilterPillsUI() {
    const pills = document.querySelectorAll("#plantFilterPills .pill-btn");
    pills.forEach(pill => {
      if (pill.getAttribute("data-filter") === currentPlantFilter) {
        pill.classList.add("active");
      } else {
        pill.classList.remove("active");
      }
    });
  }

  // ==========================================================================
  // Screen 5: เพิ่ม / แก้ไขข้อมูลต้นไม้ (Plant Form - Wireframe 5)
  // ==========================================================================

  function setupPlantFormMode() {
    const editId = state.editingPlantId;
    const formTitle = document.getElementById("plantFormTitle");
    const plantEditIdInput = document.getElementById("plantEditId");
    const nameInput = document.getElementById("plantName");
    const typeSelect = document.getElementById("plantType");
    const dateInput = document.getElementById("plantDate");
    const locationInput = document.getElementById("plantLocation");
    const previewBox = document.getElementById("plantImagePreviewBox");
    const selectedIconInput = document.getElementById("plantSelectedIcon");

    FormValidator.clearErrors(document.getElementById("formPlant"));

    if (editId) {
      const plant = state.plants.find(p => p.id === editId);
      if (plant) {
        if (formTitle) formTitle.textContent = "แก้ไขข้อมูลต้นไม้";
        if (plantEditIdInput) plantEditIdInput.value = plant.id;
        if (nameInput) nameInput.value = plant.name;
        if (typeSelect) typeSelect.value = plant.type;
        if (dateInput) dateInput.value = plant.plantDate;
        if (locationInput) locationInput.value = plant.location;
        selectedFormIcon = getPlantIcon(plant.image);
        if (previewBox) previewBox.textContent = selectedFormIcon;
        if (selectedIconInput) selectedIconInput.value = selectedFormIcon;
        return;
      }
    }

    // โหมดเพิ่มต้นไม้ใหม่
    if (formTitle) formTitle.textContent = "เพิ่มข้อมูลต้นไม้";
    if (plantEditIdInput) plantEditIdInput.value = "";
    document.getElementById("formPlant").reset();
    selectedFormIcon = "🪴";
    if (previewBox) previewBox.textContent = selectedFormIcon;
    if (selectedIconInput) selectedIconInput.value = selectedFormIcon;

    // ใส่วันที่ปัจจุบันเป็นค่าเริ่มต้น
    if (dateInput) dateInput.value = "2026-11-17";
  }

  // ==========================================================================
  // Screen 6: รายละเอียดต้นไม้ (Plant Detail - Wireframe 6)
  // ==========================================================================

  function renderPlantDetail() {
    const container = document.getElementById("plantDetailContent");
    if (!container) return;

    const plant = state.plants.find(p => p.id === state.currentPlantId);
    if (!plant) {
      container.innerHTML = `
        <div class="empty-state">
          <p>ไม่พบข้อมูลต้นไม้ที่เลือก</p>
          <a href="#plants" class="btn btn-primary">กลับไปหน้ารายการต้นไม้</a>
        </div>
      `;
      return;
    }

    const careTips = plant.careTips || {
      light: "แสงแดดรำไร อากาศถ่ายเทสะดวก",
      water: "รดน้ำเมื่อผิวดินแห้ง ตรวจสอบดินก่อนรดน้ำ",
      note: "คำแนะนำทั่วไป: ความต้องการน้ำและแสงอาจเปลี่ยนไปตามฤดูกาล"
    };

    container.innerHTML = `
      <!-- ฝั่งสื่อและรูปภาพ -->
      <div class="plant-detail-media-col">
        <div class="plant-hero-media">
          <span>${getPlantIcon(plant.image)}</span>
        </div>

        <div class="plant-info-header">
          <h2>${escapeHtml(plant.name)}</h2>
          <p>${escapeHtml(plant.scientificName || plant.type)}</p>
        </div>

        <div class="detail-specs-grid">
          <div class="spec-item">
            <div class="label">ชนิดต้นไม้</div>
            <div class="value">${escapeHtml(plant.type)}</div>
          </div>
          <div class="spec-item">
            <div class="label">ตำแหน่งวาง</div>
            <div class="value">${escapeHtml(plant.location || 'ไม่ระบุ')}</div>
          </div>
          <div class="spec-item">
            <div class="label">วันที่เริ่มปลูก</div>
            <div class="value">${plant.plantDate || 'ไม่ระบุ'}</div>
          </div>
          <div class="spec-item">
            <div class="label">สถานะการดูแล</div>
            <div class="value" style="color:var(--status-done-text);">แข็งแรงดี</div>
          </div>
        </div>
      </div>

      <!-- ฝั่งคำแนะนำและทางลัดกิจกรรม -->
      <div class="plant-detail-content-col">
        <!-- กล่องคำแนะนำการดูแล (FR-08) -->
        <div class="care-guide-box">
          <div class="care-guide-title">
            <span>🌿</span>
            <span>คำแนะนำการดูแลพื้นฐาน</span>
          </div>
          <ul class="care-guide-list">
            <li><strong>☀️ ความต้องการแสง:</strong> ${escapeHtml(careTips.light || 'แสงรำไร')}</li>
            <li><strong>💧 การรดน้ำ:</strong> ${escapeHtml(careTips.water || 'ตรวจดินก่อนรดน้ำ')}</li>
            ${careTips.fertilizer ? `<li><strong>🌱 การใส่ปุ๋ย:</strong> ${escapeHtml(careTips.fertilizer)}</li>` : ''}
          </ul>
          <div class="care-guide-disclaimer">
            * (คำแนะนำทั่วไป): ความต้องการน้ำและแสงอาจเปลี่ยนแปลงตามสภาพแวดล้อมและสภาพอากาศจริง
          </div>
        </div>

        <!-- ทางลัดจัดการกิจกรรม (FR-04, FR-06, FR-07) ตาม Wireframe 6 -->
        <h3 style="font-size:18.5px; font-weight:700; margin-bottom:12px;">การจัดการและบันทึกประวัติ</h3>
        <div class="detail-actions-grid">
          <button type="button" class="btn btn-outline" id="btnDetailAddSchedule">
            ⏰ ตั้งกิจกรรมดูแล
          </button>
          <button type="button" class="btn btn-outline" id="btnDetailAddHealth">
            🩺 บันทึกสุขภาพ
          </button>
          <button type="button" class="btn btn-secondary" id="btnDetailViewCareHistory">
            📋 ดูประวัติการดูแล
          </button>
          <button type="button" class="btn btn-secondary" id="btnDetailViewHealthHistory">
            📊 ดูประวัติสุขภาพ
          </button>
        </div>
      </div>
    `;

    // ผูก Event ปุ่มในหน้ารายละเอียด
    document.getElementById("btnDetailAddSchedule").addEventListener("click", () => {
      window.location.hash = "#schedule-form";
    });
    document.getElementById("btnDetailAddHealth").addEventListener("click", () => {
      window.location.hash = "#health-log-form";
    });
    document.getElementById("btnDetailViewCareHistory").addEventListener("click", () => {
      window.location.hash = "#care-history";
    });
    document.getElementById("btnDetailViewHealthHistory").addEventListener("click", () => {
      window.location.hash = "#health-history";
    });
  }

  // ==========================================================================
  // Screen 7: ตั้งตารางกิจกรรมดูแล (Add Care Schedule - Wireframe 7)
  // ==========================================================================

  function populatePlantOptionsForSchedule() {
    const select = document.getElementById("schedulePlantId");
    if (!select) return;

    select.innerHTML = '<option value="">-- เลือกต้นไม้ที่ต้องการดูแล --</option>' +
      state.plants.map(p => `
        <option value="${p.id}" ${p.id === state.currentPlantId ? 'selected' : ''}>
          ${escapeHtml(p.name)} (${p.location})
        </option>
      `).join("");

    const dateInput = document.getElementById("scheduleDueDate");
    if (dateInput && !dateInput.value) {
      dateInput.value = "2026-11-17";
    }
  }

  // ==========================================================================
  // Screen 8: การแจ้งเตือนและรายการกิจกรรม (Schedule & Reminders - Wireframe 8)
  // ==========================================================================

  let currentScheduleFilter = "all";

  function renderScheduleList() {
    const container = document.getElementById("scheduleFullList");
    if (!container) return;

    const stats = getTaskStats();
    let tasks = [];

    if (currentScheduleFilter === "all") {
      tasks = [...stats.overdue, ...stats.today, ...stats.upcoming, ...stats.done];
    } else if (currentScheduleFilter === "today") {
      tasks = stats.today;
    } else if (currentScheduleFilter === "overdue") {
      tasks = stats.overdue;
    } else if (currentScheduleFilter === "done") {
      tasks = stats.done;
    }

    if (tasks.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">⏰</div>
          <p>ไม่มีกิจกรรมดูแลในหมวดหมู่นี้</p>
          <a href="#schedule-form" class="btn btn-sm btn-primary">➕ เพิ่มกิจกรรมดูแล</a>
        </div>
      `;
      return;
    }

    container.innerHTML = tasks.map(t => renderTaskItemHTML(t, t.status)).join("");
  }

  // ==========================================================================
  // Screen 9: ปฏิทินกิจกรรมดูแล (Calendar - Wireframe 9)
  // ==========================================================================

  const THAI_MONTHS = [
    "มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน",
    "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"
  ];

  function renderCalendar() {
    const monthText = document.getElementById("calendarCurrentMonthText");
    const grid = document.getElementById("calendarDaysGrid");
    if (!monthText || !grid) return;

    const year = state.calendarYear;
    const month = state.calendarMonth; // 10 = Nov

    monthText.textContent = `${THAI_MONTHS[month]} ${year + 543}`;

    // วันแรกของเดือน (0 = Sunday, 1 = Monday, ...)
    const firstDayIndex = new Date(year, month, 1).getDay();
    // จำนวนวันในเดือนนี้
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    // จำนวนวันในเดือนก่อนหน้า
    const daysInPrevMonth = new Date(year, month, 0).getDate();

    let cellsHtml = "";

    // 1. วันที่ของเดือนก่อนหน้า (padding)
    for (let i = firstDayIndex - 1; i >= 0; i--) {
      const prevDateNum = daysInPrevMonth - i;
      cellsHtml += `<div class="cal-day-cell other-month">${prevDateNum}</div>`;
    }

    // 2. วันที่ของเดือนปัจจุบัน
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const isSelected = (dateStr === state.selectedCalendarDate);
      const isToday = (dateStr === "2026-11-17");

      // ตรวจสอบว่ามีกิจกรรมในวันนี้หรือไม่
      const hasTasks = state.schedules.some(s => s.dueDate === dateStr);

      cellsHtml += `
        <div class="cal-day-cell ${isSelected ? 'selected' : ''} ${isToday ? 'today' : ''}" data-cal-date="${dateStr}">
          <span>${d}</span>
          ${hasTasks ? '<span class="cal-dot"></span>' : ''}
        </div>
      `;
    }

    // 3. วันที่ของเดือนถัดไป (ให้ครบแถว 7 คอลัมน์)
    const totalCells = firstDayIndex + daysInMonth;
    const remainingCells = (7 - (totalCells % 7)) % 7;
    for (let j = 1; j <= remainingCells; j++) {
      cellsHtml += `<div class="cal-day-cell other-month">${j}</div>`;
    }

    grid.innerHTML = cellsHtml;

    // ผูก Event คลิกเลือกวันที่
    grid.querySelectorAll(".cal-day-cell[data-cal-date]").forEach(cell => {
      cell.addEventListener("click", () => {
        state.selectedCalendarDate = cell.getAttribute("data-cal-date");
        renderCalendar();
        renderCalendarAgenda();
      });
    });

    renderCalendarAgenda();
  }

  function renderCalendarAgenda() {
    const label = document.getElementById("calendarSelectedDateLabel");
    const countBadge = document.getElementById("calendarAgendaCount");
    const list = document.getElementById("calendarAgendaList");
    if (!list) return;

    const parts = state.selectedCalendarDate.split("-");
    const d = parseInt(parts[2], 10);
    const m = parseInt(parts[1], 10) - 1;
    const y = parseInt(parts[0], 10) + 543;
    const formattedDate = `${d} ${THAI_MONTHS[m]} ${y}`;

    if (label) label.textContent = `กิจกรรมวันที่เลือก: ${formattedDate}`;

    const tasksOnDate = state.schedules.filter(s => s.dueDate === state.selectedCalendarDate);
    if (countBadge) countBadge.textContent = `${tasksOnDate.length} รายการ`;

    if (tasksOnDate.length === 0) {
      list.innerHTML = `
        <div class="empty-state" style="padding:16px;">
          <p>ไม่มีกิจกรรมดูแลในวันที่เลือก</p>
          <button type="button" class="btn btn-sm btn-outline" id="btnAddQuickTaskOnDate">➕ เพิ่มกิจกรรมในวันนี้</button>
        </div>
      `;
      const btnAdd = document.getElementById("btnAddQuickTaskOnDate");
      if (btnAdd) {
        btnAdd.addEventListener("click", () => {
          window.location.hash = "#schedule-form";
          setTimeout(() => {
            const dateInput = document.getElementById("scheduleDueDate");
            if (dateInput) dateInput.value = state.selectedCalendarDate;
          }, 50);
        });
      }
      return;
    }

    list.innerHTML = tasksOnDate.map(t => renderTaskItemHTML(t, t.status)).join("");
  }

  // ==========================================================================
  // Screen 10: ประวัติการดูแลต้นไม้ (Care History - Wireframe 10)
  // ==========================================================================

  function renderCareHistory() {
    const filterSelect = document.getElementById("historyPlantFilter");
    const timeline = document.getElementById("careHistoryTimeline");
    if (!timeline) return;

    // Populate dropdown
    if (filterSelect && filterSelect.options.length <= 1) {
      state.plants.forEach(p => {
        const opt = document.createElement("option");
        opt.value = p.id;
        opt.textContent = p.name;
        if (p.id === state.currentPlantId) opt.selected = true;
        filterSelect.appendChild(opt);
      });
    }

    const selectedFilter = filterSelect ? filterSelect.value : "all";
    let logs = state.careHistories;
    if (selectedFilter !== "all") {
      logs = logs.filter(l => l.plantId === selectedFilter);
    }

    if (logs.length === 0) {
      timeline.innerHTML = `
        <div class="empty-state" style="padding-left:0;">
          <div class="empty-state-icon">📋</div>
          <p>ยังไม่มีประวัติการดูแลสำหรับต้นไม้ที่เลือก</p>
        </div>
      `;
      return;
    }

    timeline.innerHTML = logs.map(item => `
      <div class="timeline-item">
        <div class="timeline-dot"></div>
        <div class="timeline-header">
          <span style="font-weight:700; color:var(--color-primary-dark); font-size:16.5px;">
            ${getActivityIcon(item.activityType)} ${escapeHtml(item.plantName)}: ${escapeHtml(item.activityType)}
          </span>
          <span class="timeline-date">${item.date}</span>
        </div>
        <div class="timeline-body">
          <p>${escapeHtml(item.note || 'ไม่มีหมายเหตุเพิ่มเติม')}</p>
          ${item.hasImage ? `
            <div class="timeline-image-preview">
              <span>📷</span> <span>[รูปภาพจำลองประกอบการดูแล]: ${escapeHtml(item.imageCaption || 'ภาพบันทึก')}</span>
            </div>
          ` : ''}
        </div>
      </div>
    `).join("");
  }

  // ==========================================================================
  // Screen 11 & 12: บันทึกและประวัติสุขภาพต้นไม้ (Health Log & History - Wireframe 11 & 12)
  // ==========================================================================

  function populatePlantOptionsForHealth() {
    const select = document.getElementById("healthPlantId");
    if (!select) return;

    select.innerHTML = '<option value="">-- เลือกต้นไม้ที่พบอาการ --</option>' +
      state.plants.map(p => `
        <option value="${p.id}" ${p.id === state.currentPlantId ? 'selected' : ''}>
          ${escapeHtml(p.name)} (${p.location})
        </option>
      `).join("");

    const dateInput = document.getElementById("healthDate");
    if (dateInput && !dateInput.value) {
      dateInput.value = "2026-11-17";
    }
  }

  function renderHealthHistory() {
    const select = document.getElementById("healthHistoryPlantFilter");
    const timeline = document.getElementById("healthHistoryTimeline");
    if (!timeline) return;

    // Populate dropdown
    if (select && select.options.length === 0) {
      state.plants.forEach(p => {
        const opt = document.createElement("option");
        opt.value = p.id;
        opt.textContent = `${p.name} (${p.location})`;
        if (p.id === state.currentPlantId) opt.selected = true;
        select.appendChild(opt);
      });
    }

    const selectedPlantId = select && select.value ? select.value : (state.currentPlantId || (state.plants[0] ? state.plants[0].id : null));
    const logs = state.healthLogs.filter(h => h.plantId === selectedPlantId);

    if (logs.length === 0) {
      timeline.innerHTML = `
        <div class="empty-state" style="padding-left:0;">
          <div class="empty-state-icon">🩺</div>
          <p>ต้นไม้นี้ยังไม่มีประวัติอาการผิดปกติ สุขภาพแข็งแรงดี</p>
          <a href="#health-log-form" class="btn btn-sm btn-outline">➕ บันทึกอาการแรก</a>
        </div>
      `;
      return;
    }

    timeline.innerHTML = logs.map(item => `
      <div class="timeline-item">
        <div class="timeline-dot" style="background:var(--color-accent);"></div>
        <div class="timeline-header">
          <span class="badge badge-overdue" style="font-size:14.5px;">อาการ: ${escapeHtml(item.symptom)}</span>
          <span class="timeline-date">${item.date}</span>
        </div>
        <div class="timeline-body">
          <p><strong>หมายเหตุ:</strong> ${escapeHtml(item.note)}</p>
          <div class="timeline-image-preview">
            <span>📷</span> <span>[รูปภาพอาการจำลอง]: แนบภาพอาการ ${escapeHtml(item.symptom)} เรียบร้อย</span>
          </div>
          <div style="font-size:13.5px; color:var(--text-light); margin-top:6px;">
            * ${escapeHtml(item.disclaimer || 'บันทึกอาการเบื้องต้น ไม่ใช่การยืนยันโรค')}
          </div>
        </div>
      </div>
    `).join("");
  }

  // ==========================================================================
  // Screen 13: ข้อมูลบัญชีผู้ใช้ (User Profile - Wireframe 13)
  // ==========================================================================

  function renderProfile() {
    const plantCountEl = document.getElementById("profilePlantCount");
    const taskCountEl = document.getElementById("profileTaskCount");
    if (plantCountEl) plantCountEl.textContent = `${state.plants.length} ต้น`;
    if (taskCountEl) taskCountEl.textContent = `${state.schedules.length} รายการ`;
  }

  // ==========================================================================
  // Form Submission Handlers
  // ข้อกำหนด: ตรวจสอบ Validation และรองรับทั้ง PHP Backend Server (XAMPP)
  // และ Client-side fallback สำหรับโหมดทดสอบแบบ static
  // ==========================================================================

  const isServerEnv = window.location.protocol.startsWith("http");

  function setupFormHandlers() {
    // 1. Form เข้าสู่ระบบ (Screen 1)
    const formLogin = document.getElementById("formLogin");
    if (formLogin) {
      formLogin.addEventListener("submit", (e) => {
        FormValidator.clearErrors(formLogin);

        const formData = {
          email: document.getElementById("loginEmail").value,
          password: document.getElementById("loginPassword").value
        };

        const result = FormValidator.validateLogin(formData);
        if (!result.isValid) {
          e.preventDefault();
          Object.keys(result.errors).forEach(key => FormValidator.setError(key, result.errors[key]));
          return;
        }

        // เมื่อรันบน XAMPP Web Server ให้ส่งข้อมูลแบบ HTTP POST ไปยัง process_form.php
        if (isServerEnv && formLogin.getAttribute("action") === "process_form.php") {
          return true;
        }

        e.preventDefault();
        // จำลองการเข้าสู่ระบบ (Client-side fallback)
        state.currentUser = {
          id: "usr_01",
          name: "ปิยธิดา (ผู้ใช้ตัวอย่าง)",
          email: formData.email,
          avatar: "🪴"
        };
        persistState();
        updateUserUI();
        const sheetLogin = document.getElementById("sheetLogin");
        if (sheetLogin) sheetLogin.classList.remove("active");
        showToast("เข้าสู่ระบบ Plantory ในโหมดจำลองสำเร็จ ยินดีต้อนรับ!", "success");
        window.location.hash = "#dashboard";
      });
    }

    // Quick Login Button
    const btnQuickLogin = document.getElementById("btnQuickLogin");
    if (btnQuickLogin) {
      btnQuickLogin.addEventListener("click", () => {
        document.getElementById("loginEmail").value = "piyathida@example.com";
        document.getElementById("loginPassword").value = "password123";
        formLogin.dispatchEvent(new Event("submit"));
      });
    }

    // 2. Form สมัครสมาชิก (Screen 2)
    const formRegister = document.getElementById("formRegister");
    if (formRegister) {
      formRegister.addEventListener("submit", (e) => {
        FormValidator.clearErrors(formRegister);

        const formData = {
          username: document.getElementById("regUsername").value,
          email: document.getElementById("regEmail").value,
          password: document.getElementById("regPassword").value,
          confirmPassword: document.getElementById("regConfirmPassword").value
        };

        const result = FormValidator.validateRegister(formData);
        if (!result.isValid) {
          e.preventDefault();
          Object.keys(result.errors).forEach(key => FormValidator.setError(key, result.errors[key]));
          return;
        }

        // เมื่อรันบน XAMPP Web Server ให้ส่งข้อมูลแบบ HTTP POST ไปยัง process_form.php
        if (isServerEnv && formRegister.getAttribute("action") === "process_form.php") {
          return true;
        }

        e.preventDefault();
        // จำลองการสมัครสมาชิก (Client-side fallback)
        state.currentUser = {
          id: "usr_" + Date.now(),
          name: formData.username,
          email: formData.email,
          avatar: "🌱"
        };
        persistState();
        updateUserUI();
        const sheetRegister = document.getElementById("sheetRegister");
        if (sheetRegister) sheetRegister.classList.remove("active");
        showToast("จำลองการลงทะเบียนผู้ใช้ใหม่สำเร็จ (บันทึกในเบราว์เซอร์ชั่วคราว)", "success");
        window.location.hash = "#dashboard";
      });
    }

    // 3. Form เพิ่ม / แก้ไขต้นไม้ (Screen 5)
    const formPlant = document.getElementById("formPlant");
    if (formPlant) {
      formPlant.addEventListener("submit", (e) => {
        FormValidator.clearErrors(formPlant);

        const editId = document.getElementById("plantEditId").value;
        const formData = {
          name: document.getElementById("plantName").value,
          type: document.getElementById("plantType").value,
          plantDate: document.getElementById("plantDate").value,
          location: document.getElementById("plantLocation").value
        };

        const result = FormValidator.validatePlant(formData);
        if (!result.isValid) {
          e.preventDefault();
          Object.keys(result.errors).forEach(key => FormValidator.setError(key, result.errors[key]));
          return;
        }

        // เมื่อรันบน XAMPP Web Server ให้ส่งข้อมูลแบบ HTTP POST ไปยัง process_form.php
        if (isServerEnv && formPlant.getAttribute("action") === "process_form.php") {
          return true;
        }

        e.preventDefault();
        if (editId) {
          // แก้ไขต้นไม้เดิม
          const plant = state.plants.find(p => p.id === editId);
          if (plant) {
            plant.name = formData.name;
            plant.type = formData.type;
            plant.plantDate = formData.plantDate;
            plant.location = formData.location;
            plant.image = selectedFormIcon;
            persistState();
            showToast(`จำลองการแก้ไขข้อมูลต้นไม้ "${plant.name}" เรียบร้อยแล้ว`, "success");
            state.editingPlantId = null;
            window.location.hash = "#plant-detail";
          }
        } else {
          // เพิ่มต้นไม้ใหม่
          const newPlant = {
            id: "plt_" + Date.now(),
            name: formData.name,
            scientificName: formData.type + " ทั่วไป",
            type: formData.type,
            plantDate: formData.plantDate,
            location: formData.location,
            image: selectedFormIcon,
            careTips: {
              light: "แสงรำไรตามความเหมาะสมของชนิดต้นไม้",
              water: "รดน้ำเมื่อดินแห้ง ตรวจความชื้นดินก่อนรดน้ำ",
              note: "คำแนะนำทั่วไป: สามารถสังเกตการเติบโตและปรับตำแหน่งวางได้ตามต้องการ"
            }
          };
          state.plants.push(newPlant);
          state.currentPlantId = newPlant.id;
          persistState();
          showToast(`จำลองการเพิ่มต้นไม้ใหม่ "${newPlant.name}" บันทึกลงในเครื่องแล้ว`, "success");
          window.location.hash = "#plants";
        }
      });
    }

    // ตัวเลือกรูปจำลองต้นไม้
    const uploadZone = document.getElementById("plantImageUploadZone");
    if (uploadZone) {
      uploadZone.addEventListener("click", () => {
        const nextIdx = (PLANT_ICONS.indexOf(selectedFormIcon) + 1) % PLANT_ICONS.length;
        selectedFormIcon = PLANT_ICONS[nextIdx];
        document.getElementById("plantImagePreviewBox").textContent = selectedFormIcon;
        document.getElementById("plantSelectedIcon").value = selectedFormIcon;
      });
    }

    // 4. Form ตั้งตารางดูแล (Screen 7)
    const formSchedule = document.getElementById("formSchedule");
    if (formSchedule) {
      formSchedule.addEventListener("submit", (e) => {
        FormValidator.clearErrors(formSchedule);

        const formData = {
          plantId: document.getElementById("schedulePlantId").value,
          activityType: document.getElementById("scheduleActivity").value,
          dueDate: document.getElementById("scheduleDueDate").value,
          dueTime: document.getElementById("scheduleDueTime").value,
          note: document.getElementById("scheduleNote").value
        };

        const result = FormValidator.validateSchedule(formData);
        if (!result.isValid) {
          e.preventDefault();
          Object.keys(result.errors).forEach(key => FormValidator.setError(key, result.errors[key]));
          return;
        }

        // เมื่อรันบน XAMPP Web Server ให้ส่งข้อมูลแบบ HTTP POST ไปยัง process_form.php
        if (isServerEnv && formSchedule.getAttribute("action") === "process_form.php") {
          return true;
        }

        e.preventDefault();
        const plant = state.plants.find(p => p.id === formData.plantId);
        const todayStr = "2026-11-17";
        let status = "upcoming";
        if (formData.dueDate === todayStr) status = "today";
        else if (formData.dueDate < todayStr) status = "overdue";

        const newSchedule = {
          id: "sch_" + Date.now(),
          plantId: formData.plantId,
          plantName: plant ? plant.name : "ต้นไม้",
          activityType: formData.activityType,
          dueDate: formData.dueDate,
          dueTime: formData.dueTime,
          status: status,
          note: formData.note
        };

        state.schedules.push(newSchedule);
        persistState();
        showToast(`จำลองการตั้งตาราง "${newSchedule.activityType} (${newSchedule.plantName})" เรียบร้อย`, "success");
        window.location.hash = "#schedule";
      });
    }

    // 5. Form บันทึกสุขภาพต้นไม้ (Screen 11)
    const formHealthLog = document.getElementById("formHealthLog");
    if (formHealthLog) {
      formHealthLog.addEventListener("submit", (e) => {
        FormValidator.clearErrors(formHealthLog);

        const formData = {
          plantId: document.getElementById("healthPlantId").value,
          date: document.getElementById("healthDate").value,
          symptom: document.getElementById("healthSymptom").value,
          note: document.getElementById("healthNote").value
        };

        const result = FormValidator.validateHealthLog(formData);
        if (!result.isValid) {
          e.preventDefault();
          Object.keys(result.errors).forEach(key => FormValidator.setError(key, result.errors[key]));
          return;
        }

        // เมื่อรันบน XAMPP Web Server ให้ส่งข้อมูลแบบ HTTP POST ไปยัง process_form.php
        if (isServerEnv && formHealthLog.getAttribute("action") === "process_form.php") {
          return true;
        }

        e.preventDefault();
        const plant = state.plants.find(p => p.id === formData.plantId);
        const newLog = {
          id: "hl_" + Date.now(),
          plantId: formData.plantId,
          plantName: plant ? plant.name : "ต้นไม้",
          date: formData.date,
          symptom: formData.symptom,
          note: formData.note,
          disclaimer: "บันทึกอาการเบื้องต้น ไม่ใช่การวินิจฉัยโรคพืชที่ยืนยันแน่นอน"
        };

        state.healthLogs.unshift(newLog);
        persistState();
        showToast(`จำลองการบันทึกอาการ "${newLog.symptom}" สำเร็จแล้ว`, "success");
        window.location.hash = "#health-history";
      });
    }

    // 6. Form เลื่อนกำหนดการ (Reschedule Modal)
    const formReschedule = document.getElementById("formReschedule");
    if (formReschedule) {
      formReschedule.addEventListener("submit", (e) => {
        const taskId = document.getElementById("rescheduleTaskId").value;
        const newDate = document.getElementById("rescheduleNewDate").value;
        const newTime = document.getElementById("rescheduleNewTime").value;

        if (!newDate || !newTime) {
          e.preventDefault();
          alert("กรุณาระบุวันและเวลาใหม่");
          return;
        }

        // เมื่อรันบน XAMPP Web Server ให้ส่งข้อมูลแบบ HTTP POST ไปยัง process_form.php
        if (isServerEnv && formReschedule.getAttribute("action") === "process_form.php") {
          return true;
        }

        e.preventDefault();
        const task = state.schedules.find(s => s.id === taskId);
        if (task) {
          task.dueDate = newDate;
          task.dueTime = newTime;
          const todayStr = "2026-11-17";
          if (newDate === todayStr) task.status = "today";
          else if (newDate < todayStr) task.status = "overdue";
          else task.status = "upcoming";

          persistState();
          closeAllModals();
          showToast(`จำลองการเลื่อนกำหนดการเป็น ${newDate} เวลา ${newTime} น. สำเร็จ`, "success");
          handleRoute();
        }
      });
    }
  }

  // ==========================================================================
  // Global Click & Event Listeners
  // ==========================================================================

  function setupGlobalEvents() {
    // ------------------------------------------------------------------------
    // Plantory Welcome Screen & Auth Sheets (Screen 1 & 2)
    // ------------------------------------------------------------------------
    const btnOpenLogin = document.getElementById("btnOpenLoginSheet");
    const sheetLogin = document.getElementById("sheetLogin");
    const btnCloseLogin = document.getElementById("btnCloseLoginSheet");
    if (btnOpenLogin && sheetLogin) {
      btnOpenLogin.addEventListener("click", () => {
        sheetLogin.classList.add("active");
      });
    }
    if (btnCloseLogin && sheetLogin) {
      btnCloseLogin.addEventListener("click", () => {
        sheetLogin.classList.remove("active");
      });
    }

    const btnOpenRegister = document.getElementById("btnOpenRegisterSheet");
    const sheetRegister = document.getElementById("sheetRegister");
    const btnCloseRegister = document.getElementById("btnCloseRegisterSheet");
    if (btnOpenRegister && sheetRegister) {
      btnOpenRegister.addEventListener("click", () => {
        sheetRegister.classList.add("active");
      });
    }
    if (btnCloseRegister && sheetRegister) {
      btnCloseRegister.addEventListener("click", () => {
        sheetRegister.classList.remove("active");
      });
    }

    // สลับระหว่าง Login และ Register
    const linkSwitchToRegister = document.getElementById("linkSwitchToRegister");
    const linkSwitchToLogin = document.getElementById("linkSwitchToLogin");
    if (linkSwitchToRegister) {
      linkSwitchToRegister.addEventListener("click", () => {
        if (sheetLogin) sheetLogin.classList.remove("active");
        if (sheetRegister) sheetRegister.classList.add("active");
      });
    }
    if (linkSwitchToLogin) {
      linkSwitchToLogin.addEventListener("click", () => {
        if (sheetRegister) sheetRegister.classList.remove("active");
        if (sheetLogin) sheetLogin.classList.add("active");
      });
    }

    // คลิกด้านนอก Sheet เพื่อปิด
    document.querySelectorAll(".auth-sheet-backdrop").forEach(backdrop => {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) backdrop.classList.remove("active");
      });
    });

    // ปุ่มไอคอนโซเชียล Google, Apple, LINE
    document.querySelectorAll("[data-social]").forEach(btn => {
      btn.addEventListener("click", () => {
        const provider = btn.getAttribute("data-social");
        showToast(`จำลองการเข้าสู่ระบบผ่าน ${provider} (โหมดจำลอง ยังไม่มี Backend)`, "warning");
        setTimeout(() => {
          state.currentUser = {
            id: "usr_social",
            name: `ปิยธิดา (${provider})`,
            email: `user@${provider.toLowerCase()}.com`,
            avatar: "🪴"
          };
          persistState();
          updateUserUI();
          if (sheetLogin) sheetLogin.classList.remove("active");
          if (sheetRegister) sheetRegister.classList.remove("active");
          window.location.hash = "#dashboard";
        }, 1200);
      });
    });

    // Brand Logo คลิกกลับหน้าหลัก
    const brandLogo = document.getElementById("brandLogo");
    if (brandLogo) {
      brandLogo.addEventListener("click", () => {
        if (state.currentUser) window.location.hash = "#dashboard";
      });
    }

    // User Header Chip คลิกไปหน้าโปรไฟล์
    const userChip = document.getElementById("userHeaderChip");
    if (userChip) {
      userChip.addEventListener("click", () => {
        window.location.hash = "#profile";
      });
    }

    // ปุ่มกระดิ่งแจ้งเตือน (FR-05)
    const btnBell = document.getElementById("btnNotificationBell");
    if (btnBell) {
      btnBell.addEventListener("click", openNotificationsModal);
    }

    // ปุ่มกลับหลัง (Back Buttons)
    document.querySelectorAll("[data-back-to]").forEach(btn => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-back-to");
        window.location.hash = target;
      });
    });

    // ปุ่มยกเลิกในฟอร์มต่างๆ
    const btnCancelPlant = document.getElementById("btnCancelPlantForm");
    if (btnCancelPlant) {
      btnCancelPlant.addEventListener("click", () => {
        state.editingPlantId = null;
        window.location.hash = "#plants";
      });
    }

    const btnCancelSchedule = document.getElementById("btnCancelScheduleForm");
    if (btnCancelSchedule) {
      btnCancelSchedule.addEventListener("click", () => {
        window.location.hash = "#schedule";
      });
    }

    const btnCancelHealth = document.getElementById("btnCancelHealthForm");
    if (btnCancelHealth) {
      btnCancelHealth.addEventListener("click", () => {
        window.location.hash = "#plant-detail";
      });
    }

    // ตัวกรองต้นไม้ (Pills)
    const plantPills = document.querySelectorAll("#plantFilterPills .pill-btn");
    plantPills.forEach(pill => {
      pill.addEventListener("click", () => {
        currentPlantFilter = pill.getAttribute("data-filter");
        updateFilterPillsUI();
        renderPlantsList();
      });
    });

    // ช่องค้นหาต้นไม้
    const plantSearchInput = document.getElementById("inputPlantSearch");
    if (plantSearchInput) {
      plantSearchInput.addEventListener("input", (e) => {
        searchKeyword = e.target.value;
        renderPlantsList();
      });
    }

    // ตัวกรองตารางดูแล (Schedule Pills)
    const schedPills = document.querySelectorAll("#scheduleFilterPills .pill-btn");
    schedPills.forEach(pill => {
      pill.addEventListener("click", () => {
        currentScheduleFilter = pill.getAttribute("data-filter");
        schedPills.forEach(p => p.classList.remove("active"));
        pill.classList.add("active");
        renderScheduleList();
      });
    });

    // ตัวกรองประวัติการดูแล (Care History Dropdown)
    const historyFilter = document.getElementById("historyPlantFilter");
    if (historyFilter) {
      historyFilter.addEventListener("change", renderCareHistory);
    }

    // ตัวกรองประวัติสุขภาพ (Health History Dropdown)
    const healthHistoryFilter = document.getElementById("healthHistoryPlantFilter");
    if (healthHistoryFilter) {
      healthHistoryFilter.addEventListener("change", (e) => {
        state.currentPlantId = e.target.value;
        renderHealthHistory();
      });
    }

    // ปุ่มควบคุมเดือนในปฏิทิน
    const btnPrevMonth = document.getElementById("btnPrevMonth");
    if (btnPrevMonth) {
      btnPrevMonth.addEventListener("click", () => {
        state.calendarMonth--;
        if (state.calendarMonth < 0) {
          state.calendarMonth = 11;
          state.calendarYear--;
        }
        renderCalendar();
      });
    }

    const btnNextMonth = document.getElementById("btnNextMonth");
    if (btnNextMonth) {
      btnNextMonth.addEventListener("click", () => {
        state.calendarMonth++;
        if (state.calendarMonth > 11) {
          state.calendarMonth = 0;
          state.calendarYear++;
        }
        renderCalendar();
      });
    }

    // ปุ่มสลับมุมมองปฏิทิน [รายวัน] [รายสัปดาห์] [รายเดือน]
    const calViewBtns = document.querySelectorAll(".calendar-view-toggle button");
    calViewBtns.forEach(btn => {
      btn.addEventListener("click", () => {
        calViewBtns.forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        const mode = btn.getAttribute("data-view");
        showToast(`สลับมุมมองปฏิทินเป็น "${btn.textContent}" (จำลองการแสดงผล)`, "warning");
      });
    });

    // ปุ่มแก้ไขต้นไม้ปัจจุบันในหน้ารายละเอียด
    const btnEditCurrent = document.getElementById("btnEditCurrentPlant");
    if (btnEditCurrent) {
      btnEditCurrent.addEventListener("click", () => {
        state.editingPlantId = state.currentPlantId;
        window.location.hash = "#plant-form";
      });
    }

    // ปุ่มลบต้นไม้ปัจจุบันในหน้ารายละเอียด (เปิดยืนยันตาม Design.md ข้อ 7.3)
    const btnDeleteCurrent = document.getElementById("btnDeleteCurrentPlant");
    if (btnDeleteCurrent) {
      btnDeleteCurrent.addEventListener("click", () => {
        openModal("modalDeleteConfirm");
      });
    }

    // ปุ่มยืนยันการลบต้นไม้ใน Modal
    const btnConfirmDelete = document.getElementById("btnConfirmDeletePlant");
    if (btnConfirmDelete) {
      btnConfirmDelete.addEventListener("click", () => {
        const targetId = state.currentPlantId;
        const plant = state.plants.find(p => p.id === targetId);
        const plantName = plant ? plant.name : "ต้นไม้";

        // นำต้นไม้และกิจกรรมที่เกี่ยวข้องออกจาก State
        state.plants = state.plants.filter(p => p.id !== targetId);
        state.schedules = state.schedules.filter(s => s.plantId !== targetId);
        state.careHistories = state.careHistories.filter(c => c.plantId !== targetId);
        state.healthLogs = state.healthLogs.filter(h => h.plantId !== targetId);

        state.currentPlantId = state.plants.length > 0 ? state.plants[0].id : null;
        persistState();
        closeAllModals();
        showToast(`จำลองการลบต้นไม้ "${plantName}" ออกจากเบราว์เซอร์แล้ว`, "warning");
        window.location.hash = "#plants";
      });
    }

    // ปุ่มออกจากระบบ (Screen 13)
    const btnLogout = document.getElementById("btnLogout");
    if (btnLogout) {
      btnLogout.addEventListener("click", () => {
        state.currentUser = null;
        persistState();
        showToast("ออกจากระบบจำลองเรียบร้อยแล้ว", "warning");
        window.location.hash = "#login";
      });
    }

    // ปุ่มรีเซ็ตข้อมูลจำลอง (Prototype Reset)
    const btnReset = document.getElementById("btnResetMockData");
    if (btnReset) {
      btnReset.addEventListener("click", () => {
        if (confirm("ต้องการรีเซ็ตข้อมูลจำลองทั้งหมดกลับเป็นค่าเริ่มต้นหรือไม่?")) {
          MockStore.reset();
          loadStateFromStorage();
          showToast("รีเซ็ตข้อมูลจำลองเริ่มต้นเรียบร้อยแล้ว", "success");
          handleRoute();
        }
      });
    }

    // Delegated Events สำหรับปุ่มในการ์ดและรายการงาน
    document.addEventListener("click", (e) => {
      // 1. ปุ่ม "ดูรายละเอียดต้นไม้"
      const viewPlantBtn = e.target.closest("[data-view-plant]");
      if (viewPlantBtn) {
        state.currentPlantId = viewPlantBtn.getAttribute("data-view-plant");
        window.location.hash = "#plant-detail";
        return;
      }

      // 2. ปุ่ม "ทำเสร็จแล้ว" ในกิจกรรมดูแล (FR-05, FR-06)
      const markDoneBtn = e.target.closest('[data-action="mark-done"]');
      if (markDoneBtn) {
        const taskId = markDoneBtn.getAttribute("data-task-id");
        markTaskAsDone(taskId);
        return;
      }

      // 3. ปุ่ม "เลื่อนกำหนด"
      const rescheduleBtn = e.target.closest('[data-action="reschedule"]');
      if (rescheduleBtn) {
        const taskId = rescheduleBtn.getAttribute("data-task-id");
        openRescheduleModal(taskId);
        return;
      }
    });
  }

  // ==========================================================================
  // Task Actions (ทำเสร็จแล้ว & เลื่อนกำหนด)
  // ==========================================================================

  function markTaskAsDone(taskId) {
    const task = state.schedules.find(s => s.id === taskId);
    if (!task) return;

    task.status = "done";
    task.completedAt = "2026-11-17 08:30";

    // บันทึกลงในประวัติการดูแลโดยอัตโนมัติ (FR-06)
    const newHistory = {
      id: "his_" + Date.now(),
      plantId: task.plantId,
      plantName: task.plantName,
      date: "2026-11-17",
      activityType: task.activityType,
      note: task.note ? `ทำเสร็จแล้ว: ${task.note}` : `ทำกิจกรรม ${task.activityType} เรียบร้อยแล้ว`,
      hasImage: false
    };
    state.careHistories.unshift(newHistory);

    persistState();
    showToast(`จำลองการทำเครื่องหมาย "${task.activityType} (${task.plantName})" เสร็จแล้ว พร้อมบันทึกในประวัติ`, "success");
    handleRoute();
  }

  function openRescheduleModal(taskId) {
    const task = state.schedules.find(s => s.id === taskId);
    if (!task) return;

    document.getElementById("rescheduleTaskId").value = task.id;
    document.getElementById("rescheduleTaskInfo").textContent =
      `กิจกรรม: ${task.activityType} สำหรับ "${task.plantName}" (กำหนดเดิม: ${task.dueDate} ${task.dueTime} น.)`;
    document.getElementById("rescheduleNewDate").value = task.dueDate;
    document.getElementById("rescheduleNewTime").value = task.dueTime;

    openModal("modalReschedule");
  }

  function openNotificationsModal() {
    const stats = getTaskStats();
    const urgentTasks = [...stats.overdue, ...stats.today];
    const notifList = document.getElementById("modalNotifList");

    if (urgentTasks.length === 0) {
      notifList.innerHTML = `
        <div class="empty-state" style="padding:16px;">
          <p>ไม่มีการแจ้งเตือนกิจกรรมค้างในขณะนี้</p>
        </div>
      `;
    } else {
      notifList.innerHTML = urgentTasks.map(t => renderTaskItemHTML(t, t.status)).join("");
    }

    openModal("modalNotifications");
  }

  // ==========================================================================
  // Modal Utilities
  // ==========================================================================

  function setupModalEvents() {
    document.querySelectorAll("[data-close-modal]").forEach(btn => {
      btn.addEventListener("click", closeAllModals);
    });

    document.querySelectorAll(".modal-backdrop").forEach(backdrop => {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) closeAllModals();
      });
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeAllModals();
    });
  }

  function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.add("active");
  }

  function closeAllModals() {
    document.querySelectorAll(".modal-backdrop").forEach(m => m.classList.remove("active"));
  }

  // Utility XSS Prevention
  function escapeHtml(str) {
    if (!str) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  // เริ่มการทำงานเมื่อ DOM โหลดเสร็จสมบูรณ์
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initApp);
  } else {
    initApp();
  }

})();
