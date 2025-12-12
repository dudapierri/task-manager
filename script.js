// Estado da aplicação
let tasks = [];
let currentFilter = 'all';
let currentDifficultyFilter = 'all';
let searchQuery = '';
let editingTaskId = null;

// Elementos do DOM
const taskList = document.getElementById('taskList');
const taskCount = document.getElementById('taskCount');
const emptyState = document.getElementById('emptyState');
const filterButtons = document.querySelectorAll('.filter-btn');
const difficultyFilterButtons = document.querySelectorAll('.difficulty-filter-btn');
const searchInput = document.getElementById('searchInput');
const clearSearchBtn = document.getElementById('clearSearch');
const openFormBtn = document.getElementById('openFormBtn');
const taskModal = document.getElementById('taskModal');
const viewModal = document.getElementById('viewModal');
const taskForm = document.getElementById('taskForm');
const closeModal = document.getElementById('closeModal');
const closeViewModal = document.getElementById('closeViewModal');
const cancelFormBtn = document.getElementById('cancelForm');
const modalTitle = document.getElementById('modalTitle');

// Carregar tarefas do localStorage ao iniciar
function loadTasks() {
    const savedTasks = localStorage.getItem('tasks');
    if (savedTasks) {
        tasks = JSON.parse(savedTasks);
        // Migrar tarefas antigas que não têm description e difficulty
        tasks = tasks.map(task => {
            if (!task.hasOwnProperty('description')) {
                task.description = '';
            }
            if (!task.hasOwnProperty('difficulty')) {
                task.difficulty = 'medium';
            }
            return task;
        });
        saveTasks(); // Salvar tarefas migradas
        renderTasks();
    }
}

// Salvar tarefas no localStorage
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// Abrir modal de criação
function openCreateModal() {
    editingTaskId = null;
    modalTitle.textContent = 'Nova Tarefa';
    taskForm.reset();
    document.getElementById('taskDifficulty').value = 'medium';
    taskModal.classList.add('show');
    document.getElementById('taskTitle').focus();
}

// Fechar modal de criação
function closeCreateModal() {
    taskModal.classList.remove('show');
    editingTaskId = null;
    taskForm.reset();
}

// Salvar tarefa (criar ou editar)
function saveTask(e) {
    e.preventDefault();
    
    const title = document.getElementById('taskTitle').value.trim();
    const description = document.getElementById('taskDescription').value.trim();
    const difficulty = document.getElementById('taskDifficulty').value;
    
    if (title === '') {
        document.getElementById('taskTitle').focus();
        return;
    }

    if (editingTaskId) {
        // Editar tarefa existente
        const task = tasks.find(t => t.id === editingTaskId);
        if (task) {
            task.text = title;
            task.description = description;
            task.difficulty = difficulty;
        }
    } else {
        // Criar nova tarefa
        const newTask = {
            id: Date.now(),
            text: title,
            description: description,
            difficulty: difficulty,
            completed: false,
            createdAt: new Date().toISOString()
        };
        tasks.unshift(newTask);
    }
    
    saveTasks();
    renderTasks();
    updateStats();
    closeCreateModal();
}

// Abrir modal de visualização
function viewTask(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    const difficultyLabels = {
        easy: 'Fácil',
        medium: 'Média',
        hard: 'Difícil'
    };

    const difficultyColors = {
        easy: '#4caf50',
        medium: '#ff9800',
        hard: '#f44336'
    };

    const createdDate = new Date(task.createdAt).toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });

    document.getElementById('viewModalTitle').textContent = task.text;
    
    const viewBody = document.getElementById('viewModalBody');
    viewBody.innerHTML = `
        <div class="task-detail">
            <div class="detail-section">
                <label>Status</label>
                <div class="status-badge ${task.completed ? 'completed' : 'pending'}">
                    ${task.completed ? '✓ Concluída' : '○ Pendente'}
                </div>
            </div>
            <div class="detail-section">
                <label>Descrição</label>
                <p class="detail-text">${task.description ? escapeHtml(task.description) : '<em>Sem descrição</em>'}</p>
            </div>
            <div class="detail-section">
                <label>Dificuldade</label>
                <div class="difficulty-badge" style="background-color: ${difficultyColors[task.difficulty] || difficultyColors.medium}">
                    ${difficultyLabels[task.difficulty] || 'Média'}
                </div>
            </div>
            <div class="detail-section">
                <label>Criada em</label>
                <p class="detail-text">${createdDate}</p>
            </div>
            <div class="detail-actions">
                <button class="edit-detail-btn" onclick="openEditModal(${task.id})">
                    Editar
                </button>
                <button class="delete-detail-btn" onclick="removeTask(${task.id}); closeViewModal();">
                    Excluir
                </button>
            </div>
        </div>
    `;
    
    viewModal.classList.add('show');
}

