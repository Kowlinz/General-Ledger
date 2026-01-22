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
   INITIALIZATION & DATE HANDLING
   ========================================= */

// Sets the date inputs to the current day on page load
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

// Resets all filters, clears selections, and hides the ledger table
function resetDates() {
    setDatesToToday();
    const checkbox = document.querySelector('.custom-checkbox');
    if (checkbox) checkbox.checked = false;

    const selectedBox = document.getElementById('selectedStateBox');
    const emptyBox = document.getElementById('emptyStateBox');
    if (selectedBox) selectedBox.style.display = 'none';
    if (emptyBox) emptyBox.style.display = 'flex';

    const header = document.querySelector('.ledger-table-header');
    const body = document.querySelector('.ledger-body');

    if (header) header.style.display = 'none';
    if (body) {
        body.style.display = 'none';
        body.innerHTML = '';
    }
}

window.addEventListener('DOMContentLoaded', () => {
    setDatesToToday();
    renderAccounts(accountsData);
});

/* =========================================
   ACCOUNT SELECTION & MODAL
   ========================================= */

// Renders the list of accounts with visual hierarchy (padding and dashes)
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

// Filters the account list based on the search input
function filterAccounts() {
    const input = document.getElementById('accountSearchInput');
    const filter = input.value.toLowerCase();
    
    const filteredData = accountsData.filter(acc => {
        return acc.name.toLowerCase().includes(filter) || 
               acc.path.toLowerCase().includes(filter);
    });

    renderAccounts(filteredData);
}

