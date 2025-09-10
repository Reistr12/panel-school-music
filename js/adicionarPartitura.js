const form = document.getElementById('uploadForm');
const result = document.getElementById('result');
const cifraList = document.getElementById('cifraList');

// Upload de cifra
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const formData = new FormData(form);

  try {
    const response = await fetch('http://localhost:3000/cifras/upload', {
      method: 'POST',
      body: formData
    });

    if (!response.ok) throw new Error('Erro ao enviar a cifra');

    const data = await response.json();
    result.textContent = 'Cifra enviada com sucesso!';
    form.reset();
    fetchCifras(); // atualizar lista
  } catch (err) {
    result.textContent = err.message;
  }
});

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
    document.getElementById("welcome").textContent = `Bem-vindo, ${user.name}!`;
    document.getElementById("nome").textContent = ` ${user.name}`;
  }

  if (user.email === "exemplo1@gmail.com") {
    window.location.href = "index.html";
  } else {
    window.location.href = "aluno.html";
  }
};