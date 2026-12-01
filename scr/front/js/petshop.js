const CHAVE_SERVICOS_PET = "supGas.petshop.servicos";
const CHAVE_ANIMAIS = "supGas.petshop.animais";

const formServico = document.getElementById("form-servico-pet");
const idAtendimentoInput = document.getElementById("id-atendimento");
const idServicoInput = document.getElementById("id-servico");
const precoCobradoInput = document.getElementById("preco-cobrado");
const idFuncionarioInput = document.getElementById("id-funcionario");
const tabelaServicos = document.getElementById("tabela-servicos-pet");
const mensagemServico = document.getElementById("mensagem-servico");
const btnSalvarServico = document.getElementById("btn-salvar-servico");
const btnCancelarServico = document.getElementById("btn-cancelar-servico");

const formAnimal = document.getElementById("form-animal");
const animalIdInput = document.getElementById("animal-id");
const clienteIdAnimalInput = document.getElementById("cliente-id-animal");
const nomeAnimalInput = document.getElementById("nome-animal");
const especieAnimalInput = document.getElementById("especie-animal");
const racaAnimalInput = document.getElementById("raca-animal");
const sexoAnimalInput = document.getElementById("sexo-animal");
const tabelaAnimais = document.getElementById("tabela-animais");
const mensagemAnimal = document.getElementById("mensagem-animal");
const btnSalvarAnimal = document.getElementById("btn-salvar-animal");
const btnCancelarAnimal = document.getElementById("btn-cancelar-animal");

let servicosPet = carregarLista(CHAVE_SERVICOS_PET, "serviços", btnSalvarServico, mensagemServico);
let animais = carregarLista(CHAVE_ANIMAIS, "animais", btnSalvarAnimal, mensagemAnimal);
let servicoEmEdicao = null;
let animalEmEdicao = null;
let proximoIdRegistro = servicosPet.reduce(
  (maiorId, servico) => Math.max(maiorId, servico.idRegistro || 0),
  0,
) + 1;

function mostrarMensagem(elemento, texto, erro = false) {
  elemento.textContent = texto;
  elemento.className = erro ? "msg erro" : "msg ok";
}

function carregarLista(chave, descricao, botao, mensagem) {
  try {
    const dados = localStorage.getItem(chave);
    if (!dados) return [];

    const lista = JSON.parse(dados);
    if (!Array.isArray(lista)) {
      throw new Error(`Os dados de ${descricao} salvos no navegador estão inválidos.`);
    }
    return lista;
  } catch (erro) {
    mostrarMensagem(mensagem, `Não foi possível carregar ${descricao}: ${erro.message}`, true);
    botao.disabled = true;
    return [];
  }
}

function criarCelula(valor) {
  const celula = document.createElement("td");
  celula.textContent = valor ?? "—";
  return celula;
}

function salvarLista(chave, lista, descricao) {
  try {
    localStorage.setItem(chave, JSON.stringify(lista));
  } catch (erro) {
    throw new Error(`Não foi possível salvar ${descricao}: ${erro.message}`);
  }
}

function renderizarServicos() {
  tabelaServicos.innerHTML = "";

  for (const servico of servicosPet) {
    const linha = document.createElement("tr");
    linha.append(
      criarCelula(servico.idAtendimento),
      criarCelula(servico.idServico),
      criarCelula(
        Number(servico.precoCobrado).toLocaleString("pt-BR", {
          style: "currency",
          currency: "BRL",
        }),
      ),
      criarCelula(servico.idFuncionario),
    );

    const acoes = document.createElement("td");
    const botaoEditar = document.createElement("button");
    botaoEditar.type = "button";
    botaoEditar.textContent = "Editar";
    botaoEditar.addEventListener("click", () => iniciarEdicaoServico(servico));

    const botaoExcluir = document.createElement("button");
    botaoExcluir.type = "button";
    botaoExcluir.textContent = "Excluir";
    botaoExcluir.addEventListener("click", () => excluirServico(servico.idRegistro));

    acoes.append(botaoEditar, botaoExcluir);
    linha.appendChild(acoes);
    tabelaServicos.appendChild(linha);
  }
}

