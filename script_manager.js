// script_manager.js
(function() {
    'use strict';
    
    // Ruta donde se encuentran los archivos de la aplicación
    const MODULE_DIR = 'tools/'; 
    
    // Lista de módulos con orden de dependencia CRÍTICO:
    const scripts = [
        'color_utils.js',       // 1. Utilidades de conversión (base)
        'state_manager.js',     // 2. Estado
        'i18n_manager.js',      // 3. Gestión de Idiomas
        'css_generator.js',     // 4. Generación de CSS
        'ui_manager.js',        // 5. UI de Inputs
        'preview_manager.js',   // 6. Preview y Handles
        'design_list_manager.js',// 7. Paleta de Diseños
        'color_manager.js',     // 8. Gestión del Selector de Color
        'app.js'                // 9. Coordinador
    ];

    let scriptsLoaded = 0;

    const onScriptLoad = () => {
        scriptsLoaded++;
        // Cuando todos los scripts están cargados, disparamos un evento para que a7.html inicialice la app.
        if (scriptsLoaded === scripts.length) {
            document.dispatchEvent(new CustomEvent('fancyBorderModulesLoaded'));
        }
    };

    // Recorre y carga cada script desde la carpeta 'tools/'
    scripts.forEach(script_name => {
        const script = document.createElement('script');
        script.src = MODULE_DIR + script_name; 
        script.onload = onScriptLoad;
        script.onerror = () => console.error(`Error al cargar el script: ${script_name}`);
        document.head.appendChild(script);
    });
})();