document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const form = document.getElementById('moneyForm');
    const playerNameInput = document.getElementById('playerName');
    const rollCountInput = document.getElementById('rollCount');
    const rollValueInput = document.getElementById('rollValue');
    
    const tableContainer = document.querySelector('.table-container');
    const historyTableBody = document.getElementById('historyTableBody');
    const historyTableFoot = document.getElementById('historyTableFoot');
    const emptyState = document.getElementById('emptyState');
    const clearBtn = document.getElementById('clearBtn');

    // State
    let history = [];

    // Formatters
    const formatCurrency = (value) => {
        return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
    };

    const formatNumber = (value) => {
        return new Intl.NumberFormat('pt-BR').format(value);
    };

    // Load from LocalStorage
    const loadData = () => {
        const savedData = localStorage.getItem('mdnmec_money_roles');
        if (savedData) {
            try {
                history = JSON.parse(savedData);
            } catch (e) {
                console.error("Error parsing history data", e);
                history = [];
            }
        }
        renderTable();
    };

    // Save to LocalStorage
    const saveData = () => {
        localStorage.setItem('mdnmec_money_roles', JSON.stringify(history));
    };

    // Render Table
    const renderTable = () => {
        if (history.length === 0) {
            tableContainer.style.display = 'none';
            emptyState.style.display = 'flex';
            clearBtn.style.display = 'none';
            return;
        }

        tableContainer.style.display = 'block';
        emptyState.style.display = 'none';
        clearBtn.style.display = 'inline-block';

        historyTableBody.innerHTML = '';
        
        let totalRolls = 0;
        let totalValueWashed = 0;

        history.forEach((entry, index) => {
            const tr = document.createElement('tr');
            
            const totalEntryValue = entry.rollCount * entry.rollValue;
            totalRolls += entry.rollCount;
            totalValueWashed += totalEntryValue;

            tr.innerHTML = `
                <td><strong>${entry.playerName}</strong></td>
                <td class="text-right">${formatNumber(entry.rollCount)} x</td>
                <td class="text-right">${formatCurrency(entry.rollValue)}</td>
                <td class="text-right" style="color: var(--accent-green); font-weight: 600;">${formatCurrency(totalEntryValue)}</td>
                <td class="text-right">
                    <button class="delete-row-btn" data-index="${index}" title="Excluir">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <polyline points="3 6 5 6 21 6"></polyline>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                        </svg>
                    </button>
                </td>
            `;

            historyTableBody.appendChild(tr);
        });

        // Add Event Listeners for Delete Buttons
        const deleteButtons = document.querySelectorAll('.delete-row-btn');
        deleteButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = parseInt(e.currentTarget.getAttribute('data-index'));
                deleteEntry(index);
            });
        });

        // Render Footer
        historyTableFoot.innerHTML = `
            <tr>
                <td class="total-label">Subtotal Geral</td>
                <td class="text-right total-label" style="color: var(--text-primary); font-weight: 700;">${formatNumber(totalRolls)} x</td>
                <td></td>
                <td class="text-right total-value">${formatCurrency(totalValueWashed)}</td>
                <td></td>
            </tr>
        `;
    };

    // Add Entry
    const addEntry = (e) => {
        e.preventDefault();
        
        const playerName = playerNameInput.value.trim();
        const rollCount = parseInt(rollCountInput.value);
        const rollValue = parseFloat(rollValueInput.value);

        if (!playerName || isNaN(rollCount) || isNaN(rollValue) || rollCount <= 0 || rollValue <= 0) {
            alert('Por favor, preencha todos os campos corretamente.');
            return;
        }

        const newEntry = {
            id: Date.now().toString(),
            playerName,
            rollCount,
            rollValue,
            timestamp: new Date().toISOString()
        };

        history.push(newEntry);
        saveData();
        renderTable();

        // Reset Form
        const currentRollValue = rollValueInput.value;
        form.reset();
        rollValueInput.value = currentRollValue;
        playerNameInput.focus();
    };

    // Delete Single Entry
    const deleteEntry = (index) => {
        if (confirm('Tem certeza que deseja remover este registro?')) {
            history.splice(index, 1);
            saveData();
            renderTable();
        }
    };

    // Clear All History
    const clearHistory = () => {
        if (confirm('Atenção: Você tem certeza que deseja apagar TODO o histórico de lavagens? Esta ação é irreversível.')) {
            history = [];
            saveData();
            renderTable();
        }
    };

    // Event Listeners
    form.addEventListener('submit', addEntry);
    clearBtn.addEventListener('click', clearHistory);

    // Initial Load
    loadData();
});
