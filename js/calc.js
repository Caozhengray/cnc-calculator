import { state } from './state.js';
import { FEAT_TYPES, QUALITY } from './config.js';

export function calculateFeature(f, mat) {
    const d = f.data || {};
    const mode = f.mode || 'dim';
    let vol = 0, time = 0, note = '', formulaStr = '';

    if (f.type === 'tap') {
        const specStr = String(d[0] || 'M6');
        const depth = parseFloat(d[1]) || 10;
        let pitch = parseFloat(d[2]);

        if (!pitch || pitch <= 0) {
            const tm = state.tools.find(t => t.cat === 'tap' && t.spec.startsWith(specStr));
            if (tm && tm.spec.includes('×')) {
                pitch = parseFloat(tm.spec.split('×')[1]);
            }
        }
        if (!pitch || pitch <= 0) pitch = 1.0;

        const approach = pitch * 2;
        let rpm = 500;
        const tm = state.tools.find(t => t.cat === 'tap' && t.spec.startsWith(specStr));
        if (tm) {
            rpm = tm.rpm;
        } else {
            const dia = parseFloat(specStr.replace(/[^0-9.]/g, '')) || 6;
            rpm = Math.max(100, Math.round(mat.tap_v * 1000 / (Math.PI * dia)));
        }

        const singleTime = (depth + approach) / (rpm * pitch);
        time = (singleTime > 0 && isFinite(singleTime)) ? singleTime * f.qty : 0;
        const dia = parseFloat(specStr.replace(/[^0-9.]/g, '')) || 6;
        vol = Math.PI * Math.pow(dia * 0.85 / 2, 2) * depth * f.qty;
        note = `螺距${pitch}, ${rpm}rpm`;
        formulaStr = `(${depth}+${approach.toFixed(1)})÷(${rpm}×${pitch})×${f.qty}`;
    } else {
        if (mode === 'area' && FEAT_TYPES[f.type] && FEAT_TYPES[f.type].millType) {
            vol = (parseFloat(d[0]) || 0) * (parseFloat(d[1]) || 0);
        } else {
            if (f.type === 'face_mill' || f.type === 'pocket' || f.type === 'boss') {
                vol = (parseFloat(d[0]) || 0) * (parseFloat(d[1]) || 0) * (parseFloat(d[2]) || 0);
            } else if (f.type === 'profile_mill') {
                vol = (parseFloat(d[0]) || 0) * (parseFloat(d[2]) || 0) * (parseFloat(d[1]) || 0);
            } else if (f.type === 'drill') {
                vol = Math.PI * Math.pow((parseFloat(d[0]) || 6) / 2, 2) * (parseFloat(d[1]) || 10);
            }
        }
        vol *= f.qty;
        const mrr = f.stage === 'rough' ? mat.mrr_r : mat.mrr_f;
        time = (vol > 0 && mrr > 0) ? (vol / mrr) : 0;
        formulaStr = `${vol.toFixed(0)}mm³÷${mrr}mm³/min`;
    }

    const mass = (vol * mat.density) / 1000000;

    let q = QUALITY[f.stage];
    if (typeof q !== 'string' && q && q[f.type]) {
        q = q[f.type];
    } else if (typeof q !== 'string') {
        q = QUALITY.rough;
    }

    return { vol, time, mass, note, formulaStr, quality: q };
}

export function calculateAll() {
    const matKey = state.getCurrentMaterialKey();
    const mat = state.getMaterial(matKey);
    if (!mat) return null;

    const setupT = parseFloat(document.getElementById('setupT').value) || 0;
    const tcT = (parseFloat(document.getElementById('tcT').value) || 0) / 60;

    let totalCut = 0, totalVol = 0, totalMass = 0;
    const results = [];

    state.features.forEach((f, i) => {
        try {
            const r = calculateFeature(f, mat);
            totalCut += r.time;
            totalVol += r.vol;
            totalMass += r.mass;
            results.push({ index: i, feature: f, ...r });
        } catch (e) {
            console.warn(`特征 #${i + 1} 计算异常:`, e);
            results.push({
                index: i, feature: f,
                vol: 0, time: 0, mass: 0,
                note: '', formulaStr: '计算错误',
                quality: QUALITY.rough
            });
        }
    });

    const totalTime = setupT + totalCut + (state.features.length * tcT);
    return { results, totalCut, totalVol, totalMass, totalTime, setupT, tcT, mat };
}