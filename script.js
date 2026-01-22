/* =========================================
   DATA SOURCE
   ========================================= */

const accountsData = [
    // ASSETS
    { name: 'Asset', path: 'Asset', level: 0 },
    { name: 'Cash On Hand', path: 'Asset > Cash on Hand', level: 1 },
    { name: 'Checks & Other Cash Items (COCI)', path: 'Asset > Checks & Other Cash Items (COCI)', level: 1 },
    { name: 'Cash In Bank', path: 'Asset > Cash In Bank', level: 1 },
    { name: 'Philippine National Bank (PNB)', path: 'Asset > Cash In Bank > Philippine National Bank (PNB)', level: 2 },
    { name: 'PNB Corporate SA #1234 5678 9', path: 'Asset > Cash In Bank > Philippine National Bank (PNB) > PNB Corporate SA #1234 5678 9', level: 3 },
    { name: 'Branch PNB Corporate SA #9876 5432 1', path: 'Asset > Cash In Bank > Philippine National Bank (PNB) > Branch PNB Corporate SA #9876 5432 1', level: 3 },

    // LIABILITY
    { name: 'Liability', path: 'Liability', level: 0 },
    { name: 'Accounts Payable', path: 'Liability > Accounts Payable', level: 1 },
    { name: 'Accounts Payable - BIR and City Tax', path: 'Liability > Accounts Payable > AP - Payable to SEC', level: 2 },
    { name: 'Withholding Tax Payable – Expanded', path: 'Liability > Accounts Payable > AP - Payable to SEC > Withholding Tax Payable – Expanded', level: 3 },
    { name: 'Provision for Income Tax | Income Tax Payable - 1702Q', path: 'Liability > Accounts Payable > AP - Payable to SEC > Provision for Income Tax | Income Tax Payable - 1702Q', level: 3 },

    // CAPITAL
    { name: 'Capital', path: 'Capital', level: 0 },
    { name: 'Paid in Capital', path: 'Capital > Paid in Capital', level: 1 },
    { name: 'Paid-In Capital Stock', path: 'Capital > Paid in Capital > Paid-In Capital Stock', level: 2 },
    { name: 'Paid in Capital CEO', path: 'Capital > Paid in Capital > Paid-In Capital Stock > Paid in Capital CEO', level: 3 },

    // INCOME
    { name: 'Income', path: 'Income', level: 0 },
    { name: 'Sales and Receivables', path: 'Income > Sales and Receivables', level: 1 },
    { name: 'Service Income', path: 'Income > Sales and Receivables', level: 2 },
    { name: 'Interest Income', path: 'Income > Interest Income', level: 1 },

    // EXPENSE
    { name: 'Expense', path: 'Expense', level: 0 },
    { name: 'Operating Expenses', path: 'Expense > Operating Expenses', level: 1 },
    { name: 'Employee Benefits and Compensation', path: 'Expense > Operating Expenses > Compensation and fringe benefits', level: 2 },
    { name: 'Salaries and Wages', path: 'Expense > Operating Expenses > Compensation and fringe benefits > Salaries and Wages', level: 3 },
    { name: 'Salaries and Wages - Regular', path: 'Expense > Operating Expenses > Compensation and fringe benefits > Salaries and Wages > Salaries and Wages - Regular', level: 4 }
];

/* =========================================
   STATE MANAGEMENT
   ========================================= */
let currentSelectedAccount = null;

/* =========================================
   INITIALIZATION & DATE HANDLING
   ========================================= */

function setDatesToToday() {
    const today = new Date();
    const formattedDate = today.toISOString().split('T')[0];

    const dateFrom = document.getElementById('dateFrom');
    const dateTo = document.getElementById('dateTo');

    if(dateFrom && dateTo) {
        dateFrom.value = formattedDate;
        dateTo.value = formattedDate;
    }
}

