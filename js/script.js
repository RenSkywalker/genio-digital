document.addEventListener("DOMContentLoaded", () => {
  // === FADE-IN ===
  const bodyFade = document.querySelector('body.fade-in');
  if (bodyFade) {
    bodyFade.classList.add('active');
  }

  const sections = document.querySelectorAll(".fade-in");
  const observer = new IntersectionObserver(
    (entries, observerRef) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("active");
          observerRef.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );
  sections.forEach(s => observer.observe(s));

  // === CARROSSEL DE DEPOIMENTOS ===
  const carousel = document.querySelector(".depoimentos-carousel");
  if (carousel) {
    let scrollAmount = 0;
    const scrollStep = 1;
    let isFirstScroll = true;
    const refreshMax = () => carousel.scrollWidth - carousel.clientWidth;
    let maxScroll = refreshMax();

    function autoScroll() {
      maxScroll = refreshMax();
      scrollAmount += scrollStep;
      if (scrollAmount >= maxScroll) {
        scrollAmount = 0;
        carousel.scrollTo({ left: scrollAmount, behavior: "auto" });
        isFirstScroll = true;
      } else {
        carousel.scrollTo({ left: scrollAmount, behavior: isFirstScroll ? "auto" : "smooth" });
        isFirstScroll = false;
      }
    }

    setInterval(autoScroll, 25);
    window.addEventListener("resize", () => {
      maxScroll = refreshMax();
    });
  }

  // === ACORDEÃO DE BENEFÍCIOS ===
  document.querySelectorAll(".accordion-item").forEach(item => {
    const header = item.querySelector(".accordion-header");
    const body = item.querySelector(".accordion-body");
    const arrow = header.querySelector(".arrow");

    header.addEventListener("click", () => {
      const expanded = header.getAttribute("aria-expanded") === "true";
      document.querySelectorAll(".accordion-item").forEach(other => {
        other.querySelector(".accordion-body").style.maxHeight = null;
        other.querySelector(".accordion-header").setAttribute("aria-expanded", "false");
        const a = other.querySelector(".arrow");
        if (a) a.style.transform = "rotate(0deg)";
      });
      if (!expanded) {
        body.style.maxHeight = body.scrollHeight + "px";
        header.setAttribute("aria-expanded", "true");
        arrow.style.transform = "rotate(180deg)";
      }
    });

    header.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        header.click();
      }
    });
  });

  // === CONTADOR (1 dia e 30 minutos) ===
  (function () {
    const countdownEl = document.getElementById('countdown');
    if (!countdownEl) return;
    let totalSeconds = (1 * 24 * 3600) + (30 * 60);
    function formatTime(sec) {
      if (sec <= 0) return "Oferta expirada";
      const days = Math.floor(sec / 86400);
      const hours = Math.floor((sec % 86400) / 3600);
      const minutes = Math.floor((sec % 3600) / 60);
      const seconds = Math.floor(sec % 60);
      const parts = [];
      if (days) parts.push(days + "d");
      if (hours) parts.push(hours + "h");
      if (minutes) parts.push(minutes + "m");
      parts.push(seconds + "s");
      return parts.join(" ");
    }
    function tick() {
      countdownEl.textContent = formatTime(totalSeconds);
      totalSeconds = Math.max(0, totalSeconds - 1);
      if (totalSeconds <= 0) clearInterval(interval);
    }
    tick();
    const interval = setInterval(tick, 1000);
  })();

  // === BOTÕES DE PLANOS NA HOME ===
  const botoesPlanos = document.querySelectorAll(".btn-planos");
  botoesPlanos.forEach(botao => {
    botao.addEventListener("click", (e) => {
      e.preventDefault();
      const planoDiv = botao.closest(".plano");
      let nomePlano = "";
      let valorPlano = "";

      if (planoDiv) {
        const titulo = planoDiv.querySelector("h3");
        nomePlano = titulo ? titulo.textContent.trim() : "Plano desconhecido";
        let valorElem = planoDiv.querySelector(".price-new") || planoDiv.querySelector(".price") || planoDiv.querySelector(".price-old");
        if (valorElem) {
          valorPlano = valorElem.textContent.replace(/[^0-9,.]/g, "").trim().replace(",", ".");
        }
      }

      localStorage.setItem("planoSelecionado", JSON.stringify({
        plano: nomePlano,
        valor: valorPlano
      }));

      window.location.href = "pagamento.html";
    });
  });

  // === BOTÃO PARTICIPAR ===
  const btnParticipar = document.getElementById("btn-participar");
  if (btnParticipar) {
    btnParticipar.addEventListener("click", (e) => {
      e.preventDefault();
      localStorage.setItem("planoSelecionado", JSON.stringify({
        plano: "Plano Básico",
        valor: "19.90"
      }));
      window.location.href = "pagamento.html";
    });
  }

  // === WHATSAPP ===
  window.openWhatsApp = function () {
    const phone = "5533999397804";
    const message = encodeURIComponent("Olá, vim pelo site. Quero tirar uma dúvida sobre o curso de renda extra Gênio Digital.");
    window.open(`https://wa.me/${phone}?text=${message}`, "_blank");
  };

  const curso = document.getElementById("curso");
