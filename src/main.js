import { createClient } from "@supabase/supabase-js";

const PANEL = "https://c2-me.app";
const PAISES = [
  ["cr", "Costa Rica", "506"],
  ["ar", "Argentina", "54"],
  ["bo", "Bolivia", "591"],
  ["br", "Brasil", "55"],
  ["cl", "Chile", "56"],
  ["co", "Colombia", "57"],
  ["ec", "Ecuador", "593"],
  ["sv", "El Salvador", "503"],
  ["es", "España", "34"],
  ["us", "Estados Unidos", "1"],
  ["gt", "Guatemala", "502"],
  ["hn", "Honduras", "504"],
  ["mx", "México", "52"],
  ["ni", "Nicaragua", "505"],
  ["pa", "Panamá", "507"],
  ["py", "Paraguay", "595"],
  ["pe", "Perú", "51"],
  ["pr", "Puerto Rico", "1787"],
  ["do", "República Dominicana", "1809"],
  ["uy", "Uruguay", "598"],
  ["ve", "Venezuela", "58"],
  ["de", "Alemania", "49"],
  ["au", "Australia", "61"],
  ["at", "Austria", "43"],
  ["be", "Bélgica", "32"],
  ["bz", "Belice", "501"],
  ["ca", "Canadá", "1"],
  ["cn", "China", "86"],
  ["kr", "Corea del Sur", "82"],
  ["cu", "Cuba", "53"],
  ["dk", "Dinamarca", "45"],
  ["ae", "Emiratos Árabes", "971"],
  ["fr", "Francia", "33"],
  ["gr", "Grecia", "30"],
  ["ht", "Haití", "509"],
  ["nl", "Países Bajos", "31"],
  ["in", "India", "91"],
  ["ie", "Irlanda", "353"],
  ["il", "Israel", "972"],
  ["it", "Italia", "39"],
  ["jm", "Jamaica", "1876"],
  ["jp", "Japón", "81"],
  ["ma", "Marruecos", "212"],
  ["no", "Noruega", "47"],
  ["nz", "Nueva Zelanda", "64"],
  ["pt", "Portugal", "351"],
  ["gb", "Reino Unido", "44"],
  ["ru", "Rusia", "7"],
  ["se", "Suecia", "46"],
  ["ch", "Suiza", "41"],
  ["za", "Sudáfrica", "27"],
  ["tt", "Trinidad y Tobago", "1868"],
  ["tr", "Turquía", "90"],
];
const WHATSAPP = "https://wa.me/50664441991";
const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_KEY;
const supabase = url && key ? createClient(url, key) : null;

const PLANES = [
  {
    id: "demo",
    nombre: "Contact2me Demo",
    label: "Demo",
    price: "Gratis 30 días",
    compra: 0,
    mes: 0,
    creadas: 1,
    publicadas: 1,
    texto: "Prueba la plataforma 30 días. Al registrarte se crea tu usuario y entras a c2-me.app. Si no pasas a un plan de pago, al cumplirse el tiempo solo puedes mirar.",
    cierre: "Academia Basic.",
    logo: "/marca/plan-demo.png",
    video: "",
  },
  {
    id: "basic",
    nombre: "Contact2me Basic",
    label: "Basic",
    price: "USD 99 + 19.90/mes",
    compra: 99,
    mes: 19.9,
    iva: 13,
    creadas: 5,
    publicadas: 2,
    texto: "Para publicar un par de páginas y ajustarlas.",
    cierre: "Academia Basic.",
    logo: "/marca/plan-basic.png",
    video: "",
  },
  {
    id: "pro",
    nombre: "Contact2me Pro",
    label: "Pro",
    price: "USD 299 + 29.90/mes",
    compra: 299,
    mes: 29.9,
    iva: 13,
    creadas: 10,
    publicadas: 7,
    texto: "Para varias campañas activas, con cambios de texto, color y fotos.",
    cierre: "Academia Basic y Pro. Incluye la IA de prospectos.",
    logo: "/marca/plan-pro.png",
    video: "",
  },
  {
    id: "premium",
    nombre: "Contact2me Premium",
    label: "Premium",
    price: "USD 599 + 49.90/mes",
    compra: 599,
    mes: 49.9,
    iva: 13,
    creadas: 20,
    publicadas: 15,
    texto: "Para armar y personalizar muchas campañas a la vez.",
    cierre: "Todas las academias. Incluye la IA de prospectos y el CRM externo.",
    logo: "/marca/plan-premium.png",
    video: "",
  },
];

