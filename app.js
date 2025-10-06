document.addEventListener('DOMContentLoaded', function() {
    
    /* ---------------------------------------------------------------
       LÓGICA DEL BUSCADOR PRINCIPAL (INDEX.HTML)
    ----------------------------------------------------------------- */
    
    const marcaSelect = document.getElementById('select-marca');
    const modeloSelect = document.getElementById('select-modelo');
    const anioSelect = document.getElementById('select-anio');
    const searchForm = document.querySelector('.search-form');
    
    // Estado inicial: Deshabilitar Modelo y Año
    if (modeloSelect && anioSelect) {
        modeloSelect.disabled = true;
        anioSelect.disabled = true;
    }

    // Catálogo Ficticio (Temporal para la funcionalidad de cascada en index.html)
    // En un proyecto real, esta data se obtendría del backend (PHP).
    const catalogoVehiculos = {
        toyota: { modelos: ['Corolla', 'Hilux'], anios: ['2023', '2020', '2018', '2015'] },
        nissan: { modelos: ['Versa', 'Frontier'], anios: ['2024', '2021', '2019', '2016'] },
        chevrolet: { modelos: ['Spark', 'Camaro'], anios: ['2022', '2019', '2017', '2014'] },
        bmw: { modelos: ['Serie 3', 'Serie 5'], anios: ['2023', '2021', '2018', '2016'] },
        ford: { modelos: ['Focus', 'Mustang'], anios: ['2024', '2020', '2017', '2013'] }
    };

    /**
     * Carga las marcas iniciales (simulación usando obtener_filtros.php)
     */
    function loadSearchFilters() {
        if (marcaSelect) {
            fetch('obtener_filtros.php')
                .then(response => response.json())
                .then(data => {
                    data.marcas.forEach(marca => {
                        const option = document.createElement('option');
                        // Usamos el nombre en minúsculas como valor para el script PHP de búsqueda
                        option.value = marca.nombre.toLowerCase(); 
                        option.textContent = marca.nombre;
                        marcaSelect.appendChild(option);
                    });
                    
                    marcaSelect.addEventListener('change', updateModelAndYear);
                })
                .catch(error => console.error("Error al cargar marcas iniciales:", error));
        }
    }

    /**
     * Actualiza los selectores de Modelo y Año basándose en la marca (cascada).
     */
    function updateModelAndYear() {
        const selectedMarca = marcaSelect.value;
        
        modeloSelect.innerHTML = '<option value="" disabled selected>Modelo</option>';
        anioSelect.innerHTML = '<option value="" disabled selected>Año / Versión</option>';
        
        const data = catalogoVehiculos[selectedMarca];

        if (selectedMarca && data) {
            // Llenar Modelos
            data.modelos.forEach(modelo => {
                const option = document.createElement('option');
                option.value = modelo.toLowerCase().replace(' ', '-');
                option.textContent = modelo;
                modeloSelect.appendChild(option);
            });

            // Llenar Años
            data.anios.forEach(anio => {
                const option = document.createElement('option');
                option.value = anio;
                option.textContent = anio;
                anioSelect.appendChild(option);
            });

            modeloSelect.disabled = false;
            anioSelect.disabled = false;
        } else {
            modeloSelect.disabled = true;
            anioSelect.disabled = true;
        }
    }

    /**
     * Maneja el envío del formulario de búsqueda (redirecciona al catálogo).
     */
    if (searchForm) {
        searchForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const marca = marcaSelect.value;
            const modelo = modeloSelect.value;
            const anio = anioSelect.value;

            if (marca && modelo && anio) {
                // Redirige al catálogo pasando los parámetros por URL
                window.location.href = `catalogo.html?marca=${marca}&modelo=${modelo}&anio=${anio}`;
            } else {
                alert('Por favor, selecciona la Marca, el Modelo y el Año para realizar la búsqueda.');
            }
        });
    }

    // Inicializa la carga de filtros del buscador
    if (marcaSelect) {
        loadSearchFilters();
    }

    /* ---------------------------------------------------------------
       LÓGICA DE LA PÁGINA DE CATÁLOGO (CATALOGO.HTML)
    ----------------------------------------------------------------- */

    const isCatalogPage = document.querySelector('.catalog-main-content');

    // Función auxiliar para crear la tarjeta de producto
    function createProductCard(product) {
        const card = document.createElement('div');
        card.className = 'catalog-card';
        card.innerHTML = `
            <img src="/recursos/productos/${product.imagen_url || 'default.jpg'}" alt="${product.nombre}" class="product-img">
            <div class="card-content">
                <h3 class="product-name">${product.nombre}</h3>
                <p class="product-desc">${product.descripcion_corta}</p>
            </div>
            <div class="card-footer">
                <span class="price-display">$${product.precio}</span>
                <a href="#" class="btn-detail-offer">AGREGAR</a>
            </div>
        `;
        return card;
    }
    
    if (isCatalogPage) {
        
        const categoriaSelect = document.getElementById('filtro-categoria');
        const marcaCatalogSelect = document.getElementById('filtro-marca'); 
        const productGrid = document.querySelector('.product-grid');

        /**
         * Carga y rellena los selectores de filtro del catálogo usando PHP.
         */
        function loadFilters() {
            fetch('obtener_filtros.php') 
                .then(response => response.json())
                .then(data => {
                    // Llenar Marcas
                    data.marcas.forEach(marca => {
                        const option = document.createElement('option');
                        option.value = marca.id_marca; 
                        option.textContent = marca.nombre;
                        marcaCatalogSelect.appendChild(option);
                    });

                    // Llenar Categorías
                    data.categorias.forEach(categoria => {
                        const option = document.createElement('option');
                        option.value = categoria.id_categoria; 
                        option.textContent = categoria.nombre;
                        categoriaSelect.appendChild(option);
                    });

                    // Cargar productos iniciales y asignar listeners de cambio
                    applyFilters(); 
                    categoriaSelect.addEventListener('change', applyFilters);
                    marcaCatalogSelect.addEventListener('change', applyFilters);
                })
                .catch(error => console.error('Error al cargar filtros del catálogo:', error));
        }

        /**
         * Llama al backend con los filtros seleccionados y actualiza la rejilla de productos.
         */
        function applyFilters() {
            const id_categoria = categoriaSelect.value;
            const id_marca = marcaCatalogSelect.value;

            // Construir la URL con los parámetros del filtro
            const filterUrl = `filtrar_catalogo.php?categoria=${id_categoria}&marca=${id_marca}`;
            
            productGrid.innerHTML = '<p class="text-center" style="color: var(--color-cromo);">Cargando productos...</p>';

            fetch(filterUrl)
                .then(response => response.json())
                .then(data => {
                    productGrid.innerHTML = ''; 
                    if (data.success && data.data.length > 0) {
                        data.data.forEach(product => {
                            const card = createProductCard(product); 
                            productGrid.appendChild(card);
                        });
                    } else {
                        productGrid.innerHTML = '<p class="text-center" style="color: var(--color-cromo);">No se encontraron productos con estos filtros.</p>';
                    }
                })
                .catch(error => console.error('Error al filtrar catálogo:', error));
        }

        // Ejecutar al cargar la página del catálogo
        loadFilters();
    }
});