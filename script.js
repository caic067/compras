let totalGeral = 0;
let itens = [];

function adicionarItem() {
  const item = document.getElementById('item').value.trim();
  const valor = parseFloat(document.getElementById('valor').value);
  const quantidade = parseInt(document.getElementById('quantidade').value);

  if (!item || isNaN(valor) || isNaN(quantidade)) {
    alert('Preencha todos os campos corretamente.');
    return;
  }

  const totalItem = valor * quantidade;
  itens.push({ item, valor, quantidade, total: totalItem });
  salvarLista();
  atualizarTabela();

  document.getElementById('item').value = '';
  document.getElementById('valor').value = '';
  document.getElementById('quantidade').value = '';
  document.getElementById('item').focus();
}

function atualizarTabela() {
  const tabela = document.getElementById('lista-compras');
  tabela.innerHTML = '';
  totalGeral = 0;

  itens.forEach((itemObj, index) => {
    const linha = tabela.insertRow();
    linha.innerHTML = `
      <td>${itemObj.item}</td>
      <td>R$ ${itemObj.valor.toFixed(2)}</td>
      <td>${itemObj.quantidade}</td>
      <td>R$ ${itemObj.total.toFixed(2)} 
        <button class="remover-btn" onclick="removerItem(${index})">❌</button>
      </td>
    `;
    totalGeral += itemObj.total;
  });

  document.getElementById('total-geral').textContent = 'R$ ' + totalGeral.toFixed(2);
}

function removerItem(index) {
  if (index >= 0 && index < itens.length) {
    itens.splice(index, 1);
    salvarLista();
    atualizarTabela();
  }
}

function limparLista() {
  if (confirm('Tem certeza que deseja limpar toda a lista?')) {
    itens = [];
    salvarLista();
    atualizarTabela();
  }
}

function salvarLista() {
  localStorage.setItem('compras', JSON.stringify(itens));
}

function carregarLista() {
  const dados = localStorage.getItem('compras');
  if (dados) {
    itens = JSON.parse(dados);
    atualizarTabela();
  }
}

function alternarModo() {
  document.body.classList.toggle('dark');
  const modoEscuro = document.body.classList.contains('dark');
  localStorage.setItem('modoEscuro', modoEscuro ? '1' : '0');
}

function aplicarModoEscuroSalvo() {
  const modoSalvo = localStorage.getItem('modoEscuro');
  if (modoSalvo === '1') {
    document.body.classList.add('dark');
  }
}

async function exportarPDF() {
  if (itens.length === 0) {
    alert('A lista está vazia!');
    return;
  }

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  doc.setFontSize(16);
  doc.text("Lista de Compras", 14, 15);
  doc.setFontSize(12);

  const cabecalho = ["Item", "Valor (R$)", "Qtd", "Total (R$)"];
  const dados = itens.map(({ item, valor, quantidade, total }) => [
    item,
    valor.toFixed(2),
    quantidade.toString(),
    total.toFixed(2)
  ]);

  doc.autoTable({
    head: [cabecalho],
    body: dados,
    startY: 25,
    styles: { fontSize: 10 }
  });

  doc.text(`Total Geral: R$ ${totalGeral.toFixed(2)}`, 14, doc.lastAutoTable.finalY + 10);
  doc.save("lista_compras.pdf");
}

window.onload = () => {
  aplicarModoEscuroSalvo();
  carregarLista();
};
