const CHAVE_CARROS = "supGas.carros";
const CHAVE_CARROS_MECANICA = "supGas.carros.mecanica";
const formCarro = document.getElementById("form-carro");
const idCarroInput = document.getElementById("id-carro");
const placaInput = document.getElementById("placa");
const idClienteInput = document.getElementById("id-cliente");
const modeloInput = document.getElementById("modelo");
const corInput = document.getElementById("cor");
const tabelaCarros = document.getElementById("tabela-carros");
const mensagemCarro = document.getElementById("mensagem-carro");
const btnSalvarCarro = document.getElementById("btn-salvar-carro");
const btnCancelarEdicao = document.getElementById("btn-cancelar-edicao");
const sugestoesCarrosMecanica = document.getElementById("sugestoes-carros-mecanica");

let carros = carregarCarrosSalvos();
let carrosMecanica = [];
let idCarroEmEdicao = null;
let ultimaSugestaoAplicada = null;

function cifrarPlaca(placa) {
  return placa.toUpperCase().replace(/[A-Z]/g, (letra) =>
    String.fromCharCode(((letra.charCodeAt(0) - 65 + 3) % 26) + 65),
  );
}

function mostrarMensagem(texto, erro = false) {
  mensagemCarro.textContent = texto;
  mensagemCarro.className = erro ? "msg erro" : "msg ok";
}

function carregarCarrosSalvos() {
  try {
    const dados = localStorage.getItem(CHAVE_CARROS);
    if (!dados) return [];

    const carrosSalvos = JSON.parse(dados);
    if (!Array.isArray(carrosSalvos)) {
      throw new Error("Os dados salvos de carros estão em formato inválido.");
    }
    return carrosSalvos;
  } catch (erro) {
    mostrarMensagem(`Não foi possível carregar os carros: ${erro.message}`, true);
    return [];
  }
}

function salvarCarros() {
  try {
    localStorage.setItem(CHAVE_CARROS, JSON.stringify(carros));
  } catch (erro) {
    throw new Error(`Não foi possível salvar os carros neste navegador: ${erro.message}`);
  }
}

function carregarCarrosMecanica() {
  try {
    const dados = localStorage.getItem(CHAVE_CARROS_MECANICA);
    if (!dados) {
      carrosMecanica = [];
      return;
    }

    carrosMecanica = JSON.parse(dados);
    if (!Array.isArray(carrosMecanica)) {
      throw new Error("A lista de carros da Mecânica está inválida.");
    }
  } catch (erro) {
    carrosMecanica = [];
    mostrarMensagem(`Não foi possível carregar sugestões da Mecânica: ${erro.message}`, true);
  }
}

function atualizarSugestoesCarrosMecanica() {
  sugestoesCarrosMecanica.innerHTML = "";

  for (const carro of carrosMecanica) {
    const opcao = document.createElement("option");
    opcao.value = carro.placa;
    opcao.label = `ID ${carro.idCarro} — ${carro.modelo || "Carro"}`;
    sugestoesCarrosMecanica.appendChild(opcao);
  }
}

function sugerirCarroMecanica() {
  placaInput.value = placaInput.value.toUpperCase();
  const placa = placaInput.value.trim();
  const sugestao = carrosMecanica.find(
    (carro) => String(carro.placa).trim().toUpperCase() === placa,
  );

  if (sugestao) {
    idCarroInput.value = sugestao.idCarro ?? "";
    idClienteInput.value = sugestao.idCliente ?? sugestao.clienteId ?? cifrarPlaca(placa);
    modeloInput.value = sugestao.modelo ?? "";
    corInput.value = sugestao.cor ?? "";
    ultimaSugestaoAplicada = sugestao;
    mostrarMensagem("Dados preenchidos pela sugestão da Mecânica.");
    return;
  }

  if (ultimaSugestaoAplicada) {
    if (idCarroInput.value === String(ultimaSugestaoAplicada.idCarro ?? "")) {
      idCarroInput.value = "";
    }
    if (modeloInput.value === String(ultimaSugestaoAplicada.modelo ?? "")) {
      modeloInput.value = "";
    }
    if (corInput.value === String(ultimaSugestaoAplicada.cor ?? "")) {
      corInput.value = "";
    }
  }

  ultimaSugestaoAplicada = null;
  idClienteInput.value = cifrarPlaca(placa);
}

function criarCelula(valor) {
  const celula = document.createElement("td");
  celula.textContent = valor;
  return celula;
}

