// URL do endpoint
const API_URL = 'http://localhost:3000/users/pending';

// Função para buscar usuários pendentes
async function fetchPendingUsers() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error(`Erro HTTP: ${response.status}`);
        }

        const users = await response.json();
        return users;
    } catch (error) {
        console.error('Falha ao buscar usuários pendentes:', error);
        // Exibir mensagem de erro para o usuário
        showErrorMessage('Não foi possível carregar os cadastros pendentes. Verifique sua conexão e tente novamente.');
        return [];
    }
}

// Função para exibir mensagem de erro
function showErrorMessage(message) {
    const main = document.querySelector('main');
    if (!main) return;

    main.innerHTML = `
        <div class="error-message">
            <p>${message}</p>
        </div>
    `;
}

// Função para criar um card de usuário
function createUserCard(user) {
    const card = document.createElement('section');
    card.className = 'cardAutocadastro';
    card.dataset.userId = user.id;
    card.dataset.userEmail = user.email; // Adicionando email como data attribute

    // Formatar os instrumentos (assumindo que é um array)
    const instrumentsHTML = Array.isArray(user.instruments)
        ? user.instruments.map(instr => `<p>${instr}</p>`).join('')
        : `<p>${user.instruments || 'Não informado'}</p>`;

    card.innerHTML = `
        <div class="autocadastroCampo nome">
            <p>${user.name || 'Nome não informado'}</p>
        </div>
        <div class="autocadastroCampo email">
            <p>${user.email || 'Email não informado'}</p>
        </div>
        <div class="autocadastroCampo instrumentos">
            ${instrumentsHTML}
        </div>
        <div class="autocadastroBotao">
            <button class="botaoAceitar" data-user-email="${user.email}">
                <svg width="15" height="12" viewBox="0 0 15 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M4.84324 12C4.41746 12.0002 4.00911 11.8126 3.70828 11.4787L0.276913 7.67744C-0.0923043 7.26814 -0.0923043 6.60467 0.276913 6.19536C0.646249 5.78619 1.24494 5.78619 1.61428 6.19536L4.84324 9.77374L13.3857 0.306878C13.7551 -0.102293 14.3538 -0.102293 14.7231 0.306878C15.0923 0.716179 15.0923 1.37966 14.7231 1.78896L5.97821 11.4787C5.67738 11.8126 5.26903 12.0002 4.84324 12Z" fill="#00FF00"/>
                </svg>
                Aceitar
            </button>
            <button class="botaoRecusar" data-user-email="${user.email}">
                <svg width="13" height="12" viewBox="0 0 13 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M7.64882 5.99999L12.762 1.28068C13.0793 0.987705 13.0793 0.512692 12.762 0.219735C12.4446 -0.0732451 11.93 -0.0732451 11.6126 0.219735L6.49999 4.93953L1.38741 0.219735C1.07001 -0.0732451 0.555417 -0.0732451 0.238047 0.219735C-0.0793235 0.512716 -0.0793489 0.987728 0.238047 1.28068L5.35116 5.99999L0.238047 10.7193C-0.0793489 11.0123 -0.0793489 11.4873 0.238047 11.7803C0.555442 12.0732 1.07004 12.0732 1.38741 11.7803L6.49999 7.06045L11.6126 11.7803C11.93 12.0732 12.4446 12.0732 12.7619 11.7803C13.0793 11.4873 13.0793 11.0123 12.7619 10.7193L7.64882 5.99999Z" fill="#FF0000"/>
                </svg>   
                Recusar
            </button>
        </div>
    `;

    return card;
}

// Função para renderizar todos os cards dentro da main
function renderUserCards(users) {
    const main = document.querySelector('main');
    if (!main) {
        console.error('Elemento main não encontrado no DOM');
        return;
    }

    // Limpar main antes de adicionar novos cards
    main.innerHTML = '';

    if (users.length === 0) {
        main.innerHTML = `
            <div class="empty-state">
                <p>Não há cadastros pendentes no momento.</p>
            </div>
        `;
        return;
    }

    // Criar container para os cards dentro da main
    const cardsContainer = document.createElement('div');
    cardsContainer.className = 'cards-container';

    // Adicionar cada card ao container
    users.forEach(user => {
        const card = createUserCard(user);
        cardsContainer.appendChild(card);
    });

    // Adicionar o container de cards à main
    main.appendChild(cardsContainer);

    // Adicionar event listeners aos botões
    addButtonListeners();
}

