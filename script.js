// ---------------------------
// script.js - Sistema completo (COM ADIÇÕES: Registro Geral Admin + Modais de Edição/Alteração + Alterar Senha)
// ---------------------------


// --- ESTADO GLOBAL ---
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
let currentUsers = JSON.parse(localStorage.getItem('users')) || [];
let currentAppointments = JSON.parse(localStorage.getItem('appointments')) || [];
let pixKey = localStorage.getItem('pixKey') || 'terapeutael07@gmail.com';
let pixValue = parseFloat(localStorage.getItem('pixValue')) || 50.00;


// --- INICIALIZAÇÃO (usuários de demo: admin/analyst/patient) ---
function setupInitialData() {
    // se já houver usuários, apenas garante presença do psicanalista com credenciais solicitadas
    const existingAnalyst = currentUsers.find(u => u.email === 'drpimenta@gmail.com');
    if (!existingAnalyst) {
        currentUsers.push({
            id: 'analyst-1',
            name: 'Dr. Pimenta',
            cpf: '11111111111',
            email: 'drpimenta@gmail.com',
            phone: '(11) 11111-1111',
            password: '45202460678', // credenciais que você pediu
            role: 'analyst',
            prontuarioCounter: 0
        });
    }

    // admin titular de segurança (não usado em login público)
    if (!currentUsers.some(u => u.role === 'admin')) {
        currentUsers.push({
            id: 'admin-1',
            name: 'Admin Titular Master',
            cpf: '00000000000',
            email: 'terapeutael07@gmail.com',
            phone: '(00) 00000-0000',
            password: 'Hadassa440807',
            role: 'admin',
            isTitle: true
        });
    }

    // um paciente demo
    if (!currentUsers.some(u => u.role === 'patient')) {
        currentUsers.push({
            id: 'patient-1',
            name: 'Maria da Silva Paciente',
            cpf: '22222222222',
            email: 'maria@paciente.com',
            phone: '(22) 22222-2222',
            password: '1234567890123',
            role: 'patient'
        });
    }

    // salva usuários caso algo novo tenha sido inserido
    localStorage.setItem('users', JSON.stringify(currentUsers));
    localStorage.setItem('appointments', JSON.stringify(currentAppointments));
    localStorage.setItem('pixKey', pixKey);
    localStorage.setItem('pixValue', pixValue.toString());
}


// ------------------- UTILITÁRIOS -------------------
function qs(selector) { return document.querySelector(selector); }

function qsa(selector) { return Array.from(document.querySelectorAll(selector)); }

function maskPhone(input) {
    let value = input.value.replace(/\D/g, "");
    if (value.length > 11) value = value.slice(0, 11);
    if (value.length <= 2) input.value = "(" + value;
    else if (value.length <= 6) input.value = "(" + value.slice(0, 2) + ") " + value.slice(2);
    else input.value = "(" + value.slice(0, 2) + ") " + value.slice(2, 7) + "-" + value.slice(7);
}

// mostra/oculta seções
function showSection(sectionId) {
    qsa('.content-section').forEach(s => {
        s.classList.remove('active');
        s.style.display = 'none';
    });
    const sec = document.getElementById(sectionId);
    if (sec) {
        sec.classList.add('active');
        sec.style.display = 'block';
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

// abertura / fechamento de modal
function openModal(modalId) {
    const m = document.getElementById(modalId);
    if (m) m.classList.add('active');
}

function closeModal(modalId) {
    const m = document.getElementById(modalId);
    if (m) m.classList.remove('active');
}

// atualiza botões de autenticação no header
function updateAuthButtons() {
    const authDiv = document.getElementById('auth-buttons');
    if (!authDiv) return;
    authDiv.innerHTML = '';
    if (currentUser) {
        const nameSpan = document.createElement('span');
        nameSpan.style.marginRight = '8px';
        nameSpan.style.color = '#fff';
        nameSpan.textContent = currentUser.name;
        const logoutBtn = document.createElement('button');
        logoutBtn.className = 'btn btn-outline';
        logoutBtn.textContent = 'Logout';
        logoutBtn.onclick = logout;
        authDiv.appendChild(nameSpan);
        authDiv.appendChild(logoutBtn);
    } else {
        const loginBtn = document.createElement('button');
        loginBtn.className = 'btn btn-outline';
        loginBtn.id = 'login-btn-header';
        loginBtn.textContent = 'Login';
        loginBtn.onclick = () => showSection('login-section');
        const registerBtn = document.createElement('button');
        registerBtn.className = 'btn btn-primary';
        registerBtn.id = 'register-btn-header';
        registerBtn.textContent = 'Cadastrar';
        registerBtn.onclick = () => showSection('register-section');
        authDiv.appendChild(loginBtn);
        authDiv.appendChild(registerBtn);
    }
}

function findUser(identifier) {
    return currentUsers.find(u => u.email === identifier || u.cpf === identifier || u.id === identifier);
}

function generateProntuarioNumber(analystId) {
    const analyst = currentUsers.find(u => u.id === analystId && u.role === 'analyst');
    if (!analyst) return Math.floor(Math.random() * 90000) + 10000;
    analyst.prontuarioCounter = (analyst.prontuarioCounter || 0) + 1;
    localStorage.setItem('users', JSON.stringify(currentUsers));
    return analyst.prontuarioCounter;
}


// ------------------- AUTENTICAÇÃO -------------------
function handleRegister(event) {
    event.preventDefault();
    const name = qs('#reg-nome').value.trim();
    const cpf = qs('#reg-cpf').value.replace(/\D/g, '');
    const email = qs('#reg-email').value.trim().toLowerCase();
    const phone = qs('#reg-telefone').value.trim();
    const password = qs('#reg-senha').value;
    const confirm = qs('#reg-confirmar-senha').value;

    if (!/^\d{11}$/.test(cpf)) return alert('CPF deve ter exatamente 11 dígitos numéricos.');
    if (!/^\(\d{2}\)\s?\d{5}-\d{4}$/.test(phone)) return alert('Telefone deve estar no formato (DD) 9XXXX-XXXX.');
    if (password.length !== 13) return alert('Senha deve ter exatamente 13 caracteres.');
    if (password !== confirm) return alert('As senhas não coincidem.');
    if (currentUsers.some(u => u.email === email || u.cpf === cpf)) return alert('Já existe usuário com esse CPF ou Email.');

    const newUser = {
        id: 'patient-' + Date.now(),
        name,
        cpf,
        email,
        phone,
        password,
        role: 'patient'
    };
    currentUsers.push(newUser);
    localStorage.setItem('users', JSON.stringify(currentUsers));
    alert('Cadastro realizado com sucesso! Faça login.');
    qs('#register-form').reset();
    showSection('login-section');
}

function handleLogin(event) {
    event.preventDefault();
    const identifier = qs('#login-email').value.trim().toLowerCase();
    const password = qs('#login-senha').value;
    // find by email or cpf
    const user = currentUsers.find(u => (u.email === identifier || u.cpf === identifier) && u.password === password);
    if (!user) return alert('Email/CPF ou senha incorretos.');
    currentUser = user;
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    alert('Login bem-sucedido! Bem-vindo(a), ' + currentUser.name + '.');

    updateAuthButtons();
    qs('#login-form').reset();

    // direciona ao dashboard apropriado
    if (currentUser.role === 'patient') {
        loadPatientDashboard();
        showSection('patient-dashboard');
    } else if (currentUser.role === 'analyst') {
        loadAnalystDashboard();
        showSection('analyst-dashboard');
    } else if (currentUser.role === 'admin') {
        loadAdminDashboard();
        showSection('admin-dashboard');
    }

    // renderizar botão Alterar Senha na área do usuário
    renderChangePasswordButton();
}

function handleRedefinePassword(event) {
    event.preventDefault();
    const identifier = qs('#redefine-email-cpf').value.trim().toLowerCase();
    const newPassword = qs('#redefine-nova-senha').value;
    const user = currentUsers.find(u => u.email === identifier || u.cpf === identifier);
    if (!user) return alert('Usuário não encontrado.');
    if (newPassword.length !== 13) return alert('A nova senha deve ter exatamente 13 caracteres.');
    user.password = newPassword;
    localStorage.setItem('users', JSON.stringify(currentUsers));
    alert('Senha redefinida com sucesso!');
    closeModal('redefine-password-modal');
    showSection('login-section');
}

function logout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    updateAuthButtons();
    showSection('hero-section');
    alert('Logout realizado.');
    // remover botão alterar senha visível
    removeChangePasswordButton();
}


// ------------------- AGENDAMENTO / PAGAMENTO -------------------


// Gera horários (ex.: 09:00 até 21:00 em blocos por hora)
function getAvailableTimesForDate(dateStr) {
    const times = [];
    for (let h = 9; h <= 21; h++) {
        if (h === 12) continue; // pausa do meio-dia se desejar
        const hh = String(h).padStart(2, '0') + ':00';
        times.push(hh);
    }
    return times;
}

function fillScheduleModal() {
    const analystSelect = qs('#schedule-analyst');
    analystSelect.innerHTML = '<option value="">Selecione um Psicanalista</option>';
    currentUsers.filter(u => u.role === 'analyst').forEach(a => {
        const opt = document.createElement('option');
        opt.value = a.id;
        opt.textContent = a.name;
        analystSelect.appendChild(opt);
    });

    const dateInput = qs('#schedule-date');
    const today = new Date().toISOString().split('T')[0];
    dateInput.min = today;
    dateInput.max = '2100-12-31';
    dateInput.value = today;
    updateAvailableTimes();
}

function updateAvailableTimes() {
    const date = qs('#schedule-date').value;
    const analystId = qs('#schedule-analyst').value;
    const container = qs('#available-times');
    const hidden = qs('#schedule-time');
    container.innerHTML = '';
    hidden.value = '';

    if (!date || !analystId) {
        container.innerHTML = '<p>Selecione data e psicanalista.</p>';
        return;
    }

    const selectedDay = new Date(date + 'T00:00:00').getDay();
    if (selectedDay === 0 || selectedDay === 6) {
        container.innerHTML = '<p>Agendamentos apenas de segunda a sexta.</p>';
        return;
    }

    const allTimes = getAvailableTimesForDate(date);
    const booked = currentAppointments.filter(a => a.date === date && a.analystId === analystId);

    allTimes.forEach(t => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = t;
        btn.value = t;
        btn.className = 'btn btn-outline btn-sm';
        const isBooked = booked.some(b => b.time === t && b.status === 'Confirmada');
        const now = new Date();
        const isToday = now.toISOString().split('T')[0] === date;
        const hour = parseInt(t.split(':')[0], 10);
        const isPast = isToday && hour <= now.getHours();
        if (isBooked || isPast) {
            btn.disabled = true;
            btn.style.opacity = '0.6';
        } else {
            btn.onclick = (e) => {
                container.querySelectorAll('button').forEach(b => b.classList.remove('selected'));
                e.target.classList.add('selected');
                qs('#schedule-time').value = t;
            };
        }
        container.appendChild(btn);
    });
}