function resetDates() {
    setDatesToToday();
    const checkbox = document.querySelector('#zeroBalanceCheck');
    if (checkbox) checkbox.checked = false;

    currentSelectedAccount = null;

    // Switch View Back
    document.getElementById('accountSelectorEmpty').style.display = 'flex';
    document.getElementById('accountSelectorSelected').style.display = 'none';

    // Hide Results
    document.getElementById('ledgerResultsArea').style.display = 'none';
    
    // Show Helper Message
    const msg = document.getElementById('initialInstructionMsg');
    if(msg) msg.style.display = 'flex';

    // Clear Table Data
    const body = document.querySelector('.ledger-body');
    if (body) body.innerHTML = '';
}

window.addEventListener('DOMContentLoaded', () => {
    setDatesToToday();
    renderAccounts(accountsData);
});

/* =========================================
   ACCOUNT SELECTION & MODAL
   ========================================= */

function renderAccounts(accounts) {
    const container = document.getElementById('accountListContainer');
    const countLabel = document.getElementById('accountCountLabel');
    
    container.innerHTML = '';
    
    if (countLabel) {
        countLabel.innerHTML = `<i class="fa-solid fa-list-ul"></i> Found ${accounts.length} account(s)`;
    }

    if (accounts.length === 0) {
        container.innerHTML = '<div style="padding:30px; text-align:center; color:#999;">No accounts found.</div>';
        return;
    }

    accounts.forEach(acc => {
        const item = document.createElement('div');
        item.className = 'account-item';
        
        const indentStep = 30; 
        const totalPadding = 20 + (acc.level * indentStep);
        item.style.paddingLeft = totalPadding + 'px';

        let dashHTML = '';
        if (acc.level >= 2) {
            dashHTML = '<span class="tree-dash"></span>';
        }

        item.onclick = function() {
            selectAccount(acc);
        };

        item.innerHTML = `
            ${dashHTML}
            <div class="account-info">
                <div class="acc-name">${acc.name}</div>
                <div class="acc-path">${acc.path}</div>
            </div>
        `;
        
        container.appendChild(item);
    });
}

function filterAccounts() {
    const input = document.getElementById('accountSearchInput');
    const filter = input.value.toLowerCase();
    
    const filteredData = accountsData.filter(acc => {
        return acc.name.toLowerCase().includes(filter) || 
               acc.path.toLowerCase().includes(filter);
    });

    renderAccounts(filteredData);
}

function selectAccount(account) {
    // Save to Global
    currentSelectedAccount = account;

    // Update Text in "Filled State"
    document.getElementById('selectedName').textContent = account.name;
    document.getElementById('selectedPath').textContent = account.path;

    // Update Icon
    const iconTag = document.getElementById('selectedIcon');
    const path = account.path.toLowerCase();
    iconTag.className = 'fa-solid'; 
    if (path.startsWith('asset')) iconTag.classList.add('fa-wallet');
    else if (path.startsWith('liability')) iconTag.classList.add('fa-file-invoice-dollar');
    else if (path.startsWith('capital')) iconTag.classList.add('fa-building-columns');
    else if (path.startsWith('income')) iconTag.classList.add('fa-money-bill-trend-up');
    else if (path.startsWith('expense')) iconTag.classList.add('fa-receipt');
    else iconTag.classList.add('fa-folder-open');

    // SWITCH VIEW: Hide "Empty Selector", Show "Filled Selector"
    document.getElementById('accountSelectorEmpty').style.display = 'none';
    document.getElementById('accountSelectorSelected').style.display = 'flex';

    // Close Modal
    closeAccountModal();
}

function openAccountModal() {
    const modal = document.getElementById('accountModal');
    if (modal) modal.style.display = 'flex';
}

function closeAccountModal() {
    const modal = document.getElementById('accountModal');
    if (modal) modal.style.display = 'none';
}

function closeWarningModal() {
    const modal = document.getElementById('warningModal');
    if (modal) modal.style.display = 'none';
}

window.addEventListener('click', (event) => {
    const accountModal = document.getElementById('accountModal');
    const warningModal = document.getElementById('warningModal');
    
    if (event.target === accountModal) closeAccountModal();
    if (event.target === warningModal) closeWarningModal();
});

/* =========================================
   LEDGER DATA & TABLE RENDERING
   ========================================= */