const params = new URLSearchParams(location.search);
const refInicial = params.get("ref") || "";
let elegido = PLANES.some((plan) => plan.id === (params.get("plan") || "").toLowerCase())
  ? params.get("plan").toLowerCase()
  : "demo";
let enviando = false;

const dinero = (valor) => `USD ${Number(valor).toFixed(2)}`;
const conIva = (valor, iva = 13) => Math.round(Number(valor) * (1 + Number(iva) / 100) * 100) / 100;
const planActual = () => PLANES.find((plan) => plan.id === elegido) || PLANES[0];

function esc(valor) {
  return String(valor ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function cupo(creadas, publicadas) {
  if (!creadas) return "";
  if (creadas === 1 && publicadas <= 1) return "1 campaña y se puede publicar.";
  if (!publicadas || publicadas >= creadas) return `Hasta ${creadas} campañas y se pueden publicar todas.`;
  return `Hasta ${creadas} campañas, ${publicadas} publicadas a la vez.`;
}

function detalle(plan) {
  const extra = plan.compra ? ` Al precio se le suma ${plan.iva}% de IVA.` : "";
  return `${cupo(plan.creadas, plan.publicadas)} ${plan.cierre}${extra}`.trim();
}

function precioVisible(amount, period, fallback) {
  const monto = String(amount ?? "").trim();
  const periodo = String(period ?? "").trim();
  if (!monto) return fallback;
  if (!periodo) return monto;
  return periodo.startsWith("/") ? `${monto}${periodo}` : `${monto} ${periodo}`;
}

function numerosDe(amount, compra, mes) {
  const lista = String(amount || "").match(/\d+(?:[.,]\d+)?/g) || [];
  const valores = lista.map((item) => Number(item.replace(",", "."))).filter((item) => Number.isFinite(item));
  if (valores.length >= 2) return { compra: valores[0], mes: valores[1] };
  return { compra, mes };
}

function aplicarPrecios(raw) {
  let lista = raw;
  if (typeof raw === "string") {
    try {
      lista = JSON.parse(raw);
    } catch {
      return;
    }
  }
  if (!Array.isArray(lista)) return;
  PLANES.forEach((plan) => {
    const editado = lista.find((item) => item && (item.name === plan.nombre || item.label === plan.label));
    if (!editado) return;
    const landings = Number(editado.landings);
    const creadas = Number(editado.creadas);
    if (Number.isFinite(landings) && landings >= 0) plan.publicadas = landings;
    if (Number.isFinite(creadas) && creadas >= 0 && editado.creadas !== null && editado.creadas !== "") {
      plan.creadas = Math.max(creadas, plan.publicadas);
    }
    const video = String(editado.video || "").trim();
    plan.video = /^https?:\/\//i.test(video) ? video : "";
    if (plan.id !== "demo") {
      const ivaNum = Number(editado.iva);
      plan.iva = Number.isFinite(ivaNum) && ivaNum >= 0 && ivaNum <= 100 ? ivaNum : 13;
      if (editado.compra !== undefined && editado.compra !== null && editado.compra !== "") {
        const compra = Number(editado.compra);
        const mes = Number(editado.mes);
        if (Number.isFinite(compra) && compra >= 0) plan.compra = compra;
        if (Number.isFinite(mes) && mes >= 0) plan.mes = mes;
      } else {
        const numeros = numerosDe(editado.amount, plan.compra, plan.mes);
        plan.compra = numeros.compra;
        plan.mes = numeros.mes;
      }
      const plano = (n) => (Number.isInteger(Number(n)) ? String(Number(n)) : Number(n).toFixed(2));
      plan.price = `USD ${plano(plan.compra)} + ${plano(plan.mes)}/mes`;
    } else {
      plan.price = precioVisible(editado.amount, editado.period, plan.price);
    }
  });
}

function embedDe(url) {
  const texto = String(url || "").trim();
  if (!/^https?:\/\//i.test(texto)) return "";
  if (/panda/i.test(texto)) {
    if (/\/embed\/?/i.test(texto)) return texto;
    try {
      const enlace = new URL(texto);
      const id = enlace.searchParams.get("v");
      if (id && /pandavideo/i.test(enlace.host)) return `https://${enlace.host}/embed/?v=${encodeURIComponent(id)}`;
    } catch {
      return "";
    }
    return "";
  }
  const vimeo = texto.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`;
  const youtube = texto.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:embed\/|shorts\/|watch\?v=|v\/))([\w-]{6,})/);
  if (youtube) return `https://www.youtube.com/embed/${youtube[1]}`;
  return "";
}

function pintarPlanes() {
  const raiz = document.querySelector("#planes");
  raiz.innerHTML = PLANES.map((plan) => {
    const embed = embedDe(plan.video);
    const medio = embed
      ? `<iframe src="${esc(embed)}" title="Video ${esc(plan.label)}" allow="fullscreen" allowfullscreen></iframe>`
      : `<img src="${esc(plan.logo)}" alt="" />`;
    return `
    <article class="card ${esc(plan.id)} ${plan.id === elegido ? "on" : ""}" id="plan-${esc(plan.id)}">
      <div class="sello ${embed ? "con-video" : ""}">
        ${medio}
      </div>
      <h2>${esc(plan.label)}</h2>
      <strong class="precio">${esc(plan.price)}</strong>
      <p>${esc(plan.texto)}</p>
      <p class="detalle">${esc(detalle(plan))}</p>
      <button type="button" class="btn ${plan.id === "demo" ? "primary" : "line"}" data-plan="${esc(plan.id)}">
        ${plan.id === "demo" ? "PRUEBE C-2Me ahora" : "Comprar"}
      </button>
    </article>`;
  }).join("");
  raiz.querySelectorAll("[data-plan]").forEach((boton) => {
    boton.addEventListener("click", () => {
      elegido = boton.dataset.plan;
      pintarPlanes();
      pintarFormulario();
      document.querySelector("#pedido").scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
}

function paisHtml() {
  const opciones = PAISES.map(([iso, nombre, codigo]) => `
    <li>
      <button type="button" class="pais-op" data-pais="${esc(codigo)}" data-iso="${esc(iso)}" data-nombre="${esc(nombre)}">
        <img src="https://flagcdn.com/24x18/${esc(iso)}.png" alt="" width="24" height="18" />
        <span>${esc(nombre)}</span>
        <b>+${esc(codigo)}</b>
      </button>
    </li>`).join("");
  return `
    <span class="pais">
      <input type="hidden" name="pais" value="506" />
      <button type="button" class="pais-btn" data-pais-abrir aria-label="Código de país">
        <img data-pais-img src="https://flagcdn.com/24x18/cr.png" alt="" width="24" height="18" />
        <span data-pais-codigo>+506</span>
        <i aria-hidden="true">▾</i>
      </button>
      <ul class="pais-lista" hidden>
        <li class="pais-filtrar"><input class="pais-busca" type="text" autocomplete="off" /></li>
        ${opciones}
      </ul>
    </span>`;
}

function filtrarPaises(input) {
  const escrito = input.value.trim().toLowerCase();
  const numero = escrito.replace(/^\+/, "");
  input.closest(".pais").querySelectorAll(".pais-op").forEach((opcion) => {
    const nombre = String(opcion.dataset.nombre || "").toLowerCase();
    const codigo = String(opcion.dataset.pais || "");
    const visible = !escrito || nombre.includes(escrito) || codigo.includes(numero) || `+${codigo}`.includes(escrito);
    opcion.parentElement.hidden = !visible;
  });
}

function bloqueIva(plan) {
  if (!plan.compra) return "";
  return `
    <div class="totales">
      <strong>Compra ${esc(dinero(plan.compra))} + IVA ${esc(plan.iva)}% = ${esc(dinero(conIva(plan.compra, plan.iva)))}</strong>
      <span>Mensual ${esc(dinero(plan.mes))} + IVA ${esc(plan.iva)}% = ${esc(dinero(conIva(plan.mes, plan.iva)))}</span>
      <span class="nota">El código de recomendación no da descuento. Este pago es la compra con IVA. La mensualidad no entra aquí.</span>
    </div>
  `;
}

function pintarFormulario() {
  const plan = planActual();
  const form = document.querySelector("#formulario");
  const demo = plan.id === "demo";
  const avisoRef = refInicial
    ? `<p class="nota">Te recomendaron con el código ${esc(refInicial)}.</p>`
    : "";
  const marca = (texto) => `<small class="${texto === "Obligatorio" ? "obliga" : ""}">${texto}</small>`;
  form.innerHTML = `
    <img class="logo-compra" src="${esc(plan.logo)}" alt="${esc(plan.label)}" />
    <h2>${demo ? "Prueba C-2Me 30 días" : `Comprar ${esc(plan.label)}`}</h2>
    ${avisoRef}
    <p class="muted">${demo ? "Se crea tu usuario al instante. Dura 30 días. Lo marcado como Obligatorio hay que llenarlo." : "Lo marcado como Obligatorio hay que llenarlo para pagar. Lo Opcional se puede dejar en blanco."}</p>
    ${bloqueIva(plan)}
    <label class="campo"><span>Nombre ${marca("Obligatorio")}</span><input name="nombre" required /></label>
    ${demo ? `<label class="campo"><span>Usuario ${marca("Obligatorio")}</span><input name="usuario" required autocapitalize="none" spellcheck="false" /></label>` : ""}
    <label class="campo"><span>Correo ${marca("Obligatorio")}</span><input name="correo" type="email" required /></label>
    ${demo ? `<label class="campo"><span>Clave ${marca("Obligatorio")}</span><input name="clave" type="password" minlength="6" required /></label>` : `
      <label class="campo"><span>WhatsApp ${marca("Obligatorio")}</span>
        <span class="fila">
          ${paisHtml()}
          <input name="telefono" inputmode="tel" required placeholder="Número" />
        </span>
      </label>
      <label class="campo"><span>Código de recomendación ${marca("Opcional")}</span><input name="ref" value="${esc(refInicial)}" /></label>
      <h3>Factura ${marca("Opcional. El IVA se suma igual.")}</h3>
      <label class="campo"><span>Razón social ${marca("Opcional")}</span><input name="razon" /></label>
      <label class="campo"><span>Cédula jurídica ${marca("Opcional")}</span><input name="cedula" /></label>
      <label class="campo"><span>Dirección ${marca("Opcional")}</span><input name="direccion" /></label>
    `}
    <div class="aceptar">
      <label class="check"><input name="terminos" type="checkbox" required /><span>Acepto los <a href="/legal.html#terminos" target="_blank" rel="noreferrer">términos y condiciones</a>. ${marca("Obligatorio")}</span></label>
      <label class="check"><input name="privacidad" type="checkbox" required /><span>Acepto la <a href="/legal.html#privacidad" target="_blank" rel="noreferrer">política de privacidad</a>. ${marca("Obligatorio")}</span></label>
    </div>
    <p class="error" id="error" hidden></p>
    <p class="nota" id="aviso" hidden></p>
    ${demo
      ? `<button class="btn primary" type="submit">PRUEBE C-2Me ahora</button>`
      : `<div class="pago-botones">
          <button class="btn primary" type="submit" name="medio" value="stripe">Pagar con Stripe</button>
          <button class="btn line" type="submit" name="medio" value="paypal">Pagar con PayPal</button>
        </div>`}
  `;
  form.onsubmit = enviar;
}

function leer(form, nombre) {
  return String(new FormData(form).get(nombre) || "").trim();
}

function mostrar(id, texto) {
  const nodo = document.querySelector(id);
  if (!nodo) return;
  nodo.hidden = !texto;
  nodo.textContent = texto || "";
}

async function enviar(event) {
  event.preventDefault();
  if (enviando) return;
  const form = event.currentTarget;
  const plan = planActual();
  const usuario = leer(form, "usuario");
  mostrar("#error", "");
  mostrar("#aviso", "");
  if (!supabase) {
    mostrar("#error", "Falta conectar la base de datos de esta página.");
    return;
  }
  enviando = true;
  const boton = event.submitter || form.querySelector("[type=submit]");
  form.querySelectorAll("[type=submit]").forEach((item) => {
    item.disabled = true;
  });
  boton.textContent = plan.id === "demo" ? "Creando…" : "Abriendo pago…";
  if (plan.id === "demo") {
    const { data, error } = await supabase.rpc("unirse_demo", {
      p_usuario: usuario,
      p_nombre: leer(form, "nombre"),
      p_correo: leer(form, "correo"),
      p_clave: leer(form, "clave"),
      p_ref: refInicial,
    });
    enviando = false;
    if (error) {
      boton.disabled = false;
      boton.textContent = "PRUEBE C-2Me ahora";
      mostrar("#error", (error.message || "No se pudo crear la prueba.").replace(/^.*ERROR:\s*/, "").split("\n")[0]);
      return;
    }
    form.innerHTML = `<h2>Listo</h2><p>Tu ID es ${esc(data || "el que te asignó la plataforma")}. Entra en ${esc(PANEL)} con el usuario ${esc(usuario)}. La prueba dura 30 días.</p><a class="btn primary" href="${esc(PANEL)}">Entrar al panel</a>`;
    return;
  }
  const telefono = `+${leer(form, "pais")} ${leer(form, "telefono")}`;
  const medio = event.submitter?.value === "paypal" ? "paypal" : "stripe";
  const regreso = `${location.origin}${location.pathname.replace(/index\.html$/, "")}`.replace(/\/$/, "");
  const { data: destino, error } = await supabase.rpc("iniciar_pago", {
    p_plan: plan.id,
    p_medio: medio,
    p_regreso: regreso || location.origin,
    p_nombre: leer(form, "nombre"),
    p_correo: leer(form, "correo"),
    p_telefono: telefono,
    p_ref: leer(form, "ref"),
    p_razon: leer(form, "razon"),
    p_cedula: leer(form, "cedula"),
    p_direccion: leer(form, "direccion"),
    p_factura: "",
  });
  enviando = false;
  if (error || !destino) {
    form.querySelectorAll("[type=submit]").forEach((item) => {
      item.disabled = false;
    });
    boton.textContent = medio === "paypal" ? "Pagar con PayPal" : "Pagar con Stripe";
    mostrar("#error", (error?.message || "No se pudo abrir el pago.").replace(/^.*ERROR:\s*/, "").split("\n")[0]);
    return;
  }
  try {
    sessionStorage.setItem("c2m-correo-pago", leer(form, "correo"));
  } catch {}
  location.href = destino;
}

const DESCARGAS = {
  brochure: "Descargar brochure",
  terminos: "Descargar términos",
  privacidad: "Descargar privacidad",
  etica: "Descargar código de ética",
};

const LOCALES = {
  terminos: "/docs/terminos-c2me.pdf",
  privacidad: "/docs/privacidad-c2me.pdf",
  etica: "/docs/etica-c2me.pdf",
};

async function pintarDocs() {
  const caja = document.querySelector("#docs");
  if (!caja) return;
  let lista = [];
  if (supabase) {
    const { data } = await supabase.rpc("documentos_venta");
    lista = data || [];
  }
  caja.innerHTML = Object.entries(DESCARGAS).map(([clave, texto]) => {
    const archivo = lista.find((item) => item.clave === clave && /^https?:\/\//i.test(item.url || ""));
    const url = archivo?.url || LOCALES[clave] || "";
    return url
      ? `<a href="${esc(url)}" target="_blank" rel="noreferrer">${esc(texto)}</a>`
      : `<span>${esc(texto)}</span>`;
  }).join("") + `<a href="/legal.html">Ver políticas</a>`;
}

function irAlPlan(id) {
  elegido = id;
  pintarPlanes();
  pintarFormulario();
  document.getElementById(`plan-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

async function cargarPrecios() {
  if (!supabase) return;
  const { data } = await supabase.rpc("precios_unete");
  if (!data) return;
  aplicarPrecios(data);
  pintarPlanes();
  pintarFormulario();
}

pintarPlanes();
pintarFormulario();
pintarDocs();
cargarPrecios();
document.querySelectorAll("[data-ir]").forEach((boton) => {
  boton.addEventListener("click", () => irAlPlan(boton.dataset.ir));
});
function aviso(html) {
  const nodo = document.querySelector("#regreso");
  nodo.hidden = false;
  nodo.innerHTML = html;
}

function modalPago(html) {
  const previo = document.querySelector(".pago-modal");
  if (previo) previo.remove();
  const capa = document.createElement("div");
  capa.className = "pago-modal";
  capa.innerHTML = `<div class="pago-modal-card" role="dialog" aria-modal="true">${html}</div>`;
  capa.addEventListener("click", (event) => {
    if (event.target === capa || event.target.closest("[data-cerrar-modal]")) capa.remove();
  });
  document.body.appendChild(capa);
  return capa;
}

async function confirmarPago(medio, ref) {
  const nodo = document.querySelector("#regreso");
  nodo.hidden = false;
  nodo.textContent = "Confirmando el pago…";
  if (!supabase) {
    nodo.textContent = "No se pudo confirmar el pago.";
    return;
  }
  const { data, error } = await supabase.rpc("cerrar_pago", { p_medio: medio, p_ref: ref });
  if (error || !data) {
    nodo.textContent = (error?.message || "No se pudo confirmar el pago.").replace(/^.*ERROR:\s*/, "").split("\n")[0];
    return;
  }
  nodo.hidden = true;
  if (data.ya) {
    modalPago(`
      <h2>Ese correo ya tiene cuenta</h2>
      <p>Este correo ya está registrado en C-2Me. Entra con tu usuario y clave de siempre.</p>
      <a class="btn primary" href="${esc(data.panel || PANEL)}">Entrar al panel</a>
      <button type="button" class="btn line" data-cerrar-modal>Cerrar</button>
    `);
    return;
  }
  const correoUsado = (() => {
    try {
      return sessionStorage.getItem("c2m-correo-pago") || "";
    } catch {
      return "";
    }
  })();
  modalPago(`
    <h2>¡Pago recibido!</h2>
    <p>
      ${data.correo
        ? `Tu cuenta ya está activa. Te enviamos la <strong>factura</strong> y tu <strong>acceso</strong> (ID, usuario y clave)${correoUsado ? ` a <strong>${esc(correoUsado)}</strong>` : " al correo que usaste en la compra"}. Si no lo ves en unos minutos, revisa la carpeta de spam.`
        : "Tu cuenta ya está activa, pero el correo no salió. Escríbenos a soporte para que te pasen el acceso."}
    </p>
    <a class="btn primary" href="${esc(data.panel || PANEL)}">Entrar al panel</a>
    <button type="button" class="btn line" data-cerrar-modal>Cerrar</button>
  `);
  try {
    sessionStorage.removeItem("c2m-correo-pago");
  } catch {}
}

document.addEventListener("input", (event) => {
  if (event.target.classList?.contains("pais-busca")) filtrarPaises(event.target);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && event.target.classList?.contains("pais-busca")) event.preventDefault();
});
document.addEventListener("click", (event) => {
  if (event.target.closest(".pais-busca")) return;
  const opcion = event.target.closest(".pais-op");
  if (opcion) {
    const caja = opcion.closest(".pais");
    caja.querySelector('input[name="pais"]').value = opcion.dataset.pais;
    caja.querySelector("[data-pais-codigo]").textContent = `+${opcion.dataset.pais}`;
    caja.querySelector("[data-pais-img]").src = `https://flagcdn.com/24x18/${opcion.dataset.iso}.png`;
    caja.querySelector(".pais-lista").hidden = true;
    return;
  }
  const abrir = event.target.closest(".pais-btn");
  document.querySelectorAll(".pais-lista").forEach((lista) => {
    const esEsta = abrir && lista.parentElement === abrir.parentElement;
    lista.hidden = esEsta ? !lista.hidden : true;
    if (esEsta && !lista.hidden) {
      const busca = lista.querySelector(".pais-busca");
      busca.value = "";
      filtrarPaises(busca);
      busca.focus();
    }
  });
});

if (params.get("plan")) document.getElementById(`plan-${elegido}`)?.scrollIntoView();
const sesionPago = params.get("session_id") || "";
const tokenPago = params.get("token") || "";
if (params.get("pago") === "ok" && (sesionPago || tokenPago)) {
  confirmarPago(sesionPago ? "stripe" : "paypal", sesionPago || tokenPago);
} else if (params.get("pago") === "ok") {
  aviso("<p>No se pudo confirmar el pago.</p>");
} else if (params.get("pago") === "cancelado") {
  aviso("<p>El pago se canceló.</p>");
}
