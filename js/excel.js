import { state } from './state.js';
import { FEAT_TYPES } from './config.js';
import { calculateFeature } from './calc.js';

export function exportExcel() {
    if (!state.features.length) {
        alert('暂无特征数据可导出');
        return;
    }
    if (typeof XLSX === 'undefined') {
        alert('Excel库未加载，请检查网络连接');
        return;
    }

    const matKey = state.getCurrentMaterialKey();
    const mat = state.getMaterial(matKey);
    if (!mat) {
        alert('请选择材料');
        return;
    }

    const setupT = parseFloat(document.getElementById('setupT').value) || 0;
    const tcT = (parseFloat(document.getElementById('tcT').value) || 0) / 60;

    const header = ['序号', '特征类型', '阶段', '数量', '参数模式', '参数详情', '体积(mm³)', '质量(kg)', '计算公式', '单件时间(min)', '总时间(min)', '表面粗糙度'];
    const rows = [header];
    let totalCut = 0;

    state.features.forEach((f, i) => {
        const r = calculateFeature(f, mat);
        const mode = f.mode || 'dim';
        const d = f.data || {};
        let paramDetail = '';

        if (f.type === 'tap') {
            paramDetail = `${d[0]}, 深${d[1]}, P${d[2]}`;
        } else if (mode === 'area' && FEAT_TYPES[f.type] && FEAT_TYPES[f.type].millType) {
            paramDetail = `面积${d[0]}mm², 深${d[1]}mm`;
        } else {
            paramDetail = Object.values(d).join(' × ');
        }

        totalCut += r.time;
        rows.push([
            i + 1,
            FEAT_TYPES[f.type].name,
            f.stage === 'rough' ? '粗加工' : '精加工',
            f.qty,
            mode === 'area' ? '面积+深度' : '长×宽×深',
            paramDetail,
            r.vol.toFixed(1),
            r.mass.toFixed(4),
            r.formulaStr,
            (r.time / f.qty).toFixed(3),
            r.time.toFixed(3),
            r.quality ? r.quality.label : '-'
        ]);
    });

    const totalTime = setupT + totalCut + (state.features.length * tcT);
    rows.push([]);
    rows.push(['汇总']);
    rows.push(['装夹时间', setupT.toFixed(2) + 'min']);
    rows.push(['纯切削时间', totalCut.toFixed(2) + 'min']);
    rows.push(['换刀时间', (state.features.length * tcT).toFixed(2) + 'min']);
    rows.push(['★ 总工时', totalTime.toFixed(2) + 'min']);
    rows.push(['材料', mat.name, '密度', mat.density + 'g/cm³', 'MRR粗', mat.mrr_r + 'mm³/min', 'MRR精', mat.mrr_f + 'mm³/min']);

    const ws = XLSX.utils.aoa_to_sheet(rows);
    ws['!cols'] = [
        { wch: 5 }, { wch: 12 }, { wch: 8 }, { wch: 5 }, { wch: 12 }, { wch: 25 },
        { wch: 12 }, { wch: 10 }, { wch: 30 }, { wch: 12 }, { wch: 12 }, { wch: 12 }
    ];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "工时明细");
    XLSX.writeFile(wb, `CNC工时报告_${mat.name}_${new Date().toISOString().slice(0, 10)}.xlsx`);
}