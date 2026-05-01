export type ModelType = "HS" | "DM" | "FX";
export type SpacerType = "metal" | "thermal_break";

export const MODEL_OPTIONS: ModelType[] = ["HS", "DM", "FX"];

// ── モデル別フレーム仕様 ─────────────────────────

export interface SashSpec {
  mittsuke: number;              // 建具枠見付 [mm]
  mikomiOptions: readonly number[]; // 建具枠見込み選択肢 [mm]
}

export interface ModelSpec {
  frameMittsuke: number | null; // 見付 [mm]  null=未定(HS)
  frameMikomi: number | null;   // 見込み [mm] null=未定(HS)
  sash: SashSpec | null;        // 建具枠（DM のみ）
}

export const MODEL_SPECS: Record<ModelType, ModelSpec> = {
  FX: {
    frameMittsuke: 54,
    frameMikomi: 115,
    sash: null,
  },
  DM: {
    frameMittsuke: 54,
    frameMikomi: 115,
    sash: {
      mittsuke: 56,
      mikomiOptions: [56, 68, 78],
    },
  },
  HS: {
    frameMittsuke: null, // 未定
    frameMikomi: null,   // 未定
    sash: null,
  },
};

// ── 固定値 ────────────────────────────────────────

export const FIXED = {
  declarationPrefix: "PWJS-",
  declarantName: "株式会社アイランドプロファイル",
  declarantAddress: "東京都品川区西五反田3-7-1",
  declarantContact: "03-5740-6625",
  productName: "プロファイルウインドー",
} as const;

/** JIS A 2102-1:2015 附属書D.3 図D.2 — 天然木材（針葉樹/軟材）熱伝導率 */
export const JIS_WOOD = {
  lambda: 0.13,
  unit: "W/(m·K)",
  species: "針葉樹（軟材）",
  citation: "JIS A 2102-1:2015 附属書D.3 図D.2",
} as const;

/** JIS A 2102-1:2015 附属書E — スペーサー部線熱貫流率 Ψg（木製フレーム・上限値） */
export const SPACER_JIS = {
  metal: {
    label: "金属スペーサー",
    psiG: 0.08,
    citation: "JIS A 2102-1:2015 附属書E 表E.1",
  },
  thermal_break: {
    label: "断熱スペーサー（ウォームエッジ）",
    psiG: 0.06,
    citation: "JIS A 2102-1:2015 附属書E 表E.2",
  },
} as const satisfies Record<SpacerType, { label: string; psiG: number; citation: string }>;

export const GAS_OPTIONS = ["空気", "アルゴン", "クリプトン", "その他"] as const;

// ── 宣言データ型 ──────────────────────────────────

export interface DeclarationData {
  declarationNumberSuffix: string;
  declarationDate: string;
  modelNumber: ModelType;
  frameOuterWidth: string;      // 枠外幅 W [mm]
  frameOuterHeight: string;     // 枠外高さ H [mm]
  customFrameMittsuke: string;  // HS 用カスタム見付 [mm]
  customFrameMikomi: string;    // HS 用カスタム見込み [mm]
  sashMikomi: string;           // DM 建具枠見込み（56/68/78）
  spacerType: SpacerType;
  ug: string;                   // ガラス熱貫流率 [W/(m²·K)]
  // JIS A 2102-1:2015 第7.1条
  calculationOrganization: string;
  calculationDate: string;
  // JIS A 2102-1:2015 第7.2条
  gasLayerThickness: string;
  gasType: string;
  glassEmissivity: string;
}

// ── 計算結果型 ────────────────────────────────────

export interface CalcResult {
  ag: number;
  af: number;
  af_frame: number;
  af_sash: number;    // 0 for single-frame models
  lg: number;
  uf_frame: number;
  uf_sash: number | null; // null for single-frame models
  uf: number;         // effective (weighted) Uf used in Uw formula
  psiG: number;
  uw: number;         // 有効数字2桁
}

// ── ヘルパー関数 ──────────────────────────────────

export function getPsiG(d: DeclarationData): number {
  return SPACER_JIS[d.spacerType].psiG;
}

function uf_from_depth(depthMm: number): number {
  return parseFloat((JIS_WOOD.lambda / (depthMm / 1000)).toPrecision(2));
}

/** 全計算を一括実施。不足値がある場合は null */
export function calcAll(data: DeclarationData): CalcResult | null {
  const W = parseFloat(data.frameOuterWidth);
  const H = parseFloat(data.frameOuterHeight);
  const ug = parseFloat(data.ug);
  if (isNaN(W) || isNaN(H) || isNaN(ug)) return null;

  const spec = MODEL_SPECS[data.modelNumber];

  const fw = spec.frameMittsuke ?? parseFloat(data.customFrameMittsuke);
  const fd = spec.frameMikomi ?? parseFloat(data.customFrameMikomi);
  if (isNaN(fw as number) || isNaN(fd as number)) return null;

  const psiG = getPsiG(data);
  const uf_frame = uf_from_depth(fd as number);

  if (spec.sash) {
    // ── DM: 外枠 + 建具枠 ────────────────────────
    const sw = spec.sash.mittsuke;
    const sd = parseFloat(data.sashMikomi);
    if (isNaN(sd) || sd <= 0) return null;

    const innerW = W - 2 * (fw as number);
    const innerH = H - 2 * (fw as number);
    if (innerW <= 0 || innerH <= 0) return null;

    const gW = innerW - 2 * sw;
    const gH = innerH - 2 * sw;
    if (gW <= 0 || gH <= 0) return null;

    const ag = (gW * gH) / 1e6;
    const af_frame = (W * H - innerW * innerH) / 1e6;
    const af_sash = (innerW * innerH - gW * gH) / 1e6;
    const af = af_frame + af_sash;
    const lg = (2 * (gW + gH)) / 1000;

    const uf_sash = uf_from_depth(sd);
    const uf = parseFloat(((af_frame * uf_frame + af_sash * uf_sash) / af).toPrecision(2));
    const uw = parseFloat(((ag * ug + af * uf + lg * psiG) / (ag + af)).toPrecision(2));

    return { ag, af, af_frame, af_sash, lg, uf_frame, uf_sash, uf, psiG, uw };
  } else {
    // ── FX / HS: 単一フレーム ─────────────────────
    const gW = W - 2 * (fw as number);
    const gH = H - 2 * (fw as number);
    if (gW <= 0 || gH <= 0) return null;

    const ag = (gW * gH) / 1e6;
    const af = (W * H - gW * gH) / 1e6;
    const lg = (2 * (gW + gH)) / 1000;
    const uf = uf_frame;
    const uw = parseFloat(((ag * ug + af * uf + lg * psiG) / (ag + af)).toPrecision(2));

    return { ag, af, af_frame: af, af_sash: 0, lg, uf_frame, uf_sash: null, uf, psiG, uw };
  }
}
