const CHAVE_CARROS_LAVACAO = "supGas.carros";
const CHAVE_CARROS_MECANICA = "supGas.carros.mecanica";
const CHAVE_ATENDIMENTOS = "supGas.mecanica";

const formMecanica = document.getElementById("form-mecanica");
const idCarroInput = document.getElementById("id-carro");
const placaInput = document.getElementById("placa-mecanica");
const idClienteInput = document.getElementById("id-cliente");
const modeloInput = document.getElementById("modelo-mecanica");
const corInput = document.getElementById("cor-mecanica");
const sugestoesCarros = document.getElementById("sugestoes-carros");
const horaEntradaInput = document.getElementById("hora-entrada");
const horaSaidaInput = document.getElementById("hora-saida");
const tabelaMecanica = document.getElementById("tabela-mecanica");
const mensagemMecanica = document.getElementById("mensagem-mecanica");
const btnSalvar = document.getElementById("btn-salvar-mecanica");
const btnCancelar = document.getElementById("btn-cancelar-edicao");

let carrosMecanica = [];
let carrosLavacao = [];
let atendimentos = [];
let atendimentoEmEdicao = null;
let proximoId = 1;
let ultimaSugestaoAplicada = null;

function mostrarMensagem(texto, erro = false) {
  mensagemMecanica.textContent = texto;
  mensagemMecanica.className = erro ? "msg erro" : "msg ok";
}

function lerListaSalva(chave, descricao) {
  const conteudo = localStorage.getItem(chave);
  if (!conteudo) return [];

  const lista = JSON.parse(conteudo);
  if (!Array.isArray(lista)) {
    throw new Error(`A lista de ${descricao} salva no navegador está inválida.`);
  }
  return lista;
}

function normalizarPlaca(placa) {
  return String(placa || "").trim().toUpperCase();
}

function inicializarDados() {
  try {
    carrosMecanica = lerListaSalva(CHAVE_CARROS_MECANICA, "carros da Mecânica");
    atendimentos = lerListaSalva(CHAVE_ATENDIMENTOS, "atendimentos");
    proximoId = atendimentos.reduce(
      (maiorId, atendimento) => Math.max(maiorId, atendimento.idRegistro || 0),
      0,
    ) + 1;
  } catch (erro) {
    mostrarMensagem(`Não foi possível carregar os dados da Mecânica: ${erro.message}`, true);
    btnSalvar.disabled = true;
    return;
  }

  carregarCarrosSugeridos();
  atualizarSugestoes();
  renderizarAtendimentos();
}

function carregarCarrosSugeridos() {
  try {
    carrosLavacao = lerListaSalva(CHAVE_CARROS_LAVACAO, "carros da Lavação");
  } catch (erro) {
    carrosLavacao = [];
    mostrarMensagem(`Não foi possível carregar sugestões da Lavação: ${erro.message}`, true);
  }
}

function listarCarrosSugeridos() {
  const porPlaca = new Map();
  const carrosDosAtendimentos = atendimentos.filter((atendimento) => atendimento.placa);
  const fontes = [carrosMecanica, carrosDosAtendimentos, carrosLavacao];

  for (const fonte of fontes) {
    for (const carro of fonte) {
      const placa = normalizarPlaca(carro.placa);
      if (placa && !porPlaca.has(placa)) {
        porPlaca.set(placa, { ...carro, placa });
      }
    }
  }
  return [...porPlaca.values()];
}

function atualizarSugestoes() {
  sugestoesCarros.innerHTML = "";

  for (const carro of listarCarrosSugeridos()) {
    const opcao = document.createElement("option");
    opcao.value = carro.placa;
    opcao.label = `ID ${carro.idCarro} — ${carro.modelo || "Carro"}`;
    sugestoesCarros.appendChild(opcao);
  }
}

