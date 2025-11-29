document.addEventListener('DOMContentLoaded', () => {
    const switchButton = document.getElementById('switchSystem');
    const systemTitle = document.getElementById('systemTitle');
    const vrContainer = document.getElementById('vrContainer');
    const trContainer = document.getElementById('trContainer');
    let currentSystem = localStorage.getItem('currentSystem') || 'vr';
    setSystem(currentSystem);
    switchButton.addEventListener('click', () => {
        currentSystem = currentSystem === 'vr' ? 'tr' : 'vr';
        setSystem(currentSystem);
        localStorage.setItem('currentSystem', currentSystem);
    });
    function setSystem(sys) {
        if (sys === 'vr') {
            systemTitle.textContent = 'Veulto and Redel Monitoring';
            switchButton.textContent = 'Switch to Truck Return Logbook';
            vrContainer.style.display = 'block';
            trContainer.style.display = 'none';
        } else {
            systemTitle.textContent = 'Truck Return Logbook';
            switchButton.textContent = 'Switch to Vuelto and Redel Monitoring';
            vrContainer.style.display = 'none';
            trContainer.style.display = 'block';
        }
    }
    // VR System JS
    let vr_logs = localStorage.getItem('vr_logs') ? JSON.parse(localStorage.getItem('vr_logs')) : [];
    let vr_truckerData = localStorage.getItem('vr_truckerData') ? JSON.parse(localStorage.getItem('vr_truckerData')) : [];
    let vr_storesData = localStorage.getItem('vr_storesData') ? JSON.parse(localStorage.getItem('vr_storesData')) : [];
    let vr_isEditMode = false;
    let vr_isTruckerEdit = false;
    let vr_isStoresEdit = false;
    window.addEventListener('storage', (event) => {
        if (event.key === 'vr_logs') {
            vr_logs = event.newValue ? JSON.parse(event.newValue) : [];
            if (document.getElementById('vr_viewModal').style.display === 'block') {
                vr_renderLogs();
            }
        } else if (event.key === 'vr_truckerData') {
            vr_truckerData = event.newValue ? JSON.parse(event.newValue) : [];
            if (document.getElementById('vr_truckerSection').style.display === 'block') {
                vr_renderTruckerData();
            }
        } else if (event.key === 'vr_storesData') {
            vr_storesData = event.newValue ? JSON.parse(event.newValue) : [];
            if (document.getElementById('vr_storesSection').style.display === 'block') {
                vr_renderStoresData();
            }
        }
    });
    const vr_setCurrentDate = () => {
        const now = new Date().toLocaleString('en-US', { timeZone: 'Asia/Manila' });
        const date = new Date(now);
        const yyyy = date.getFullYear();
        const mm = String(date.getMonth() + 1).padStart(2, '0');
        const dd = String(date.getDate()).padStart(2, '0');
        document.getElementById('vr_dateReceived').value = `${yyyy}-${mm}-${dd}`;
    };
    vr_setCurrentDate();
    const vr_addTab = document.getElementById('vr_addTab');
    const vr_viewTab = document.getElementById('vr_viewTab');
    const vr_truckerTab = document.getElementById('vr_truckerTab');
    const vr_storesTab = document.getElementById('vr_storesTab');
    const vr_addModal = document.getElementById('vr_addModal');
    const vr_viewModal = document.getElementById('vr_viewModal');
    const vr_truckerSection = document.getElementById('vr_truckerSection');
    const vr_storesSection = document.getElementById('vr_storesSection');
    function vr_switchTab(tab) {
        if (vr_isEditMode) {
            vr_saveLogsFromTable();
            vr_toggleEditLogs.textContent = 'Edit';
            document.getElementById('vr_logTable').classList.remove('edit-mode');
            vr_isEditMode = false;
            vr_renderLogs();
        }
        if (vr_isTruckerEdit) {
            vr_saveTruckersFromTable();
            vr_toggleEditTruckers.textContent = 'Edit';
            document.getElementById('vr_truckerTable').classList.remove('edit-mode');
            vr_isTruckerEdit = false;
            vr_renderTruckerData();
        }
        if (vr_isStoresEdit) {
            vr_saveStoresFromTable();
            vr_toggleEditStores.textContent = 'Edit';
            document.getElementById('vr_storesTable').classList.remove('edit-mode');
            vr_isStoresEdit = false;
            vr_renderStoresData();
        }
        vr_addTab.classList.remove('active');
        vr_viewTab.classList.remove('active');
        vr_truckerTab.classList.remove('active');
        vr_storesTab.classList.remove('active');
        vr_addModal.style.display = 'none';
        vr_viewModal.style.display = 'none';
        vr_truckerSection.style.display = 'none';
        vr_storesSection.style.display = 'none';
        if (tab === 'add') {
            vr_addTab.classList.add('active');
            vr_addModal.style.display = 'block';
        } else if (tab === 'view') {
            vr_viewTab.classList.add('active');
            vr_viewModal.style.display = 'block';
            vr_renderLogs();
        } else if (tab === 'trucker') {
            vr_truckerTab.classList.add('active');
            vr_truckerSection.style.display = 'block';
            vr_renderTruckerData();
        } else if (tab === 'stores') {
            vr_storesTab.classList.add('active');
            vr_storesSection.style.display = 'block';
            vr_renderStoresData();
        }
        localStorage.setItem('vr_currentTab', tab);
    }
    vr_addTab.addEventListener('click', () => vr_switchTab('add'));
    vr_viewTab.addEventListener('click', () => vr_switchTab('view'));
    vr_truckerTab.addEventListener('click', () => vr_switchTab('trucker'));
    vr_storesTab.addEventListener('click', () => vr_switchTab('stores'));
    const vr_currentTab = localStorage.getItem('vr_currentTab') || 'add';
    vr_switchTab(vr_currentTab);
    const vr_truckerSelect = document.getElementById('vr_truckerSelect');
    const vr_truckerOther = document.getElementById('vr_truckerOther');
    vr_truckerSelect.addEventListener('change', () => {
        vr_truckerOther.style.display = vr_truckerSelect.value === 'Others' ? 'block' : 'none';
    });
    const vr_boCheckBySelect = document.getElementById('vr_BoCheckBySelect');
    const vr_boOther = document.getElementById('vr_BoOther');
    vr_boCheckBySelect.addEventListener('change', () => {
        vr_boOther.style.display = vr_boCheckBySelect.value === 'Others' ? 'block' : 'none';
    });
    const vr_editTruckerSelect = document.getElementById('vr_editTruckerSelect');
    const vr_editTruckerOther = document.getElementById('vr_editTruckerOther');
    vr_editTruckerSelect.addEventListener('change', () => {
        vr_editTruckerOther.style.display = vr_editTruckerSelect.value === 'Others' ? 'block' : 'none';
    });
    const vr_editBoCheckBySelect = document.getElementById('vr_editBoCheckBySelect');
    const vr_editBoOther = document.getElementById('vr_editBoOther');
    vr_editBoCheckBySelect.addEventListener('change', () => {
        vr_editBoOther.style.display = vr_editBoCheckBySelect.value === 'Others' ? 'block' : 'none';
    });
    const vr_addTruckerTruckerSelect = document.getElementById('vr_addTruckerTruckerSelect');
    const vr_addTruckerTruckerOther = document.getElementById('vr_addTruckerTruckerOther');
    vr_addTruckerTruckerSelect.addEventListener('change', () => {
        vr_addTruckerTruckerOther.style.display = vr_addTruckerTruckerSelect.value === 'Others' ? 'block' : 'none';
    });
    const vr_editTruckerTruckerSelect = document.getElementById('vr_editTruckerTruckerSelect');
    const vr_editTruckerTruckerOther = document.getElementById('vr_editTruckerTruckerOther');
    vr_editTruckerTruckerSelect.addEventListener('change', () => {
        vr_editTruckerTruckerOther.style.display = vr_editTruckerTruckerSelect.value === 'Others' ? 'block' : 'none';
    });
    const vr_plateNo = document.getElementById('vr_plateNo');
    const vr_invoice = document.getElementById('vr_invoice');
    const vr_storeCode = document.getElementById('vr_storeCode');
    const vr_editPlateNo = document.getElementById('vr_editPlateNo');
    const vr_editInvoice = document.getElementById('vr_editInvoice');
    const vr_editStoreCode = document.getElementById('vr_editStoreCode');
    const vr_editSku = document.getElementById('vr_editSku');
    const vr_addTruckerPlate = document.getElementById('vr_addTruckerPlate');
    const vr_editTruckerPlate = document.getElementById('vr_editTruckerPlate');
    [vr_plateNo, vr_editPlateNo, vr_editSku, vr_addTruckerPlate, vr_editTruckerPlate].forEach(input => {
        input.addEventListener('input', () => {
            input.value = input.value.toUpperCase();
        });
    });
    vr_plateNo.addEventListener('input', () => vr_lookupTrucker(vr_plateNo.value, vr_truckerSelect, vr_truckerOther, document.getElementById('vr_truckerInput')));
    vr_editPlateNo.addEventListener('input', () => vr_lookupTrucker(vr_editPlateNo.value, vr_editTruckerSelect, vr_editTruckerOther, document.getElementById('vr_editTruckerInput')));
    function vr_lookupTrucker(plate, select, otherDiv, otherInput) {
        const found = vr_truckerData.find(d => d.plateNo === plate);
        if (found && plate) {
            if (['DREAM', 'LLEYTON', 'PCL', 'FAST'].includes(found.trucker)) {
                select.value = found.trucker;
                otherDiv.style.display = 'none';
            } else {
                select.value = 'Others';
                otherDiv.style.display = 'block';
                otherInput.value = found.trucker;
            }
        } else {
            select.value = '';
            otherDiv.style.display = 'none';
            otherInput.value = '';
        }
    }
    let vr_itemCount = 0;
    const vr_itemsContainer = document.getElementById('vr_itemsContainer');
    const vr_addItemButton = document.getElementById('vr_addItem');
    function vr_addItem() {
        vr_itemCount++;
        const itemRow = document.createElement('div');
        itemRow.classList.add('item-row');
        itemRow.innerHTML = `
            <div class="form-group">
                <label for="vr_sku${vr_itemCount}">SKU:</label>
                <input type="text" id="vr_sku${vr_itemCount}" list="vr_skuList" required autocomplete="off">
            </div>
            <div class="form-group">
                <label for="vr_qty${vr_itemCount}">Qty:</label>
                <input type="number" id="vr_qty${vr_itemCount}" required min="0" title="Quantity (non-negative integer)">
            </div>
            <button type="button" class="remove-item">Remove</button>
        `;
        vr_itemsContainer.appendChild(itemRow);
        const skuInput = itemRow.querySelector(`#vr_sku${vr_itemCount}`);
        skuInput.addEventListener('input', () => {
            skuInput.value = skuInput.value.toUpperCase();
        });
        const removeBtn = itemRow.querySelector('.remove-item');
        removeBtn.addEventListener('click', () => {
            if (vr_itemsContainer.querySelectorAll('.item-row').length > 1) {
                itemRow.remove();
            }
        });
    }
    vr_addItemButton.addEventListener('click', vr_addItem);
    vr_addItem(); // Add initial item row
    const vr_logForm = document.getElementById('vr_logForm');
    vr_logForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const dateReceived = document.getElementById('vr_dateReceived').value;
        const truckerSel = vr_truckerSelect.value;
        const truckerInput = document.getElementById('vr_truckerInput');
        const trucker = truckerSel === 'Others' ? (truckerInput ? truckerInput.value : '') : truckerSel;
        const plateNo = document.getElementById('vr_plateNo').value;
        const invoice = document.getElementById('vr_invoice').value;
        const storeCode = document.getElementById('vr_storeCode').value;
        const storeName = document.getElementById('vr_storeName').value;
        const boSel = vr_boCheckBySelect.value;
        const boInput = document.getElementById('vr_BoInput');
        const boCheckBy = boSel === 'Others' ? (boInput ? boInput.value : '') : boSel;
        const remarks = document.getElementById('vr_remarks').value;
        if (!dateReceived || !trucker || !plateNo || !invoice || !storeCode || !storeName) {
            return;
        }
        const common = {dateReceived, trucker, plateNo, invoice, storeCode, storeName, boCheckBy: boCheckBy || '', remarks};
        let valid = true;
        const items = [];
        const itemRows = vr_itemsContainer.querySelectorAll('.item-row');
        if (itemRows.length === 0) {
            return;
        }
        itemRows.forEach(row => {
            const skuInput = row.querySelector('input[type="text"]');
            const qtyInput = row.querySelector('input[type="number"]');
            const sku = skuInput.value;
            const qty = qtyInput.value;
            if (!sku || !qty) {
                valid = false;
            }
            items.push({sku, qty});
        });
        if (!valid) {
            return;
        }
        const baseId = Date.now();
        const newEntries = items.map((item, i) => ({
            id: baseId + i,
            ...common,
            ...item
        }));
        vr_logs = [...vr_logs, ...newEntries];
        localStorage.setItem('vr_logs', JSON.stringify(vr_logs));
        vr_updateTruckerData(plateNo, trucker);
        vr_updateStoresData(storeCode, storeName);
        vr_logForm.reset();
        vr_itemsContainer.innerHTML = '';
        vr_addItem();
        vr_truckerOther.style.display = 'none';
        vr_boOther.style.display = 'none';
        vr_setCurrentDate();
        vr_switchTab('view');
    });
    function vr_updateTruckerData(plate, trucker) {
        if (!plate || !trucker) return;
        const foundIndex = vr_truckerData.findIndex(d => d.plateNo === plate);
        if (foundIndex === -1) {
            vr_truckerData.push({plateNo: plate, trucker});
        } else {
            vr_truckerData[foundIndex].trucker = trucker;
        }
        localStorage.setItem('vr_truckerData', JSON.stringify(vr_truckerData));
    }
    function vr_compareCommon(a, b) {
        return a.dateReceived === b.dateReceived &&
               a.trucker === b.trucker &&
               a.plateNo === b.plateNo &&
               a.invoice === b.invoice &&
               a.storeCode === b.storeCode &&
               a.storeName === b.storeName &&
               a.boCheckBy === b.boCheckBy &&
               a.remarks === b.remarks;
    }
    function vr_renderLogs() {
        vr_logs = localStorage.getItem('vr_logs') ? JSON.parse(localStorage.getItem('vr_logs')) : [];
        vr_logs.sort((a, b) => {
            let cmp = new Date(a.dateReceived) - new Date(b.dateReceived);
            if (cmp !== 0) return cmp;
            cmp = a.trucker.localeCompare(b.trucker);
            if (cmp !== 0) return cmp;
            cmp = a.plateNo.localeCompare(b.plateNo);
            if (cmp !== 0) return cmp;
            cmp = a.invoice.localeCompare(b.invoice);
            if (cmp !== 0) return cmp;
            cmp = a.storeCode.localeCompare(b.storeCode);
            if (cmp !== 0) return cmp;
            cmp = a.storeName.localeCompare(b.storeName);
            if (cmp !== 0) return cmp;
            cmp = a.boCheckBy.localeCompare(b.boCheckBy);
            if (cmp !== 0) return cmp;
            cmp = a.remarks.localeCompare(b.remarks);
            if (cmp !== 0) return cmp;
            return a.id - b.id;
        });
        const groups = [];
        let currentGroup = [];
        vr_logs.forEach(log => {
            if (currentGroup.length === 0 || vr_compareCommon(currentGroup[0], log)) {
                currentGroup.push(log);
            } else {
                groups.push(currentGroup);
                currentGroup = [log];
            }
        });
        if (currentGroup.length > 0) groups.push(currentGroup);
        const tbody = document.querySelector('#vr_logTable tbody');
        tbody.innerHTML = '';
        groups.forEach(group => {
            const len = group.length;
            if (len === 0) return;
            const first = group[0];
            const [yyyy, mm, dd] = first.dateReceived.split('-');
            const formattedDate = `${mm}/${dd}/${yyyy}`;
            const tr = document.createElement('tr');
            tr.appendChild(vr_createTd(formattedDate, len));
            tr.appendChild(vr_createTd(first.trucker, len));
            tr.appendChild(vr_createTd(first.plateNo, len));
            tr.appendChild(vr_createTd(first.invoice, len));
            tr.appendChild(vr_createTd(first.storeCode, len));
            tr.appendChild(vr_createTd(first.storeName, len));
            tr.appendChild(vr_createTd(group[0].sku));
            tr.appendChild(vr_createTd(group[0].qty));
            tr.appendChild(vr_createTd(first.boCheckBy, len));
            tr.appendChild(vr_createTd(first.remarks, len));
            tbody.appendChild(tr);
            for (let i = 1; i < len; i++) {
                const subTr = document.createElement('tr');
                subTr.appendChild(vr_createTd(''));
                subTr.appendChild(vr_createTd(''));
                subTr.appendChild(vr_createTd(''));
                subTr.appendChild(vr_createTd(''));
                subTr.appendChild(vr_createTd(''));
                subTr.appendChild(vr_createTd(''));
                subTr.appendChild(vr_createTd(group[i].sku));
                subTr.appendChild(vr_createTd(group[i].qty));
                subTr.appendChild(vr_createTd(''));
                subTr.appendChild(vr_createTd(''));
                tbody.appendChild(subTr);
            }
        });
    }
    function vr_createTd(content, rowspan = 1) {
        const td = document.createElement('td');
        td.textContent = content;
        if (rowspan > 1) td.setAttribute('rowspan', rowspan);
        return td;
    }
    const vr_editModal = document.getElementById('vr_editModal');
    const vr_removeModal = document.getElementById('vr_removeModal');
    const vr_clearAllModal = document.getElementById('vr_clearAllModal');
    const vr_addTruckerModal = document.getElementById('vr_addTruckerModal');
    const vr_editTruckerModal = document.getElementById('vr_editTruckerModal');
    const vr_removeTruckerModal = document.getElementById('vr_removeTruckerModal');
    const vr_clearTruckerModal = document.getElementById('vr_clearTruckerModal');
    const vr_addMultipleTruckerModal = document.getElementById('vr_addMultipleTruckerModal');
    const vr_addStoreModal = document.getElementById('vr_addStoreModal');
    const vr_editStoreModal = document.getElementById('vr_editStoreModal');
    const vr_removeStoreModal = document.getElementById('vr_removeStoreModal');
    const vr_clearStoreModal = document.getElementById('vr_clearStoreModal');
    const vr_addMultipleStoreModal = document.getElementById('vr_addMultipleStoreModal');
    const vr_closeSpans = document.querySelectorAll('.close');
    vr_closeSpans.forEach(span => span.addEventListener('click', vr_closeModals));
    function vr_closeModals() {
        vr_editModal.style.display = 'none';
        vr_removeModal.style.display = 'none';
        vr_clearAllModal.style.display = 'none';
        vr_addTruckerModal.style.display = 'none';
        vr_editTruckerModal.style.display = 'none';
        vr_removeTruckerModal.style.display = 'none';
        vr_clearTruckerModal.style.display = 'none';
        vr_addMultipleTruckerModal.style.display = 'none';
        vr_addStoreModal.style.display = 'none';
        vr_editStoreModal.style.display = 'none';
        vr_removeStoreModal.style.display = 'none';
        vr_clearStoreModal.style.display = 'none';
        vr_addMultipleStoreModal.style.display = 'none';
    }
    window.addEventListener('click', (e) => {
        if ([vr_editModal, vr_removeModal, vr_clearAllModal, vr_addTruckerModal, vr_editTruckerModal, vr_removeTruckerModal, vr_clearTruckerModal, vr_addMultipleTruckerModal, vr_addStoreModal, vr_editStoreModal, vr_removeStoreModal, vr_clearStoreModal, vr_addMultipleStoreModal].includes(e.target)) {
            vr_closeModals();
        }
    });
    let vr_currentLogId;
    function vr_openEditModal(e) {
        vr_currentLogId = parseInt(e.target.dataset.id);
        const log = vr_logs.find(l => l.id === vr_currentLogId);
        document.getElementById('vr_editDateReceived').value = log.dateReceived;
        if (['DREAM', 'LLEYTON', 'PCL', 'FAST'].includes(log.trucker)) {
            vr_editTruckerSelect.value = log.trucker;
            vr_editTruckerOther.style.display = 'none';
        } else {
            vr_editTruckerSelect.value = 'Others';
            vr_editTruckerOther.style.display = 'block';
            document.getElementById('vr_editTruckerInput').value = log.trucker;
        }
        document.getElementById('vr_editPlateNo').value = log.plateNo;
        document.getElementById('vr_editInvoice').value = log.invoice;
        document.getElementById('vr_editStoreCode').value = log.storeCode;
        document.getElementById('vr_editStoreName').value = log.storeName;
        document.getElementById('vr_editSku').value = log.sku;
        document.getElementById('vr_editQty').value = log.qty;
        if (['C.Datingaling', 'A. Gonzales', 'C. Factor'].includes(log.boCheckBy)) {
            vr_editBoCheckBySelect.value = log.boCheckBy;
            vr_editBoOther.style.display = 'none';
        } else if (log.boCheckBy) {
            vr_editBoCheckBySelect.value = 'Others';
            vr_editBoOther.style.display = 'block';
            document.getElementById('vr_editBoInput').value = log.boCheckBy;
        } else {
            vr_editBoCheckBySelect.value = '';
            vr_editBoOther.style.display = 'none';
        }
        document.getElementById('vr_editRemarks').value = log.remarks;
        vr_editModal.style.display = 'block';
    }
    const vr_editForm = document.getElementById('vr_editForm');
    vr_editForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const entry = vr_getEntryData(true);
        if (!entry) return;
        const index = vr_logs.findIndex(l => l.id === vr_currentLogId);
        vr_logs[index] = {id: vr_currentLogId, ...entry};
        localStorage.setItem('vr_logs', JSON.stringify(vr_logs));
        vr_updateTruckerData(entry.plateNo, entry.trucker);
        vr_updateStoresData(entry.storeCode, entry.storeName);
        vr_closeModals();
        vr_renderLogs();
    });
    function vr_getEntryData(isEdit) {
        const prefix = isEdit ? 'vr_edit' : 'vr_';
        const dateReceived = document.getElementById(prefix + 'DateReceived').value;
        const truckerSel = document.getElementById(prefix + 'TruckerSelect').value;
        const truckerInput = document.getElementById(prefix + 'TruckerInput');
        const trucker = truckerSel === 'Others' ? (truckerInput ? truckerInput.value : '') : truckerSel;
        const plateNo = document.getElementById(prefix + 'PlateNo').value;
        const invoice = document.getElementById(prefix + 'Invoice').value;
        const storeCode = document.getElementById(prefix + 'StoreCode').value;
        const storeName = document.getElementById(prefix + 'StoreName').value;
        const sku = document.getElementById(prefix + 'Sku').value;
        const qty = document.getElementById(prefix + 'Qty').value;
        const boCheckBySel = document.getElementById(prefix + 'BoCheckBySelect').value;
        const boInput = document.getElementById(prefix + 'BoInput');
        const boCheckBy = boCheckBySel === 'Others' ? (boInput ? boInput.value : '') : boCheckBySel;
        const remarks = document.getElementById(prefix + 'Remarks').value;
        if (!dateReceived || !trucker || !plateNo || !invoice || !storeCode || !storeName || !sku || !qty) {
            return null;
        }
        return {dateReceived, trucker, plateNo, invoice, storeCode, storeName, sku, qty, boCheckBy: boCheckBy || '', remarks};
    }
    let vr_currentRemoveId;
    function vr_openRemoveModal(e) {
        vr_currentRemoveId = parseInt(e.target.dataset.id);
        vr_removeModal.style.display = 'block';
    }
    document.getElementById('vr_cancelRemove').addEventListener('click', vr_closeModals);
    document.getElementById('vr_confirmRemove').addEventListener('click', () => {
        vr_logs = vr_logs.filter(l => l.id !== vr_currentRemoveId);
        localStorage.setItem('vr_logs', JSON.stringify(vr_logs));
        vr_closeModals();
        vr_renderLogs();
    });
    document.getElementById('vr_clearAllData').addEventListener('click', () => {
        vr_clearAllModal.style.display = 'block';
    });
    document.getElementById('vr_cancelClearAll').addEventListener('click', vr_closeModals);
    document.getElementById('vr_confirmClearAll').addEventListener('click', () => {
        vr_logs = [];
        localStorage.setItem('vr_logs', JSON.stringify(vr_logs));
        vr_closeModals();
        vr_renderLogs();
    });
    const vr_searchInput = document.getElementById('vr_searchInput');
    vr_searchInput.addEventListener('input', () => {
        const term = vr_searchInput.value.toLowerCase();
        const rows = document.querySelectorAll('#vr_logTable tbody tr');
        rows.forEach(row => {
            const text = Array.from(row.querySelectorAll('td')).map(td => td.textContent.toLowerCase()).join(' ');
            row.style.display = text.includes(term) ? '' : 'none';
        });
    });
    const vr_ths = document.querySelectorAll('#vr_logTable th[data-sort]');
    vr_ths.forEach(th => {
        th.addEventListener('click', () => {
            const key = th.dataset.sort;
            const asc = th.classList.toggle('asc');
            th.classList.toggle('desc', !asc);
            vr_ths.forEach(other => { if (other !== th) other.classList.remove('asc', 'desc'); });
            vr_logs.sort((a, b) => {
                let va = a[key], vb = b[key];
                if (key === 'dateReceived') {
                    va = new Date(va);
                    vb = new Date(vb);
                }
                if (key === 'qty') { va = parseInt(va); vb = parseInt(vb); }
                return asc ? (va > vb ? 1 : (va < vb ? -1 : 0)) : (va < vb ? 1 : (va > vb ? -1 : 0));
            });
            vr_renderLogs();
        });
    });
    document.getElementById('vr_exportExcel').addEventListener('click', () => {
        const wb = XLSX.utils.book_new();
        const ws_data = [["Date Received", "Trucker", "Plate No.", "Invoice #", "Store Code", "Store Name", "SKU", "Qty", "Received By", "Remarks"]];
        let sortedLogs = [...vr_logs];
        sortedLogs.sort((a, b) => {
            let cmp = new Date(a.dateReceived) - new Date(b.dateReceived);
            if (cmp !== 0) return cmp;
            cmp = a.trucker.localeCompare(b.trucker);
            if (cmp !== 0) return cmp;
            cmp = a.plateNo.localeCompare(b.plateNo);
            if (cmp !== 0) return cmp;
            cmp = a.invoice.localeCompare(b.invoice);
            if (cmp !== 0) return cmp;
            cmp = a.storeCode.localeCompare(b.storeCode);
            if (cmp !== 0) return cmp;
            cmp = a.storeName.localeCompare(b.storeName);
            if (cmp !== 0) return cmp;
            cmp = a.boCheckBy.localeCompare(b.boCheckBy);
            if (cmp !== 0) return cmp;
            cmp = a.remarks.localeCompare(b.remarks);
            if (cmp !== 0) return cmp;
            return a.id - b.id;
        });
        const groups = [];
        let currentGroup = [];
        sortedLogs.forEach(log => {
            if (currentGroup.length === 0 || vr_compareCommon(currentGroup[0], log)) {
                currentGroup.push(log);
            } else {
                groups.push(currentGroup);
                currentGroup = [log];
            }
        });
        if (currentGroup.length > 0) groups.push(currentGroup);
        groups.forEach(group => {
            const first = group[0];
            const [yyyy, mm, dd] = first.dateReceived.split('-');
            const formattedDate = `${mm}/${dd}/${yyyy.slice(2)}`;
            ws_data.push([formattedDate, first.trucker, first.plateNo, first.invoice, first.storeCode, first.storeName, group[0].sku, group[0].qty, first.boCheckBy, first.remarks]);
            for (let i = 1; i < group.length; i++) {
                ws_data.push(['', '', '', '', '', '', group[i].sku, group[i].qty, '', '']);
            }
        });
        const ws = XLSX.utils.aoa_to_sheet(ws_data);
        XLSX.utils.book_append_sheet(wb, ws, "Logs");
        const now = new Date();
        const dateStr = now.toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: '2-digit' });
        const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
        const filename = `VUELTO AND REDEL - ${dateStr} ${timeStr}.xlsx`;
        XLSX.writeFile(wb, filename);
    });
    function vr_renderTruckerData() {
        vr_truckerData = localStorage.getItem('vr_truckerData') ? JSON.parse(localStorage.getItem('vr_truckerData')) : [];
        const tbody = document.querySelector('#vr_truckerTable tbody');
        tbody.innerHTML = '';
        vr_truckerData.forEach((data, index) => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${data.plateNo}</td>
                <td>${data.trucker}</td>
            `;
            tbody.appendChild(tr);
        });
    }
    document.getElementById('vr_addTruckerData').addEventListener('click', () => {
        vr_addTruckerModal.style.display = 'block';
    });
    const vr_addTruckerForm = document.getElementById('vr_addTruckerForm');
    vr_addTruckerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const plate = document.getElementById('vr_addTruckerPlate').value;
        const sel = document.getElementById('vr_addTruckerTruckerSelect').value;
        const truckerInput = document.getElementById('vr_addTruckerTruckerInput');
        const trucker = sel === 'Others' ? (truckerInput ? truckerInput.value : '') : sel;
        if (!plate || !trucker) {
            return;
        }
        vr_truckerData.push({plateNo: plate, trucker});
        localStorage.setItem('vr_truckerData', JSON.stringify(vr_truckerData));
        vr_addTruckerForm.reset();
        vr_addTruckerTruckerOther.style.display = 'none';
        vr_closeModals();
        vr_renderTruckerData();
    });
    let vr_currentTruckerIndex;
    let vr_originalPlate;
    function vr_openEditTruckerModal(e) {
        vr_currentTruckerIndex = parseInt(e.target.dataset.index);
        const data = vr_truckerData[vr_currentTruckerIndex];
        vr_originalPlate = data.plateNo;
        document.getElementById('vr_editTruckerPlate').value = data.plateNo;
        if (['DREAM', 'LLEYTON', 'PCL', 'FAST'].includes(data.trucker)) {
            vr_editTruckerTruckerSelect.value = data.trucker;
            vr_editTruckerTruckerOther.style.display = 'none';
        } else {
            vr_editTruckerTruckerSelect.value = 'Others';
            vr_editTruckerTruckerOther.style.display = 'block';
            document.getElementById('vr_editTruckerTruckerInput').value = data.trucker;
        }
        vr_editTruckerModal.style.display = 'block';
    }
    const vr_editTruckerForm = document.getElementById('vr_editTruckerForm');
    vr_editTruckerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const newPlate = document.getElementById('vr_editTruckerPlate').value;
        const sel = vr_editTruckerTruckerSelect.value;
        const truckerInput = document.getElementById('vr_editTruckerTruckerInput');
        const trucker = sel === 'Others' ? (truckerInput ? truckerInput.value : '') : sel;
        if (!newPlate || !trucker) {
            return;
        }
        vr_truckerData[vr_currentTruckerIndex].plateNo = newPlate;
        vr_truckerData[vr_currentTruckerIndex].trucker = trucker;
        localStorage.setItem('vr_truckerData', JSON.stringify(vr_truckerData));
        vr_closeModals();
        vr_renderTruckerData();
    });
    function vr_openRemoveTruckerModal(e) {
        vr_currentTruckerIndex = parseInt(e.target.dataset.index);
        vr_removeTruckerModal.style.display = 'block';
    }
    document.getElementById('vr_cancelRemoveTrucker').addEventListener('click', vr_closeModals);
    document.getElementById('vr_confirmRemoveTrucker').addEventListener('click', () => {
        vr_truckerData.splice(vr_currentTruckerIndex, 1);
        localStorage.setItem('vr_truckerData', JSON.stringify(vr_truckerData));
        vr_closeModals();
        vr_renderTruckerData();
    });
    document.getElementById('vr_clearTruckerData').addEventListener('click', () => {
        vr_clearTruckerModal.style.display = 'block';
    });
    document.getElementById('vr_cancelClearTrucker').addEventListener('click', vr_closeModals);
    document.getElementById('vr_confirmClearTrucker').addEventListener('click', () => {
        vr_truckerData = [];
        localStorage.setItem('vr_truckerData', JSON.stringify(vr_truckerData));
        vr_closeModals();
        vr_renderTruckerData();
    });
    document.getElementById('vr_addMultipleTruckerData').addEventListener('click', () => {
        vr_addMultipleTruckerModal.style.display = 'block';
        document.querySelector('#vr_multipleTruckerTable tbody').innerHTML = '';
    });
    const vr_addMultipleRow = document.getElementById('vr_addMultipleRow');
    vr_addMultipleRow.addEventListener('click', vr_addRowToMultiple);
    function vr_addRowToMultiple() {
        const tbody = document.querySelector('#vr_multipleTruckerTable tbody');
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><input type="text" class="multi-plate" placeholder="Plate No." autocomplete="off"></td>
            <td>
                <select class="multi-trucker-select">
                    <option value="">Select Trucker</option>
                    <option value="DREAM">DREAM</option>
                    <option value="LLEYTON">LLEYTON</option>
                    <option value="PCL">PCL</option>
                    <option value="FAST">FAST</option>
                    <option value="Others">Others</option>
                </select>
                <div class="multi-trucker-other" style="display:none; margin-top:5px;">
                    <input type="text" class="multi-trucker-input" placeholder="Specify Other">
                </div>
            </td>
        `;
        tbody.appendChild(tr);
        const select = tr.querySelector('.multi-trucker-select');
        const otherDiv = tr.querySelector('.multi-trucker-other');
        select.addEventListener('change', () => {
            otherDiv.style.display = select.value === 'Others' ? 'block' : 'none';
        });
        tr.querySelector('.multi-plate').addEventListener('input', (e) => {
            e.target.value = e.target.value.toUpperCase();
        });
    }
    const vr_pasteMultipleData = document.getElementById('vr_pasteMultipleData');
    vr_pasteMultipleData.addEventListener('click', async () => {
        try {
            const text = await navigator.clipboard.readText();
            const lines = text.trim().split('\n');
            lines.forEach(line => {
                const parts = line.split(/[\t,]/);
                if (parts.length >= 2) {
                    const plate = parts[0].trim().toUpperCase();
                    let trucker = parts.slice(1).join(',').trim();
                    if (plate && trucker) {
                        vr_addRowToMultiple();
                        const rows = document.querySelectorAll('#vr_multipleTruckerTable tbody tr');
                        const lastRow = rows[rows.length - 1];
                        lastRow.querySelector('.multi-plate').value = plate;
                        const select = lastRow.querySelector('.multi-trucker-select');
                        const otherDiv = lastRow.querySelector('.multi-trucker-other');
                        const otherInput = lastRow.querySelector('.multi-trucker-input');
                        const truckerUpper = trucker.toUpperCase();
                        if (['DREAM', 'LLEYTON', 'PCL', 'FAST'].includes(truckerUpper)) {
                            select.value = truckerUpper;
                        } else {
                            select.value = 'Others';
                            otherDiv.style.display = 'block';
                            otherInput.value = trucker;
                        }
                    }
                }
            });
        } catch (err) {
            alert('Failed to read clipboard. Please paste manually.');
        }
    });
    const vr_saveMultipleTruckers = document.getElementById('vr_saveMultipleTruckers');
    vr_saveMultipleTruckers.addEventListener('click', () => {
        const rows = document.querySelectorAll('#vr_multipleTruckerTable tbody tr');
        let newData = [];
        let valid = true;
        let plates = vr_truckerData.map(d => d.plateNo);
        rows.forEach(row => {
            const plate = row.querySelector('.multi-plate').value.trim();
            const sel = row.querySelector('.multi-trucker-select').value;
            const input = row.querySelector('.multi-trucker-input');
            const trucker = sel === 'Others' ? (input ? input.value.trim() : '') : sel;
            if (plate && trucker) {
                newData.push({plateNo: plate, trucker});
            }
        });
        if (!valid) return;
        if (newData.length > 0) {
            vr_truckerData = [...vr_truckerData, ...newData];
            localStorage.setItem('vr_truckerData', JSON.stringify(vr_truckerData));
            vr_renderTruckerData();
        }
        vr_closeModals();
    });
    const vr_toggleEditLogs = document.getElementById('vr_toggleEditLogs');
    vr_toggleEditLogs.addEventListener('click', () => {
        vr_isEditMode = !vr_isEditMode;
        if (vr_isEditMode) {
            vr_toggleEditLogs.textContent = 'Save';
            document.getElementById('vr_logTable').classList.add('edit-mode');
            vr_renderLogsEdit();
        } else {
            vr_toggleEditLogs.textContent = 'Edit';
            document.getElementById('vr_logTable').classList.remove('edit-mode');
            vr_saveLogsFromTable();
            vr_renderLogs();
        }
    });
    function vr_formatDate(iso) {
        const [yyyy, mm, dd] = iso.split('-');
        return `${mm}/${dd}/${yyyy}`;
    }
    function vr_renderLogsEdit() {
        vr_logs = localStorage.getItem('vr_logs') ? JSON.parse(localStorage.getItem('vr_logs')) : [];
        vr_logs.sort((a, b) => {
            let cmp = new Date(a.dateReceived) - new Date(b.dateReceived);
            if (cmp !== 0) return cmp;
            cmp = a.trucker.localeCompare(b.trucker);
            if (cmp !== 0) return cmp;
            cmp = a.plateNo.localeCompare(b.plateNo);
            if (cmp !== 0) return cmp;
            cmp = a.invoice.localeCompare(b.invoice);
            if (cmp !== 0) return cmp;
            cmp = a.storeCode.localeCompare(b.storeCode);
            if (cmp !== 0) return cmp;
            cmp = a.storeName.localeCompare(b.storeName);
            if (cmp !== 0) return cmp;
            cmp = a.boCheckBy.localeCompare(b.boCheckBy);
            if (cmp !== 0) return cmp;
            cmp = a.remarks.localeCompare(b.remarks);
            if (cmp !== 0) return cmp;
            return a.id - b.id;
        });
        const tbody = document.querySelector('#vr_logTable tbody');
        tbody.innerHTML = '';
        vr_logs.forEach(log => {
            const tr = document.createElement('tr');
            tr.dataset.id = log.id;
            const dateTd = document.createElement('td');
            dateTd.innerHTML = `<input type="text" value="${vr_formatDate(log.dateReceived)}">`;
            tr.appendChild(dateTd);
            const truckerTd = document.createElement('td');
            truckerTd.innerHTML = `<input type="text" value="${log.trucker}">`;
            tr.appendChild(truckerTd);
            const plateTd = document.createElement('td');
            plateTd.innerHTML = `<input type="text" value="${log.plateNo}">`;
            tr.appendChild(plateTd);
            const invoiceTd = document.createElement('td');
            invoiceTd.innerHTML = `<input type="text" value="${log.invoice}">`;
            tr.appendChild(invoiceTd);
            const storeCodeTd = document.createElement('td');
            storeCodeTd.innerHTML = `<input type="text" value="${log.storeCode}">`;
            tr.appendChild(storeCodeTd);
            const storeNameTd = document.createElement('td');
            storeNameTd.innerHTML = `<input type="text" value="${log.storeName}">`;
            tr.appendChild(storeNameTd);
            const skuTd = document.createElement('td');
            skuTd.innerHTML = `<input type="text" value="${log.sku}">`;
            tr.appendChild(skuTd);
            const qtyTd = document.createElement('td');
            qtyTd.innerHTML = `<input type="number" value="${log.qty}">`;
            tr.appendChild(qtyTd);
            const boTd = document.createElement('td');
            boTd.innerHTML = `<input type="text" value="${log.boCheckBy}">`;
            tr.appendChild(boTd);
            const remarksTd = document.createElement('td');
            remarksTd.innerHTML = `<input type="text" value="${log.remarks}">`;
            tr.appendChild(remarksTd);
            tbody.appendChild(tr);
        });
    }
    function vr_saveLogsFromTable() {
        const rows = document.querySelectorAll('#vr_logTable tbody tr');
        const newLogs = [];
        rows.forEach(row => {
            const id = parseInt(row.dataset.id);
            const inputs = row.querySelectorAll('input');
            const dateStr = inputs[0].value;
            let dateReceived = '';
            if (dateStr) {
                const parts = dateStr.split('/');
                if (parts.length === 3) {
                    let mm = parts[0].padStart(2, '0');
                    let dd = parts[1].padStart(2, '0');
                    let yyyy = parts[2];
                    if (yyyy.length === 2) yyyy = '20' + yyyy;
                    dateReceived = `${yyyy}-${mm}-${dd}`;
                } else {
                    dateReceived = dateStr;
                }
            }
            const trucker = inputs[1].value;
            const plateNo = inputs[2].value;
            const invoice = inputs[3].value;
            const storeCode = inputs[4].value;
            const storeName = inputs[5].value;
            const sku = inputs[6].value;
            const qty = inputs[7].value;
            const boCheckBy = inputs[8].value;
            const remarks = inputs[9].value;
            if (dateReceived && trucker && plateNo && invoice && storeCode && storeName && sku && qty) {
                newLogs.push({ id, dateReceived, trucker, plateNo, invoice, storeCode, storeName, sku, qty, boCheckBy, remarks });
            } else {
                const original = vr_logs.find(l => l.id === id);
                if (original) {
                    newLogs.push(original);
                }
            }
        });
        vr_logs = newLogs;
        localStorage.setItem('vr_logs', JSON.stringify(vr_logs));
    }
    const vr_toggleEditTruckers = document.getElementById('vr_toggleEditTruckers');
    vr_toggleEditTruckers.addEventListener('click', () => {
        vr_isTruckerEdit = !vr_isTruckerEdit;
        if (vr_isTruckerEdit) {
            vr_toggleEditTruckers.textContent = 'Save';
            document.getElementById('vr_truckerTable').classList.add('edit-mode');
            vr_renderTruckerEdit();
        } else {
            vr_toggleEditTruckers.textContent = 'Edit';
            document.getElementById('vr_truckerTable').classList.remove('edit-mode');
            vr_saveTruckersFromTable();
            vr_renderTruckerData();
        }
    });
    function vr_renderTruckerEdit() {
        vr_truckerData = localStorage.getItem('vr_truckerData') ? JSON.parse(localStorage.getItem('vr_truckerData')) : [];
        const tbody = document.querySelector('#vr_truckerTable tbody');
        tbody.innerHTML = '';
        vr_truckerData.forEach((data, index) => {
            const tr = document.createElement('tr');
            tr.dataset.index = index;
            const plateTd = document.createElement('td');
            plateTd.innerHTML = `<input type="text" value="${data.plateNo}">`;
            tr.appendChild(plateTd);
            const truckerTd = document.createElement('td');
            truckerTd.innerHTML = `<input type="text" value="${data.trucker}">`;
            tr.appendChild(truckerTd);
            tbody.appendChild(tr);
        });
    }
    function vr_saveTruckersFromTable() {
        const rows = document.querySelectorAll('#vr_truckerTable tbody tr');
        const newData = [];
        rows.forEach(row => {
            const inputs = row.querySelectorAll('input');
            const plateNo = inputs[0].value.toUpperCase();
            const trucker = inputs[1].value;
            if (plateNo && trucker) {
                newData.push({plateNo, trucker});
            } else {
                const index = parseInt(row.dataset.index);
                const original = vr_truckerData[index];
                if (original) {
                    newData.push(original);
                }
            }
        });
        vr_truckerData = newData;
        localStorage.setItem('vr_truckerData', JSON.stringify(vr_truckerData));
    }
    const vr_toggleEditStores = document.getElementById('vr_toggleEditStores');
    vr_toggleEditStores.addEventListener('click', () => {
        vr_isStoresEdit = !vr_isStoresEdit;
        if (vr_isStoresEdit) {
            vr_toggleEditStores.textContent = 'Save';
            document.getElementById('vr_storesTable').classList.add('edit-mode');
            vr_renderStoresEdit();
        } else {
            vr_toggleEditStores.textContent = 'Edit';
            document.getElementById('vr_storesTable').classList.remove('edit-mode');
            vr_saveStoresFromTable();
            vr_renderStoresData();
        }
    });
    function vr_renderStoresEdit() {
        vr_storesData = localStorage.getItem('vr_storesData') ? JSON.parse(localStorage.getItem('vr_storesData')) : [];
        const tbody = document.querySelector('#vr_storesTable tbody');
        tbody.innerHTML = '';
        vr_storesData.forEach((data, index) => {
            const tr = document.createElement('tr');
            tr.dataset.index = index;
            const codeTd = document.createElement('td');
            codeTd.innerHTML = `<input type="text" value="${data.storeCode}">`;
            tr.appendChild(codeTd);
            const nameTd = document.createElement('td');
            nameTd.innerHTML = `<input type="text" value="${data.storeName}">`;
            tr.appendChild(nameTd);
            tbody.appendChild(tr);
        });
    }
    function vr_saveStoresFromTable() {
        const rows = document.querySelectorAll('#vr_storesTable tbody tr');
        const newData = [];
        rows.forEach(row => {
            const inputs = row.querySelectorAll('input');
            const storeCode = inputs[0].value.toUpperCase();
            const storeName = inputs[1].value;
            if (storeCode && storeName) {
                newData.push({storeCode, storeName});
            } else {
                const index = parseInt(row.dataset.index);
                const original = vr_storesData[index];
                if (original) {
                    newData.push(original);
                }
            }
        });
        vr_storesData = newData;
        localStorage.setItem('vr_storesData', JSON.stringify(vr_storesData));
    }
    function vr_renderStoresData() {
        vr_storesData = localStorage.getItem('vr_storesData') ? JSON.parse(localStorage.getItem('vr_storesData')) : [];
        const tbody = document.querySelector('#vr_storesTable tbody');
        tbody.innerHTML = '';
        vr_storesData.forEach((data, index) => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${data.storeCode}</td>
                <td>${data.storeName}</td>
            `;
            tbody.appendChild(tr);
        });
    }
    document.getElementById('vr_addStoreData').addEventListener('click', () => {
        vr_addStoreModal.style.display = 'block';
    });
    const vr_addStoreForm = document.getElementById('vr_addStoreForm');
    vr_addStoreForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const code = document.getElementById('vr_addStoreCode').value;
        const name = document.getElementById('vr_addStoreName').value;
        if (!code || !name) {
            return;
        }
        vr_storesData.push({storeCode: code, storeName: name});
        localStorage.setItem('vr_storesData', JSON.stringify(vr_storesData));
        vr_addStoreForm.reset();
        vr_closeModals();
        vr_renderStoresData();
    });
    let vr_currentStoreIndex;
    let vr_originalCode;
    function vr_openEditStoreModal(e) {
        vr_currentStoreIndex = parseInt(e.target.dataset.index);
        const data = vr_storesData[vr_currentStoreIndex];
        vr_originalCode = data.storeCode;
        document.getElementById('vr_editStoreCode').value = data.storeCode;
        document.getElementById('vr_editStoreName').value = data.storeName;
        vr_editStoreModal.style.display = 'block';
    }
    const vr_editStoreForm = document.getElementById('vr_editStoreForm');
    vr_editStoreForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const newCode = document.getElementById('vr_editStoreCode').value;
        const newName = document.getElementById('vr_editStoreName').value;
        if (!newCode || !newName) {
            return;
        }
        vr_storesData[vr_currentStoreIndex].storeCode = newCode;
        vr_storesData[vr_currentStoreIndex].storeName = newName;
        localStorage.setItem('vr_storesData', JSON.stringify(vr_storesData));
        vr_closeModals();
        vr_renderStoresData();
    });
    function vr_openRemoveStoreModal(e) {
        vr_currentStoreIndex = parseInt(e.target.dataset.index);
        vr_removeStoreModal.style.display = 'block';
    }
    document.getElementById('vr_cancelRemoveStore').addEventListener('click', vr_closeModals);
    document.getElementById('vr_confirmRemoveStore').addEventListener('click', () => {
        vr_storesData.splice(vr_currentStoreIndex, 1);
        localStorage.setItem('vr_storesData', JSON.stringify(vr_storesData));
        vr_closeModals();
        vr_renderStoresData();
    });
    document.getElementById('vr_clearStoreData').addEventListener('click', () => {
        vr_clearStoreModal.style.display = 'block';
    });
    document.getElementById('vr_cancelClearStore').addEventListener('click', vr_closeModals);
    document.getElementById('vr_confirmClearStore').addEventListener('click', () => {
        vr_storesData = [];
        localStorage.setItem('vr_storesData', JSON.stringify(vr_storesData));
        vr_closeModals();
        vr_renderStoresData();
    });
    document.getElementById('vr_addMultipleStoreData').addEventListener('click', () => {
        vr_addMultipleStoreModal.style.display = 'block';
        document.querySelector('#vr_multipleStoreTable tbody').innerHTML = '';
    });
    const vr_addMultipleStoreRow = document.getElementById('vr_addMultipleStoreRow');
    vr_addMultipleStoreRow.addEventListener('click', vr_addRowToMultipleStore);
    function vr_addRowToMultipleStore() {
        const tbody = document.querySelector('#vr_multipleStoreTable tbody');
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><input type="number" class="multi-store-code" placeholder="Store Code" autocomplete="off"></td>
            <td><input type="text" class="multi-store-name" placeholder="Store Name" autocomplete="off"></td>
        `;
        tbody.appendChild(tr);
    }
    const vr_pasteMultipleStoreData = document.getElementById('vr_pasteMultipleStoreData');
    vr_pasteMultipleStoreData.addEventListener('click', async () => {
        try {
            const text = await navigator.clipboard.readText();
            const lines = text.trim().split('\n');
            lines.forEach(line => {
                const parts = line.split(/[\t,]/);
                if (parts.length >= 2) {
                    const code = parts[0].trim();
                    let name = parts.slice(1).join(',').trim();
                    if (code && name) {
                        vr_addRowToMultipleStore();
                        const rows = document.querySelectorAll('#vr_multipleStoreTable tbody tr');
                        const lastRow = rows[rows.length - 1];
                        lastRow.querySelector('.multi-store-code').value = code;
                        lastRow.querySelector('.multi-store-name').value = name;
                    }
                }
            });
        } catch (err) {
            alert('Failed to read clipboard. Please paste manually.');
        }
    });
    const vr_saveMultipleStores = document.getElementById('vr_saveMultipleStores');
    vr_saveMultipleStores.addEventListener('click', () => {
        const rows = document.querySelectorAll('#vr_multipleStoreTable tbody tr');
        let newData = [];
        let valid = true;
        let codes = vr_storesData.map(d => d.storeCode);
        rows.forEach(row => {
            const code = row.querySelector('.multi-store-code').value.trim();
            const name = row.querySelector('.multi-store-name').value.trim();
            if (code && name) {
                newData.push({storeCode: code, storeName: name});
            }
        });
        if (!valid) return;
        if (newData.length > 0) {
            vr_storesData = [...vr_storesData, ...newData];
            localStorage.setItem('vr_storesData', JSON.stringify(vr_storesData));
            vr_renderStoresData();
        }
        vr_closeModals();
    });
    vr_storeCode.addEventListener('input', () => vr_lookupStore(vr_storeCode.value));
    vr_editStoreCode.addEventListener('input', () => vr_lookupStore(vr_editStoreCode.value, true));
    function vr_lookupStore(code, isEdit = false) {
        const found = vr_storesData.find(d => d.storeCode === code);
        const storeNameId = isEdit ? 'vr_editStoreName' : 'vr_storeName';
        if (found && code) {
            document.getElementById(storeNameId).value = found.storeName;
        } else {
            document.getElementById(storeNameId).value = '';
        }
    }
    function vr_updateStoresData(code, name) {
        if (!code || !name) return;
        const foundIndex = vr_storesData.findIndex(d => d.storeCode === code);
        if (foundIndex === -1) {
            vr_storesData.push({storeCode: code, storeName: name});
        } else {
            vr_storesData[foundIndex].storeName = name;
        }
        localStorage.setItem('vr_storesData', JSON.stringify(vr_storesData));
    }
    // TR System JS
    let tr_logs = localStorage.getItem('tr_logs') ? JSON.parse(localStorage.getItem('tr_logs')) : [];
    let tr_truckerData = localStorage.getItem('tr_truckerData') ? JSON.parse(localStorage.getItem('tr_truckerData')) : [];
    let tr_isEditMode = false;
    let tr_isTruckerEdit = false;
    window.addEventListener('storage', (event) => {
        if (event.key === 'tr_logs') {
            tr_logs = event.newValue ? JSON.parse(event.newValue) : [];
            if (document.getElementById('tr_viewModal').style.display === 'block') {
                tr_renderLogs();
            }
        } else if (event.key === 'tr_truckerData') {
            tr_truckerData = event.newValue ? JSON.parse(event.newValue) : [];
            if (document.getElementById('tr_truckerSection').style.display === 'block') {
                tr_renderTruckerData();
            }
        }
    });
    const tr_setCurrentDate = () => {
        const now = new Date().toLocaleString('en-US', { timeZone: 'Asia/Manila' });
        const date = new Date(now);
        const yyyy = date.getFullYear();
        const mm = String(date.getMonth() + 1).padStart(2, '0');
        const dd = String(date.getDate()).padStart(2, '0');
        document.getElementById('tr_dateReceived').value = `${yyyy}-${mm}-${dd}`;
    };
    tr_setCurrentDate();
    const tr_setCurrentTimeFunc = () => {
        const now = new Date().toLocaleString('en-US', { timeZone: 'Asia/Manila' });
        const date = new Date(now);
        let hour = date.getHours() % 12;
        if (hour === 0) hour = 12;
        document.getElementById('tr_hour').value = String(hour).padStart(2, '0');
        document.getElementById('tr_minute').value = String(date.getMinutes()).padStart(2, '0');
        document.getElementById('tr_ampm').value = date.getHours() < 12 ? 'AM' : 'PM';
    };
    tr_setCurrentTimeFunc();
    const tr_addTab = document.getElementById('tr_addTab');
    const tr_viewTab = document.getElementById('tr_viewTab');
    const tr_truckerTab = document.getElementById('tr_truckerTab');
    const tr_addModal = document.getElementById('tr_addModal');
    const tr_viewModal = document.getElementById('tr_viewModal');
    const tr_truckerSection = document.getElementById('tr_truckerSection');
    function tr_switchTab(tab) {
        if (tr_isEditMode) {
            tr_saveLogsFromTable();
            tr_toggleEditLogs.textContent = 'Edit';
            document.getElementById('tr_logTable').classList.remove('edit-mode');
            tr_isEditMode = false;
            tr_renderLogs();
        }
        if (tr_isTruckerEdit) {
            tr_saveTruckersFromTable();
            tr_toggleEditTruckers.textContent = 'Edit';
            document.getElementById('tr_truckerTable').classList.remove('edit-mode');
            tr_isTruckerEdit = false;
            tr_renderTruckerData();
        }
        tr_addTab.classList.remove('active');
        tr_viewTab.classList.remove('active');
        tr_truckerTab.classList.remove('active');
        tr_addModal.style.display = 'none';
        tr_viewModal.style.display = 'none';
        tr_truckerSection.style.display = 'none';
        if (tab === 'add') {
            tr_addTab.classList.add('active');
            tr_addModal.style.display = 'block';
        } else if (tab === 'view') {
            tr_viewTab.classList.add('active');
            tr_viewModal.style.display = 'block';
            tr_renderLogs();
        } else if (tab === 'trucker') {
            tr_truckerTab.classList.add('active');
            tr_truckerSection.style.display = 'block';
            tr_renderTruckerData();
        }
        localStorage.setItem('tr_currentTab', tab);
    }
    tr_addTab.addEventListener('click', () => tr_switchTab('add'));
    tr_viewTab.addEventListener('click', () => tr_switchTab('view'));
    tr_truckerTab.addEventListener('click', () => tr_switchTab('trucker'));
    const tr_currentTab = localStorage.getItem('tr_currentTab') || 'add';
    tr_switchTab(tr_currentTab);
    const tr_truckerSelect = document.getElementById('tr_truckerSelect');
    const tr_truckerOther = document.getElementById('tr_truckerOther');
    tr_truckerSelect.addEventListener('change', () => {
        tr_truckerOther.style.display = tr_truckerSelect.value === 'Others' ? 'block' : 'none';
    });
    const tr_boCheckBySelect = document.getElementById('tr_BoCheckBySelect');
    const tr_boOther = document.getElementById('tr_BoOther');
    tr_boCheckBySelect.addEventListener('change', () => {
        tr_boOther.style.display = tr_boCheckBySelect.value === 'Others' ? 'block' : 'none';
    });
    const tr_editTruckerSelect = document.getElementById('tr_editTruckerSelect');
    const tr_editTruckerOther = document.getElementById('tr_editTruckerOther');
    tr_editTruckerSelect.addEventListener('change', () => {
        tr_editTruckerOther.style.display = tr_editTruckerSelect.value === 'Others' ? 'block' : 'none';
    });
    const tr_editBoCheckBySelect = document.getElementById('tr_editBoCheckBySelect');
    const tr_editBoOther = document.getElementById('tr_editBoOther');
    tr_editBoCheckBySelect.addEventListener('change', () => {
        tr_editBoOther.style.display = tr_editBoCheckBySelect.value === 'Others' ? 'block' : 'none';
    });
    const tr_addTruckerTruckerSelect = document.getElementById('tr_addTruckerTruckerSelect');
    const tr_addTruckerTruckerOther = document.getElementById('tr_addTruckerTruckerOther');
    tr_addTruckerTruckerSelect.addEventListener('change', () => {
        tr_addTruckerTruckerOther.style.display = tr_addTruckerTruckerSelect.value === 'Others' ? 'block' : 'none';
    });
    const tr_editTruckerTruckerSelect = document.getElementById('tr_editTruckerTruckerSelect');
    const tr_editTruckerTruckerOther = document.getElementById('tr_editTruckerTruckerOther');
    tr_editTruckerTruckerSelect.addEventListener('change', () => {
        tr_editTruckerTruckerOther.style.display = tr_editTruckerTruckerSelect.value === 'Others' ? 'block' : 'none';
    });
    const tr_setCurrentTime = document.getElementById('tr_setCurrentTime');
    tr_setCurrentTime.addEventListener('click', tr_setCurrentTimeFunc);
    const tr_plateNo = document.getElementById('tr_plateNo');
    const tr_cluster = document.getElementById('tr_cluster');
    const tr_editPlateNo = document.getElementById('tr_editPlateNo');
    const tr_editCluster = document.getElementById('tr_editCluster');
    const tr_addTruckerPlate = document.getElementById('tr_addTruckerPlate');
    const tr_editTruckerPlate = document.getElementById('tr_editTruckerPlate');
    [tr_plateNo, tr_cluster, tr_editPlateNo, tr_editCluster, tr_addTruckerPlate, tr_editTruckerPlate].forEach(input => {
        input.addEventListener('input', () => {
            input.value = input.value.toUpperCase();
        });
    });
    tr_plateNo.addEventListener('input', () => tr_lookupTrucker(tr_plateNo.value, tr_truckerSelect, tr_truckerOther, document.getElementById('tr_truckerInput')));
    tr_editPlateNo.addEventListener('input', () => tr_lookupTrucker(tr_editPlateNo.value, tr_editTruckerSelect, tr_editTruckerOther, document.getElementById('tr_editTruckerInput')));
    function tr_lookupTrucker(plate, select, otherDiv, otherInput) {
        const found = tr_truckerData.find(d => d.plateNo === plate);
        if (found && plate) {
            if (['DREAM', 'LLEYTON', 'PCL', 'FAST'].includes(found.trucker)) {
                select.value = found.trucker;
                otherDiv.style.display = 'none';
            } else {
                select.value = 'Others';
                otherDiv.style.display = 'block';
                otherInput.value = found.trucker;
            }
        } else {
            select.value = '';
            otherDiv.style.display = 'none';
            otherInput.value = '';
        }
    }
    const tr_logForm = document.getElementById('tr_logForm');
    tr_logForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const entry = tr_getEntryData(false);
        if (!entry) return;
        tr_logs.push({id: Date.now(), ...entry});
        localStorage.setItem('tr_logs', JSON.stringify(tr_logs));
        tr_updateTruckerData(entry.plateNo, entry.trucker);
        tr_logForm.reset();
        tr_truckerOther.style.display = 'none';
        tr_boOther.style.display = 'none';
        tr_setCurrentDate();
        tr_setCurrentTimeFunc();
        tr_switchTab('view');
    });
    function tr_getEntryData(isEdit) {
        let dateReceived, hour, minute, ampm, truckerSel, truckerInput, trucker, plateNo, cluster, crates, bo, boCheckBySel, boInput, boCheckBy, remarks;
        if (isEdit) {
            dateReceived = document.getElementById('tr_editDateReceived').value;
            hour = document.getElementById('tr_editHour').value;
            minute = document.getElementById('tr_editMinute').value;
            ampm = document.getElementById('tr_editAmpm').value;
            truckerSel = document.getElementById('tr_editTruckerSelect').value;
            truckerInput = document.getElementById('tr_editTruckerInput');
            plateNo = document.getElementById('tr_editPlateNo').value;
            cluster = document.getElementById('tr_editCluster').value;
            crates = document.getElementById('tr_editCrates').value;
            bo = document.getElementById('tr_editBo').value;
            boCheckBySel = document.getElementById('tr_editBoCheckBySelect').value;
            boInput = document.getElementById('tr_editBoInput');
            remarks = document.getElementById('tr_editRemarks').value;
        } else {
            dateReceived = document.getElementById('tr_dateReceived').value;
            hour = document.getElementById('tr_hour').value;
            minute = document.getElementById('tr_minute').value;
            ampm = document.getElementById('tr_ampm').value;
            truckerSel = document.getElementById('tr_truckerSelect').value;
            truckerInput = document.getElementById('tr_truckerInput');
            plateNo = document.getElementById('tr_plateNo').value;
            cluster = document.getElementById('tr_cluster').value;
            crates = document.getElementById('tr_crates').value;
            bo = document.getElementById('tr_bo').value;
            boCheckBySel = document.getElementById('tr_BoCheckBySelect').value;
            boInput = document.getElementById('tr_BoInput');
            remarks = document.getElementById('tr_remarks').value;
        }
        trucker = truckerSel === 'Others' ? (truckerInput ? truckerInput.value : '') : truckerSel;
        boCheckBy = boCheckBySel === 'Others' ? (boInput ? boInput.value : '') : boCheckBySel;
        if (!dateReceived || !hour || !minute || !ampm || !trucker || !plateNo || !cluster || !crates || !bo) {
            return null;
        }
        const arrivalTime = `${hour}:${minute} ${ampm}`;
        return {dateReceived, arrivalTime, trucker, plateNo, cluster, crates, bo, boCheckBy: boCheckBy || '', remarks};
    }
    function tr_updateTruckerData(plate, trucker) {
        if (!plate || !trucker) return;
        const foundIndex = tr_truckerData.findIndex(d => d.plateNo === plate);
        if (foundIndex === -1) {
            tr_truckerData.push({plateNo: plate, trucker});
        } else {
            tr_truckerData[foundIndex].trucker = trucker;
        }
        localStorage.setItem('tr_truckerData', JSON.stringify(tr_truckerData));
    }
    function tr_renderLogs() {
        tr_logs = localStorage.getItem('tr_logs') ? JSON.parse(localStorage.getItem('tr_logs')) : [];
        const tbody = document.querySelector('#tr_logTable tbody');
        tbody.innerHTML = '';
        tr_logs.forEach(log => {
            const [yyyy, mm, dd] = log.dateReceived.split('-');
            const formattedDate = `${mm}/${dd}/${yyyy}`;
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${formattedDate}</td>
                <td>${log.arrivalTime}</td>
                <td>${log.trucker}</td>
                <td>${log.plateNo}</td>
                <td>${log.cluster}</td>
                <td>${log.crates}</td>
                <td>${log.bo}</td>
                <td>${log.boCheckBy}</td>
                <td>${log.remarks}</td>
                <td>
                    <button class="action-btn edit" data-id="${log.id}">Edit</button>
                    <button class="action-btn remove" data-id="${log.id}">Remove</button>
                </td>
            `;
            tbody.appendChild(tr);
        });
        tbody.querySelectorAll('.edit').forEach(btn => btn.addEventListener('click', tr_openEditModal));
        tbody.querySelectorAll('.remove').forEach(btn => btn.addEventListener('click', tr_openRemoveModal));
    }
    const tr_editModal = document.getElementById('tr_editModal');
    const tr_removeModal = document.getElementById('tr_removeModal');
    const tr_clearAllModal = document.getElementById('tr_clearAllModal');
    const tr_addTruckerModal = document.getElementById('tr_addTruckerModal');
    const tr_editTruckerModal = document.getElementById('tr_editTruckerModal');
    const tr_removeTruckerModal = document.getElementById('tr_removeTruckerModal');
    const tr_clearTruckerModal = document.getElementById('tr_clearTruckerModal');
    const tr_addMultipleTruckerModal = document.getElementById('tr_addMultipleTruckerModal');
    const tr_closeSpans = document.querySelectorAll('.close');
    tr_closeSpans.forEach(span => span.addEventListener('click', tr_closeModals));
    function tr_closeModals() {
        tr_editModal.style.display = 'none';
        tr_removeModal.style.display = 'none';
        tr_clearAllModal.style.display = 'none';
        tr_addTruckerModal.style.display = 'none';
        tr_editTruckerModal.style.display = 'none';
        tr_removeTruckerModal.style.display = 'none';
        tr_clearTruckerModal.style.display = 'none';
        tr_addMultipleTruckerModal.style.display = 'none';
    }
    window.addEventListener('click', (e) => {
        if ([tr_editModal, tr_removeModal, tr_clearAllModal, tr_addTruckerModal, tr_editTruckerModal, tr_removeTruckerModal, tr_clearTruckerModal, tr_addMultipleTruckerModal].includes(e.target)) {
            tr_closeModals();
        }
    });
    let tr_currentLogId;
    function tr_openEditModal(e) {
        tr_currentLogId = parseInt(e.target.dataset.id);
        const log = tr_logs.find(l => l.id === tr_currentLogId);
        document.getElementById('tr_editDateReceived').value = log.dateReceived;
        const [time, ampm] = log.arrivalTime.split(' ');
        const [hour, minute] = time.split(':');
        document.getElementById('tr_editHour').value = hour;
        document.getElementById('tr_editMinute').value = minute;
        document.getElementById('tr_editAmpm').value = ampm;
        if (['DREAM', 'LLEYTON', 'PCL', 'FAST'].includes(log.trucker)) {
            tr_editTruckerSelect.value = log.trucker;
            tr_editTruckerOther.style.display = 'none';
        } else {
            tr_editTruckerSelect.value = 'Others';
            tr_editTruckerOther.style.display = 'block';
            document.getElementById('tr_editTruckerInput').value = log.trucker;
        }
        document.getElementById('tr_editPlateNo').value = log.plateNo;
        document.getElementById('tr_editCluster').value = log.cluster;
        document.getElementById('tr_editCrates').value = log.crates;
        document.getElementById('tr_editBo').value = log.bo;
        if (['C.Datingaling', 'A. Gonzales', 'C. Factor'].includes(log.boCheckBy)) {
            tr_editBoCheckBySelect.value = log.boCheckBy;
            tr_editBoOther.style.display = 'none';
        } else if (log.boCheckBy) {
            tr_editBoCheckBySelect.value = 'Others';
            tr_editBoOther.style.display = 'block';
            document.getElementById('tr_editBoInput').value = log.boCheckBy;
        } else {
            tr_editBoCheckBySelect.value = '';
            tr_editBoOther.style.display = 'none';
        }
        document.getElementById('tr_editRemarks').value = log.remarks;
        tr_editModal.style.display = 'block';
    }
    const tr_editForm = document.getElementById('tr_editForm');
    tr_editForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const entry = tr_getEntryData(true);
        if (!entry) return;
        const index = tr_logs.findIndex(l => l.id === tr_currentLogId);
        tr_logs[index] = {id: tr_currentLogId, ...entry};
        localStorage.setItem('tr_logs', JSON.stringify(tr_logs));
        tr_updateTruckerData(entry.plateNo, entry.trucker);
        tr_closeModals();
        tr_renderLogs();
    });
    let tr_currentRemoveId;
    function tr_openRemoveModal(e) {
        tr_currentRemoveId = parseInt(e.target.dataset.id);
        tr_removeModal.style.display = 'block';
    }
    document.getElementById('tr_cancelRemove').addEventListener('click', tr_closeModals);
    document.getElementById('tr_confirmRemove').addEventListener('click', () => {
        tr_logs = tr_logs.filter(l => l.id !== tr_currentRemoveId);
        localStorage.setItem('tr_logs', JSON.stringify(tr_logs));
        tr_closeModals();
        tr_renderLogs();
    });
    document.getElementById('tr_clearAllData').addEventListener('click', () => {
        tr_clearAllModal.style.display = 'block';
    });
    document.getElementById('tr_cancelClearAll').addEventListener('click', tr_closeModals);
    document.getElementById('tr_confirmClearAll').addEventListener('click', () => {
        tr_logs = [];
        localStorage.setItem('tr_logs', JSON.stringify(tr_logs));
        tr_closeModals();
        tr_renderLogs();
    });
    const tr_searchInput = document.getElementById('tr_searchInput');
    tr_searchInput.addEventListener('input', () => {
        const term = tr_searchInput.value.toLowerCase();
        const rows = document.querySelectorAll('#tr_logTable tbody tr');
        rows.forEach(row => {
            const text = Array.from(row.querySelectorAll('td')).slice(0, -1).map(td => td.textContent.toLowerCase()).join(' ');
            row.style.display = text.includes(term) ? '' : 'none';
        });
    });
    const tr_ths = document.querySelectorAll('#tr_logTable th[data-sort]');
    tr_ths.forEach(th => {
        th.addEventListener('click', () => {
            const key = th.dataset.sort;
            const asc = th.classList.toggle('asc');
            th.classList.toggle('desc', !asc);
            tr_ths.forEach(other => { if (other !== th) other.classList.remove('asc', 'desc'); });
            tr_logs.sort((a, b) => {
                let va = a[key], vb = b[key];
                if (key === 'dateReceived') {
                    va = new Date(va);
                    vb = new Date(vb);
                }
                if (key === 'crates' || key === 'bo') { va = parseInt(va); vb = parseInt(vb); }
                return asc ? (va > vb ? 1 : -1) : (va < vb ? 1 : -1);
            });
            tr_renderLogs();
        });
    });
    document.getElementById('tr_exportExcel').addEventListener('click', () => {
        const wb = XLSX.utils.book_new();
        const ws_data = [["Date Received", "Arrival Time", "Trucker", "Plate No.", "Cluster", "Crates", "BO", "BO Checked By", "Remarks"]];
        const sortedLogs = [...tr_logs].sort((a, b) => new Date(a.dateReceived) - new Date(b.dateReceived));
        sortedLogs.forEach(log => {
            const [yyyy, mm, dd] = log.dateReceived.split('-');
            const formattedDate = `${mm}/${dd}/${yyyy}`;
            ws_data.push([formattedDate, log.arrivalTime, log.trucker, log.plateNo, log.cluster, parseInt(log.crates), parseInt(log.bo), log.boCheckBy, log.remarks]);
        });
        const ws = XLSX.utils.aoa_to_sheet(ws_data);
        XLSX.utils.book_append_sheet(wb, ws, "Logs");
        const now = new Date().toLocaleString('en-US', { timeZone: 'Asia/Manila' });
        const date = new Date(now);
        const formattedDate = date.toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: '2-digit' });
        const formattedTime = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
        const fileName = `TRUCK RET - ${formattedDate} - ${formattedTime}.xlsx`;
        XLSX.writeFile(wb, fileName);
    });
    function tr_renderTruckerData() {
        tr_truckerData = localStorage.getItem('tr_truckerData') ? JSON.parse(localStorage.getItem('tr_truckerData')) : [];
        const tbody = document.querySelector('#tr_truckerTable tbody');
        tbody.innerHTML = '';
        tr_truckerData.forEach((data, index) => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${data.plateNo}</td>
                <td>${data.trucker}</td>
                <td>
                    <button class="action-btn edit" data-index="${index}">Edit</button>
                    <button class="action-btn remove" data-index="${index}">Remove</button>
                </td>
            `;
            tbody.appendChild(tr);
        });
        tbody.querySelectorAll('.edit').forEach(btn => btn.addEventListener('click', tr_openEditTruckerModal));
        tbody.querySelectorAll('.remove').forEach(btn => btn.addEventListener('click', tr_openRemoveTruckerModal));
    }
    document.getElementById('tr_addTruckerData').addEventListener('click', () => {
        tr_addTruckerModal.style.display = 'block';
    });
    const tr_addTruckerForm = document.getElementById('tr_addTruckerForm');
    tr_addTruckerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const plate = document.getElementById('tr_addTruckerPlate').value;
        const sel = document.getElementById('tr_addTruckerTruckerSelect').value;
        const truckerInput = document.getElementById('tr_addTruckerTruckerInput');
        const trucker = sel === 'Others' ? (truckerInput ? truckerInput.value : '') : sel;
        if (!plate || !trucker) {
            return;
        }
        tr_truckerData.push({plateNo: plate, trucker});
        localStorage.setItem('tr_truckerData', JSON.stringify(tr_truckerData));
        tr_addTruckerForm.reset();
        tr_addTruckerTruckerOther.style.display = 'none';
        tr_closeModals();
        tr_renderTruckerData();
    });
    let tr_currentTruckerIndex;
    let tr_originalPlate;
    function tr_openEditTruckerModal(e) {
        tr_currentTruckerIndex = parseInt(e.target.dataset.index);
        const data = tr_truckerData[tr_currentTruckerIndex];
        tr_originalPlate = data.plateNo;
        document.getElementById('tr_editTruckerPlate').value = data.plateNo;
        if (['DREAM', 'LLEYTON', 'PCL', 'FAST'].includes(data.trucker)) {
            tr_editTruckerTruckerSelect.value = data.trucker;
            tr_editTruckerTruckerOther.style.display = 'none';
        } else {
            tr_editTruckerTruckerSelect.value = 'Others';
            tr_editTruckerTruckerOther.style.display = 'block';
            document.getElementById('tr_editTruckerTruckerInput').value = data.trucker;
        }
        tr_editTruckerModal.style.display = 'block';
    }
    const tr_editTruckerForm = document.getElementById('tr_editTruckerForm');
    tr_editTruckerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const newPlate = document.getElementById('tr_editTruckerPlate').value;
        const sel = tr_editTruckerTruckerSelect.value;
        const truckerInput = document.getElementById('tr_editTruckerTruckerInput');
        const trucker = sel === 'Others' ? (truckerInput ? truckerInput.value : '') : sel;
        if (!newPlate || !trucker) {
            return;
        }
        tr_truckerData[tr_currentTruckerIndex].plateNo = newPlate;
        tr_truckerData[tr_currentTruckerIndex].trucker = trucker;
        localStorage.setItem('tr_truckerData', JSON.stringify(tr_truckerData));
        tr_closeModals();
        tr_renderTruckerData();
    });
    function tr_openRemoveTruckerModal(e) {
        tr_currentTruckerIndex = parseInt(e.target.dataset.index);
        tr_removeTruckerModal.style.display = 'block';
    }
    document.getElementById('tr_cancelRemoveTrucker').addEventListener('click', tr_closeModals);
    document.getElementById('tr_confirmRemoveTrucker').addEventListener('click', () => {
        tr_truckerData.splice(tr_currentTruckerIndex, 1);
        localStorage.setItem('tr_truckerData', JSON.stringify(tr_truckerData));
        tr_closeModals();
        tr_renderTruckerData();
    });
    document.getElementById('tr_clearTruckerData').addEventListener('click', () => {
        tr_clearTruckerModal.style.display = 'block';
    });
    document.getElementById('tr_cancelClearTrucker').addEventListener('click', tr_closeModals);
    document.getElementById('tr_confirmClearTrucker').addEventListener('click', () => {
        tr_truckerData = [];
        localStorage.setItem('tr_truckerData', JSON.stringify(tr_truckerData));
        tr_closeModals();
        tr_renderTruckerData();
    });
    document.getElementById('tr_addMultipleTruckerData').addEventListener('click', () => {
        tr_addMultipleTruckerModal.style.display = 'block';
        document.querySelector('#tr_multipleTruckerTable tbody').innerHTML = '';
    });
    const tr_addMultipleRow = document.getElementById('tr_addMultipleRow');
    tr_addMultipleRow.addEventListener('click', tr_addRowToMultiple);
    function tr_addRowToMultiple() {
        const tbody = document.querySelector('#tr_multipleTruckerTable tbody');
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><input type="text" class="multi-plate" placeholder="Plate No." autocomplete="off"></td>
            <td>
                <select class="multi-trucker-select">
                    <option value="">Select Trucker</option>
                    <option value="DREAM">DREAM</option>
                    <option value="LLEYTON">LLEYTON</option>
                    <option value="PCL">PCL</option>
                    <option value="FAST">FAST</option>
                    <option value="Others">Others</option>
                </select>
                <div class="multi-trucker-other" style="display:none; margin-top:5px;">
                    <input type="text" class="multi-trucker-input" placeholder="Specify Other">
                </div>
            </td>
        `;
        tbody.appendChild(tr);
        const select = tr.querySelector('.multi-trucker-select');
        const otherDiv = tr.querySelector('.multi-trucker-other');
        select.addEventListener('change', () => {
            otherDiv.style.display = select.value === 'Others' ? 'block' : 'none';
        });
        tr.querySelector('.multi-plate').addEventListener('input', (e) => {
            e.target.value = e.target.value.toUpperCase();
        });
    }
    const tr_pasteMultipleData = document.getElementById('tr_pasteMultipleData');
    tr_pasteMultipleData.addEventListener('click', async () => {
        try {
            const text = await navigator.clipboard.readText();
            const lines = text.trim().split('\n');
            lines.forEach(line => {
                const parts = line.split(/[\t,]/);
                if (parts.length >= 2) {
                    const plate = parts[0].trim().toUpperCase();
                    let trucker = parts.slice(1).join(',').trim();
                    if (plate && trucker) {
                        tr_addRowToMultiple();
                        const rows = document.querySelectorAll('#tr_multipleTruckerTable tbody tr');
                        const lastRow = rows[rows.length - 1];
                        lastRow.querySelector('.multi-plate').value = plate;
                        const select = lastRow.querySelector('.multi-trucker-select');
                        const otherDiv = lastRow.querySelector('.multi-trucker-other');
                        const otherInput = lastRow.querySelector('.multi-trucker-input');
                        const truckerUpper = trucker.toUpperCase();
                        if (['DREAM', 'LLEYTON', 'PCL', 'FAST'].includes(truckerUpper)) {
                            select.value = truckerUpper;
                        } else {
                            select.value = 'Others';
                            otherDiv.style.display = 'block';
                            otherInput.value = trucker;
                        }
                    }
                }
            });
        } catch (err) {
            alert('Failed to read clipboard. Please paste manually.');
        }
    });
    const tr_saveMultipleTruckers = document.getElementById('tr_saveMultipleTruckers');
    tr_saveMultipleTruckers.addEventListener('click', () => {
        const rows = document.querySelectorAll('#tr_multipleTruckerTable tbody tr');
        let newData = [];
        let plates = tr_truckerData.map(d => d.plateNo);
        rows.forEach(row => {
            const plate = row.querySelector('.multi-plate').value.trim();
            const sel = row.querySelector('.multi-trucker-select').value;
            const input = row.querySelector('.multi-trucker-input');
            const trucker = sel === 'Others' ? (input ? input.value.trim() : '') : sel;
            if (plate && trucker) {
                if (!plates.includes(plate) && !newData.some(d => d.plateNo === plate)) {
                    newData.push({plateNo: plate, trucker});
                }
            }
        });
        if (newData.length > 0) {
            tr_truckerData = [...tr_truckerData, ...newData];
            localStorage.setItem('tr_truckerData', JSON.stringify(tr_truckerData));
            tr_renderTruckerData();
        }
        tr_closeModals();
    });
});