// Fechar modal de visualização
function closeViewModalFunc() {
    viewModal.classList.remove('show');
}

// Abrir modal de edição
function openEditModal(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    editingTaskId = id;
    modalTitle.textContent = 'Editar Tarefa';
    document.getElementById('taskTitle').value = task.text;
    document.getElementById('taskDescription').value = task.description || '';
    document.getElementById('taskDifficulty').value = task.difficulty || 'medium';
    
    closeViewModalFunc();
    taskModal.classList.add('show');
    document.getElementById('taskTitle').focus();
}

// Remover tarefa
function removeTask(id) {
    tasks = tasks.filter(task => task.id !== id);
    saveTasks();
    renderTasks();
    updateStats();
}

// Alternar status de conclusão
function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        saveTasks();
        renderTasks();
        updateStats();
    }
}

// Editar tarefa (abre modal de edição)
function editTask(id) {
    openEditModal(id);
}

// Filtrar tarefas por status
function filterTasks(filter) {
    currentFilter = filter;
    
    // Atualizar botões de filtro
    filterButtons.forEach(btn => {
        if (btn.dataset.filter === filter) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
    
    renderTasks();
}

// Filtrar tarefas por dificuldade
function filterByDifficulty(difficulty) {
    currentDifficultyFilter = difficulty;
    
    // Atualizar botões de filtro de dificuldade
    difficultyFilterButtons.forEach(btn => {
        if (btn.dataset.difficulty === difficulty) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
    
    renderTasks();
}

// Buscar tarefas
function searchTasks(query) {
    searchQuery = query.toLowerCase().trim();
    renderTasks();
    
    // Mostrar/ocultar botão de limpar busca
    if (searchQuery.length > 0) {
        clearSearchBtn.style.display = 'block';
    } else {
        clearSearchBtn.style.display = 'none';
    }
}

// Limpar busca
function clearSearch() {
    searchInput.value = '';
    searchQuery = '';
    clearSearchBtn.style.display = 'none';
    renderTasks();
}

// Renderizar tarefas
function renderTasks() {
    taskList.innerHTML = '';
    
    let filteredTasks = tasks;
    
    // Filtrar por status
    if (currentFilter === 'active') {
        filteredTasks = filteredTasks.filter(task => !task.completed);
    } else if (currentFilter === 'completed') {
        filteredTasks = filteredTasks.filter(task => task.completed);
    }
    
    // Filtrar por dificuldade
    if (currentDifficultyFilter !== 'all') {
        filteredTasks = filteredTasks.filter(task => {
            const taskDifficulty = task.difficulty || 'medium';
            return taskDifficulty === currentDifficultyFilter;
        });
    }
    
    // Filtrar por busca (título)
    if (searchQuery.length > 0) {
        filteredTasks = filteredTasks.filter(task => {
            const taskTitle = (task.text || '').toLowerCase();
            return taskTitle.includes(searchQuery);
        });
    }
    
    if (filteredTasks.length === 0) {
        emptyState.classList.add('show');
        taskList.style.display = 'none';
        
        // Mensagem personalizada baseada nos filtros ativos
        let message = '✨ Nenhuma tarefa ainda. Adicione uma nova tarefa acima!';
        
        if (searchQuery.length > 0 || currentFilter !== 'all' || currentDifficultyFilter !== 'all') {
            message = '🔍 Nenhuma tarefa encontrada com os filtros aplicados.';
            if (searchQuery.length > 0) {
                message += `<br><small>Busca: "${escapeHtml(searchQuery)}"</small>`;
            }
        }
        
        emptyState.innerHTML = `<p>${message}</p>`;
    } else {
        emptyState.classList.remove('show');
        taskList.style.display = 'block';
        
        filteredTasks.forEach(task => {
            const li = document.createElement('li');
            li.className = `task-item ${task.completed ? 'completed' : ''}`;
            li.setAttribute('data-task-id', task.id);
            
            const difficultyLabels = {
                easy: 'Fácil',
                medium: 'Média',
                hard: 'Difícil'
            };

            const difficultyColors = {
                easy: '#4caf50',
                medium: '#ff9800',
                hard: '#f44336'
            };

            const difficulty = task.difficulty || 'medium';
            
            li.innerHTML = `
                <input 
                    type="checkbox" 
                    class="task-checkbox" 
                    ${task.completed ? 'checked' : ''}
                    onchange="toggleTask(${task.id})"
                >
                <div class="task-content" onclick="viewTask(${task.id})">
                    <span class="task-text">${escapeHtml(task.text)}</span>
                    ${task.description ? `<span class="task-preview">${escapeHtml(task.description.substring(0, 50))}${task.description.length > 50 ? '...' : ''}</span>` : ''}
                    <div class="task-meta">
                        <span class="difficulty-tag" style="background-color: ${difficultyColors[difficulty]}">
                            ${difficultyLabels[difficulty]}
                        </span>
                    </div>
                </div>
                <div class="task-actions">
                    <button class="view-btn" onclick="event.stopPropagation(); viewTask(${task.id})">
                        Ver
                    </button>
                    <button class="edit-btn" onclick="event.stopPropagation(); editTask(${task.id})">
                        Editar
                    </button>
                    <button class="delete-btn" onclick="event.stopPropagation(); removeTask(${task.id})">
                        Excluir
                    </button>
                </div>
            `;
            
            taskList.appendChild(li);
        });
    }
}

// Atualizar estatísticas
function updateStats() {
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.completed).length;
    const pendingTasks = totalTasks - completedTasks;
    
    if (totalTasks === 0) {
        taskCount.textContent = '0 tarefas';
    } else {
        taskCount.textContent = `${totalTasks} tarefa${totalTasks > 1 ? 's' : ''} (${pendingTasks} pendente${pendingTasks !== 1 ? 's' : ''}, ${completedTasks} concluída${completedTasks !== 1 ? 's' : ''})`;
    }
}

// Escapar HTML para prevenir XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Event Listeners
openFormBtn.addEventListener('click', openCreateModal);
taskForm.addEventListener('submit', saveTask);
closeModal.addEventListener('click', closeCreateModal);
closeViewModal.addEventListener('click', closeViewModalFunc);
cancelFormBtn.addEventListener('click', closeCreateModal);

// Fechar modal ao clicar fora
taskModal.addEventListener('click', (e) => {
    if (e.target === taskModal) {
        closeCreateModal();
    }
});

viewModal.addEventListener('click', (e) => {
    if (e.target === viewModal) {
        closeViewModalFunc();
    }
});

// Fechar modal com ESC
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeCreateModal();
        closeViewModalFunc();
    }
});

filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        filterTasks(btn.dataset.filter);
    });
});

// Event listeners para filtro de dificuldade
difficultyFilterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        filterByDifficulty(btn.dataset.difficulty);
    });
});

// Event listeners para busca
searchInput.addEventListener('input', (e) => {
    searchTasks(e.target.value);
});

searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        clearSearch();
    }
});

clearSearchBtn.addEventListener('click', clearSearch);

// Expor funções globalmente para uso nos event handlers inline
window.toggleTask = toggleTask;
window.removeTask = removeTask;
window.editTask = editTask;
window.viewTask = viewTask;
window.openEditModal = openEditModal;
window.closeViewModal = closeViewModalFunc;

// Inicializar aplicação
loadTasks();
updateStats();

