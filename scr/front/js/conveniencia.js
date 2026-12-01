const CHAVE_PRODUTOS = "supGas.conveniencia.produtos";
const CHAVE_VENDAS = "supGas.conveniencia.vendas";
const CHAVE_ABASTECIMENTOS = "supGas.conveniencia.abastecimentos";

const formProduto = document.getElementById("form-produto");
const idProdutoInput = document.getElementById("id-produto");
const nomeProdutoInput = document.getElementById("nome-produto");
const precoProdutoInput = document.getElementById("preco-produto");
const estoqueProdutoInput = document.getElementById("estoque-produto");
const tabelaProdutos = document.getElementById("tabela-produtos");
const mensagemProduto = document.getElementById("mensagem-produto");
const btnSalvarProduto = document.getElementById("btn-salvar-produto");
const btnCancelarProduto = document.getElementById("btn-cancelar-produto");

const formVenda = document.getElementById("form-venda");
const idVendaInput = document.getElementById("id-venda");
const produtoVendaSelect = document.getElementById("produto-venda");
const quantidadeVendaInput = document.getElementById("quantidade-venda");
const precoVendaInput = document.getElementById("preco-venda");
const totalVenda = document.getElementById("total-venda");
const clienteVendaInput = document.getElementById("cliente-venda");
const carroVendaInput = document.getElementById("carro-venda");
const dataVendaInput = document.getElementById("data-venda");
const localVendaSelect = document.getElementById("local-venda");
const tabelaVendas = document.getElementById("tabela-vendas");
const mensagemVenda = document.getElementById("mensagem-venda");
const btnSalvarVenda = document.getElementById("btn-salvar-venda");

const formAbastecimento = document.getElementById("form-abastecimento");
const idEntregaInput = document.getElementById("id-entrega");
const produtoAbastecimentoSelect = document.getElementById("produto-abastecimento");
const quantidadeAbastecimentoInput = document.getElementById("quantidade-abastecimento");
const dataAbastecimentoInput = document.getElementById("data-abastecimento");
const tabelaAbastecimentos = document.getElementById("tabela-abastecimentos");
const mensagemAbastecimento = document.getElementById("mensagem-abastecimento");
const btnSalvarAbastecimento = document.getElementById("btn-salvar-abastecimento");

let produtos = [];
let vendas = [];
let abastecimentos = [];
let produtoEmEdicao = null;
let dadosCarregados = true;

function mostrarMensagem(elemento, texto, erro = false) {
  elemento.textContent = texto;
  elemento.className = erro ? "msg erro" : "msg ok";
}

function lerLista(chave, descricao) {
  const dados = localStorage.getItem(chave);
  if (!dados) return [];

  const lista = JSON.parse(dados);
  if (!Array.isArray(lista)) {
    throw new Error(`A lista de ${descricao} está em formato inválido.`);
  }
  return lista;
}

function carregarDados() {
  try {
    produtos = lerLista(CHAVE_PRODUTOS, "produtos");
    vendas = lerLista(CHAVE_VENDAS, "vendas");
    abastecimentos = lerLista(CHAVE_ABASTECIMENTOS, "abastecimentos");
  } catch (erro) {
    dadosCarregados = false;
    mostrarMensagem(mensagemProduto, `Não foi possível carregar os dados: ${erro.message}`, true);
    mostrarMensagem(mensagemVenda, "Operações desativadas até os dados serem corrigidos.", true);
    mostrarMensagem(mensagemAbastecimento, "Operações desativadas até os dados serem corrigidos.", true);
    btnSalvarProduto.disabled = true;
    btnSalvarVenda.disabled = true;
    btnSalvarAbastecimento.disabled = true;
  }
}

function salvarEstado(novosProdutos, novasVendas, novosAbastecimentos) {
  const chaves = [CHAVE_PRODUTOS, CHAVE_VENDAS, CHAVE_ABASTECIMENTOS];
  const valoresAnteriores = chaves.map((chave) => localStorage.getItem(chave));
  const novosValores = [
    JSON.stringify(novosProdutos),
    JSON.stringify(novasVendas),
    JSON.stringify(novosAbastecimentos),
  ];

  try {
    chaves.forEach((chave, indice) => localStorage.setItem(chave, novosValores[indice]));
  } catch (erro) {
    try {
      chaves.forEach((chave, indice) => {
        const valor = valoresAnteriores[indice];
        if (valor === null) localStorage.removeItem(chave);
        else localStorage.setItem(chave, valor);
      });
    } catch (erroRestauracao) {
      throw new Error(
        `Falha ao salvar e restaurar os dados: ${erro.message}; ${erroRestauracao.message}`,
      );
    }
    throw new Error(`Não foi possível salvar os dados: ${erro.message}`);
  }
}

