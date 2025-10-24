let buffer = [];
const maxSize = 5;
let turnoProductor = 0;
let turnoConsumidor = 0;

// Activar Enter para producir
document.addEventListener("keydown", function (e) {
  if (e.key === "Enter") {
    producir();
  }
});

function producir() {
  const pedidoInput = document.getElementById('pedido');
  const pedido = pedidoInput.value.trim();

  if (pedido === "") {
    registrarPaso("⚠️ No se ingresó ningún pedido. Producción cancelada.");
    return;
  }

  const sinMutex = document.getElementById("modoSinMutex")?.checked;

  if (sinMutex) {
    producirSinMutex(pedido);
  } else {
    producirConMutex(pedido);
  }

  pedidoInput.value = "";
}


function consumir() {
  const sinMutex = document.getElementById("modoSinMutex")?.checked;

  if (buffer.length === 0) {
    registrarPaso("❌ Búfer vacío. Consumidor espera...");
    actualizarSemaforos();
    return;
  }

  if (sinMutex && buffer.length >= 2) {
    // Conflicto: dos consumidores leen al mismo tiempo
    moverPersonaje("consumidor");
    moverPersonaje("consumidor2");

    animarPedido("", "consumir");
    animarPedido("", "consumir");

    const pedido1 = buffer[0] + "⚠️";
    const pedido2 = buffer[1] + "⚠️";

    buffer.splice(0, 2); // eliminar dos elementos

    registrarPaso("💥 Conflicto: Consumidor 1 y 2 leyeron simultáneamente");

    actualizarBuffer();
    return;
  }

  // Modo normal o solo un elemento disponible
  const consumidorActivo = turnoConsumidor === 0 ? "consumidor" : "consumidor2";
  const nombreProceso = turnoConsumidor === 0 ? "Consumidor 1" : "Consumidor 2";

  moverPersonaje(consumidorActivo);
  animarPedido("", "consumir");

  buffer.shift();
  ejecutarSecuencia("consumo", "consumir", nombreProceso);

  turnoConsumidor = (turnoConsumidor + 1) % 2;
  actualizarBuffer();
}


function producirConMutex(pedido) {
  if (buffer.length >= maxSize) {
    registrarPaso("❌ Búfer lleno. Productor espera...");
    actualizarSemaforos();
    return;
  }

  const productorActivo = turnoProductor === 0 ? "productor" : "productor2";
  const nombreProceso = turnoProductor === 0 ? "Productor 1" : "Productor 2";

  moverPersonaje(productorActivo);
  animarPedido("", "producir");

  buffer.push(pedido);
  ejecutarSecuencia(pedido, "producir", nombreProceso);

  turnoProductor = (turnoProductor + 1) % 2;
  actualizarBuffer();
}

function producirSinMutex(pedido) {
  if (buffer.length >= maxSize - 1) {
    registrarPaso("❌ Búfer casi lleno. No hay espacio para dos productores.");
    actualizarSemaforos();
    return;
  }

  moverPersonaje("productor");
  moverPersonaje("productor2");

  animarPedido("", "producir");
  animarPedido("", "producir");

  buffer.push(pedido + "⚠️");
  buffer.push(pedido + "⚠️");

  registrarPaso("💥 Conflicto: Productor 1 y Productor 2 escribieron simultáneamente");
  actualizarBuffer();
}

function moverPersonaje(id) {
  const personaje = document.getElementById(id);
  let clase = "";
  if (id === "productor") clase = "mover-productor";
  else if (id === "productor2") clase = "mover-productor2";
  else if (id === "consumidor") clase = "mover-consumidor";
  else if (id === "consumidor2") clase = "mover-consumidor2";

  personaje.classList.add(clase);
  setTimeout(() => personaje.classList.remove(clase), 600);
}

function animarPedido(pedido, tipo) {
  const animado = document.getElementById("pedidoAnimado");
  animado.textContent = ""; // ocultar texto
  animado.style.transform = tipo === "producir" ? "translateX(120px)" : "translateX(-120px)";
  animado.style.opacity = 1;
  setTimeout(() => {
    animado.style.opacity = 0;
    animado.style.transform = "translateX(0)";
  }, 600);
}

function ejecutarSecuencia(pedido, tipo, procesoNombre) {
  const pasos = [
    `🔒 ${procesoNombre} → sem_acquire(&Mutex)`,
    `🔒 ${procesoNombre} → Mutex`,
    `🔒 ${procesoNombre} → Entra a sección crítica`,
    `📦 ${procesoNombre} → Búfer actualizado`,
    `🔓 ${procesoNombre} → Sem_release(&Mutex)`,
    `🔓 ${procesoNombre} → Sale de sección crítica`
  ];

  const flujo = document.getElementById("flujoPasos");
  flujo.innerHTML = ""; // ← borra el proceso anterior

  let i = 0;

  function activarPaso() {
    if (i > 0) document.getElementById(`paso${i - 1}`).classList.remove("activo");
    if (i < pasos.length) {
      document.getElementById(`paso${i}`).classList.add("activo");

      const linea = document.createElement("div");
      linea.textContent = pasos[i];
      flujo.appendChild(linea);

      i++;
      setTimeout(activarPaso, 300);
    }
  }

  activarPaso();
}

function registrarPaso(texto) {
  const flujo = document.getElementById("flujoPasos");
  flujo.innerHTML = ""; // ← borra todo lo anterior
  const linea = document.createElement("div");
  linea.textContent = texto;
  flujo.appendChild(linea);
}


function actualizarBuffer() {
  const visual = document.getElementById("bufferVisual");
  visual.innerHTML = "";

  for (let i = 0; i < maxSize; i++) {
    const celda = document.createElement("div");
    celda.className = "celda-buffer " + (buffer[i] ? "ocupada" : "libre");
    celda.textContent = ""; // ocultar contenido
    visual.appendChild(celda);
  }

  const estado = document.getElementById("estadoBuffer");
  estado.textContent = `📦 Búfer: ${buffer.length}/${maxSize}`;

  const lista = document.getElementById("listaPedidos");
  if (lista) {
    lista.innerHTML = "";
    buffer.forEach((pedido, i) => {
      const item = document.createElement("div");
      item.textContent = `🧾 ${pedido}`;
      lista.appendChild(item);
    });
  }
}

function actualizarSemaforos() {
  const sp = document.getElementById("semaforo-productor");
  const sc = document.getElementById("semaforo-consumidor");

  sp.className = "semaforo " + (buffer.length >= maxSize ? "semaforo-bloqueado" : "semaforo-activo");
  sc.className = "semaforo " + (buffer.length === 0 ? "semaforo-bloqueado" : "semaforo-activo");
}
