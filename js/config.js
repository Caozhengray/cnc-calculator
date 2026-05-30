export const DEFAULT_MATERIALS = {
    aluminum:     { name: "铝合金6061", density: 2.70, mrr_r: 6000, mrr_f: 3000, tap_v: 15 },
    copper:       { name: "紫铜(纯铜)", density: 8.90, mrr_r: 5000, mrr_f: 2500, tap_v: 12 },
    carbon_steel: { name: "碳钢45#",    density: 7.85, mrr_r: 2500, mrr_f: 1200, tap_v: 8 },
    stainless:    { name: "不锈钢304",  density: 7.93, mrr_r: 1500, mrr_f: 800,  tap_v: 6 },
    mold_steel:   { name: "模具钢",     density: 7.85, mrr_r: 1200, mrr_f: 600,  tap_v: 5 },
    titanium:     { name: "钛合金",     density: 4.43, mrr_r: 800,  mrr_f: 400,  tap_v: 4 }
};

export const DEFAULT_TOOLS = [
    { cat:"face_mill", type:"盘铣刀(面铣)", spec:"D50",  len:"5刀片", rpm:3500, feed:5000, note:"中小平面" },
    { cat:"face_mill", type:"盘铣刀(面铣)", spec:"D63",  len:"5刀片", rpm:2800, feed:6000, note:"通用平面" },
    { cat:"face_mill", type:"盘铣刀(面铣)", spec:"D80",  len:"6刀片", rpm:2200, feed:7000, note:"大平面" },
    { cat:"face_mill", type:"盘铣刀(面铣)", spec:"D100", len:"7刀片", rpm:1800, feed:8000, note:"超大平面" },
    { cat:"face_mill", type:"盘铣刀(面铣)", spec:"D125", len:"8刀片", rpm:1400, feed:9000, note:"重型粗铣" },
    { cat:"end_mill",  type:"硬质合金立铣刀", spec:"D3",  len:"8mm",  rpm:12000, feed:2000, note:"小特征" },
    { cat:"end_mill",  type:"硬质合金立铣刀", spec:"D6",  len:"15mm", rpm:8000,  feed:3000, note:"通用" },
    { cat:"end_mill",  type:"硬质合金立铣刀", spec:"D8",  len:"20mm", rpm:7000,  feed:3500, note:"通用" },
    { cat:"end_mill",  type:"硬质合金立铣刀", spec:"D10", len:"25mm", rpm:6000,  feed:4000, note:"开粗" },
    { cat:"end_mill",  type:"硬质合金立铣刀", spec:"D12", len:"30mm", rpm:5000,  feed:4500, note:"大开粗" },
    { cat:"ball_nose", type:"硬质合金圆鼻刀", spec:"R3-D6", len:"15mm", rpm:8000, feed:3200, note:"清角" },
    { cat:"ball_nose", type:"硬质合金球头刀", spec:"R3",    len:"15mm", rpm:10000, feed:2500, note:"曲面精" },
    { cat:"ball_nose", type:"硬质合金球头刀", spec:"R5",    len:"25mm", rpm:8000,  feed:3000, note:"曲面精" },
    { cat:"drill", type:"国标麻花钻", spec:"D3.0",  len:"33mm", rpm:5000, feed:300, note:"" },
    { cat:"drill", type:"国标麻花钻", spec:"D4.2",  len:"43mm", rpm:4000, feed:400, note:"M5底孔" },
    { cat:"drill", type:"国标麻花钻", spec:"D5.0",  len:"50mm", rpm:3500, feed:450, note:"M6底孔" },
    { cat:"drill", type:"国标麻花钻", spec:"D6.8",  len:"57mm", rpm:3000, feed:500, note:"M8底孔" },
    { cat:"drill", type:"国标麻花钻", spec:"D8.5",  len:"75mm", rpm:2500, feed:600, note:"M10底孔" },
    { cat:"drill", type:"国标麻花钻", spec:"D10.0", len:"75mm", rpm:2000, feed:700, note:"" },
    { cat:"tap", type:"机用丝锥", spec:"M3×0.5",   len:"50mm", rpm:1000, feed:500, note:"螺距0.5" },
    { cat:"tap", type:"机用丝锥", spec:"M4×0.7",   len:"55mm", rpm:750,  feed:525, note:"螺距0.7" },
    { cat:"tap", type:"机用丝锥", spec:"M5×0.8",   len:"60mm", rpm:600,  feed:480, note:"螺距0.8" },
    { cat:"tap", type:"机用丝锥", spec:"M6×1.0",   len:"65mm", rpm:500,  feed:500, note:"螺距1.0" },
    { cat:"tap", type:"机用丝锥", spec:"M8×1.25",  len:"70mm", rpm:400,  feed:500, note:"螺距1.25" },
    { cat:"tap", type:"机用丝锥", spec:"M10×1.5",  len:"75mm", rpm:300,  feed:450, note:"螺距1.5" },
    { cat:"tap", type:"机用丝锥", spec:"M12×1.75", len:"80mm", rpm:250,  feed:437, note:"螺距1.75" }
];

export const TOOL_CATS = {
    all:       { name: "全部刀具", icon: "fa-th" },
    face_mill: { name: "面铣刀",   icon: "fa-square" },
    end_mill:  { name: "立铣刀",   icon: "fa-grip-lines" },
    ball_nose: { name: "圆鼻/球头", icon: "fa-circle" },
    drill:     { name: "钻头",     icon: "fa-dot-circle" },
    tap:       { name: "丝锥",     icon: "fa-female" }
};

export const FEAT_TYPES = {
    face_mill:    { name: "平面铣削", icon: "fa-square",        params: ["长度(mm)","宽度(mm)","深度(mm)"], millType: true },
    profile_mill: { name: "外形铣削", icon: "fa-border-all",    params: ["周长(mm)","高度(mm)","切宽(mm)"], millType: false },
    pocket:       { name: "铣凹槽",   icon: "fa-vector-square", params: ["长度(mm)","宽度(mm)","深度(mm)"], millType: true },
    boss:         { name: "铣凸台",   icon: "fa-cube",          params: ["长度(mm)","宽度(mm)","高度(mm)"], millType: true },
    drill:        { name: "钻孔",     icon: "fa-dot-circle",    params: ["孔径(mm)","孔深(mm)"],           millType: false },
    tap:          { name: "攻丝",     icon: "fa-female",        params: ["螺纹规格","深度(mm)","螺距(mm)"], millType: false }
};

export const QUALITY = {
    rough: { label: "Ra6.3-12.5", cls: "q-rough" },
    finish: {
        face_mill:    { label: "Ra1.6-3.2", cls: "q-good" },
        profile_mill: { label: "Ra1.6-3.2", cls: "q-good" },
        pocket:       { label: "Ra3.2",     cls: "q-normal" },
        boss:         { label: "Ra3.2",     cls: "q-normal" },
        drill:        { label: "Ra6.3",     cls: "q-normal" },
        tap:          { label: "Ra3.2",     cls: "q-good" }
    }
};