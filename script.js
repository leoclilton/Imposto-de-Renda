const INSS_TETO = 7786.02;
const DEDUCAO_POR_DEPENDENTE = 189.59;

const btnClt = document.getElementById("btn-mode-clt");
const btnPj = document.getElementById("btn-mode-pj");
const formClt = document.getElementById("form-clt");
const formPj = document.getElementById("form-pj");
const relatorio = document.getElementById("relatorio");

btnClt.addEventListener("click", () => {
  alternarModo("clt");
});

btnPj.addEventListener("click", () => {
  alternarModo("pj");
});

function alternarModo(modo) {
  relatorio.classList.add("hidden");
  if (modo === "clt") {
    formClt.style.display = "block";
    formPj.style.display = "none";
    btnClt.classList.add("active");
    btnPj.classList.remove("active");
  } else {
    formClt.style.display = "none";
    formPj.style.display = "block";
    btnPj.classList.add("active");
    btnClt.classList.remove("active");
  }
}

function calcularINSS(salarioBruto) {
  let desconto = 0;

  const faixa1 = 1412.0;
  const base1 = Math.min(salarioBruto, faixa1);
  desconto += base1 * 0.075;

  if (salarioBruto > faixa1) {
    const faixa2 = 2666.68;
    const base2 = Math.min(salarioBruto, faixa2) - faixa1;
    desconto += base2 * 0.09;
  }

  if (salarioBruto > 2666.68) {
    const faixa3 = 4000.03;
    const base3 = Math.min(salarioBruto, faixa3) - 2666.68;
    desconto += base3 * 0.12;
  }

  if (salarioBruto > 4000.03) {
    const base4 = Math.min(salarioBruto, INSS_TETO) - 4000.03;
    desconto += base4 * 0.14;
  }

  return desconto;
}

function calcularIRRF(salarioBruto, descontoINSS, numeroDependentes) {
  const baseCalculo =
    salarioBruto - descontoINSS - numeroDependentes * DEDUCAO_POR_DEPENDENTE;

  if (baseCalculo <= 2259.2) return 0;

  if (baseCalculo <= 2826.65) {
    return baseCalculo * 0.075 - 169.44;
  } else if (baseCalculo <= 3751.05) {
    return baseCalculo * 0.15 - 381.44;
  } else if (baseCalculo <= 4664.68) {
    return baseCalculo * 0.225 - 662.77;
  } else {
    return baseCalculo * 0.275 - 896.0;
  }
}

function calcularCLT() {
  const salario = parseFloat(document.getElementById("clt-salario").value);
  const dependentes =
    parseInt(document.getElementById("clt-dependentes").value) || 0;

  if (!salario || salario < 0) {
    alert("Por favor, insira um salário válido.");
    return;
  }

  const fgts = salario * 0.08;
  const inss = calcularINSS(salario);
  const irrf = calcularIRRF(salario, inss, dependentes);
  const liquido = salario - inss - irrf;

  exibirRelatorio(`
        <div class="result-item"><span>Salário Bruto:</span> <span>${formatarMoeda(
          salario
        )}</span></div>
        <div class="result-item"><span>FGTS (Empresa):</span> <span>${formatarMoeda(
          fgts
        )}</span></div>
        <hr style="border-color: rgba(255,255,255,0.1); margin: 10px 0;">
        <div class="result-item destaque-negativo"><span>Desconto INSS:</span> <span>- ${formatarMoeda(
          inss
        )}</span></div>
        <div class="result-item destaque-negativo"><span>Desconto IRRF:</span> <span>- ${formatarMoeda(
          irrf
        )}</span></div>
        <div class="result-item total-liquido"><span>Salário Líquido:</span> <span>${formatarMoeda(
          liquido
        )}</span></div>
    `);
}

function calcularPJ() {
  const faturamento = parseFloat(
    document.getElementById("pj-faturamento").value
  );
  const regime = document.getElementById("pj-regime").value;

  if (!faturamento || faturamento < 0) {
    alert("Por favor, insira um faturamento válido.");
    return;
  }

  let impostosTotal = 0;
  let detalhesImposto = "";

  if (regime === "simples") {
    impostosTotal = faturamento * 0.06;
    detalhesImposto = "Simples Nacional (6%)";
  } else {
    const pis = faturamento * 0.0065;
    const cofins = faturamento * 0.03;
    const iss = faturamento * 0.05;

    const basePresumida = faturamento * 0.32;
    const irpj = basePresumida * 0.15;
    const csll = basePresumida * 0.09;

    impostosTotal = pis + cofins + iss + irpj + csll;
    detalhesImposto = "Lucro Presumido (PIS, COFINS, ISS, IRPJ, CSLL)";
  }

  const liquido = faturamento - impostosTotal;

  exibirRelatorio(`
        <div class="result-item"><span>Faturamento:</span> <span>${formatarMoeda(
          faturamento
        )}</span></div>
        <div class="result-item"><span>Regime:</span> <span>${
          regime === "simples" ? "Simples Nacional" : "Lucro Presumido"
        }</span></div>
        <hr style="border-color: rgba(255,255,255,0.1); margin: 10px 0;">
        <div class="result-item destaque-negativo"><span>Impostos Totais:</span> <span>- ${formatarMoeda(
          impostosTotal
        )}</span></div>
        <div class="result-item"><small>(${detalhesImposto})</small></div>
        <div class="result-item total-liquido"><span>Lucro Líquido:</span> <span>${formatarMoeda(
          liquido
        )}</span></div>
    `);
}

function exibirRelatorio(html) {
  const container = document.getElementById("resultado-conteudo");
  container.innerHTML = html;
  relatorio.classList.remove("hidden");
}

function formatarMoeda(valor) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}