// Função para adicionar event listeners aos botões
function addButtonListeners() {
    // Botões de aceitar
    document.querySelectorAll('.botaoAceitar').forEach(button => {
        button.addEventListener('click', handleAccept);
    });

    // Botões de recusar
    document.querySelectorAll('.botaoRecusar').forEach(button => {
        button.addEventListener('click', handleReject);
    });
}

// Função para lidar com a aceitação de um usuário
async function handleAccept(event) {
    const userEmail = event.currentTarget.dataset.userEmail;
    const card = event.currentTarget.closest('.cardAutocadastro');

    try {
        // Desabilitar botões durante a requisição
        toggleButtons(card, true);

        // Fazer requisição para aceitar o usuário
        const response = await fetch('http://localhost:3000/users/update-status', {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                email: userEmail,
                status: 'approved' // Usando o status que seu service espera
            })
        });

        if (!response.ok) {
            throw new Error(`Erro HTTP: ${response.status}`);
        }

        // Remover card da lista após sucesso
        card.remove();

        // Verificar se ainda há cards
        const remainingCards = document.querySelectorAll('.cardAutocadastro');
        if (remainingCards.length === 0) {
            const main = document.querySelector('main');
            if (main) {
                main.innerHTML = `
                    <div class="empty-state">
                        <p>Não há cadastros pendentes no momento.</p>
                    </div>
                `;
            }
        }

    } catch (error) {
        console.error('Falha ao aceitar usuário:', error);
        alert('Não foi possível aceitar o usuário. Tente novamente.');
        // Reabilitar botões em caso de erro
        toggleButtons(card, false);
    }
}

// Função para lidar com a rejeição de um usuário
async function handleReject(event) {
    const userEmail = event.currentTarget.dataset.userEmail;
    const card = event.currentTarget.closest('.cardAutocadastro');

    try {
        // Desabilitar botões durante a requisição
        toggleButtons(card, true);

        // Fazer requisição para recusar o usuário
        const response = await fetch('http://localhost:3000/users/update-status', {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                email: userEmail,
                status: 'rejected' // Usando o status que seu service espera
            })
        });

        if (!response.ok) {
            throw new Error(`Erro HTTP: ${response.status}`);
        }

        // Remover card da lista após sucesso
        card.remove();

        // Verificar se ainda há cards
        const remainingCards = document.querySelectorAll('.cardAutocadastro');
        if (remainingCards.length === 0) {
            const main = document.querySelector('main');
            if (main) {
                main.innerHTML = `
                    <div class="empty-state">
                        <p>Não há cadastros pendentes no momento.</p>
                    </div>
                `;
            }
        }

    } catch (error) {
        console.error('Falha ao recusar usuário:', error);
        alert('Não foi possível recusar o usuário. Tente novamente.');
        // Reabilitar botões em caso de erro
        toggleButtons(card, false);
    }
}

// Função para habilitar/desabilitar botões durante as requisições
function toggleButtons(card, disabled) {
    const buttons = card.querySelectorAll('button');
    buttons.forEach(button => {
        button.disabled = disabled;
    });
}

// Função para inicializar a aplicação
async function init() {
    const users = await fetchPendingUsers();
    renderUserCards(users);
}

// Inicializar a aplicação quando o DOM estiver carregado
document.addEventListener('DOMContentLoaded', init);



function getUser() {
    const user = localStorage.getItem("user");
    return user ? JSON.parse(user) : null;
}

function logout() {
    // Remove os dados do usuário do localStorage
    localStorage.removeItem("user");

    // Redireciona para a página de login
    window.location.href = "login.html";
}
window.onload = () => {
    const user = getUser();

    if (!user) {
        window.location.href = "login.html";
    } else {
        document.getElementById("nomeUser").textContent = ` ${user.name}`;
    }
};