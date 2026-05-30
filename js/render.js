import { state } from './state.js';
import { FEAT_TYPES, TOOL_CATS, QUALITY } from './config.js';
import { calculateAll } from './calc.js';

// ========== 材料相关 ==========
export function refreshMatSelect() {
    const sel = document.getElementById('matSel');
    const curVal = sel.value;
    sel.innerHTML = Object.entries(state.materials)
        .map(([k, m]) => `<option value="${k}" ${k === curVal ? 'selected' : ''}>${m.name}</option>`)
        .join('');
}

export function renderMatBar() {
    const entries = Object.entries(state.materials);
    document.getElementById('matBar').innerHTML = entries.map(([k, m], i) =>
        `<div class="mc ${i === 0 ? 'active' : ''}" data-mat-key="${k}">
            <div class="mc-n">${m.name}</div>
            <div class="mc-i">MRR粗:${m.mrr_r} | ρ:${m.density}</div>
        </div>`
    ).join('');
}

export function renderMaterials() {
    const tbody = document.getElementById('matBody');
    tbody.innerHTML = Object.entries(state.materials).map(([key, m]) =>
        `<tr>
            <td><input value="${m.name}" data-mat-key="${key}" data-field="name"></td>
            <td><input type="number" step="0.01" value="${m.density}" data-mat-key="${key}" data-field="density"></td>
            <td><input type="number" value="${m.mrr_r}" data-mat-key="${key}" data-field="mrr_r"></td>
            <td><input type="number" value="${m.mrr_f}" data-mat-key="${key}" data-field="mrr_f"></td>
            <td><input type="number" value="${m.tap_v}" data-mat-key="${key}" data-field="tap_v"></td>
            <td><button class="act-btn act-del" data-del-mat="${key}"><i class="fas fa-trash"></i></button></td>
        </tr>`
    ).join('');
}

// ========== 刀具相关 ==========
export function renderToolTabs() {
    const container = document.getElementById('toolTabs');
    container.innerHTML = Object.entries(TOOL_CATS).map(([key, cat]) => {
        const count = key === 'all' ? state.tools.length : state.tools.filter(t => t.cat === key).length;
        return `<div class="tool-tab ${key === state.currentToolCat ? 'active' : ''}" data-tool-cat="${key}">
            <i class="fas ${cat.icon}"></i> ${cat.name} <span class="tab-count">${count}</span>
        </div>`;
    }).join('');
}

export function renderTools() {
    const filtered = state.currentToolCat === 'all'
        ? state.tools
        : state.tools.filter(t => t.cat === state.currentToolCat);
    const tbody = document.getElementById('toolBody');

    if (!filtered.length) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:#bbb;padding:30px;">该分类下暂无刀具</td></tr>';
        return;
    }

    tbody.innerHTML = filtered.map((t) => {
        const realIdx = state.tools.indexOf(t);
        return `<tr>
            <td><input value="${t.type}" data-tool-idx="${realIdx}" data-field="type"></td>
            <td><input value="${t.spec}" data-tool-idx="${realIdx}" data-field="spec"></td>
            <td><input value="${t.len}" data-tool-idx="${realIdx}" data-field="len"></td>
            <td><input type="number" value="${t.rpm}" data-tool-idx="${realIdx}" data-field="rpm"></td>
            <td><input type="number" value="${t.feed}" data-tool-idx="${realIdx}" data-field="feed"></td>
            <td><input value="${t.note}" data-tool-idx="${realIdx}" data-field="note"></td>
            <td><button class="act-btn act-del" data-del-tool="${realIdx}"><i class="fas fa-trash"></i></button></td>
        </tr>`;
    }).join('');
}

// ========== 特征列表 ==========
export function renderList() {
    const ul = document.getElementById('fList');
    if (!state.features.length) {
        ul.innerHTML = '<li class="empty-hint" style="padding:30px;">暂无特征</li>';
        return;
    }
    ul.innerHTML = state.features.map((f, i) =>
        `<li class="feat-item ${i === state.editIdx ? 'active' : ''}" data-feat-idx="${i}">
            <span>${i + 1}. ${FEAT_TYPES[f.type].name} ×${f.qty}</span>
            <div style="display:flex;align-items:center;">
                <span class="tag ${f.stage === 'rough' ? 'tag-r' : 'tag-f'}">${f.stage === 'rough' ? '粗' : '精'}</span>
                <div class="feat-del" data-del-feat="${i}"><i class="fas fa-times"></i></div>
            </div>
        </li>`
    ).join('');
}

// ========== 计算结果 ==========
export function renderResults() {
    const rTot = document.getElementById('rTot');
    const rCut = document.getElementById('rCut');
    const rBody = document.getElementById('rBody');
    const detailBox = document.getElementById('detailBox');

    const result = calculateAll();
    if (!result) {
        rTot.innerHTML = '0.00<span class="unit"> min</span>';
        rCut.innerHTML = '0.00<span class="unit"> min</span>';
        rBody.innerHTML = '<tr><td colspan="7" class="empty-hint" style="padding:20px;">暂无数据</td></tr>';
        detailBox.innerHTML = '<div class="empty-hint">暂无详情</div>';
        return;
    }

    rTot.innerHTML = `${result.totalTime.toFixed(2)}<span class="unit"> min</span>`;
    rCut.innerHTML = `${result.totalCut.toFixed(2)}<span class="unit"> min</span>`;

    let detailHtml = '';
    let rowsHtml = '';

    result.results.forEach((r) => {
        const f = r.feature;
        const mode = f.mode || 'dim';
        const q = r.quality;

        detailHtml += `<div class="detail-item">
            <div class="detail-title">#${r.index + 1} ${FEAT_TYPES[f.type].name} (${f.stage === 'rough' ? '粗' : '精'}) ×${f.qty} ${mode === 'area' ? '[面积模式]' : ''}</div>
            ${f.type === 'tap' ? '⚙️ 攻丝: (H+引入)÷(N×P)<br>' : ''}
            📐 ${r.vol.toFixed(1)}mm³ | ⏱️ ${r.formulaStr} = <b>${r.time.toFixed(3)}min</b><br>
            ⚖️ ${r.mass.toFixed(4)}kg ${r.note ? '| 🔧 ' + r.note : ''}
        </div>`;

        rowsHtml += `<tr>
            <td>${r.index + 1}</td>
            <td>${FEAT_TYPES[f.type].name}</td>
            <td>${f.stage === 'rough' ? '粗' : '精'}</td>
            <td>${r.time.toFixed(2)}</td>
            <td><span class="quality-tag ${q.cls || 'q-normal'}">${q.label || '-'}</span></td>
            <td>${r.vol.toFixed(0)}</td>
            <td>${r.mass.toFixed(3)}</td>
        </tr>`;
    });

    rBody.innerHTML = rowsHtml || '<tr><td colspan="7" class="empty-hint" style="padding:20px;">暂无数据</td></tr>';
    detailBox.innerHTML = detailHtml || '<div class="empty-hint">暂无详情</div>';
}

// ========== 历史记录 ==========
export function renderHistory() {
    const hist = JSON.parse(localStorage.getItem('cnc_hist') || '[]');
    document.getElementById('hBody').innerHTML = hist.map(h =>
        `<tr><td>${h.time}</td><td>${h.mat}</td><td>${h.count}</td><td>${h.total}</td></tr>`
    ).join('') || '<tr><td colspan="4" class="empty-hint" style="padding:20px;">无记录</td></tr>';
}