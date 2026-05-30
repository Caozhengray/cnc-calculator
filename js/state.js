import { DEFAULT_MATERIALS, DEFAULT_TOOLS } from './config.js';

class AppState {
    constructor() {
        this.features = [];
        this.editIdx = -1;
        this.currentToolCat = 'all';
        this.currentMillMode = 'dim';
        this.materials = {};
        this.tools = [];
        this.loadData();
    }

    loadData() {
        try {
            this.materials = JSON.parse(localStorage.getItem('cnc_materials'))
                || JSON.parse(JSON.stringify(DEFAULT_MATERIALS));
            this.tools = JSON.parse(localStorage.getItem('cnc_tools'))
                || JSON.parse(JSON.stringify(DEFAULT_TOOLS));
        } catch (e) {
            console.warn('localStorage读取失败，使用默认数据', e);
            this.materials = JSON.parse(JSON.stringify(DEFAULT_MATERIALS));
            this.tools = JSON.parse(JSON.stringify(DEFAULT_TOOLS));
        }
    }

    saveData() {
        localStorage.setItem('cnc_materials', JSON.stringify(this.materials));
        localStorage.setItem('cnc_tools', JSON.stringify(this.tools));
    }

    getMaterial(key) {
        return this.materials[key] || null;
    }

    getCurrentMaterialKey() {
        const sel = document.getElementById('matSel');
        return sel ? sel.value : '';
    }

    updateMaterial(key, field, val) {
        if (!this.materials[key]) return;
        this.materials[key][field] = isNaN(val) ? val : parseFloat(val);
        this.saveData();
    }

    addMaterial() {
        const key = 'custom_' + Date.now();
        this.materials[key] = { name: "新材料", density: 7.85, mrr_r: 1000, mrr_f: 500, tap_v: 6 };
        this.saveData();
        return key;
    }

    deleteMaterial(key) {
        if (Object.keys(this.materials).length <= 1) return false;
        delete this.materials[key];
        this.saveData();
        return true;
    }

    updateTool(idx, field, val) {
        if (!this.tools[idx]) return;
        this.tools[idx][field] = (field === 'rpm' || field === 'feed') ? (parseFloat(val) || 0) : val;
        this.saveData();
    }

    addTool(cat) {
        this.tools.push({
            cat: cat === 'all' ? 'end_mill' : cat,
            type: "新刀具", spec: "D-", len: "-",
            rpm: 1000, feed: 500, note: ""
        });
        this.saveData();
    }

    deleteTool(idx) {
        this.tools.splice(idx, 1);
        this.saveData();
    }
}

export const state = new AppState();