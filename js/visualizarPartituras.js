function getUser() {
  const user = localStorage.getItem("user");
  return user ? JSON.parse(user) : null;
}
window.onload = () => {

};

function logout() {
  // Remove os dados do usuário do localStorage
  localStorage.removeItem("user");

  // Redireciona para a página de login
  window.location.href = "login.html";
}

const cifraList = document.getElementById('cifraList');

async function fetchCifras() {
  cifraList.innerHTML = '';
  try {
    const response = await fetch('http://localhost:3000/cifras/list');
    if (!response.ok) throw new Error('Erro ao buscar cifras');
    const cifras = await response.json();

    cifras.forEach(cifra => {
      const li = document.createElement('li');
      li.innerHTML = `
  <div class="cifra-card">
    <div class="cifra-info">
      <h3>${cifra.title}</h3>
      <p>
        <span>🎼 Compositor:</span> ${cifra.composer || 'N/A'}<br>
        <span>🎹 Instrumentação:</span> ${cifra.instrumentation || 'N/A'}
      </p>
    </div>
    <button class="btn-download" onclick="downloadCifra(${cifra.id}, '${cifra.title}')">
      ⬇️ Baixar PDF
    </button>
  </div>
`;

      cifraList.appendChild(li);
    });
  } catch (err) {
    result.textContent = err.message;
  }
}


async function downloadCifra(id, title) {
  try {
    const response = await fetch(`http://localhost:3000/cifras/download/${id}`);
    if (!response.ok) throw new Error('Erro ao baixar cifra');

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = `${title}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
  } catch (err) {
    result.textContent = err.message;
  }
}

window.onload = () => {
  const user = getUser();
  fetchCifras();

  if (!user) {
    window.location.href = "login.html";
  } else {
    document.getElementById("welcome").textContent = `Bem-vindo, ${user.name}!`;
    document.getElementById("nomeUser").textContent = ` ${user.name}`;
  }
};
