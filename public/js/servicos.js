const API = "/servicos";

const form = document.getElementById("form-servico");
const inputId = document.getElementById("id");
const inputNome = document.getElementById("nome");
const inputPreco = document.getElementById("preco");
const inputDuracao = document.getElementById("duracaoMin");
const lista = document.getElementById("lista");
const mensagem = document.getElementById("mensagem");
const tituloForm = document.getElementById("titulo-form");
const btnCancelar = document.getElementById("btn-cancelar");

function mostrarMensagem(texto, tipo) {
  mensagem.textContent = texto;
  mensagem.className = tipo;
}

// Junta os erros do Zod ou o erro simples da API
function textoDoErro(dados) {
  if (Array.isArray(dados.erros)) {
    return dados.erros.map((e) => e.message).join(" | ");
  }
  return dados.erro || "Erro inesperado";
}

// READ
async function carregar() {
  try {
    const resposta = await fetch(API);
    const servicos = await resposta.json();
    renderizar(servicos);
  } catch {
    mostrarMensagem("Não foi possível conectar ao servidor.", "erro");
  }
}

function renderizar(servicos) {
  lista.innerHTML = "";

  if (servicos.length === 0) {
    const vazio = document.createElement("li");
    vazio.textContent = "Nenhum serviço cadastrado.";
    lista.appendChild(vazio);
    return;
  }

  servicos.forEach((s) => {
    const li = document.createElement("li");

    const info = document.createElement("span");
    // textContent evita que texto digitado vire HTML
    info.textContent =
      `${s.nome} — ${Number(s.preco).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL",
      })} — ${s.duracaoMin} min`;

    const acoes = document.createElement("div");
    acoes.className = "acoes";

    const btnEditar = document.createElement("button");
    btnEditar.textContent = "Editar";
    btnEditar.className = "pequeno secundario";
    btnEditar.addEventListener("click", () => iniciarEdicao(s));

    const btnExcluir = document.createElement("button");
    btnExcluir.textContent = "Excluir";
    btnExcluir.className = "pequeno";
    btnExcluir.addEventListener("click", () => excluir(s.id));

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
    preco: Number(inputPreco.value),
    duracaoMin: Number(inputDuracao.value),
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

    mostrarMensagem(editando ? "Serviço atualizado!" : "Serviço criado!", "sucesso");
    limparFormulario();
    carregar();
  } catch {
    mostrarMensagem("Não foi possível conectar ao servidor.", "erro");
  }
});

// Preenche o formulário para editar
function iniciarEdicao(servico) {
  inputId.value = servico.id;
  inputNome.value = servico.nome;
  inputPreco.value = servico.preco;
  inputDuracao.value = servico.duracaoMin;
  tituloForm.textContent = "Editar serviço";
  btnCancelar.hidden = false;
  inputNome.focus();
}

function limparFormulario() {
  form.reset();
  inputId.value = "";
  tituloForm.textContent = "Novo serviço";
  btnCancelar.hidden = true;
}

btnCancelar.addEventListener("click", () => {
  limparFormulario();
  mostrarMensagem("", "");
});

// DELETE
async function excluir(id) {
  if (!confirm("Excluir este serviço?")) return;

  try {
    const resposta = await fetch(`${API}/${id}`, { method: "DELETE" });

    if (!resposta.ok) {
      const corpo = await resposta.json();
      mostrarMensagem(textoDoErro(corpo), "erro");
      return;
    }

    mostrarMensagem("Serviço excluído.", "sucesso");
    carregar();
  } catch {
    mostrarMensagem("Não foi possível conectar ao servidor.", "erro");
  }
}

carregar();