function renderizarAnimais() {
  tabelaAnimais.innerHTML = "";

  for (const animal of animais) {
    const linha = document.createElement("tr");
    linha.append(
      criarCelula(animal.animalId),
      criarCelula(animal.clienteId),
      criarCelula(animal.nome),
      criarCelula(animal.especie),
      criarCelula(animal.raca),
      criarCelula(animal.sexo),
    );

    const acoes = document.createElement("td");
    const botaoEditar = document.createElement("button");
    botaoEditar.type = "button";
    botaoEditar.textContent = "Editar";
    botaoEditar.addEventListener("click", () => iniciarEdicaoAnimal(animal));

    const botaoExcluir = document.createElement("button");
    botaoExcluir.type = "button";
    botaoExcluir.textContent = "Excluir";
    botaoExcluir.addEventListener("click", () => excluirAnimal(animal.animalId));

    acoes.append(botaoEditar, botaoExcluir);
    linha.appendChild(acoes);
    tabelaAnimais.appendChild(linha);
  }
}

function iniciarEdicaoServico(servico) {
  servicoEmEdicao = servico.idRegistro;
  idAtendimentoInput.value = servico.idAtendimento;
  idServicoInput.value = servico.idServico;
  precoCobradoInput.value = servico.precoCobrado;
  idFuncionarioInput.value = servico.idFuncionario;
  btnSalvarServico.textContent = "Salvar alterações";
  btnCancelarServico.hidden = false;
  mostrarMensagem(mensagemServico, "");
}

function iniciarEdicaoAnimal(animal) {
  animalEmEdicao = animal.animalId;
  animalIdInput.value = animal.animalId;
  animalIdInput.disabled = true;
  clienteIdAnimalInput.value = animal.clienteId;
  nomeAnimalInput.value = animal.nome;
  especieAnimalInput.value = animal.especie;
  racaAnimalInput.value = animal.raca;
  sexoAnimalInput.value = animal.sexo;
  btnSalvarAnimal.textContent = "Salvar alterações";
  btnCancelarAnimal.hidden = false;
  mostrarMensagem(mensagemAnimal, "");
}

function limparFormularioServico() {
  formServico.reset();
  servicoEmEdicao = null;
  btnSalvarServico.textContent = "Cadastrar serviço";
  btnCancelarServico.hidden = true;
}

function limparFormularioAnimal() {
  formAnimal.reset();
  animalIdInput.disabled = false;
  animalEmEdicao = null;
  btnSalvarAnimal.textContent = "Cadastrar animal";
  btnCancelarAnimal.hidden = true;
}

function excluirServico(idRegistro) {
  if (!window.confirm("Excluir este serviço do atendimento?")) return;

  const anterior = servicosPet;
  servicosPet = servicosPet.filter((servico) => servico.idRegistro !== idRegistro);
  try {
    salvarLista(CHAVE_SERVICOS_PET, servicosPet, "os serviços");
    renderizarServicos();
    mostrarMensagem(mensagemServico, "Serviço excluído.");
  } catch (erro) {
    servicosPet = anterior;
    mostrarMensagem(mensagemServico, erro.message, true);
  }
}

function excluirAnimal(animalId) {
  if (!window.confirm("Excluir este animal?")) return;

  const anterior = animais;
  animais = animais.filter((animal) => animal.animalId !== animalId);
  try {
    salvarLista(CHAVE_ANIMAIS, animais, "os animais");
    renderizarAnimais();
    mostrarMensagem(mensagemAnimal, "Animal excluído.");
  } catch (erro) {
    animais = anterior;
    mostrarMensagem(mensagemAnimal, erro.message, true);
  }
}

