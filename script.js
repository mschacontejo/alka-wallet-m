$(document).ready(function() {
  // --- 1. LOGIN ---
  $('#loginForm').submit(function(e) {
    e.preventDefault();
    var usuario = $('#usuario').val();
    var password = $('#password').val();
    
    // Credenciales estáticas
    if (usuario === 'admin' && password === '1234') {
      // Si es la primera vez, inicializamos el saldo
      if (!localStorage.getItem('saldo')) {
        localStorage.setItem('saldo', 10000);
      }
      window.location.href = 'menu.html';
    } else {
      alert('Credenciales incorrectas');
    }
  });

  // --- 2. ACTUALIZACIÓN DE SALDO ---
  function actualizarSaldo() {
    var saldo = parseFloat(localStorage.getItem('saldo') || 10000);
    // Actualiza en menu.html
    if ($('#saldoValor').length) {
      $('#saldoValor').text(saldo.toLocaleString('es-CL'));
    }
    // Actualiza en la navbar de movimientos
    if ($('#saldoNav').length) {
      $('#saldoNav').text(saldo.toLocaleString('es-CL'));
    }
  }
  actualizarSaldo();

  // --- 3. GESTIÓN DE MOVIMIENTOS ---
  function obtenerMovimientos() {
    return JSON.parse(localStorage.getItem('movimientos')) || [];
  }

  function guardarMovimiento(tipo, monto, contacto = '') {
    var movimientos = obtenerMovimientos();
    var nuevoMovimiento = {
      tipo: tipo,
      monto: monto,
      fecha: new Date().toLocaleString('es-CL'),
      contacto: contacto
    };
    movimientos.unshift(nuevoMovimiento);
    localStorage.setItem('movimientos', JSON.stringify(movimientos.slice(0, 10))); // Guardar últimos 10
  }

  // --- 4. DEPÓSITOS ---
  $('#depositForm').submit(function(e) {
    e.preventDefault();
    var monto = parseFloat($('#montoDeposit').val());
    if (monto > 0) {
      var saldoActual = parseFloat(localStorage.getItem('saldo') || 10000);
      var nuevoSaldo = saldoActual + monto;
      
      localStorage.setItem('saldo', nuevoSaldo);
      guardarMovimiento('Depósito', monto, 'Carga de saldo');
      
      alert(`¡Depósito de $${monto.toLocaleString('es-CL')} exitoso!`);
      window.location.href = 'menu.html';
    }
  });

  // --- 5. GESTIÓN DE CONTACTOS (Send Money) ---
  function obtenerContactos() {
    return JSON.parse(localStorage.getItem('contactos')) || [];
  }

  function cargarContactosEnSelect() {
    var contactos = obtenerContactos();
    var select = $('#contactoSeleccionado');
    if (select.length) {
      select.html('<option value="">Elige un contacto...</option>');
      contactos.forEach(function(contacto, index) {
        select.append(`<option value="${index}">${contacto.alias} (${contacto.banco})</option>`);
      });
    }
  }
  cargarContactosEnSelect();

  $('#guardarContacto').click(function() {
    var alias = $('#alias').val();
    var cbu = $('#cbu').val();
    var banco = $('#banco').val();

    if (alias && cbu) {
      var contactos = obtenerContactos();
      contactos.push({ alias, cbu, banco });
      localStorage.setItem('contactos', JSON.stringify(contactos));
      
      alert('Contacto guardado con éxito');
      $('#modalContacto').modal('hide');
      $('#formContacto')[0].reset();
      cargarContactosEnSelect();
    } else {
      alert('Por favor completa los campos del contacto');
    }
  });

  // --- 6. REALIZAR TRANSFERENCIA ---
  $('#realizarTransferencia').click(function() {
    var contactoIdx = $('#contactoSeleccionado').val();
    var monto = parseFloat($('#montoEnviar').val());
    var saldo = parseFloat(localStorage.getItem('saldo') || 0);

    if (contactoIdx === "") {
      alert("Selecciona un contacto");
      return;
    }
    if (isNaN(monto) || monto <= 0) {
      alert("Ingresa un monto válido");
      return;
    }
    if (monto > saldo) {
      alert("Saldo insuficiente");
      return;
    }

    var contactos = obtenerContactos();
    var contacto = contactos[contactoIdx];
    
    var nuevoSaldo = saldo - monto;
    localStorage.setItem('saldo', nuevoSaldo);
    guardarMovimiento('Envío', monto, contacto.alias);
    
    alert(`¡Transferencia de $${monto.toLocaleString('es-CL')} a ${contacto.alias} realizada!`);
    window.location.href = 'menu.html';
  });

  // --- 7. MOSTRAR TABLA DE MOVIMIENTOS ---
  if (window.location.pathname.includes('transactions.html')) {
    var movimientos = obtenerMovimientos();
    var tbody = $('#tablaMovimientos');
    
    if (movimientos.length === 0) {
      tbody.html('<tr><td colspan="4" class="text-center">No hay movimientos aún</td></tr>');
    } else {
      tbody.empty();
      movimientos.forEach(function(m) {
        var claseMonto = m.tipo === 'Depósito' ? 'text-success' : 'text-danger';
        var simbolo = m.tipo === 'Depósito' ? '+' : '-';
        tbody.append(`
          <tr>
            <td>${m.fecha}</td>
            <td>${m.tipo}</td>
            <td class="${claseMonto} fw-bold">${simbolo} $${m.monto.toLocaleString('es-CL')}</td>
            <td>${m.contacto || '-'}</td>
          </tr>
        `);
      });
    }
  }
});
