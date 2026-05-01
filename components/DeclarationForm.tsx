"use client";

import { useState } from "react";
import {
  type DeclarationData,
  type ModelType,
  type SpacerType,
  type CalcResult,
  FIXED,
  MODEL_OPTIONS,
  MODEL_SPECS,
  GAS_OPTIONS,
  JIS_WOOD,
  SPACER_JIS,
  getPsiG,
  calcAll,
} from "@/types/declaration";

const defaultData: DeclarationData = {
  declarationNumberSuffix: "",
  declarationDate: new Date().toISOString().split("T")[0],
  modelNumber: "FX",
  frameOuterWidth: "",
  frameOuterHeight: "",
  customFrameMittsuke: "",
  customFrameMikomi: "",
  sashMikomi: "56",
  spacerType: "metal",
  ug: "",
  calculationOrganization: FIXED.declarantName,
  calculationDate: new Date().toISOString().split("T")[0],
  gasLayerThickness: "",
  gasType: "空気",
  glassEmissivity: "0.89",
};

/** 小数点以下の末尾ゼロを除いて表示（最大4桁） */
function d(n: number) {
  return parseFloat(n.toFixed(4)).toString();
}

export default function DeclarationForm() {
  const [data, setData] = useState<DeclarationData>(defaultData);
  const set = (key: keyof DeclarationData, value: string) =>
    setData((prev) => ({ ...prev, [key]: value }));

  const spec = MODEL_SPECS[data.modelNumber];
  const calc = calcAll(data);
  const psiG = getPsiG(data);

  const needsCustom = spec.frameMittsuke === null;

  const isComplete =
    data.declarationNumberSuffix.trim() !== "" &&
    data.declarationDate.trim() !== "" &&
    data.frameOuterWidth.trim() !== "" &&
    data.frameOuterHeight.trim() !== "" &&
    (!needsCustom || (data.customFrameMittsuke.trim() !== "" && data.customFrameMikomi.trim() !== "")) &&
    (spec.sash === null || data.sashMikomi.trim() !== "") &&
    data.ug.trim() !== "" &&
    data.calculationOrganization.trim() !== "" &&
    data.calculationDate.trim() !== "" &&
    data.gasLayerThickness.trim() !== "" &&
    data.glassEmissivity.trim() !== "";

  return (
    <>
      {/* ── フォーム（印刷時非表示） ── */}
      <div className="no-print max-w-7xl mx-auto py-8 px-4">
        <h1 className="text-2xl font-bold mb-1">自己適合宣言書 作成</h1>
        <p className="text-sm text-gray-500 mb-8">
          JIS Q 17050-1 / JIS A 2102-1:2015 準拠（簡易計算）
        </p>

        <div className="flex flex-col xl:flex-row gap-10">
          {/* ── 入力フォーム ── */}
          <div className="w-full xl:w-96 shrink-0 space-y-4">

            {/* 固定情報 */}
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 space-y-2 text-sm">
              <p className="text-xs font-semibold text-gray-500 mb-2">固定情報</p>
              <FR label="宣言者名称" value={FIXED.declarantName} />
              <FR label="宣言者住所" value={FIXED.declarantAddress} />
              <FR label="宣言者連絡先" value={FIXED.declarantContact} />
              <FR label="製品名称" value={FIXED.productName} />
            </div>

            {/* 宣言番号 */}
            <div>
              <label className={lbl}>宣言番号</label>
              <div className="flex items-center border border-gray-300 rounded-md overflow-hidden focus-within:ring-2 focus-within:ring-blue-500">
                <span className="px-3 py-2 bg-gray-100 text-sm text-gray-600 border-r border-gray-300 select-none">
                  {FIXED.declarationPrefix}
                </span>
                <input type="text" value={data.declarationNumberSuffix}
                  onChange={(e) => set("declarationNumberSuffix", e.target.value)}
                  placeholder="例: 2026-001"
                  className="flex-1 px-3 py-2 text-sm outline-none" />
              </div>
            </div>

            <F label="宣言日">
              <input type="date" value={data.declarationDate}
                onChange={(e) => set("declarationDate", e.target.value)} className={inp} />
            </F>

            {/* 型番・寸法 */}
            <div className="border border-gray-200 rounded-lg p-4 space-y-3">
              <p className="text-xs font-semibold text-gray-600">製品仕様</p>

              <F label="型番">
                <select value={data.modelNumber}
                  onChange={(e) => set("modelNumber", e.target.value as ModelType)}
                  className={inp}>
                  {MODEL_OPTIONS.map((m) => <option key={m} value={m}>{m}</option>)}
                </select>
              </F>

              {/* 固定スペック表示 */}
              {!needsCustom && (
                <div className="text-xs text-gray-500 bg-gray-50 rounded p-2 space-y-0.5">
                  <p>フレーム見付: {spec.frameMittsuke} mm　見込み: {spec.frameMikomi} mm</p>
                  {spec.sash && (
                    <p>建具枠見付: {spec.sash.mittsuke} mm</p>
                  )}
                </div>
              )}

              {/* HS: カスタム入力 */}
              {needsCustom && (
                <div className="space-y-2">
                  <p className="text-xs text-amber-600">HS の寸法仕様は未登録です。手入力してください。</p>
                  <div className="flex gap-2">
                    <F label="見付 [mm]" className="flex-1">
                      <input type="number" step="1" value={data.customFrameMittsuke}
                        onChange={(e) => set("customFrameMittsuke", e.target.value)}
                        placeholder="例: 54" className={inp} />
                    </F>
                    <F label="見込み [mm]" className="flex-1">
                      <input type="number" step="1" value={data.customFrameMikomi}
                        onChange={(e) => set("customFrameMikomi", e.target.value)}
                        placeholder="例: 115" className={inp} />
                    </F>
                  </div>
                </div>
              )}

              {/* DM: 建具枠見込み選択 */}
              {spec.sash && (
                <F label="建具枠見込み [mm]">
                  <select value={data.sashMikomi}
                    onChange={(e) => set("sashMikomi", e.target.value)}
                    className={inp}>
                    {spec.sash.mikomiOptions.map((v) => (
                      <option key={v} value={String(v)}>{v} mm</option>
                    ))}
                  </select>
                </F>
              )}

              {/* 枠外寸法 */}
              <div className="flex gap-2">
                <F label="枠外幅 W [mm]" className="flex-1">
                  <input type="number" step="1" value={data.frameOuterWidth}
                    onChange={(e) => set("frameOuterWidth", e.target.value)}
                    placeholder="例: 780" className={inp} />
                </F>
                <F label="枠外高さ H [mm]" className="flex-1">
                  <input type="number" step="1" value={data.frameOuterHeight}
                    onChange={(e) => set("frameOuterHeight", e.target.value)}
                    placeholder="例: 970" className={inp} />
                </F>
              </div>

              {/* 自動計算結果プレビュー */}
              {calc && (
                <div className="text-xs bg-blue-50 rounded p-2 space-y-0.5 text-blue-800">
                  <p>Ag = {d(calc.ag)} m²　Af = {d(calc.af)} m²　lg = {d(calc.lg)} m</p>
                  {calc.af_sash > 0 && (
                    <p className="text-blue-600">
                      （外枠 Af = {d(calc.af_frame)} m²、建具枠 Af = {d(calc.af_sash)} m²）
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* フレーム・ガラス物性 */}
            <div className="border border-amber-200 rounded-lg p-4 bg-amber-50 space-y-3">
              <p className="text-xs font-semibold text-amber-800">フレーム・ガラス物性</p>

              {/* Uf — JIS λ から自動計算（固定・表示のみ） */}
              <div className="text-xs text-amber-700 bg-white rounded p-2 border border-amber-200 space-y-1">
                <p>
                  λ = {JIS_WOOD.lambda} {JIS_WOOD.unit}（{JIS_WOOD.species}）
                  <span className="text-gray-400 ml-1">出典: {JIS_WOOD.citation}</span>
                </p>
                <p>Uf（フレーム）= λ / 見込み = {
                  spec.frameMikomi
                    ? `0.13 / ${spec.frameMikomi / 1000} = ${d(calc?.uf_frame ?? 0.13 / (spec.frameMikomi / 1000))} W/(m²·K)`
                    : data.customFrameMikomi
                    ? `0.13 / ${parseFloat(data.customFrameMikomi) / 1000} = ${d(0.13 / (parseFloat(data.customFrameMikomi) / 1000))} W/(m²·K)`
                    : "—"
                }</p>
                {spec.sash && calc?.uf_sash !== null && (
                  <p>Uf（建具枠）= λ / 見込み = 0.13 / {parseFloat(data.sashMikomi) / 1000} = {calc ? d(calc.uf_sash!) : "—"} W/(m²·K)</p>
                )}
                {calc && calc.af_sash > 0 && (
                  <p className="font-medium">Uf（加重平均）= {d(calc.uf)} W/(m²·K)</p>
                )}
              </div>

              {/* Ψg — JIS テーブル選択 */}
              <F label="スペーサー種類">
                <select value={data.spacerType}
                  onChange={(e) => set("spacerType", e.target.value as SpacerType)}
                  className={inp}>
                  {(Object.keys(SPACER_JIS) as SpacerType[]).map((k) => (
                    <option key={k} value={k}>{SPACER_JIS[k].label}</option>
                  ))}
                </select>
              </F>
              <div className="text-xs text-amber-700 bg-white rounded p-2 border border-amber-200">
                Ψg = {psiG} W/(m·K)
                <span className="text-gray-400 ml-1">出典: {SPACER_JIS[data.spacerType].citation}</span>
              </div>

              <F label="ガラス熱貫流率 Ug [W/(m²·K)]">
                <input type="number" step="0.01" value={data.ug}
                  onChange={(e) => set("ug", e.target.value)}
                  placeholder="例: 1.4" className={inp} />
              </F>
            </div>

            {/* 第7.1条 */}
            <div className="border border-green-200 rounded-lg p-4 bg-green-50 space-y-3">
              <p className="text-xs font-semibold text-green-800">
                計算実施情報 <span className="font-normal text-green-600">（第7.1条）</span>
              </p>
              <F label="計算実施組織名">
                <input type="text" value={data.calculationOrganization}
                  onChange={(e) => set("calculationOrganization", e.target.value)} className={inp} />
              </F>
              <F label="計算年月日">
                <input type="date" value={data.calculationDate}
                  onChange={(e) => set("calculationDate", e.target.value)} className={inp} />
              </F>
            </div>

            {/* 第7.2条 */}
            <div className="border border-blue-200 rounded-lg p-4 bg-blue-50 space-y-3">
              <p className="text-xs font-semibold text-blue-800">
                ガラス断面情報 <span className="font-normal text-blue-600">（第7.2条）</span>
              </p>
              <F label="ガス層厚さ [mm]">
                <input type="number" step="0.5" value={data.gasLayerThickness}
                  onChange={(e) => set("gasLayerThickness", e.target.value)}
                  placeholder="例: 12" className={inp} />
              </F>
              <F label="ガス種類">
                <select value={data.gasType}
                  onChange={(e) => set("gasType", e.target.value)} className={inp}>
                  {GAS_OPTIONS.map((g) => <option key={g}>{g}</option>)}
                </select>
              </F>
              <F label="ガラス放射率 ε">
                <input type="number" step="0.01" min="0" max="1"
                  value={data.glassEmissivity}
                  onChange={(e) => set("glassEmissivity", e.target.value)}
                  placeholder="通常: 0.89 / Low-E: 0.03〜0.20" className={inp} />
              </F>
            </div>

            {/* 計算結果 */}
            <div className="border border-blue-300 rounded-lg p-4 bg-white">
              <p className="text-xs text-gray-500 mb-1">計算結果 Uw（有効数字2桁 / 第7.5条）</p>
              <p className="text-2xl font-bold text-blue-800">
                {calc ? calc.uw : "—"}
                <span className="text-base font-normal ml-2">W/(m²·K)</span>
              </p>
            </div>

            <div className="pt-2">
              <button onClick={() => window.print()} disabled={!isComplete}
                className="bg-blue-600 text-white px-6 py-2 rounded-md text-sm font-medium disabled:opacity-40 hover:bg-blue-700 transition">
                印刷 / PDFとして保存
              </button>
              {!isComplete && (
                <p className="mt-2 text-xs text-red-500">すべての項目を入力してください。</p>
              )}
            </div>
          </div>

          {/* ── プレビュー ── */}
          <div className="flex-1 min-w-0">
            <p className="text-xs text-gray-500 mb-3">プレビュー（A4）</p>
            <div className="overflow-x-auto space-y-6 pb-4">
              <div>
                <p className="text-xs text-gray-400 mb-1">— 1ページ目 —</p>
                <div className="a4-sheet">
                  <MainPage data={data} calc={calc} />
                </div>
              </div>
              <div>
                <p className="text-xs text-gray-400 mb-1">— 附属書（2ページ目）—</p>
                <div className="a4-sheet">
                  <AppendixPage data={data} calc={calc} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── 印刷専用 ── */}
      <div className="print-only">
        <div className="doc-page keep-together">
          <MainPage data={data} calc={calc} />
        </div>
        <div className="doc-page page-break-before">
          <AppendixPage data={data} calc={calc} />
        </div>
      </div>
    </>
  );
}

// ── ページコンポーネント ──────────────────────────

interface PageProps {
  data: DeclarationData;
  calc: CalcResult | null;
}

function MainPage({ data, calc }: PageProps) {
  const spec = MODEL_SPECS[data.modelNumber];
  const fw = spec.frameMittsuke ?? parseFloat(data.customFrameMittsuke);

  const dimStr =
    data.frameOuterWidth && data.frameOuterHeight
      ? `${data.frameOuterWidth} × ${data.frameOuterHeight} mm`
      : "";

  return (
    <div className="h-full flex flex-col">
      <h2 className="text-lg font-bold text-center mb-0.5">自己適合宣言書</h2>
      <p className="text-center text-gray-500 mb-5" style={{ fontSize: "8pt" }}>
        Declaration of Conformity
      </p>

      <div className="flex justify-between mb-5 text-xs">
        <span>
          宣言番号:{" "}
          {data.declarationNumberSuffix
            ? `${FIXED.declarationPrefix}${data.declarationNumberSuffix}`
            : "____________"}
        </span>
        <span>宣言日: {fmtDate(data.declarationDate)}</span>
      </div>

      <DocSection title="1. 宣言者 (Declarant)">
        <DocRow label="名称" value={FIXED.declarantName} />
        <DocRow label="住所" value={FIXED.declarantAddress} />
        <DocRow label="連絡先" value={FIXED.declarantContact} />
      </DocSection>

      <DocSection title="2. 対象製品 (Product)">
        <DocRow label="製品名称" value={FIXED.productName} />
        <DocRow label="型番" value={data.modelNumber} />
        <DocRow label="枠外寸法 W × H" value={dimStr} />
        <DocRow label="フレーム見付寸法" value={!isNaN(fw as number) ? `${fw} mm` : ""} />
        {spec.sash && (
          <>
            <DocRow label="建具枠見付寸法" value={`${spec.sash.mittsuke} mm`} />
            <DocRow label="建具枠見込み寸法" value={data.sashMikomi ? `${data.sashMikomi} mm` : ""} />
          </>
        )}
      </DocSection>

      <DocSection title="3. 適合宣言 (Declaration of Conformity)">
        <p className="mb-1.5">上記製品は以下の規格に適合することを宣言します。</p>
        <p className="mb-1">・ JIS A 2102-1:2015　窓及びドアの熱性能 — 熱貫流率の計算 — 第1部：一般</p>
        <p>・ JIS Q 17050-1　適合性評価 — 供給者適合宣言 — 第1部：一般要求事項</p>
      </DocSection>

      <DocSection title="4. 性能値 (Performance)">
        <div className="border border-gray-800 inline-block px-5 py-2 mt-1">
          <span>熱貫流率 (Uw) =</span>
          <span className="text-base font-bold ml-2">
            {calc ? `${calc.uw}` : "—"} W/(m²·K)
          </span>
        </div>
        <p className="mt-1.5 text-gray-500" style={{ fontSize: "7.5pt" }}>
          ※ 有効数字2桁（JIS A 2102-1:2015 第7.5条）／ 計算根拠は附属書参照
        </p>
      </DocSection>

      <div className="mt-auto pt-10">
        <p style={{ fontSize: "8pt" }} className="mb-1">宣言者署名 (Signature)</p>
        <div className="border-b border-gray-800 w-52 mt-7" />
      </div>

      <p className="text-center text-gray-400 mt-6" style={{ fontSize: "7pt" }}>
        本宣言書は JIS Q 17050-1 に基づく供給者適合宣言です。
      </p>
    </div>
  );
}

function AppendixPage({ data, calc }: PageProps) {
  const spec = MODEL_SPECS[data.modelNumber];
  const fw = spec.frameMittsuke ?? parseFloat(data.customFrameMittsuke);
  const fd = spec.frameMikomi ?? parseFloat(data.customFrameMikomi);

  return (
    <div className="h-full overflow-hidden">
      <h2 className="text-base font-bold text-center mb-0.5">附属書</h2>
      <p className="text-center text-gray-500 mb-4" style={{ fontSize: "8pt" }}>
        Annex — 計算根拠 (Calculation Basis) / JIS A 2102-1:2015 第7章
      </p>

      {/* 第7.1条 */}
      <DocSection title="第7.1条 — 計算実施情報">
        <DocRow label="計算実施組織名" value={data.calculationOrganization} />
        <DocRow label="計算年月日" value={fmtDate(data.calculationDate)} />
        <DocRow label="適用計算方法" value="JIS A 2102-1:2015 附属書A 簡易計算法" />
      </DocSection>

      {/* 第7.2条 */}
      <DocSection title="第7.2条 — ガラス断面情報">
        <DocRow label="ガス層厚さ" value={data.gasLayerThickness ? `${data.gasLayerThickness} mm` : ""} />
        <DocRow label="ガス種類" value={data.gasType} />
        <DocRow label="ガラス放射率 ε" value={data.glassEmissivity} />
      </DocSection>

      {/* 第7.3条 */}
      <DocSection title="第7.3条 — 面積・周囲長">
        <DocRow label="枠外寸法 W × H"
          value={data.frameOuterWidth && data.frameOuterHeight
            ? `${data.frameOuterWidth} × ${data.frameOuterHeight} mm` : ""} />
        <DocRow label="フレーム見付寸法" value={!isNaN(fw as number) ? `${fw} mm` : ""} />
        {spec.sash && (
          <>
            <DocRow label="建具枠見付寸法" value={`${spec.sash.mittsuke} mm`} />
            <DocRow label="建具枠見込み寸法" value={data.sashMikomi ? `${data.sashMikomi} mm` : ""} />
          </>
        )}
        <DocRow label="ガラス面積 Ag" value={calc ? `${d(calc.ag)} m²` : "—"} />
        {calc && calc.af_sash > 0 && (
          <>
            <DocRow label="フレーム面積 Af（外枠）" value={`${d(calc.af_frame)} m²`} />
            <DocRow label="フレーム面積 Af（建具枠）" value={`${d(calc.af_sash)} m²`} />
          </>
        )}
        <DocRow label="フレーム面積 Af（合計）" value={calc ? `${d(calc.af)} m²` : "—"} />
        <DocRow label="グレージング総見付け周囲長 lg" value={calc ? `${d(calc.lg)} m` : "—"} />
      </DocSection>

      {/* 第7.4条 */}
      <DocSection title="第7.4条 — 計算に使用した値">
        <DocRow label="ガラス熱貫流率 Ug" value={data.ug ? `${data.ug} W/(m²·K)` : ""} />
        <DocRow label="天然木材 熱伝導率 λ"
          value={`${JIS_WOOD.lambda} ${JIS_WOOD.unit}（${JIS_WOOD.species}）`} />
        <DocRow label="λ 出典" value={JIS_WOOD.citation} />
        <DocRow label="フレーム見込み寸法"
          value={!isNaN(fd as number) ? `${fd} mm` : ""} />
        <DocRow label="フレーム熱貫流率 Uf（外枠）"
          value={calc ? `${d(calc.uf_frame)} W/(m²·K)　（= λ / ${(fd as number) / 1000} m）` : "—"} />
        {spec.sash && calc?.uf_sash !== null && (
          <>
            <DocRow label="建具枠見込み寸法" value={`${data.sashMikomi} mm`} />
            <DocRow label="フレーム熱貫流率 Uf（建具枠）"
              value={calc ? `${d(calc.uf_sash!)} W/(m²·K)　（= λ / ${parseFloat(data.sashMikomi) / 1000} m）` : "—"} />
            <DocRow label="フレーム熱貫流率 Uf（加重平均）"
              value={calc ? `${d(calc.uf)} W/(m²·K)` : "—"} />
          </>
        )}
        {!spec.sash && (
          <DocRow label="フレーム熱貫流率 Uf"
            value={calc ? `${d(calc.uf)} W/(m²·K)` : "—"} />
        )}
        <DocRow label="スペーサー部線熱貫流率 Ψg"
          value={`${calc?.psiG ?? getPsiG(data)} W/(m·K)（${SPACER_JIS[data.spacerType].label}）`} />
        <DocRow label="Ψg 出典" value={SPACER_JIS[data.spacerType].citation} />
      </DocSection>

      {/* 第7.5条 */}
      <DocSection title="第7.5条 — 計算方法・結果">
        <p className="text-xs mb-1.5">
          Uw = (Ag·Ug + Af·Uf + lg·Ψg) / (Ag + Af)　（附属書A 簡易計算）
        </p>
        {calc && data.ug && (
          <p className="text-xs font-mono bg-gray-100 px-2 py-1 rounded mb-2 leading-relaxed">
            = ({d(calc.ag)}×{data.ug} + {d(calc.af)}×{d(calc.uf)} + {d(calc.lg)}×{calc.psiG})
            {" "}/ ({d(calc.ag)} + {d(calc.af)})
            {" "}= {calc.uw} W/(m²·K)
          </p>
        )}
        <DocRow label="結果 Uw（有効数字2桁）" value={calc ? `${calc.uw} W/(m²·K)` : "—"} />
      </DocSection>
    </div>
  );
}

// ── ユーティリティ ──────────────────────────────

function fmtDate(iso: string) {
  if (!iso) return "　　　年　　月　　日";
  return new Date(iso).toLocaleDateString("ja-JP", {
    year: "numeric", month: "long", day: "numeric",
  });
}

const lbl = "block text-sm font-medium text-gray-700 mb-1";
const inp = "w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500";

function F({ label, children, className }: {
  label: string; children: React.ReactNode; className?: string;
}) {
  return (
    <div className={className}>
      <label className={lbl}>{label}</label>
      {children}
    </div>
  );
}

function FR({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex text-sm">
      <span className="w-28 text-gray-500 shrink-0">{label}</span>
      <span className="text-gray-800">{value}</span>
    </div>
  );
}

function DocSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-4 keep-together">
      <h3 className="font-semibold border-b border-gray-700 pb-0.5 mb-2" style={{ fontSize: "9pt" }}>
        {title}
      </h3>
      {children}
    </div>
  );
}

function DocRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex mb-1 text-xs">
      <span className="w-48 text-gray-600 shrink-0">{label}</span>
      <span className="flex-1">{value || <span className="text-gray-300">—</span>}</span>
    </div>
  );
}
