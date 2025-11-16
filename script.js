// script.js — robust external JS (deferred)

document.addEventListener("DOMContentLoaded", () => {
  // safe access to jsPDF
  const { jsPDF } = window.jspdf || {};

  // === MAIN TAB SWITCH ===
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
      document.querySelectorAll("main section").forEach((sec) => sec.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById(btn.dataset.tab).classList.add("active");
    });
  });
  // === SUB TAB SWITCH ===
  document.querySelectorAll(".subnav").forEach((nav) => {
    const btns = nav.querySelectorAll(".sub-btn");
    btns.forEach((b) => {
      b.addEventListener("click", () => {
        btns.forEach((x) => x.classList.remove("active"));
        b.classList.add("active");
        const parent = nav.parentElement;
        parent.querySelectorAll(".sub-section").forEach((sec) => (sec.style.display = "none"));
        parent.querySelector(`#${b.dataset.sub}`).style.display = "block";
      });
    });
  });
  // === APPOINTMENT MANAGEMENT ===
  let appointments = JSON.parse(localStorage.getItem("appointments")) || [];
  function renderAppointments() {
    const list = document.getElementById("confirmedList");
    list.innerHTML = "";
    appointments.forEach((a) => {
      const div = document.createElement("div");
      div.className = "card";
      div.innerHTML = `🩺 <strong>${a.name}</strong> (${a.gender}, ${a.age})<br>Doctor: ${a.doctor}<br>Date: ${a.date} | Time: ${a.time}`;
      list.appendChild(div);
    });
  }
  const appointmentForm = document.getElementById("appointmentForm");
  const appointmentMsg = document.getElementById("appointmentMsg");
  appointmentForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const obj = {
      name: document.getElementById("aname").value,
      age: document.getElementById("aage").value,
      gender: document.getElementById("agender").value,
      doctor: document.getElementById("adoctor").value,
      date: document.getElementById("adate").value,
      time: document.getElementById("atime").value,
    };
    appointments.push(obj);
    localStorage.setItem("appointments", JSON.stringify(appointments));
    e.target.reset();
    appointmentMsg.innerText = "✅ Appointment Booked Successfully!";
    setTimeout(() => (appointmentMsg.innerText = ""), 3000);
    renderAppointments();
  });
  renderAppointments();
  // === DOCTOR MANAGEMENT ===
  let doctors = JSON.parse(localStorage.getItem("doctors")) || [];
  function renderDoctors() {
    const list = document.getElementById("doctorList");
    list.innerHTML = "";
    doctors.forEach((d) => {
      const div = document.createElement("div");
      div.className = "card";
      div.innerHTML = `👨‍⚕️ <strong>${d.name}</strong> - ${d.speciality}`;
      list.appendChild(div);
    });
  }
  document.getElementById("doctorForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const obj = {
      name: document.getElementById("dname").value,
      speciality: document.getElementById("dspeciality").value,
    };
    doctors.push(obj);
    localStorage.setItem("doctors", JSON.stringify(doctors));
    e.target.reset();
    renderDoctors();
  });
  renderDoctors();
  // === BILLING ===
  let bills = JSON.parse(localStorage.getItem("bills")) || [];
  function renderBills() {
    const list = document.getElementById("billList");
    list.innerHTML = "";
    bills.forEach((b, i) => {
      const div = document.createElement("div");
      div.className = "card";
      div.innerHTML = `💳 <strong>${b.patient}</strong> - ₹${b.total}<br>
        <button class="download-btn" onclick="downloadPDF(bills[${i}])">⬇️ Download PDF</button>`;
      list.appendChild(div);
    });
  }
  document.getElementById("calcBtn").addEventListener("click", () => {
    const days = +document.getElementById("bdays").value || 0;
    const doc = +document.getElementById("bdoctor").value || 0;
    const meal = +document.getElementById("bmeal").value || 0;
    const ward = +document.getElementById("bward").value || 0;
    const med = +document.getElementById("bmedicine").value || 0;
    document.getElementById("btotal").value = (days * ward + doc + meal + med).toFixed(2);
  });
  document.getElementById("billForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const obj = {
      patient: document.getElementById("bpatient").value,
      days: document.getElementById("bdays").value,
      doctor: document.getElementById("bdoctor").value,
      meal: document.getElementById("bmeal").value,
      ward: document.getElementById("bward").value,
      medicine: document.getElementById("bmedicine").value,
      total: document.getElementById("btotal").value,
    };
    bills.push(obj);
    localStorage.setItem("bills", JSON.stringify(bills));
    e.target.reset();
    renderBills();
  });
  // expose downloadPDF to global scope because renderBills uses inline onclick
  window.downloadPDF = function (b) {
    if (!jsPDF) {
      alert("PDF library not loaded.");
      return;
    }
    const pdf = new jsPDF();
    pdf.text("🏥 Hospital Bill Receipt", 70, 20);
    pdf.text(`Patient Name: ${b.patient}`, 20, 40);
    pdf.text(`Days Stayed: ${b.days}`, 20, 50);
    pdf.text(`Doctor Fee: ₹${b.doctor}`, 20, 60);
    pdf.text(`Meal Charges: ₹${b.meal}`, 20, 70);
    pdf.text(`Ward Charges: ₹${b.ward}`, 20, 80);
    pdf.text(`Medicine Charges: ₹${b.medicine}`, 20, 90);
    pdf.text(`TOTAL: ₹${b.total}`, 20, 110);
    pdf.save(`Bill_${b.patient}.pdf`);
  };
  renderBills();
  // === WARD MANAGEMENT (SYNC) ===
  let wardPatients = JSON.parse(localStorage.getItem("wardPatients")) || [];
  const totalBeds = 10;
  function updateWardStatus() {
    document.getElementById("availableBeds").textContent = totalBeds - wardPatients.length;
    document.getElementById("occupiedBeds").textContent = wardPatients.length;
  }
  function renderWard() {
    const list = document.getElementById("wardList");
    list.innerHTML = "";
    wardPatients.forEach((p) => {
      const div = document.createElement("div");
      div.className = "card";
      div.innerHTML = `🛏️ ${p}`;
      list.appendChild(div);
    });
    updateWardStatus();
  }

  function admitWardPatient() {
    const name = document.getElementById("wpname").value.trim();
    if (!name) return alert("Enter patient name!");
    if (wardPatients.includes(name)) return alert("Patient already admitted!");
    if (wardPatients.length >= totalBeds) return alert("No available beds!");
    wardPatients.push(name);
    localStorage.setItem("wardPatients", JSON.stringify(wardPatients));
    document.getElementById("wpname").value = "";
    renderWard();
  }

  function dischargeWardPatient() {
    const name = document.getElementById("wpname").value.trim();
    if (!name) return alert("Enter patient name!");
    const idx = wardPatients.indexOf(name);
    if (idx == -1) return alert("Patient not found!");
    wardPatients.splice(idx, 1);
    localStorage.setItem("wardPatients", JSON.stringify(wardPatients));
    document.getElementById("wpname").value = "";
    renderWard();
  }

  // wire admit/discharge buttons
  document.getElementById("admitBtn").addEventListener("click", admitWardPatient);
  document.getElementById("dischargeBtn").addEventListener("click", dischargeWardPatient);

  renderWard();
});
