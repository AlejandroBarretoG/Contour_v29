// tools/preview_manager.js
(function() {
    'use strict';
    window.FancyBorderTools = window.FancyBorderTools || {};

    class PreviewManager {
        constructor(stateManager) {
            this.stateManager = stateManager;
            this.dom = {
                previewBox: document.getElementById('preview-box'),
                previewContainer: document.getElementById('preview-section'), 
                handles: {
                    advanced: document.querySelectorAll('[data-handle-advanced]'),
                    simple: document.querySelectorAll('[data-handle-simple]'),
                }
            };
            this.activeHandle = null;
            this._initEventListeners();
        }

        update(state) {
            this.renderPreview(state);
            this.updateHandlePositions(state);
        }

        renderPreview(state) {
            // Usamos la nueva función del generador de CSS
            const style = window.FancyBorderTools.generateContourStyle(state);
            
            // Aplicar border-radius y color
            this.dom.previewBox.style.borderRadius = style['border-radius-value'];
            this.dom.previewBox.style.backgroundColor = style['background-color'];
            this.dom.previewBox.style.clipPath = style['clip-path']; // Preparado para clip-path
            
            // Actualizar el output box con el CSS completo
            document.getElementById('css-output').textContent = style['border-radius-css'];
            
            // Si el idioma está en inglés, actualizamos el mensaje de copiado si es necesario
            const copyBtn = document.getElementById('copy-button');
            const i18n = window.FancyBorderTools.I18nManager;
            if (copyBtn && copyBtn.textContent === i18n.get('COPIED')) {
                 // Si ya está en modo "copiado", re-aplicamos el texto traducido.
                 copyBtn.textContent = i18n.get('COPIED'); 
            }
        }

        updateHandlePositions(state) {
            // Ocultar todos los handles primero
            this.dom.handles.advanced.forEach(h => h.style.display = 'none');
            this.dom.handles.simple.forEach(h => h.style.display = 'none');
            
            const resetStyles = (h) => {
                h.style.left = h.style.right = h.style.top = h.style.bottom = 'auto';
            };

            if (state.mode === 'advanced') {
                const { radii } = state;
                
                // Mostrar y posicionar handles avanzados
                this.dom.handles.advanced.forEach(h => {
                    h.style.display = 'block';
                    resetStyles(h);
                });

                // Posicionamiento de handles avanzados (8 puntos)
                
                // Superior Izquierda
                document.querySelector('[data-handle-advanced="tlh"]').style.left = `${radii.tlh}%`;
                document.querySelector('[data-handle-advanced="tlh"]').style.top = '0%';
                
                document.querySelector('[data-handle-advanced="tlv"]').style.top = `${radii.tlv}%`;
                document.querySelector('[data-handle-advanced="tlv"]').style.left = '0%';
                
                // Superior Derecha
                document.querySelector('[data-handle-advanced="trh"]').style.left = `${100 - radii.trh}%`;
                document.querySelector('[data-handle-advanced="trh"]').style.top = '0%';
                
                document.querySelector('[data-handle-advanced="trv"]').style.top = `${radii.trv}%`;
                document.querySelector('[data-handle-advanced="trv"]').style.left = '100%';
                
                // Inferior Derecha
                document.querySelector('[data-handle-advanced="brh"]').style.left = `${100 - radii.brh}%`;
                document.querySelector('[data-handle-advanced="brh"]').style.top = '100%'; 
                
                document.querySelector('[data-handle-advanced="brv"]').style.top = `${100 - radii.brv}%`;
                document.querySelector('[data-handle-advanced="brv"]').style.left = '100%';
                
                // Inferior Izquierda
                document.querySelector('[data-handle-advanced="blh"]').style.left = `${radii.blh}%`;
                document.querySelector('[data-handle-advanced="blh"]').style.top = '100%'; 
                
                document.querySelector('[data-handle-advanced="blv"]').style.top = `${100 - radii.blv}%`;
                document.querySelector('[data-handle-advanced="blv"]').style.left = '0%';

            } else { // mode === 'simple'
                const { simpleRadii } = state;
                
                // Mostrar y posicionar handles simples
                this.dom.handles.simple.forEach(h => {
                    h.style.display = 'block';
                    resetStyles(h);
                });
                
                // Posicionamiento de handles simples (4 puntos)
                document.querySelector('[data-handle-simple="top"]').style.left = `${simpleRadii.top}%`;
                document.querySelector('[data-handle-simple="top"]').style.top = '0%';
                
                document.querySelector('[data-handle-simple="bottom"]').style.left = `${simpleRadii.bottom}%`;
                document.querySelector('[data-handle-simple="bottom"]').style.top = '100%'; 
                
                document.querySelector('[data-handle-simple="left"]').style.top = `${simpleRadii.left}%`;
                document.querySelector('[data-handle-simple="left"]').style.left = '0%';
                
                document.querySelector('[data-handle-simple="right"]').style.top = `${simpleRadii.right}%`;
                document.querySelector('[data-handle-simple="right"]').style.left = '100%';
            }
        }
        
        _initEventListeners() {
            const i18n = window.FancyBorderTools.I18nManager;
            
            // Agregar event listeners a todos los handles
            this.dom.handles.advanced.forEach(handle => {
                handle.addEventListener('mousedown', this._startDrag);
                handle.addEventListener('touchstart', this._startDrag);
            });
            
            this.dom.handles.simple.forEach(handle => {
                handle.addEventListener('mousedown', this._startDrag);
                handle.addEventListener('touchstart', this._startDrag);
            });

            document.getElementById('copy-button').addEventListener('click', () => {
                const cssOutput = document.getElementById('css-output');
                navigator.clipboard.writeText(cssOutput.textContent).then(() => {
                    const originalText = i18n.get('COPY');
                    document.getElementById('copy-button').textContent = i18n.get('COPIED');
                    setTimeout(() => { document.getElementById('copy-button').textContent = originalText; }, 2000);
                }).catch(err => console.error('Error al copiar:', err));
            });
        }
        
        // CORRECCIÓN: Convertido a función flecha para mantener el contexto 'this'
        _startDrag = (e) => {
            if (!e.target.classList.contains('handle')) return;
            this.activeHandle = e.target;
            document.addEventListener('mousemove', this._drag);
            document.addEventListener('touchmove', this._drag, { passive: false });
            document.addEventListener('mouseup', this._stopDrag);
            document.addEventListener('touchend', this._stopDrag);
            e.preventDefault();
        }
        
        _drag = (e) => {
            if (!this.activeHandle) return;
            e.preventDefault();

            const rect = this.dom.previewBox.getBoundingClientRect();
            const clientX = e.touches ? e.touches[0].clientX : e.clientX;
            const clientY = e.touches ? e.touches[0].clientY : e.touches ? e.touches[0].clientY : e.clientY;
            
            let valueX = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
            let valueY = Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100));
            
            let stateUpdate = {};
            const state = this.stateManager.getState();

            if (state.mode === 'simple') {
                const side = this.activeHandle.dataset.handleSimple;
                const newSimpleRadii = { ...state.simpleRadii };
                
                if (side === 'top' || side === 'bottom') newSimpleRadii[side] = Math.round(valueX);
                if (side === 'left' || side === 'right') newSimpleRadii[side] = Math.round(valueY);
                
                stateUpdate = { simpleRadii: newSimpleRadii };
                
            } else { // mode === 'advanced'
                const corner = this.activeHandle.dataset.handleAdvanced;
                const newRadii = { ...state.radii };

                switch (corner) {
                    case 'tlh': newRadii.tlh = Math.round(valueX); break;
                    case 'tlv': newRadii.tlv = Math.round(valueY); break;
                    case 'trh': newRadii.trh = Math.round(100 - valueX); break;
                    case 'trv': newRadii.trv = Math.round(valueY); break;
                    case 'brh': newRadii.brh = Math.round(100 - valueX); break;
                    case 'brv': newRadii.brv = Math.round(100 - valueY); break;
                    case 'blh': newRadii.blh = Math.round(valueX); break;
                    case 'blv': newRadii.blv = Math.round(100 - valueY); break;
                }
                
                stateUpdate = { radii: newRadii };
            }
            
            this.stateManager.updateState(stateUpdate);
        }

        _stopDrag = () => {
            this.activeHandle = null;
            document.removeEventListener('mousemove', this._drag);
            document.removeEventListener('touchmove', this._drag);
            document.removeEventListener('mouseup', this._stopDrag);
            document.removeEventListener('touchend', this._stopDrag);
        }
    }

    window.FancyBorderTools.PreviewManager = PreviewManager;
})();