function sugerirCarroPelaPlaca() {
  placaInput.value = placaInput.value.toUpperCase();
  const placa = normalizarPlaca(placaInput.value);
  const sugestao = listarCarrosSugeridos().find(
    (carro) => normalizarPlaca(carro.placa) === placa,
  );

  if (sugestao) {
    idCarroInput.value = sugestao.idCarro ?? "";
    idClienteInput.value = sugestao.idCliente ?? sugestao.clienteId ?? "";
    modeloInput.value = sugestao.modelo ?? "";
    corInput.value = sugestao.cor ?? "";
    ultimaSugestaoAplicada = sugestao;
    mostrarMensagem("Dados do carro preenchidos pela sugestão.");
    return;
  }

  if (ultimaSugestaoAplicada) {
    if (idCarroInput.value === String(ultimaSugestaoAplicada.idCarro ?? "")) {
      idCarroInput.value = "";
    }
    if (
      idClienteInput.value === String(
        ultimaSugestaoAplicada.idCliente ?? ultimaSugestaoAplicada.clienteId ?? "",
      )
    ) {
      idClienteInput.value = "";
    }
    if (modeloInput.value === String(ultimaSugestaoAplicada.modelo ?? "")) {
      modeloInput.value = "";
    }
    if (corInput.value === String(ultimaSugestaoAplicada.cor ?? "")) {
      corInput.value = "";
    }
  }
  ultimaSugestaoAplicada = null;
}

function criarCelula(valor) {
  const celula = document.createElement("td");
  celula.textContent = valor ?? "—";
  return celula;
}

function formatarDataHora(valor) {
  return valor ? valor.replace("T", " ") : "—";
}

function renderizarAtendimentos() {
  tabelaMecanica.innerHTML = "";

  for (const atendimento of atendimentos) {
    const linha = document.createElement("tr");
    linha.append(
      criarCelula(atendimento.carroId),
      criarCelula(atendimento.placa),
      criarCelula(atendimento.clienteId),
      criarCelula(formatarDataHora(atendimento.horaEntrada)),
      criarCelula(formatarDataHora(atendimento.horaSaida)),
    );

    const acoes = document.createElement("td");
    const btnEditar = document.createElement("button");
    btnEditar.type = "button";
    btnEditar.textContent = "Editar";
    btnEditar.addEventListener("click", () => iniciarEdicao(atendimento));

    const btnExcluir = document.createElement("button");
    btnExcluir.type = "button";
    btnExcluir.textContent = "Excluir";
    btnExcluir.addEventListener("click", () => excluirAtendimento(atendimento.idRegistro));

    acoes.append(btnEditar, btnExcluir);
    linha.appendChild(acoes);
    tabelaMecanica.appendChild(linha);
  }
}

function iniciarEdicao(atendimento) {
  atendimentoEmEdicao = atendimento.idRegistro;
  idCarroInput.value = atendimento.carroId;
  placaInput.value = atendimento.placa || "";
  idClienteInput.value = atendimento.clienteId || "";
  modeloInput.value = atendimento.modelo || "";
  corInput.value = atendimento.cor || "";
  horaEntradaInput.value = atendimento.horaEntrada;
  horaSaidaInput.value = atendimento.horaSaida;
  btnSalvar.textContent = "Salvar alterações";
  btnCancelar.hidden = false;
  ultimaSugestaoAplicada = null;
  mostrarMensagem("");
  formMecanica.scrollIntoView({ behavior: "smooth", block: "start" });
}

function limparFormulario() {
  formMecanica.reset();
  atendimentoEmEdicao = null;
  ultimaSugestaoAplicada = null;
  btnSalvar.textContent = "Registrar atendimento";
  btnCancelar.hidden = true;
  mostrarMensagem("");
}

function salvarDados(carrosAtualizados, atendimentosAtualizados) {
  const carrosAnteriores = localStorage.getItem(CHAVE_CARROS_MECANICA);
  const atendimentosAnteriores = localStorage.getItem(CHAVE_ATENDIMENTOS);

  try {
    localStorage.setItem(CHAVE_CARROS_MECANICA, JSON.stringify(carrosAtualizados));
    localStorage.setItem(CHAVE_ATENDIMENTOS, JSON.stringify(atendimentosAtualizados));
  } catch (erro) {
    try {
      if (carrosAnteriores === null) {
        localStorage.removeItem(CHAVE_CARROS_MECANICA);
      } else {
        localStorage.setItem(CHAVE_CARROS_MECANICA, carrosAnteriores);
      }
      if (atendimentosAnteriores === null) {
        localStorage.removeItem(CHAVE_ATENDIMENTOS);
      } else {
        localStorage.setItem(CHAVE_ATENDIMENTOS, atendimentosAnteriores);
      }
    } catch (erroRestauracao) {
      throw new Error(
        `Falha ao salvar e restaurar os dados: ${erro.message}; ${erroRestauracao.message}`,
      );
    }
    throw new Error(`Não foi possível salvar os dados da Mecânica: ${erro.message}`);
  }
}

