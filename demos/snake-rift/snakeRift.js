// SNAKE: RIFT - Iker Carmona Mata - u6105302
// Juego Snake con portales. WebGL2 sin librerías.

const ANCHO = 24, ALTO = 18;
const canvas = document.getElementById("canvas");
const gl = canvas.getContext("webgl2");

let serpiente, direccion, siguiente, comida, portales, primero;
let puntos, energia, estado, ultimoPaso = 0, giroPendiente = false;

// Paleta negro y verde. Los portales tienen tonos distintos.
const verde = [0.20, 0.80, 0.25];
const verdeClaro = [0.65, 1.0, 0.30];
const verdeOscuro = [0.10, 0.52, 0.25];
const comidaVerde = [0.90, 1.0, 0.18];

// 1. WebGL2: compilar shaders y crear un buffer.
let programa, buffer;
function iniciarWebGL() {
  if (!gl) { alert("Este navegador no soporta WebGL2"); return false; }

  function shader(tipo, id) {
    const s = gl.createShader(tipo);
    gl.shaderSource(s, document.getElementById(id).textContent);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(s));
    }
    return s;
  }

  programa = gl.createProgram();
  gl.attachShader(programa, shader(gl.VERTEX_SHADER, "vertexShader"));
  gl.attachShader(programa, shader(gl.FRAGMENT_SHADER, "fragmentShader"));
  gl.linkProgram(programa);
  if (!gl.getProgramParameter(programa, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(programa));
  }
  gl.useProgram(programa);

  programa.pos = gl.getAttribLocation(programa, "posicion");
  programa.color = gl.getAttribLocation(programa, "color");
  programa.tamano = gl.getUniformLocation(programa, "tamanoPunto");
  programa.brillo = gl.getUniformLocation(programa, "brillo");

  buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.vertexAttribPointer(programa.pos, 2, gl.FLOAT, false, 20, 0);
  gl.vertexAttribPointer(programa.color, 3, gl.FLOAT, false, 20, 8);
  gl.enableVertexAttribArray(programa.pos);
  gl.enableVertexAttribArray(programa.color);
  gl.clearColor(0.02, 0.04, 0.02, 1);
  return true;
}

// 2. Dibujo: un vértice tiene x, y, rojo, verde y azul.
function vertice(lista, x, y, color) {
  lista.push(x / ANCHO * 2 - 1, 1 - y / ALTO * 2, ...color);
}

function dibujar(tipo, vertices, tamano = 5, brillo = 1) {
  if (vertices.length === 0) return;
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.DYNAMIC_DRAW);
  gl.uniform1f(programa.tamano, tamano);
  gl.uniform1f(programa.brillo, brillo);
  gl.drawArrays(tipo, 0, vertices.length / 5);
}

// Cada cuadrado son dos triángulos.
function cuadrado(lista, x, y, color) {
  const a = x + 0.08, b = y + 0.08;
  const c = x + 0.92, d = y + 0.92;
  [[a,b],[c,b],[a,d],[c,b],[c,d],[a,d]].forEach(p => {
    vertice(lista, p[0], p[1], color);
  });
}

// Función geométrica propia: puntos de un círculo.
function circulo(x, y, radio, color) {
  const vertices = [];
  for (let i = 0; i < 32; i++) {
    const angulo = i * 2 * Math.PI / 32;
    vertice(vertices, x + Math.cos(angulo) * radio,
             y + Math.sin(angulo) * radio, color);
  }
  return vertices;
}

// 3. Crear una partida y generar comida libre.
function igual(a, b) { return a.x === b.x && a.y === b.y; }
function dentro(p) { return p.x >= 0 && p.x < ANCHO && p.y >= 0 && p.y < ALTO; }
function enSerpiente(p) { return serpiente.some(s => igual(s, p)); }
function enPortal(p) { return portales && portales.some(q => igual(q, p)); }

function nuevaComida() {
  const libres = [];
  for (let y = 0; y < ALTO; y++) {
    for (let x = 0; x < ANCHO; x++) {
      const p = {x, y};
      if (!enSerpiente(p) && !enPortal(p) && !(primero && igual(p, primero))) {
        libres.push(p);
      }
    }
  }
  if (libres.length === 0) {
    estado = "ganado";
    mensaje("¡Has ganado!");
    return null;
  }
  return libres[Math.floor(Math.random() * libres.length)];
}

function actualizarDatos() {
  document.getElementById("puntos").textContent = puntos;
  document.getElementById("energia").textContent = energia + "/4";
}
function mensaje(texto) { document.getElementById("mensaje").textContent = texto; }

function nuevoJuego() {
  serpiente = [{x:8,y:9}, {x:7,y:9}, {x:6,y:9}];
  direccion = {x:1,y:0};
  siguiente = direccion;
  portales = null;
  primero = null;
  puntos = 0;
  energia = 0;
  giroPendiente = false;
  estado = "jugando";
  ultimoPaso = 0;
  comida = nuevaComida();
  actualizarDatos();
  mensaje("¡A jugar! Consigue 2 de energía para abrir portales.");
}

// 4. Mover la cabeza, comprobar colisiones y seguir con la cola.
function mover() {
  direccion = siguiente;
  giroPendiente = false;
  const cabeza = serpiente[0];
  const entrada = {x:cabeza.x + direccion.x, y:cabeza.y + direccion.y};

  if (!dentro(entrada)) return perder();

  let destino = entrada;
  if (portales) {
    if (igual(entrada, portales[0])) destino = portales[1];
    else if (igual(entrada, portales[1])) destino = portales[0];
  }

  const come = comida && igual(destino, comida);
  // La última pieza se libera al avanzar, salvo cuando comemos.
  const cuerpo = come ? serpiente : serpiente.slice(0, -1);
  if (cuerpo.some(p => igual(p, entrada) || igual(p, destino))) return perder();

  // Guardamos las posiciones de la cabeza: la cola sigue ese camino.
  serpiente.unshift({...destino});
  if (come) {
    puntos += 10;
    energia = Math.min(4, energia + 1);
    comida = nuevaComida();
    actualizarDatos();
  } else {
    serpiente.pop();
  }
}