// Updates the UI with the selected account and assigns the correct icon
function selectAccount(account) {
    document.getElementById('displayAccountName').textContent = account.name;
    document.getElementById('displayAccountPath').textContent = account.path;

    const iconTag = document.getElementById('selectedAccountIconTag');
    const path = account.path.toLowerCase();

    if (path.startsWith('asset')) {
        iconTag.className = 'fa-solid fa-wallet'; 
    } else if (path.startsWith('liability') || path.startsWith('liabilities')) {
        iconTag.className = 'fa-solid fa-file-invoice-dollar';
    } else if (path.startsWith('capital') || path.startsWith('equity')) {
        iconTag.className = 'fa-solid fa-building-columns';
    } else if (path.startsWith('income') || path.startsWith('revenue')) {
        iconTag.className = 'fa-solid fa-money-bill-trend-up';
    } else if (path.startsWith('expense')) {
        iconTag.className = 'fa-solid fa-receipt';
    } else {
        iconTag.className = 'fa-solid fa-folder-open';
    }

    document.getElementById('emptyStateBox').style.display = 'none';
    document.getElementById('selectedStateBox').style.display = 'flex';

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

// Handles clicking outside modals to close them
window.addEventListener('click', (event) => {
    const accountModal = document.getElementById('accountModal');
    const warningModal = document.getElementById('warningModal');
    
    if (event.target === accountModal) closeAccountModal();
    if (event.target === warningModal) closeWarningModal();
});

/* =========================================
   LEDGER DATA & TABLE RENDERING
   ========================================= */

// Returns dummy data for the ledger table
function getDummyLedgerData() {
    return [
        { date: '2026-01-01', desc: 'Beginning Balance', beginning: 0, debit: 0, credit: 0, ending: 50000.00 },
        { date: '2026-01-05', desc: 'Accounts Payable - Inv #1001', beginning: 50000.00, debit: 0, credit: 2500.00, ending: 47500.00 },
        { date: '2026-01-08', desc: 'Service Revenue - Client A', beginning: 47500.00, debit: 15000.00, credit: 0, ending: 62500.00 },
        { date: '2026-01-12', desc: 'Office Supplies Expense', beginning: 62500.00, debit: 0, credit: 450.75, ending: 62049.25 },
        { date: '2026-01-15', desc: 'Bank Transfer - Withdrawal', beginning: 62049.25, debit: 0, credit: 5000.00, ending: 57049.25 },
        { date: '2026-01-20', desc: 'Consulting Fee - Project X', beginning: 57049.25, debit: 8500.00, credit: 0, ending: 65549.25 },
        { date: '2026-01-21', desc: 'Utility Bill Payment', beginning: 65549.25, debit: 0, credit: 1200.00, ending: 64349.25 }
    ];
}

// Formats numbers as currency strings
function formatCurrency(num) {
    if (num === 0) return '-'; 
    return num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

// Validates selection, reveals the table, and populates it with data
function applyLedgerFilter() {
    const selectedBox = document.getElementById('selectedStateBox');
    const isAccountSelected = selectedBox && selectedBox.style.display !== 'none';

    if (!isAccountSelected) {
        const modal = document.getElementById('warningModal');
        if (modal) modal.style.display = 'flex';
        return;
    }

    const header = document.querySelector('.ledger-table-header');
    const body = document.querySelector('.ledger-body');

    if (header) header.style.display = 'grid';
    if (body) {
        body.style.display = 'block';
        body.style.paddingTop = '0';
        body.innerHTML = '';
    }

    const data = getDummyLedgerData();

    data.forEach((row, index) => {
        const rowDiv = document.createElement('div');
        rowDiv.className = 'ledger-row';
        rowDiv.id = `row-${index}`;

        rowDiv.innerHTML = `
            <div class="cell-date">
                <span class="mobile-label">Date:</span>${row.date}
            </div>
            
            <div class="cell-desc">
                <span class="mobile-label" style="margin-bottom:5px;">Description:</span>
                <div class="desc-content-wrapper">
                    <span class="desc-text-display" id="text-${index}">${row.desc}</span>
                    <input type="text" class="desc-edit-input" id="input-${index}" value="${row.desc}" 
                           onblur="saveEdit(${index})" onkeydown="handleEnter(event, ${index})">
                </div>
                <i class="fa-regular fa-pen-to-square action-icon" onclick="enableEdit(${index})"></i>
            </div>

            <div class="cell-num"><span class="mobile-label">Beginning:</span>${formatCurrency(row.beginning)}</div>
            <div class="cell-num num-positive"><span class="mobile-label">Debit:</span>${formatCurrency(row.debit)}</div>
            <div class="cell-num num-negative"><span class="mobile-label">Credit:</span>${formatCurrency(row.credit)}</div>
            <div class="cell-num" style="font-weight:700;"><span class="mobile-label">Ending:</span>${formatCurrency(row.ending)}</div>
        `;
        body.appendChild(rowDiv);
    });
}

/* =========================================
   ROW EDITING FUNCTIONS
   ========================================= */

// Switches a row description from text view to input view
function enableEdit(index) {
    const textSpan = document.getElementById(`text-${index}`);
    const inputBox = document.getElementById(`input-${index}`);
    
    if (textSpan && inputBox) {
        textSpan.style.display = 'none';
        inputBox.style.display = 'block';
        inputBox.focus();
    }
}

// Saves the input value back to the text view
function saveEdit(index) {
    const textSpan = document.getElementById(`text-${index}`);
    const inputBox = document.getElementById(`input-${index}`);
    
    if (textSpan && inputBox) {
        textSpan.textContent = inputBox.value;
        textSpan.style.display = 'block';
        inputBox.style.display = 'none';
    }
}

// Handles the Enter key to save changes
function handleEnter(event, index) {
    if (event.key === 'Enter') {
        saveEdit(index);
    }
}

/* =========================================
   REPORTS SIDEBAR
   ========================================= */

// Opens the reports sidebar and overlay
function openReportsSidebar() {
    const sidebar = document.getElementById('reportsSidebar');
    if (sidebar) sidebar.classList.add('active');

    const overlay = document.getElementById('sidebarOverlay');
    if (overlay) {
        overlay.style.display = 'block';
        setTimeout(() => overlay.classList.add('active'), 10);
    }
}

// Closes the reports sidebar and overlay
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