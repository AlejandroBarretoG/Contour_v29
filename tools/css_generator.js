// tools/css_generator.js
(function() {
    'use strict';
    window.FancyBorderTools = window.FancyBorderTools || {};

    // Helper para convertir el objeto de color a un string RGBA
    const getRgbaString = (color) => `rgba(${color.r}, ${color.g}, ${color.b}, ${color.a})`;

    /**
     * Genera las propiedades CSS finales para la previsualización.
     * @param {object} state - El estado actual de la aplicación.
     * @returns {object} Un objeto con las propiedades de estilo y el CSS final.
     */
    function generateContourStyle(state) {
        const { radii, backgroundColor, cssType } = state;
        
        // 1. Generación del valor de border-radius (siempre necesario para la forma base)
        const radiusCss = `${radii.tlh}% ${radii.trh}% ${radii.brh}% ${radii.blh}% / ${radii.tlv}% ${radii.trv}% ${radii.brv}% ${radii.blv}%`;
        
        let finalCssProperty = '';
        let clipPathValue = 'none';
        let borderRadiusValue = radiusCss; // Valor por defecto del estilo visual
        

        if (cssType === 'radius') {
            // Modo estándar: usamos border-radius para la forma y el CSS de salida
            finalCssProperty = `border-radius: ${radiusCss};`;
            clipPathValue = 'none'; // Asegurar que clip-path esté desactivado
        } else if (cssType === 'clip-path') {
            // Modo avanzado: Generar un clip-path
            // Usamos los radios elípticos horizontales (tlh, trh, brh, blh) para definir 8 puntos
            // Esto simula un "blob" basado en el border-radius actual.
            
            const tl = radii.tlh;
            const tr = 100 - radii.trh; // Inverso para el lado derecho
            const br = 100 - radii.brh; // Inverso para el lado derecho
            const bl = radii.blh;
            
            // Generación de 8 puntos clave para simular la forma elíptica del borde con un polygon
            const complexClipPath = `polygon(0% ${radii.tlv}%, ${tl}% 0%, ${100-radii.trh}% 0%, 100% ${radii.trv}%, 100% ${100-radii.brv}%, ${100-radii.brh}% 100%, ${radii.blh}% 100%, 0% ${100-radii.blv}%)`;
            
            finalCssProperty = `clip-path: ${complexClipPath};`;
            clipPathValue = complexClipPath; // Aplicamos el clip-path al preview
            borderRadiusValue = '0'; // Desactivamos el border-radius visual para usar clip-path
        } else {
             // Fallback
             finalCssProperty = `border-radius: ${radiusCss};`;
        }


        return {
            'border-radius-css': finalCssProperty, // El CSS que va a la caja de código
            'border-radius-value': borderRadiusValue, // El valor que va al style.borderRadius
            'background-color': getRgbaString(backgroundColor),
            'clip-path': clipPathValue, // El valor de clip-path para el preview (si aplica)
        };
    }

    window.FancyBorderTools.generateContourStyle = generateContourStyle;
})();