function renderizarCarros() {
  tabelaCarros.innerHTML = "";

  for (const carro of carros) {
    const linha = document.createElement("tr");
    linha.append(
      criarCelula(carro.idCarro),
      criarCelula(carro.placa),
      criarCelula(carro.idCliente),
      criarCelula(carro.modelo),
      criarCelula(carro.cor),
    );

    const acoes = document.createElement("td");
    const btnEditar = document.createElement("button");
    btnEditar.type = "button";
    btnEditar.textContent = "Editar";
    btnEditar.addEventListener("click", () => iniciarEdicao(carro));

    const btnExcluir = document.createElement("button");
    btnExcluir.type = "button";
    btnExcluir.textContent = "Excluir";
    btnExcluir.addEventListener("click", () => excluirCarro(carro.idCarro));

    acoes.append(btnEditar, btnExcluir);
    linha.appendChild(acoes);
    tabelaCarros.appendChild(linha);
  }
}

function iniciarEdicao(carro) {
  idCarroEmEdicao = carro.idCarro;
  idCarroInput.value = carro.idCarro;
  idCarroInput.disabled = true;
  placaInput.value = carro.placa;
  idClienteInput.value = carro.idCliente;
  modeloInput.value = carro.modelo;
  corInput.value = carro.cor;
  btnSalvarCarro.textContent = "Salvar alterações";
  btnCancelarEdicao.hidden = false;
  ultimaSugestaoAplicada = null;
  mostrarMensagem("");
  formCarro.scrollIntoView({ behavior: "smooth", block: "start" });
}

function limparFormulario() {
  formCarro.reset();
  idCarroInput.disabled = false;
  idCarroEmEdicao = null;
  ultimaSugestaoAplicada = null;
  btnSalvarCarro.textContent = "Cadastrar";
  btnCancelarEdicao.hidden = true;
  mostrarMensagem("");
}

function excluirCarro(idCarro) {
  if (!window.confirm(`Excluir o carro de ID ${idCarro}?`)) return;

  const carrosAnteriores = carros;
  carros = carros.filter((carro) => carro.idCarro !== idCarro);
  try {
    salvarCarros();
    renderizarCarros();
    mostrarMensagem("Carro excluído.");
  } catch (erro) {
    carros = carrosAnteriores;
    mostrarMensagem(erro.message, true);
  }
}

placaInput.addEventListener("input", sugerirCarroMecanica);

formCarro.addEventListener("submit", (evento) => {
  evento.preventDefault();

  const idCarro = Number(idCarroInput.value);
  const placa = placaInput.value.trim().toUpperCase();
  const carro = {
    idCarro,
    placa,
    idCliente: cifrarPlaca(placa),
    modelo: modeloInput.value.trim(),
    cor: corInput.value.trim(),
  };

  if (!Number.isSafeInteger(idCarro) || idCarro < 1) {
    mostrarMensagem("Informe um ID de carro válido.", true);
    idCarroInput.focus();
    return;
  }

  const idDuplicado = carros.some((item) =>
    item.idCarro === idCarro && item.idCarro !== idCarroEmEdicao,
  );
  if (idDuplicado) {
    mostrarMensagem("Já existe um carro cadastrado com esse ID.", true);
    idCarroInput.focus();
    return;
  }

  if (!placa || !carro.modelo || !carro.cor) {
    mostrarMensagem("Preencha placa, modelo e cor.", true);
    return;
  }

  const carrosAnteriores = carros;
  const estavaEditando = idCarroEmEdicao !== null;
  if (!estavaEditando) {
    carros = [...carros, carro];
  } else {
    carros = carros.map((item) =>
      item.idCarro === idCarroEmEdicao ? carro : item,
    );
  }

  try {
    salvarCarros();
    renderizarCarros();
    limparFormulario();
    mostrarMensagem(estavaEditando ? "Carro atualizado." : "Carro cadastrado.");
  } catch (erro) {
    carros = carrosAnteriores;
    mostrarMensagem(erro.message, true);
  }
});

btnCancelarEdicao.addEventListener("click", limparFormulario);

window.addEventListener("storage", (evento) => {
  if (evento.key === CHAVE_CARROS_MECANICA || evento.key === null) {
    carregarCarrosMecanica();
    atualizarSugestoesCarrosMecanica();
  }
});

carregarCarrosMecanica();
atualizarSugestoesCarrosMecanica();
renderizarCarros();