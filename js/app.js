// js/app.js - Versione Stabile con Eliminazione Silenziosa e Upload Corretto

document.addEventListener('DOMContentLoaded', () => {

    let newImageFile = null;

    async function fetchAPI(endpoint, options = {}) {
        try {
            const response = await fetch(`api/${endpoint}`, options);
            if (!response.ok) throw new Error(`Errore HTTP: ${response.status}`);
            return response.json();
        } catch (error) {
            console.error(`Errore API a ${endpoint}:`, error);
            throw error;
        }
    }

    const elements = {
        loginView: document.getElementById('login-view'),
        mainView: document.getElementById('main-view'),
        loginForm: document.getElementById('login-form'),
        loginError: document.getElementById('login-error'),
        searchInput: document.getElementById('search-input'),
        tableBody: document.getElementById('mag-table-body'),
        logoutBtn: document.getElementById('logout-btn'),
        newItemBtn: document.getElementById('new-item-btn'),
        editItemModal: new bootstrap.Modal(document.getElementById('editItemModal')),
        editItemModalLabel: document.getElementById('editItemModalLabel'),
        editItemForm: document.getElementById('edit-item-form'),
        saveItemBtn: document.getElementById('save-item-btn'),
        deleteItemBtn: document.getElementById('delete-item-btn'),
        itemCodInput: document.getElementById('item-cod'),
        itemIdInput: document.getElementById('item-id'),
        itemImagePreview: document.getElementById('item-image-preview'),
        itemImageInput: document.getElementById('item-image-input'),
        changeImageBtn: document.getElementById('change-image-btn'),
        uploadStatus: document.getElementById('upload-status'),
        imageZoomModal: new bootstrap.Modal(document.getElementById('imageZoomModal')),
        zoomedImage: document.getElementById('zoomed-image'),
        imageZoomModalLabel: document.getElementById('imageZoomModalLabel')
    };
    
    function showView(viewToShow) {
        elements.loginView.classList.add('d-none');
        elements.mainView.classList.add('d-none');
        viewToShow.classList.remove('d-none');
    }

    function renderTable(items) {
        elements.tableBody.innerHTML = '';
        if (!items || items.length === 0) {
            elements.tableBody.innerHTML = '<tr><td colspan="7" class="text-center">Nessun articolo trovato.</td></tr>';
            return;
        }
        items.forEach(item => {
            const docLink = (item.doc && item.doc.startsWith('http')) ? `<a href="${item.doc}" target="_blank" title="${item.doc}"><i class="bi bi-link-45deg"></i></a>` : '';
            const imgPath = item.img ? `img/${item.img}` : 'https://placehold.co/60x60?text=N/A';
            const row = `<tr>
                <td><i class="bi bi-pencil-square text-primary edit-btn" data-id="${item.id}" title="Modifica dati"></i></td>
                <td>${item.cod||''}</td>
                <td>${item.des||''}</td>
                <td>${item.qta||''}</td>
                <td>${item.sc||''}</td>
                <td><img src="${imgPath}" class="product-image" data-id="${item.id}" data-cod="${item.cod || ''}" title="Visualizza immagine" style="cursor: pointer;"></td>
                <td>${docLink}</td>
            </tr>`;
            elements.tableBody.insertAdjacentHTML('beforeend', row);
        });
    }

    function resetEditFormForNewItem() {
        newImageFile = null;
        elements.editItemForm.reset();
        elements.itemIdInput.value = '';
        elements.editItemModalLabel.textContent = 'Nuovo Inserimento';
        elements.itemImagePreview.src = 'https://placehold.co/250x150?text=Digita+un+codice';
        elements.changeImageBtn.disabled = true;
        elements.deleteItemBtn.style.display = 'none';
        elements.uploadStatus.textContent = 'Digita un codice per attivare l\'upload.';
    }

    // --- EVENT LISTENERS ---

    if (elements.loginForm) {
        elements.loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            elements.loginError.classList.add('d-none');
            try {
                const username = document.getElementById('username').value;
                const password = document.getElementById('password').value;
                const result = await fetchAPI('login.php', {
                    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username, password })
                });
                if (result.success) {
                    showView(elements.mainView);
                    const items = await fetchAPI('search.php');
                    renderTable(items);
                } else {
                    elements.loginError.textContent = result.message || 'Credenziali non valide.';
                    elements.loginError.classList.remove('d-none');
                }
            } catch (error) {
                elements.loginError.textContent = 'Errore di connessione.';
                elements.loginError.classList.remove('d-none');
            }
        });
    }

    if (elements.searchInput) {
        elements.searchInput.addEventListener('input', async () => {
            try {
                const items = await fetchAPI(`search.php?term=${encodeURIComponent(elements.searchInput.value)}`);
                renderTable(items);
            } catch { showView(elements.loginView); }
        });
    }
    
    if (elements.logoutBtn) elements.logoutBtn.addEventListener('click', () => {
        showView(elements.loginView);
        elements.loginForm.reset();
    });

    if (elements.newItemBtn) elements.newItemBtn.addEventListener('click', () => {
        resetEditFormForNewItem();
        elements.editItemModal.show();
    });

    if (elements.tableBody) {
        elements.tableBody.addEventListener('click', async (e) => {
            const target = e.target;
            if (target.classList.contains('edit-btn')) {
                newImageFile = null;
                const id = target.dataset.id;
                const item = await fetchAPI(`get_item.php?id=${id}`);
                
                elements.itemIdInput.value = item.id;
                elements.itemCodInput.value = item.cod || '';
                document.getElementById('item-des').value = item.des || '';
                document.getElementById('item-qta').value = item.qta || '';
                document.getElementById('item-sc').value = item.sc || '';
                document.getElementById('item-doc').value = item.doc || '';
                
                elements.itemImagePreview.src = item.img ? `img/${item.img}` : 'https://placehold.co/250x150?text=N/A';
                elements.changeImageBtn.disabled = false;
                elements.uploadStatus.textContent = '';
                elements.editItemModalLabel.textContent = `Modifica: ${item.cod || ''}`;
                elements.deleteItemBtn.style.display = 'inline-block';
                
                elements.editItemModal.show();
            } 
            else if (target.classList.contains('product-image')) {
                const imgSrc = target.src;
                const itemCod = target.dataset.cod;
                if (imgSrc.includes('placehold.co')) return;
                
                elements.zoomedImage.src = imgSrc;
                elements.imageZoomModalLabel.textContent = `Immagine per: ${itemCod}`;
                elements.imageZoomModal.show();
            }
        });
    }
    
    if (elements.itemCodInput) {
        elements.itemCodInput.addEventListener('input', () => {
            const isNewItem = !elements.itemIdInput.value;
            if (isNewItem && elements.itemCodInput.value.trim() !== '') {
                elements.changeImageBtn.disabled = false;
                elements.uploadStatus.textContent = 'Ora puoi scegliere un\'immagine.';
            } else if (isNewItem) {
                elements.changeImageBtn.disabled = true;
                elements.uploadStatus.textContent = 'Digita un codice per attivare l\'upload.';
            }
        });
    }

    if (elements.saveItemBtn) {
        elements.saveItemBtn.addEventListener('click', async () => {
            const id = elements.itemIdInput.value;
            const isNewItem = !id;

            const itemData = {
                id: id,
                cod: elements.itemCodInput.value,
                des: document.getElementById('item-des').value,
                qta: document.getElementById('item-qta').value,
                sc: document.getElementById('item-sc').value,
                doc: document.getElementById('item-doc').value
            };
            
            if (isNewItem && !itemData.cod) {
                alert('Il campo "Codice Articolo" è obbligatorio.');
                return;
            }

            try {
                const endpoint = isNewItem ? 'create_item.php' : 'update_item.php';
                const result = await fetchAPI(endpoint, {
                    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(itemData)
                });

                if (!result.success) throw new Error(result.message);

                if (isNewItem && newImageFile) {
                    const newId = result.id;
                    if (!newId) throw new Error('API non ha restituito ID.');
                    const formData = new FormData();
                    formData.append('id', newId);
                    formData.append('image', newImageFile);
                    await fetchAPI('update_image.php', { method: 'POST', body: formData });
                }

                elements.editItemModal.hide();
                elements.searchInput.dispatchEvent(new Event('input'));

            } catch (error) {
                alert(`Errore: ${error.message}`);
            }
        });
    }
    
    if (elements.deleteItemBtn) {
        elements.deleteItemBtn.addEventListener('click', async () => {
            const id = elements.itemIdInput.value;
            const cod = elements.itemCodInput.value;
            if (!id) return;

            const userConfirmed = confirm(`Sei sicuro di voler eliminare l'articolo "${cod}" (ID: ${id})?`);
            
            if (userConfirmed) {
                try {
                    const result = await fetchAPI('delete_item.php', {
                        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: id })
                    });

                    if (result.success) {
                        // alert(result.message); // ALERT RIMOSSO
                        elements.editItemModal.hide();
                        elements.searchInput.dispatchEvent(new Event('input'));
                    } else {
                        throw new Error(result.message);
                    }
                } catch (error) {
                    alert(`Eliminazione fallita: ${error.message}`);
                }
            }
        });
    }

    if (elements.changeImageBtn) {
        elements.changeImageBtn.addEventListener('click', () => elements.itemImageInput.click());
    }

    if (elements.itemImageInput) {
        elements.itemImageInput.addEventListener('change', async () => {
            const id = elements.itemIdInput.value;
            const file = elements.itemImageInput.files[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = e => { elements.itemImagePreview.src = e.target.result; };
            reader.readAsDataURL(file);

            if (id) {
                elements.uploadStatus.textContent = 'Caricamento...';
                const formData = new FormData();
                formData.append('id', id);
                formData.append('image', file);
                try {
                    const result = await fetchAPI('update_image.php', { method: 'POST', body: formData });
                    elements.uploadStatus.textContent = result.success ? 'Aggiornata!' : `Errore: ${result.message}`;
                    if (result.success) {
                        // Aggiorna la tabella in background
                        elements.searchInput.dispatchEvent(new Event('input'));
                    }
                } catch {
                    elements.uploadStatus.textContent = 'Errore di rete.';
                }
            } else {
                newImageFile = file;
                elements.uploadStatus.textContent = 'Immagine selezionata.';
            }
        });
    }

    showView(elements.loginView);
});