function excluirAtendimento(idRegistro) {
  if (!window.confirm("Excluir este atendimento?")) return;

  const listaAnterior = atendimentos;
  atendimentos = atendimentos.filter(
    (atendimento) => atendimento.idRegistro !== idRegistro,
  );

  try {
    salvarDados(carrosMecanica, atendimentos);
    renderizarAtendimentos();
    atualizarSugestoes();
    mostrarMensagem("Atendimento excluído.");
  } catch (erro) {
    atendimentos = listaAnterior;
    mostrarMensagem(erro.message, true);
  }
}

placaInput.addEventListener("input", sugerirCarroPelaPlaca);

formMecanica.addEventListener("submit", (evento) => {
  evento.preventDefault();

  const carro = {
    idCarro: Number(idCarroInput.value),
    idCliente: idClienteInput.value.trim(),
    placa: normalizarPlaca(placaInput.value),
    modelo: modeloInput.value.trim(),
    cor: corInput.value.trim(),
  };
  const horaEntrada = horaEntradaInput.value;
  const horaSaida = horaSaidaInput.value;

  if (!Number.isSafeInteger(carro.idCarro) || carro.idCarro < 1) {
    mostrarMensagem("Informe um ID de carro válido.", true);
    idCarroInput.focus();
    return;
  }
  if (!carro.idCliente || !carro.placa || !carro.modelo || !carro.cor) {
    mostrarMensagem("Preencha todos os dados do carro e do cliente.", true);
    return;
  }
  if (!horaEntrada || !horaSaida) {
    mostrarMensagem("Informe a data e hora de entrada e saída.", true);
    return;
  }
  if (new Date(horaSaida) < new Date(horaEntrada)) {
    mostrarMensagem("A saída não pode ser antes da entrada.", true);
    horaSaidaInput.focus();
    return;
  }

  const mesmoCarro = (item) =>
    normalizarPlaca(item.placa) === carro.placa;
  const idEmUso = carrosMecanica.some(
    (item) => String(item.idCarro) === String(carro.idCarro) && !mesmoCarro(item),
  );
  if (idEmUso) {
    mostrarMensagem("Esse ID já está associado a outra placa na Mecânica.", true);
    idCarroInput.focus();
    return;
  }

  const atendimento = {
    idRegistro: atendimentoEmEdicao ?? proximoId,
    ...carro,
    horaEntrada,
    horaSaida,
  };
  const carrosAnteriores = carrosMecanica;
  const atendimentosAnteriores = atendimentos;
  const estavaEditando = atendimentoEmEdicao !== null;

  carrosMecanica = carrosMecanica.some(mesmoCarro)
    ? carrosMecanica.map((item) => mesmoCarro(item) ? carro : item)
    : [...carrosMecanica, carro];
  atendimentos = estavaEditando
    ? atendimentos.map((item) =>
        item.idRegistro === atendimentoEmEdicao ? atendimento : item,
      )
    : [...atendimentos, atendimento];

  try {
    salvarDados(carrosMecanica, atendimentos);
    if (!estavaEditando) proximoId += 1;
    renderizarAtendimentos();
    atualizarSugestoes();
    limparFormulario();
    mostrarMensagem(estavaEditando ? "Atendimento atualizado." : "Atendimento registrado.");
  } catch (erro) {
    carrosMecanica = carrosAnteriores;
    atendimentos = atendimentosAnteriores;
    mostrarMensagem(erro.message, true);
  }
});

btnCancelar.addEventListener("click", limparFormulario);

window.addEventListener("storage", (evento) => {
  if (evento.key === CHAVE_CARROS_LAVACAO) {
    carregarCarrosSugeridos();
    atualizarSugestoes();
  }
  if (evento.key === CHAVE_CARROS_MECANICA) {
    try {
      carrosMecanica = lerListaSalva(CHAVE_CARROS_MECANICA, "carros da Mecânica");
      atualizarSugestoes();
    } catch (erro) {
      mostrarMensagem(`Não foi possível atualizar as sugestões: ${erro.message}`, true);
    }
  }
});

inicializarDados();
