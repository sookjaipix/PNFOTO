(() => {
  'use strict';

  const STORAGE_KEY = 'snapqueue_studio_v3';

  const STATUS_LABELS = {
    pending_deposit: 'รอมัดจำ',
    confirmed: 'มัดจำแล้ว',
    shot: 'ถ่ายทำแล้ว',
    delivered: 'ส่งงานแล้ว',
    cancelled: 'ยกเลิก'
  };

  const THAI_MONTHS = [
    'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
    'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
  ];

  const THAI_MONTHS_SHORT = [
    'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
    'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'
  ];

  const DEFAULT_DATA = {
    studio: {
      name: 'PNFOTO',
      tagline: 'Photography & Visual Storytelling',
      phone: '089-456-7890',
      line: 'facebook.com/pnfoto',
      terms:
        '1. คิวงานจะสมบูรณ์เมื่อโอนมัดจำเรียบร้อยแล้วเท่านั้น\n' +
        '2. กรณีเลื่อนคิว กรุณาแจ้งล่วงหน้าอย่างน้อย 7 วัน (เลื่อนได้ 1 ครั้งภายใน 3 เดือน)\n' +
        '3. ยอดคงเหลือชำระวันถ่ายทำหลังจบงาน หรือก่อนส่งไฟล์ภาพฉบับเต็ม',
      sheetsUrl: ''
    },    packages: [],
    bookings: [
      {
        id: 'BK-2026-001',
        clientName: 'คุณมิ้นท์ (มธ.)',
        clientPhone: '081-234-5678',
        clientFacebook: 'https://facebook.com/mint.ch',
        jobType: 'ถ่ายภาพรับปริญญา',
        shootDate: '2026-11-28',
        timeSlot: 'ครึ่งวันเช้า (07:30 - 12:00)',
        location: 'มหาวิทยาลัยธรรมศาสตร์ ท่าพระจันทร์',
        packageName: 'รับปริญญา ครึ่งวัน (4 ชม.)',
        basePrice: 3500,
        travelFee: 0,
        discount: 0,
        depositAmount: 1000,
        deliverables: 'ถ่ายไม่จำกัดจำนวนภาพ ปรับสีแสงทุกใบ + รีทัชพิเศษ 15 ภาพ ส่งผ่าน Google Drive ภายใน 7 วัน',
        notes: 'นัดเจอบริเวณลานปรีดี 07:15 น.',
        status: 'confirmed',
        createdAt: '2026-11-20'
      },
      {
        id: 'BK-2026-002',
        clientName: 'คุณเบสท์ & คุณแพรว',
        clientPhone: '086-998-1122',
        clientFacebook: 'https://facebook.com/best.praew',
        jobType: 'Pre-Wedding',
        shootDate: '2026-12-05',
        timeSlot: 'เต็มวัน (08:00 - 17:00)',
        location: 'Benedict Studio + สวนรถไฟ',
        packageName: 'Pre-Wedding (1 วัน / 2 โลเคชัน)',
        basePrice: 12900,
        travelFee: 500,
        discount: 400,
        depositAmount: 4000,
        deliverables: 'ภาพปรับสีทุกใบ + รีทัชละเอียด 50 ภาพ + อัดภาพกรอบหลุยส์ 20x30 นิ้ว 1 กรอบ',
        notes: 'ลูกค้าเตรียมชุดมาเอง 3 ชุด',
        status: 'pending_deposit',
        createdAt: '2026-11-25'
      },
      {
        id: 'BK-2026-003',
        clientName: 'บ. ออริจินัล มาร์เก็ตติ้ง',
        clientPhone: '02-345-6789',
        clientFacebook: 'https://facebook.com/origin.mkt',
        jobType: 'Event / งานอีเวนต์',
        shootDate: '2026-11-22',
        timeSlot: 'ครึ่งวันบ่าย (13:00 - 17:30)',
        location: 'Gaysorn Urban Resort ชั้น 19',
        packageName: 'Event / งานแต่งงาน (1 ช่วงพิธี)',
        basePrice: 8500,
        travelFee: 0,
        discount: 0,
        depositAmount: 3000,
        deliverables: 'ช่างภาพหลัก 1 + ผู้ช่วยไฟ 1 ถ่ายไม่จำกัด ส่งงานทั้งหมดภายใน 10 วัน',
        notes: 'ส่งภาพไฮไลต์ 15 ใบหลังจบงานทันที',
        status: 'shot',
        createdAt: '2026-11-10'
      }
    ]
  };

  let state = loadState();
  let currentFilter = 'all';
  let searchQuery = '';
  let calYear = 2026;
  let calMonth = 10; // 0-indexed: 10 = November
  let selectedDateStr = '2026-11-28';
  let activeSlipId = null;

  // --- Persistence ---
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    const fresh = JSON.parse(JSON.stringify(DEFAULT_DATA));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    return fresh;
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  // --- Formatting Helpers ---
  function formatMoney(n) {
    return '฿' + Number(n || 0).toLocaleString('th-TH');
  }

  function calcBookingTotals(b) {
    const total = Math.max(0, Number(b.basePrice || 0) + Number(b.travelFee || 0) - Number(b.discount || 0));
    const deposit = Math.max(0, Number(b.depositAmount || 0));
    const balance = Math.max(0, total - deposit);
    return { total, deposit, balance };
  }

  function formatThaiDate(dateStr) {
    if (!dateStr) return '-';
    const [y, m, d] = dateStr.split('-').map(Number);
    if (!y || !m || !d) return dateStr;
    return `${d} ${THAI_MONTHS[m - 1]} ${y + 543}`;
  }

  function parseDateParts(dateStr) {
    const [y, m, d] = dateStr.split('-').map(Number);
    return { day: d, monthShort: THAI_MONTHS_SHORT[m - 1], yearBE: y + 543 };
  }

  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove('show'), 2600);
  }

  // --- Navigation ---
  function switchView(viewName) {
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    document.getElementById(`view-${viewName}`).classList.add('active');
    document.querySelectorAll('.nav-item').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.view === viewName);
    });

    if (viewName === 'dashboard') renderDashboard();
    if (viewName === 'calendar') renderCalendar();
    if (viewName === 'settings') renderSettings();
  }

  document.querySelectorAll('.nav-item').forEach(btn => {
    btn.addEventListener('click', () => {
      if (btn.dataset.view === 'create') {
        openCreateForm();
      } else {
        switchView(btn.dataset.view);
      }
    });
  });

  // --- Dashboard & Bookings List ---
  function renderDashboard() {
    document.getElementById('sidebar-studio-name').textContent = state.studio.name;

    const activeJobs = state.bookings.filter(b => b.status !== 'cancelled');
    const pendingCount = activeJobs.filter(b => b.status === 'pending_deposit').length;
    const confirmedJobs = activeJobs.filter(b => b.status !== 'pending_deposit');
    const depositReceived = confirmedJobs.reduce((sum, b) => sum + Number(b.depositAmount || 0), 0);
    const balanceRemaining = activeJobs
      .filter(b => b.status !== 'delivered')
      .reduce((sum, b) => sum + calcBookingTotals(b).balance, 0);

    document.getElementById('kpi-total').textContent = activeJobs.length;
    document.getElementById('kpi-pending').textContent = pendingCount;
    document.getElementById('kpi-deposit').textContent = formatMoney(depositReceived);
    document.getElementById('kpi-balance').textContent = formatMoney(balanceRemaining);

    const listEl = document.getElementById('booking-list');
    const q = searchQuery.trim().toLowerCase();

    const filtered = state.bookings
      .filter(b => currentFilter === 'all' || b.status === currentFilter)
      .filter(b => {
        if (!q) return true;
        return (
          b.id.toLowerCase().includes(q) ||
          b.clientName.toLowerCase().includes(q) ||
          b.location.toLowerCase().includes(q) ||
          b.jobType.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => a.shootDate.localeCompare(b.shootDate));

    if (filtered.length === 0) {
      listEl.innerHTML = `<div class="empty-state">ไม่พบรายการจองคิวที่ตรงกับเงื่อนไข</div>`;
      return;
    }

    listEl.innerHTML = filtered
      .map(b => {
        const dp = parseDateParts(b.shootDate);
        const { total, balance } = calcBookingTotals(b);
        return `
          <div class="booking-item">
            <div class="booking-date-box">
              <div class="day">${dp.day}</div>
              <div class="month-year">${dp.monthShort} ${String(dp.yearBE).slice(-2)}</div>
            </div>
            <div class="booking-main">
              <div class="booking-top-line">
                <span class="booking-id-tag">${b.id}</span>
                <span class="booking-client">${escapeHtml(b.clientName)}</span>
                <span class="status-badge status-${b.status}">${STATUS_LABELS[b.status]}</span>
              </div>
              <div class="booking-meta">
                <span>📷 ${escapeHtml(b.jobType)}</span>
                <span>⏰ ${escapeHtml(b.timeSlot)}</span>
                <span>📍 ${escapeHtml(b.location)}</span>
              </div>
            </div>
            <div class="booking-right">
              <div class="booking-price">
                ${formatMoney(total)} <small>(เหลือ ${formatMoney(balance)})</small>
              </div>
              <div class="booking-actions">
                <button class="btn btn-danger-outline btn-sm" onclick="window.__deleteBooking('${b.id}')">ลบ</button>
                <button class="btn btn-outline btn-sm" onclick="window.__editBooking('${b.id}')">แก้ไข</button>
                <button class="btn btn-primary btn-sm" onclick="window.__openSlip('${b.id}')">ดูใบจอง</button>
              </div>
            </div>
          </div>
        `;
      })
      .join('');
  }

  document.getElementById('search-input').addEventListener('input', e => {
    searchQuery = e.target.value;
    renderDashboard();
  });

  document.getElementById('status-filters').addEventListener('click', e => {
    const btn = e.target.closest('.pill');
    if (!btn) return;
    currentFilter = btn.dataset.status;
    document.querySelectorAll('#status-filters .pill').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    renderDashboard();
  });

  document.getElementById('btn-quick-create').addEventListener('click', () => openCreateForm());

  // --- Calendar ---
  function renderCalendar() {
    document.getElementById('cal-month-label').textContent = `${THAI_MONTHS[calMonth]} ${calYear + 543}`;

    const firstDay = new Date(calYear, calMonth, 1).getDay();
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
    const todayStr = new Date().toISOString().slice(0, 10);

    const jobsByDate = {};
    state.bookings
      .filter(b => b.status !== 'cancelled')
      .forEach(b => {
        if (!jobsByDate[b.shootDate]) jobsByDate[b.shootDate] = [];
        jobsByDate[b.shootDate].push(b);
      });

    let html = '';
    for (let i = 0; i < firstDay; i++) {
      html += `<div class="cal-cell empty"></div>`;
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const mm = String(calMonth + 1).padStart(2, '0');
      const dd = String(d).padStart(2, '0');
      const dateStr = `${calYear}-${mm}-${dd}`;
      const dayJobs = jobsByDate[dateStr] || [];
      const classes = ['cal-cell'];
      if (dateStr === todayStr) classes.push('today');
      if (dateStr === selectedDateStr) classes.push('selected');

      const chips = dayJobs
        .slice(0, 2)
        .map(j => `<div class="cal-job-chip status-${j.status}">${escapeHtml(j.clientName)}</div>`)
        .join('');
      const extra = dayJobs.length > 2 ? `<div class="muted" style="font-size:10px;">+${dayJobs.length - 2} งาน</div>` : '';

      html += `
        <div class="${classes.join(' ')}" data-date="${dateStr}">
          <span class="cal-day-num">${d}</span>
          <div class="cal-dots">${chips}${extra}</div>
        </div>
      `;
    }

    const calDaysEl = document.getElementById('cal-days');
    calDaysEl.innerHTML = html;
    calDaysEl.querySelectorAll('.cal-cell[data-date]').forEach(cell => {
      cell.addEventListener('click', () => {
        selectedDateStr = cell.dataset.date;
        renderCalendar();
      });
    });

    renderSelectedDatePanel();
  }

  function renderSelectedDatePanel() {
    const titleEl = document.getElementById('selected-date-title');
    const jobsEl = document.getElementById('selected-date-jobs');
    const bookBtn = document.getElementById('btn-book-selected-date');

    if (!selectedDateStr) {
      bookBtn.style.display = 'none';
      return;
    }

    titleEl.textContent = formatThaiDate(selectedDateStr);
    bookBtn.style.display = 'inline-flex';

    const jobs = state.bookings.filter(b => b.shootDate === selectedDateStr && b.status !== 'cancelled');
    if (jobs.length === 0) {
      jobsEl.innerHTML = `<p class="muted">วันนี้ยังว่าง ไม่มีคิวงาน</p>`;
      return;
    }

    jobsEl.innerHTML = jobs
      .map(
        j => `
        <div class="day-job-mini" onclick="window.__openSlip('${j.id}')">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
            <strong>${escapeHtml(j.clientName)}</strong>
            <span class="status-badge status-${j.status}">${STATUS_LABELS[j.status]}</span>
          </div>
          <div class="muted" style="margin-top:4px;">${escapeHtml(j.timeSlot)}</div>
          <div class="muted">📍 ${escapeHtml(j.location)}</div>
        </div>
      `
      )
      .join('');
  }

  document.getElementById('cal-prev').addEventListener('click', () => {
    calMonth--;
    if (calMonth < 0) {
      calMonth = 11;
      calYear--;
    }
    renderCalendar();
  });

  document.getElementById('cal-next').addEventListener('click', () => {
    calMonth++;
    if (calMonth > 11) {
      calMonth = 0;
      calYear++;
    }
    renderCalendar();
  });

  document.getElementById('btn-book-selected-date').addEventListener('click', () => {
    openCreateForm(null, selectedDateStr);
  });

  // --- Create / Edit Booking Form ---
  function populatePackageDropdown() {
    const select = document.getElementById('package-select');
    select.innerHTML =
      `<option value="">-- แพ็กเกจระบุเอง (Custom) --</option>` +
      state.packages
        .map(p => `<option value="${p.id}">${escapeHtml(p.name)} (${formatMoney(p.price)})</option>`)
        .join('');
  }

  function openCreateForm(bookingId = null, prefillDate = '') {
    populatePackageDropdown();
    const form = document.getElementById('booking-form');
    form.reset();
    document.getElementById('edit-booking-id').value = bookingId || '';
    document.getElementById('custom-time-wrap').style.display = 'none';

    if (bookingId) {
      const b = state.bookings.find(item => item.id === bookingId);
      if (!b) return;
      document.getElementById('form-page-title').textContent = `แก้ไขใบจอง ${b.id}`;
      document.getElementById('client-name').value = b.clientName;
      document.getElementById('client-phone').value = b.clientPhone;
      document.getElementById('client-facebook').value = b.clientFacebook || b.clientLine || '';
      document.getElementById('booking-status').value = b.status;
      document.getElementById('job-type').value = b.jobType;
      document.getElementById('shoot-date').value = b.shootDate;

      const timeSelect = document.getElementById('time-slot');
      const hasOption = Array.from(timeSelect.options).some(o => o.value === b.timeSlot);
      if (hasOption) {
        timeSelect.value = b.timeSlot;
      } else {
        timeSelect.value = 'ระบุเวลาเอง';
        document.getElementById('custom-time-wrap').style.display = 'flex';
        document.getElementById('custom-time').value = b.timeSlot;
      }

      document.getElementById('location').value = b.location;
      document.getElementById('base-price').value = b.basePrice;
      document.getElementById('travel-fee').value = b.travelFee || 0;
      document.getElementById('discount').value = b.discount || 0;
      document.getElementById('deposit-amount').value = b.depositAmount;
      document.getElementById('deliverables').value = b.deliverables || '';
      document.getElementById('booking-notes').value = b.notes || '';
    } else {
      document.getElementById('form-page-title').textContent = 'ออกใบจองคิวใหม่';
      document.getElementById('shoot-date').value = prefillDate || new Date().toISOString().slice(0, 10);
      if (state.packages.length > 0) {
        const first = state.packages[0];
        document.getElementById('package-select').value = first.id;
        document.getElementById('base-price').value = first.price;
        document.getElementById('deposit-amount').value = first.deposit;
        document.getElementById('deliverables').value = first.deliverables;
      }
    }

    updateFormPricePreview();
    switchView('create');
  }

  document.getElementById('package-select').addEventListener('change', e => {
    const pkg = state.packages.find(p => p.id === e.target.value);
    if (!pkg) return;
    document.getElementById('base-price').value = pkg.price;
    document.getElementById('deposit-amount').value = pkg.deposit;
    document.getElementById('deliverables').value = pkg.deliverables;
    updateFormPricePreview();
  });

  document.getElementById('time-slot').addEventListener('change', e => {
    document.getElementById('custom-time-wrap').style.display = e.target.value === 'ระบุเวลาเอง' ? 'flex' : 'none';
  });

  ['base-price', 'travel-fee', 'discount', 'deposit-amount'].forEach(id => {
    document.getElementById(id).addEventListener('input', updateFormPricePreview);
  });

  function updateFormPricePreview() {
    const basePrice = Number(document.getElementById('base-price').value || 0);
    const travelFee = Number(document.getElementById('travel-fee').value || 0);
    const discount = Number(document.getElementById('discount').value || 0);
    const deposit = Number(document.getElementById('deposit-amount').value || 0);
    const total = Math.max(0, basePrice + travelFee - discount);
    const balance = Math.max(0, total - deposit);

    document.getElementById('calc-total').textContent = formatMoney(total);
    document.getElementById('calc-balance').textContent = formatMoney(balance);
  }

  document.getElementById('btn-cancel-form').addEventListener('click', () => switchView('dashboard'));

  document.getElementById('booking-form').addEventListener('submit', e => {
    e.preventDefault();
    const editId = document.getElementById('edit-booking-id').value;
    const pkgId = document.getElementById('package-select').value;
    const pkg = state.packages.find(p => p.id === pkgId);

    const timeVal = document.getElementById('time-slot').value;
    const finalTime = timeVal === 'ระบุเวลาเอง' ? document.getElementById('custom-time').value.trim() || 'ตามตกลง' : timeVal;

    const payload = {
      clientName: document.getElementById('client-name').value.trim(),
      clientPhone: document.getElementById('client-phone').value.trim(),
      clientFacebook: document.getElementById('client-facebook').value.trim(),
      status: document.getElementById('booking-status').value,
      jobType: document.getElementById('job-type').value,
      shootDate: document.getElementById('shoot-date').value,
      timeSlot: finalTime,
      location: document.getElementById('location').value.trim(),
      packageName: pkg ? pkg.name : 'แพ็กเกจกำหนดเอง',
      basePrice: Number(document.getElementById('base-price').value || 0),
      travelFee: Number(document.getElementById('travel-fee').value || 0),
      discount: Number(document.getElementById('discount').value || 0),
      depositAmount: Number(document.getElementById('deposit-amount').value || 0),
      deliverables: document.getElementById('deliverables').value.trim(),
      notes: document.getElementById('booking-notes').value.trim()
    };

    let targetId = editId;
    if (editId) {
      const idx = state.bookings.findIndex(b => b.id === editId);
      if (idx !== -1) {
        state.bookings[idx] = { ...state.bookings[idx], ...payload };
      }
      showToast(`อัปเดตใบจอง ${editId} แล้ว`);
    } else {
      const nextNum = state.bookings.length + 1;
      targetId = `BK-2026-${String(nextNum).padStart(3, '0')}`;
      while (state.bookings.some(b => b.id === targetId)) {
        targetId = `BK-2026-${String(Math.floor(100 + Math.random() * 900))}`;
      }
      state.bookings.push({
        id: targetId,
        ...payload,
        createdAt: new Date().toISOString().slice(0, 10)
      });
      showToast(`สร้างใบจอง ${targetId} เรียบร้อย`);
    }

    saveState();
    switchView('dashboard');
    openSlipModal(targetId);
  });

  // --- Digital Booking Slip Modal ---
  function openSlipModal(id) {
    const b = state.bookings.find(item => item.id === id);
    if (!b) return;
    activeSlipId = id;

    const { total, deposit, balance } = calcBookingTotals(b);
    document.getElementById('slip-studio-name').textContent = state.studio.name;
    document.getElementById('slip-studio-tagline').textContent = state.studio.tagline;
    document.getElementById('slip-id').textContent = b.id;

    const badge = document.getElementById('slip-status-badge');
    badge.textContent = STATUS_LABELS[b.status];
    badge.className = `status-badge status-${b.status}`;

    document.getElementById('slip-date').textContent = formatThaiDate(b.shootDate);
    document.getElementById('slip-time').textContent = b.timeSlot;
    document.getElementById('slip-location').textContent = b.location;

    document.getElementById('slip-client-name').textContent = b.clientName;
    document.getElementById('slip-client-phone').textContent = b.clientPhone || '-';

    document.getElementById('slip-job-type').textContent = b.jobType;
    document.getElementById('slip-package').textContent = b.packageName || '-';
    document.getElementById('slip-created-at').textContent = formatThaiDate(b.createdAt);

    const delBox = document.getElementById('slip-deliverables-box');
    if (b.deliverables) {
      delBox.style.display = 'block';
      document.getElementById('slip-deliverables').textContent = b.deliverables;
    } else {
      delBox.style.display = 'none';
    }

    const rows = [
      `<tr><td>ค่าบริการ (${escapeHtml(b.packageName || b.jobType)})</td><td class="text-right">${formatMoney(b.basePrice)}</td></tr>`
    ];
    if (Number(b.travelFee) > 0) {
      rows.push(`<tr><td>ค่าเดินทาง / ที่พักเพิ่มเติม</td><td class="text-right">${formatMoney(b.travelFee)}</td></tr>`);
    }
    if (Number(b.discount) > 0) {
      rows.push(`<tr><td>ส่วนลดพิเศษ</td><td class="text-right">-${formatMoney(b.discount)}</td></tr>`);
    }
    document.getElementById('slip-price-rows').innerHTML = rows.join('');

    document.getElementById('slip-total').textContent = formatMoney(total);
    document.getElementById('slip-deposit').textContent = formatMoney(deposit);
    document.getElementById('slip-balance').textContent = formatMoney(balance);

    document.getElementById('slip-terms').textContent = state.studio.terms;
    document.getElementById('slip-notes').textContent = b.notes ? `หมายเหตุเพิ่มเติม: ${b.notes}` : '';
    document.getElementById('slip-contact-footer').textContent =
      `ติดต่อช่างภาพ: ${state.studio.phone}${state.studio.line ? ' | ' + state.studio.line : ''}`;

    const modal = document.getElementById('slip-modal');
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
  }

  function closeSlipModal() {
    const modal = document.getElementById('slip-modal');
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    activeSlipId = null;
  }

  document.getElementById('btn-close-slip').addEventListener('click', closeSlipModal);

  document.getElementById('slip-modal').addEventListener('click', e => {
    if (e.target.id === 'slip-modal') {
      closeSlipModal();
    }
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && activeSlipId) {
      closeSlipModal();
    }
  });

  // Quick Status Update
  document.getElementById('quick-status-btns').addEventListener('click', e => {
    const btn = e.target.closest('button[data-set-status]');
    if (!btn || !activeSlipId) return;
    const b = state.bookings.find(item => item.id === activeSlipId);
    if (!b) return;
    b.status = btn.dataset.setStatus;
    saveState();
    openSlipModal(activeSlipId);
    renderDashboard();
    showToast(`เปลี่ยนสถานะเป็น "${STATUS_LABELS[b.status]}" แล้ว`);
  });

  document.getElementById('btn-edit-from-slip').addEventListener('click', () => {
    if (!activeSlipId) return;
    const id = activeSlipId;
    document.getElementById('slip-modal').classList.remove('open');
    openCreateForm(id);
  });

  function deleteBookingById(id) {
    const target = state.bookings.find(b => b.id === id);
    if (!target) return;
    if (!confirm(`ต้องการลบคิวงาน ${target.id} (${target.clientName}) ใช่หรือไม่?`)) return;
    state.bookings = state.bookings.filter(b => b.id !== id);
    saveState();
    if (activeSlipId === id) {
      closeSlipModal();
    }
    renderDashboard();
    renderCalendar();
    showToast(`ลบคิวงาน ${id} เรียบร้อยแล้ว`);
  }

  document.getElementById('btn-delete-from-slip').addEventListener('click', () => {
    if (!activeSlipId) return;
    deleteBookingById(activeSlipId);
  });

  // Save to Google Sheets
  document.getElementById('btn-save-to-sheets').addEventListener('click', () => {
    const b = state.bookings.find(item => item.id === activeSlipId);
    if (!b) return;
    const url = state.studio.sheetsUrl || '';
    if (!url) {
      showToast('⚠️ ยังไม่ได้ตั้งค่า Google Apps Script URL — ไปที่ "ตั้งค่าสตูดิโอ" ก่อน');
      return;
    }
    saveToGoogleSheets(b, url);
  });

  async function saveToGoogleSheets(b, url) {
    const btn = document.getElementById('btn-save-to-sheets');
    btn.disabled = true;
    btn.textContent = 'กำลังบันทึก…';
    try {
      await fetch(url, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(b)
      });
      showToast(`✅ บันทึกคิวงาน ${b.id} ลง Google Sheet เรียบร้อยแล้ว`);
    } catch (err) {
      showToast(`❌ บันทึกไม่สำเร็จ: ${err.message}`);
    } finally {
      btn.disabled = false;
      btn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg> บันทึกลง Google Sheet`;
    }
  }

  // Script Guide Modal
  document.getElementById('btn-show-script-guide').addEventListener('click', e => {
    e.preventDefault();
    const m = document.getElementById('script-guide-modal');
    m.classList.add('open');
    m.setAttribute('aria-hidden', 'false');
  });

  document.getElementById('btn-close-script-guide').addEventListener('click', () => {
    const m = document.getElementById('script-guide-modal');
    m.classList.remove('open');
    m.setAttribute('aria-hidden', 'true');
  });

  document.getElementById('script-guide-modal').addEventListener('click', e => {
    if (e.target.id === 'script-guide-modal') {
      e.target.classList.remove('open');
      e.target.setAttribute('aria-hidden', 'true');
    }
  });

  document.getElementById('btn-copy-script').addEventListener('click', () => {
    const code = document.getElementById('apps-script-code').textContent;
    navigator.clipboard?.writeText(code).then(
      () => showToast('คัดลอกโค้ด Apps Script แล้ว'),
      () => showToast('ไม่สามารถคัดลอกอัตโนมัติได้')
    );
  });

  // Save to Google Calendar
  document.getElementById('btn-google-calendar').addEventListener('click', () => {
    const b = state.bookings.find(item => item.id === activeSlipId);
    if (!b) return;
    openGoogleCalendar(b);
  });

  function openGoogleCalendar(b) {
    const { total, deposit, balance } = calcBookingTotals(b);
    const dateCompact = (b.shootDate || '').replace(/-/g, '');
    const timeMatch = String(b.timeSlot || '').match(/(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})/);

    let datesParam = '';
    if (timeMatch && dateCompact.length === 8) {
      const start = `${dateCompact}T${timeMatch[1].padStart(2, '0')}${timeMatch[2]}00`;
      const end = `${dateCompact}T${timeMatch[3].padStart(2, '0')}${timeMatch[4]}00`;
      datesParam = `${start}/${end}`;
    } else if (dateCompact.length === 8) {
      const d = new Date(b.shootDate + 'T00:00:00');
      d.setDate(d.getDate() + 1);
      const nextCompact = d.toISOString().slice(0, 10).replace(/-/g, '');
      datesParam = `${dateCompact}/${nextCompact}`;
    }

    const details = [
      `เลขที่ใบจอง: ${b.id} (${STATUS_LABELS[b.status]})`,
      `ลูกค้า: ${b.clientName}`,
      `เบอร์โทร: ${b.clientPhone || '-'}`,
      b.clientFacebook ? `Facebook: ${b.clientFacebook}` : '',
      `แพ็กเกจ: ${b.packageName || '-'}`,
      `ช่วงเวลา: ${b.timeSlot}`,
      `ยอดรวม: ${formatMoney(total)} | มัดจำ: ${formatMoney(deposit)} | คงเหลือ: ${formatMoney(balance)}`,
      b.deliverables ? `สิ่งที่ได้รับ: ${b.deliverables}` : '',
      b.notes ? `หมายเหตุ: ${b.notes}` : ''
    ]
      .filter(Boolean)
      .join('\n');

    const params = new URLSearchParams({
      action: 'TEMPLATE',
      text: `[${b.id}] ${b.jobType} - ${b.clientName}`,
      dates: datesParam,
      ctz: 'Asia/Bangkok',
      location: b.location || '',
      details
    });

    window.open(`https://calendar.google.com/calendar/render?${params.toString()}`, '_blank', 'noopener,noreferrer');
  }

  // Copy Summary
  document.getElementById('btn-copy-summary').addEventListener('click', () => {
    const b = state.bookings.find(item => item.id === activeSlipId);
    if (!b) return;
    const { total, deposit, balance } = calcBookingTotals(b);
    const text = [
      `📸 ใบจองคิวงาน ${state.studio.name}`,
      `เลขที่: ${b.id} (${STATUS_LABELS[b.status]})`,
      `ลูกค้า: ${b.clientName}`,
      `งาน: ${b.jobType}`,
      `วันที่: ${formatThaiDate(b.shootDate)}`,
      `เวลา: ${b.timeSlot}`,
      `สถานที่: ${b.location}`,
      `----------------`,
      `ยอดรวมสุทธิ: ${formatMoney(total)}`,
      `ยอดมัดจำ: ${formatMoney(deposit)}`,
      `คงเหลือวันงาน: ${formatMoney(balance)}`
    ].join('\n');

    navigator.clipboard?.writeText(text).then(
      () => showToast('คัดลอกข้อความใบจองแล้ว'),
      () => showToast('ไม่สามารถคัดลอกอัตโนมัติได้')
    );
  });

  // Print / PDF
  document.getElementById('btn-print-slip').addEventListener('click', () => {
    window.print();
  });

  // Download Slip as JPEG (Pure Canvas Export — Works 100% Offline)
  document.getElementById('btn-download-jpeg').addEventListener('click', () => {
    const b = state.bookings.find(item => item.id === activeSlipId);
    if (!b) return;
    exportSlipToJPEG(b);
  });

  function exportSlipToJPEG(b) {
    const canvas = document.createElement('canvas');
    canvas.width = 840;
    canvas.height = 1080;
    const ctx = canvas.getContext('2d');
    const { total, deposit, balance } = calcBookingTotals(b);

    // Background
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Top bar
    ctx.fillStyle = '#18181B';
    ctx.fillRect(0, 0, canvas.width, 12);

    // Studio Header
    ctx.fillStyle = '#18181B';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText(state.studio.name, 48, 68);
    ctx.fillStyle = '#6B7280';
    ctx.font = '16px sans-serif';
    ctx.fillText(state.studio.tagline, 48, 94);

    // Doc ID & Status
    ctx.textAlign = 'right';
    ctx.fillStyle = '#6B7280';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('BOOKING SLIP / ใบจองคิวงาน', 792, 56);
    ctx.fillStyle = '#18181B';
    ctx.font = 'bold 24px monospace';
    ctx.fillText(b.id, 792, 86);
    ctx.fillStyle = '#B45309';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText(`สถานะ: ${STATUS_LABELS[b.status]}`, 792, 112);
    ctx.textAlign = 'left';

    // Divider
    ctx.strokeStyle = '#E5E7EB';
    ctx.beginPath();
    ctx.moveTo(48, 134);
    ctx.lineTo(792, 134);
    ctx.stroke();

    // Highlight boxes
    drawBox(ctx, 48, 156, 360, 76, '#F9FAFB', '#E5E7EB');
    drawBox(ctx, 432, 156, 360, 76, '#F9FAFB', '#E5E7EB');
    drawBox(ctx, 48, 248, 744, 72, '#F9FAFB', '#E5E7EB');

    ctx.fillStyle = '#6B7280';
    ctx.font = '13px sans-serif';
    ctx.fillText('วันที่ถ่ายทำ', 66, 182);
    ctx.fillText('ช่วงเวลา', 450, 182);
    ctx.fillText('สถานที่ / โลเคชัน', 66, 274);

    ctx.fillStyle = '#18181B';
    ctx.font = 'bold 19px sans-serif';
    ctx.fillText(formatThaiDate(b.shootDate), 66, 212);
    ctx.fillText(b.timeSlot, 450, 212);
    ctx.fillText(b.location, 66, 304);

    // Client & Job Details
    ctx.fillStyle = '#6B7280';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('ข้อมูลลูกค้า', 48, 360);
    ctx.fillText('รายละเอียดงาน', 432, 360);

    ctx.fillStyle = '#18181B';
    ctx.font = '16px sans-serif';
    ctx.fillText(`ชื่อ: ${b.clientName}`, 48, 388);
    ctx.fillText(`โทร: ${b.clientPhone || '-'}`, 48, 414);

    ctx.fillText(`ประเภท: ${b.jobType}`, 432, 388);
    ctx.fillText(`แพ็กเกจ: ${b.packageName || '-'}`, 432, 414);
    ctx.fillText(`ออกเมื่อ: ${formatThaiDate(b.createdAt)}`, 432, 440);

    // Price Summary Box
    drawBox(ctx, 48, 476, 744, 175, '#FFFFFF', '#E5E7EB');
    ctx.fillStyle = '#18181B';
    ctx.font = '16px sans-serif';
    ctx.fillText(`ค่าบริการแพ็กเกจ`, 68, 510);
    ctx.textAlign = 'right';
    ctx.fillText(formatMoney(b.basePrice), 772, 510);
    ctx.textAlign = 'left';

    ctx.fillText(`ค่าเดินทาง / ส่วนลดสุทธิ`, 68, 540);
    ctx.textAlign = 'right';
    ctx.fillText(formatMoney(Number(b.travelFee || 0) - Number(b.discount || 0)), 772, 540);
    ctx.textAlign = 'left';

    ctx.strokeStyle = '#18181B';
    ctx.beginPath();
    ctx.moveTo(68, 558);
    ctx.lineTo(772, 558);
    ctx.stroke();

    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('ยอดรวมสุทธิ', 68, 588);
    ctx.textAlign = 'right';
    ctx.fillText(formatMoney(total), 772, 588);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#059669';
    ctx.fillText('ยอดมัดจำจองคิว', 68, 616);
    ctx.textAlign = 'right';
    ctx.fillText(formatMoney(deposit), 772, 616);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#B45309';
    ctx.fillText('คงเหลือชำระวันงาน / ส่งงาน', 68, 642);
    ctx.textAlign = 'right';
    ctx.fillText(formatMoney(balance), 772, 642);
    ctx.textAlign = 'left';

    // Terms & Notes section (No payment channel)
    drawBox(ctx, 48, 676, 744, 220, '#F9FAFB', '#E5E7EB');
    ctx.fillStyle = '#18181B';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('เงื่อนไขการจองและนโยบาย (Terms & Notes)', 72, 712);

    ctx.fillStyle = '#6B7280';
    ctx.font = '14px sans-serif';
    const termLines = state.studio.terms.split('\n').slice(0, 4);
    termLines.forEach((line, i) => {
      ctx.fillText(line.slice(0, 82), 72, 746 + i * 26);
    });
    if (b.notes) {
      ctx.fillStyle = '#18181B';
      ctx.fillText(`หมายเหตุ: ${b.notes.slice(0, 78)}`, 72, 864);
    }

    // Footer
    ctx.fillStyle = '#6B7280';
    ctx.font = '14px sans-serif';
    ctx.fillText(`ติดต่อ: ${state.studio.phone}${state.studio.line ? ' | ' + state.studio.line : ''}`, 48, 1020);
    ctx.textAlign = 'right';
    ctx.fillText('BOOKING SLIP / เอกสารอิเล็กทรอนิกส์', 792, 1020);

    const link = document.createElement('a');
    link.download = `${b.id}-${b.clientName}.jpg`;
    link.href = canvas.toDataURL('image/jpeg', 0.95);
    link.click();
    showToast('บันทึกใบจองเป็นไฟล์รูปภาพ JPEG แล้ว');
  }

  function drawBox(ctx, x, y, w, h, fill, stroke) {
    ctx.fillStyle = fill;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 10);
    ctx.fill();
    ctx.stroke();
  }

  // --- Settings ---
  function renderSettings() {
    document.getElementById('set-studio-name').value = state.studio.name;
    document.getElementById('set-tagline').value = state.studio.tagline;
    document.getElementById('set-phone').value = state.studio.phone;
    document.getElementById('set-line').value = state.studio.line;
    document.getElementById('set-sheets-url').value = state.studio.sheetsUrl || '';
    document.getElementById('set-terms').value = state.studio.terms;

    const pkgListEl = document.getElementById('packages-list');
    pkgListEl.innerHTML = state.packages
      .map(
        p => `
        <div class="pkg-item">
          <div>
            <strong>${escapeHtml(p.name)}</strong>
            <div class="muted">${formatMoney(p.price)} (มัดจำ ${formatMoney(p.deposit)})</div>
          </div>
          <button class="btn btn-danger-outline btn-sm" onclick="window.__deletePkg('${p.id}')">ลบ</button>
        </div>
      `
      )
      .join('');
  }

  document.getElementById('studio-settings-form').addEventListener('submit', e => {
    e.preventDefault();
    state.studio.name = document.getElementById('set-studio-name').value.trim();
    state.studio.tagline = document.getElementById('set-tagline').value.trim();
    state.studio.phone = document.getElementById('set-phone').value.trim();
    state.studio.line = document.getElementById('set-line').value.trim();
    state.studio.sheetsUrl = document.getElementById('set-sheets-url').value.trim();
    state.studio.terms = document.getElementById('set-terms').value.trim();
    saveState();
    document.getElementById('sidebar-studio-name').textContent = state.studio.name;
    showToast('บันทึกการตั้งค่าสตูดิโอแล้ว');
  });

  document.getElementById('add-package-form').addEventListener('submit', e => {
    e.preventDefault();
    state.packages.push({
      id: 'pkg-' + Date.now(),
      name: document.getElementById('pkg-name').value.trim(),
      price: Number(document.getElementById('pkg-price').value || 0),
      deposit: Number(document.getElementById('pkg-deposit').value || 0),
      deliverables: document.getElementById('pkg-desc').value.trim()
    });
    saveState();
    e.target.reset();
    renderSettings();
    showToast('เพิ่มแพ็กเกจใหม่แล้ว');
  });

  document.getElementById('btn-reset-demo').addEventListener('click', () => {
    state = JSON.parse(JSON.stringify(DEFAULT_DATA));
    saveState();
    renderDashboard();
    renderCalendar();
    showToast('รีเซ็ตข้อมูลตัวอย่างเรียบร้อย');
  });

  // Expose handlers for inline onclick
  window.__openSlip = openSlipModal;
  window.__editBooking = id => openCreateForm(id);
  window.__deleteBooking = id => deleteBookingById(id);
  window.__deletePkg = id => {
    state.packages = state.packages.filter(p => p.id !== id);
    saveState();
    renderSettings();
    showToast('ลบแพ็กเกจแล้ว');
  };

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // Initial Render
  renderDashboard();
})();
