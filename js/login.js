async function handleLogin(email, password) {
  const res = await fetch("http://localhost:3000/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password })
  });

  const data = await res.json();

  if (data.status !== "approved") {
    alert("Seu cadastro ainda não existe ou está pendente de aprovação.");
    return;
  }

  // Salva no localStorage
  localStorage.setItem("user", JSON.stringify(data));

  if(data.email === "exemplo1@gmail.com") {
    // Redireciona para o dashboard
    window.location.href = "index.html";
  } else {
    window.location.href = "indexAluno.html";
  }
}


document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('loginForm');

  loginForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    handleLogin(email, password);

  });
});