formServico.addEventListener("submit", (evento) => {
  evento.preventDefault();

  const registro = {
    idRegistro: servicoEmEdicao ?? proximoIdRegistro,
    idAtendimento: Number(idAtendimentoInput.value),
    idServico: Number(idServicoInput.value),
    precoCobrado: Number(precoCobradoInput.value),
    idFuncionario: Number(idFuncionarioInput.value),
  };

  if (
    !Number.isSafeInteger(registro.idAtendimento) || registro.idAtendimento < 1 ||
    !Number.isSafeInteger(registro.idServico) || registro.idServico < 1 ||
    !Number.isSafeInteger(registro.idFuncionario) || registro.idFuncionario < 1
  ) {
    mostrarMensagem(mensagemServico, "Informe IDs inteiros maiores que zero.", true);
    return;
  }
  if (!Number.isFinite(registro.precoCobrado) || registro.precoCobrado < 0) {
    mostrarMensagem(mensagemServico, "Informe um preço válido.", true);
    precoCobradoInput.focus();
    return;
  }

  const servicoDuplicado = servicosPet.some((servico) =>
    servico.idAtendimento === registro.idAtendimento &&
    servico.idServico === registro.idServico &&
    servico.idRegistro !== servicoEmEdicao,
  );
  if (servicoDuplicado) {
    mostrarMensagem(mensagemServico, "Esse serviço já está lançado neste atendimento.", true);
    idServicoInput.focus();
    return;
  }

  const anterior = servicosPet;
  const editando = servicoEmEdicao !== null;
  servicosPet = editando
    ? servicosPet.map((servico) =>
        servico.idRegistro === servicoEmEdicao ? registro : servico,
      )
    : [...servicosPet, registro];

  try {
    salvarLista(CHAVE_SERVICOS_PET, servicosPet, "os serviços");
    if (!editando) proximoIdRegistro += 1;
    renderizarServicos();
    limparFormularioServico();
    mostrarMensagem(mensagemServico, editando ? "Serviço atualizado." : "Serviço cadastrado.");
  } catch (erro) {
    servicosPet = anterior;
    mostrarMensagem(mensagemServico, erro.message, true);
  }
});

formAnimal.addEventListener("submit", (evento) => {
  evento.preventDefault();

  const animal = {
    animalId: Number(animalIdInput.value),
    clienteId: Number(clienteIdAnimalInput.value),
    nome: nomeAnimalInput.value.trim(),
    especie: especieAnimalInput.value.trim(),
    raca: racaAnimalInput.value.trim(),
    sexo: sexoAnimalInput.value.trim(),
  };

  if (
    !Number.isSafeInteger(animal.animalId) || animal.animalId < 1 ||
    !Number.isSafeInteger(animal.clienteId) || animal.clienteId < 1
  ) {
    mostrarMensagem(mensagemAnimal, "Os IDs do animal e do cliente devem ser inteiros maiores que zero.", true);
    return;
  }

  if (!animal.nome || !animal.especie || !animal.raca || !animal.sexo) {
    mostrarMensagem(mensagemAnimal, "Preencha todos os dados do animal.", true);
    return;
  }

  const idDuplicado = animais.some(
    (item) => item.animalId === animal.animalId && item.animalId !== animalEmEdicao,
  );
  if (idDuplicado) {
    mostrarMensagem(mensagemAnimal, "Já existe um animal cadastrado com esse ID.", true);
    animalIdInput.focus();
    return;
  }

  const anterior = animais;
  const editando = animalEmEdicao !== null;
  animais = editando
    ? animais.map((item) => item.animalId === animalEmEdicao ? animal : item)
    : [...animais, animal];

  try {
    salvarLista(CHAVE_ANIMAIS, animais, "os animais");
    renderizarAnimais();
    limparFormularioAnimal();
    mostrarMensagem(mensagemAnimal, editando ? "Animal atualizado." : "Animal cadastrado.");
  } catch (erro) {
    animais = anterior;
    mostrarMensagem(mensagemAnimal, erro.message, true);
  }
});

btnCancelarServico.addEventListener("click", limparFormularioServico);
btnCancelarAnimal.addEventListener("click", limparFormularioAnimal);
renderizarServicos();
renderizarAnimais();