// UPDATED: Added dates outside the 1-15 range for testing
function getDummyLedgerData(account) {
    if (!account) return [];

    const path = account.path.toLowerCase();

    // 1. ASSETS
    if (path.startsWith('asset')) {
        return [
            { date: '2026-01-01', desc: 'Beginning Balance', beginning: 50000.00, debit: 0, credit: 0, ending: 50000.00 },
            { date: '2026-01-08', desc: 'Service Revenue Collection', beginning: 50000.00, debit: 15000.00, credit: 0, ending: 65000.00 },
            { date: '2026-01-15', desc: 'Payment for Supplies', beginning: 65000.00, debit: 0, credit: 2000.00, ending: 63000.00 },
            // This should disappear if filtering 1-15
            { date: '2026-01-20', desc: 'Late Month Withdrawal', beginning: 63000.00, debit: 0, credit: 5000.00, ending: 58000.00 }
        ];
    }
    
    // 2. LIABILITY
    else if (path.startsWith('liability')) {
        return [
            { date: '2026-01-01', desc: 'Beginning Balance', beginning: 0.00, debit: 0, credit: 0, ending: 0.00 },
            { date: '2026-01-05', desc: 'Bill Received - Vendor ABC', beginning: 0.00, debit: 0, credit: 12500.00, ending: 12500.00 },
            // This should disappear if filtering 1-15
            { date: '2026-01-20', desc: 'Partial Payment to Vendor', beginning: 12500.00, debit: 5000.00, credit: 0, ending: 7500.00 }
        ];
    }

    // 3. CAPITAL
    else if (path.startsWith('capital') || path.startsWith('equity')) {
        return [
            { date: '2026-01-01', desc: 'Beginning Balance', beginning: 100000.00, debit: 0, credit: 0, ending: 100000.00 },
            { date: '2026-01-02', desc: 'Additional Investment', beginning: 100000.00, debit: 0, credit: 50000.00, ending: 150000.00 }
        ];
    }

    // 4. INCOME
    else if (path.startsWith('income') || path.startsWith('revenue')) {
        return [
            { date: '2026-01-01', desc: 'Beginning Balance', beginning: 0.00, debit: 0, credit: 0, ending: 0.00 },
            { date: '2026-01-10', desc: 'Consulting Services - Client X', beginning: 0.00, debit: 0, credit: 8500.00, ending: 8500.00 },
            // This should disappear if filtering 1-15
            { date: '2026-01-25', desc: 'Product Sales - Bulk Order', beginning: 8500.00, debit: 0, credit: 12000.00, ending: 20500.00 }
        ];
    }

    // 5. EXPENSE
    else if (path.startsWith('expense')) {
        return [
            { date: '2026-01-01', desc: 'Beginning Balance', beginning: 0.00, debit: 0, credit: 0, ending: 0.00 },
            { date: '2026-01-05', desc: 'Office Rent - Jan', beginning: 0.00, debit: 15000.00, credit: 0, ending: 15000.00 },
            { date: '2026-01-12', desc: 'Internet & Utilities', beginning: 15000.00, debit: 3500.00, credit: 0, ending: 18500.00 },
            // This should disappear if filtering 1-15
            { date: '2026-01-28', desc: 'Team Lunch', beginning: 18500.00, debit: 1200.00, credit: 0, ending: 19700.00 }
        ];
    }

    return [];
}