function perder() {
  estado = "perdido";
  mensaje("GAME OVER. Puntuación: " + puntos + ". Pulsa Jugar para repetir.");
}

// 5. Clics: colocar dos portales, gastando 2 de energía.
canvas.addEventListener("click", event => {
  if (estado !== "jugando") return;
  if (energia < 2) return mensaje("Necesitas 2 de energía.");

  const r = canvas.getBoundingClientRect();
  const p = {
    x: Math.floor((event.clientX - r.left) / r.width * ANCHO),
    y: Math.floor((event.clientY - r.top) / r.height * ALTO)
  };
  if (!dentro(p) || enSerpiente(p) || igual(p, comida) || enPortal(p)) {
    return mensaje("Elige una casilla vacía.");
  }
  if (!primero) {
    primero = p;
    mensaje("Portal verde claro elegido. Haz otro clic para el segundo.");
  } else if (!igual(primero, p)) {
    if (enSerpiente(primero) || igual(primero, comida)) {
      primero = null;
      return mensaje("El primer portal ya no está libre. Inténtalo otra vez.");
    }
    portales = [primero, p];  // Sustituimos la pareja anterior.
    primero = null;
    energia -= 2;
    actualizarDatos();
    mensaje("¡Portales activos!");
  }
});

// Teclado: cambiar dirección, pausar y cancelar portal.
const teclas = {
  ArrowUp:{x:0,y:-1}, ArrowDown:{x:0,y:1},
  ArrowLeft:{x:-1,y:0}, ArrowRight:{x:1,y:0},
  w:{x:0,y:-1}, s:{x:0,y:1}, a:{x:-1,y:0}, d:{x:1,y:0}
};
window.addEventListener("keydown", event => {
  if (event.key.startsWith("Arrow")) event.preventDefault();
  const tecla = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  if (tecla === "Escape") { primero = null; mensaje("Portal cancelado."); return; }
  if (tecla === "p") {
    if (estado === "jugando") { estado = "pausa"; mensaje("Pausa"); }
    else if (estado === "pausa") { estado = "jugando"; ultimoPaso = 0; mensaje("Jugando"); }
    return;
  }
  const d = teclas[tecla];
  if (estado === "jugando" && d && !giroPendiente &&
      !(d.x === -direccion.x && d.y === -direccion.y)) {
    siguiente = d;
    giroPendiente = true;
  }
});
document.getElementById("jugar").addEventListener("click", nuevoJuego);

// 6. Dibujar el juego completo con primitivas WebGL2.
function dibujarEscena(tiempo) {
  gl.clear(gl.COLOR_BUFFER_BIT);

  // Líneas de la cuadrícula.
  const lineas = [];
  for (let x = 0; x <= ANCHO; x++) {
    vertice(lineas, x, 0, [0.08,0.18,0.09]);
    vertice(lineas, x, ALTO, [0.08,0.18,0.09]);
  }
  for (let y = 0; y <= ALTO; y++) {
    vertice(lineas, 0, y, [0.08,0.18,0.09]);
    vertice(lineas, ANCHO, y, [0.08,0.18,0.09]);
  }
  dibujar(gl.LINES, lineas);

  // Serpiente con cuadrados (triángulos).
  const cuadrados = [];
  serpiente.forEach((p, i) => cuadrado(cuadrados, p.x, p.y,
                                      i === 0 ? [0.72,1,0.56] : verde));
  dibujar(gl.TRIANGLES, cuadrados);

  // Comida (punto grande) y ojos (puntos pequeños).
  if (comida) {
    const puntosComida = [];
    vertice(puntosComida, comida.x + 0.5, comida.y + 0.5, comidaVerde);
    dibujar(gl.POINTS, puntosComida, 17);
  }
  const ojos = [];
  const h = serpiente[0];
  const lateral = {x:-direccion.y, y:direccion.x};
  for (const lado of [-1, 1]) {
    vertice(ojos, h.x + 0.5 + direccion.x*0.18 + lateral.x*lado*0.16,
                  h.y + 0.5 + direccion.y*0.18 + lateral.y*lado*0.16, [0,0.10,0.02]);
  }
  dibujar(gl.POINTS, ojos, 5);

  // Portales: círculos, con brillo que cambia ligeramente.
  const brillo = 1.0 + 0.15 * Math.sin(tiempo / 300);
  function pintarPortal(p, color) {
    dibujar(gl.LINE_LOOP, circulo(p.x+0.5, p.y+0.5, 0.40, color), 5, brillo);
    dibujar(gl.LINE_LOOP, circulo(p.x+0.5, p.y+0.5, 0.27, color), 5, brillo);
  }
  if (portales) {
    pintarPortal(portales[0], verdeClaro);
    pintarPortal(portales[1], verdeOscuro);
  }
  if (primero) pintarPortal(primero, verdeClaro);
}

// 7. Bucle principal: mover cada 150 ms y dibujar cada fotograma.
function bucle(tiempo) {
  if (estado === "jugando" && (ultimoPaso === 0 || tiempo - ultimoPaso >= 150)) {
    mover();
    ultimoPaso = tiempo;
  }
  dibujarEscena(tiempo);
  requestAnimationFrame(bucle);
}

if (iniciarWebGL()) {
  nuevoJuego();
  estado = "pausa";
  mensaje("Pulsa Jugar para empezar.");
  requestAnimationFrame(bucle);
}
