// tools/state_manager.js
(function() {
    'use strict';
    window.FancyBorderTools = window.FancyBorderTools || {};
    
    // NOTA: La función generateContourStyle se importa en otros managers (como PreviewManager),
    // pero no en este, ya que su única responsabilidad es gestionar el estado de los radios.

    class RadiusStateManager {
        constructor() {
            this.state = {
                mode: 'advanced', 
                radii: {
                    // Estado Elíptico (8 valores)
                    tlh: 30, tlv: 30, trh: 70, trv: 30,
                    brh: 70, brv: 70, blh: 30, blv: 70,
                },
                simpleRadii: { top: 50, bottom: 50, left: 50, right: 50 },
                backgroundColor: { r: 131, g: 58, b: 180, a: 1 },
                cssType: 'radius', // <--- NUEVO: Propiedad CSS de salida
            };
            this._runMappingLogic();
        }

        getState() {
            return this.state;
        }
        
        updateState(newStatePart) {
            this.state = { ...this.state, ...newStatePart };
            
            // Re-ejecutar mapeo solo si los radios cambiaron
            const radiiUpdated = newStatePart.radii || newStatePart.simpleRadii;
            
            if (radiiUpdated) {
                this._runMappingLogic();
            }
            
            this._dispatchEvent('stateChange', { state: this.state });
        }
        
        // Mapea radios elípticos (8) a radios simples (4) para mantener la sincronización
        mapAdvancedToSimple() {
            const { radii } = this.state;
            this.state.simpleRadii.top = Math.round((radii.tlh + (100 - radii.trh)) / 2);
            this.state.simpleRadii.bottom = Math.round((radii.blh + (100 - radii.brh)) / 2);
            this.state.simpleRadii.left = Math.round((radii.tlv + (100 - radii.blv)) / 2);
            this.state.simpleRadii.right = Math.round((radii.trv + (100 - radii.brv)) / 2);
        }

        // Mapea radios simples (4) a radios elípticos (8)
        mapSimpleToAdvanced() {
            const { simpleRadii } = this.state;
            
            const offset = 2; // Offset para evitar la perfecta simetría de 50%/50%
            const clamp = (value) => Math.max(0, Math.min(100, value));
            
            this.state.radii.tlh = clamp(simpleRadii.top - offset);
            this.state.radii.tlv = clamp(simpleRadii.left - offset);
            this.state.radii.trv = clamp(simpleRadii.right - offset);
            this.state.radii.blh = clamp(simpleRadii.bottom - offset);
            
            this.state.radii.trh = clamp((100 - simpleRadii.top) - offset);
            this.state.radii.brh = clamp((100 - simpleRadii.bottom) - offset);
            this.state.radii.blv = clamp((100 - simpleRadii.left) - offset);
            this.state.radii.brv = clamp((100 - simpleRadii.right) - offset);
        }

        _runMappingLogic() {
            if (this.state.mode === 'simple') {
                 this.mapSimpleToAdvanced();
            } else {
                 this.mapAdvancedToSimple();
            }
        }
        
        // NOTA: La función generateCss() se movió a tools/css_generator.js
        
        _dispatchEvent(eventName, detail) {
            const event = new CustomEvent(eventName, { detail, bubbles: true });
            document.dispatchEvent(event);
        }
    }

    window.FancyBorderTools.RadiusStateManager = RadiusStateManager;
})();