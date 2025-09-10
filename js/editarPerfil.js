// Função para obter dados do usuário
function getUser() {
  try {
    const user = localStorage.getItem("user");
    return user ? JSON.parse(user) : null;
  } catch (error) {
    console.error("Erro ao obter dados do usuário:", error);
    return null;
  }
}

// Função para carregar os dados do usuário no formulário
function loadUserData() {
  const user = getUser();

  if (!user) {
    console.warn("Usuário não encontrado, redirecionando para login...");
    window.location.href = "login.html";
    return;
  }

  try {
    const nomeInput = document.getElementById("nome");
    const emailInput = document.getElementById("email");
    const instrumentacaoInput = document.getElementById("instrumentacao");

    if (nomeInput) nomeInput.value = user.name || user.nome || "";
    if (emailInput) emailInput.value = user.email || "";

    // Se tiver instrumentos no usuário, selecionar no select
    if (instrumentacaoInput) {
      if (user.instruments && user.instruments.length > 0) {
        instrumentacaoInput.value = user.instruments[0];
      } else if (user.instrumentacao) {
        instrumentacaoInput.value = user.instrumentacao;
      }
    }

    // Atualizar mensagem de boas-vindas se existir
    const welcomeElement = document.getElementById("welcome");
    if (welcomeElement) {
      welcomeElement.textContent = `Bem-vindo, ${user.name || user.nome || "Usuário"}!`;
    }

    console.log("Dados do usuário carregados com sucesso");
  } catch (error) {
    console.error("Erro ao carregar dados no formulário:", error);
  }
}

// Função para salvar as alterações do perfil
async function saveProfile(event) {
  event.preventDefault();

  const user = getUser();

  if (!user || !user.email) {
    alert("Sessão expirada. Faça login novamente.");
    window.location.href = "login.html";
    return;
  }

  // Obter valores do formulário com checagem de null
  const senhaAtualInput = document.getElementById("senhaAtual");
  const senhaNovaInput = document.getElementById("senhaNova");
  const confirmarSenhaInput = document.getElementById("confirmarSenhaNova");
  const instrumentacaoInput = document.getElementById("instrumentacao");

  const senhaAtual = senhaAtualInput ? senhaAtualInput.value : "";
  const senhaNova = senhaNovaInput ? senhaNovaInput.value : "";
  const confirmarSenhaNova = confirmarSenhaInput ? confirmarSenhaInput.value : "";
  const instrumentacao = instrumentacaoInput ? instrumentacaoInput.value : "";

  // Validações
  if (!senhaAtual) {
    alert("É necessário informar a senha atual para fazer alterações!");
    return;
  }

  if (!senhaNova) {
    alert("Informe uma nova senha!");
    return;
  }

  if (senhaNova !== confirmarSenhaNova) {
    alert("As senhas novas não coincidem!");
    return;
  }

  // Preparar dados para enviar
  const updateData = {
    currentPassword: senhaAtual,
    password: senhaNova,
    email: user.email,
  };

  if (instrumentacao) {
    updateData.instruments = [instrumentacao];
  }

  try {
    const response = await fetch("http://localhost:3000/users/update", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(updateData),
    });

    const result = await response.json();
    console.log("Resposta da API:", result);

    // Suporte a diferentes formatos de retorno
    const updateSuccess =
      (Array.isArray(result) && result[1] > 0) || // Sequelize [null, 1]
      (Array.isArray(result) && result[0] > 0) || // Sequelize [1]
      (result && (result.success || result.user));

    if (updateSuccess) {
      const currentUser = getUser();
      const updatedUser = {
        ...currentUser,
        instruments: updateData.instruments || currentUser.instruments,
        ...(result.user || {}), // se o backend mandar user atualizado
      };
      localStorage.setItem("user", JSON.stringify(updatedUser));

      alert("Perfil atualizado com sucesso! Por favor, faça login novamente.");
      localStorage.removeItem("user");
      window.location.href = "login.html";
    } else {
      alert("Nenhuma alteração realizada. Veja o console para detalhes.");
    }
  } catch (error) {
    console.error("Erro ao salvar perfil:", error);
    alert("Erro ao conectar com o servidor. Tente novamente.");
  }
}

function logout() {
  // Remove os dados do usuário do localStorage
  localStorage.removeItem("user");

  // Redireciona para a página de login
  window.location.href = "login.html";
}

// Configurar event listeners quando o DOM estiver carregado
document.addEventListener("DOMContentLoaded", function () {
  // Carregar dados do usuário
  loadUserData();

  // Configurar submit do formulário
  const form = document.querySelector("form");
  if (form) {
    form.addEventListener("submit", saveProfile);
  }
});


