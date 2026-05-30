import { state } from './state.js';
import { FEAT_TYPES, TOOL_CATS } from './config.js';
import { refreshMatSelect, renderMatBar, renderMaterials, renderToolTabs, renderTools, renderList, renderResults, renderHistory } from './render.js';
import { exportExcel } from './excel.js';

// ========== 页面切换 ==========
function switchPage(pageName) {
    document.querySelectorAll('.page').forEach(el => el.classList.remove('active'));
    document.querySelectorAll('.nav-btn').forEach(el => el.classList.remove('active'));
    document.getElementById('page-' + pageName).classList.add('active');
    document.querySelector(`.nav-btn[data-page="${pageName}"]`).classList.add('active');

    if (pageName === 'history') renderHistory();
    if (pageName === 'tools') { renderToolTabs(); renderTools(); }
    if (pageName === 'materials') renderMaterials();
}

// ========== 特征编辑器 ==========
function loadEditor(i) {
    state.editIdx = i;
    const f = state.features[i];
    document.getElementById('editor').classList.remove('hidden');
    document.getElementById('emptyEd').classList.add('hidden');
    document.getElementById('edTitle').innerText = `#${i + 1} ${FEAT_TYPES[f.type].name}`;
    document.getElementById('fType').value = f.type;
    document.getElementById('fStage').value = f.stage;
    document.getElementById('fQty').value = f.qty;
    state.currentMillMode = f.mode || 'dim';
    renderDynParams();
    setTimeout(() => {
        const inps = document.getElementById('dynP').querySelectorAll('input');
        inps.forEach((inp, idx) => {
            if (f.data[idx] !== undefined) inp.value = f.data[idx];
        });
    }, 0);
    renderList();
}

function renderDynParams() {
    const type = document.getElementById('fType').value;
    const ft = FEAT_TYPES[type];
    const isMill = ft.millType;

    document.getElementById('millModeWrap').classList.toggle('hidden', !isMill);
    document.getElementById('modeDim').classList.toggle('active', state.currentMillMode === 'dim');
    document.getElementById('modeArea').classList.toggle('active', state.currentMillMode === 'area');

    let html = '';
    if (isMill && state.currentMillMode === 'area') {
        html += `<div class="fg"><label class="fl">加工面积 (mm²)</label><input type="number" class="fc dyn-input" data-param="0" value="1000"></div>`;
        html += `<div class="fg"><label class="fl">深度/高度 (mm)</label><input type="number" class="fc dyn-input" data-param="1" value="10"></div>`;
    } else {
        ft.params.forEach((label, idx) => {
            let defVal = 10;
            if (label.includes('螺距')) defVal = 1.0;
            else if (label.includes('螺纹')) defVal = 'M6';
            else if (label.includes('周长')) defVal = 200;
            const inputType = label.includes('螺纹') ? 'text' : 'number';
            html += `<div class="fg"><label class="fl">${label}</label><input type="${inputType}" class="fc dyn-input" data-param="${idx}" value="${defVal}"></div>`;
        });
    }
    document.getElementById('dynP').innerHTML = html;

    // 绑定动态输入事件
    document.querySelectorAll('.dyn-input').forEach(inp => {
        inp.addEventListener('input', () => {
            if (state.editIdx >= 0 && state.features[state.editIdx]) {
                const idx = parseInt(inp.dataset.param);
                const val = inp.value;
                state.features[state.editIdx].data[idx] = isNaN(val) ? val : parseFloat(val);
                renderResults();
            }
        });
    });
}

function setMillMode(mode) {
    state.currentMillMode = mode;
    const f = state.features[state.editIdx];
    if (f && FEAT_TYPES[f.type].millType) {
        if (mode === 'area' && f.data[0] && f.data[1]) {
            const area = (parseFloat(f.data[0]) || 0) * (parseFloat(f.data[1]) || 0);
            f.data = { 0: area, 1: f.data[2] || 10 };
        } else if (mode === 'dim' && f.data[0]) {
            const side = Math.sqrt(parseFloat(f.data[0]) || 100);
            f.data = { 0: Math.round(side * 10) / 10, 1: Math.round(side * 10) / 10, 2: f.data[1] || 10 };
        }
        f.mode = mode;
        renderDynParams();
        setTimeout(() => {
            const inps = document.getElementById('dynP').querySelectorAll('input');
            inps.forEach((inp, idx) => {
                if (f.data[idx] !== undefined) inp.value = f.data[idx];
            });
        }, 0);
        renderResults();
    }
}

