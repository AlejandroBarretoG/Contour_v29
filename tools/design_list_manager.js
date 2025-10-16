// tools/design_list_manager.js 
(function() {
    'use strict';
    window.FancyBorderTools = window.FancyBorderTools || {};
    
    // Función auxiliar para generar un string RGBA (necesaria para el fondo de las muestras)
    const getRgbaString = (color) => {
        const c = color || { r: 131, g: 58, b: 180, a: 1 }; 
        return `rgba(${c.r}, ${c.g}, ${c.b}, ${c.a !== undefined ? c.a : 1})`;
    };
    
    class DesignListManager {
        constructor(stateManager) {
            this.stateManager = stateManager;
            this.container = document.getElementById('design-list-section');
            this.state = { 
                designs: this._loadDesigns(), 
                activeDesignIndex: -1 
            };
            this.listContainer = this.container.querySelector('.design-list'); 
            
            this._createButtonAndUI(); 
            this._initEventListeners();
        }
        
        _loadDesigns() {
            try {
                const savedDesigns = localStorage.getItem('fancyBorderDesignList'); 
                return savedDesigns ? JSON.parse(savedDesigns) : [];
            } catch (e) {
                console.error("Error loading design list from localStorage", e);
                return [];
            }
        }
        
        _saveDesigns() {
            localStorage.setItem('fancyBorderDesignList', JSON.stringify(this.state.designs));
        }

        update(state) {
            this.currentState = state; 
            this.render();
        }
        
        _createButtonAndUI() {
            const previewHeader = document.querySelector('.preview-section .section-header');
            const headerButtons = previewHeader ? previewHeader.querySelector('.header-buttons') : null;
            
            if (headerButtons) {
                const addBtn = document.createElement('button');
                addBtn.id = 'add-design-btn';
                addBtn.title = 'Guardar Diseño Actual';
                addBtn.className = 'layer-visualizer-btn';
                addBtn.innerHTML = '<span class="material-symbols-outlined">add</span>';
                
                headerButtons.prepend(addBtn);
                this.addDesignBtn = addBtn;
            }
        }


        render() {
            this.listContainer.innerHTML = '';
            
            this.state.designs.forEach((design, index) => {
                const itemEl = document.createElement('div');
                itemEl.className = 'design-swatch'; 
                itemEl.dataset.index = index;

                const { radii, backgroundColor } = design; // Desestructuramos el nuevo campo
                const borderRadius = `${radii.tlh}% ${radii.trh}% ${radii.brh}% ${radii.blh}% / ${radii.tlv}% ${radii.trv}% ${radii.brv}% ${radii.blv}%`;
                
                // USAMOS EL COLOR GUARDADO PARA EL FONDO DEL SWATCH
                const swatchColor = backgroundColor ? getRgbaString(backgroundColor) : 'var(--purple)';

                itemEl.style.cssText = `
                    width: 40px; 
                    height: 40px;
                    background-color: ${swatchColor}; /* <--- CORRECCIÓN CLAVE */
                    border-radius: ${borderRadius};
                    border: 1px solid var(--border-color);
                    box-shadow: 0 1px 3px rgba(0,0,0,0.1);
                    flex-shrink: 0;
                    cursor: pointer;
                    transition: transform 0.1s;
                `;
                if (index === this.state.activeDesignIndex) {
                    itemEl.classList.add('active-design');
                    itemEl.style.boxShadow = '0 0 0 2px var(--active-blue)';
                    itemEl.style.borderColor = 'var(--active-blue)';
                }

                this.listContainer.appendChild(itemEl);
            });
        }
        
        _addCurrentDesign() {
             if (!this.currentState) return;

             // GUARDAMOS EL BACKGROUND COLOR ACTUAL
             const newDesign = {
                mode: this.currentState.mode,
                radii: this.currentState.radii,
                simpleRadii: this.currentState.simpleRadii,
                backgroundColor: this.currentState.backgroundColor, // <--- CORRECCIÓN CLAVE
             };

             if (this.state.designs.length >= 20) {
                 this.state.designs.shift();
             }
             this.state.designs.push(newDesign);
             this._saveDesigns();
             this.state.activeDesignIndex = this.state.designs.length - 1;
             this.render();
        }
        
        _applyDesign(index) {
            const design = this.state.designs[index];
            if (!design) return;
            
            // Notificar al StateManager para revertir el estado
            this.stateManager.updateState({ 
                mode: design.mode,
                radii: design.radii,
                simpleRadii: design.simpleRadii,
                backgroundColor: design.backgroundColor || this.stateManager.getState().backgroundColor // Restaurar color
            });
            this.state.activeDesignIndex = index;
            this.render();
        }

        _initEventListeners() {
            if (this.addDesignBtn) {
                 this.addDesignBtn.addEventListener('click', () => {
                     this._addCurrentDesign();
                 });
            }

            this.listContainer.addEventListener('click', e => {
                const swatch = e.target.closest('.design-swatch');
                if (!swatch) return;
                
                const index = parseInt(swatch.dataset.index, 10);

                if (e.detail === 2) { 
                    this.state.designs.splice(index, 1);
                    this._saveDesigns();
                    this.state.activeDesignIndex = -1; 
                    this.render();
                } else {
                    this._applyDesign(index);
                }
            });
        }
    }

    window.FancyBorderTools.DesignListManager = DesignListManager;
})();