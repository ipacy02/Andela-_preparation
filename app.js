const STORAGE_KEYS = {
  employees: "lms_employees",
  requests: "lms_requests",
  settings: "lms_settings"
};

const DEFAULT_TYPES = ["Annual", "Sick", "Unpaid"];

function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch (e) {
    console.error("Failed to parse localStorage", key, e);
    return fallback;
  }
}

function saveToStorage(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function generateId(prefix) {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  const id = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}-${Math.floor(Math.random() * 1000)}`;
  return `${prefix}-${id}`;
}

function todayYmd() {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

function ymdToDate(ymd) {
  const [y, m, d] = ymd.split("-").map((v) => parseInt(v, 10));
  return new Date(y, m - 1, d);
}

function dateToYmd(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function isWeekend(date) {
  const day = date.getDay();
  return day === 0 || day === 6;
}

function cloneDate(date) {
  return new Date(date.getTime());
}

function addDays(date, num) {
  const d = cloneDate(date);
  d.setDate(d.getDate() + num);
  return d;
}

function computeBusinessDaysByYear(startYmd, endYmd) {
  const start = ymdToDate(startYmd);
  const end = ymdToDate(endYmd);
  if (end < start) return {};
  const perYear = {};
  let d = cloneDate(start);
  while (d <= end) {
    if (!isWeekend(d)) {
      const y = d.getFullYear();
      perYear[y] = (perYear[y] || 0) + 1;
    }
    d = addDays(d, 1);
  }
  return perYear;
}

function computeBusinessDays(startYmd, endYmd) {
  const byYear = computeBusinessDaysByYear(startYmd, endYmd);
  return Object.values(byYear).reduce((a, b) => a + b, 0);
}

function formatDays(num) {
  return `${num} day${num === 1 ? "" : "s"}`;
}

function seedDataIfEmpty() {
  let employees = loadFromStorage(STORAGE_KEYS.employees, null);
  let requests = loadFromStorage(STORAGE_KEYS.requests, null);
  const settings = loadFromStorage(STORAGE_KEYS.settings, {});
  const year = new Date().getFullYear();

  if (!employees || employees.length === 0) {
    employees = [
      createEmployee("Alice Johnson", "Engineering", { Annual: 20, Sick: 10, Unpaid: 9999 }, year),
      createEmployee("Bob Smith", "Finance", { Annual: 18, Sick: 8, Unpaid: 9999 }, year),
      createEmployee("Carol Lee", "People Ops", { Annual: 22, Sick: 12, Unpaid: 9999 }, year)
    ];
    saveToStorage(STORAGE_KEYS.employees, employees);
  }

  if (!requests || requests.length === 0) {
    const alice = employees[0];
    requests = [
      createRequest(alice.id, alice.name, "Annual", `${year}-05-20`, `${year}-05-22`, "Short vacation", "Approved"),
      createRequest(alice.id, alice.name, "Sick", `${year}-03-12`, `${year}-03-12`, "Flu", "Rejected"),
    ];
    // Adjust balances for approved seed
    requests.forEach((r) => {
      if (r.status === "Approved") {
        applyBalanceDelta(r, -1);
      }
    });
    saveToStorage(STORAGE_KEYS.requests, requests);
  }

  if (!settings.currentYear) {
    settings.currentYear = year;
  }
  saveToStorage(STORAGE_KEYS.settings, settings);
}

function createEmployee(name, department, balancesForYear, year) {
  const balancesByYear = {};
  balancesByYear[year] = { ...balancesForYear };
  return {
    id: generateId("emp"),
    name,
    department,
    balancesByYear,
    createdAt: Date.now()
  };
}

function ensureEmployeeYearBalances(employee, year) {
  if (!employee.balancesByYear[year]) {
    const mostRecentYear = Math.max(...Object.keys(employee.balancesByYear).map((v) => parseInt(v, 10)));
    employee.balancesByYear[year] = { ...employee.balancesByYear[mostRecentYear] };
  }
}

function createRequest(employeeId, employeeName, type, startYmd, endYmd, reason, status = "Pending") {
  const perYear = computeBusinessDaysByYear(startYmd, endYmd);
  const totalDays = Object.values(perYear).reduce((a, b) => a + b, 0);
  return {
    id: generateId("req"),
    employeeId,
    employeeName,
    type,
    startDate: startYmd,
    endDate: endYmd,
    days: totalDays,
    daysByYear: perYear,
    reason: reason || "",
    status,
    createdAt: Date.now(),
    decisionAt: status === "Pending" ? null : Date.now(),
    managerNote: ""
  };
}

function getEmployees() {
  return loadFromStorage(STORAGE_KEYS.employees, []);
}

function setEmployees(list) {
  saveToStorage(STORAGE_KEYS.employees, list);
}

function getRequests() {
  return loadFromStorage(STORAGE_KEYS.requests, []);
}

function setRequests(list) {
  saveToStorage(STORAGE_KEYS.requests, list);
}

function getSettings() {
  return loadFromStorage(STORAGE_KEYS.settings, { currentYear: new Date().getFullYear() });
}

function setSettings(s) {
  saveToStorage(STORAGE_KEYS.settings, s);
}

function showToast(message, durationMs = 2200) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.remove("hidden");
  setTimeout(() => toast.classList.add("hidden"), durationMs);
}

function openModal(id) {
  document.getElementById("modalBackdrop").classList.remove("hidden");
  document.getElementById(id).classList.remove("hidden");
}

function closeModal(id) {
  document.getElementById(id).classList.add("hidden");
  const anyOpen = Array.from(document.querySelectorAll(".modal")).some((m) => !m.classList.contains("hidden"));
  if (!anyOpen) {
    document.getElementById("modalBackdrop").classList.add("hidden");
  }
}

function renderRoleAndEmployeeSelectors() {
  const roleSelect = document.getElementById("roleSelect");
  const employeeSelect = document.getElementById("employeeSelect");
  const mgrEmployeeFilter = document.getElementById("mgrEmployeeFilter");
  const requestEmployee = document.getElementById("requestEmployee");

  const employees = getEmployees();
  const options = employees.map((e) => `<option value="${e.id}">${e.name}</option>`).join("");
  employeeSelect.innerHTML = options;
  mgrEmployeeFilter.innerHTML = `<option value="">All Employees</option>` + options;
  requestEmployee.innerHTML = options;

  const lastEmpId = localStorage.getItem("lms_last_emp_id");
  if (lastEmpId && employees.some((e) => e.id === lastEmpId)) {
    employeeSelect.value = lastEmpId;
    requestEmployee.value = lastEmpId;
  }

  roleSelect.addEventListener("change", () => {
    toggleView(roleSelect.value);
  });

  employeeSelect.addEventListener("change", () => {
    localStorage.setItem("lms_last_emp_id", employeeSelect.value);
    renderEmployeeView();
  });
}

function toggleView(role) {
  const employeeView = document.getElementById("employeeView");
  const managerView = document.getElementById("managerView");
  const employeeChooser = document.getElementById("employeeChooser");

  if (role === "manager") {
    employeeView.classList.add("hidden");
    managerView.classList.remove("hidden");
    employeeChooser.classList.add("hidden");
    renderManagerView();
  } else {
    employeeView.classList.remove("hidden");
    managerView.classList.add("hidden");
    employeeChooser.classList.remove("hidden");
    renderEmployeeView();
  }
}

function getSelectedEmployeeId() {
  const sel = document.getElementById("employeeSelect");
  return sel.value;
}

function findEmployeeById(id) {
  return getEmployees().find((e) => e.id === id);
}

function renderBalances(employee) {
  const cards = document.getElementById("balanceCards");
  const year = getSettings().currentYear;
  ensureEmployeeYearBalances(employee, year);
  const bal = employee.balancesByYear[year];
  const items = DEFAULT_TYPES.map((t) => ({
    type: t,
    value: bal[t] ?? 0
  }));
  cards.innerHTML = items.map((i) => `
    <div class="card">
      <h4>${i.type} Balance (${year})</h4>
      <div class="value">${i.value}</div>
      <div class="subtle">days available</div>
    </div>
  `).join("");
}

function renderEmployeeRequests(employeeId) {
  const tbody = document.querySelector("#myRequestsTable tbody");
  const statusFilter = document.getElementById("myStatusFilter").value;
  const typeFilter = document.getElementById("myTypeFilter").value;

  const my = getRequests().filter((r) => r.employeeId === employeeId);
  const filtered = my.filter((r) => (!statusFilter || r.status === statusFilter) && (!typeFilter || r.type === typeFilter));
  tbody.innerHTML = filtered.map((r) => `
    <tr>
      <td>${r.id.split("-")[1]}</td>
      <td>${r.type}</td>
      <td>${r.startDate}</td>
      <td>${r.endDate}</td>
      <td>${r.days}</td>
      <td><span class="badge ${r.status}">${r.status}</span></td>
      <td>${escapeHtml(r.reason || "")}</td>
      <td class="actions-col">
        ${r.status === "Pending" ? `<button class="btn btn-light" data-action="cancel" data-id="${r.id}">Cancel</button>` : ""}
      </td>
    </tr>
  `).join("");

  tbody.querySelectorAll("[data-action=cancel]").forEach((btn) => {
    btn.addEventListener("click", () => cancelRequest(btn.getAttribute("data-id")));
  });
}

function renderEmployeeView() {
  const employeeId = getSelectedEmployeeId();
  const employee = findEmployeeById(employeeId);
  if (!employee) return;
  renderBalances(employee);
  renderEmployeeRequests(employeeId);
}

function renderManagerView() {
  renderAllRequestsTable();
}

function renderAllRequestsTable() {
  const tbody = document.querySelector("#allRequestsTable tbody");
  const empFilter = document.getElementById("mgrEmployeeFilter").value;
  const statusFilter = document.getElementById("mgrStatusFilter").value;
  const typeFilter = document.getElementById("mgrTypeFilter").value;
  const startFilter = document.getElementById("mgrStartFilter").value;
  const endFilter = document.getElementById("mgrEndFilter").value;

  const list = getRequests().filter((r) => (
    (!empFilter || r.employeeId === empFilter) &&
    (!statusFilter || r.status === statusFilter) &&
    (!typeFilter || r.type === typeFilter) &&
    (!startFilter || r.startDate >= startFilter) &&
    (!endFilter || r.endDate <= endFilter)
  ));

  tbody.innerHTML = list.map((r) => `
    <tr>
      <td>${r.id.split("-")[1]}</td>
      <td>${r.employeeName}</td>
      <td>${r.type}</td>
      <td>${r.startDate}</td>
      <td>${r.endDate}</td>
      <td>${r.days}</td>
      <td><span class="badge ${r.status}">${r.status}</span></td>
      <td>${escapeHtml(r.reason || "")}</td>
      <td>${r.managerNote ? `<span class="small">${escapeHtml(r.managerNote)}</span>` : ""}</td>
      <td class="actions-col">
        ${r.status === "Pending" ? `
          <span class="status-controls">
            <button class="btn btn-secondary" data-action="decide" data-id="${r.id}" data-status="Approved">Approve</button>
            <button class="btn btn-light" data-action="decide" data-id="${r.id}" data-status="Rejected">Reject</button>
          </span>
        ` : ""}
        ${r.status === "Approved" ? `<button class="btn btn-light" data-action="revoke" data-id="${r.id}">Revoke</button>` : ""}
      </td>
    </tr>
  `).join("");

  tbody.querySelectorAll("[data-action=decide]").forEach((btn) => {
    btn.addEventListener("click", () => openDecisionPrompt(btn.getAttribute("data-id"), btn.getAttribute("data-status")));
  });
  tbody.querySelectorAll("[data-action=revoke]").forEach((btn) => {
    btn.addEventListener("click", () => revokeApproval(btn.getAttribute("data-id")));
  });
}

function openDecisionPrompt(requestId, newStatus) {
  const note = prompt(`${newStatus} note (optional):`);
  if (note === null) return;
  decideRequest(requestId, newStatus, note || "");
}

function requestOverlapsExisting(employeeId, startYmd, endYmd, excludeRequestId) {
  const s = ymdToDate(startYmd).getTime();
  const e = ymdToDate(endYmd).getTime();
  const existing = getRequests().filter((r) => r.employeeId === employeeId && r.status !== "Rejected" && r.status !== "Cancelled" && r.id !== excludeRequestId);
  return existing.some((r) => {
    const rs = ymdToDate(r.startDate).getTime();
    const re = ymdToDate(r.endDate).getTime();
    return Math.max(s, rs) <= Math.min(e, re);
  });
}

function applyBalanceDelta(request, sign) {
  const employees = getEmployees();
  const employee = employees.find((e) => e.id === request.employeeId);
  if (!employee) return;
  Object.entries(request.daysByYear).forEach(([yearStr, days]) => {
    const year = parseInt(yearStr, 10);
    ensureEmployeeYearBalances(employee, year);
    if (request.type === "Unpaid") return;
    const before = employee.balancesByYear[year][request.type] ?? 0;
    const after = before + sign * days;
    employee.balancesByYear[year][request.type] = Math.max(0, after);
  });
  setEmployees(employees);
}

function decideRequest(requestId, newStatus, managerNote) {
  const requests = getRequests();
  const idx = requests.findIndex((r) => r.id === requestId);
  if (idx === -1) return;
  const r = requests[idx];

  if (r.status !== "Pending") {
    showToast("Only pending requests can be decided");
    return;
  }

  if (newStatus === "Approved") {
    const employees = getEmployees();
    const employee = employees.find((e) => e.id === r.employeeId);
    const insufficient = Object.entries(r.daysByYear).some(([yearStr, days]) => {
      const year = parseInt(yearStr, 10);
      ensureEmployeeYearBalances(employee, year);
      if (r.type === "Unpaid") return false;
      return (employee.balancesByYear[year][r.type] ?? 0) < days;
    });
    if (insufficient) {
      const proceed = confirm("Insufficient balance for one or more years. Approve anyway?");
      if (!proceed) return;
    }
    applyBalanceDelta(r, -1);
  }

  r.status = newStatus;
  r.managerNote = managerNote || "";
  r.decisionAt = Date.now();
  requests[idx] = r;
  setRequests(requests);
  renderEmployeeView();
  renderManagerView();
  showToast(`Request ${r.id.split("-")[1]} ${newStatus.toLowerCase()}`);
}

function revokeApproval(requestId) {
  const requests = getRequests();
  const idx = requests.findIndex((r) => r.id === requestId);
  if (idx === -1) return;
  const r = requests[idx];
  if (r.status !== "Approved") {
    showToast("Only approved requests can be revoked");
    return;
  }
  const ok = confirm("Revoke approval and restore balances?");
  if (!ok) return;
  applyBalanceDelta(r, +1);
  r.status = "Cancelled";
  r.decisionAt = Date.now();
  r.managerNote = `Revoked on ${new Date().toLocaleString()}`;
  requests[idx] = r;
  setRequests(requests);
  renderEmployeeView();
  renderManagerView();
  showToast("Approval revoked and balances restored");
}

function cancelRequest(requestId) {
  const requests = getRequests();
  const idx = requests.findIndex((r) => r.id === requestId);
  if (idx === -1) return;
  const r = requests[idx];
  if (r.status !== "Pending") {
    showToast("Only pending requests can be cancelled by employee");
    return;
  }
  const ok = confirm("Cancel this leave request?");
  if (!ok) return;
  r.status = "Cancelled";
  r.decisionAt = Date.now();
  requests[idx] = r;
  setRequests(requests);
  renderEmployeeView();
  renderManagerView();
  showToast("Request cancelled");
}

function openRequestModalWithDefaults() {
  const employeeId = getSelectedEmployeeId();
  const requestEmployee = document.getElementById("requestEmployee");
  if (employeeId) requestEmployee.value = employeeId;
  const start = document.getElementById("startDate");
  const end = document.getElementById("endDate");
  start.value = todayYmd();
  end.value = todayYmd();
  document.getElementById("leaveType").value = "Annual";
  document.getElementById("reason").value = "";
  document.getElementById("calculatedDays").value = computeBusinessDays(start.value, end.value);
  document.getElementById("requestValidation").textContent = "";
  openModal("requestModal");
}

function validateAndSubmitRequest() {
  const employeeId = document.getElementById("requestEmployee").value;
  const employee = findEmployeeById(employeeId);
  const type = document.getElementById("leaveType").value;
  const start = document.getElementById("startDate").value;
  const end = document.getElementById("endDate").value;
  const reason = document.getElementById("reason").value.trim();
  const validation = document.getElementById("requestValidation");

  if (!employeeId || !type || !start || !end) {
    validation.textContent = "Please complete all required fields";
    return;
  }
  if (ymdToDate(end) < ymdToDate(start)) {
    validation.textContent = "End date cannot be before start date";
    return;
  }
  if (requestOverlapsExisting(employeeId, start, end)) {
    validation.textContent = "Dates overlap with an existing request";
    return;
  }
  const days = computeBusinessDays(start, end);
  if (days <= 0) {
    validation.textContent = "Selected range has no business days";
    return;
  }

  const r = createRequest(employee.id, employee.name, type, start, end, reason);
  const list = getRequests();
  list.unshift(r);
  setRequests(list);
  closeModal("requestModal");
  renderEmployeeView();
  renderManagerView();
  showToast("Leave request submitted");
}

function exportCsv() {
  const rows = [
    ["ID", "Employee", "Type", "Start", "End", "Days", "Status", "Reason", "Manager Note"]
  ];
  getRequests().forEach((r) => {
    rows.push([
      r.id,
      r.employeeName,
      r.type,
      r.startDate,
      r.endDate,
      String(r.days),
      r.status,
      (r.reason || "").replace(/\n/g, " "),
      (r.managerNote || "").replace(/\n/g, " ")
    ]);
  });
  const csv = rows.map((row) => row.map(csvEscape).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `leave-requests-${todayYmd()}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function csvEscape(value) {
  if (value == null) return "";
  const s = String(value);
  if (s.includes("\"") || s.includes(",") || s.includes("\n")) {
    return '"' + s.replace(/\"/g, '""') + '"';
  }
  return s;
}

function escapeHtml(s) {
  return s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function renderEmployeesModal() {
  const tbody = document.querySelector("#employeesTable tbody");
  const yearInput = document.getElementById("balancesYearInput");
  const settings = getSettings();
  yearInput.value = settings.currentYear;

  const employees = getEmployees();
  employees.forEach((e) => ensureEmployeeYearBalances(e, settings.currentYear));
  setEmployees(employees);

  tbody.innerHTML = employees.map((e) => {
    const y = parseInt(yearInput.value, 10);
    const bal = e.balancesByYear[y] || { Annual: 0, Sick: 0, Unpaid: 9999 };
    return `
      <tr data-id="${e.id}">
        <td>${e.name}</td>
        <td>${e.department}</td>
        <td><input type="number" class="emp-bal" data-type="Annual" value="${bal.Annual ?? 0}" min="0"></td>
        <td><input type="number" class="emp-bal" data-type="Sick" value="${bal.Sick ?? 0}" min="0"></td>
        <td><input type="number" class="emp-bal" data-type="Unpaid" value="${bal.Unpaid ?? 9999}" min="0"></td>
        <td>
          <button class="btn btn-light" data-action="edit">Edit</button>
          <button class="btn btn-outline" data-action="delete">Delete</button>
        </td>
      </tr>
    `;
  }).join("");

  tbody.querySelectorAll(".emp-bal").forEach((input) => {
    input.addEventListener("change", () => {
      const tr = input.closest("tr");
      const empId = tr.getAttribute("data-id");
      const type = input.getAttribute("data-type");
      const value = Math.max(0, parseInt(input.value || "0", 10));
      const emps = getEmployees();
      const emp = emps.find((x) => x.id === empId);
      const y = parseInt(yearInput.value, 10);
      ensureEmployeeYearBalances(emp, y);
      emp.balancesByYear[y][type] = value;
      setEmployees(emps);
      if (empId === getSelectedEmployeeId()) renderBalances(emp);
    });
  });

  tbody.querySelectorAll('[data-action="edit"]').forEach((btn) => {
    btn.addEventListener("click", () => {
      const tr = btn.closest("tr");
      const empId = tr.getAttribute("data-id");
      openEditEmployeePrompt(empId);
    });
  });
  tbody.querySelectorAll('[data-action="delete"]').forEach((btn) => {
    btn.addEventListener("click", () => {
      const tr = btn.closest("tr");
      const empId = tr.getAttribute("data-id");
      deleteEmployee(empId);
    });
  });
}

function openEditEmployeePrompt(empId) {
  const employees = getEmployees();
  const emp = employees.find((e) => e.id === empId);
  const name = prompt("Employee name:", emp.name);
  if (name === null) return;
  const dept = prompt("Department:", emp.department);
  if (dept === null) return;
  emp.name = name.trim() || emp.name;
  emp.department = dept.trim() || emp.department;
  setEmployees(employees);
  renderEmployeesModal();
  renderRoleAndEmployeeSelectors();
  renderEmployeeView();
  renderManagerView();
  showToast("Employee updated");
}

function deleteEmployee(empId) {
  const requests = getRequests();
  const hasRequests = requests.some((r) => r.employeeId === empId);
  if (hasRequests) {
    alert("Cannot delete employee with existing leave requests");
    return;
  }
  const ok = confirm("Delete this employee?");
  if (!ok) return;
  const employees = getEmployees().filter((e) => e.id !== empId);
  setEmployees(employees);
  renderEmployeesModal();
  renderRoleAndEmployeeSelectors();
  renderEmployeeView();
  renderManagerView();
}

function addEmployeeFlow() {
  const name = prompt("Employee name:");
  if (!name) return;
  const dept = prompt("Department:", "General");
  if (dept === null) return;
  const year = getSettings().currentYear;
  const annual = parseInt(prompt(`Annual balance for ${year}:`, "20") || "0", 10);
  const sick = parseInt(prompt(`Sick balance for ${year}:`, "10") || "0", 10);
  const unpaid = parseInt(prompt(`Unpaid balance for ${year}:`, "9999") || "0", 10);
  const emp = createEmployee(name.trim(), (dept || "General").trim(), { Annual: annual, Sick: sick, Unpaid: unpaid }, year);
  const employees = getEmployees();
  employees.push(emp);
  setEmployees(employees);
  renderRoleAndEmployeeSelectors();
  renderEmployeesModal();
  renderEmployeeView();
  renderManagerView();
  showToast("Employee added");
}

function wireUiEvents() {
  document.getElementById("openRequestFormBtn").addEventListener("click", openRequestModalWithDefaults);
  document.getElementById("submitRequestBtn").addEventListener("click", validateAndSubmitRequest);
  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", () => closeModal(btn.getAttribute("data-close-modal")));
  });
  document.getElementById("addEmployeeBtn").addEventListener("click", addEmployeeFlow);
  document.getElementById("openManageEmployeesBtn").addEventListener("click", () => { renderEmployeesModal(); openModal("employeesModal"); });
  document.getElementById("addEmployeeInlineBtn").addEventListener("click", addEmployeeFlow);
  document.getElementById("exportCsvBtn").addEventListener("click", exportCsv);
  document.getElementById("myStatusFilter").addEventListener("change", renderEmployeeView);
  document.getElementById("myTypeFilter").addEventListener("change", renderEmployeeView);
  document.getElementById("mgrEmployeeFilter").addEventListener("change", renderManagerView);
  document.getElementById("mgrStatusFilter").addEventListener("change", renderManagerView);
  document.getElementById("mgrTypeFilter").addEventListener("change", renderManagerView);
  document.getElementById("mgrStartFilter").addEventListener("change", renderManagerView);
  document.getElementById("mgrEndFilter").addEventListener("change", renderManagerView);
  document.getElementById("mgrClearFiltersBtn").addEventListener("click", () => {
    document.getElementById("mgrEmployeeFilter").value = "";
    document.getElementById("mgrStatusFilter").value = "";
    document.getElementById("mgrTypeFilter").value = "";
    document.getElementById("mgrStartFilter").value = "";
    document.getElementById("mgrEndFilter").value = "";
    renderManagerView();
  });

  const start = document.getElementById("startDate");
  const end = document.getElementById("endDate");
  const recalc = () => {
    if (!start.value || !end.value) return;
    document.getElementById("calculatedDays").value = computeBusinessDays(start.value, end.value);
  };
  start.addEventListener("change", recalc);
  end.addEventListener("change", recalc);

  document.getElementById("balancesYearInput").addEventListener("change", (e) => {
    const y = parseInt(e.target.value || `${new Date().getFullYear()}`, 10);
    const settings = getSettings();
    settings.currentYear = y;
    setSettings(settings);
    renderEmployeesModal();
    const employee = findEmployeeById(getSelectedEmployeeId());
    if (employee) renderBalances(employee);
  });
}

function initApp() {
  seedDataIfEmpty();
  renderRoleAndEmployeeSelectors();
  toggleView(document.getElementById("roleSelect").value || "employee");
  wireUiEvents();
}

window.addEventListener("DOMContentLoaded", initApp);