function moeda(valor) {
  return Number(valor).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function criarCelula(valor) {
  const celula = document.createElement("td");
  celula.textContent = valor ?? "—";
  return celula;
}

function criarBotao(texto, acao) {
  const botao = document.createElement("button");
  botao.type = "button";
  botao.textContent = texto;
  botao.addEventListener("click", acao);
  return botao;
}

function atualizarSeletoresProduto() {
  const produtoSelecionadoVenda = produtoVendaSelect.value;
  const produtoSelecionadoAbastecimento = produtoAbastecimentoSelect.value;

  produtoVendaSelect.innerHTML = "";
  produtoAbastecimentoSelect.innerHTML = "";

  const placeholderVenda = document.createElement("option");
  placeholderVenda.value = "";
  placeholderVenda.textContent = produtos.some((produto) => produto.quantidade > 0)
    ? "Selecione um produto"
    : "Nenhum produto com estoque";
  produtoVendaSelect.appendChild(placeholderVenda);

  const placeholderAbastecimento = document.createElement("option");
  placeholderAbastecimento.value = "";
  placeholderAbastecimento.textContent = produtos.length
    ? "Selecione um produto"
    : "Cadastre um produto primeiro";
  produtoAbastecimentoSelect.appendChild(placeholderAbastecimento);

  for (const produto of produtos) {
    const opcaoAbastecimento = document.createElement("option");
    opcaoAbastecimento.value = String(produto.idProduto);
    opcaoAbastecimento.textContent = `${produto.nome} (estoque: ${produto.quantidade})`;
    produtoAbastecimentoSelect.appendChild(opcaoAbastecimento);

    if (produto.quantidade > 0) {
      const opcaoVenda = document.createElement("option");
      opcaoVenda.value = String(produto.idProduto);
      opcaoVenda.textContent = `${produto.nome} (estoque: ${produto.quantidade})`;
      produtoVendaSelect.appendChild(opcaoVenda);
    }
  }

  produtoVendaSelect.value = produtoSelecionadoVenda;
  produtoAbastecimentoSelect.value = produtoSelecionadoAbastecimento;
  btnSalvarVenda.disabled = !produtos.some((produto) => produto.quantidade > 0);
  btnSalvarAbastecimento.disabled = produtos.length === 0;
}

function renderizarProdutos() {
  tabelaProdutos.innerHTML = "";

  for (const produto of produtos) {
    const linha = document.createElement("tr");
    linha.append(
      criarCelula(produto.idProduto),
      criarCelula(produto.nome),
      criarCelula(moeda(produto.preco)),
      criarCelula(produto.quantidade),
    );

    const acoes = document.createElement("td");
    acoes.append(
      criarBotao("Editar", () => iniciarEdicaoProduto(produto)),
      criarBotao("Excluir", () => excluirProduto(produto.idProduto)),
    );
    linha.appendChild(acoes);
    tabelaProdutos.appendChild(linha);
  }

  atualizarSeletoresProduto();
}

function renderizarVendas() {
  tabelaVendas.innerHTML = "";

  for (const venda of vendas) {
    const linha = document.createElement("tr");
    linha.append(
      criarCelula(venda.idVenda),
      criarCelula(venda.nomeProduto),
      criarCelula(venda.quantidade),
      criarCelula(moeda(venda.precoUnitario)),
      criarCelula(moeda(venda.precoUnitario * venda.quantidade)),
      criarCelula(venda.clienteId || "—"),
      criarCelula(venda.carroId || "—"),
      criarCelula(venda.dataHora.replace("T", " ")),
      criarCelula(venda.local === "drive-thru" ? "Drive-thru" : "Loja de Conveniência"),
    );

    const acoes = document.createElement("td");
    acoes.appendChild(criarBotao("Cancelar", () => cancelarVenda(venda.idVenda)));
    linha.appendChild(acoes);
    tabelaVendas.appendChild(linha);
  }
}

function renderizarAbastecimentos() {
  tabelaAbastecimentos.innerHTML = "";

  for (const abastecimento of abastecimentos) {
    const linha = document.createElement("tr");
    linha.append(
      criarCelula(abastecimento.idEntrega),
      criarCelula(abastecimento.nomeProduto),
      criarCelula(abastecimento.quantidade),
      criarCelula(abastecimento.dataEntrega),
    );

    const acoes = document.createElement("td");
    acoes.appendChild(
      criarBotao("Desfazer", () => desfazerAbastecimento(abastecimento.idEntrega)),
    );
    linha.appendChild(acoes);
    tabelaAbastecimentos.appendChild(linha);
  }
}

function iniciarEdicaoProduto(produto) {
  produtoEmEdicao = produto.idProduto;
  idProdutoInput.value = produto.idProduto;
  idProdutoInput.disabled = true;
  nomeProdutoInput.value = produto.nome;
  precoProdutoInput.value = produto.preco;
  estoqueProdutoInput.value = produto.quantidade;
  estoqueProdutoInput.disabled = true;
  btnSalvarProduto.textContent = "Salvar alterações";
  btnCancelarProduto.hidden = false;
  mostrarMensagem(mensagemProduto, "O estoque é alterado por venda ou abastecimento.");
}

function limparFormularioProduto() {
  formProduto.reset();
  idProdutoInput.disabled = false;
  estoqueProdutoInput.disabled = false;
  produtoEmEdicao = null;
  btnSalvarProduto.textContent = "Cadastrar produto";
  btnCancelarProduto.hidden = true;
}

function definirDataHoraAtual() {
  const agora = new Date();
  const local = new Date(agora.getTime() - agora.getTimezoneOffset() * 60000);
  dataVendaInput.value = local.toISOString().slice(0, 16);
  dataAbastecimentoInput.value = [
    agora.getFullYear(),
    String(agora.getMonth() + 1).padStart(2, "0"),
    String(agora.getDate()).padStart(2, "0"),
  ].join("-");
}

function atualizarTotalVenda() {
  const quantidade = Number(quantidadeVendaInput.value) || 0;
  const preco = Number(precoVendaInput.value) || 0;
  totalVenda.textContent = `Total: ${moeda(quantidade * preco)}`;
}

function cancelarVenda(idVenda) {
  if (!window.confirm("Cancelar a venda e devolver os itens ao estoque?")) return;

  const venda = vendas.find((item) => item.idVenda === idVenda);
  const produto = produtos.find((item) => item.idProduto === venda.produtoId);
  if (!produto) {
    mostrarMensagem(mensagemVenda, "Não foi possível devolver o produto: cadastro não encontrado.", true);
    return;
  }

  const novosProdutos = produtos.map((item) =>
    item.idProduto === produto.idProduto
      ? { ...item, quantidade: item.quantidade + venda.quantidade }
      : item,
  );
  const novasVendas = vendas.filter((item) => item.idVenda !== idVenda);

  try {
    salvarEstado(novosProdutos, novasVendas, abastecimentos);
    produtos = novosProdutos;
    vendas = novasVendas;
    renderizarProdutos();
    renderizarVendas();
    mostrarMensagem(mensagemVenda, "Venda cancelada e estoque atualizado.");
  } catch (erro) {
    mostrarMensagem(mensagemVenda, erro.message, true);
  }
}

function desfazerAbastecimento(idEntrega) {
  if (!window.confirm("Desfazer este abastecimento?")) return;

  const abastecimento = abastecimentos.find((item) => item.idEntrega === idEntrega);
  const produto = produtos.find((item) => item.idProduto === abastecimento.produtoId);
  if (!produto) {
    mostrarMensagem(mensagemAbastecimento, "Produto do abastecimento não encontrado.", true);
    return;
  }
  if (produto.quantidade < abastecimento.quantidade) {
    mostrarMensagem(
      mensagemAbastecimento,
      "Não é possível desfazer: parte dessa quantidade já foi vendida.",
      true,
    );
    return;
  }

  const novosProdutos = produtos.map((item) =>
    item.idProduto === produto.idProduto
      ? { ...item, quantidade: item.quantidade - abastecimento.quantidade }
      : item,
  );
  const novosAbastecimentos = abastecimentos.filter(
    (item) => item.idEntrega !== idEntrega,
  );

  try {
    salvarEstado(novosProdutos, vendas, novosAbastecimentos);
    produtos = novosProdutos;
    abastecimentos = novosAbastecimentos;
    renderizarProdutos();
    renderizarAbastecimentos();
    mostrarMensagem(mensagemAbastecimento, "Abastecimento desfeito e estoque atualizado.");
  } catch (erro) {
    mostrarMensagem(mensagemAbastecimento, erro.message, true);
  }
}

function excluirProduto(idProduto) {
  if (vendas.some((venda) => venda.produtoId === idProduto) ||
      abastecimentos.some((item) => item.produtoId === idProduto)) {
    mostrarMensagem(
      mensagemProduto,
      "Não é possível excluir um produto que tenha vendas ou abastecimentos registrados.",
      true,
    );
    return;
  }
  if (!window.confirm("Excluir este produto?")) return;

  const novosProdutos = produtos.filter((produto) => produto.idProduto !== idProduto);
  try {
    salvarEstado(novosProdutos, vendas, abastecimentos);
    produtos = novosProdutos;
    renderizarProdutos();
    mostrarMensagem(mensagemProduto, "Produto excluído.");
  } catch (erro) {
    mostrarMensagem(mensagemProduto, erro.message, true);
  }
}

formProduto.addEventListener("submit", (evento) => {
  evento.preventDefault();
  if (!dadosCarregados) return;

  const produto = {
    idProduto: Number(idProdutoInput.value),
    nome: nomeProdutoInput.value.trim(),
    preco: Number(precoProdutoInput.value),
    quantidade: Number(estoqueProdutoInput.value),
  };
  if (!Number.isSafeInteger(produto.idProduto) || produto.idProduto < 1) {
    mostrarMensagem(mensagemProduto, "Informe um ID de produto inteiro maior que zero.", true);
    idProdutoInput.focus();
    return;
  }
  if (!produto.nome || !Number.isFinite(produto.preco) || produto.preco < 0 ||
      !Number.isSafeInteger(produto.quantidade) || produto.quantidade < 0) {
    mostrarMensagem(mensagemProduto, "Informe nome, preço e estoque válidos.", true);
    return;
  }

  const editando = produtoEmEdicao !== null;
  if (!editando && produtos.some((item) => item.idProduto === produto.idProduto)) {
    mostrarMensagem(mensagemProduto, "Já existe um produto com esse ID.", true);
    idProdutoInput.focus();
    return;
  }
  if (editando) {
    produto.quantidade = produtos.find((item) => item.idProduto === produtoEmEdicao).quantidade;
  }

  const novosProdutos = editando
    ? produtos.map((item) => item.idProduto === produtoEmEdicao ? produto : item)
    : [...produtos, produto];
  try {
    salvarEstado(novosProdutos, vendas, abastecimentos);
    produtos = novosProdutos;
    renderizarProdutos();
    limparFormularioProduto();
    mostrarMensagem(mensagemProduto, editando ? "Produto atualizado." : "Produto cadastrado.");
  } catch (erro) {
    mostrarMensagem(mensagemProduto, erro.message, true);
  }
});

formVenda.addEventListener("submit", (evento) => {
  evento.preventDefault();
  if (!dadosCarregados) return;

  const idVenda = Number(idVendaInput.value);
  const produtoId = Number(produtoVendaSelect.value);
  const quantidade = Number(quantidadeVendaInput.value);
  const precoUnitario = Number(precoVendaInput.value);
  const produto = produtos.find((item) => item.idProduto === produtoId);

  if (!Number.isSafeInteger(idVenda) || idVenda < 1 ||
      !Number.isSafeInteger(quantidade) || quantidade < 1) {
    mostrarMensagem(mensagemVenda, "Informe IDs e quantidade inteiros válidos.", true);
    return;
  }
  if (vendas.some((venda) => venda.idVenda === idVenda)) {
    mostrarMensagem(mensagemVenda, "Já existe uma venda com esse ID.", true);
    idVendaInput.focus();
    return;
  }
  if (!produto) {
    mostrarMensagem(mensagemVenda, "Selecione um produto cadastrado.", true);
    produtoVendaSelect.focus();
    return;
  }
  if (!Number.isFinite(precoUnitario) || precoUnitario < 0) {
    mostrarMensagem(mensagemVenda, "Informe um preço unitário válido.", true);
    precoVendaInput.focus();
    return;
  }
  if (quantidade > produto.quantidade) {
    mostrarMensagem(mensagemVenda, `Estoque insuficiente. Disponível: ${produto.quantidade}.`, true);
    quantidadeVendaInput.focus();
    return;
  }

  const venda = {
    idVenda,
    produtoId,
    nomeProduto: produto.nome,
    quantidade,
    precoUnitario,
    clienteId: clienteVendaInput.value.trim(),
    carroId: carroVendaInput.value.trim(),
    dataHora: dataVendaInput.value,
    local: localVendaSelect.value,
  };
  const novosProdutos = produtos.map((item) =>
    item.idProduto === produtoId
      ? { ...item, quantidade: item.quantidade - quantidade }
      : item,
  );
  const novasVendas = [...vendas, venda];

  try {
    salvarEstado(novosProdutos, novasVendas, abastecimentos);
    produtos = novosProdutos;
    vendas = novasVendas;
    renderizarProdutos();
    renderizarVendas();
    formVenda.reset();
    quantidadeVendaInput.value = "1";
    definirDataHoraAtual();
    atualizarTotalVenda();
    mostrarMensagem(mensagemVenda, "Venda registrada e estoque atualizado.");
  } catch (erro) {
    mostrarMensagem(mensagemVenda, erro.message, true);
  }
});

formAbastecimento.addEventListener("submit", (evento) => {
  evento.preventDefault();
  if (!dadosCarregados) return;

  const idEntrega = Number(idEntregaInput.value);
  const produtoId = Number(produtoAbastecimentoSelect.value);
  const quantidade = Number(quantidadeAbastecimentoInput.value);
  const produto = produtos.find((item) => item.idProduto === produtoId);

  if (!Number.isSafeInteger(idEntrega) || idEntrega < 1 ||
      !Number.isSafeInteger(quantidade) || quantidade < 1) {
    mostrarMensagem(mensagemAbastecimento, "Informe IDs e quantidade inteiros válidos.", true);
    return;
  }
  if (abastecimentos.some((item) => item.idEntrega === idEntrega)) {
    mostrarMensagem(mensagemAbastecimento, "Já existe uma entrega com esse ID.", true);
    idEntregaInput.focus();
    return;
  }
  if (!produto) {
    mostrarMensagem(mensagemAbastecimento, "Selecione um produto cadastrado.", true);
    produtoAbastecimentoSelect.focus();
    return;
  }

  const abastecimento = {
    idEntrega,
    produtoId,
    nomeProduto: produto.nome,
    quantidade,
    dataEntrega: dataAbastecimentoInput.value,
  };
  const novosProdutos = produtos.map((item) =>
    item.idProduto === produtoId
      ? { ...item, quantidade: item.quantidade + quantidade }
      : item,
  );
  const novosAbastecimentos = [...abastecimentos, abastecimento];

  try {
    salvarEstado(novosProdutos, vendas, novosAbastecimentos);
    produtos = novosProdutos;
    abastecimentos = novosAbastecimentos;
    renderizarProdutos();
    renderizarAbastecimentos();
    formAbastecimento.reset();
    definirDataHoraAtual();
    mostrarMensagem(mensagemAbastecimento, "Abastecimento registrado e estoque atualizado.");
  } catch (erro) {
    mostrarMensagem(mensagemAbastecimento, erro.message, true);
  }
});

idProdutoInput.addEventListener("input", () => {
  mostrarMensagem(mensagemProduto, "");
});
produtoVendaSelect.addEventListener("change", () => {
  const produto = produtos.find(
    (item) => item.idProduto === Number(produtoVendaSelect.value),
  );
  if (produto) precoVendaInput.value = produto.preco;
  atualizarTotalVenda();
});
quantidadeVendaInput.addEventListener("input", atualizarTotalVenda);
precoVendaInput.addEventListener("input", atualizarTotalVenda);
btnCancelarProduto.addEventListener("click", limparFormularioProduto);

carregarDados();
renderizarProdutos();
renderizarVendas();
renderizarAbastecimentos();
definirDataHoraAtual();
quantidadeVendaInput.value = "1";
atualizarTotalVenda();