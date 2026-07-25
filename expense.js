        let transactions = JSON.parse(localStorage.getItem('transactions')) || [];
let chartInstance = null;


const transactionForm = document.getElementById('transactionForm');
const descriptionInput = document.getElementById('description');
const amountInput = document.getElementById('amount');
const typeInput = document.getElementById('type');
const categoryInput = document.getElementById('category');
const dateInput = document.getElementById('date');


const totalIncomeEl = document.getElementById('totalIncome');
const totalExpenseEl = document.getElementById('totalExpense');
const currentBalanceEl = document.getElementById('currentBalance');
const transactionListEl = document.getElementById('transactionList');
const transactionCountEl = document.getElementById('transactionCount');
const tipContainerEl = document.getElementById('tipContainer');


// Set default date input to today
dateInput.value = new Date().toISOString().split('T')[0];


// Format numbers as INR currency (e.g. ₹10,000.00)
const formatINR = (amount) => {
    return '₹' + amount.toLocaleString('en-IN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
};


const saveToLocalStorage = () => {
    localStorage.setItem('transactions', JSON.stringify(transactions));
};


const calculateTotals = () => {
    const income = transactions
        .filter(t => t.type === 'Income')
        .reduce((sum, t) => sum + parseFloat(t.amount), 0);


    const expense = transactions
        .filter(t => t.type === 'Expense')
        .reduce((sum, t) => sum + parseFloat(t.amount), 0);


    const balance = income - expense;


    totalIncomeEl.textContent = formatINR(income);
    totalExpenseEl.textContent = formatINR(expense);
    currentBalanceEl.textContent = formatINR(balance);
};


const renderTable = () => {
    transactionListEl.innerHTML = ''; // Clear existing table rows


    if (transactions.length === 0) {
        transactionListEl.innerHTML = `
            <tr>
                <td colspan="6" class="text-center text-muted py-4">No transactions found. Add your first spending or income above!</td>
            </tr>`;
        transactionCountEl.textContent = '0 items';
        return;
    }


    transactions.forEach((item) => {
        const row = document.createElement('tr');
        const isExpense = item.type === 'Expense';


        row.innerHTML = `
            <td>${item.date}</td>
            <td class="fw-semibold">${item.description}</td>
            <td><span class="badge bg-light text-dark border">${item.category}</span></td>
            <td>
                <span class="badge ${isExpense ? 'bg-danger' : 'bg-success'}">
                    ${item.type}
                </span>
            </td>
            <td class="${isExpense ? 'text-danger' : 'text-success'} fw-bold">
                ${isExpense ? '-' : '+'}${formatINR(parseFloat(item.amount))}
            </td>
            <td class="text-end">
                <button class="btn btn-sm btn-outline-danger" onclick="deleteTransaction('${item.id}')">
                    Delete
                </button>
            </td>
        `;
        transactionListEl.appendChild(row);
    });


    transactionCountEl.textContent = `${transactions.length} items`;
};


const updateChart = () => {
    const ctx = document.getElementById('expenseChart').getContext('2d');
    const expensesOnly = transactions.filter(t => t.type === 'Expense');


    const categoryTotals = expensesOnly.reduce((acc, t) => {
        acc[t.category] = (acc[t.category] || 0) + parseFloat(t.amount);
        return acc;
    }, {});


    const labels = Object.keys(categoryTotals);
    const data = Object.values(categoryTotals);


    if (chartInstance) {
        chartInstance.destroy();
    }


    chartInstance = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: labels.length ? labels : ['No Expense Data'],
            datasets: [{
                data: data.length ? data : [1],
                backgroundColor: labels.length ? [
                    '#ff6384', '#36a2eb', '#cc65fe', 
                    '#ffce56', '#4bc0c0', '#9966ff', '#c9cbcf'
                ] : ['#e0e0e0']
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        }
    });
};


transactionForm.addEventListener('submit', (e) => {
    e.preventDefault();


    if (!descriptionInput.value.trim() || amountInput.value <= 0) {
        alert('Please fill out all fields with valid data.');
        return;
    }


    const newTransaction = {
        id: Date.now().toString(),
        description: descriptionInput.value.trim(),
        amount: parseFloat(amountInput.value),
        type: typeInput.value,
        category: categoryInput.value,
        date: dateInput.value
    };


    transactions.unshift(newTransaction);


    saveToLocalStorage();
    refreshUI();


    transactionForm.reset();
    dateInput.value = new Date().toISOString().split('T')[0];
});


const deleteTransaction = (id) => {
    transactions = transactions.filter(t => t.id !== id);
    saveToLocalStorage();
    refreshUI();
};


const fetchFinancialTip = async () => {
    try {
        const response = await fetch('https://api.adviceslip.com/advice');
        if (!response.ok) throw new Error('Network response was not ok');
        
        const data = await response.json();
        tipContainerEl.innerHTML = `💡 <strong>Daily Tip:</strong> "${data.slip.advice}"`;
    } catch (error) {
        tipContainerEl.innerHTML = `💡 <strong>Financial Tip:</strong> Building an emergency fund equal to 6 months of expenses is key to long-term safety!`;
    }
};


const refreshUI = () => {
    calculateTotals();
    renderTable();
    updateChart();
};


// Initial App Launch
const init = () => {
    refreshUI();
    fetchFinancialTip();
};


document.addEventListener('DOMContentLoaded', init);