function syncBlank() {
    const l = parseFloat(document.getElementById('pL').value) || 0;
    const w = parseFloat(document.getElementById('pW').value) || 0;
    const h = parseFloat(document.getElementById('pH').value) || 0;
    document.getElementById('bL').value = l + 10;
    document.getElementById('bW').value = w + 10;
    document.getElementById('bH').value = h + 10;
    renderResults();
}

// ========== 初始化 ==========
document.addEventListener('DOMContentLoaded', () => {
    // 填充下拉框
    refreshMatSelect();
    const fSel = document.getElementById('fType');
    Object.entries(FEAT_TYPES).forEach(([k, v]) => {
        fSel.innerHTML += `<option value="${k}">${v.name}</option>`;
    });

    // 填充追加弹窗
    const grid = document.getElementById('addGrid');
    Object.entries(FEAT_TYPES).forEach(([k, v]) => {
        const btn = document.createElement('button');
        btn.className = 'bo bb';
        btn.innerHTML = `<i class="fas ${v.icon}"></i> ${v.name}`;
        btn.addEventListener('click', () => {
            document.getElementById('modal').style.display = 'none';
            state.features.push({ type: k, stage: 'rough', qty: 1, data: {}, mode: 'dim' });
            state.editIdx = state.features.length - 1;
            renderList();
            loadEditor(state.editIdx);
        });
        grid.appendChild(btn);
    });

    // 默认特征
    state.features = [
        { type: 'face_mill', stage: 'rough', qty: 1, data: { 0: 120, 1: 80, 2: 5 }, mode: 'dim' },
        { type: 'profile_mill', stage: 'rough', qty: 1, data: { 0: 400, 1: 40, 2: 5 }, mode: 'dim' },
        { type: 'pocket', stage: 'rough', qty: 1, data: { 0: 60, 1: 40, 2: 10 }, mode: 'dim' },
        { type: 'boss', stage: 'finish', qty: 1, data: { 0: 30, 1: 30, 2: 8 }, mode: 'dim' },
        { type: 'drill', stage: 'rough', qty: 4, data: { 0: 6.8, 1: 15 }, mode: 'dim' },
        { type: 'tap', stage: 'finish', qty: 4, data: { 0: 'M8', 1: 12, 2: 1.25 }, mode: 'dim' }
    ];

    // 初始渲染
    renderList();
    renderResults();
    renderToolTabs();
    renderTools();
    renderMaterials();
    renderMatBar();

    // ========== 全局事件委托 ==========
    document.addEventListener('click', (e) => {
        const target = e.target.closest('[data-page]');
        if (target) { switchPage(target.dataset.page); return; }

        const matCard = e.target.closest('[data-mat-key]');
        if (matCard && matCard.closest('.mat-bar')) {
            const key = matCard.dataset.matKey;
            document.getElementById('matSel').value = key;
            document.querySelectorAll('.mc').forEach(el => el.classList.remove('active'));
            matCard.classList.add('active');
            document.getElementById('iMat').innerText = state.getMaterial(key).name;
            renderResults();
            return;
        }

        const featItem = e.target.closest('[data-feat-idx]');
        if (featItem && !e.target.closest('.feat-del')) {
            loadEditor(parseInt(featItem.dataset.featIdx));
            return;
        }

        const delFeat = e.target.closest('[data-del-feat]');
        if (delFeat) {
            e.stopPropagation();
            const idx = parseInt(delFeat.dataset.delFeat);
            state.features.splice(idx, 1);
            if (state.editIdx === idx) {
                state.editIdx = -1;
                document.getElementById('editor').classList.add('hidden');
                document.getElementById('emptyEd').classList.remove('hidden');
            } else if (state.editIdx > idx) {
                state.editIdx--;
            }
            renderList();
            renderResults();
            return;
        }

        const toolCat = e.target.closest('[data-tool-cat]');
        if (toolCat) {
            state.currentToolCat = toolCat.dataset.toolCat;
            renderToolTabs();
            renderTools();
            return;
        }

        const delMat = e.target.closest('[data-del-mat]');
        if (delMat) {
            if (state.deleteMaterial(delMat.dataset.delMat)) {
                renderMaterials();
                renderMatBar();
                refreshMatSelect();
                document.getElementById('iMat').innerText = state.getMaterial(state.getCurrentMaterialKey()).name;
                renderResults();
            } else {
                alert('至少保留一种材料');
            }
            return;
        }

        const delTool = e.target.closest('[data-del-tool]');
        if (delTool) {
            state.deleteTool(parseInt(delTool.dataset.delTool));
            renderToolTabs();
            renderTools();
            return;
        }
    });

    // 材料/刀具行内编辑
    document.addEventListener('change', (e) => {
        const matInput = e.target.closest('[data-mat-key][data-field]');
        if (matInput) {
            state.updateMaterial(matInput.dataset.matKey, matInput.dataset.field, matInput.value);
            renderMatBar();
            refreshMatSelect();
            document.getElementById('iMat').innerText = state.getMaterial(state.getCurrentMaterialKey()).name;
            renderResults();
            return;
        }

        const toolInput = e.target.closest('[data-tool-idx][data-field]');
        if (toolInput) {
            state.updateTool(parseInt(toolInput.dataset.toolIdx), toolInput.dataset.field, toolInput.value);
            return;
        }
    });

    // 按钮事件
    document.getElementById('btnShowAdd').addEventListener('click', () => {
        document.getElementById('modal').style.display = 'flex';
    });
    document.getElementById('btnCloseModal').addEventListener('click', () => {
        document.getElementById('modal').style.display = 'none';
    });
    document.getElementById('btnSaveFeat').addEventListener('click', () => {
        if (state.editIdx < 0) return;
        const f = state.features[state.editIdx];
        f.type = document.getElementById('fType').value;
        f.stage = document.getElementById('fStage').value;
        f.qty = parseInt(document.getElementById('fQty').value) || 1;
        f.mode = state.currentMillMode;
        renderList();
        renderResults();
    });
    document.getElementById('fType').addEventListener('change', renderDynParams);
    document.getElementById('fStage').addEventListener('change', () => renderResults());
    document.getElementById('modeDim').addEventListener('click', () => setMillMode('dim'));
    document.getElementById('modeArea').addEventListener('click', () => setMillMode('area'));
    document.getElementById('btnExportExcel').addEventListener('click', exportExcel);
    document.getElementById('btnAddTool').addEventListener('click', () => {
        state.addTool(state.currentToolCat);
        renderToolTabs();
        renderTools();
    });
    document.getElementById('btnAddMat').addEventListener('click', () => {
        state.addMaterial();
        renderMaterials();
        renderMatBar();
        refreshMatSelect();
    });
    document.getElementById('btnClearHist').addEventListener('click', () => {
        localStorage.removeItem('cnc_hist');
        renderHistory();
    });
    document.getElementById('btnSaveRecord').addEventListener('click', () => {
        const rec = {
            time: new Date().toLocaleString(),
            mat: document.getElementById('iMat').innerText,
            count: state.features.length,
            total: document.getElementById('rTot').innerText
        };
        const hist = JSON.parse(localStorage.getItem('cnc_hist') || '[]');
        hist.unshift(rec);
        localStorage.setItem('cnc_hist', JSON.stringify(hist.slice(0, 50)));
        alert('已保存！');
    });

    // 输入联动
    ['pL', 'pW', 'pH'].forEach(id => {
        document.getElementById(id).addEventListener('input', syncBlank);
    });
    ['setupT', 'tcT'].forEach(id => {
        document.getElementById(id).addEventListener('input', () => renderResults());
    });
    document.getElementById('matSel').addEventListener('change', () => {
        const key = state.getCurrentMaterialKey();
        const mat = state.getMaterial(key);
        if (mat) document.getElementById('iMat').innerText = mat.name;
        document.querySelectorAll('.mc').forEach(el => el.classList.remove('active'));
        const mc = document.querySelector(`.mc[data-mat-key="${key}"]`);
        if (mc) mc.classList.add('active');
        renderResults();
    });

    // 设置初始材料显示
    const initKey = state.getCurrentMaterialKey();
    const initMat = state.getMaterial(initKey);
    if (initMat) document.getElementById('iMat').innerText = initMat.name;
});