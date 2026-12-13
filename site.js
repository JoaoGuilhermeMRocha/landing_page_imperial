// Marmoraria Imperial. Sem JavaScript a página continua inteira:
// os produtos aparecem todos abertos (modo lista) e os links usam os valores escritos no HTML.
const site = window.SITE || {};
const calmo = matchMedia("(prefers-reduced-motion: reduce)");

// Contatos e textos vindos do config.js. Botão com data-msg leva a mensagem própria dele.
function preencherContatos() {
  const wa = (msg) => site.whatsapp && `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(msg || site.mensagem || "")}`;
  const links = {
    instagram: site.instagram && `https://instagram.com/${site.instagram}`,
    telefone: site.whatsapp && `tel:+${site.whatsapp}`,
    mapa: site.endereco && `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.endereco)}`,
  };
  for (const a of document.querySelectorAll("[data-link]")) {
    const href = a.dataset.link === "whatsapp" ? wa(a.dataset.msg) : links[a.dataset.link];
    if (href) a.href = href;
  }
  const textos = { ...site, instagram: site.instagram && `@${site.instagram}` };
  for (const el of document.querySelectorAll("[data-campo]")) {
    const valor = textos[el.dataset.campo];
    if (valor) el.textContent = valor;
  }
  for (const ano of document.querySelectorAll("[data-ano]")) ano.textContent = new Date().getFullYear();
}

// Cabeçalho ganha fundo ao rolar; menu do celular
function cabecalho() {
  const topo = document.querySelector("[data-cabecalho]");
  const botao = document.querySelector("[data-menu-botao]");
  const menu = document.querySelector("[data-menu]");
  const aberto = () => menu.classList.contains("aberto");
  const atualizar = () => topo.classList.toggle("rolado", scrollY > 24 || aberto());
  addEventListener("scroll", atualizar, { passive: true });
  atualizar();

  function alternar(abrir) {
    menu.classList.toggle("aberto", abrir);
    botao.setAttribute("aria-expanded", String(abrir));
    botao.setAttribute("aria-label", abrir ? "Fechar menu" : "Abrir menu");
    document.body.style.overflow = abrir ? "hidden" : "";
    atualizar();
  }
  botao.addEventListener("click", () => alternar(!aberto()));
  menu.addEventListener("click", (e) => { if (e.target.closest("a")) alternar(false); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && aberto()) { alternar(false); botao.focus(); } });
  matchMedia("(min-width: 1024px)").addEventListener("change", (m) => { if (m.matches) alternar(false); });
}

// Peças que sobem quando entram na tela
function revelar() {
  const itens = document.querySelectorAll(".rv");
  if (calmo.matches || !("IntersectionObserver" in window)) { itens.forEach((el) => el.classList.add("visivel")); return; }
  const obs = new IntersectionObserver((entradas) => {
    for (const e of entradas) if (e.isIntersecting) { e.target.classList.add("visivel"); obs.unobserve(e.target); }
  }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  itens.forEach((el) => obs.observe(el));
}

// WhatsApp flutuante some quando um botão grande de WhatsApp já está na tela
function waFlutuante() {
  const botao = document.querySelector("[data-wa-flutuante]");
  if (!botao || !("IntersectionObserver" in window)) return;
  const visiveis = new Set();
  const obs = new IntersectionObserver((entradas) => {
    for (const e of entradas) e.isIntersecting ? visiveis.add(e.target) : visiveis.delete(e.target);
    botao.classList.toggle("oculto", visiveis.size > 0);
  });
  document.querySelectorAll("[data-cta-grande]").forEach((el) => obs.observe(el));
}

// Produtos em janelas: uma aberta por vez. Sem JavaScript fica data-modo="lista" (tudo aberto).
function janelas() {
  const sec = document.querySelector("[data-projetos]");
  if (!sec) return;
  const artigos = [...sec.querySelectorAll("[data-proj]")];
  const celular = matchMedia("(max-width: 899.98px)");
  let atual = artigos[0].dataset.proj;

  function aplicar() {
    for (const a of artigos) {
      const aberto = a.dataset.proj === atual;
      a.classList.toggle("aberta", aberto);
      a.querySelector(".proj__aba").setAttribute("aria-expanded", String(aberto));
      a.querySelector(".proj__corpo").inert = !aberto; // fechado não pega foco
    }
  }

  function abrir(nome) {
    if (artigos.some((a) => a.dataset.proj === nome)) atual = nome;
    aplicar();
  }

  sec.addEventListener("click", (e) => {
    const botao = e.target.closest(".proj__aba");
    if (!botao) return;
    const art = botao.closest("[data-proj]");
    if (art.dataset.proj === atual) return;
    abrir(art.dataset.proj);
    // No celular a janela de cima fecha e a página sobe: traz a que abriu para a vista
    if (celular.matches) setTimeout(() => {
      const y = botao.getBoundingClientRect().top;
      if (y < 70 || y > innerHeight * .5) botao.scrollIntoView({ block: "start", behavior: calmo.matches ? "auto" : "smooth" });
    }, calmo.matches ? 0 : 560);
  });

  // Os itens de "O que fazemos" abrem o produto certo
  document.addEventListener("click", (e) => {
    const link = e.target.closest("[data-abrir]");
    if (!link) return;
    e.preventDefault();
    abrir(link.dataset.abrir);
    const suave = calmo.matches ? "auto" : "smooth";
    if (!celular.matches) { sec.closest("section").scrollIntoView({ block: "start", behavior: suave }); return; }
    // No celular espera a janela de cima fechar, senão a rolagem passa do ponto
    setTimeout(() => sec.querySelector(`[data-proj="${atual}"]`).scrollIntoView({ block: "start", behavior: suave }), calmo.matches ? 0 : 600);
  });

  sec.dataset.modo = "janelas";
  aplicar();
}

preencherContatos();
cabecalho();
revelar();
waFlutuante();
janelas();