function handleScheduleSubmit(e) {
    e.preventDefault();
    if (!currentUser || currentUser.role !== 'patient') {
        alert('Você precisa estar logado como paciente para agendar.');
        showSection('login-section');
        return;
    }
    const analystId = qs('#schedule-analyst').value;
    const date = qs('#schedule-date').value;
    const time = qs('#schedule-time').value;
    if (!analystId || !date || !time) return alert('Selecione psicanalista, data e horário.');

    const analyst = currentUsers.find(u => u.id === analystId);
    const tempAppointment = {
        id: 'temp-' + Date.now(),
        patientId: currentUser.id,
        patientName: currentUser.name,
        analystId,
        analystName: analyst.name,
        date,
        time,
        status: 'Pendente Pagamento'
    };
    localStorage.setItem('tempAppointment', JSON.stringify(tempAppointment));
    closeModal('schedule-modal');
    showSection('payment-section');
}

// volta da tela de pagamento sem confirmar
function goBackFromPayment() {
    localStorage.removeItem('tempAppointment');
    if (currentUser && currentUser.role === 'patient') {
        loadPatientDashboard();
        showSection('patient-dashboard');
    } else {
        showSection('hero-section');
    }
}

// Confirma pagamento simulado -> grava consulta confirmada em appointments
function confirmPayment() {
    const temp = JSON.parse(localStorage.getItem('tempAppointment'));
    if (!temp) return alert('Nenhum agendamento pendente de pagamento encontrado.');
    // checar conflito
    const conflict = currentAppointments.find(a => a.date === temp.date && a.time === temp.time && a.analystId === temp.analystId && a.status === 'Confirmada');
    if (conflict) {
        alert('Conflito: horário já confirmado por outro paciente. Escolha outro horário.');
        localStorage.removeItem('tempAppointment');
        loadPatientDashboard();
        showSection('patient-dashboard');
        return;
    }
    //ACRESCENTEI
    // Função para gerar QR Code
    function gerarQRCode(texto) {
        // Limpa QR Code antigo se existir
        const container = document.getElementById("qrcode");
        container.innerHTML = "";

        // Gera QR Code
        new QRCode(container, {
            text: texto, // o que o QR Code vai conter, ex: chave PIX ou link
            width: 150,
            height: 150,
            colorDark: "#000000",
            colorLight: "#ffffff",
            correctLevel: QRCode.CorrectLevel.H
        });
    }

    // Exemplo de uso: gera QR Code com sua chave PIX
    const chavePIX = "terapeutael07@gmail.com";
    gerarQRCode(chavePIX);


    // gerar prontuário
    const prontuarioId = generateProntuarioNumber(temp.analystId);
    temp.status = 'Confirmada';
    temp.prontuarioId = prontuarioId;
    currentAppointments.push(temp);
    localStorage.setItem('appointments', JSON.stringify(currentAppointments));
    localStorage.removeItem('tempAppointment');
    alert(`Pagamento simulado confirmado! Agendamento confirmado. Prontuário #${prontuarioId}`);
    loadPatientDashboard();
    showSection('patient-dashboard');

    // atualiza admin/analyst views se necessário
    renderAdminAppointments();
    if (currentUser && currentUser.role === 'analyst') loadAnalystDashboard();
}


