document.addEventListener('DOMContentLoaded', () => {
  // Referencias principales (se conservan ids y clases tipo 'reservas', 'btn-primario', etc.)
  const form = document.getElementById('formPedido');
  const reservasTBody = document.querySelector('.reservas');
  const totalGeneral = document.getElementById('totalGeneral');

  // Botones para agregar
  const btnAgregarPizza = document.getElementById('agregarPizza');
  const btnAgregarBebida = document.getElementById('agregarBebida');

  // Campos de pizza
  const pizzaCantidad = document.getElementById('pizzaCantidad');
  const pizzaEspecialidad = document.getElementById('pizzaEspecialidad');
  const pizzaTamano = document.getElementById('pizzaTamano');

  // Campos de bebida
  const bebidaTipo = document.getElementById('bebidaTipo');
  const bebidaCantidad = document.getElementById('bebidaCantidad');

  function currency(n){ return `$${(+n).toFixed(2)}`; }

  function calcularTotalGeneral(){
    let total = 0;
    reservasTBody.querySelectorAll('tr').forEach(tr => {
      const subtotal = parseFloat(tr.getAttribute('data-subtotal')||'0');
      total += subtotal;
    });
    totalGeneral.textContent = currency(total);
  }

  function crearFila({tipo, descripcion, cantidad, precio}){
    const subtotal = (cantidad * precio);
    const tr = document.createElement('tr');
    tr.setAttribute('data-subtotal', subtotal.toFixed(2));
    tr.innerHTML = `
      <td>${tipo}</td>
      <td>${descripcion}</td>
      <td>${cantidad}</td>
      <td>${currency(precio)}</td>
      <td>${currency(subtotal)}</td>
      <td><button type="button" class="btn-cancelar">Eliminar Producto</button></td>
    `;
    tr.querySelector('.btn-cancelar').addEventListener('click', () => {
      tr.remove();
      calcularTotalGeneral();
    });
    reservasTBody.appendChild(tr);
    calcularTotalGeneral();
  }

  btnAgregarPizza.addEventListener('click', () => {
    const cantidad = Math.max(1, parseInt(pizzaCantidad.value || '1',10));
    const tamanoOpcion = pizzaTamano.options[pizzaTamano.selectedIndex];
    const precioBase = parseFloat(tamanoOpcion.dataset.precio);

    // extras marcados
    const extrasMarcados = Array.from(document.querySelectorAll('.extra:checked'));
    const extrasTexto = extrasMarcados.map(x => x.value);
    const extrasPrecio = extrasMarcados.reduce((acc, x) => acc + parseFloat(x.dataset.precio), 0);

    const precioUnitario = precioBase + extrasPrecio;
    const descripcion = `${tamanoOpcion.value} ${pizzaEspecialidad.value}${extrasTexto.length ? ' (extra: ' + extrasTexto.join(', ') + ')' : ''}`;

    crearFila({ tipo: 'Pizza', descripcion, cantidad, precio: precioUnitario });
  });

  btnAgregarBebida.addEventListener('click', () => {
    const cantidad = Math.max(1, parseInt(bebidaCantidad.value || '1',10));
    const op = bebidaTipo.options[bebidaTipo.selectedIndex];
    const precio = parseFloat(op.dataset.precio);
    crearFila({ tipo: 'Bebida', descripcion: op.value, cantidad, precio });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (reservasTBody.children.length === 0) {
      alert('Agregue productos al pedido antes de confirmar.');
      return;
    }
    alert('¡Pedido confirmado!');
    // Limpiar
    reservasTBody.innerHTML = '';
    calcularTotalGeneral();
    form.reset();
    pizzaCantidad.value = 1;
    bebidaCantidad.value = 1;
  });
});