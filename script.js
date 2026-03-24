/* ================================================================
   CPIL Transport Rate Contract Generator — script.js
   ================================================================ */

/* ----------------------------------------------------------------
   ADD ROW — works for any tbody by id, auto-increments escalation
---------------------------------------------------------------- */
function addRow(tbodyId) {
  const tbody = document.getElementById(tbodyId);
  const rowNum = tbody.querySelectorAll('tr').length + 1;

  const tr = document.createElement('tr');
  tr.innerHTML = `
    <td class="c">${rowNum}</td>
    <td><input type="text" class="ti" placeholder="Name"/></td>
    <td><input type="text" class="ti" placeholder="Contact No."/></td>
    <td><input type="text" class="ti" placeholder="Designation/Role"/></td>
    <td><input type="text" class="ti" placeholder="Mail ID"/></td>
  `;
  tbody.appendChild(tr);
}

/* Keep old name as alias for any cached references */
function addTransporterRow() { addRow('transporter-tbody'); }

/* ----------------------------------------------------------------
   PDF GENERATION
---------------------------------------------------------------- */
function generatePDF() {
  const doc = document.getElementById('contract-document');

  // 1. Snapshot all inputs → replace with <span> for clean PDF render
  const inputs = Array.from(doc.querySelectorAll('input[type="text"]'));
  inputs.forEach(input => {
    const span = document.createElement('span');
    span.textContent   = input.value || '';
    span.className     = input.className;
    span.dataset.restore = 'true';
    if (input.style.cssText) span.style.cssText = input.style.cssText;
    input.parentNode.replaceChild(span, input);
  });

  // 2. Hide toolbar / add-row buttons
  document.querySelectorAll('.no-print').forEach(el => el.style.display = 'none');

  // 3. html2pdf options
  const opt = {
    margin:      0,
    filename:    'CPIL_Transport_Rate_Contract.pdf',
    image:       { type: 'jpeg', quality: 0.98 },
    html2canvas: {
      scale:           2,
      useCORS:         true,
      letterRendering: true,
      scrollY:         0,
      backgroundColor: '#ffffff'
    },
    jsPDF: {
      unit:        'px',
      format:      [794, 1123],
      orientation: 'portrait',
      hotfixes:    ['px_scaling']
    },
    pagebreak: { mode: ['css', 'legacy'], before: '.page' }
  };

  html2pdf()
    .set(opt)
    .from(doc)
    .save()
    .then(() => restore(inputs))
    .catch(err => {
      console.error('PDF error:', err);
      restore(inputs);
      alert('PDF generation failed. Please try again.');
    })
    .finally(() => {
      document.querySelectorAll('.no-print').forEach(el => el.style.display = '');
    });
}

/* Restore inputs after PDF is generated */
function restore(inputs) {
  const spans = document.querySelectorAll('[data-restore="true"]');
  spans.forEach((span, i) => {
    const inp = inputs[i];
    if (!inp) return;
    span.parentNode.replaceChild(inp, span);
  });
}

/* ----------------------------------------------------------------
   RESET FORM
---------------------------------------------------------------- */
function resetForm() {
  if (!confirm('Reset all fields to their default values?')) return;

  setValue('transporter-name',    'OM SAI RAM');
  setValue('transporter-address', '18/3A, DALIM TALA LANE, GOABAGAN, KOLKATA - 700006');
  setValue('validity-start',      '01/09/2024');
  setValue('validity-end',        '28/02/2025');
  setValue('accepted-by-name',    'OM SAI RAM');

  // Transporter table — rebuild rows
  document.getElementById('transporter-tbody').innerHTML = `
    <tr>
      <td class="c">1</td>
      <td><input type="text" class="ti" value="Rajat Ahuja" placeholder="Name"/></td>
      <td><input type="text" class="ti" value="9830330091" placeholder="Contact No."/></td>
      <td><input type="text" class="ti" value="Management" placeholder="Designation"/></td>
      <td><input type="text" class="ti" value="ahujagroup13@gmail.com" placeholder="Mail ID"/></td>
    </tr>
    <tr>
      <td class="c">2</td>
      <td><input type="text" class="ti" value="Dharmender Kumar Ahuja" placeholder="Name"/></td>
      <td><input type="text" class="ti" value="8981022002" placeholder="Contact No."/></td>
      <td><input type="text" class="ti" value="Management" placeholder="Designation"/></td>
      <td><input type="text" class="ti" value="ahujagroup13@gmail.com" placeholder="Mail ID"/></td>
    </tr>
    <tr>
      <td class="c">3</td>
      <td><input type="text" class="ti" value="Sachn Ahuja" placeholder="Name"/></td>
      <td><input type="text" class="ti" value="9831209995" placeholder="Contact No."/></td>
      <td><input type="text" class="ti" value="Proprieter" placeholder="Designation"/></td>
      <td><input type="text" class="ti" value="omsairam.logistics13@gmail.com" placeholder="Mail ID"/></td>
    </tr>`;

  // CPIL table defaults
  const cpilDefaults = [
    ['Anujit Mukherjee',  'Mobile: 8116424767',         'Deputy Manager',     'anujit.mukherjee@centuryply.com'],
    ['Suprovat Banerjee', 'Mobile: 9874401018',          'Manager',            'suprovat.banerjee@centuryply.com'],
    ['Anirban Sanyal',    'Landline: 033 – 30910530',    'Sr. GM SCM & NL',    'anirban.sanyal@centuryply.com'],
    ['Rajesh Agarwal',    'Landline: 033 – 30415135',    'Director',           'suggestion@centuryply.com'],
  ];
  const cpilRows = document.querySelectorAll('#cpil-tbody tr');
  cpilRows.forEach((row, i) => {
    if (!cpilDefaults[i]) return;
    const cells = row.querySelectorAll('input');
    cells.forEach((inp, j) => { inp.value = cpilDefaults[i][j] || ''; });
  });

  // Liaison table defaults
  const liaisonRows = document.querySelectorAll('#liaison-tbody tr');
  liaisonRows.forEach((row) => {
    const cells = row.querySelectorAll('input');
    const defaults = ['Asit Roy chowdhury', '8777608752', 'Insurance Consultant', 'asit.roychowdhury@centuryply.com'];
    cells.forEach((inp, j) => { inp.value = defaults[j] || ''; });
  });

  // Signature inputs (all pages)
  const sigDefaults = [
    'Anujit Mukherjee',      '(Dy. Manager Logistics)',
    'Suprovat Banerjee',     '(Manager Logistics)',
    'Anirban Sanyal',        '(Sr.GM – SCM & NL)',
    'Rajesh Agarwal',        '(Director)',
  ];
  const sigInputs = document.querySelectorAll('.sig-input');
  sigInputs.forEach((inp, i) => {
    inp.value = sigDefaults[i % sigDefaults.length] || '';
  });

  alert('Form has been reset to default values.');
}

function setValue(id, val) {
  const el = document.getElementById(id);
  if (el) el.value = val;
}

/* ----------------------------------------------------------------
   AUTO-SYNC transporter name → "Accepted By" field
---------------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {
  const src  = document.getElementById('transporter-name');
  const dest = document.getElementById('accepted-by-name');
  if (src && dest) {
    src.addEventListener('input', () => { dest.value = src.value; });
  }
});