function formatCurrency(num) {
    if (num === 0) return '-'; 
    return num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

// UPDATED: Now filters by Date AND Zero Balance when "Apply" is clicked
function applyLedgerFilter() {
    // Check if account selected
    if (!currentSelectedAccount) {
        document.getElementById('warningModal').style.display = 'flex';
        return;
    }

    // Hide Helper Msg
    const msg = document.getElementById('initialInstructionMsg');
    if(msg) msg.style.display = 'none';

    // Show Results Wrapper
    const resultsArea = document.getElementById('ledgerResultsArea');
    if (resultsArea) resultsArea.style.display = 'flex';

    // Get Data & Filters
    const allData = getDummyLedgerData(currentSelectedAccount);
    const dateFromVal = document.getElementById('dateFrom').value;
    const dateToVal = document.getElementById('dateTo').value;
    const hideZeroBalance = document.getElementById('zeroBalanceCheck').checked;

    const filteredData = allData.filter(row => {
        // Zero Balance Check
        if (hideZeroBalance) {
            if (row.beginning === 0 && row.debit === 0 && row.credit === 0 && row.ending === 0) return false;
        }
        // Date Check
        if (!dateFromVal && !dateToVal) return true;
        const rowDate = new Date(row.date);
        const fromDate = dateFromVal ? new Date(dateFromVal) : new Date('1900-01-01');
        const toDate = dateToVal ? new Date(dateToVal) : new Date('2100-01-01');
        return rowDate >= fromDate && rowDate <= toDate;
    });

    const body = document.querySelector('.ledger-body');
    if (body) {
        // CLEAR PREVIOUS DATA - FIX #3
        body.innerHTML = '';
    }

    if (filteredData.length === 0) {
        body.innerHTML = '<div style="padding:40px; text-align:center; color:#999;">No records found matching criteria.</div>';
        return;
    }

    // Render
    filteredData.forEach((row, index) => {
        const rowDiv = document.createElement('div');
        rowDiv.className = 'ledger-row';
        rowDiv.id = `row-${index}`;
        rowDiv.innerHTML = `
            <div class="cell-date"><span class="mobile-label">Date:</span>${row.date}</div>
            <div class="cell-desc">
                <span class="mobile-label">Desc:</span>
                <div class="desc-content-wrapper">
                    <span class="desc-text-display" id="text-${index}">${row.desc}</span>
                    <input type="text" class="desc-edit-input" id="input-${index}" value="${row.desc}" 
                           onblur="saveEdit(${index})" onkeydown="handleEnter(event, ${index})">
                </div>
                <i class="fa-regular fa-pen-to-square action-icon" onclick="enableEdit(${index})"></i>
            </div>
            <div class="cell-num"><span class="mobile-label">Beg:</span>${formatCurrency(row.beginning)}</div>
            <div class="cell-num num-positive"><span class="mobile-label">Dr:</span>${formatCurrency(row.debit)}</div>
            <div class="cell-num num-negative"><span class="mobile-label">Cr:</span>${formatCurrency(row.credit)}</div>
            <div class="cell-num" style="font-weight:700;"><span class="mobile-label">End:</span>${formatCurrency(row.ending)}</div>
        `;
        body.appendChild(rowDiv);
    });
}

/* =========================================
   ROW EDITING FUNCTIONS
   ========================================= */

function enableEdit(index) {
    const textSpan = document.getElementById(`text-${index}`);
    const inputBox = document.getElementById(`input-${index}`);
    
    if (textSpan && inputBox) {
        textSpan.style.display = 'none';
        inputBox.style.display = 'block';
        inputBox.focus();
    }
}

function saveEdit(index) {
    const textSpan = document.getElementById(`text-${index}`);
    const inputBox = document.getElementById(`input-${index}`);
    
    if (textSpan && inputBox) {
        textSpan.textContent = inputBox.value;
        textSpan.style.display = 'block';
        inputBox.style.display = 'none';
    }
}

function handleEnter(event, index) {
    if (event.key === 'Enter') {
        saveEdit(index);
    }
}

/* =========================================
   REPORTS SIDEBAR
   ========================================= */

function openReportsSidebar() {
    const sidebar = document.getElementById('reportsSidebar');
    if (sidebar) sidebar.classList.add('active');

    const overlay = document.getElementById('sidebarOverlay');
    if (overlay) {
        overlay.style.display = 'block';
        setTimeout(() => overlay.classList.add('active'), 10);
    }
}

function closeReportsSidebar() {
    const sidebar = document.getElementById('reportsSidebar');
    if (sidebar) sidebar.classList.remove('active');

    const overlay = document.getElementById('sidebarOverlay');
    if (overlay) {
        overlay.classList.remove('active');
        setTimeout(() => {
            overlay.style.display = 'none';
        }, 300);
    }
}

window.addEventListener('click', (event) => {
    const accountModal = document.getElementById('accountModal');
    const warningModal = document.getElementById('warningModal');
    
    if (event.target === accountModal) closeAccountModal();
    if (event.target === warningModal) closeWarningModal();
});