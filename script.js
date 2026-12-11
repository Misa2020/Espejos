// ▸ Tarifas base actualizadas (Idénticas a la web principal)
const PRECIOS = {
    cuadradoRectangular: 37,  // Precio por m²
    irregular: 44,            // Precio por m²
    arenado: {                // Extra por grabado
        base: 20,
        porMetro: 3
    },
    luzRgb: {
        base: 6,
        porMetro: 3.50
    },
    luzUnColor: {
        base: 4,
        porMetro: 3.50
    },
    botonTouch: 30,           // Valor fijo
    instalacion: {
        soportes: 6,
        flotante: 10
    },
    marco: {
        pvc: 4,    // por metro
        metal: 12  // por metro
    }
};

// ▸ Cache de elementos DOM
const elementos = {
    tipoEspejo: document.getElementById('tipoEspejo'),
    alto: document.getElementById('alto'),
    ancho: document.getElementById('ancho'),
    tipoMarco: document.getElementById('tipoMarco'),
    tipoInstalacion: document.getElementById('tipoInstalacion'),
    grupoLuces: document.getElementById('grupoLuces'),
    tipoLuz: document.getElementById('tipoLuz'),
    acabado: document.getElementById('acabado'),
    desgloseLista: document.getElementById('desgloseLista'),
    totalValor: document.getElementById('totalValor'),
    resumenContent: document.getElementById('resumenContent'),
    alertaContent: document.getElementById('alertaContent')
};

// ▸ Funciones auxiliares
function convertirCmAMetros(valorCm) {
    return (parseFloat(valorCm) || 0) / 100;
}

function calcularDimensiones() {
    const alto = convertirCmAMetros(elementos.alto.value);
    const ancho = convertirCmAMetros(elementos.ancho.value);
    return {
        area: alto * ancho,
        perimetro: 2 * (alto + ancho)
    };
}

function actualizarOpcionesMarco() {
    const opciones = ['<option value="ninguno">Sin marco</option>'];

    if (elementos.tipoEspejo.value === 'regular') {
        opciones.push(
            '<option value="pvc">Marco PVC</option>',
            '<option value="metal">Marco Metálico</option>'
        );
    } else if (elementos.tipoEspejo.value === 'irregular') {
        opciones.push('<option value="pvc">Marco PVC</option>');
    }

    elementos.tipoMarco.innerHTML = opciones.join('');
}

function actualizarOpcionesLuz() {
    const esInstalacionSoportes = elementos.tipoInstalacion.value === 'soportes';
    elementos.grupoLuces.classList.toggle('disabled', esInstalacionSoportes);
    elementos.tipoLuz.disabled = esInstalacionSoportes;

    if (esInstalacionSoportes) {
        elementos.tipoLuz.value = 'ninguna';
    }
}

function calcularPrecioBase(area, tipoEspejo) {
    return tipoEspejo === 'regular' ?
        PRECIOS.cuadradoRectangular * area :
        PRECIOS.irregular * area;
}

// ACTUALIZADO: Evalúa 'true' o 'false' y usa perímetro
function calcularPrecioAcabado(perimetro, grabado) {
    if (grabado === 'true') {
        return PRECIOS.arenado.base + (PRECIOS.arenado.porMetro * perimetro);
    }
    return 0;
}

function calcularPrecioInstalacion(tipoInstalacion) {
    return PRECIOS.instalacion[tipoInstalacion] || 0;
}

function calcularPrecioMarco(perimetro, tipoMarco) {
    if (tipoMarco === 'pvc') return PRECIOS.marco.pvc * perimetro;
    if (tipoMarco === 'metal') return PRECIOS.marco.metal * perimetro;
    return 0;
}

// ACTUALIZADO: Touch devuelve un valor fijo
function calcularPrecioLuz(perimetro, tipoLuz) {
    switch (tipoLuz) {
        case 'rgb':
            return PRECIOS.luzRgb.base + (PRECIOS.luzRgb.porMetro * perimetro);
        case 'simple':
            return PRECIOS.luzUnColor.base + (PRECIOS.luzUnColor.porMetro * perimetro);
        case 'touch':
            return PRECIOS.botonTouch; // Fijo $30
        default:
            return 0;
    }
}

