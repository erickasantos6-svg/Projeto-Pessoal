const API = "/clientes";

const form = document.getElementById("form-cliente");
const inputId = document.getElementById("id");
const inputNome = document.getElementById("nome");
const inputTelefone = document.getElementById("telefone");
const lista = document.getElementById("lista");
const mensagem = document.getElementById("mensagem");
const tituloForm = document.getElementById("titulo-form");
const btnCancelar = document.getElementById("btn-cancelar");

function mostrarMensagem(texto, tipo) {
  mensagem.textContent = texto;
  mensagem.className = tipo;
}

function textoDoErro(dados) {
  if (Array.isArray(dados.erros)) {
    return dados.erros.map((e) => e.message).join(" | ");
  }
  return dados.erro || "Erro inesperado";
}

// 71999998888 -> (71) 99999-8888
function formatarTelefone(tel) {
  const n = String(tel).replace(/\D/g, "");
  if (n.length === 11) return `(${n.slice(0, 2)}) ${n.slice(2, 7)}-${n.slice(7)}`;
  if (n.length === 10) return `(${n.slice(0, 2)}) ${n.slice(2, 6)}-${n.slice(6)}`;
  return tel;
}

// READ
async function carregar() {
  try {
    const resposta = await fetch(API);
    const dados = await resposta.json();

    if (!resposta.ok) {
      mostrarMensagem(textoDoErro(dados), "erro");
      return;
    }
    renderizar(dados);
  } catch (erro) {
    console.error(erro);
    mostrarMensagem("Não foi possível conectar ao servidor.", "erro");
  }
}

function renderizar(clientes) {
  lista.innerHTML = "";

  if (clientes.length === 0) {
    const vazio = document.createElement("li");
    vazio.textContent = "Nenhum cliente cadastrado.";
    lista.appendChild(vazio);
    return;
  }

  clientes.forEach((c) => {
    const li = document.createElement("li");

    const info = document.createElement("span");
    info.textContent = `${c.nome} — ${formatarTelefone(c.telefone)}`;

    const acoes = document.createElement("div");
    acoes.className = "acoes";

    const btnEditar = document.createElement("button");
    btnEditar.textContent = "Editar";
    btnEditar.className = "pequeno secundario";
    btnEditar.addEventListener("click", () => iniciarEdicao(c));

    const btnExcluir = document.createElement("button");
    btnExcluir.textContent = "Excluir";
    btnExcluir.className = "pequeno";
    btnExcluir.addEventListener("click", () => excluir(c.id));

    acoes.append(btnEditar, btnExcluir);
    li.append(info, acoes);
    lista.appendChild(li);
  });
}

// CREATE e UPDATE
form.addEventListener("submit", async (evento) => {
  evento.preventDefault();

  const dados = {
    nome: inputNome.value,
    telefone: inputTelefone.value,
  };

  const editando = inputId.value !== "";
  const url = editando ? `${API}/${inputId.value}` : API;
  const metodo = editando ? "PUT" : "POST";

  try {
    const resposta = await fetch(url, {
      method: metodo,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(dados),
    });

    const corpo = await resposta.json();

    if (!resposta.ok) {
      mostrarMensagem(textoDoErro(corpo), "erro");
      return;
    }

    mostrarMensagem(editando ? "Cliente atualizado!" : "Cliente criado!", "sucesso");
    limparFormulario();
    carregar();
  } catch (erro) {
    console.error(erro);
    mostrarMensagem("Não foi possível conectar ao servidor.", "erro");
  }
});

function iniciarEdicao(cliente) {
  inputId.value = cliente.id;
  inputNome.value = cliente.nome;
  inputTelefone.value = formatarTelefone(cliente.telefone);
  tituloForm.textContent = "Editar cliente";
  btnCancelar.hidden = false;
  inputNome.focus();
}

function limparFormulario() {
  form.reset();
  inputId.value = "";
  tituloForm.textContent = "Novo cliente";
  btnCancelar.hidden = true;
}

btnCancelar.addEventListener("click", () => {
  limparFormulario();
  mostrarMensagem("", "");
});

// DELETE
async function excluir(id) {
  if (!confirm("Excluir este cliente?")) return;

  try {
    const resposta = await fetch(`${API}/${id}`, { method: "DELETE" });

    if (!resposta.ok) {
      const corpo = await resposta.json();
      mostrarMensagem(textoDoErro(corpo), "erro");
      return;
    }

    mostrarMensagem("Cliente excluído.", "sucesso");
    carregar();
  } catch (erro) {
    console.error(erro);
    mostrarMensagem("Não foi possível conectar ao servidor.", "erro");
  }
}

carregar();