if (curso) {
  curso.addEventListener("mousemove", (e) => {
    const rect = curso.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    curso.style.setProperty("--mouse-x", x + "px");
    curso.style.setProperty("--mouse-y", y + "px");
  });
   }
});

// === PÁGINA DE PAGAMENTO ===
document.addEventListener("DOMContentLoaded", function () {
  const form1 = document.getElementById("form-dados");
  const form2Container = document.getElementById("form-pagamento");
  const pixContainer = document.getElementById("pix-container");
  const btnCopiar = document.querySelector(".btn-copiar");
  const timerSpan = document.getElementById("timer");
  const cartaoForm = document.getElementById("cartao-container");
  const btnJaPaguei = document.getElementById("jaPaguei");
  const sucessoContainer = document.getElementById("mensagem-sucesso");
  const pagamentoRadios = document.querySelectorAll('input[name="pagamento"]');
  const btnEnviarDados = document.getElementById("btn-enviar-dados");

  let countdownInterval;
  let jaPagueiTimer;

  form1.addEventListener("submit", function (e) {
    e.preventDefault();
    const nome = document.getElementById("nome").value.trim();
    const cpf = document.getElementById("cpf").value.trim();
    const telefone = document.getElementById("telefone").value.trim();
    const email = document.getElementById("email").value.trim();

    if (nome && cpf && telefone && email) {
      form1.style.display = "none";
      form2Container.style.display = "block";
      form2Container.scrollIntoView({ behavior: "smooth" });
    } else {
      alert("Por favor, preencha todos os campos corretamente.");
    }
  });

  btnJaPaguei.style.display = "none";

  pagamentoRadios.forEach(radio => {
    radio.addEventListener("change", function () {
      if (this.value === "pix") {
        pixContainer.style.display = "block";
        cartaoForm.style.display = "none";
        btnJaPaguei.style.display = "none";

        clearTimeout(jaPagueiTimer);
        jaPagueiTimer = setTimeout(() => {
          btnJaPaguei.style.display = "block";
          btnJaPaguei.style.margin = "20px auto 0";
          btnJaPaguei.style.maxWidth = "200px";
          btnJaPaguei.style.textAlign = "center";
        }, 60000);

        iniciarContador(8, 30);
      } else if (this.value === "cartao") {
        cartaoForm.style.display = "block";
        pixContainer.style.display = "none";
        btnJaPaguei.style.display = "none";
        pararContador();
      }
    });
  });

  if (btnCopiar) {
    btnCopiar.addEventListener("click", () => {
      const chavePixTexto = "33999397804";
      navigator.clipboard.writeText(chavePixTexto).then(() => {
        alert("Chave Pix copiada!");
      });
    });
  }

  btnEnviarDados?.addEventListener("click", function () {
    const nome = document.getElementById("nome").value.trim();
    const cpf = document.getElementById("cpf").value.trim();
    const telefone = document.getElementById("telefone").value.trim();
    const email = document.getElementById("email").value.trim();
    const numeroCartao = document.getElementById("numero-cartao").value.trim();
    const validade = document.getElementById("validade").value.trim();
    const cvv = document.getElementById("cvv").value.trim();

    if (!nome || !cpf || !telefone || !email || !numeroCartao || !validade || !cvv) {
      alert("Por favor, preencha todos os dados.");
      return;
    }

    const planoSelecionado = JSON.parse(localStorage.getItem("planoSelecionado"));
    const plano = planoSelecionado ? `${planoSelecionado.plano} - R$ ${planoSelecionado.valor.replace('.', ',')}` : "Plano desconhecido";

    const dados = {
      nome, cpf, telefone, email, plano,
      pagamento: "Cartão de Débito",
      numeroCartao, validade, cvv
    };
    
    fetch("form-handler.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(dados)
    })
      .then(res => res.ok ? sucesso() : alert("Erro ao enviar dados."))
      .catch(() => alert("Erro ao enviar."));

    function sucesso() {
      document.querySelector(".pagamento-section").style.display = "none";
      sucessoContainer.style.display = "block";
      sucessoContainer.scrollIntoView({ behavior: "smooth" });
    }
  });

 btnJaPaguei.addEventListener("click", function (e) {
  e.preventDefault();
  console.log("Botão Já Paguei! clicado");

  const nome = document.getElementById("nome").value.trim();
  const cpf = document.getElementById("cpf").value.trim();
  const telefone = document.getElementById("telefone").value.trim();
  const email = document.getElementById("email").value.trim();
  const planoSelecionado = JSON.parse(localStorage.getItem("planoSelecionado"));
  const plano = planoSelecionado ? `${planoSelecionado.plano} - R$ ${planoSelecionado.valor.replace('.', ',')}` : "Plano desconhecido";

  let pagamentoEscolhido = "Não selecionado";
  pagamentoRadios.forEach(radio => {
    if (radio.checked) pagamentoEscolhido = radio.value === "pix" ? "Pix" : "Cartão de Débito";
  });

  if (!pagamentoEscolhido || pagamentoEscolhido === "Não selecionado") {
    alert("Por favor, escolha a forma de pagamento.");
    return;
  }

  const dados = { nome, cpf, telefone, email, plano, pagamento: pagamentoEscolhido };

  console.log("Dados para enviar:", dados);

  fetch("form-handler.php", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(dados)
})
.then(res => {
  console.log("Resposta HTTP:", res.status);
  return res.text().then(texto => ({ status: res.status, ok: res.ok, texto }));
})
.then(({ status, ok, texto }) => {
  console.log("Resposta completa (texto):", texto);
  try {
    const data = JSON.parse(texto);
    if (ok || data.sucesso) {
      sucesso();
    } else if (data.erro) {
      alert("Erro: " + data.erro);
    } else {
      alert("Erro desconhecido ao enviar dados.");
    }
  } catch (e) {
    alert("Resposta do servidor não é JSON válido.");
  }
})
.catch(err => {
  console.error("Erro no fetch:", err);
  alert("Erro ao enviar.");
});

  function sucesso() {
    console.log("Função sucesso() executada");
    const sucesso = document.getElementById("mensagem-sucesso");
    sucesso.style.display = "block";
    sucesso.style.position = "relative";
    sucesso.style.zIndex = "9999";
    btnJaPaguei.style.display = "none";
    sucessoContainer.style.display = "block";
    sucessoContainer.scrollIntoView({ behavior: "smooth" });
  }
});

  function iniciarContador(minutos, segundos) {
    let tempoTotal = minutos * 60 + segundos;
    countdownInterval = setInterval(() => {
      const min = Math.floor(tempoTotal / 60);
      const seg = tempoTotal % 60;
      timerSpan.textContent = `${String(min).padStart(2, '0')}:${String(seg).padStart(2, '0')}`;
      if (tempoTotal <= 0) {
        clearInterval(countdownInterval);
        alert("Tempo expirado! Reiniciando a página...");
        location.reload();
      }
      tempoTotal--;
    }, 1000);
  }

  function pararContador() {
    clearInterval(countdownInterval);
    timerSpan.textContent = "";
  }

  window.copiarCodigoPix = function() {
  const codigo = document.getElementById("codigo-pix-qrcode").innerText;
  navigator.clipboard.writeText(codigo)
    .then(() => {
      // Mostrar o alert só uma vez
      if (!window._alertMostrado) {
        alert("Código Pix copiado!");
        window._alertMostrado = true;
        // Reseta o flag depois de 2 segundos pra poder mostrar outra vez se necessário
        setTimeout(() => { window._alertMostrado = false; }, 2000);
      }
    })
    .catch(() => {
      alert("Falha ao copiar o código Pix.");
    });
};

  // *** AQUI: preencher valor e nome do plano na página de pagamento ao carregar ***
  const planoSelecionado = JSON.parse(localStorage.getItem("planoSelecionado"));
  if (planoSelecionado) {
    const valorFormatado = planoSelecionado.valor.replace(".", ",");
    const nomePixSpan = document.getElementById("nome-pix");
    const valorPixSpan = document.getElementById("valor-pix");
    const nomeCartaoSpan = document.getElementById("nome-cartao");
    const valorCartaoSpan = document.getElementById("valor-cartao");

    if (nomePixSpan) nomePixSpan.textContent = planoSelecionado.plano;
    if (valorPixSpan) valorPixSpan.textContent = valorFormatado;
    if (nomeCartaoSpan) nomeCartaoSpan.textContent = planoSelecionado.plano;
    if (valorCartaoSpan) valorCartaoSpan.textContent = valorFormatado;
  }
});

function copiarChavePix() {
  const chavePix = document.getElementById("chave-pix").textContent;
  navigator.clipboard.writeText(chavePix).then(() => {
    alert("Chave Pix copiada!");
  }).catch(() => {
    alert("Falha ao copiar a chave Pix.");
  });

  const planoSelecionado = JSON.parse(localStorage.getItem("planoSelecionado"));

  if (planoSelecionado) {
    const nomePlano = planoSelecionado.plano || "Plano não definido";
    const valorPlano = planoSelecionado.valor ? planoSelecionado.valor.replace(".", ",") : "00,00";

    // Exibir nos campos de PIX
    const nomePixSpan = document.getElementById("nome-pix");
    const valorPixSpan = document.getElementById("valor-pix");
    if (nomePixSpan) nomePixSpan.textContent = nomePlano;
    if (valorPixSpan) valorPixSpan.textContent = valorPlano;

    // Exibir nos campos de Cartão
    const nomeCartaoSpan = document.getElementById("nome-cartao");
    const valorCartaoSpan = document.getElementById("valor-cartao");
    if (nomeCartaoSpan) nomeCartaoSpan.textContent = nomePlano;
    if (valorCartaoSpan) valorCartaoSpan.textContent = valorPlano;
  }
}