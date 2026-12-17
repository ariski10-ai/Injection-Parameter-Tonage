// Database properti material plastik (Cavity Pressure dalam kgf/cm² & Specific Gravity)
const materialData = {
  PP:  { pressure: 350, sg: 0.91 },
  PE:  { pressure: 350, sg: 0.95 },
  ABS: { pressure: 450, sg: 1.05 },
  PS:  { pressure: 400, sg: 1.05 },
  POM: { pressure: 600, sg: 1.41 },
  PA6: { pressure: 650, sg: 1.14 },
  PC:  { pressure: 700, sg: 1.20 }
};

// Mengambil elemen DOM
const form = document.getElementById('calc-form');

form.addEventListener('submit', function(event) {
  event.preventDefault(); // Mencegah halaman reload saat tombol diklik

  // 1. Ambil nilai input dari user
  const materialKey = document.getElementById('material').value;
  const partArea = parseFloat(document.getElementById('projected-area').value);
  const runnerArea = parseFloat(document.getElementById('runner-area').value) || 0;
  const cavities = parseInt(document.getElementById('cavities').value);
  const safetyFactor = parseFloat(document.getElementById('safety-factor').value);

  const partWeight = parseFloat(document.getElementById('part-weight').value);
  const runnerWeight = parseFloat(document.getElementById('runner-weight').value) || 0;
  const maxShotPS = parseFloat(document.getElementById('max-shot').value);

  // 2. Ambil konstanta material terpilih
  const selectedMaterial = materialData[materialKey];
  const cavityPressure = selectedMaterial.pressure;
  const sgMaterial = selectedMaterial.sg;
  const sgPS = 1.05; // Standar kalibrasi kapasitas barrel mesin (Polystyrene)

  // 3. Kalkulasi Clamping Force (Tonnage)
  const totalArea = (partArea * cavities) + runnerArea;
  const rawTonnage = (totalArea * cavityPressure) / 1000; // Konversi kgf ke Ton
  const recommendedTonnage = rawTonnage * (1 + (safetyFactor / 100));

  // 4. Kalkulasi Shot Weight & Utilisasi Barrel
  const totalShotWeight = (partWeight * cavities) + runnerWeight;
  // Koreksi kapasitas barrel mesin berdasarkan rasio Specific Gravity (SG)
  const actualMachineMaxShot = maxShotPS * (sgMaterial / sgPS);
  const barrelUsagePercent = (totalShotWeight / actualMachineMaxShot) * 100;

  // 5. Tampilkan hasil ke layar (DOM)
  document.getElementById('res-area').textContent = `${totalArea.toFixed(2)} cm²`;
  document.getElementById('res-tonnage').textContent = `${Math.ceil(recommendedTonnage)} Ton`;
  document.getElementById('res-raw-tonnage').textContent = `Tanpa safety factor: ${rawTonnage.toFixed(1)} Ton`;
  document.getElementById('res-shot-weight').textContent = `${totalShotWeight.toFixed(2)} gram`;
  document.getElementById('res-barrel-usage').textContent = `${barrelUsagePercent.toFixed(1)}%`;

  // 6. Evaluasi batas aman kapasitas barrel (Aturan praktis: 20% - 80%)
  const statusEl = document.getElementById('barrel-status');
  statusEl.className = 'status-badge'; // Reset class

  if (barrelUsagePercent < 20) {
    statusEl.textContent = 'Peringatan: Shot terlalu kecil (<20%). Risiko degradasi material (residence time lama).';
    statusEl.classList.add('status-warn');
  } else if (barrelUsagePercent > 80) {
    statusEl.textContent = 'Bahaya: Shot melebihi 80% kapasitas barrel! Risiko short shot & cushion tidak stabil.';
    statusEl.classList.add('status-danger');
  } else {
    statusEl.textContent = 'Ideal: Kapasitas barrel berada di rentang aman (20% - 80%).';
    statusEl.classList.add('status-ok');
  }
  
});
