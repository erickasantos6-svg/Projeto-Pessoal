const API = "/agendamentos";

const form = document.getElementById("form-agendamento");
const inputId = document.getElementById("id");
const selectCliente = document.getElementById("cliente");
const selectServico = document.getElementById("servico");
const inputDataHora = document.getElementById("dataHora");
const selectStatus = document.getElementById("status");
const blocoStatus = document.getElementById("bloco-status");
const lista = document.getElementById("lista");
const mensagem = document.getElementById("mensagem");
const tituloForm = document.getElementById("titulo-form");
const btnCancelar = document.getElementById("btn-cancelar");

const NOMES_STATUS = {
  AGENDADO: "Agendado",
  CONCLUIDO: "Concluído",
  CANCELADO: "Cancelado",
};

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

// "2026-12-20T13:00:00.000Z" -> "20/12/2026 10:00" conversão para horário do navegador
function formatarDataHora(iso) {
  return new Date(iso).toLocaleString("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

// ISO -> formato do campo datetime-local ("2026-12-20T10:00")
function paraCampoLocal(iso) {
  const d = new Date(iso);
  const dois = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}T${dois(d.getHours())}:${dois(d.getMinutes())}`;
}

// Preenche os <select> com clientes e serviços
async function carregarOpcoes() {
  try {
    const [respClientes, respServicos] = await Promise.all([
      fetch("/clientes"),
      fetch("/servicos"),
    ]);
    const clientes = await respClientes.json();
    const servicos = await respServicos.json();

    selectCliente.innerHTML = "";
    selectServico.innerHTML = "";

    clientes.forEach((c) => selectCliente.add(new Option(c.nome, c.id)));
    servicos.forEach((s) => selectServico.add(new Option(s.nome, s.id)));

    if (clientes.length === 0 || servicos.length === 0) {
      mostrarMensagem("Cadastre ao menos um cliente e um serviço antes de agendar.", "erro");
    }
  } catch (erro) {
    console.error(erro);
    mostrarMensagem("Não foi possível conectar ao servidor.", "erro");
  }
}

// READ (já vem com cliente e serviço por causa do include)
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

function renderizar(agendamentos) {
  lista.innerHTML = "";

  if (agendamentos.length === 0) {
    const vazio = document.createElement("li");
    vazio.textContent = "Nenhum agendamento.";
    lista.appendChild(vazio);
    return;
  }

  agendamentos.forEach((a) => {
    const li = document.createElement("li");

    const detalhes = document.createElement("div");
    detalhes.className = "detalhes";

    const linha1 = document.createElement("strong");
    linha1.textContent = formatarDataHora(a.dataHora);

    const linha2 = document.createElement("span");
    linha2.textContent = `${a.cliente.nome} — ${a.servico.nome}`;

    const linha3 = document.createElement("small");
    linha3.textContent = Number(a.servico.preco).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    }) + " · ";

    const status = document.createElement("span");
    status.className = `status ${a.status}`;
    status.textContent = NOMES_STATUS[a.status];
    linha3.appendChild(status);

    detalhes.append(linha1, linha2, linha3);

    const acoes = document.createElement("div");
    acoes.className = "acoes";

    const btnEditar = document.createElement("button");
    btnEditar.textContent = "Editar";
    btnEditar.className = "pequeno secundario";
    btnEditar.addEventListener("click", () => iniciarEdicao(a));

    const btnExcluir = document.createElement("button");
    btnExcluir.textContent = "Excluir";
    btnExcluir.className = "pequeno";
    btnExcluir.addEventListener("click", () => excluir(a.id));

    acoes.append(btnEditar, btnExcluir);
    li.append(detalhes, acoes);
    lista.appendChild(li);
  });
}

// CREATE e UPDATE
form.addEventListener("submit", async (evento) => {
  evento.preventDefault();

  const editando = inputId.value !== "";

  const dados = {
    clienteId: Number(selectCliente.value),
    servicoId: Number(selectServico.value),
    // converte o horário do navegador para ISO (UTC), evitando deslocamento
    dataHora: new Date(inputDataHora.value).toISOString(),
  };
  if (editando) dados.status = selectStatus.value;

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

    mostrarMensagem(editando ? "Agendamento atualizado!" : "Agendamento criado!", "sucesso");
    limparFormulario();
    carregar();
  } catch (erro) {
    console.error(erro);
    mostrarMensagem("Não foi possível conectar ao servidor.", "erro");
  }
});

function iniciarEdicao(a) {
  inputId.value = a.id;
  selectCliente.value = a.clienteId;
  selectServico.value = a.servicoId;
  inputDataHora.value = paraCampoLocal(a.dataHora);
  selectStatus.value = a.status;
  blocoStatus.hidden = false;
  tituloForm.textContent = "Editar agendamento";
  btnCancelar.hidden = false;
}

function limparFormulario() {
  form.reset();
  inputId.value = "";
  blocoStatus.hidden = true;
  tituloForm.textContent = "Novo agendamento";
  btnCancelar.hidden = true;
}

btnCancelar.addEventListener("click", () => {
  limparFormulario();
  mostrarMensagem("", "");
});

// DELETE
async function excluir(id) {
  if (!confirm("Excluir este agendamento?")) return;

  try {
    const resposta = await fetch(`${API}/${id}`, { method: "DELETE" });

    if (!resposta.ok) {
      const corpo = await resposta.json();
      mostrarMensagem(textoDoErro(corpo), "erro");
      return;
    }

    mostrarMensagem("Agendamento excluído.", "sucesso");
    carregar();
  } catch (erro) {
    console.error(erro);
    mostrarMensagem("Não foi possível conectar ao servidor.", "erro");
  }
}

carregarOpcoes().then(carregar);