document.addEventListener('DOMContentLoaded', () => {

    // =======================================================
    // 1. LÓGICA DE FILTRADO DEL CATÁLOGO (Existente)
    // =======================================================

    // Obtener todos los botones de filtro y todas las tarjetas de producto
    const filterButtons = document.querySelectorAll('.btn-brand-filter');
    const productCards = document.querySelectorAll('.offer-card');

    // Asignar el evento 'click' a cada botón
    filterButtons.forEach(button => {
        button.addEventListener('click', (event) => {
            event.preventDefault(); // Evita que la página se recargue

            // Obtener la marca a filtrar
            const selectedFilter = button.dataset.filter;

            // Actualizar el estado 'activo' de los botones
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');

            // Recorrer y filtrar las tarjetas de producto
            productCards.forEach(card => {
                const cardMarca = card.dataset.marca;

                // Lógica de filtrado:
                if (selectedFilter === 'all' || cardMarca === selectedFilter) {
                    card.style.display = 'block'; 
                } else {
                    card.style.display = 'none';
                }
            });
        });
    });

    // =======================================================
    // 2. LÓGICA DE COTIZACIÓN CON CANTIDAD (MODIFICADA)
    // =======================================================

    // Inicializa la lista de cotización si no existe en la memoria
    if (!localStorage.getItem('quotationList')) {
        localStorage.setItem('quotationList', JSON.stringify([]));
    }

    /**
     * Muestra una pequeña notificación temporal al usuario.
     * @param {string} message - Mensaje a mostrar.
     */
    function showNotification(message) {
        // En lugar de un simple alert, usa console.log o un div flotante para mejor UX.
        console.log(message);
    }
    
    // --- FUNCIÓN PARA OBTENER LA LISTA DE COTIZACIÓN ---
    function getQuotationList() {
        const listJSON = localStorage.getItem('quotationList');
        return listJSON ? JSON.parse(listJSON) : [];
    }

    // --- FUNCIÓN PARA GUARDAR LA LISTA DE COTIZACIÓN ---
    function saveQuotationList(list) {
        localStorage.setItem('quotationList', JSON.stringify(list));
    }


    // --- FUNCIÓN PARA AÑADIR PRODUCTOS (USADA EN CATALOGO.HTML) ---
    /**
     * Añade un producto a la lista de cotización, incluyendo la cantidad.
     * @param {string} productName - Nombre del producto.
     * @param {string} productDesc - Descripción del producto.
     * @param {string} quantityInputId - El ID del input de cantidad HTML (ej: 'qty-1').
     */
    window.addToQuotation = (productName, productDesc, quantityInputId) => {
        let list = getQuotationList();
        
        // 1. Obtener la cantidad del input HTML
        const quantityInput = document.getElementById(quantityInputId);
        let quantity = 1;
        if (quantityInput) {
            // Asegura que es un número entero positivo, por defecto 1
            quantity = parseInt(quantityInput.value) || 1;
            if (quantity < 1) quantity = 1;
            
            // Opcional: Reiniciar el input a 1 después de añadir para la siguiente selección
            quantityInput.value = 1; 
        }

        // Crear el objeto del producto
        const newItem = {
            name: productName,
            desc: productDesc,
            quantity: quantity, // <-- CAMBIO CLAVE: Añadimos la cantidad
            id: Date.now() // Usar un ID único (timestamp)
        };

        // 2. Evitar duplicados (Mejorar: Si el producto existe, actualizar la cantidad)
        const existingItemIndex = list.findIndex(item => item.name === productName);

        if (existingItemIndex !== -1) {
            // Producto ya existe: Sumar la nueva cantidad a la existente
            list[existingItemIndex].quantity += quantity;
            showNotification(`🔄 Cantidad de "${productName}" actualizada a ${list[existingItemIndex].quantity} en la lista.`);
        } else {
            // Producto es nuevo: Añadirlo a la lista
            list.push(newItem);
            showNotification(`✅ ${quantity}x "${productName}" añadido a la lista.`);
        }
        
        saveQuotationList(list);

        // Si el usuario está en la página de contacto, actualizar la vista
        if (document.body.classList.contains('page-contacto')) {
            window.loadQuotationList();
        }
    };
    
    // --- FUNCIÓN PARA MOSTRAR/PREPARAR LA LISTA (USADA EN CONTACTO.HTML) ---
    window.loadQuotationList = () => {
        const listContainer = document.getElementById('quotation-list-container');
        const listTextarea = document.getElementById('quotation-products');
        const list = getQuotationList(); // Obtiene la lista con las cantidades
        
        // Limpiar contenedores
        if (listContainer) listContainer.innerHTML = '';
        if (listTextarea) listTextarea.value = '';

        if (!listContainer || !listTextarea) return; 

        if (list.length === 0) {
            listContainer.innerHTML = '<p class="text-red">Aún no has añadido productos. Navega por el catálogo y selecciona los que te interesen.</p>';
            listTextarea.placeholder = 'No hay productos en la lista.';
            return;
        }

        let emailContent = "--- INICIO DE LA LISTA DE PRODUCTOS COTIZADOS ---\n";
        
        list.forEach((item, index) => {
            // Muestra la lista visualmente (muestra CANTIDAD x NOMBRE)
            listContainer.innerHTML += `
                <div class="quotation-item">
                    <span>${item.quantity}x <strong>${item.name}</strong></span> 
                    <button onclick="window.removeItem('${item.id}')" class="btn-remove-item"><i class="fas fa-trash"></i></button>
                </div>
            `;
            
            // Prepara el texto para el campo oculto del formulario (CANTIDAD x NOMBRE (Desc))
            emailContent += `• ${item.quantity}x ${item.name} (${item.desc})\n`;
        });
        
        emailContent += "--- FIN DE LA LISTA DE PRODUCTOS COTIZADOS ---";

        // Coloca el contenido en el campo oculto del formulario
        listTextarea.value = emailContent;
    };
    
    // --- FUNCIÓN PARA ELIMINAR UN PRODUCTO DE LA LISTA ---
    /**
     * Elimina un producto específico de la lista de cotización por su ID único.
     * @param {number} itemId - ID único (timestamp) del producto a eliminar.
     */
    window.removeItem = (itemId) => {
        let list = getQuotationList();
        
        // Filtra y mantiene todos los elementos que NO tienen el ID
        const updatedList = list.filter(item => item.id.toString() !== itemId.toString());
        
        saveQuotationList(updatedList);
        
        // Recargar la lista para que el cambio se muestre inmediatamente
        window.loadQuotationList();
        
        showNotification('🗑️ Producto eliminado de la lista.');
    };
    
    // --- FUNCIÓN DE LIMPIEZA AL ENVIAR EL FORMULARIO ---
    window.clearQuotation = () => {
        localStorage.removeItem('quotationList');
        alert("¡Tu solicitud de cotización ha sido enviada con éxito!");
    };


    // 3. Carga la lista si el usuario está en la página de Contacto
    if (document.body.classList.contains('page-contacto')) {
        window.loadQuotationList();
    }
});