// ▸ Cálculo principal
function calcularPrecio() {
    const { area, perimetro } = calcularDimensiones();

    // Mostrar alerta si las medidas son inválidas
    if (area <= 0 || perimetro <= 0) {
        elementos.resumenContent.style.display = 'none';
        elementos.alertaContent.style.display = 'block';
        return;
    }
    
    elementos.resumenContent.style.display = 'block';
    elementos.alertaContent.style.display = 'none';

    const base = calcularPrecioBase(area, elementos.tipoEspejo.value);
    const extraGrabado = calcularPrecioAcabado(perimetro, elementos.acabado.value);
    const instalacion = calcularPrecioInstalacion(elementos.tipoInstalacion.value);
    const marco = calcularPrecioMarco(perimetro, elementos.tipoMarco.value);
    const luz = calcularPrecioLuz(perimetro, elementos.tipoLuz.value);

    const precioTotal = base + extraGrabado + instalacion + marco + luz;

    // Construir el desglose visual
    let itemsHtml = '';
    itemsHtml += `<li><span>Base (${elementos.tipoEspejo.value})</span><span>$${base.toFixed(2)}</span></li>`;
    
    if (extraGrabado > 0) {
        itemsHtml += `<li><span>Grabado / Diseño</span><span>$${extraGrabado.toFixed(2)}</span></li>`;
    }
    
    itemsHtml += `<li><span>Instalación</span><span>$${instalacion.toFixed(2)}</span></li>`;
    
    if (marco > 0) {
        itemsHtml += `<li><span>Marco</span><span>$${marco.toFixed(2)}</span></li>`;
    }
    
    if (luz > 0) {
        itemsHtml += `<li><span>Iluminación</span><span>$${luz.toFixed(2)}</span></li>`;
    }

    elementos.desgloseLista.innerHTML = itemsHtml;
    elementos.totalValor.textContent = Math.ceil(precioTotal).toFixed(2);
}

// ▸ Event listeners
function inicializarEventListeners() {
    elementos.tipoEspejo.addEventListener('change', () => {
        actualizarOpcionesMarco();
        calcularPrecio();
    });

    elementos.tipoInstalacion.addEventListener('change', () => {
        actualizarOpcionesLuz();
        calcularPrecio();
    });

    ['alto', 'ancho', 'tipoLuz', 'tipoMarco', 'acabado'].forEach(id => {
        elementos[id].addEventListener('input', calcularPrecio);
        elementos[id].addEventListener('change', calcularPrecio);
    });
}

// ▸ Inicialización
function inicializar() {
    actualizarOpcionesMarco();
    actualizarOpcionesLuz();
    inicializarEventListeners();
    calcularPrecio();
}

document.addEventListener('DOMContentLoaded', inicializar);


document.addEventListener('DOMContentLoaded', () => {
    const AUTH_KEY = 'reflexarte_authenticated';
    const SECRET_PASS = 'Riobamba2027#';

    const overlay = document.getElementById('authOverlay');
    const passInput = document.getElementById('authPassword');
    const authBtn = document.getElementById('authBtn');
    const errorMsg = document.getElementById('authError');

    // Comprobar si ya está autenticado en este navegador
    if (localStorage.getItem(AUTH_KEY) === 'true') {
        overlay.style.display = 'none';
    }

    function validarAcceso() {
        if (passInput.value === SECRET_PASS) {
            localStorage.setItem(AUTH_KEY, 'true'); // Guarda la clave permanentemente en el navegador
            overlay.style.display = 'none';
        } else {
            errorMsg.style.display = 'block';
            passInput.value = '';
            passInput.focus();
        }
    }

    authBtn.addEventListener('click', validarAcceso);
    passInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') validarAcceso();
    });
});