// ------------------- DASHBOARD PACIENTE -------------------
function loadPatientDashboard() {
    if (!currentUser || currentUser.role !== 'patient') return;
    const tableBody = qs('#patient-appointments-table tbody');
    tableBody.innerHTML = '';
    const myApps = currentAppointments.filter(a => a.patientId === currentUser.id).sort((a, b) => (a.date > b.date ? 1 : -1));
    const now = new Date();
    const next = myApps.find(a => new Date(a.date + 'T' + a.time + ':00') > now && a.status === 'Confirmada');

    qs('#next-appointment-info').textContent = next ? `${next.date} às ${next.time} com ${next.analystName}` : 'Nenhuma agendada.';
    // infos pix
    const pixInfoEl = qs('#patient-pix-info');
    if (pixInfoEl) {
        pixInfoEl.innerHTML = `<p><strong>Chave PIX:</strong> ${pixKey}</p><p><strong>Valor:</strong> R$ ${pixValue.toFixed(2)}</p>`;
    }

    myApps.forEach(app => {
        const tr = document.createElement('tr');
        const statusClass = app.status === 'Confirmada' ? 'status-paid' : 'status-pending';
        tr.innerHTML = `
            <td>${app.date}</td>
            <td>${app.time}</td>
            <td>${app.analystName}</td>
            <td class="${statusClass}">${app.status}</td>
            <td></td>
        `;
        const tdActions = tr.querySelector('td:last-child');
        if (app.status === 'Pendente Pagamento') {
            const payBtn = document.createElement('button');
            payBtn.className = 'btn btn-outline btn-sm';
            payBtn.textContent = 'Pagar';
            payBtn.onclick = () => {
                localStorage.setItem('tempAppointment', JSON.stringify(app));
                showSection('payment-section');
            };
            tdActions.appendChild(payBtn);
        }
        if (app.status === 'Confirmada') {
            const cancelBtn = document.createElement('button');
            cancelBtn.className = 'btn btn-danger btn-sm';
            cancelBtn.textContent = 'Cancelar';
            cancelBtn.onclick = () => cancelPatientAppointment(app.id);
            tdActions.appendChild(cancelBtn);
        }
        tableBody.appendChild(tr);
    });

    // adicionar botão "Alterar Senha" no cabeçalho do paciente
    renderChangePasswordButton();
}

function cancelPatientAppointment(appId) {
    const idx = currentAppointments.findIndex(a => a.id === appId && a.patientId === currentUser.id);
    if (idx === -1) return;
    if (!confirm('Confirma cancelamento da consulta?')) return;
    currentAppointments[idx].status = 'Cancelada (Paciente)';
    localStorage.setItem('appointments', JSON.stringify(currentAppointments));
    alert('Consulta cancelada.');
    loadPatientDashboard();

    // atualiza admin view
    renderAdminAppointments();
}


// ------------------- DASHBOARD ANALISTA -------------------


// Prontuário: armazenado em localStorage como objeto { prontuarioId: { pagina1:'...', pagina2:'...' } }
function getProntuarioStorage() {
    return JSON.parse(localStorage.getItem('prontuarioPages') || '{}');
}

function saveProntuarioStorage(obj) {
    localStorage.setItem('prontuarioPages', JSON.stringify(obj));
}

function loadAnalystDashboard() {
    if (!currentUser || currentUser.role !== 'analyst') return;
    qs('#analyst-name').textContent = currentUser.name || 'Psicanalista';

    // preencher tabela de agendamentos do analista
    const apps = currentAppointments.filter(a => a.analystId === currentUser.id).sort((a, b) => (a.date > b.date ? 1 : -1));
    const tbody = qs('#analyst-appointments-table tbody');
    tbody.innerHTML = '';
    apps.forEach(app => {
        const tr = document.createElement('tr');
        const statusClass = app.status === 'Confirmada' ? 'status-paid' : 'status-pending';
        tr.innerHTML = `
            <td>${app.prontuarioId || 'N/A'}</td>
            <td>${app.patientName}</td>
            <td>${app.date} / ${app.time}</td>
            <td class="${statusClass}">${app.status}</td>
            <td></td>
        `;
        const tdA = tr.querySelector('td:last-child');

        if (app.status !== 'Confirmada') {
            const confirmBtn = document.createElement('button');
            confirmBtn.className = 'btn btn-success btn-sm';
            confirmBtn.textContent = 'Confirmar';
            confirmBtn.onclick = () => {
                app.status = 'Confirmada';
                if (!app.prontuarioId) app.prontuarioId = generateProntuarioNumber(currentUser.id);
                localStorage.setItem('appointments', JSON.stringify(currentAppointments));
                alert('Consulta confirmada.');
                loadAnalystDashboard();
                renderAdminAppointments();
            };
            tdA.appendChild(confirmBtn);
        }

        const prontBtn = document.createElement('button');
        prontBtn.className = 'btn btn-primary btn-sm';
        prontBtn.style.marginLeft = '6px';
        prontBtn.textContent = 'Prontuário';
        prontBtn.onclick = () => openProntuarioForAppointment(app);
        tdA.appendChild(prontBtn);

        const msgBtn = document.createElement('button');
        msgBtn.className = 'btn btn-outline btn-sm';
        msgBtn.style.marginLeft = '6px';
        msgBtn.textContent = 'Enviar Mensagem';
        msgBtn.onclick = () => sendSimulatedMessage(app.patientId);
        tdA.appendChild(msgBtn);

        tbody.appendChild(tr);
    });

    // preencher select de prontuários
    const prontSelect = qs('#prontuario-select');
    prontSelect.innerHTML = '<option value="">Selecione um Prontuário</option>';
    const existingProntuarios = {};
    currentAppointments.forEach(a => {
        if (a.analystId === currentUser.id && a.prontuarioId) existingProntuarios[a.prontuarioId] = a.patientName;
    });
    Object.keys(existingProntuarios).forEach(pid => {
        const opt = document.createElement('option');
        opt.value = pid;
        opt.textContent = `Prontuário ${pid} - ${existingProntuarios[pid]}`;
        prontSelect.appendChild(opt);
    });

    // carrega conteúdo vazio/inicial
    loadProntuarioContent(prontSelect.value);

    // adicionar botão "AlterarSenha" no cabeçalho do analista
    renderChangePasswordButton();
}

// quando analista clica no Prontuário de uma consulta
function openProntuarioForAppointment(app) {
    if (!app.prontuarioId) {
        app.prontuarioId = generateProntuarioNumber(currentUser.id);
        localStorage.setItem('appointments', JSON.stringify(currentAppointments));
    }
    // seleciona no select e carrega
    qs('#prontuario-select').value = app.prontuarioId;
    loadProntuarioContent(app.prontuarioId);
    // rola para a seção do prontuário
    showSection('analyst-dashboard');
}

// Carregar e renderizar páginas do prontuário para edição
function loadProntuarioContent(prontuarioId) {
    const contentDiv = qs('#prontuario-content');
    if (!contentDiv) return;
    contentDiv.innerHTML = '';
    if (!prontuarioId) {
        contentDiv.innerHTML = '<p>Selecione um prontuário para visualizar a Folha de evolução do paciente.</p>';
        return;
    }
    const storage = getProntuarioStorage();
    if (!storage[prontuarioId]) {
        // cria estrutura padrão com 10 páginas iniciais (pode ser expandida)
        storage[prontuarioId] = {};
        for (let i = 1; i <= 10; i++) storage[prontuarioId]['pagina' + i] = '';
        saveProntuarioStorage(storage);
    }

    // header
    const header = document.createElement('div');
    header.innerHTML = `<h3>Prontuário #${prontuarioId}</h3>`;
    contentDiv.appendChild(header);

    // páginas editáveis
    const container = document.createElement('div');
    container.id = 'prontuario-pages-container';
    container.style.maxHeight = '400px';
    container.style.overflowY = 'auto';
    container.style.border = '1px solid #ccc';
    container.style.padding = '10px';

    Object.keys(storage[prontuarioId]).forEach(key => {
        const pageNum = key.replace('pagina', '');
        const pageDiv = document.createElement('div');
        pageDiv.className = 'prontuario-page';
        pageDiv.style.marginBottom = '14px';
        pageDiv.style.paddingBottom = '8px';
        pageDiv.style.borderBottom = '1px solid #eee';
        pageDiv.innerHTML = `
            <h4>Página ${pageNum}</h4>
            <textarea id="pagina-${prontuarioId}-${pageNum}" rows="6" style="width:100%; font-family:Arial; font-size:14px;">${storage[prontuarioId][key] || ''}</textarea>
            <div style="margin-top:6px;">
                <button class="btn btn-primary btn-sm" data-action="save" data-page="${pageNum}" data-pront="${prontuarioId}">Salvar Página</button>
                <button class="btn btn-outline btn-sm" data-action="open" data-page="${pageNum}" data-pront="${prontuarioId}">Abrir em nova aba</button>
                <button class="btn btn-success btn-sm" data-action="pdf" data-page="${pageNum}" data-pront="${prontuarioId}">Baixar PDF</button>
                <button class="btn btn-success btn-sm" data-action="txt" data-page="${pageNum}" data-pront="${prontuarioId}">Baixar TXT</button>
            </div>
        `;
        container.appendChild(pageDiv);
    });

    contentDiv.appendChild(container);

    // delega eventos dos botões das páginas
    container.querySelectorAll('button').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const action = btn.getAttribute('data-action');
            const page = btn.getAttribute('data-page');
            const pront = btn.getAttribute('data-pront');
            if (action === 'save') savePagina(pront, page);
            if (action === 'open') openPagina(pront, page);
            if (action === 'pdf') exportPagina(pront, page, 'pdf');
            if (action === 'txt') exportPagina(pront, page, 'txt');
        });
    });
}

function savePagina(prontuarioId, pagina) {
    const storage = getProntuarioStorage();
    if (!storage[prontuarioId]) return alert('Prontuário não encontrado.');
    const ta = qs(`#pagina-${prontuarioId}-${pagina}`);
    if (!ta) return alert('Textarea da página não encontrada.');
    storage[prontuarioId]['pagina' + pagina] = ta.value;
    saveProntuarioStorage(storage);
    alert(`Página ${pagina} do prontuário ${prontuarioId} salva com sucesso.`);
}

function openPagina(prontuarioId, pagina) {
    const storage = getProntuarioStorage();
    if (!storage[prontuarioId]) return alert('Prontuário não encontrado.');
    const content = storage[prontuarioId]['pagina' + pagina] || '';
    const w = window.open('', '_blank', 'width=700,height=600,scrollbars=yes');
    w.document.write(`<pre style="white-space: pre-wrap; font-family: Arial; font-size: 14px;">${escapeHtml(content)}</pre>`);
    w.document.title = `Prontuário ${prontuarioId} - Página ${pagina}`;
    w.document.close();
}

// exporta página em pdf ou txt
function exportPagina(prontuarioId, pagina, formato = 'pdf') {
    const storage = getProntuarioStorage();
    if (!storage[prontuarioId]) return alert('Prontuário não encontrado.');
    const content = storage[prontuarioId]['pagina' + pagina] || '';
    const filenameBase = `Prontuario_${prontuarioId}_Pagina_${pagina}`;

    if (formato === 'txt') {
        const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filenameBase + '.txt';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        return;
    }

    // formato PDF
    try {
        // se jsPDF estiver disponível (incluído no HTML), utiliza
        if (typeof window.jspdf !== 'undefined' || typeof window.jspdf === 'object' || typeof window.jsPDF !== 'undefined') {
            // suporte para várias versões: jsPDF pode estar em window.jspdf.jsPDF ou window.jsPDF
            let jsPDFCtor = null;
            if (window.jspdf && window.jspdf.jsPDF) jsPDFCtor = window.jspdf.jsPDF;
            else if (window.jsPDF) jsPDFCtor = window.jsPDF;
            else if (window.jspdf && typeof window.jspdf === 'function') jsPDFCtor = window.jspdf;
            if (!jsPDFCtor) throw new Error('jsPDF não encontrado corretamente.');

            const doc = new jsPDFCtor();
            const lines = doc.splitTextToSize(content, 180);
            doc.text(lines, 10, 10);
            doc.save(filenameBase + '.pdf');
            return;
        } else {
            // fallback: abrir em nova aba com conteúdo para imprimir/salvar em PDF via navegador
            const w = window.open('', '_blank');
            w.document.write(`<pre style="white-space: pre-wrap; font-family: Arial; font-size: 12px;">${escapeHtml(content)}</pre>`);
            w.document.title = filenameBase;
            w.document.close();
            w.focus();
            return;
        }
    } catch (err) {
        // fallback txt
        alert('Erro ao gerar PDF (jsPDF não disponível). Gerando TXT.');
        const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filenameBase + '.txt';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
}

function escapeHtml(text) {
    if (!text) return '';
    return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
}


// ------------------- MENSAGENS SIMULADAS -------------------
// Guarda mensagens simuladas em localStorage como array {toPatientId, fromAnalystId, body, date}
function sendSimulatedMessage(patientId) {
    if (!currentUser || currentUser.role !== 'analyst') return alert('Somente psicanalista pode enviar mensagens aqui.');
    const body = prompt('Digite a mensagem a enviar para o paciente (simulação):');
    if (!body) return;
    const messages = JSON.parse(localStorage.getItem('messages') || '[]');
    messages.push({
        toPatientId: patientId,
        fromAnalystId: currentUser.id,
        body,
        date: new Date().toISOString()
    });
    localStorage.setItem('messages', JSON.stringify(messages));
    alert('Mensagem simulada enviada e salva localmente.');
}


// ------------------- ADMIN: REGISTRO GERAL DE CONSULTAS (NOVAS FUNÇÕES) -------------------

// Formata data para DD / MM / YYYY (garantindo 2 dígitos dia/mês e 4 dígitos ano)
function formatDateParts(dateStr) {
    if (!dateStr) return { dd: '--', mm: '--', yyyy: '----' };
    const d = new Date(dateStr + 'T00:00:00');
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const yyyy = String(d.getFullYear()).padStart(4, '0');
    return { dd, mm, yyyy };
}

// renderiza a tabela do admin (Registro Geral de Consultas)
function renderAdminAppointments() {
    const table = qs('#admin-appointments-table');
    if (!table) return;

    // garantir cabeçalho com colunas desejadas (se o HTML original for diferente, substitui apenas o thead)
    const thead = table.querySelector('thead') || document.createElement('thead');
    thead.innerHTML = `
        <tr>
            <th>Paciente</th>
            <th>Psicanalista</th>
            <th>Data</th>
            <th>Horário</th>
            <th>Status</th>
            <th>Ações</th>
        </tr>
    `;
    // substitui ou adiciona
    if (table.querySelector('thead')) table.querySelector('thead').replaceWith(thead);
    else table.appendChild(thead);

    const tbody = table.querySelector('tbody') || document.createElement('tbody');
    tbody.innerHTML = '';

    // ordernar por data e hora
    const appsSorted = currentAppointments.slice().sort((a, b) => {
        if (a.date === b.date) return a.time.localeCompare(b.time);
        return a.date.localeCompare(b.date);
    });

    appsSorted.forEach(app => {
        const tr = document.createElement('tr');

        // Paciente: label "Nome" e abaixo o nome do paciente
        const patientCell = document.createElement('td');
        patientCell.innerHTML = `<div><strong>Nome</strong><div style="margin-top:4px;">${escapeHtml(app.patientName || getUserName(app.patientId) || '—')}</div></div>`;

        // Psicanalista: label e abaixo nome
        const analystCell = document.createElement('td');
        analystCell.innerHTML = `<div><strong>Psicanalista</strong><div style="margin-top:4px;">${escapeHtml(app.analystName || getUserName(app.analystId) || '—')}</div></div>`;

        // Data: exibe (DD / MM / YYYY)
        const dateCell = document.createElement('td');
        const parts = formatDateParts(app.date);
        dateCell.innerHTML = `<div><strong>Data</strong><div style="margin-top:4px;">${parts.dd} / ${parts.mm} / ${parts.yyyy}</div></div>`;

        // Hora: exibe horário e abaixo a data como solicitado (coloquei a data parte também embaixo de horário como redundância visual)
        const timeCell = document.createElement('td');
        timeCell.innerHTML = `<div><strong>Horário</strong><div style="margin-top:4px;">${escapeHtml(app.time || '—')}</div><div style="font-size:12px; color:#666; margin-top:6px;">${parts.dd}/${parts.mm}/${parts.yyyy}</div></div>`;

        // Status
        const statusCell = document.createElement('td');
        statusCell.innerHTML = `<div><strong>Status</strong><div style="margin-top:4px;">${escapeHtml(app.status || '—')}</div></div>`;

        // Ações (botões empilhados)
        const actionsCell = document.createElement('td');
        actionsCell.style.display = 'flex';
        actionsCell.style.flexDirection = 'column';
        actionsCell.style.gap = '6px';

        // Botão: Confirmar Consulta
        const btnConfirm = document.createElement('button');
        btnConfirm.className = 'btn btn-success btn-sm';
        btnConfirm.textContent = 'CONFIRMAR CONSULTA';
        btnConfirm.onclick = () => {
            if (app.status === 'Confirmada') { alert('Consulta já está confirmada.'); return; }
            if (!confirm('Confirma marcar esta consulta como CONFIRMADA?')) return;
            app.status = 'Confirmada';
            if (!app.prontuarioId) app.prontuarioId = generateProntuarioNumber(app.analystId);
            localStorage.setItem('appointments', JSON.stringify(currentAppointments));
            alert('Consulta confirmada.');
            renderAdminAppointments();
            if (currentUser && currentUser.role === 'analyst') loadAnalystDashboard();
            if (currentUser && currentUser.role === 'patient') loadPatientDashboard();
        };
        actionsCell.appendChild(btnConfirm);

        // Botão: Alterar Cadastro (Abre modal para editar dados do paciente)
        const btnAlterarCadastro = document.createElement('button');
        btnAlterarCadastro.className = 'btn btn-outline btn-sm';
        btnAlterarCadastro.textContent = 'ALTERAR CADASTRO';
        btnAlterarCadastro.onclick = () => {
            const patient = currentUsers.find(u => u.id === app.patientId);
            if (!patient) return alert('Paciente não encontrado no sistema.');
            openEditPatientModal(patient.id); // função criada abaixo
        };
        actionsCell.appendChild(btnAlterarCadastro);

        // Botão: Remover Paciente (remove o usuário do sistema e suas consultas)
        const btnRemoverPaciente = document.createElement('button');
        btnRemoverPaciente.className = 'btn btn-danger btn-sm';
        btnRemoverPaciente.textContent = 'REMOVER PACIENTE';
        btnRemoverPaciente.onclick = () => {
            if (!confirm('Remover o paciente do sistema? Isso excluirá o cadastro e TODOS os agendamentos relacionados.')) return;
            removePatientById(app.patientId);
            renderAdminAppointments();
            loadAnalystDashboard();
            loadPatientDashboard();
            alert('Paciente removido.');
        };
        actionsCell.appendChild(btnRemoverPaciente);

        // Botão: Editar Consulta (abre modal de edição da consulta)
        const btnEdit = document.createElement('button');
        btnEdit.className = 'btn btn-primary btn-sm';
        btnEdit.textContent = 'EDITAR CONSULTA';
        btnEdit.onclick = () => {
            openEditAppointmentModal(app.id);
        };
        actionsCell.appendChild(btnEdit);

        // Botão: Excluir Consulta (apenas a consulta)
        const btnDelete = document.createElement('button');
        btnDelete.className = 'btn btn-danger btn-sm';
        btnDelete.textContent = 'EXCLUIR CONSULTA';
        btnDelete.onclick = () => {
            if (!confirm('Deseja realmente excluir esta consulta?')) return;
            deleteAppointmentById(app.id);
            renderAdminAppointments();
            loadAnalystDashboard();
            loadPatientDashboard();
            alert('Consulta excluída.');
        };
        actionsCell.appendChild(btnDelete);

        tr.appendChild(patientCell);
        tr.appendChild(analystCell);
        tr.appendChild(dateCell);
        tr.appendChild(timeCell);
        tr.appendChild(statusCell);
        tr.appendChild(actionsCell);

        tbody.appendChild(tr);
    });

    // anexar tbody caso precise
    if (!table.querySelector('tbody')) table.appendChild(tbody);
    else table.querySelector('tbody').replaceWith(tbody);
}

// retorna nome do usuário pelo id (se existir)
function getUserName(id) {
    const u = currentUsers.find(x => x.id === id);
    return u ? u.name : null;
}

// Remove paciente do sistema (e suas consultas)
function removePatientById(patientId) {
    // remover do array de usuários
    const userIdx = currentUsers.findIndex(u => u.id === patientId && u.role === 'patient');
    if (userIdx !== -1) currentUsers.splice(userIdx, 1);
    // remover consultas associadas
    currentAppointments = currentAppointments.filter(a => a.patientId !== patientId);
    // persistir
    localStorage.setItem('users', JSON.stringify(currentUsers));
    localStorage.setItem('appointments', JSON.stringify(currentAppointments));
}

// Exclui apenas a consulta por id
function deleteAppointmentById(appId) {
    const idx = currentAppointments.findIndex(a => a.id === appId);
    if (idx === -1) return;
    currentAppointments.splice(idx, 1);
    localStorage.setItem('appointments', JSON.stringify(currentAppointments));
}

// ------------------- MODAL DE EDIÇÃO DE CONSULTA (ADMIN) -------------------

// Cria modal no DOM (se ainda não existir)
function ensureEditAppointmentModalExists() {
    if (qs('#admin-edit-appointment-modal')) return;
    const modal = document.createElement('div');
    modal.id = 'admin-edit-appointment-modal';
    modal.className = 'modal';
    modal.style.zIndex = '9999';
    modal.innerHTML = `
        <div class="modal-content" style="max-width:520px; padding:18px;">
            <h3 class="form-title">Editar Consulta</h3>
            <form id="admin-edit-appointment-form">
                <input type="hidden" id="edit-appointment-id" />
                <div class="form-group">
                    <label for="edit-patient-select">Paciente</label>
                    <select id="edit-patient-select" class="form-control" required></select>
                </div>
                <div class="form-group">
                    <label for="edit-analyst-select">Psicanalista</label>
                    <select id="edit-analyst-select" class="form-control" required></select>
                </div>
                <div class="form-group">
                    <label for="edit-date">Data</label>
                    <input type="date" id="edit-date" class="form-control" required />
                </div>
                <div class="form-group">
                    <label for="edit-time">Hora</label>
                    <select id="edit-time" class="form-control" required></select>
                </div>
                <div class="form-group">
                    <label for="edit-status">Status</label>
                    <select id="edit-status" class="form-control" required>
                        <option value="Pendente Pagamento">Pendente Pagamento</option>
                        <option value="Confirmada">Confirmada</option>
                        <option value="Concluída">Concluída</option>
                        <option value="Cancelada">Cancelada</option>
                    </select>
                </div>
                <div style="display:flex; gap:10px; justify-content:flex-end; margin-top:12px;">
                    <button type="button" class="btn btn-outline" id="admin-edit-cancel-btn">Cancelar</button>
                    <button type="submit" class="btn btn-primary">Salvar</button>
                </div>
            </form>
        </div>
    `;
    document.body.appendChild(modal);

    // eventos
    qs('#admin-edit-cancel-btn').addEventListener('click', () => closeModal('admin-edit-appointment-modal'));
    qs('#admin-edit-appointment-form').addEventListener('submit', (e) => {
        e.preventDefault();
        saveEditedAppointmentFromModal();
    });
}

// abre modal populado com os dados da consulta
function openEditAppointmentModal(appointmentId) {
    ensureEditAppointmentModalExists();
    const modal = qs('#admin-edit-appointment-modal');
    const app = currentAppointments.find(a => a.id === appointmentId);
    if (!app) return alert('Agendamento não encontrado.');
    // popula selects
    const patientSelect = qs('#edit-patient-select');
    patientSelect.innerHTML = '';
    currentUsers.filter(u => u.role === 'patient').forEach(p => {
        const opt = document.createElement('option');
        opt.value = p.id;
        opt.textContent = p.name;
        if (p.id === app.patientId) opt.selected = true;
        patientSelect.appendChild(opt);
    });

    const analystSelect = qs('#edit-analyst-select');
    analystSelect.innerHTML = '';
    currentUsers.filter(u => u.role === 'analyst').forEach(a => {
        const opt = document.createElement('option');
        opt.value = a.id;
        opt.textContent = a.name;
        if (a.id === app.analystId) opt.selected = true;
        analystSelect.appendChild(opt);
    });

    // data
    qs('#edit-date').value = app.date || new Date().toISOString().split('T')[0];

    // hora options
    const timeSelect = qs('#edit-time');
    timeSelect.innerHTML = '';
    getAvailableTimesForDate(qs('#edit-date').value).forEach(t => {
        const opt = document.createElement('option');
        opt.value = t;
        opt.textContent = t;
        if (t === app.time) opt.selected = true;
        timeSelect.appendChild(opt);
    });

    qs('#edit-status').value = app.status || 'Pendente Pagamento';
    qs('#edit-appointment-id').value = app.id;

    openModal('admin-edit-appointment-modal');

    // atualizar horários se trocar a data
    qs('#edit-date').addEventListener('change', () => {
        const ds = qs('#edit-date').value;
        const times = getAvailableTimesForDate(ds);
        qs('#edit-time').innerHTML = '';
        times.forEach(t => {
            const opt = document.createElement('option');
            opt.value = t;
            opt.textContent = t;
            qs('#edit-time').appendChild(opt);
        });
    });
}

// salva a edição da consulta
function saveEditedAppointmentFromModal() {
    const id = qs('#edit-appointment-id').value;
    const patientId = qs('#edit-patient-select').value;
    const analystId = qs('#edit-analyst-select').value;
    const date = qs('#edit-date').value;
    const time = qs('#edit-time').value;
    const status = qs('#edit-status').value;

    const app = currentAppointments.find(a => a.id === id);
    if (!app) return alert('Agendamento não encontrado.');
    const patient = currentUsers.find(u => u.id === patientId);
    const analyst = currentUsers.find(u => u.id === analystId);
    if (!patient || !analyst) return alert('Paciente ou psicanalista inválido.');

    // checar conflito de horário (se status confirmado)
    if (status === 'Confirmada') {
        const conflict = currentAppointments.find(a => a.date === date && a.time === time && a.analystId === analystId && a.id !== id && a.status === 'Confirmada');
        if (conflict) return alert('Conflito: horário já confirmado por outro agendamento.');
    }

    app.patientId = patientId;
    app.patientName = patient.name;
    app.analystId = analystId;
    app.analystName = analyst.name;
    app.date = date;
    app.time = time;
    app.status = status;
    if (status === 'Confirmada' && !app.prontuarioId) app.prontuarioId = generateProntuarioNumber(analystId);

    localStorage.setItem('appointments', JSON.stringify(currentAppointments));
    alert('Consulta atualizada com sucesso.');
    closeModal('admin-edit-appointment-modal');
    renderAdminAppointments();
    loadAnalystDashboard();
    loadPatientDashboard();
}

// ------------------- MODAL DE EDIÇÃO DE PACIENTE (ALTERAR CADASTRO) -------------------

function ensureEditPatientModalExists() {
    if (qs('#admin-edit-patient-modal')) return;
    const modal = document.createElement('div');
    modal.id = 'admin-edit-patient-modal';
    modal.className = 'modal';
    modal.style.zIndex = '9999';
    modal.innerHTML = `
        <div class="modal-content" style="max-width:520px; padding:18px;">
            <h3 class="form-title">Alterar Cadastro do Paciente</h3>
            <form id="admin-edit-patient-form">
                <input type="hidden" id="edit-patient-id" />
                <div class="form-group">
                    <label for="edit-patient-name">Nome Completo</label>
                    <input type="text" id="edit-patient-name" class="form-control" required />
                </div>
                <div class="form-group">
                    <label for="edit-patient-cpf">CPF (apenas números)</label>
                    <input type="text" id="edit-patient-cpf" class="form-control" maxlength="11" required />
                </div>
                <div class="form-group">
                    <label for="edit-patient-email">Email</label>
                    <input type="email" id="edit-patient-email" class="form-control" required />
                </div>
                <div class="form-group">
                    <label for="edit-patient-phone">Telefone</label>
                    <input type="text" id="edit-patient-phone" class="form-control" required />
                </div>
                <div style="display:flex; gap:10px; justify-content:flex-end; margin-top:12px;">
                    <button type="button" class="btn btn-outline" id="admin-edit-patient-cancel-btn">Cancelar</button>
                    <button type="submit" class="btn btn-primary">Salvar</button>
                </div>
            </form>
        </div>
    `;
    document.body.appendChild(modal);

    // eventos
    qs('#admin-edit-patient-cancel-btn').addEventListener('click', () => closeModal('admin-edit-patient-modal'));
    qs('#admin-edit-patient-form').addEventListener('submit', (e) => {
        e.preventDefault();
        saveEditedPatientFromModal();
    });
}

function openEditPatientModal(patientId) {
    ensureEditPatientModalExists();
    const patient = currentUsers.find(u => u.id === patientId && u.role === 'patient');
    if (!patient) return alert('Paciente não encontrado.');
    qs('#edit-patient-id').value = patient.id;
    qs('#edit-patient-name').value = patient.name || '';
    qs('#edit-patient-cpf').value = patient.cpf || '';
    qs('#edit-patient-email').value = patient.email || '';
    qs('#edit-patient-phone').value = patient.phone || '';
    openModal('admin-edit-patient-modal');
}

function saveEditedPatientFromModal() {
    const id = qs('#edit-patient-id').value;
    const name = qs('#edit-patient-name').value.trim();
    const cpf = qs('#edit-patient-cpf').value.replace(/\D/g, '');
    const email = qs('#edit-patient-email').value.trim().toLowerCase();
    const phone = qs('#edit-patient-phone').value.trim();
    const patient = currentUsers.find(u => u.id === id && u.role === 'patient');
    if (!patient) return alert('Paciente não encontrado.');
    // validações simples
    if (!/^\d{11}$/.test(cpf)) return alert('CPF deve ter exatamente 11 dígitos numéricos.');
    // evitar duplicar CPF/email em outro usuário
    const conflict = currentUsers.find(u => (u.cpf === cpf || u.email === email) && u.id !== id);
    if (conflict) return alert('Outro usuário já utiliza este CPF ou Email.');
    patient.name = name;
    patient.cpf = cpf;
    patient.email = email;
    patient.phone = phone;
    localStorage.setItem('users', JSON.stringify(currentUsers));
    alert('Cadastro do paciente atualizado.');
    closeModal('admin-edit-patient-modal');

    // atualizar referências em appointments (se houver)
    currentAppointments.forEach(a => {
        if (a.patientId === id) a.patientName = name;
    });
    localStorage.setItem('appointments', JSON.stringify(currentAppointments));

    renderAdminAppointments();
    loadAnalystDashboard();
    loadPatientDashboard();
}


// ------------------- INICIALIZAÇÃO DE EVENTOS -------------------
function initEventListeners() {
    // masks
    const regTel = qs('#reg-telefone');
    if (regTel) regTel.addEventListener('input', (e) => maskPhone(e.target));

    // register
    const regForm = qs('#register-form');
    if (regForm) regForm.addEventListener('submit', handleRegister);

    // login
    const loginForm = qs('#login-form');
    if (loginForm) loginForm.addEventListener('submit', handleLogin);

    // redefine password
    const redefineBtn = qs('#redefine-senha-btn');
    if (redefineBtn) redefineBtn.addEventListener('click', () => openModal('redefine-password-modal'));
    const redefineForm = qs('#redefine-password-form');
    if (redefineForm) redefineForm.addEventListener('submit', handleRedefinePassword);

    // schedule modal open (botão público "Agendar Agora" e botão paciente)
    const scheduleNowBtn = qs('#schedule-now-btn');
    if (scheduleNowBtn) scheduleNowBtn.addEventListener('click', () => {
        // para novos usuários direciona ao cadastro
        if (!currentUser) { showSection('register-section'); return; }
        fillScheduleModal();
        openModal('schedule-modal');
    });

    const pacienteAgendarBtn = qs('#paciente-agendar-btn');
    if (pacienteAgendarBtn) pacienteAgendarBtn.addEventListener('click', () => {
        if (!currentUser || currentUser.role !== 'patient') {
            alert('Faça login como paciente para agendar.');
            showSection('login-section');
            return;
        }
        fillScheduleModal();
        openModal('schedule-modal');
    });

    // schedule modal fields
    const scheduleAnalyst = qs('#schedule-analyst');
    const scheduleDate = qs('#schedule-date');
    if (scheduleAnalyst) scheduleAnalyst.addEventListener('change', updateAvailableTimes);
    if (scheduleDate) scheduleDate.addEventListener('change', updateAvailableTimes);

    const scheduleForm = qs('#schedule-form');
    if (scheduleForm) scheduleForm.addEventListener('submit', handleScheduleSubmit);

    // payment
    const confirmPayBtn = qs('#confirm-payment-btn');
    if (confirmPayBtn) confirmPayBtn.addEventListener('click', confirmPayment);

    // close schedule modal by clicking background
    qsa('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) modal.classList.remove('active');
        });
    });

    // select prontuario change
    const prontSelect = qs('#prontuario-select');
    if (prontSelect) prontSelect.addEventListener('change', (e) => loadProntuarioContent(e.target.value));

    // initial header buttons
    qsa('a[onclick^="showSection"]').forEach(a => {
        // already set in HTML
    });

    // "Voltar" button from payment
    const backFromPaymentBtn = qs('#payment-section .btn-outline');
    // already present in HTML uses onclick goBackFromPayment
    // ensure function exists on window
    window.goBackFromPayment = goBackFromPayment;

    // ensure schedule modal close function available globally
    window.closeModal = closeModal;
    window.openModal = openModal;
    window.showSection = showSection;
    // expose confirmPayment for HTML button if present
    window.confirmPayment = confirmPayment;

    // exposer funções admin para o HTML (se necessário)
    window.renderAdminAppointments = renderAdminAppointments;
    window.openEditAppointmentModal = openEditAppointmentModal;
    window.openEditPatientModal = openEditPatientModal;
    window.deleteAppointmentById = deleteAppointmentById;

    // garantir que elementos admin (botões) existam e tenham eventos
    const adminBackupBtn = qs('#admin-backup-btn');
    if (adminBackupBtn) adminBackupBtn.addEventListener('click', () => {
        const data = {
            users: currentUsers,
            appointments: currentAppointments,
            pixKey,
            pixValue
        };
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `backup_sistema_${new Date().toISOString().slice(0,10)}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    });

    const adminRegisterAnalystBtn = qs('#admin-register-analyst-btn');
    if (adminRegisterAnalystBtn) adminRegisterAnalystBtn.addEventListener('click', () => {
        // simples prompt para cadastrar analista (pode ser expandido)
        const nome = prompt('Nome do profissional (psicanalista):');
        if (!nome) return;
        const email = prompt('Email do profissional:');
        if (!email) return;
        const cpf = prompt('CPF do profissional (11 dígitos numéricos):');
        if (!/^\d{11}$/.test(cpf)) return alert('CPF inválido.');
        const phone = prompt('Telefone (formato (DD) 9XXXX-XXXX):', '(00) 00000-0000');
        const pass = prompt('Senha (13 caracteres):', '1234567890123');
        const newAnalyst = {
            id: 'analyst-' + Date.now(),
            name: nome,
            cpf,
            email,
            phone,
            password: pass,
            role: 'analyst',
            prontuarioCounter: 0
        };
        currentUsers.push(newAnalyst);
        localStorage.setItem('users', JSON.stringify(currentUsers));
        alert('Psicanalista cadastrado.');
        renderAdminAppointments();
    });

    // quick load patient/dashboard/admin if user already logged
    if (currentUser) {
        if (currentUser.role === 'patient') loadPatientDashboard();
        if (currentUser.role === 'analyst') loadAnalystDashboard();
        if (currentUser.role === 'admin') loadAdminDashboard();
    }

    // render admin table initially
    renderAdminAppointments();

    // render change password button if user logged
    renderChangePasswordButton();
}


// ------------------- ADMIN DASHBOARD HELPER -------------------
function loadAdminDashboard() {
    // exibe informações básicas do admin
    const adminPix = qs('#admin-pix-key-management');
    if (adminPix) {
        adminPix.innerHTML = `<p><strong>PIX Simulado:</strong> ${pixKey} — Valor: R$ ${pixValue.toFixed(2)}</p>`;
    }

    // mostrar painel de gerenciamento se existir admin titular
    const adminCard = qs('#admin-management-card');
    if (adminCard) {
        const isTitle = currentUsers.some(u => u.role === 'admin' && u.isTitle);
        qs('#admin-title-status').textContent = isTitle ? 'Ativo' : 'Inativo';
        adminCard.style.display = isTitle ? 'block' : 'none';
        // preencher lista de admins
        const tbody = qs('#admin-list-table tbody');
        if (tbody) {
            tbody.innerHTML = '';
            currentUsers.filter(u => u.role === 'admin').forEach(a => {
                const tr = document.createElement('tr');
                tr.innerHTML = `<td>${escapeHtml(a.name)}</td><td>${escapeHtml(a.email)}</td><td></td>`;
                const td = tr.querySelector('td:last-child');
                const del = document.createElement('button');
                del.className = 'btn btn-danger btn-sm';
                del.textContent = 'Remover';
                del.onclick = () => {
                    if (!confirm('Remover este administrador?')) return;
                    const idx = currentUsers.findIndex(x => x.id === a.id);
                    if (idx !== -1) currentUsers.splice(idx, 1);
                    localStorage.setItem('users', JSON.stringify(currentUsers));
                    loadAdminDashboard();
                    renderAdminAppointments();
                    alert('Administrador removido.');
                };
                td.appendChild(del);
                tbody.appendChild(tr);
            });
        }
    }

    renderAdminAppointments();

    // adicionar botão "Alterar Senha" no cabeçalho do admin
    renderChangePasswordButton();
}

// ------------------- UTILIDADES ADICIONAIS -------------------

// Função para atualizar todos os dashboards (quando algo muda)
function refreshAllDashboards() {
    renderAdminAppointments();
    if (currentUser && currentUser.role === 'analyst') loadAnalystDashboard();
    if (currentUser && currentUser.role === 'patient') loadPatientDashboard();
}

// ------------------- NOVAS FUNÇÕES: REGISTRAR SENHA E ALTERAR SENHA (ADICIONADAS) -------------------

/*
  registerPasswordForUser(userId, password)
  - Atualiza a senha do usuário com userId e persiste no localStorage.
  - Uso: chamado quando for necessário registrar/atualizar senha programaticamente.
*/
function registerPasswordForUser(userId, password) {
    if (!userId || typeof password !== 'string') return false;
    if (password.length !== 13) {
        alert('Senha deve ter exatamente 13 caracteres.');
        return false;
    }
    const user = currentUsers.find(u => u.id === userId);
    if (!user) return false;
    user.password = password;
    localStorage.setItem('users', JSON.stringify(currentUsers));
    // se o usuário alterado for o currentUser, atualiza também
    if (currentUser && currentUser.id === userId) {
        currentUser.password = password;
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
    }
    return true;
}

/*
  changePasswordForCurrentUser(currentPassword, newPassword)
  - Função de backend do modal: valida currentPassword, valida newPassword (13 chars),
    atualiza e salva no localStorage.
  - Retorna objeto { success: boolean, message: string }
*/
function changePasswordForCurrentUser(currentPassword, newPassword) {
    if (!currentUser) return { success: false, message: 'Nenhum usuário logado.' };
    const user = currentUsers.find(u => u.id === currentUser.id);
    if (!user) return { success: false, message: 'Usuário não encontrado.' };
    if (user.password !== currentPassword) return { success: false, message: 'Senha atual incorreta.' };
    if (!newPassword || newPassword.length !== 13) return { success: false, message: 'A nova senha deve ter exatamente 13 caracteres.' };
    user.password = newPassword;
    // persistir
    localStorage.setItem('users', JSON.stringify(currentUsers));
    currentUser.password = newPassword;
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    return { success: true, message: 'Senha alterada com sucesso.' };
}

// ------------------- MODAL DE ALTERAR SENHA (APARECE NA ÁREA DE PERFIL) -------------------

// Cria modal no DOM (se ainda não existir)
function ensureChangePasswordModalExists() {
    if (qs('#change-password-modal')) return;
    const modal = document.createElement('div');
    modal.id = 'change-password-modal';
    modal.className = 'modal';
    modal.style.zIndex = '9999';
    modal.innerHTML = `
        <div class="modal-content" style="max-width:420px; padding:18px;">
            <h3 class="form-title">Alterar Senha</h3>
            <form id="change-password-form">
                <div class="form-group">
                    <label for="current-password">Senha Atual</label>
                    <input type="password" id="current-password" class="form-control" required />
                </div>
                <div class="form-group">
                    <label for="new-password">Nova Senha (13 caracteres)</label>
                    <input type="password" id="new-password" class="form-control" required />
                </div>
                <div class="form-group">
                    <label for="confirm-new-password">Confirmar Nova Senha</label>
                    <input type="password" id="confirm-new-password" class="form-control" required />
                </div>
                <div style="display:flex; gap:10px; justify-content:flex-end; margin-top:12px;">
                    <button type="button" class="btn btn-outline" id="change-pass-cancel-btn">Cancelar</button>
                    <button type="submit" class="btn btn-primary">Salvar Nova Senha</button>
                </div>
            </form>
            <p style="font-size:12px; color:#666; margin-top:8px;">A senha deve conter exatamente 13 caracteres. Ela será salva localmente (localStorage).</p>
        </div>
    `;
    document.body.appendChild(modal);

    // eventos
    qs('#change-pass-cancel-btn').addEventListener('click', () => closeModal('change-password-modal'));
    qs('#change-password-form').addEventListener('submit', (e) => {
        e.preventDefault();
        handleChangePasswordFormSubmit();
    });
}

function openChangePasswordModal() {
    if (!currentUser) return alert('Faça login para alterar sua senha.');
    ensureChangePasswordModalExists();
    // limpar campos
    qs('#current-password').value = '';
    qs('#new-password').value = '';
    qs('#confirm-new-password').value = '';
    openModal('change-password-modal');
}

function handleChangePasswordFormSubmit() {
    const currentPass = qs('#current-password').value;
    const newPass = qs('#new-password').value;
    const confirm = qs('#confirm-new-password').value;
    if (newPass !== confirm) return alert('A confirmação da senha não coincide.');
    const res = changePasswordForCurrentUser(currentPass, newPass);
    if (!res.success) return alert(res.message);
    alert(res.message);
    closeModal('change-password-modal');
    // atualizar botões/estado
    updateAuthButtons();
}

// ------------------- ADICIONAR/REMOVER BOTÃO "ALTERAR SENHA" NAS ÁREAS (DYNAMICO) -------------------

// Insere um botão "Alterar Senha" nas áreas (patient-dashboard, analyst-dashboard, admin-dashboard)
function renderChangePasswordButton() {
    // remover quaisquer botões anteriores para evitar duplicação
    removeChangePasswordButton();

    if (!currentUser) return;

    // determinar onde inserir: no header da seção do dashboard
    let container = null;
    if (currentUser.role === 'patient') container = qs('#patient-dashboard .dashboard-header');
    else if (currentUser.role === 'analyst') container = qs('#analyst-dashboard .dashboard-header');
    else if (currentUser.role === 'admin') container = qs('#admin-dashboard .dashboard-header');

    if (!container) return;

    const btn = document.createElement('button');
    btn.className = 'btn btn-outline';
    btn.id = 'change-password-btn';
    btn.style.marginLeft = '10px';
    btn.textContent = 'Alterar Senha';
    btn.onclick = () => openChangePasswordModal();

    container.appendChild(btn);
    // garantir modal pronto
    ensureChangePasswordModalExists();
}

function removeChangePasswordButton() {
    const existing = qs('#change-password-btn');
    if (existing) existing.remove();
}

// ------------------- UTILITÁRIAS DE SENHA PARA OUTRAS AÇÕES -------------------
// Essas funções permitem alteração de senha por admin (caso queira implementar depois),
// ou registro programático sem expor senhas no código fonte.

// Exemplo: atualizar senha de qualquer usuário (apenas para uso restrito/admin)
// function adminSetUserPassword(userId, newPass) { ... } // NÃO exposta por UI agora

// ------------------- EXECUÇÃO INICIAL -------------------
setupInitialData();
updateAuthButtons();
initEventListeners();
// se o usuário estiver logado, direciona à sua área automaticamente
if (currentUser) {
    if (currentUser.role === 'patient') {
        loadPatientDashboard();
        showSection('patient-dashboard');
    } else if (currentUser.role === 'analyst') {
        loadAnalystDashboard();
        showSection('analyst-dashboard');
    } else if (currentUser.role === 'admin') {
        loadAdminDashboard();
        showSection('admin-dashboard');
    } else showSection('hero-section');
} else {
    showSection('hero-section');
}