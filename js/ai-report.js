/**
 * ==============================================================================
 * [ai-report.js] AI 맞춤 분석 보고서 스튜디오 (AI Report Studio) & A4 PDF 인쇄 엔진
 * ==============================================================================
 */
import { $, appState, showToast, sleep } from './state.js';
import { fmt, inferBestReportType, inferBestReportTone } from './analytics.js';
import { render2DChart } from './chart2d.js';

const DEPTH_LABELS = {
    standard: '1단계: 표준 요약',
    detailed: '2단계: 심층 상세',
    executive: '3단계: 컨설팅·전략 심화',
    comprehensive: '4단계: 풀스펙 종합 감사',
    ultra: '5단계: 초정밀 마스터 리포트'
};

const TONE_REPLACEMENT_RULES = {
    academic: [
        [/집계되었습니다\./g, '집계되었다.'],
        [/형성하고 있습니다\./g, '형성하고 있다.'],
        [/기록하고 있습니다\./g, '기록하고 있다.'],
        [/포착하였습니다\./g, '포착하였다.'],
        [/제언합니다\./g, '제언함.'],
        [/제안합니다\./g, '제안함.'],
        [/차지하고 있습니다\./g, '차지한다.'],
        [/주효합니다\./g, '주효하다.'],
        [/구조입니다\./g, '구조이다.'],
        [/필요합니다\./g, '필요하다.'],
        [/낮습니다\./g, '낮다.'],
        [/높습니다\./g, '높다.'],
        [/보입니다\./g, '보인다.'],
        [/상태입니다\./g, '상태이다.'],
        [/두드러집니다\./g, '두드러진다.'],
        [/분석됩니다\./g, '분석된다.'],
        [/판단됩니다\./g, '판단된다.'],
        [/기대됩니다\./g, '기대된다.'],
        [/추정됩니다\./g, '추정된다.'],
        [/관찰됩니다\./g, '관찰된다.'],
        [/시사합니다\./g, '시사한다.'],
        [/확인되었습니다\./g, '확인되었다.'],
        [/산출되었습니다\./g, '산출되었다.'],
        [/분포입니다\./g, '분포이다.'],
        [/권고합니다\./g, '권고함.'],
        [/유도하십시오\./g, '유도할 것을 권고함.'],
        [/얻을 수 있습니다\./g, '얻을 수 있음.'],
        [/실행하십시오\./g, '실행할 필요가 있음.'],
        [/완화하십시오\./g, '완화할 것을 요함.'],
        [/가동하십시오\./g, '가동함이 타당함.'],
        [/정립하십시오\./g, '정립할 필요가 있음.'],
        [/투입하십시오\./g, '투입할 것을 제언함.'],
        [/의무화하십시오\./g, '의무화할 것을 권고함.'],
        [/전파하십시오\./g, '전파할 필요가 있음.'],
        [/부여하십시오\./g, '부여할 것을 제언함.'],
        [/끌어올리십시오\./g, '끌어올려야 함.'],
        [/삼으십시오\./g, '삼아야 함.'],
        [/모니터링하십시오\./g, '모니터링해야 함.'],
        [/포착하십시오\./g, '포착할 것을 권고함.'],
        [/확대하십시오\./g, '확대해야 함.'],
        [/구축하십시오\./g, '구축할 것을 제언함.'],
        [/마련하십시오\./g, '마련해야 함.'],
        [/극대화하십시오\./g, '극대화할 것을 요함.'],
        [/절감하십시오\./g, '절감해야 함.'],
        [/정착시키십시오\./g, '정착시킬 것을 권고함.'],
        [/단행하십시오\./g, '단행해야 함.'],
        [/점검하십시오\./g, '점검할 것을 요함.'],
        [/가속화하십시오\./g, '가속화할 필요가 있음.'],
        [/감지되었습니다\./g, '감지되었다.'],
        [/발견되지 않았습니다\./g, '발견되지 않았다.'],
        [/입증했습니다\./g, '입증하였다.'],
        [/수립하였습니다\./g, '수립하였다.'],
        [/정의하였습니다\./g, '정의하였다.']
    ],
    practical: [
        [/집계되었습니다\./g, '집계되었어요.'],
        [/형성하고 있습니다\./g, '형성하고 있어요.'],
        [/기록하고 있습니다\./g, '기록하고 있어요.'],
        [/포착하였습니다\./g, '포착했어요.'],
        [/제언합니다\./g, '제안드려요.'],
        [/제안합니다\./g, '제안드려요.'],
        [/차지하고 있습니다\./g, '차지하고 있어요.'],
        [/주효합니다\./g, '효과적이에요.'],
        [/구조입니다\./g, '구조예요.'],
        [/필요합니다\./g, '필요해요.'],
        [/낮습니다\./g, '낮아요.'],
        [/높습니다\./g, '높아요.'],
        [/보입니다\./g, '보여줘요.'],
        [/상태입니다\./g, '상태예요.'],
        [/두드러집니다\./g, '두드러져요.'],
        [/분석됩니다\./g, '분석돼요.'],
        [/판단됩니다\./g, '판단돼요.'],
        [/기대됩니다\./g, '기대돼요.'],
        [/추정됩니다\./g, '추정돼요.'],
        [/관찰됩니다\./g, '관찰돼요.'],
        [/시사합니다\./g, '시사해요.'],
        [/확인되었습니다\./g, '확인되었어요.'],
        [/산출되었습니다\./g, '산출되었어요.'],
        [/권고합니다\./g, '추천드려요.'],
        [/하십시오\./g, '해보시는 것을 추천드려요.'],
        [/얻을 수 있습니다\./g, '얻으실 수 있어요.'],
        [/감지되었습니다\./g, '감지되었어요.'],
        [/발견되지 않았습니다\./g, '발견되지 않았어요.'],
        [/입증했습니다\./g, '입증했어요.'],
        [/수립하였습니다\./g, '수립했어요.'],
        [/정의하였습니다\./g, '정의했어요.']
    ],
    consulting: [
        [/집계되었습니다\./g, '도출되었습니다.'],
        [/제언합니다\./g, '전략적으로 제언드립니다.'],
        [/제안합니다\./g, '전략적으로 제안드립니다.'],
        [/하십시오\./g, '할 것을 강력히 권고드립니다.'],
        [/구조입니다\./g, '구조로 분석됩니다.'],
        [/두드러집니다\./g, '핵심 레버리지 포인트로 사료됩니다.'],
        [/필요합니다\./g, '필수적인 전략 과제로 판단됩니다.'],
        [/기대됩니다\./g, '창출될 것으로 전망됩니다.']
    ],
    audit: [
        [/집계되었습니다\./g, '확인·검증되었습니다.'],
        [/제언합니다\./g, '즉시 조치 권고안을 송부합니다.'],
        [/제안합니다\./g, '시정 조치 권고안을 제시합니다.'],
        [/하십시오\./g, '에 대해 즉시 시정 조치 요망합니다.'],
        [/두드러집니다\./g, '집중 위험 요소로 지적됩니다.'],
        [/필요합니다\./g, '긴급 감사가 요구됩니다.'],
        [/확인되었습니다\./g, '감사 증적으로 확인되었습니다.']
    ],
    inspirational: [
        [/집계되었습니다\./g, '달성해냈습니다!'],
        [/기록하고 있습니다\./g, '폭발적으로 질주하고 있습니다!'],
        [/제언합니다\./g, '공격적인 성장 액션을 제안합니다!'],
        [/제안합니다\./g, '과감한 스케일업 액션을 제안합니다!'],
        [/하십시오\./g, '하여 성장 모멘텀을 한계 돌파하십시오!'],
        [/두드러집니다\./g, '압도적인 초격차를 만들어내고 있습니다!']
    ],
    briefing: [
        [/집계되었습니다\./g, '집계됨.'],
        [/형성하고 있습니다\./g, '형성 중.'],
        [/기록하고 있습니다\./g, '기록 중.'],
        [/포착하였습니다\./g, '포착 완료.'],
        [/제언합니다\./g, '제언.'],
        [/제안합니다\./g, '제안.'],
        [/차지하고 있습니다\./g, '점유.'],
        [/구조입니다\./g, '구조.'],
        [/필요합니다\./g, '필요.'],
        [/두드러집니다\./g, '현저.'],
        [/분석됩니다\./g, '분석됨.'],
        [/판단됩니다\./g, '판단됨.'],
        [/기대됩니다\./g, '기대됨.'],
        [/확인되었습니다\./g, '확인됨.'],
        [/산출되었습니다\./g, '산출됨.'],
        [/관찰됩니다\./g, '관찰됨.'],
        [/하십시오\./g, '조치 요망.'],
        [/얻을 수 있습니다\./g, '달성 가능.'],
        [/감지되었습니다\./g, '감지됨.'],
        [/발견되지 않았습니다\./g, '이상 없음.']
    ]
};

function escapeHtml(value) {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function parseNumericCell(raw) {
    if (typeof raw === 'number') return Number.isFinite(raw) ? raw : NaN;
    const cleaned = String(raw ?? '').replace(/,/g, '').trim();
    if (!cleaned) return NaN;
    const num = Number(cleaned);
    return Number.isFinite(num) ? num : NaN;
}

function getPercentile(sortedAsc, p) {
    if (!sortedAsc.length) return 0;
    if (sortedAsc.length === 1) return sortedAsc[0];
    const idx = (sortedAsc.length - 1) * p;
    const lo = Math.floor(idx);
    const hi = Math.ceil(idx);
    if (lo === hi) return sortedAsc[lo];
    return sortedAsc[lo] + (sortedAsc[hi] - sortedAsc[lo]) * (idx - lo);
}

/**
 * 선택된 분석 어조(Tone)에 따라 본문 텍스트 문체 및 종결어미 변환
 */
export function applyToneToText(text, tone = 'formal') {
    if (!text || typeof text !== 'string') return text;
    const rules = TONE_REPLACEMENT_RULES[tone];
    if (!rules) return text;
    return rules.reduce((acc, [pattern, replacement]) => acc.replace(pattern, replacement), text);
}

/**
 * 툴바 내 상세 작성 옵션 상태 수집
 */
function getReportIncludeOptions(depth = 'detailed') {
    const isStandard = depth === 'standard';
    const readCheck = (id, fallback) => {
        const el = $(id);
        return el ? el.checked : fallback;
    };
    return {
        quality: !isStandard,
        distribution: !isStandard,
        trend: !isStandard && readCheck('opt-include-trend', true),
        multivariate: !isStandard,
        outliers: !isStandard,
        roadmap: !isStandard && readCheck('opt-include-roadmap', true),
        snapshot3d: readCheck('opt-include-3d', true)
    };
}

/**
 * 행 순서 / 시계열 기반 추세 및 모멘텀 통계 계산
 */
function computeTrendStats(items, isDate = false) {
    if (!items || items.length < 4) return null;
    const n = items.length;
    const mid = Math.floor(n / 2);
    const firstHalf = items.slice(0, mid);
    const secondHalf = items.slice(mid);

    const firstMean = firstHalf.reduce((s, d) => s + d.value, 0) / firstHalf.length;
    const secondMean = secondHalf.reduce((s, d) => s + d.value, 0) / secondHalf.length;
    const halfDelta = secondMean - firstMean;
    const halfChangePct = Math.abs(firstMean) > 1e-9 ? (halfDelta / Math.abs(firstMean)) * 100 : null;

    const firstItem = items[0];
    const lastItem = items[n - 1];
    const startEndDelta = lastItem.value - firstItem.value;
    const startEndPct = Math.abs(firstItem.value) > 1e-9 ? (startEndDelta / Math.abs(firstItem.value)) * 100 : null;

    // OLS 선형 추세 기울기 및 R^2
    const meanX = (n - 1) / 2;
    const meanY = items.reduce((s, d) => s + d.value, 0) / n;
    let sxx = 0, sxy = 0, syy = 0;
    for (let i = 0; i < n; i++) {
        const dx = i - meanX;
        const dy = items[i].value - meanY;
        sxx += dx * dx;
        sxy += dx * dy;
        syy += dy * dy;
    }
    const slope = sxx > 0 ? sxy / sxx : 0;
    const intercept = meanY - slope * meanX;
    const r2 = (sxx > 0 && syy > 0) ? Math.min(1, (sxy * sxy) / (sxx * syy)) : 0;
    const nextForecast = intercept + slope * n;

    // 최고점/최저점 위치 및 연속 상승/하락
    let peak = items[0], trough = items[0];
    let stepDiffSum = 0, upSteps = 0, downSteps = 0;
    for (let i = 0; i < n; i++) {
        if (items[i].value > peak.value) peak = items[i];
        if (items[i].value < trough.value) trough = items[i];
        if (i > 0) {
            const diff = items[i].value - items[i - 1].value;
            stepDiffSum += Math.abs(diff);
            if (diff > 0) upSteps++;
            else if (diff < 0) downSteps++;
        }
    }
    const avgStepVolatility = stepDiffSum / (n - 1);
    const relSlopePct = Math.abs(meanY) > 1e-9 ? (slope / Math.abs(meanY)) * 100 : 0;
    const direction = relSlopePct > 1.0 ? '상승 추세' : (relSlopePct < -1.0 ? '하락 추세' : '횡보·안정 추세');

    return {
        isDate,
        firstMean,
        secondMean,
        halfDelta,
        halfChangePct,
        firstItem,
        lastItem,
        startEndDelta,
        startEndPct,
        slope,
        relSlopePct,
        r2,
        nextForecast,
        peak,
        trough,
        upSteps,
        downSteps,
        avgStepVolatility,
        direction
    };
}

/**
 * 4등급(Tier S/A/B/C) 및 5구간 히스토그램 분포 계산
 */
function computeDistributionBreakdown(sortedDesc, valuesAsc, sum, min, max) {
    const n = sortedDesc.length;
    const positiveSum = sortedDesc.reduce((acc, d) => acc + Math.max(0, d.value), 0);
    const shareDenom = sum > 0 ? sum : (positiveSum > 0 ? positiveSum : 1);

    const tierConfigs = [
        { name: 'S등급 (상위 0~25%)', start: 0, end: Math.max(1, Math.ceil(n * 0.25)) },
        { name: 'A등급 (상위 25~50%)', start: Math.max(1, Math.ceil(n * 0.25)), end: Math.max(1, Math.ceil(n * 0.50)) },
        { name: 'B등급 (하위 25~50%)', start: Math.max(1, Math.ceil(n * 0.50)), end: Math.max(1, Math.ceil(n * 0.75)) },
        { name: 'C등급 (최하위 25%)', start: Math.max(1, Math.ceil(n * 0.75)), end: n }
    ];

    const tiers = tierConfigs.map(cfg => {
        const slice = sortedDesc.slice(cfg.start, cfg.end);
        const tCount = slice.length;
        const tSum = slice.reduce((a, b) => a + b.value, 0);
        const tMean = tCount > 0 ? tSum / tCount : 0;
        const tShare = shareDenom > 0 ? (tSum / shareDenom) * 100 : 0;
        return { name: cfg.name, count: tCount, sum: tSum, mean: tMean, share: tShare };
    }).filter(t => t.count > 0);

    const bins = [];
    const range = max - min;
    const binCount = 5;
    if (range > 0 && n >= 3) {
        const step = range / binCount;
        for (let b = 0; b < binCount; b++) {
            const lo = min + b * step;
            const hi = b === binCount - 1 ? max : min + (b + 1) * step;
            const inBin = valuesAsc.filter(v => (b === binCount - 1 ? v >= lo && v <= hi : v >= lo && v < hi));
            bins.push({
                label: `${fmt(Math.round(lo))} ~ ${fmt(Math.round(hi))}`,
                count: inBin.length,
                pct: (inBin.length / n) * 100
            });
        }
    }

    return { tiers, bins };
}

/**
 * 데이터 특성에 따른 AI 추천 보고서 유형 및 어조 배지 UI 갱신
 */
export function updateReportRecommendationUI() {
    if (!appState.parsedData || !appState.analysisResult) return null;
    const yAxisSelect = $('y-axis-select');
    const xAxisSelect = $('x-axis-select');
    const yIdx = parseInt(yAxisSelect ? yAxisSelect.value : (appState.analysisResult.numericCols[0] || 0));
    const xIdx = parseInt(xAxisSelect ? xAxisSelect.value : 0);
    const yColName = appState.parsedData.headers[yIdx] || '값';
    const numStat = appState.analysisResult.numericStats?.[yColName];
    if (!numStat) return null;

    const count = numStat.count || appState.parsedData.rows.length;
    const mean = numStat.mean || 0;
    const median = numStat.median || mean;
    const stddev = numStat.stddev || 0;
    const cv = Math.abs(mean) > 1e-9 ? (stddev / Math.abs(mean)) * 100 : 0;
    const values = appState.parsedData.rows.map(r => parseNumericCell(r[yIdx])).filter(v => !isNaN(v)).sort((a, b) => a - b);
    const q1 = getPercentile(values, 0.25);
    const q3 = getPercentile(values, 0.75);
    const iqr = Math.max(q3 - q1, 0.0001);
    const upperLimit = q3 + 1.5 * iqr;
    const lowerLimit = q1 - 1.5 * iqr;

    const outliers = values.filter(v => v > upperLimit || v < lowerLimit);
    const descValues = [...values].reverse();
    const sum = numStat.sum ?? descValues.reduce((a, b) => a + b, 0);
    const top20Count = Math.max(1, Math.round(count * 0.2));
    const top20Sum = descValues.slice(0, top20Count).reduce((a, b) => a + b, 0);
    const top20Share = sum > 0 ? ((top20Sum / sum) * 100).toFixed(1) : '0';
    const topBottomRatio = descValues.length > 1 && descValues[descValues.length - 1] > 0
        ? (descValues[0] / descValues[descValues.length - 1]).toFixed(1)
        : '1.0';

    const rec = inferBestReportType({
        yColName, count, mean, median, cv, outliers, top20Share, topBottomRatio,
        isDate: appState.analysisResult.dateCols?.includes(xIdx)
    });

    const toneRec = inferBestReportTone(rec.type, { yColName, cv, outliers });

    // 사이드바 배지 업데이트
    const sidebarBadge = $('ai-recommended-report-badge');
    const sidebarName = $('recommended-report-type-name');
    const sidebarReason = $('recommended-report-type-reason');
    if (sidebarBadge && sidebarName) {
        sidebarName.textContent = rec.name;
        if (sidebarReason) sidebarReason.textContent = `${rec.reason} (어조: ${toneRec.name.split(' ')[1] || '맞춤'})`;
        sidebarBadge.style.display = 'block';
    }

    // 모달 내 통합 추천 알림 바 업데이트
    const recommendRow = $('ai-toolbar-recommend-row');
    const detectedReason = $('ai-report-detected-reason');
    const toneReasonBox = $('ai-tone-detected-reason');
    const depthReasonBox = $('ai-depth-detected-reason');
    const depthSelect = $('ai-report-depth');
    if (detectedReason) {
        detectedReason.innerHTML = `<strong>[유형]</strong> ${rec.name}`;
    }
    if (toneReasonBox) {
        toneReasonBox.innerHTML = `&nbsp;•&nbsp; <strong>[어조]</strong> ${toneRec.name}`;
    }
    if (depthReasonBox) {
        const rawDepth = depthSelect ? depthSelect.value : 'auto';
        const resolvedAutoDepth = count >= 4 ? '5단계 초정밀(전수 감사)' : '4단계 종합 감사';
        depthReasonBox.innerHTML = rawDepth === 'auto'
            ? `&nbsp;•&nbsp; <strong>[깊이]</strong> 🤖 ${resolvedAutoDepth} 자동 적용`
            : `&nbsp;•&nbsp; <strong>[깊이]</strong> ${DEPTH_LABELS[rawDepth] || rawDepth}`;
    }
    if (recommendRow) {
        recommendRow.style.display = 'flex';
    }

    return { typeRec: rec, toneRec };
}

/**
 * AI 리포트 스튜디오 모달 열기 및 자동 작성
 */
export async function openAiReportStudio(options = {}) {
    if (!appState.parsedData || !appState.analysisResult) {
        showToast('⚠️ <strong>데이터 필요:</strong> 먼저 CSV 또는 엑셀 파일을 업로드해 주세요.');
        return;
    }
    const aiReportModal = $('ai-report-modal');
    if (aiReportModal) {
        aiReportModal.style.display = 'flex';
        updateReportRecommendationUI();
        await generateAIReport(options);
    }
}

/**
 * 프로그레스 바 상태 갱신
 */
function setReportProgress(percent, text) {
    const aiProgressBarFill = $('ai-progress-bar-fill');
    const aiProgressText = $('ai-progress-text');
    if (aiProgressBarFill) aiProgressBarFill.style.width = `${percent}%`;
    if (aiProgressText) aiProgressText.textContent = text;
}

/**
 * 🖨️ A4 인쇄 및 PDF 저장
 */
export function printCurrentReport() {
    const aiReportContent = $('ai-report-content');
    const reportContainer = $('print-report-container');
    if (!aiReportContent || !aiReportContent.innerHTML.trim()) {
        showToast('⚠️ 인쇄할 보고서가 없습니다. 먼저 보고서를 작성해 주세요.');
        return;
    }
    if (!reportContainer) return;

    reportContainer.innerHTML = aiReportContent.innerHTML;
    reportContainer.style.display = 'block';

    showToast('📑 <strong>A4 인쇄 창</strong>이 열렸습니다. [대상: PDF로 저장]을 선택하시면 PDF 파일로 보관하실 수 있습니다!');

    setTimeout(() => {
        window.print();
    }, 250);

    window.onafterprint = () => {
        reportContainer.style.display = 'none';
    };
}

/**
 * 현재 보고서 DOM을 독립 실행 가능한 단일 HTML 문서 문자열로 직렬화
 */
export function buildStandaloneReportHTML(reportEl, fallbackTitle = 'AI 분석 보고서') {
    if (!reportEl) return '';
    const clone = reportEl.cloneNode(true);
    clone.querySelectorAll('[contenteditable]').forEach(el => el.removeAttribute('contenteditable'));
    clone.querySelectorAll('.report-edit-banner').forEach(el => el.remove());

    const rawTitle = clone.querySelector('.report-main-title')?.textContent?.trim() || fallbackTitle;
    const safeTitle = rawTitle.replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

    return `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${safeTitle}</title>
<style>
  *, *::before, *::after { box-sizing: border-box; }
  body {
    margin: 0;
    padding: 28px 16px;
    background: #e2e8f0;
    color: #0f172a;
    font-family: 'Pretendard', -apple-system, BlinkMacSystemFont, 'Malgun Gothic', sans-serif;
    line-height: 1.6;
  }
  .ai-report-paper {
    width: 100%;
    max-width: 840px;
    margin: 0 auto;
    background: #ffffff;
    color: #0f172a;
    border-radius: 10px;
    border: 1px solid #cbd5e1;
    box-shadow: 0 12px 36px rgba(15, 23, 42, 0.12);
    padding: 40px 46px 56px 46px;
  }
  .report-doc-top {
    display: flex; justify-content: space-between; align-items: center;
    border-bottom: 2px solid #0f172a; padding-bottom: 8px; margin-bottom: 14px;
    font-size: 11px; color: #475569; font-weight: 600;
  }
  .report-doc-confidential { color: #dc2626; font-weight: 800; letter-spacing: 0.5px; }
  .report-doc-header {
    border-bottom: 2px solid #4f46e5; padding-bottom: 14px; margin-bottom: 20px;
    display: flex; justify-content: space-between; align-items: flex-end; gap: 16px; flex-wrap: wrap;
  }
  .report-main-title { margin: 0 0 6px 0; font-size: 22px; font-weight: 900; color: #0f172a; line-height: 1.3; }
  .report-sub-title { margin: 0; font-size: 12px; color: #475569; font-weight: 500; }
  .report-doc-meta { text-align: right; font-size: 11px; color: #334155; line-height: 1.5; }
  .report-meta-tag {
    display: inline-block; background: #e0e7ff; color: #3730a3;
    padding: 2px 7px; border-radius: 4px; font-size: 10px; font-weight: 700; margin-top: 4px;
  }
  .report-section { margin-bottom: 22px; }
  .report-section-title {
    font-size: 14px; font-weight: 800; color: #0f172a; margin: 0 0 10px 0;
    display: flex; align-items: center; gap: 6px; border-left: 4px solid #4f46e5; padding-left: 8px;
  }
  .report-exec-box {
    background: #f8fafc; border: 1px solid #e2e8f0; border-left: 4px solid #3b82f6;
    border-radius: 6px; padding: 14px 16px; font-size: 12.5px; line-height: 1.7; color: #1e293b;
  }
  .report-custom-focus-box {
    background: #eef2ff; border: 1px solid #c7d2fe; border-left: 4px solid #6366f1;
    border-radius: 6px; padding: 12px 16px; font-size: 12px; line-height: 1.65; color: #1e1b4b;
  }
  .report-stats-grid-8 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
  .report-kpi-card {
    background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 8px 10px; text-align: center;
  }
  .report-kpi-label { font-size: 10px; color: #475569; font-weight: 700; margin-bottom: 3px; }
  .report-kpi-val { font-size: 15px; font-weight: 800; color: #4338ca; }
  .report-visual-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .report-visual-card { border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; background: #f8fafc; }
  .report-visual-card h5 { margin: 0 0 6px 0; font-size: 11px; font-weight: 700; color: #1e293b; }
  .report-visual-card img {
    width: 100%; height: 180px; object-fit: contain; border-radius: 6px; background: #0f172a; display: block;
  }
  .report-visual-caption { margin-top: 6px; font-size: 10px; color: #64748b; text-align: center; }
  .report-visual-card-header {
    display: flex; justify-content: space-between; align-items: center;
    margin-bottom: 8px; padding-bottom: 6px; border-bottom: 1px solid #e2e8f0;
  }
  .report-visual-card-header h5 { margin: 0; font-size: 12px; font-weight: 700; color: #0f172a; }
  .report-visual-badge {
    font-size: 10px; font-weight: 700; color: #4f46e5; background: #e0e7ff; padding: 2px 7px; border-radius: 4px;
  }
  .report-chart-img-wrap {
    width: 100%; min-height: 220px; display: flex; align-items: center; justify-content: center;
    background: #ffffff; border: 1px solid #e2e8f0; border-radius: 6px; padding: 10px;
  }
  .report-2d-chart-img { max-width: 100%; max-height: 300px; width: auto !important; height: auto !important; background: transparent !important; }
  .report-deep-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .report-deep-card {
    background: #faf5ff; border: 1px solid #e9d5ff; border-radius: 6px; padding: 12px;
    font-size: 11.5px; line-height: 1.6; color: #581c87;
  }
  .report-deep-card.warning { background: #fffbeb; border-color: #fef3c7; color: #92400e; }
  .report-deep-card.success { background: #f0fdf4; border-color: #bbf7d0; color: #166534; }
  .report-deep-card.info { background: #eff6ff; border-color: #bfdbfe; color: #1e40af; }
  .report-deep-title { font-size: 12px; font-weight: 800; margin-bottom: 4px; }
  .report-table-scroll { width: 100%; overflow-x: auto; }
  .report-table { width: 100%; border-collapse: collapse; font-size: 11px; margin-top: 10px; background: #ffffff; color: #0f172a; }
  .report-table th, .report-table td { border: 1px solid #cbd5e1; padding: 6px 10px; text-align: left; }
  .report-table th { background: #f1f5f9; color: #334155; font-weight: 700; }
  .report-table tr:nth-child(even) td { background: #f8fafc; }
  .report-hist-track { width: 100%; min-width: 72px; height: 8px; background: #e2e8f0; border-radius: 999px; overflow: hidden; }
  .report-hist-fill { height: 100%; background: linear-gradient(90deg, #4f46e5, #06b6d4); border-radius: 999px; }
  .report-badge-tag { display: inline-block; padding: 2px 6px; border-radius: 4px; font-size: 10px; font-weight: 700; }
  .report-badge-tag.high { background: #fef3c7; color: #92400e; border: 1px solid #fcd34d; }
  .report-badge-tag.low { background: #fee2e2; color: #991b1b; border: 1px solid #fca5a5; }
  .report-badge-tag.target { background: #e0e7ff; color: #3730a3; border: 1px solid #a5b4fc; }
  .report-recom-list { display: flex; flex-direction: column; gap: 8px; }
  .report-recom-item {
    background: #f8fafc; border: 1px solid #e2e8f0; border-left: 3px solid #10b981;
    border-radius: 6px; padding: 10px 14px; font-size: 12px; line-height: 1.6; color: #1e293b;
    display: flex; gap: 10px;
  }
  .report-recom-badge {
    background: #10b981; color: #fff; font-weight: 800; font-size: 10px; border-radius: 50%;
    width: 18px; height: 18px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; margin-top: 2px;
  }
  .report-recom-content { flex: 1; }
  .report-approval-block { margin-top: 26px; display: flex; justify-content: flex-end; }
  .report-approval-table { border-collapse: collapse; font-size: 10px; text-align: center; }
  .report-approval-table th, .report-approval-table td { border: 1px solid #cbd5e1; padding: 3px 12px; }
  .report-approval-table th { background: #f1f5f9; color: #475569; font-weight: 600; }
  .report-approval-table td.sign-cell { height: 38px; color: #94a3b8; vertical-align: middle; }
  code { background: #f1f5f9; color: #3730a3; padding: 1px 5px; border-radius: 4px; font-size: 0.9em; }
  @media (max-width: 720px) {
    .ai-report-paper { padding: 22px 18px; }
    .report-stats-grid-8 { grid-template-columns: repeat(2, 1fr); }
    .report-visual-grid, .report-deep-grid { grid-template-columns: 1fr; }
  }
  @media print {
    body { background: #ffffff; padding: 0; }
    .ai-report-paper { box-shadow: none; border: none; padding: 0; max-width: 100%; }
    .report-kpi-card, .report-visual-card, .report-deep-card, .report-approval-block { break-inside: avoid; }
    @page { size: A4 portrait; margin: 10mm 12mm; }
  }
</style>
</head>
<body>
  <main class="ai-report-paper">
    <div class="ai-report-content">
      ${clone.innerHTML}
    </div>
  </main>
</body>
</html>`;
}

/**
 * 💾 보고서를 독립 실행 가능한 단일 HTML 파일로 다운로드
 */
export function exportReportAsHTML() {
    const aiReportContent = $('ai-report-content');
    if (!aiReportContent || !aiReportContent.innerText.trim()) {
        showToast('⚠️ 저장할 보고서 내용이 없습니다. 먼저 보고서를 작성해 주세요.');
        return false;
    }

    const html = buildStandaloneReportHTML(aiReportContent);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const rawTitle = aiReportContent.querySelector('.report-main-title')?.textContent?.trim() || 'AI_분석보고서';
    const safeTitle = rawTitle.replace(/[^\w가-힣-]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 40) || 'AI_분석보고서';
    const now = new Date();
    const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}_${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}`;

    const a = document.createElement('a');
    a.href = url;
    a.download = `${safeTitle}_${stamp}.html`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);

    showToast('💾 <strong>단일 HTML 보고서 저장 완료!</strong> 오프라인에서도 브라우저로 바로 열어보실 수 있습니다.');
    return true;
}

/**
 * 현재 렌더링된 보고서를 구조화된 Markdown 문자열로 변환
 */
function convertReportElementToMarkdown(rootEl) {
    if (!rootEl) return '';
    const lines = [];

    const title = rootEl.querySelector('.report-main-title')?.textContent?.trim();
    const subtitle = rootEl.querySelector('.report-sub-title')?.textContent?.trim();
    const docNum = rootEl.querySelector('.report-doc-num')?.textContent?.trim();
    if (title) lines.push(`# ${title}`);
    if (subtitle) lines.push(`> ${subtitle}`);
    if (docNum) lines.push(`- ${docNum}`);

    const metaItems = rootEl.querySelectorAll('.report-doc-meta > div');
    metaItems.forEach(div => {
        const txt = div.textContent.trim();
        if (txt) lines.push(`- ${txt}`);
    });
    lines.push('');

    const tableToMd = (table) => {
        const out = [];
        const rows = Array.from(table.querySelectorAll('tr'));
        rows.forEach((tr, idx) => {
            const cells = Array.from(tr.querySelectorAll('th, td')).map(c =>
                c.textContent.replace(/\s+/g, ' ').trim().replace(/\|/g, '\\|')
            );
            if (!cells.length) return;
            out.push(`| ${cells.join(' | ')} |`);
            if (idx === 0) {
                out.push(`| ${cells.map(() => '---').join(' | ')} |`);
            }
        });
        return out.join('\n');
    };

    const sections = rootEl.querySelectorAll('.report-section');
    sections.forEach(sec => {
        const heading = sec.querySelector('.report-section-title')?.textContent?.trim();
        if (heading) {
            lines.push(`## ${heading}`);
            lines.push('');
        }

        // KPI 카드
        const kpis = sec.querySelectorAll('.report-kpi-card');
        if (kpis.length) {
            kpis.forEach(card => {
                const k = card.querySelector('.report-kpi-label')?.textContent?.trim();
                const v = card.querySelector('.report-kpi-val')?.textContent?.trim();
                if (k && v) lines.push(`- **${k}**: ${v}`);
            });
            lines.push('');
        }

        // 요약 박스
        const execBox = sec.querySelector('.report-exec-box');
        if (execBox) {
            const ps = execBox.querySelectorAll('p');
            if (ps.length) {
                ps.forEach(p => {
                    const t = p.textContent.replace(/\s+/g, ' ').trim();
                    if (t) { lines.push(t); lines.push(''); }
                });
            } else {
                lines.push(execBox.textContent.replace(/\s+/g, ' ').trim(), '');
            }
        }

        // 사용자 맞춤 브리핑 박스
        const customBox = sec.querySelector('.report-custom-focus-box');
        if (customBox) {
            customBox.querySelectorAll('p, li').forEach(el => {
                const t = el.textContent.replace(/\s+/g, ' ').trim();
                if (t) lines.push(el.tagName === 'LI' ? `- ${t}` : t);
            });
            lines.push('');
        }

        // 심층 진단 카드
        const deepCards = sec.querySelectorAll('.report-deep-card');
        if (deepCards.length) {
            deepCards.forEach(card => {
                const cardTitle = card.querySelector('.report-deep-title')?.textContent?.trim();
                if (cardTitle) lines.push(`### ${cardTitle}`);
                const listItems = card.querySelectorAll('li');
                if (listItems.length) {
                    listItems.forEach(li => lines.push(`- ${li.textContent.replace(/\s+/g, ' ').trim()}`));
                } else {
                    const cloned = card.cloneNode(true);
                    cloned.querySelector('.report-deep-title')?.remove();
                    const bodyText = cloned.textContent.replace(/\s+/g, ' ').trim();
                    if (bodyText) lines.push(bodyText);
                }
                lines.push('');
            });
        }

        // 테이블 (card 외부/내부 모두 포함)
        const tables = sec.querySelectorAll('table.report-table');
        tables.forEach(tbl => {
            const subTitle = tbl.previousElementSibling?.classList?.contains('report-deep-title')
                ? tbl.previousElementSibling.textContent.trim()
                : '';
            if (subTitle) lines.push(`### ${subTitle}`);
            lines.push(tableToMd(tbl), '');
        });

        // 전략 제언 리스트
        const recoms = sec.querySelectorAll('.report-recom-item');
        if (recoms.length) {
            recoms.forEach((item, idx) => {
                const content = item.querySelector('.report-recom-content')?.textContent?.replace(/\s+/g, ' ').trim();
                if (content) lines.push(`${idx + 1}. ${content}`);
            });
            lines.push('');
        }
    });

    return lines.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

/**
 * ✨ AI 보고서 자동 작성 메인 컨트롤러
 */
export async function generateAIReport(options = {}) {
    const aiReportType = $('ai-report-type');
    const aiReportTone = $('ai-report-tone');
    const aiReportEngine = $('ai-report-engine');
    const aiGenerationProgress = $('ai-generation-progress');
    const aiReportContent = $('ai-report-content');
    const xAxisSelect = $('x-axis-select');
    const yAxisSelect = $('y-axis-select');
    const fileNameDisplay = $('file-name');
    const customFocusInput = $('ai-report-custom-focus');

    try {
        if (!appState.parsedData || !appState.analysisResult) {
            showToast('⚠️ 분석할 데이터가 없습니다.');
            return;
        }

        const type = aiReportType ? aiReportType.value : 'business';
        const typeLabel = aiReportType?.selectedOptions?.[0]?.textContent || '종합 경영·비즈니스 전략 보고서';
        const tone = aiReportTone ? aiReportTone.value : 'formal';
        const engine = aiReportEngine ? aiReportEngine.value : 'builtin';
        const rawDepth = $('ai-report-depth')?.value || 'auto';
        let depth = rawDepth === 'auto' ? 'ultra' : rawDepth;
        const customFocus = customFocusInput ? customFocusInput.value.trim() : '';
        let includeOpts = getReportIncludeOptions(depth);

        if (aiGenerationProgress) aiGenerationProgress.style.display = 'block';
        setReportProgress(15, '1단계: 데이터셋 품질 감사 및 기술통계·백분위 지표 산출 중...');

        const yIdx = parseInt(yAxisSelect ? yAxisSelect.value : (appState.analysisResult.numericCols?.[0] ?? 1));
        const xIdx = parseInt(xAxisSelect ? xAxisSelect.value : 0);
        const yColName = appState.parsedData.headers[yIdx] || '값';
        const xColName = appState.parsedData.headers[xIdx] || '항목';

        const rows = appState.parsedData.rows;
        let missingCount = 0;
        const items = [];
        rows.forEach((r, i) => {
            const parsedVal = parseNumericCell(r[yIdx]);
            if (isNaN(parsedVal)) {
                missingCount++;
                return;
            }
            items.push({
                label: String(r[xIdx] || `항목 #${i + 1}`),
                value: parsedVal,
                idx: i
            });
        });

        if (items.length === 0) {
            showToast('⚠️ 선택된 지표에 유효한 수치 데이터가 없습니다.');
            if (aiGenerationProgress) aiGenerationProgress.style.display = 'none';
            return;
        }

        await sleep(80);
        setReportProgress(38, '2단계: 1.5×IQR·Z-Score 이상치 탐지, 왜도·첨도 및 파레토 집중도 진단 중...');

        const sortedDesc = [...items].sort((a, b) => b.value - a.value);
        const values = sortedDesc.map(item => item.value).reverse(); // 오름차순
        const count = values.length;
        const sum = values.reduce((a, b) => a + b, 0);
        const mean = sum / count;
        const median = getPercentile(values, 0.5);
        const min = values[0];
        const max = values[count - 1];
        const range = max - min;
        const variance = values.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0) / count;
        const stddev = Math.sqrt(variance);
        const cv = Math.abs(mean) > 1e-9 ? ((stddev / Math.abs(mean)) * 100) : 0;

        // 데이터 품질 및 형태(왜도/첨도/절사평균)
        const zeroCount = values.filter(v => v === 0).length;
        const negativeCount = values.filter(v => v < 0).length;
        const uniqueLabelCount = new Set(items.map(d => d.label)).size;
        const duplicateLabelCount = count - uniqueLabelCount;

        let skewness = 0;
        let kurtosis = 0;
        if (stddev > 1e-9 && count >= 3) {
            skewness = values.reduce((acc, v) => acc + Math.pow((v - mean) / stddev, 3), 0) / count;
        }
        if (stddev > 1e-9 && count >= 4) {
            kurtosis = (values.reduce((acc, v) => acc + Math.pow((v - mean) / stddev, 4), 0) / count) - 3;
        }

        const trimCut = count >= 10 ? Math.max(1, Math.floor(count * 0.1)) : 0;
        const trimmedSlice = trimCut > 0 ? values.slice(trimCut, count - trimCut) : values;
        const trimmedMean = trimmedSlice.length
            ? trimmedSlice.reduce((a, b) => a + b, 0) / trimmedSlice.length
            : mean;

        const p10 = getPercentile(values, 0.10);
        const q1 = getPercentile(values, 0.25);
        const q3 = getPercentile(values, 0.75);
        const p90 = getPercentile(values, 0.90);
        const iqr = Math.max(q3 - q1, 0.0001);
        const upperLimit = q3 + 1.5 * iqr;
        const lowerLimit = q1 - 1.5 * iqr;
        const extremeUpper = q3 + 3.0 * iqr;
        const extremeLower = q1 - 3.0 * iqr;

        const enrichOutlier = (d, dir) => {
            const zScore = stddev > 1e-9 ? (d.value - mean) / stddev : 0;
            const isExtreme = d.value > extremeUpper || d.value < extremeLower;
            const fenceDiff = dir === 'high' ? d.value - upperLimit : lowerLimit - d.value;
            return { ...d, dir, zScore, isExtreme, fenceDiff };
        };
        const highOutliers = sortedDesc.filter(d => d.value > upperLimit).map(d => enrichOutlier(d, 'high'));
        const lowOutliers = [...sortedDesc].reverse().filter(d => d.value < lowerLimit).map(d => enrichOutlier(d, 'low'));
        const outliers = [...highOutliers, ...lowOutliers].sort((a, b) => Math.abs(b.zScore) - Math.abs(a.zScore));

        const top1 = sortedDesc[0] || { label: '항목 1', value: 0 };
        const top2 = sortedDesc[1] || top1;
        const top3 = sortedDesc[2] || top2;
        const bottom1 = sortedDesc[sortedDesc.length - 1] || top1;
        const bottom2 = sortedDesc[sortedDesc.length - 2] || bottom1;

        const positiveSum = sortedDesc.reduce((acc, cur) => acc + Math.max(0, cur.value), 0);
        const shareDenom = sum > 0 ? sum : (positiveSum > 0 ? positiveSum : 0);

        const top20Count = Math.max(1, Math.round(count * 0.2));
        const top20Sum = sortedDesc.slice(0, top20Count).reduce((acc, cur) => acc + cur.value, 0);
        const top20Share = shareDenom > 0 ? ((top20Sum / shareDenom) * 100).toFixed(1) : '0.0';
        const top1Share = shareDenom > 0 ? ((top1.value / shareDenom) * 100).toFixed(1) : '0.0';
        const top3Sum = sortedDesc.slice(0, Math.min(3, count)).reduce((acc, cur) => acc + cur.value, 0);
        const top3Share = shareDenom > 0 ? ((top3Sum / shareDenom) * 100).toFixed(1) : '0.0';
        const bottom20Count = Math.max(1, Math.round(count * 0.2));
        const bottom20Sum = sortedDesc.slice(-bottom20Count).reduce((acc, cur) => acc + cur.value, 0);
        const bottom20Share = shareDenom > 0 ? ((bottom20Sum / shareDenom) * 100).toFixed(1) : '0.0';
        const topBottomRatio = (bottom1 && bottom1.value > 0 && top1.value >= 0)
            ? (top1.value / bottom1.value).toFixed(1)
            : (bottom1 && bottom1.value === 0 ? '∞' : 'N/A(음수포함)');

        const isDateAxis = Boolean(appState.analysisResult?.dateCols?.includes(xIdx));
        const recommendedReport = inferBestReportType({
            yColName, count, mean, median, cv, outliers,
            top20Share, topBottomRatio: parseFloat(topBottomRatio) || 1,
            isDate: isDateAxis
        });

        let resolvedType = type;
        let resolvedTypeLabel = typeLabel;
        if (type === 'auto') {
            resolvedType = recommendedReport.type;
            resolvedTypeLabel = recommendedReport.name;
            const autoBadge = $('ai-report-auto-badge');
            if (autoBadge) autoBadge.textContent = 'AI 추천 적용';
            const reasonBox = $('ai-report-detected-reason');
            if (reasonBox) reasonBox.innerHTML = `<strong>[유형]</strong> ${recommendedReport.name}`;
        }

        const recommendedTone = inferBestReportTone(resolvedType, { yColName, cv, outliers });
        let resolvedTone = tone;
        let resolvedToneLabel = aiReportTone?.selectedOptions?.[0]?.textContent || '전문 비즈니스 격식체';
        if (tone === 'auto') {
            resolvedTone = recommendedTone.tone;
            resolvedToneLabel = recommendedTone.name;
            const toneBadge = $('ai-tone-auto-badge');
            if (toneBadge) toneBadge.textContent = 'AI 어조 적용';
            const toneReasonBox = $('ai-tone-detected-reason');
            if (toneReasonBox) toneReasonBox.innerHTML = `&nbsp;•&nbsp; <strong>[어조]</strong> ${recommendedTone.name}`;
        }

        const recommendRow = $('ai-toolbar-recommend-row');
        if (recommendRow && (type === 'auto' || tone === 'auto' || rawDepth === 'auto')) {
            recommendRow.style.display = 'flex';
        }

        if (rawDepth === 'auto') {
            depth = count >= 4 ? 'ultra' : 'comprehensive';
            includeOpts = getReportIncludeOptions(depth);
            const depthBadge = $('ai-depth-auto-badge');
            if (depthBadge) depthBadge.textContent = 'AI 심층 적용';
            const depthReasonBox = $('ai-depth-detected-reason');
            if (depthReasonBox) {
                depthReasonBox.innerHTML = `&nbsp;•&nbsp; <strong>[깊이]</strong> 🤖 ${DEPTH_LABELS[depth]} 자동 적용`;
            }
        }

        const aboveMeanCount = values.filter(v => v >= mean).length;
        const aboveMeanPct = count > 0 ? ((aboveMeanCount / count) * 100).toFixed(1) : '0.0';
        const hhi = shareDenom > 0
            ? Math.round(values.reduce((acc, v) => acc + Math.pow((Math.max(0, v) / shareDenom) * 100, 2), 0))
            : 0;

        // 추세 및 구간 분포 계산
        const trendStats = computeTrendStats(items, isDateAxis);
        const distBreakdown = computeDistributionBreakdown(sortedDesc, values, sum, min, max);

        // 다변량 교차 상관 및 전 컬럼 통계 요약
        let multiColAnalysis = null;
        const allNumCols = appState.analysisResult.numericCols || [];
        const otherNumCols = allNumCols.filter(ci => ci !== yIdx && ci !== xIdx);
        const allNumericSummaries = allNumCols.map(ci => {
            const name = appState.parsedData.headers[ci];
            const s = appState.analysisResult.numericStats?.[name];
            let rVal = null;
            if (ci === yIdx) {
                rVal = 1.0;
            } else {
                const pairs = rows
                    .map(r => [parseNumericCell(r[yIdx]), parseNumericCell(r[ci])])
                    .filter(([a, b]) => !isNaN(a) && !isNaN(b));
                if (pairs.length >= 3) {
                    const mx = pairs.reduce((acc, p) => acc + p[0], 0) / pairs.length;
                    const my = pairs.reduce((acc, p) => acc + p[1], 0) / pairs.length;
                    let num = 0, dx = 0, dy = 0;
                    for (const [a, b] of pairs) {
                        num += (a - mx) * (b - my);
                        dx += (a - mx) ** 2;
                        dy += (b - my) ** 2;
                    }
                    rVal = (dx > 0 && dy > 0) ? (num / Math.sqrt(dx * dy)) : 0;
                }
            }
            const colMean = s?.mean || 0;
            const colStd = s?.stddev || 0;
            const colCv = Math.abs(colMean) > 1e-9 ? (colStd / Math.abs(colMean)) * 100 : 0;
            return {
                name,
                isTarget: ci === yIdx,
                count: s?.count || 0,
                sum: s?.sum || 0,
                mean: colMean,
                median: s?.median || 0,
                min: s?.min ?? 0,
                max: s?.max ?? 0,
                stddev: colStd,
                cv: colCv,
                r: rVal
            };
        });

        if (otherNumCols.length > 0) {
            const correlations = allNumericSummaries.filter(c => !c.isTarget);
            multiColAnalysis = {
                names: correlations.map(c => c.name),
                correlations,
                allNumericSummaries,
                info: correlations.map(c =>
                    `${c.name}(총합: ${fmt(c.sum)}, 평균: ${fmt(Math.round(c.mean))}${c.r !== null ? `, 상관계수 r=${c.r.toFixed(2)}` : ''})`
                ).join(', ')
            };
        }

        await sleep(80);
        setReportProgress(68, '3단계: 다변량 교차 추론, 시나리오 시뮬레이션 및 심층 서술 생성 중...');

        const datasetMeta = {
            totalRows: rows.length,
            totalCols: appState.parsedData.headers.length,
            numericColCount: (appState.analysisResult.numericCols || []).length,
            categoryColCount: (appState.analysisResult.categoryCols || []).length,
            dateColCount: (appState.analysisResult.dateCols || []).length,
            missingCount,
            zeroCount,
            negativeCount,
            uniqueLabelCount,
            duplicateLabelCount,
            skewness,
            kurtosis,
            trimmedMean,
            p10,
            p90
        };

        // AI 자동 초정밀 모드에서 사용자 지정 지시가 비어 있으면 데이터 특성 기반 핵심 초점 자동 합성
        const autoFocusAngles = [];
        if (outliers.length > 0) autoFocusAngles.push(`이상치(${outliers.length}건) 원인 규명 및 데이터 품질 감사`);
        if (parseFloat(top20Share) >= 60) autoFocusAngles.push(`상위 집중도(${top20Share}%) 및 핵심 개체 이탈 리스크`);
        if (cv >= 45) autoFocusAngles.push(`변동성(CV ${cv.toFixed(1)}%) 완화 및 하위 25% 개선 ROI`);
        if (trendStats) autoFocusAngles.push(`전후반기 추세(${trendStats.direction}) 모멘텀 진단`);
        if (multiColAnalysis?.correlations?.length) autoFocusAngles.push(`다변량 핵심 연관 지표 교차 검증`);
        if (autoFocusAngles.length === 0) autoFocusAngles.push(`전체 분포 구조, 상·하위 벤치마킹 및 실행 KPI 로드맵`);
        const autoDetectedFocus = autoFocusAngles.join(', ');
        const effectiveCustomFocus = customFocus || (rawDepth === 'auto' ? autoDetectedFocus : '');

        const reportContext = {
            type: resolvedType,
            typeLabel: resolvedTypeLabel,
            tone: resolvedTone,
            toneLabel: resolvedToneLabel,
            depth,
            isAutoDepth: rawDepth === 'auto',
            customFocus: effectiveCustomFocus,
            isManualFocus: Boolean(customFocus),
            includeOpts,
            xColName,
            yColName,
            count,
            sum,
            mean,
            median,
            min,
            max,
            range,
            stddev,
            cv,
            top1,
            top2,
            top3,
            bottom1,
            bottom2,
            top20Count,
            top20Sum,
            top20Share,
            top1Share,
            top3Share,
            bottom20Count,
            bottom20Share,
            topBottomRatio,
            aboveMeanCount,
            aboveMeanPct,
            hhi,
            values,
            outliers,
            highOutliers,
            lowOutliers,
            q1,
            q3,
            iqr,
            upperLimit,
            lowerLimit,
            sortedDesc,
            trendStats,
            distBreakdown,
            multiColAnalysis,
            datasetMeta,
            fileName: appState.currentUploadedFile ? appState.currentUploadedFile.name : (fileNameDisplay?.textContent || '데이터 세트')
        };

        let aiGeneratedSections = null;
        let usedEngineLabel = '⚡ 내장 고성능 AI 엔진 (Deep Data Intelligence)';

        if (engine === 'gemini') {
            const geminiKey = localStorage.getItem('agy_gemini_api_key');
            if (geminiKey) {
                try {
                    setReportProgress(82, 'Google Gemini LLM에 심층 통계·지시사항을 전송하여 보고서를 생성하는 중...');
                    aiGeneratedSections = await callGeminiReportAPI(geminiKey, reportContext);
                    usedEngineLabel = '🌐 Google Gemini LLM';
                } catch (err) {
                    console.warn('Gemini API 호출 실패, 내장 AI 엔진으로 폴백:', err);
                    showToast('⚠️ Gemini API 연결 실패로 내장 고성능 AI 엔진으로 자동 전환되었습니다.');
                }
            } else {
                showToast('💡 Gemini API 키가 설정되지 않아 내장 고성능 AI 엔진으로 작성합니다.');
            }
        } else if (engine === 'openai') {
            const openaiKey = localStorage.getItem('agy_openai_api_key');
            if (openaiKey) {
                try {
                    setReportProgress(82, 'OpenAI GPT에 심층 통계·지시사항을 전송하여 보고서를 생성하는 중...');
                    aiGeneratedSections = await callOpenAIReportAPI(openaiKey, reportContext);
                    usedEngineLabel = '🌐 OpenAI GPT-4o-mini (LLM)';
                } catch (err) {
                    console.warn('OpenAI API 호출 실패, 내장 AI 엔진으로 폴백:', err);
                    showToast('⚠️ OpenAI API 연결 실패로 내장 고성능 AI 엔진으로 자동 전환되었습니다.');
                }
            } else {
                showToast('💡 OpenAI API 키가 설정되지 않아 내장 고성능 AI 엔진으로 작성합니다.');
            }
        }

        if (!aiGeneratedSections) {
            aiGeneratedSections = buildBuiltinAIReport(reportContext);
        } else {
            // LLM 응답 정규화 및 상세 정량 테이블/모듈 보강
            if (!aiGeneratedSections.customFocusInsight && effectiveCustomFocus) {
                aiGeneratedSections.customFocusInsight = buildCustomFocusInsight(reportContext);
            }
            if (depth !== 'standard' && !aiGeneratedSections.detailedBreakdownHtml) {
                aiGeneratedSections.detailedBreakdownHtml = buildDetailedBreakdownHtml(reportContext);
            }
        }

        await sleep(60);
        setReportProgress(96, '4단계: 3D/2D 시각화 스냅샷 합성 및 A4 보고서 레이아웃 렌더링 중...');

        // 2D 데이터 시각화 차트 스냅샷 캡처
        let snap2D = '';
        try {
            if (!appState.chart2d) {
                render2DChart();
            }
            if (appState.chart2d) {
                snap2D = appState.chart2d.toBase64Image('image/png', 1);
            }
            if (!snap2D) {
                const chartCanvas = $('chart-2d');
                if (chartCanvas) snap2D = chartCanvas.toDataURL('image/png');
            }
        } catch (e) {
            console.warn('2D 차트 스냅샷 추출 실패:', e);
        }

        // 3D 뷰포트 스냅샷 캡처 (옵션 활성화 시)
        let snap3D = '';
        if (includeOpts.snapshot3d && !appState.isLowSpecMode && appState.renderer && appState.scene && appState.camera) {
            try {
                appState.renderer.render(appState.scene, appState.camera);
                const candidate = appState.renderer.domElement?.toDataURL('image/png');
                if (candidate && candidate.startsWith('data:image/png') && candidate.length > 256) {
                    snap3D = candidate;
                }
            } catch (e) {
                console.warn('3D 뷰포트 스냅샷 추출 실패 (2D 단독 표출):', e);
            }
        }

        const now = new Date();
        const dateStr = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
        const docId = `DOC-${now.getFullYear()}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
        const fileNameStr = appState.currentUploadedFile ? appState.currentUploadedFile.name : (fileNameDisplay?.textContent || '데이터 세트');

        const maxPreviewRows = depth === 'ultra' ? 25 : (depth === 'comprehensive' ? 20 : (depth === 'executive' ? 15 : 12));
        const maxPreviewCols = (depth === 'ultra' || depth === 'comprehensive') ? 8 : 6;
        const previewRows = appState.parsedData.rows.slice(0, maxPreviewRows);
        const previewHeaders = appState.parsedData.headers.slice(0, maxPreviewCols);
        let tableRowsHtml = '';
        previewRows.forEach(r => {
            tableRowsHtml += '<tr>';
            previewHeaders.forEach((_, ci) => {
                tableRowsHtml += `<td>${escapeHtml(r[ci] ?? '')}</td>`;
            });
            tableRowsHtml += '</tr>';
        });

        const depthBadgeLabel = DEPTH_LABELS[depth] || depth;

        const visualBlockHtml = snap3D ? `
            <div class="report-visual-grid">
                <div class="report-visual-card">
                    <h5>🧊 [${escapeHtml(xColName)}] × [${escapeHtml(yColName)}] 3D 공간 시각화 스냅샷</h5>
                    <img src="${snap3D}" alt="3D 공간 시각화 스냅샷">
                    <div class="report-visual-caption">▲ 현재 3D 대시보드 공간 모델링 뷰포트 캡처</div>
                </div>
                <div class="report-visual-card">
                    <h5>📊 [${escapeHtml(xColName)}] 기준 [${escapeHtml(yColName)}] 2D 분석 차트</h5>
                    ${snap2D ? `<img src="${snap2D}" alt="2D 데이터 시각화 차트" style="background:#fff;">` : `<div class="report-chart-empty">차트 이미지를 생성할 수 없습니다.</div>`}
                    <div class="report-visual-caption">▲ Chart.js 2D 정량 분포 및 항목 비교 차트</div>
                </div>
            </div>
        ` : `
            <div class="report-visual-card single-2d">
                <div class="report-visual-card-header">
                    <h5>📊 [${escapeHtml(xColName)}] 기준 [${escapeHtml(yColName)}] 다변량 2D 분석 차트</h5>
                    <span class="report-visual-badge">2D 고해상도 시각화</span>
                </div>
                ${snap2D ? `
                    <div class="report-chart-img-wrap">
                        <img src="${snap2D}" alt="2D 데이터 시각화 차트" class="report-2d-chart-img">
                    </div>
                ` : `
                    <div class="report-chart-empty">차트 이미지를 생성할 수 없습니다.</div>
                `}
                <div class="report-visual-caption">▲ ${escapeHtml(xColName)} 항목별 ${escapeHtml(yColName)} 지표 분포 및 수치 비교 (Chart.js 2D 시각화)</div>
            </div>
        `;

        const finalReportHtml = `
            <div class="report-doc-top">
                <span class="report-doc-confidential">● CONFIDENTIAL / 내부 경영·정밀 분석용</span>
                <span class="report-doc-num">문서번호: ${docId} · ${depthBadgeLabel}</span>
            </div>

            <div class="report-doc-header">
                <div class="report-title-area">
                    <h2 class="report-main-title report-editable" contenteditable="${appState.isReportEditMode}">${aiGeneratedSections.title}</h2>
                    <p class="report-sub-title report-editable" contenteditable="${appState.isReportEditMode}">${aiGeneratedSections.subtitle}</p>
                </div>
                <div class="report-doc-meta">
                    <div><strong>출력 일시:</strong> ${dateStr}</div>
                    <div><strong>분석 파일:</strong> ${escapeHtml(fileNameStr)}</div>
                    <div><strong>분석 대상:</strong> [X: ${escapeHtml(xColName)}] × [Y: ${escapeHtml(yColName)}]</div>
                    <div class="report-meta-tag">${usedEngineLabel} · ${depthBadgeLabel}</div>
                </div>
            </div>

            ${appState.isReportEditMode ? `
            <div class="report-edit-banner">
                <span>✏️ <strong>직접 편집 모드 활성화됨:</strong> 보고서 제목, 요약문, 심층 분석, 제언을 클릭하여 직접 수정할 수 있습니다.</span>
                <span style="font-size:11px; color:#3b82f6;">편집 완료 후 [🖨️ 인쇄 / PDF 저장]을 누르면 수정된 내용 그대로 출력됩니다.</span>
            </div>
            ` : ''}

            ${aiGeneratedSections.customFocusInsight ? `
            <!-- 섹션 0: 사용자 지정 중점 분석 브리핑 -->
            <div class="report-section">
                <div class="report-section-title">🎯 사용자 지정 중점 분석 브리핑 (Custom Focus Brief)</div>
                <div class="report-custom-focus-box report-editable" contenteditable="${appState.isReportEditMode}">
                    ${aiGeneratedSections.customFocusInsight}
                </div>
            </div>
            ` : ''}

            <!-- 섹션 1: 경영진 핵심 요약 -->
            <div class="report-section">
                <div class="report-section-title">💡 1. 핵심 경영진 브리핑 (Executive Summary)</div>
                <div class="report-exec-box report-editable" contenteditable="${appState.isReportEditMode}">
                    ${aiGeneratedSections.executiveSummary}
                </div>
            </div>

            <!-- 섹션 2: 8대 핵심 KPI 통계 대시보드 -->
            <div class="report-section">
                <div class="report-section-title">📊 2. 주요 핵심 통계 지표 (Key Performance Indicators)</div>
                <div class="report-stats-grid-8">
                    <div class="report-kpi-card">
                        <div class="report-kpi-label">유효 데이터 건수</div>
                        <div class="report-kpi-val">${count.toLocaleString()}건</div>
                    </div>
                    <div class="report-kpi-card">
                        <div class="report-kpi-label">합계 (Total Sum)</div>
                        <div class="report-kpi-val">${fmt(sum)}</div>
                    </div>
                    <div class="report-kpi-card">
                        <div class="report-kpi-label">평균값 (Mean)</div>
                        <div class="report-kpi-val">${fmt(Math.round(mean))}</div>
                    </div>
                    <div class="report-kpi-card">
                        <div class="report-kpi-label">중앙값 (Median)</div>
                        <div class="report-kpi-val">${fmt(Math.round(median))}</div>
                    </div>
                    <div class="report-kpi-card">
                        <div class="report-kpi-label">최대 실적치 (Max)</div>
                        <div class="report-kpi-val" style="color:#10b981;">${fmt(max)}</div>
                    </div>
                    <div class="report-kpi-card">
                        <div class="report-kpi-label">최저치 (Min)</div>
                        <div class="report-kpi-val" style="color:#ef4444;">${fmt(min)}</div>
                    </div>
                    <div class="report-kpi-card">
                        <div class="report-kpi-label">표준편차 (StdDev)</div>
                        <div class="report-kpi-val">${fmt(Math.round(stddev))}</div>
                    </div>
                    <div class="report-kpi-card">
                        <div class="report-kpi-label">변동계수 (CV)</div>
                        <div class="report-kpi-val" style="color:${cv > 50 ? '#f59e0b' : '#3b82f6'};">${cv.toFixed(1)}%</div>
                    </div>
                </div>
            </div>

            <!-- 섹션 3: 데이터 시각화 분석 차트 -->
            <div class="report-section">
                <div class="report-section-title">📈 3. ${snap3D ? '3D 공간 · 2D 통합 시각화 분석' : '2D 데이터 시각화 분석 차트'} (Data Visualization)</div>
                ${visualBlockHtml}
            </div>

            <!-- 섹션 4: AI 데이터 심층 진단 & 패턴 분석 -->
            <div class="report-section">
                <div class="report-section-title">🔍 4. AI 데이터 심층 진단 & 패턴 분석 (Deep Diagnostics)</div>
                <div class="report-deep-grid">
                    <div class="report-deep-card info report-editable" contenteditable="${appState.isReportEditMode}">
                        <div class="report-deep-title">📊 파레토(Pareto 80/20) 집중도 분석</div>
                        <div>${aiGeneratedSections.paretoDiagnostic}</div>
                    </div>
                    <div class="report-deep-card ${outliers.length > 0 ? 'warning' : 'success'} report-editable" contenteditable="${appState.isReportEditMode}">
                        <div class="report-deep-title">${outliers.length > 0 ? '⚠️ 1.5×IQR 이상치(Outlier) 정밀 진단' : '✅ 통계적 이상치 검증 완료'}</div>
                        <div>${aiGeneratedSections.outlierDiagnostic}</div>
                    </div>
                    <div class="report-deep-card report-editable" contenteditable="${appState.isReportEditMode}">
                        <div class="report-deep-title">🌊 분포 균일도 및 변동 위험도 (CV·왜도 분석)</div>
                        <div>${aiGeneratedSections.cvDiagnostic}</div>
                    </div>
                    <div class="report-deep-card report-editable" contenteditable="${appState.isReportEditMode}">
                        <div class="report-deep-title">⚖️ 상·하위 격차 및 스프레드 진단</div>
                        <div>${aiGeneratedSections.spreadDiagnostic}</div>
                    </div>
                </div>
            </div>

            ${aiGeneratedSections.deepNarrativeHtml ? `
            <!-- LLM 확장 심층 서술 -->
            <div class="report-section">
                <div class="report-section-title">🧠 4-0. AI 확장 심층 서술 및 구조적 인과 진단</div>
                <div class="report-exec-box report-editable" contenteditable="${appState.isReportEditMode}">
                    ${aiGeneratedSections.deepNarrativeHtml}
                </div>
            </div>
            ` : ''}

            ${aiGeneratedSections.detailedBreakdownHtml ? `
            <!-- 섹션 4-1: 심층 상세 정량 분석 -->
            <div class="report-section">
                <div class="report-section-title">🔬 4-1. 심층 상세 정량 분석 (품질 · 구간 분포 · 추세 · 다변량 · 이상치 감사 · 시뮬레이션)</div>
                <div class="report-editable" contenteditable="${appState.isReportEditMode}">
                    ${aiGeneratedSections.detailedBreakdownHtml}
                </div>
            </div>
            ` : ''}

            <!-- 섹션 5: AI 전략적 제언 및 실행 권고사항 -->
            <div class="report-section">
                <div class="report-section-title">🎯 5. AI 전략적 제언 및 비즈니스 실행 권고 (Action Items)</div>
                <div class="report-recom-list">
                    ${(aiGeneratedSections.recommendations || []).map((rec, idx) => `
                    <div class="report-recom-item">
                        <span class="report-recom-badge">${idx + 1}</span>
                        <div class="report-recom-content report-editable" contenteditable="${appState.isReportEditMode}">
                            <strong>${rec.title}:</strong> ${rec.desc}
                        </div>
                    </div>
                    `).join('')}
                </div>
            </div>

            <!-- 섹션 6: 로우 데이터 표 미리보기 -->
            <div class="report-section" style="margin-bottom: 10px;">
                <div class="report-section-title">📄 6. 분석 대상 데이터 표 미리보기 (상위 ${previewRows.length}행 / 전체 ${rows.length.toLocaleString()}행)</div>
                <div class="report-table-scroll">
                    <table class="report-table">
                        <thead>
                            <tr>${previewHeaders.map(h => `<th>${escapeHtml(h)}</th>`).join('')}</tr>
                        </thead>
                        <tbody>${tableRowsHtml}</tbody>
                    </table>
                </div>
            </div>

            <!-- 섹션 7: 공문서 승인 및 결재란 -->
            <div class="report-approval-block">
                <table class="report-approval-table">
                    <thead>
                        <tr>
                            <th>작성 엔진</th>
                            <th>데이터 검토</th>
                            <th>최종 승인</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td class="sign-cell">${usedEngineLabel.split(' ')[1] || 'AI Engine'}</td>
                            <td class="sign-cell">담당 분석관</td>
                            <td class="sign-cell">(인 / 서명)</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        `;

        if (aiReportContent) {
            aiReportContent.innerHTML = finalReportHtml;
        }

        setReportProgress(100, '✨ AI 맞춤형 상세 분석 보고서 작성 완료!');

        // 실시간 AI 텍스트 스트리밍 타이핑 연출
        if (options.stream !== false) {
            const execBox = aiReportContent?.querySelector('.report-exec-box');
            if (execBox && aiGeneratedSections.executiveSummary) {
                const rawHtml = aiGeneratedSections.executiveSummary;
                const paragraphs = rawHtml.match(/<p[\s\S]*?<\/p>/g) || [rawHtml];
                execBox.innerHTML = '<span class="ai-typing-cursor">▌ AI가 데이터를 심층 분석하여 요약 문장을 작성하고 있습니다...</span>';
                for (let i = 0; i < paragraphs.length; i++) {
                    await sleep(80);
                    const p = document.createElement('div');
                    p.className = 'ai-streamed-p';
                    p.innerHTML = paragraphs[i];
                    const cur = execBox.querySelector('.ai-typing-cursor');
                    if (cur) execBox.insertBefore(p, cur);
                    else execBox.appendChild(p);
                }
                const cur = execBox.querySelector('.ai-typing-cursor');
                if (cur) cur.remove();
            }
        }

        showToast('🎉 <strong>AI 상세 보고서 작성 완료!</strong> [📝 MD 복사] 또는 [🖨️ 인쇄 / PDF 저장]으로 바로 활용하실 수 있습니다.');
    } catch (err) {
        console.error('AI 보고서 작성 실패:', err);
        showToast('⚠️ AI 보고서 작성 중 예외가 발생했습니다: ' + (err.message || err));
    } finally {
        setTimeout(() => {
            if (aiGenerationProgress) aiGenerationProgress.style.display = 'none';
        }, 1200);
    }
}

/**
 * 사용자 중점 분석 지시어(Custom Focus)에 맞춘 맞춤형 분석 브리핑 생성
 */
function buildCustomFocusInsight(ctx) {
    const {
        customFocus, isManualFocus = true, isAutoDepth = false, tone, xColName, yColName, count, sum, mean, median, cv, hhi,
        top1, top2, top3, top20Share, top1Share, top3Share, bottom1, bottom20Share,
        topBottomRatio, outliers, q1, q3, trendStats, multiColAnalysis, datasetMeta, sortedDesc
    } = ctx;

    if (!customFocus || !customFocus.trim()) return '';

    const focusLower = customFocus.toLowerCase();
    const bullets = [];

    if (/리스크|위험|집중|의존|이탈|독점|파레토|risk|pareto/.test(focusLower)) {
        const remainMean = count > 1 ? (sum - top1.value) / (count - 1) : 0;
        bullets.push(`<li><strong>집중도 & 이탈 리스크 대응:</strong> 최상위 1위 <strong>[${escapeHtml(top1.label)}]</strong>(${fmt(top1.value)}, 점유율 ${top1Share}%) 및 Top 3 합계(${top3Share}%) 의존도가 핵심 변수입니다. 1위 이탈 시 잔여 평균은 ${fmt(Math.round(remainMean))}로 재편되며, HHI 지수는 <strong>${hhi.toLocaleString()}</strong>입니다.</li>`);
    }
    if (/추세|성장|증가|감소|모멘텀|시계열|분기|월|연도|trend|growth/.test(focusLower)) {
        if (trendStats) {
            const halfSign = (trendStats.halfChangePct ?? 0) >= 0 ? '+' : '';
            bullets.push(`<li><strong>구간 추세 & 성장 모멘텀:</strong> 전체 흐름은 <strong>${trendStats.direction}</strong>(기울기 ${fmt(Number(trendStats.slope.toFixed(2)))}, 설명력 R²=${trendStats.r2.toFixed(2)})이며, 전반기 평균(${fmt(Math.round(trendStats.firstMean))}) 대비 후반기 평균(${fmt(Math.round(trendStats.secondMean))})은 <strong>${trendStats.halfChangePct !== null ? `${halfSign}${trendStats.halfChangePct.toFixed(1)}%` : 'N/A'}</strong> 변동하였습니다.</li>`);
        } else {
            bullets.push(`<li><strong>성장·모멘텀 진단:</strong> 현재 표본 수(${count}개) 기준 평균 이상 개체가 전체의 ${ctx.aboveMeanPct}%를 차지하며, 상위 20%(${top20Share}%)의 견인력을 중위권으로 확산시키는 전략이 유효합니다.</li>`);
        }
    }
    if (/이상치|품질|결측|오류|검증|감사|outlier|anomaly|quality/.test(focusLower)) {
        bullets.push(`<li><strong>이상치 & 데이터 품질 감사:</strong> 총 ${datasetMeta.totalRows}행 중 유효 수치 ${count}건(결측/비수치 ${datasetMeta.missingCount}건, 0값 ${datasetMeta.zeroCount}건, 음수 ${datasetMeta.negativeCount}건)이며, 1.5×IQR 이탈 이상치는 <strong>${outliers.length}건</strong>입니다.</li>`);
    }
    if (/원가|비용|효율|절감|수익|마진|최적화|roi|cost|efficiency/.test(focusLower)) {
        const bottomQuartile = sortedDesc.filter(d => d.value < q1);
        const liftGain = bottomQuartile.reduce((acc, d) => acc + Math.max(0, median - d.value), 0);
        const liftPct = sum > 0 ? ((liftGain / sum) * 100).toFixed(1) : '0.0';
        bullets.push(`<li><strong>효율성 & ROI 레버리지:</strong> 하위 20%의 전체 기여도는 <strong>${bottom20Share}%</strong>에 그친 반면, 하위 25%(${bottomQuartile.length}개)를 중앙값(${fmt(Math.round(median))})으로 개선 시 <strong>+${fmt(Math.round(liftGain))} (+${liftPct}%)</strong> 순증 효과가 산출됩니다.</li>`);
    }
    if (/상관|관계|다변량|요인|비교|correlation|factor/.test(focusLower)) {
        if (multiColAnalysis?.correlations?.length) {
            const topCorr = [...multiColAnalysis.correlations]
                .filter(c => c.r !== null)
                .sort((a, b) => Math.abs(b.r) - Math.abs(a.r))[0];
            if (topCorr) {
                bullets.push(`<li><strong>핵심 동인(Driver) 교차 상관:</strong> <strong>${escapeHtml(yColName)}</strong>과 가장 밀접한 지표는 <strong>${escapeHtml(topCorr.name)}</strong>(상관계수 <code>r=${topCorr.r.toFixed(2)}</code>, R²=${(topCorr.r ** 2).toFixed(2)})로 확인되었습니다.</li>`);
            }
        }
    }
    if (/임원|보고|전략|로드맵|kpi|실행|목표|plan|action/.test(focusLower) || bullets.length === 0) {
        bullets.push(`<li><strong>핵심 의사결정 요지:</strong> [${escapeHtml(xColName)} × ${escapeHtml(yColName)}] 총합 <strong>${fmt(sum)}</strong> (평균 ${fmt(Math.round(mean))}, 중앙값 ${fmt(Math.round(median))}) 구조에서 최상위 [${escapeHtml(top1.label)}](${fmt(top1.value)})와 최하위 [${escapeHtml(bottom1.label)}](${fmt(bottom1.value)}) 간 <strong>${topBottomRatio}배</strong> 격차 해소 및 CV <strong>${cv.toFixed(1)}%</strong> 변동성 관리가 최우선 과제입니다.</li>`);
    }

    const raw = `
        <p><strong>${isManualFocus ? '📌 요청된 중점 분석 관점:' : '🤖 AI 자동 감지 핵심 분석 초점:'}</strong> <em>"${escapeHtml(customFocus)}"</em></p>
        <p>${isManualFocus ? '사용자 지정 지시사항에 맞춰' : (isAutoDepth ? 'AI 자동 초정밀 모드가 데이터 특성을 스캔하여 도출한 핵심 관점에 맞춰' : '데이터 특성에 맞춰')} <strong>${escapeHtml(yColName)}</strong> 데이터의 핵심 지표(${count}개 개체, 사분위 범위 ${fmt(Math.round(q1))}~${fmt(Math.round(q3))})를 중점 재해석한 맞춤 요약입니다.</p>
        <ul style="margin: 6px 0 0 18px; padding: 0; line-height: 1.7;">
            ${bullets.join('')}
        </ul>
    `;
    return applyToneToText(raw, tone);
}

/**
 * 내장 고성능 AI 분석 보고서 생성 엔진
 */
export function buildBuiltinAIReport(ctx = {}) {
    const {
        type = 'business',
        tone = 'formal',
        depth = 'detailed',
        customFocus = '',
        xColName = '항목',
        yColName = '값',
        count = 1,
        sum = 0,
        mean = 0,
        median = 0,
        min = 0,
        max = 0,
        range = (max - min),
        stddev = 0,
        cv = 0,
        top1 = { label: '우수 항목', value: 0 },
        top2 = { label: '상위 항목 2', value: 0 },
        top3 = { label: '상위 항목 3', value: 0 },
        bottom1 = { label: '하위 항목', value: 0 },
        bottom2 = { label: '하위 항목 2', value: 0 },
        top20Count = 1,
        top20Share = '0',
        top1Share = '0',
        top3Share = '0',
        bottom20Share = '0',
        topBottomRatio = '1.0',
        aboveMeanCount = 0,
        aboveMeanPct = '0',
        hhi = 0,
        outliers = [],
        highOutliers = [],
        lowOutliers = [],
        q1 = 0,
        q3 = 0,
        iqr = 1,
        upperLimit = (q3 + 1.5 * iqr),
        lowerLimit = (q1 - 1.5 * iqr),
        sortedDesc = [],
        trendStats = null,
        multiColAnalysis = null,
        datasetMeta = {},
        fileName = '데이터 세트'
    } = ctx;

    const isDetailedPlus = depth !== 'standard';
    const isExecutivePlus = depth === 'executive' || depth === 'comprehensive' || depth === 'ultra';
    const isComprehensivePlus = depth === 'comprehensive' || depth === 'ultra';
    const isUltra = depth === 'ultra';

    const safeFile = escapeHtml(fileName);
    const safeX = escapeHtml(xColName);
    const safeY = escapeHtml(yColName);
    const safeTop1 = escapeHtml(top1.label);
    const safeTop2 = escapeHtml(top2.label);
    const safeTop3 = escapeHtml(top3.label);
    const safeBottom1 = escapeHtml(bottom1.label);

    const calcTop3Ratio = (sum > 0 && top3Share !== '0')
        ? top3Share
        : (sortedDesc && sortedDesc.length >= 3 && sum > 0 ? ((sortedDesc.slice(0, 3).reduce((a, b) => a + b.value, 0) / sum) * 100).toFixed(1) : '0.0');

    const trimmedMeanVal = datasetMeta.trimmedMean ?? mean;
    const skewnessVal = datasetMeta.skewness ?? 0;
    const kurtosisVal = datasetMeta.kurtosis ?? 0;
    const p10Val = datasetMeta.p10 ?? min;
    const p90Val = datasetMeta.p90 ?? max;
    const skewLabel = skewnessVal > 0.5 ? '우측 꼬리 비대칭(상위 편중)' : (skewnessVal < -0.5 ? '좌측 꼬리 비대칭(하위 편중)' : '대칭형 안정 분포');

    let title = `[AI 정밀 진단] ${safeX}별 ${safeY} 종합 분석 및 전략 인사이트 보고서`;
    let subtitle = `데이터 기반 의사결정 지원을 위한 ${count}개 개체 실적 평가, 분포 구조 및 이상치 정밀 검증 요약`;
    let executiveSummary = '';
    let recommendations = [];

    if (type === 'statistical') {
        title = `[통계 심층 분석] ${safeY}의 공간적 분포 및 통계적 유의성 검정 보고서`;
        subtitle = `1.5×IQR 이상치 진단, 왜도·첨도·절사평균, 파레토 집중도 및 변동계수(CV) 정량 평가`;
        executiveSummary = `
            <p>본 통계 심층 분석서는 <strong>${safeFile}</strong> 데이터셋(${count.toLocaleString()}개 ${safeX})의 <strong>${safeY}</strong> 지표에 대해 모수·비모수 기술통계량과 사분위수(IQR) 분포를 정밀 분석한 결과입니다. 표본 전체 합계는 <strong>${fmt(sum)}</strong>, 산술평균은 <strong>${fmt(Math.round(mean))}</strong>, 중앙값(Median)은 <strong>${fmt(Math.round(median))}</strong>이며, 평균과 중앙값 간의 편차는 <strong>${fmt(Math.abs(Math.round(mean - median)))}</strong> 수준입니다.</p>
            <p>산포도 지표에서는 표준편차 <strong>${fmt(Math.round(stddev))}</strong>, 변동계수(CV) <strong>${cv.toFixed(1)}%</strong>로 산출되었으며, 1사분위수(Q1: ${fmt(Math.round(q1))})와 3사분위수(Q3: ${fmt(Math.round(q3))}) 간의 사분위범위(IQR)는 <strong>${fmt(Math.round(iqr))}</strong>입니다. 상·하위 10% 극단치를 제외한 10% 절사평균은 <strong>${fmt(Math.round(trimmedMeanVal))}</strong>으로 산출되었습니다.</p>
            <p>통계적 유의성 검정 관점에서 1.5×IQR 신뢰구간([${fmt(Math.round(lowerLimit))} ~ ${fmt(Math.round(upperLimit))}])을 이탈한 이상치는 총 <strong>${outliers.length}건</strong>(상한 초과 ${highOutliers.length}건, 하한 미달 ${lowOutliers.length}건)으로 집계되었습니다.</p>
        `;
        recommendations = [
            { title: `통계적 관리 한계선(UCL/LCL) 기반 이상 징후 자동 탐지`, desc: `사분위수 신뢰구간([${fmt(Math.round(lowerLimit))} ~ ${fmt(Math.round(upperLimit))}])을 상시 모니터링 한계선으로 고정하여 임계치 초과 개체를 실시간 탐지하십시오.` },
            { title: `평균-중앙값 괴리에 따른 절사평균 병행 지표화`, desc: `산술평균(${fmt(Math.round(mean))}) 대비 중앙값(${fmt(Math.round(median))}) 및 10% 절사평균(${fmt(Math.round(trimmedMeanVal))}) 차이를 고려하여 극단치 왜곡을 보정한 기준 지표를 병행 활용하십시오.` },
            { title: `정기적 표본 분산 및 변동계수(CV ${cv.toFixed(1)}%) 추세 추적`, desc: `시계열 누적 데이터가 축적됨에 따라 변동계수의 시간적 추이를 추적하여 공정/실적의 안정성 지수(Stability Index)를 정기 산출하십시오.` }
        ];
    } else if (type === 'risk') {
        title = `[리스크 정밀 진단] ${safeY} 편차 및 변동 위험 관리 전략 브리핑`;
        subtitle = `상·하위 실적 격차(${topBottomRatio}배) 완화, 집중도(HHI ${hhi}) 및 극단치 개체 집중 리스크 모니터링`;
        executiveSummary = `
            <p>본 위험 진단 보고서는 <strong>${safeFile}</strong> 내 <strong>${safeY}</strong>의 변동성 및 극단치 편차로 인해 발생할 수 있는 잠재적 비즈니스 리스크를 정밀 평가한 문서입니다. 최상위 1위 개체 <strong>[${safeTop1}](${fmt(top1.value)})</strong>와 최하위 개체 <strong>[${safeBottom1}](${fmt(bottom1.value)})</strong> 간 스프레드 배율이 <strong>${topBottomRatio}배</strong>에 달해 실적 편중 위험이 확인됩니다.</p>
            <p>특히 1.5×IQR 기준을 이탈하는 이상치 개체 <strong>${outliers.length}건</strong>이 포착되었으며, 변동계수(CV)는 <strong>${cv.toFixed(1)}%</strong>, 허핀달 집중도 지수(HHI)는 <strong>${hhi.toLocaleString()}</strong>을 기록하고 있습니다. 이는 주요 개체 1~3곳의 급격한 변동 시 전체 성과가 직접 타격을 받을 수 있는 취약성을 시사합니다.</p>
            <p>따라서 상위 집중도(${top20Share}%)를 다변화하고, 부진 개체(${bottom20Share}% 점유)의 위험성을 사전에 차단하기 위한 위기 대응 시나리오와 조기 경보 체계 구축이 시급합니다.</p>
        `;
        recommendations = [
            { title: `최상위 항목 [${safeTop1}] 의존도 분산 및 포트폴리오 다변화`, desc: `단일 항목이 전체의 ${top1Share}%를 점유하고 있으므로, 2~5위 중위권 개체([${safeTop2}], [${safeTop3}] 등)의 비중을 확대하여 편중 리스크를 선제 완화하십시오.` },
            { title: `하위권 한계 개체 조기 경보(EWS: Early Warning System) 가동`, desc: `하위 실적군([${safeBottom1}] 등)의 부진 원인을 즉시 실사하고, Q1(${fmt(Math.round(q1))}) 기준선 미달 시 긴급 개선 프로세스를 가동하십시오.` },
            { title: `변동성 완화를 위한 완충(Buffer) 자원 및 리스크 관리 기준 수립`, desc: `CV ${cv.toFixed(1)}% 수준의 불확실성에 대비하여 분기별 완충 예산과 위기 대응 표준 매뉴얼을 공식 정립하십시오.` }
        ];
    } else if (type === 'summary') {
        title = `[C-Level 핵심 브리핑] ${safeX} × ${safeY} 핵심 경영 지표 요약`;
        subtitle = `최고경영진의 신속한 의사결정을 위한 핵심 요약, 집중도 진단 및 전략 방향`;
        executiveSummary = `
            <p><strong>[1. 전체 규모]</strong> 분석 대상 ${count.toLocaleString()}개 ${safeX}의 ${safeY} 총 실적은 <strong>${fmt(sum)}</strong>이며, 개체당 평균 실적은 <strong>${fmt(Math.round(mean))}</strong>(중앙값 ${fmt(Math.round(median))})을 기록하였습니다.</p>
            <p><strong>[2. 핵심 축 및 편중도]</strong> 상위 20%(${top20Count}개) 핵심 개체가 전체 실적의 <strong>${top20Share}%</strong>를 주도하고 있으며, 1위 <strong>[${safeTop1}](${fmt(top1.value)})</strong>과 최하위 [${safeBottom1}]의 격차는 <strong>${topBottomRatio}배</strong>입니다.</p>
            <p><strong>[3. 경영 판단 제언]</strong> 최상위 성공 DNA를 중위권으로 신속히 복제 전파하고, 통계적 이상치(${outliers.length}건) 및 CV ${cv.toFixed(1)}% 변동성을 점검하여 성장의 질적 안정성을 확보하십시오.</p>
        `;
        recommendations = [
            { title: `상위 핵심 동력 집중 투자 및 자원 우선 배분`, desc: `성과 견인력이 검증된 Top 3 항목([${safeTop1}], [${safeTop2}], [${safeTop3}] 합계 비중 ${calcTop3Ratio}%)에 핵심 역량을 최우선 투입하십시오.` },
            { title: `중위권 개체의 전략적 육성을 통한 차세대 캐시카우 확보`, desc: `평균(${fmt(Math.round(mean))}) 부근의 중위권 항목 성과를 10% 개선할 경우 전체 총합의 안정적 상승 레버리지가 창출됩니다.` },
            { title: `주간/월간 3D 대시보드 기반 원클릭 경영 현황 브리핑 정례화`, desc: `데이터 업데이트 시마다 AI 요약 브리핑을 임원 회의의 표준 리포트로 활용하십시오.` }
        ];
    } else if (type === 'performance') {
        title = `[성과 평가 & 랭킹] ${safeX}별 ${safeY} 벤치마킹 및 기여도 평가 보고서`;
        subtitle = `상위 챔피언 식별, 사분위 티어 분포 및 전체 ${count}개 개체 상대 성과(Relative Rank) 평가`;
        executiveSummary = `
            <p>본 성과 평가 보고서는 전체 <strong>${count.toLocaleString()}개</strong> ${safeX}의 <strong>${safeY}</strong> 달성 실적을 다각도로 벤치마킹하고 상대 순위를 매긴 분석서입니다. 총 성과 규모는 <strong>${fmt(sum)}</strong>이며, 개체별 평균 성과는 <strong>${fmt(Math.round(mean))}</strong>(평균 이상 ${aboveMeanCount}개, ${aboveMeanPct}%)입니다.</p>
            <p>1위 챔피언은 <strong>[${safeTop1}]</strong> 항목으로 실적 <strong>${fmt(top1.value)}</strong>(점유율 ${top1Share}%)을 달성하여 압도적인 기여도를 입증했습니다. 이어 2위 [${safeTop2}](${fmt(top2.value)}), 3위 [${safeTop3}](${fmt(top3.value)})까지 상위 3개 항목이 전체의 <strong>${calcTop3Ratio}%</strong>를 견인하고 있습니다.</p>
            <p>반면 하위권은 <strong>[${safeBottom1}](${fmt(bottom1.value)})</strong> 등으로 상위권 대비 <strong>${topBottomRatio}배</strong>의 현격한 실적 스프레드를 보이고 있어, 부진 요인 개선 및 벤치마킹 도입이 필요합니다.</p>
        `;
        recommendations = [
            { title: `챔피언 [${safeTop1}]의 핵심 역량 분석 및 성공 팩터 사내 공유`, desc: `압도적 성과를 낸 상위권의 성공 요인을 표준 매뉴얼로 정리하여 정례 워크숍을 통해 전사에 전파하십시오.` },
            { title: `중위권 그룹(Q2~Q3) 대상 단계별 도약(Tier-Up) 인센티브 신설`, desc: `평균(${fmt(Math.round(mean))}) 및 중앙값(${fmt(Math.round(median))}) 부근의 잠재 항목에 대해 타겟 달성형 보상 체계를 적용하십시오.` },
            { title: `부진 하위 25%(Q1 미만) 맞춤형 역량 보강 및 집중 코칭`, desc: `최하위 그룹의 병목 요인을 진단하고, 개선 계획(PIP)을 통해 하방 실적을 끌어올리십시오.` }
        ];
    } else if (type === 'distribution') {
        title = `[데이터 분포 구조] ${safeY} 공간 분포 및 사분위수(IQR) 정밀 진단서`;
        subtitle = `Q1~Q3 중위 밀집 구간, P10~P90 백분위 프로파일, 왜도(${skewnessVal.toFixed(2)}) 및 안정성 검증`;
        executiveSummary = `
            <p>본 구조 분석서는 <strong>${safeFile}</strong> 내 <strong>${safeY}</strong>의 분포 밀도와 분산 형태를 정밀 진단한 리포트입니다. 중앙값(Median) <strong>${fmt(Math.round(median))}</strong>을 기점으로 25% 지점(Q1)은 <strong>${fmt(Math.round(q1))}</strong>, 75% 지점(Q3)은 <strong>${fmt(Math.round(q3))}</strong>, 상위 10%(P90)는 <strong>${fmt(Math.round(p90Val))}</strong>으로 측정되었습니다.</p>
            <p>핵심 50% 구간의 너비를 나타내는 사분위범위(IQR)는 <strong>${fmt(Math.round(iqr))}</strong>이며, 분포 왜도(Skewness)는 <strong>${skewnessVal.toFixed(2)}</strong>(${skewLabel}), 초과 첨도(Kurtosis)는 <strong>${kurtosisVal.toFixed(2)}</strong>로 분석됩니다.</p>
            <p>1.5×IQR 판정 기준에 따른 정상 신뢰구간([${fmt(Math.round(lowerLimit))} ~ ${fmt(Math.round(upperLimit))}]) 밖의 이상치는 총 <strong>${outliers.length}건</strong>으로, 분포의 왜곡 요인을 분리 관리하는 전략을 권고합니다.</p>
        `;
        recommendations = [
            { title: `중간 50%(Q1~Q3) 핵심 분포 밀집군의 표준 벤치마크화`, desc: `대다수 개체가 위치한 [${fmt(Math.round(q1))} ~ ${fmt(Math.round(q3))}] 구간을 실무 기본 표준 구간으로 설정하여 목표 산정 기준으로 삼으십시오.` },
            { title: `정상 범위를 벗어난 이상치(${outliers.length}건)의 구간별 분리 관리`, desc: `상위 극단치(${highOutliers.length}건)와 하위 극단치(${lowOutliers.length}건)를 일반 데이터셋과 분리하여 특수 케이스로 별도 추적·모니터링하십시오.` },
            { title: `데이터 수집 주기 단축 및 사분위 이동(Shift) 추적`, desc: `주기적인 데이터 리프레시를 통해 사분위수 구간의 이동 여부를 감지하고 트렌드 변화를 선제 포착하십시오.` }
        ];
    } else if (type === 'forecast') {
        title = `[성장 시나리오] ${safeY} 기반 미래 성장 모멘텀 및 확장 잠재력 예측서`;
        subtitle = `추세선 회귀 분석 및 낙관·기준·보수 시나리오 기반 중장기 기대 효과 분석`;
        executiveSummary = `
            <p>본 성장 시나리오 보고서는 현 데이터셋의 실적 합계 <strong>${fmt(sum)}</strong> 및 상위 집중 모멘텀(${top20Share}%)을 기초로 향후 비즈니스 성장 잠재력을 3가지 시나리오로 투영한 미래 예측서입니다.</p>
            <p>${trendStats ? `순서/시계열 추세 진단 결과 전반기 평균(${fmt(Math.round(trendStats.firstMean))}) 대비 후반기 평균(${fmt(Math.round(trendStats.secondMean))})은 <strong>${trendStats.halfChangePct !== null ? `${trendStats.halfChangePct >= 0 ? '+' : ''}${trendStats.halfChangePct.toFixed(1)}%` : 'N/A'}</strong> 변화하였으며, 선형 추세 방향은 <strong>${trendStats.direction}</strong>(차기 구간 추정치 ${fmt(Math.round(trendStats.nextForecast))})입니다.` : `현재 상위 20% 개체가 전체의 <strong>${top20Share}%</strong>를 주도하고 있어 핵심 성장축 유지 시 유의미한 추가 레버리지 실현이 기대됩니다.`}</p>
            <p>반면 하위 개체와의 격차(${topBottomRatio}배)가 방치될 경우 성장 한계에 봉착할 위험이 존재하므로, 시장 지배력 극대화와 리스크 헷지를 병행하는 시나리오별 대응 전략을 수립하였습니다.</p>
        `;
        recommendations = [
            { title: `[낙관 시나리오] 최상위 [${safeTop1}] 모멘텀 극대화로 추가 성장 견인`, desc: `1위 핵심 개체에 대한 전략 자원을 전폭 지원하여 전체 성과 파이 확장을 가속화하십시오.` },
            { title: `[기준 시나리오] 중위권 개체의 상향 평준화를 통한 건전한 성장 달성`, desc: `평균(${fmt(Math.round(mean))}) 수준 중위권 그룹의 달성률을 10~15% 개선하여 하방 변동성에 흔들리지 않는 허리 라인을 구축하십시오.` },
            { title: `[보수 시나리오] 하위권 리스크 사전 헤징 및 하방 손실 억제`, desc: `변동성(CV ${cv.toFixed(1)}%) 확대 시 부진 개체에 투입되는 가변 비용을 즉시 조정할 수 있는 단계별 비상 플랜을 마련하십시오.` }
        ];
    } else if (type === 'efficiency') {
        title = `[자원 최적화 감사] ${safeX}별 ${safeY} 투입 대비 산출 효율성 극대화 보고서`;
        subtitle = `롱테일(Long Tail) 비효율 제거(${bottom20Share}% 하위군) 및 고효율 포트폴리오 재배치 방안`;
        executiveSummary = `
            <p>본 자원 최적화 감사 보고서는 한정된 경영 자원의 투입 대비 성과 창출 효율성을 정밀 점검한 감사 리포트입니다. 총 <strong>${count.toLocaleString()}개</strong> 개체 중 상위 <strong>${top20Count}개(20%)</strong>가 전체 성과의 <strong>${top20Share}%</strong>를 만들어내고 있는 반면, 하위 20% 개체의 기여도는 <strong>${bottom20Share}%</strong>에 머무르는 구조를 보입니다.</p>
            <p>최하위 개체 <strong>[${safeBottom1}](${fmt(bottom1.value)})</strong> 등 성과 부진군에 유지비·운영 인력·마케팅 자원이 균등 투입되고 있다면 이는 전사 ROI를 저하시키는 주요 원인이 됩니다.</p>
            <p>본 감사를 통해 저효율 부문을 정밀 조정하고 고성과 핵심 개체로 자원을 재배치함으로써 자원 회수율과 생산성을 극대화할 수 있는 전략적 실행안을 제시합니다.</p>
        `;
        recommendations = [
            { title: `고성과 개체군([${safeTop1}] 등)으로의 전략적 자원 재배치(Reallocation)`, desc: `투자 대비 성과가 검증된 상위 핵심 개체군에 예산과 인력을 집중 재투자하여 한계 생산성을 극대화하십시오.` },
            { title: `하위 저효율 개체 통폐합 및 고정 운영 비용 절감`, desc: `기여도가 낮은 하위 20%(합계 비중 ${bottom20Share}%) 개체에 대해 구조 효율화 및 운영 비용 절감을 검토하십시오.` },
            { title: `데이터 기반 자원 할당 지침(Resource Rule) 공식화`, desc: `주관적 판단이 아닌 3D 및 2D 통계 지표(Q1~Q3 사분위 기준)에 근거하여 분기별 자원 배분을 객관적으로 결정하십시오.` }
        ];
    } else if (type === 'action_plan') {
        title = `[실무 액션 플랜] ${safeX} × ${safeY} 실행 과제 및 단계별 KPI 로드맵`;
        subtitle = `즉시 착수 과제(Quick Wins)부터 중장기 체질 개선까지 단계별 실행 가이드`;
        executiveSummary = `
            <p>본 실무 액션 플랜은 <strong>${safeFile}</strong>의 분석 결과를 실제 업무 현장에 즉각 적용하기 위한 실천형 실행 로드맵입니다. 분석 지표 <strong>${safeY}</strong>의 전체 규모 <strong>${fmt(sum)}</strong>(평균 ${fmt(Math.round(mean))})를 바탕으로 즉각적인 조치 과제를 정의하였습니다.</p>
            <p>상위 핵심 개체인 <strong>[${safeTop1}]</strong>의 성공 노하우 확산과 이상치 <strong>${outliers.length}건</strong>에 대한 원인 규명은 30일 이내에 즉시 추진 가능한 Quick-Win 과제입니다.</p>
            <p>이후 60일~90일 중기 과제를 통해 중위권 성과 도약과 상·하위 격차(${topBottomRatio}배) 완화를 체계적으로 완수할 수 있도록 구체적인 일정표와 목표 KPI를 제안합니다.</p>
        `;
        recommendations = [
            { title: `[Phase 1: 1~30일] Quick-Wins — 최상위 성공 사례 벤치마킹 및 이상치 실사`, desc: `[${safeTop1}]의 성과 요인을 매뉴얼화하고, 이상치 ${outliers.length}건 및 최하위 [${safeBottom1}]에 대한 긴급 현장 점검을 단행하십시오.` },
            { title: `[Phase 2: 30~90일] 중위권 전담 지원 TF 구성 및 타겟 KPI 부여`, desc: `평균 미만~중위권 개체들을 선별하여 Q3(${fmt(Math.round(q3))}) 수준 도약을 목표로 주간 달성률을 점검하십시오.` },
            { title: `[Phase 3: 90일 이후] 실시간 데이터 거버넌스 및 정기 리뷰 체계 정착`, desc: `데이터 업데이트와 3D·AI 보고서 자동 생성을 정기 주간 회의 프로세스로 제도화하십시오.` }
        ];
    } else {
        executiveSummary = `
            <p>본 보고서는 <strong>${safeFile}</strong> 데이터셋의 총 <strong>${count.toLocaleString()}개</strong> ${safeX} 항목을 대상으로, <strong>${safeY}</strong> 지표를 3D 공간 모델링 및 다변량 통계 기법으로 정밀 교차 검증한 종합 인텔리전스 분석서입니다. 전체 실적 합계는 <strong>${fmt(sum)}</strong>이며, 개체당 평균값은 <strong>${fmt(Math.round(mean))}</strong>, 중앙값(Median)은 <strong>${fmt(Math.round(median))}</strong>(10% 절사평균 ${fmt(Math.round(trimmedMeanVal))})으로 집계되었습니다.</p>
            <p>파레토 집중도 분석 결과, 상위 <strong>${top20Count}개(20%)</strong> 핵심 항목이 전체 성과의 <strong>${top20Share}%</strong>를 견인하고 있으며 집중도 지수(HHI)는 <strong>${hhi.toLocaleString()}</strong>입니다. 특히 1위 항목인 <strong>[${safeTop1}]</strong>의 단독 점유율은 <strong>${top1Share}%</strong>에 달하며, 최하위 개체 대비 <strong>${topBottomRatio}배</strong>의 유의미한 실적 스프레드를 기록하고 있습니다.</p>
            <p>이상치 검증 단계에서는 1.5×IQR 통계 신뢰구간([${fmt(Math.round(lowerLimit))} ~ ${fmt(Math.round(upperLimit))}])을 적용하여 극단치 <strong>${outliers.length}건</strong>을 선별하였으며, 변동계수(CV) <strong>${cv.toFixed(1)}%</strong> 수준의 동적 변동성과 왜도 <strong>${skewnessVal.toFixed(2)}</strong>(${skewLabel})를 포착하였습니다.</p>
        `;
        recommendations = [
            { title: `고성과 우수 항목 [${safeTop1}]의 모범 사례(Best Practice) 확산`, desc: `전체 실적의 ${top1Share}%를 달성한 최상위 항목의 핵심 성공 요인을 규명하고, 이를 중위권 항목에 벤치마킹하여 전반적인 실적 상향 평준화를 유도하십시오.` },
            { title: `중위권 잠재 항목 집중 육성을 통한 제2의 성장 엔진 확보`, desc: `평균(${fmt(Math.round(mean))}) 수준에 머물러 있는 중간 그룹 항목들에 선별적 자원과 운영 지원을 투입할 경우 최소 비용으로 최대의 전체 실적 증대 레버리지를 얻을 수 있습니다.` },
            { title: `데이터 기반의 실시간 의사결정 체계 및 3D 모니터링 정착`, desc: `본 시스템의 3D 공간 시각화와 2D 차트 대시보드를 주간/월간 경영 회의의 표준 분석 도구로 채택하여 신속하고 직관적인 경영 판단을 실행하십시오.` }
        ];
    }

    // 분석 깊이(depth)에 따른 요약문(Executive Summary) 및 권고안(Action Items) 실질적 확장
    if (isDetailedPlus) {
        const corrSummary = (multiColAnalysis?.correlations?.length)
            ? multiColAnalysis.correlations
                .filter(c => c.r !== null)
                .sort((a, b) => Math.abs(b.r) - Math.abs(a.r))
                .slice(0, 2)
                .map(c => `<strong>${escapeHtml(c.name)}</strong>(<code>r=${c.r.toFixed(2)}</code>)`)
                .join(', ')
            : '';

        executiveSummary += `
            <p><strong>[분포·구조 심층 진단]</strong> 전체 개체 중 평균(${fmt(Math.round(mean))}) 이상 성과를 달성한 개체는 <strong>${aboveMeanCount}개(${aboveMeanPct}%)</strong>이며, 백분위 분포는 P10 <strong>${fmt(Math.round(p10Val))}</strong>, Q1 <strong>${fmt(Math.round(q1))}</strong>, Q3 <strong>${fmt(Math.round(q3))}</strong>, P90 <strong>${fmt(Math.round(p90Val))}</strong>로 형성되어 있습니다. 분포 왜도(Skewness)는 <strong>${skewnessVal.toFixed(2)}</strong>(${skewLabel})입니다.${corrSummary ? ` 다변량 교차 검증에서는 ${corrSummary} 지표가 ${safeY} 변동과 핵심 상관관계를 보이고 있습니다.` : ''}</p>
        `;

        recommendations.push({
            title: `[분포·균형 관리] 사분위 구간(Q1 ${fmt(Math.round(q1))} ~ Q3 ${fmt(Math.round(q3))}) 기반 등급별 차등 목표 설정`,
            desc: `전체 개체를 4등급(S/A/B/C)으로 세분화하여 상위 25%는 성과 유지·방어, 중하위권은 중앙값(${fmt(Math.round(median))}) 도달을 차기 분기 핵심 KPI로 관리하십시오.`
        });
    }

    if (isExecutivePlus) {
        const remainMean = count > 1 ? (sum - top1.value) / (count - 1) : 0;
        const bottomQuartile = sortedDesc.filter(d => d.value < q1);
        const liftTarget = median > 0 ? median : mean;
        const liftGain = bottomQuartile.reduce((acc, d) => acc + Math.max(0, liftTarget - d.value), 0);
        const liftPct = sum > 0 ? ((liftGain / sum) * 100).toFixed(1) : '0.0';

        executiveSummary += `
            <p><strong>[전략 시나리오 & 민감도 시뮬레이션]</strong> 최상위 1위 [${safeTop1}] 단일 개체의 변동/이탈 시 전체 성과의 <strong>${top1Share}%</strong>가 직접 영향을 받으며 잔여 평균은 ${fmt(Math.round(remainMean))}로 하락합니다. 반면 하위 25% 구간(${bottomQuartile.length}개 개체)을 중앙값(${fmt(Math.round(liftTarget))})까지 상향 개선하는 <em>What-If 시나리오</em>를 실행할 경우 총합이 <strong>+${fmt(Math.round(liftGain))} (+${liftPct}%)</strong> 순증가하는 강력한 턴어라운드 레버리지가 확인되었습니다.</p>
        `;

        recommendations.push({
            title: `[전략 심화] 하위 25% 구간(${bottomQuartile.length}개) 타겟 리프트업 프로젝트 가동`,
            desc: `Q1(${fmt(Math.round(q1))}) 미만 부진군을 중앙값(${fmt(Math.round(liftTarget))})까지 끌어올려 총합 +${fmt(Math.round(liftGain))}(+${liftPct}%) 순증 목표를 달성하십시오.`
        });
    }

    if (isComprehensivePlus) {
        const trendText = trendStats
            ? `순서/시계열 추세는 <strong>${trendStats.direction}</strong>(전반기 대비 후반기 ${trendStats.halfChangePct !== null ? `${trendStats.halfChangePct >= 0 ? '+' : ''}${trendStats.halfChangePct.toFixed(1)}%` : 'N/A'}, 결정계수 R²=${trendStats.r2.toFixed(2)})으로 관측되었습니다.`
            : `데이터 행 수가 4건 미만으로 추세 회귀는 생략되었습니다.`;

        executiveSummary += `
            <p><strong>[전수 품질 감사 & 추세 종합]</strong> 원천 데이터 ${datasetMeta.totalRows?.toLocaleString() || count}행 × ${datasetMeta.totalCols || '-'}열 중 유효 수치 ${count.toLocaleString()}건(결측 ${datasetMeta.missingCount || 0}건, 0값 ${datasetMeta.zeroCount || 0}건, 음수 ${datasetMeta.negativeCount || 0}건, 중복 라벨 ${datasetMeta.duplicateLabelCount || 0}건)이 검증되었습니다. ${trendText} 아래 섹션 4-1의 8대 정량 감사 테이블과 단계별 KPI 로드맵을 의사결정 근거로 활용하십시오.</p>
        `;

        recommendations.push({
            title: `[종합 감사] 데이터 품질 결함(${datasetMeta.missingCount || 0}건 결측 · ${outliers.length}건 이상치) 정기 정제 프로토콜`,
            desc: `표준점수(|Z|≥2.0) 및 1.5×IQR 이탈 항목을 매 집계 주기마다 자동 태깅하고, 원천 데이터의 결측·중복 입력을 사전 차단하는 거버넌스를 수립하십시오.`
        });
        if (multiColAnalysis?.correlations?.length) {
            const driver = [...multiColAnalysis.correlations].filter(c => c.r !== null).sort((a, b) => Math.abs(b.r) - Math.abs(a.r))[0];
            if (driver) {
                recommendations.push({
                    title: `[다변량 동인 관리] 핵심 연관 지표 [${escapeHtml(driver.name)}](r=${driver.r.toFixed(2)}) 선행 KPI 연동`,
                    desc: `${safeY}와 가장 높은 상관성(R²=${(driver.r ** 2).toFixed(2)})을 보이는 ${escapeHtml(driver.name)} 지표를 선행 관리 지표(Leading Indicator)로 연계 모니터링하십시오.`
                });
            }
        }
    }

    if (isUltra) {
        const p90p10Gap = fmt(Math.round(p90Val - p10Val));
        executiveSummary += `
            <p><strong>[마스터 종합 판정 & 실행 우선순위]</strong> 상위 10%와 하위 10% 경계(P90~P10) 간 절대 격차는 <strong>${p90p10Gap}</strong>이며, 10% 절사평균(${fmt(Math.round(trimmedMeanVal))})과 산술평균(${fmt(Math.round(mean))})의 괴리는 <strong>${fmt(Math.abs(Math.round(mean - trimmedMeanVal)))}</strong>입니다. 따라서 단기적으로는 이상치(${outliers.length}건) 검증 및 1위 [${safeTop1}] 의존도 완충을, 중장기적으로는 하위 구간 구조 개선과 다변량 선행 지표 연동을 병행하는 입체적 거버넌스 가동을 최종 권고합니다.</p>
        `;
    }

    // 4대 심층 진단 카드 (depth에 따라 정밀도 확장)
    const paretoDiagnostic = `
        상위 <strong>${top20Count}개(${Math.round((top20Count / count) * 100)}%)</strong> 항목이 전체 ${safeY}의 <strong>${top20Share}%</strong>를, 상위 3개([${safeTop1}], [${safeTop2}], [${safeTop3}])가 <strong>${calcTop3Ratio}%</strong>를 차지하고 있습니다.
        ${parseFloat(top20Share) >= 60
            ? `소수 우량 항목에 실적이 집중된 전형적인 파레토 쏠림 현상이 확인되며, 이들 핵심 항목의 지속적인 방어와 관리가 조직 전체 성과를 좌우할 것으로 판단됩니다.`
            : `실적이 특정 상위권에 독점되지 않고 각 항목 간 비교적 균등하게 분산되어 있어, 특정 개체 이탈에 따른 충격 흡수력이 우수한 구조입니다.`
        }
        ${isDetailedPlus ? `<br>• <strong>집중도 지수(HHI):</strong> ${hhi.toLocaleString()} (${hhi >= 2500 ? '고집중/독과점형' : hhi >= 1500 ? '중집중/선도형' : '균형 분산형'}) · 하위 20% 비중: <strong>${bottom20Share}%</strong>` : ''}
    `;

    let outlierDiagnostic = '';
    const calcLower = lowerLimit !== undefined ? lowerLimit : (q1 - 1.5 * iqr);
    const calcUpper = upperLimit !== undefined ? upperLimit : (q3 + 1.5 * iqr);

    if (outliers && outliers.length > 0) {
        const topOutlier = highOutliers[0] || outliers[0];
        const outlierRatio = Math.abs(mean) > 1e-9 ? (topOutlier.value / mean).toFixed(1) : '1.0';
        const previewOutliers = outliers.slice(0, 3).map(o => `${escapeHtml(o.label)}(${fmt(o.value)}, Z=${o.zScore >= 0 ? '+' : ''}${o.zScore.toFixed(1)})`).join(', ');
        outlierDiagnostic = `
            1.5×IQR 판정 기준([${fmt(Math.round(calcLower))} ~ ${fmt(Math.round(calcUpper))}])을 이탈하는 <strong>이상치(Anomaly) ${outliers.length}건</strong>(상한 초과 ${highOutliers.length}건, 하한 미달 ${lowOutliers.length}건)이 탐지되었습니다.<br>
            • 대표 극단값: <strong>[${escapeHtml(topOutlier.label)}]</strong> (${fmt(topOutlier.value)}, 평균의 ${outlierRatio}배)
            ${isDetailedPlus ? `<br>• 주요 탐지 목록: ${previewOutliers}${outliers.length > 3 ? ` 외 ${outliers.length - 3}건` : ''}` : ''}
            <br>극단치가 평균을 왜곡할 수 있으므로 중앙값(${fmt(Math.round(median))}) 및 10% 절사평균(${fmt(Math.round(trimmedMeanVal))})과 병행 모니터링할 것을 권고합니다.
        `;
    } else {
        outlierDiagnostic = `
            1.5×IQR(사분위수 범위) 기준을 이탈하는 통계적 극단 이상치가 발견되지 않았습니다. 모든 데이터 포인트가 정상 신뢰구간([${fmt(Math.round(calcLower))} ~ ${fmt(Math.round(calcUpper))}]) 내에 안정적으로 포진하여 왜곡 위험이 매우 낮습니다.
            ${isDetailedPlus ? `<br>• <strong>10% 절사평균:</strong> ${fmt(Math.round(trimmedMeanVal))} (산술평균 ${fmt(Math.round(mean))} 대비 편차 ${fmt(Math.abs(Math.round(mean - trimmedMeanVal)))})` : ''}
        `;
    }

    let cvDiagnostic = '';
    if (cv < 25) {
        cvDiagnostic = `변동계수(CV)는 <strong>${cv.toFixed(1)}%</strong>로 매우 안정적이고 균일한 분포를 나타냅니다. 항목 간 편차가 적어 예측 가능성이 매우 높고 운영 프로세스가 표준화되어 있음을 시사합니다.`;
    } else if (cv <= 60) {
        cvDiagnostic = `변동계수(CV)는 <strong>${cv.toFixed(1)}%</strong>로 중간 수준의 변동성을 보입니다. 항목별 고유 역량 및 환경에 따른 실적 차이가 적절히 반영되어 있는 경쟁 분포 상태입니다.`;
    } else {
        cvDiagnostic = `변동계수(CV)가 <strong>${cv.toFixed(1)}%</strong>에 달해 항목 간 편차가 매우 심각한 수준입니다. 상위권과 하위권 간의 양극화가 뚜렷하므로, 하위권의 실적 부진 요인을 정밀 진단하여 최소 보증 수준을 확보해야 합니다.`;
    }
    if (isDetailedPlus) {
        cvDiagnostic += `<br>• <strong>왜도(Skewness):</strong> ${skewnessVal.toFixed(2)} (${skewLabel}) · <strong>초과 첨도:</strong> ${kurtosisVal.toFixed(2)}`;
    }

    const calcRange = range !== undefined ? range : (max - min);
    const p90p10Ratio = (p10Val > 0 && p90Val >= 0) ? (p90Val / p10Val).toFixed(1) + '배' : fmt(Math.round(p90Val - p10Val));
    const spreadDiagnostic = `
        최고 실적 [<strong>${safeTop1}</strong>](${fmt(top1.value)})과 최저 실적 [<strong>${safeBottom1}</strong>](${fmt(bottom1.value)})의 스프레드 배율은 <strong>${topBottomRatio}배</strong>(전체 범위 폭: ${fmt(calcRange)})입니다.
        상위 3개 항목([${safeTop1}], [${safeTop2}], [${safeTop3}])의 합계 비중이 총합의 <strong>${calcTop3Ratio}%</strong>를 형성하고 있어, 핵심 성장축의 전략적 레버리지 효과가 두드러집니다.
        ${isDetailedPlus ? `<br>• <strong>사분위 폭(IQR):</strong> ${fmt(Math.round(iqr))} (Q1 ${fmt(Math.round(q1))} ~ Q3 ${fmt(Math.round(q3))}) · <strong>P90/P10 격차:</strong> ${p90p10Ratio}` : ''}
    `;

    return {
        title,
        subtitle,
        customFocusInsight: buildCustomFocusInsight(ctx),
        executiveSummary: applyToneToText(executiveSummary, tone),
        paretoDiagnostic: applyToneToText(paretoDiagnostic, tone),
        outlierDiagnostic: applyToneToText(outlierDiagnostic, tone),
        cvDiagnostic: applyToneToText(cvDiagnostic, tone),
        spreadDiagnostic: applyToneToText(spreadDiagnostic, tone),
        detailedBreakdownHtml: depth !== 'standard' ? buildDetailedBreakdownHtml(ctx) : '',
        recommendations: recommendations.map(r => ({
            title: r.title,
            desc: applyToneToText(r.desc, tone)
        }))
    };
}

/**
 * 심층 상세 정량 분석 HTML 생성 (품질감사, 등급/히스토그램 분포, 추세, 다변량, 상하위, 이상치 표, 민감도, 로드맵)
 */
function buildDetailedBreakdownHtml(ctx) {
    const {
        depth = 'detailed',
        tone = 'formal',
        includeOpts = getReportIncludeOptions(depth),
        xColName,
        yColName,
        count,
        sum,
        mean,
        median,
        stddev = 0,
        cv = 0,
        q1,
        q3,
        iqr,
        top1,
        bottom1,
        top20Share,
        topBottomRatio,
        aboveMeanCount,
        aboveMeanPct,
        hhi,
        values = [],
        outliers = [],
        multiColAnalysis,
        sortedDesc = [],
        trendStats = null,
        distBreakdown = null,
        datasetMeta = {}
    } = ctx;

    const safeX = escapeHtml(xColName);
    const safeY = escapeHtml(yColName);
    const safeTop1 = escapeHtml(top1?.label || '최상위');
    const safeBottom1 = escapeHtml(bottom1?.label || '최하위');

    const parts = [];

    // 1) 데이터셋 품질 & 분포 형태 감사
    if (includeOpts.quality) {
        const skewDesc = mean > median * 1.15
            ? `산술평균(${fmt(Math.round(mean))})이 중앙값(${fmt(Math.round(median))})보다 높아 일부 상위 개체가 전체 평균을 견인하는 우측 꼬리 분포(Right-Skewed)입니다.`
            : (mean < median * 0.85
                ? `산술평균(${fmt(Math.round(mean))})이 중앙값(${fmt(Math.round(median))})보다 낮아 하위 극단치의 하방 압력이 존재하는 좌측 꼬리 분포입니다.`
                : `산술평균(${fmt(Math.round(mean))})과 중앙값(${fmt(Math.round(median))})이 유사해 비교적 대칭적인 분포를 유지하고 있습니다.`);

        const hhiLevel = hhi >= 2500 ? '고집중(독과점형)' : (hhi >= 1500 ? '중집중(선도형)' : '분산(경쟁균형형)');
        const totalRows = datasetMeta.totalRows ?? count;
        const missingCount = datasetMeta.missingCount ?? 0;
        const completenessPct = totalRows > 0 ? ((count / totalRows) * 100).toFixed(1) : '100.0';
        const trimmedMean = datasetMeta.trimmedMean ?? mean;
        const skewness = datasetMeta.skewness ?? 0;
        const kurtosis = datasetMeta.kurtosis ?? 0;

        parts.push(`
            <div class="report-deep-grid" style="margin-bottom: 12px;">
                <div class="report-deep-card info">
                    <div class="report-deep-title">📐 1) 데이터 품질·완전성 & 분포 형태 감사</div>
                    <p>원천 <strong>${totalRows.toLocaleString()}행 × ${datasetMeta.totalCols || '-'}열</strong> 중 유효 수치 <strong>${count.toLocaleString()}건(${completenessPct}%)</strong>, 결측/비수치 <strong>${missingCount}건</strong>, 0값 ${datasetMeta.zeroCount || 0}건, 음수 ${datasetMeta.negativeCount || 0}건, 중복 라벨 ${datasetMeta.duplicateLabelCount || 0}건으로 집계되었습니다.</p>
                    <p style="margin-top:5px;">평균(${fmt(Math.round(mean))}) 이상 개체는 <strong>${aboveMeanCount}개(${aboveMeanPct}%)</strong>이며, 10% 절사평균은 <strong>${fmt(Math.round(trimmedMean))}</strong>입니다. 왜도 <code>${skewness.toFixed(2)}</code> · 첨도 <code>${kurtosis.toFixed(2)}</code> 기준 ${skewDesc}</p>
                </div>
                <div class="report-deep-card">
                    <div class="report-deep-title">🧬 2) 백분위 프로파일(P10~P90) & 구조 집중도</div>
                    <table class="report-table" style="margin: 6px 0;">
                        <thead>
                            <tr><th>P10</th><th>P25(Q1)</th><th>P50(중앙)</th><th>P75(Q3)</th><th>P90</th></tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>${fmt(Math.round(datasetMeta.p10 ?? getPercentile(values, 0.1)))}</td>
                                <td>${fmt(Math.round(q1))}</td>
                                <td>${fmt(Math.round(median))}</td>
                                <td>${fmt(Math.round(q3))}</td>
                                <td>${fmt(Math.round(datasetMeta.p90 ?? getPercentile(values, 0.9)))}</td>
                            </tr>
                        </tbody>
                    </table>
                    <p style="margin-top:4px;">허핀달 집중도(HHI) <strong>${hhi.toLocaleString()}</strong> (<strong>${hhiLevel}</strong>) · 사분위범위(IQR) <strong>${fmt(Math.round(iqr))}</strong></p>
                </div>
            </div>
        `);
    }

    // 2) 4등급(Tier S/A/B/C) 성과 구조 & 5구간 히스토그램 분포
    if (includeOpts.distribution && distBreakdown) {
        const tierRows = distBreakdown.tiers.map(t => `
            <tr>
                <td><strong>${t.name}</strong></td>
                <td>${t.count.toLocaleString()}개</td>
                <td>${fmt(Math.round(t.sum))}</td>
                <td>${t.share.toFixed(1)}%</td>
                <td>${fmt(Math.round(t.mean))}</td>
            </tr>
        `).join('');

        const binRows = distBreakdown.bins.map(b => `
            <tr>
                <td>${b.label}</td>
                <td>${b.count.toLocaleString()}건</td>
                <td>${b.pct.toFixed(1)}%</td>
                <td>
                    <div class="report-hist-track">
                        <div class="report-hist-fill" style="width:${Math.min(100, Math.max(3, b.pct)).toFixed(1)}%;"></div>
                    </div>
                </td>
            </tr>
        `).join('');

        parts.push(`
            <div style="margin-bottom: 12px;">
                <div class="report-deep-title" style="margin-bottom: 6px;">📊 3) 4등급 사분위 성과 Tier & 값 구간별 밀도 히스토그램</div>
                <div class="report-deep-grid">
                    <div>
                        <table class="report-table">
                            <thead>
                                <tr><th>성과 등급</th><th>개체 수</th><th>구간 합계</th><th>총합 비중</th><th>구간 평균</th></tr>
                            </thead>
                            <tbody>${tierRows}</tbody>
                        </table>
                    </div>
                    <div>
                        ${binRows ? `
                        <table class="report-table">
                            <thead>
                                <tr><th>수치 구간</th><th>빈도</th><th>비율</th><th>분포 밀도</th></tr>
                            </thead>
                            <tbody>${binRows}</tbody>
                        </table>` : `<div class="report-deep-card">구간 범위가 단일값이어서 히스토그램을 생략합니다.</div>`}
                    </div>
                </div>
            </div>
        `);
    }

    // 3) 시계열 / 행 순서 기반 추세 및 모멘텀 분석
    if (includeOpts.trend && trendStats) {
        const halfSign = (trendStats.halfChangePct ?? 0) >= 0 ? '+' : '';
        const endSign = (trendStats.startEndPct ?? 0) >= 0 ? '+' : '';
        parts.push(`
            <div class="report-deep-card info" style="margin-bottom: 12px;">
                <div class="report-deep-title">📈 4) ${trendStats.isDate ? '시계열 추세 & 성장 모멘텀 정밀 분석' : '데이터 순서 기반 흐름 & 변동 모멘텀 분석'}</div>
                <div class="report-deep-grid" style="margin-top:6px;">
                    <div>
                        <ul style="margin: 0 0 0 16px; padding: 0; line-height: 1.65;">
                            <li><strong>전반적인 추세 방향:</strong> <strong>${trendStats.direction}</strong> (구간당 기울기 <code>${trendStats.slope >= 0 ? '+' : ''}${fmt(Number(trendStats.slope.toFixed(2)))}</code>, 추세 설명력 <code>R²=${trendStats.r2.toFixed(2)}</code>)</li>
                            <li><strong>전반기 vs 후반기 비교:</strong> 전반기 평균 <strong>${fmt(Math.round(trendStats.firstMean))}</strong> → 후반기 평균 <strong>${fmt(Math.round(trendStats.secondMean))}</strong> (${trendStats.halfChangePct !== null ? `<strong>${halfSign}${trendStats.halfChangePct.toFixed(1)}%</strong>` : fmt(Math.round(trendStats.halfDelta))})</li>
                            <li><strong>초기 대비 최종 변화:</strong> [${escapeHtml(trendStats.firstItem.label)}](${fmt(trendStats.firstItem.value)}) → [${escapeHtml(trendStats.lastItem.label)}](${fmt(trendStats.lastItem.value)}) (${trendStats.startEndPct !== null ? `${endSign}${trendStats.startEndPct.toFixed(1)}%` : fmt(Math.round(trendStats.startEndDelta))})</li>
                        </ul>
                    </div>
                    <div>
                        <ul style="margin: 0 0 0 16px; padding: 0; line-height: 1.65;">
                            <li><strong>최고점(Peak) / 최저점(Trough):</strong> 최고 [${escapeHtml(trendStats.peak.label)}](${fmt(trendStats.peak.value)}) · 최저 [${escapeHtml(trendStats.trough.label)}](${fmt(trendStats.trough.value)})</li>
                            <li><strong>구간별 등락 빈도:</strong> 상승 구간 ${trendStats.upSteps}회 vs 하락 구간 ${trendStats.downSteps}회 · 평균 인접 변동폭 <strong>${fmt(Math.round(trendStats.avgStepVolatility))}</strong></li>
                            <li><strong>선형 추세 차기 추정치:</strong> 현 추세 유지 시 다음 구간 예상치 약 <strong>${fmt(Math.round(trendStats.nextForecast))}</strong></li>
                        </ul>
                    </div>
                </div>
            </div>
        `);
    }

    // 4) 다변량 교차 지표 비교표 & 상관계수 분석
    if (includeOpts.multivariate) {
        if (multiColAnalysis?.allNumericSummaries?.length > 1) {
            const multiRows = multiColAnalysis.allNumericSummaries.map(c => {
                const rStr = c.r !== null ? c.r.toFixed(2) : 'N/A';
                const r2Str = c.r !== null ? (c.r * c.r).toFixed(2) : '-';
                const strength = c.isTarget
                    ? '<span class="report-badge-tag target">기준 Y축</span>'
                    : (c.r === null ? '표본 부족'
                        : (Math.abs(c.r) >= 0.7 ? `강한 ${c.r > 0 ? '양(+)' : '음(-)'}상관`
                            : (Math.abs(c.r) >= 0.3 ? `중간 ${c.r > 0 ? '양(+)' : '음(-)'}상관` : '약한 상관')));
                return `
                    <tr>
                        <td><strong>${escapeHtml(c.name)}</strong></td>
                        <td>${fmt(c.sum)}</td>
                        <td>${fmt(Math.round(c.mean))}</td>
                        <td>${fmt(Math.round(c.median))}</td>
                        <td>${fmt(c.min)} ~ ${fmt(c.max)}</td>
                        <td>${c.cv.toFixed(1)}%</td>
                        <td><code>${rStr}</code> (R²=${r2Str})</td>
                        <td>${strength}</td>
                    </tr>
                `;
            }).join('');

            parts.push(`
                <div style="margin-bottom: 12px;">
                    <div class="report-deep-title" style="margin-bottom: 6px;">🔗 5) 다변량 전체 수치 지표 비교 & 피어슨 상관계수(r) 매트릭스</div>
                    <div class="report-table-scroll">
                        <table class="report-table">
                            <thead>
                                <tr><th>지표 컬럼</th><th>합계</th><th>평균</th><th>중앙값</th><th>범위(Min~Max)</th><th>CV(%)</th><th>${safeY} 상관(r)</th><th>관계 진단</th></tr>
                            </thead>
                            <tbody>${multiRows}</tbody>
                        </table>
                    </div>
                </div>
            `);
        }
    }

    // 5) 상위 Top N vs 하위 Bottom N 정량 벤치마킹 비교표
    const topN = depth === 'ultra' ? 10 : (depth === 'comprehensive' ? 7 : (depth === 'executive' ? 5 : 3));
    const bottomN = depth === 'ultra' ? 8 : (depth === 'comprehensive' ? 5 : (depth === 'executive' ? 4 : 2));
    const topItems = sortedDesc.slice(0, Math.min(topN, sortedDesc.length));
    const bottomItems = sortedDesc.length > topItems.length
        ? sortedDesc.slice(-Math.min(bottomN, sortedDesc.length - topItems.length)).reverse()
        : sortedDesc.slice(-Math.min(bottomN, sortedDesc.length)).reverse();

    const rowHtml = (item, rankLabel) => {
        const share = sum > 0 ? ((item.value / sum) * 100).toFixed(1) : '0.0';
        const vsMean = Math.abs(mean) > 1e-9 ? (item.value / mean).toFixed(2) : '0.00';
        const zVal = stddev > 1e-9 ? (item.value - mean) / stddev : 0;
        const zStr = `${zVal >= 0 ? '+' : ''}${zVal.toFixed(2)}`;
        return `<tr><td><strong>${rankLabel}</strong></td><td>${escapeHtml(item.label)}</td><td>${fmt(item.value)}</td><td>${share}%</td><td>평균 대비 ${vsMean}×</td><td><code>${zStr}</code></td></tr>`;
    };

    parts.push(`
        <div style="margin-bottom: 12px;">
            <div class="report-deep-title" style="margin-bottom: 6px;">🏆 6) 상위 Top ${topItems.length} vs 하위 Bottom ${bottomItems.length} 정량 벤치마킹 비교</div>
            <div class="report-table-scroll">
                <table class="report-table">
                    <thead>
                        <tr><th>구분</th><th>${safeX}</th><th>${safeY}</th><th>전체 점유율</th><th>평균 대비</th><th>Z-Score</th></tr>
                    </thead>
                    <tbody>
                        ${topItems.map((it, i) => rowHtml(it, `상위 ${i + 1}위`)).join('')}
                        ${bottomItems.map((it, i) => rowHtml(it, `하위 ${i + 1}위`)).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `);

    // 6) 1.5×IQR & Z-Score 이상치(Outlier) 전수 정밀 감사 테이블
    if (includeOpts.outliers && outliers.length > 0) {
        const zExtremeCount = stddev > 1e-9
            ? sortedDesc.filter(d => Math.abs((d.value - mean) / stddev) >= 2.0).length
            : 0;
        const maxOutlierRows = depth === 'ultra' ? 20 : (depth === 'comprehensive' ? 15 : 10);
            const shownOutliers = outliers.slice(0, maxOutlierRows);
            const outlierRowsHtml = shownOutliers.map(o => {
                const ratioMean = Math.abs(mean) > 1e-9 ? (o.value / mean).toFixed(2) + '×' : '-';
                const typeTag = o.dir === 'high'
                    ? `<span class="report-badge-tag high">${o.isExtreme ? '극단 상한(3×IQR)' : '상한 초과'}</span>`
                    : `<span class="report-badge-tag low">${o.isExtreme ? '극단 하한(3×IQR)' : '하한 미달'}</span>`;
                return `
                    <tr>
                        <td><strong>${escapeHtml(o.label)}</strong></td>
                        <td>${fmt(o.value)}</td>
                        <td>${typeTag}</td>
                        <td>${ratioMean}</td>
                        <td><code>${o.zScore >= 0 ? '+' : ''}${o.zScore.toFixed(2)}</code></td>
                        <td>+${fmt(Math.round(Math.abs(o.fenceDiff)))}</td>
                    </tr>
                `;
            }).join('');

            parts.push(`
                <div style="margin-bottom: 12px;">
                    <div class="report-deep-title" style="margin-bottom: 6px;">⚠️ 7) 1.5×IQR & Z-Score 이상치(Anomaly) 정밀 감사 테이블 (총 ${outliers.length}건 · |Z|≥2.0 ${zExtremeCount}건)</div>
                    <div class="report-table-scroll">
                        <table class="report-table">
                            <thead>
                                <tr><th>항목명</th><th>관측값</th><th>판정 등급</th><th>평균 대비</th><th>Z-Score</th><th>정상 경계 이탈폭</th></tr>
                            </thead>
                            <tbody>${outlierRowsHtml}</tbody>
                        </table>
                    </div>
                    ${outliers.length > shownOutliers.length ? `<p style="font-size:11px; color:#64748b; margin-top:4px;">※ 상위 편차 기준 ${shownOutliers.length}건 표출 (외 ${outliers.length - shownOutliers.length}건 추가 존재)</p>` : ''}
                </div>
            `);
    }

    // 7) 리스크 민감도(Stress Test), What-If 시뮬레이션 & 단계별 KPI 실행 로드맵
    if (includeOpts.roadmap) {
        const top1ShareNum = sum > 0 ? (top1.value / sum) * 100 : 0;
        const top3ShareNum = sum > 0 ? (sortedDesc.slice(0, Math.min(3, count)).reduce((a, b) => a + b.value, 0) / sum) * 100 : 0;
        const remainMean = count > 1 ? (sum - top1.value) / (count - 1) : 0;
        const bottomQuartile = sortedDesc.filter(d => d.value < q1);
        const belowMeanItems = sortedDesc.filter(d => d.value < mean);
        const liftTargetMed = median > 0 ? median : mean;
        const liftGainQ1 = bottomQuartile.reduce((acc, d) => acc + Math.max(0, liftTargetMed - d.value), 0);
        const liftPctQ1 = sum > 0 ? ((liftGainQ1 / sum) * 100).toFixed(1) : '0.0';
        const liftGainMean = belowMeanItems.reduce((acc, d) => acc + Math.max(0, mean - d.value), 0);
        const liftPctMean = sum > 0 ? ((liftGainMean / sum) * 100).toFixed(1) : '0.0';

        const showStressGrid = depth === 'executive' || depth === 'comprehensive' || depth === 'ultra';

        if (showStressGrid) {
            parts.push(`
                <div class="report-deep-grid" style="margin-bottom: 12px;">
                    <div class="report-deep-card warning">
                        <div class="report-deep-title">🛡️ 8) 핵심 개체 이탈 민감도 분석 (Stress Test)</div>
                        <p>최상위 1위 <strong>[${safeTop1}]</strong> 단일 개체 이탈 시 전체 ${safeY}의 <strong>${top1ShareNum.toFixed(1)}%</strong>가 즉시 감소하며, 잔여 ${Math.max(0, count - 1)}개 평균은 <strong>${fmt(Math.round(remainMean))}</strong>로 하락합니다. 상위 Top 3 동시 변동 시 노출 비중은 <strong>${top3ShareNum.toFixed(1)}%</strong>입니다.</p>
                    </div>
                    <div class="report-deep-card info">
                        <div class="report-deep-title">🔮 9) What-If 다중 개선 시뮬레이션</div>
                        <p>• <strong>[시나리오 A: 하위 25% → 중앙값 회복]</strong> ${bottomQuartile.length}개 개체 상향 시 총합 <strong>+${fmt(Math.round(liftGainQ1))} (+${liftPctQ1}%)</strong> 순증.<br>
                           • <strong>[시나리오 B: 평균 미만군 → 평균 도달]</strong> ${belowMeanItems.length}개 개체 개선 시 총합 <strong>+${fmt(Math.round(liftGainMean))} (+${liftPctMean}%)</strong> 도약 가능.</p>
                    </div>
                </div>
            `);
        }

        parts.push(`
            <div style="margin-bottom: 4px;">
                <div class="report-deep-title" style="margin-bottom: 6px;">🗓️ ${showStressGrid ? '10' : '8'}) 단계별 KPI 실행 로드맵 (Action Roadmap Matrix)</div>
                <div class="report-table-scroll">
                    <table class="report-table">
                        <thead>
                            <tr><th>추진 단계</th><th>핵심 실행 과제</th><th>타겟 대상</th><th>정량 목표 KPI</th><th>기대 효과</th></tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td><strong>단기 (1~30일)</strong></td>
                                <td>최상위 성공 요인 표준화 및 이상치(${outliers.length}건) 원인 실사</td>
                                <td>[${safeTop1}] 및 이상치군</td>
                                <td>이상치 100% 원인 규명</td>
                                <td>초기 리스크 차단 및 기준선 확립</td>
                            </tr>
                            <tr>
                                <td><strong>중기 (30~90일)</strong></td>
                                <td>하위 25%(Q1 미만) 집중 코칭 및 중위권 Tier-Up 지원</td>
                                <td>[${safeBottom1}] 등 ${bottomQuartile.length}개 개체</td>
                                <td>상·하위 격차(${topBottomRatio}배) 15%↓</td>
                                <td>최대 +${fmt(Math.round(liftGainQ1))} (+${liftPctQ1}%) 순증 기대</td>
                            </tr>
                            <tr>
                                <td><strong>장기 (90일~6개월)</strong></td>
                                <td>상위 20% 편중(${top20Share}%) 완화 및 3D·AI 정기 거버넌스 정착</td>
                                <td>전체 ${count.toLocaleString()}개 포트폴리오</td>
                                <td>변동계수(CV) ${Math.max(5, cv * 0.85).toFixed(1)}% 이하 안정화</td>
                                <td>지속 가능한 균형 성장 구조 완성</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        `);
    }

    const rawHtml = parts.join('\n');
    return applyToneToText(rawHtml, tone);
}

/**
 * Gemini LLM API 호출 (심층 지시 + 모델 자동 폴백)
 */
async function callGeminiReportAPI(apiKey, data) {
    const prompt = buildLLMPrompt(data);
    const models = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-1.5-flash'];
    let lastError = null;

    for (const model of models) {
        try {
            const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
            const response = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: prompt }] }],
                    generationConfig: {
                        responseMimeType: 'application/json',
                        temperature: 0.35,
                        maxOutputTokens: 8192
                    }
                })
            });

            if (!response.ok) {
                lastError = new Error(`Gemini API 오류 (${model}: ${response.status})`);
                if (response.status === 404 || response.status === 400) continue;
                throw lastError;
            }
            const resJson = await response.json();
            const candidateText = resJson.candidates?.[0]?.content?.parts?.[0]?.text;
            if (!candidateText) throw new Error('Gemini 응답 텍스트 없음');
            const cleanJson = candidateText.replace(/^```json\s*/, '').replace(/```\s*$/, '').trim();
            return JSON.parse(cleanJson);
        } catch (err) {
            lastError = err;
            if (!String(err.message).includes('404')) break;
        }
    }
    throw lastError || new Error('Gemini API 호출 실패');
}

/**
 * OpenAI GPT API 호출
 */
async function callOpenAIReportAPI(apiKey, data) {
    const prompt = buildLLMPrompt(data);
    const url = 'https://api.openai.com/v1/chat/completions';
    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
            model: 'gpt-4o-mini',
            messages: [{ role: 'user', content: prompt }],
            response_format: { type: 'json_object' },
            temperature: 0.35,
            max_tokens: 4096
        })
    });

    if (!response.ok) throw new Error(`OpenAI API 오류 (${response.status})`);
    const resJson = await response.json();
    const content = resJson.choices?.[0]?.message?.content;
    if (!content) throw new Error('OpenAI 응답 텍스트 없음');
    return JSON.parse(content);
}

/**
 * Gemini / OpenAI 공용 심층 프롬프트 빌더
 */
function buildLLMPrompt(data) {
    const depthSpecs = {
        standard: {
            guide: '1단계 표준 요약 분석 모드입니다. 핵심 수치와 요점을 간결명료하게 작성하세요.',
            summaryParas: '3단락',
            recCount: 3,
            includeDeepNarrative: false
        },
        detailed: {
            guide: '2단계 심층 상세 분석 모드입니다. 사분위수(Q1/Q3/IQR), 평균 이상 비율, 왜도/절사평균, 다변량 상관관계, 상·하위 비교까지 구체적 수치를 인용해 풍부하게 서술하세요.',
            summaryParas: '4~5단락',
            recCount: 5,
            includeDeepNarrative: true
        },
        executive: {
            guide: '3단계 컨설팅·전략 심화 모드입니다. 맥킨지/BCG 스타일로 핵심 개체 이탈 민감도, 하위 25% 개선 What-If 시뮬레이션 효과, 전략적 레버리지 포인트를 깊이 있게 작성하세요.',
            summaryParas: '5~6단락',
            recCount: 5,
            includeDeepNarrative: true
        },
        comprehensive: {
            guide: '4단계 풀스펙 종합 감사 모드입니다. 데이터 품질, 백분위(P10~P90), Z-Score 이상치 검증, 다변량 인과 추정, 리스크 민감도, 단계별 KPI 실행 로드맵까지 전수 감사 수준으로 매우 상세하게 서술하세요.',
            summaryParas: '6~7단락',
            recCount: 6,
            includeDeepNarrative: true
        },
        ultra: {
            guide: '5단계 초정밀 마스터 리포트 모드입니다. 모든 통계·추세·다변량·이상치·시나리오·실행 KPI를 빠짐없이 최고 밀도의 컨설팅 보고서 문장으로 상세 서술하세요.',
            summaryParas: '7~8단락',
            recCount: 6,
            includeDeepNarrative: true
        }
    };
    const spec = depthSpecs[data.depth] || depthSpecs.detailed;

    const topPreview = (data.sortedDesc || []).slice(0, 5).map((d, i) => `${i + 1}위 ${d.label}(${d.value})`).join(', ');
    const bottomPreview = (data.sortedDesc || []).slice(-3).reverse().map((d, i) => `하위${i + 1} ${d.label}(${d.value})`).join(', ');
    const outlierPreview = (data.outliers || []).slice(0, 5).map(o => `${o.label}(${o.value}, Z=${o.zScore?.toFixed(2) || '-'})`).join(', ') || '없음';
    const trendLine = data.trendStats
        ? `방향=${data.trendStats.direction}, 기울기=${data.trendStats.slope.toFixed(2)}, R²=${data.trendStats.r2.toFixed(2)}, 전후반기변화=${data.trendStats.halfChangePct !== null ? data.trendStats.halfChangePct.toFixed(1) + '%' : 'N/A'}`
        : '해당 없음';

    return `
당신은 최고의 데이터 분석가이자 수석 경영 컨설턴트입니다. 다음 상세 데이터 통계치를 바탕으로 깊이 있고 전문적인 한국어 분석 보고서 콘텐츠를 JSON 형식으로 작성해 주세요.

[작성 목표 및 스타일]
- 보고서 유형: ${data.typeLabel || data.type} (코드: ${data.type})
- 분석 깊이: ${spec.guide}
- 문체 어조: ${data.toneLabel || data.tone} (코드: ${data.tone}) — 본문 전체, 진단 카드, 실행 권고안까지 일관되게 적용하세요.
- 사용자 맞춤 중점 지시사항: ${data.customFocus ? data.customFocus : '지정 없음 (전반적 심층 분석 수행)'}

[데이터셋 전체 통계 프로파일]
- 파일명: ${data.fileName} (원천 ${data.datasetMeta?.totalRows || data.count}행 × ${data.datasetMeta?.totalCols || '-'}열, 결측 ${data.datasetMeta?.missingCount || 0}건, 0값 ${data.datasetMeta?.zeroCount || 0}건, 음수 ${data.datasetMeta?.negativeCount || 0}건)
- 분석 지표: [X: ${data.xColName}] × [Y: ${data.yColName}]
- 유효 건수: ${data.count} (평균 이상 개체: ${data.aboveMeanCount}건 / ${data.aboveMeanPct}%)
- 합계: ${data.sum}, 평균: ${data.mean}, 10% 절사평균: ${data.datasetMeta?.trimmedMean}, 중앙값: ${data.median}
- 백분위: P10=${data.datasetMeta?.p10}, Q1=${data.q1}, Q3=${data.q3}, P90=${data.datasetMeta?.p90}, IQR=${data.iqr}
- 최소: ${data.min}, 최대: ${data.max}, 범위: ${data.range}
- 표준편차: ${data.stddev}, 변동계수(CV): ${data.cv}%, 왜도: ${data.datasetMeta?.skewness?.toFixed(2)}, 첨도: ${data.datasetMeta?.kurtosis?.toFixed(2)}
- 집중도(HHI): ${data.hhi}, 상위 20% 점유율: ${data.top20Share}%, 하위 20% 점유율: ${data.bottom20Share}%
- 상위 Top5: ${topPreview}
- 하위 Bottom3: ${bottomPreview}
- 상·하위 격차 배율: ${data.topBottomRatio}배
- 이상치(1.5×IQR 이탈): 총 ${data.outliers.length}건 (${outlierPreview})
- 순서/시계열 추세: ${trendLine}
- 다변량 상관정보: ${data.multiColAnalysis?.info || '단일 수치 지표'}

반드시 아래 JSON 포맷만을 반환하세요 (마크다운 코드블록 없이 순수 JSON만 반환):
{
  "title": "보고서 제목 문자열",
  "subtitle": "부제목 문자열",
  "customFocusInsight": "${data.customFocus ? '사용자 중점 지시사항에 직접 답변하는 심층 브리핑 HTML (<p> 및 <ul><li> 활용)' : ''}",
  "executiveSummary": "경영진 핵심 요약 브리핑 HTML (<p>태그로 정확히 ${spec.summaryParas}, 각 문단은 최소 3문장 이상 구체적 수치 인용)",
  "paretoDiagnostic": "파레토 집중도 및 HHI 심층 분석 HTML 문자열 (상·하위 비중과 리스크/기회 포함)",
  "outlierDiagnostic": "이상치 및 절사평균 비교 정밀 진단 HTML 문자열",
  "cvDiagnostic": "변동성(CV), 왜도·첨도 및 분포 안정성 심층 분석 HTML 문자열",
  "spreadDiagnostic": "상하위 격차, 사분위(Q1~Q3) 및 P90/P10 스프레드 진단 HTML 문자열",
  "deepNarrativeHtml": "${spec.includeDeepNarrative ? '구조적 인과관계, 추세 모멘텀, 핵심 개체 민감도 및 시나리오 해석을 담은 2~3개 <p> 단락 HTML' : ''}",
  "recommendations": [
    ${Array.from({ length: spec.recCount }, (_, i) => `{ "title": "실행 제언 ${i + 1} 제목 (우선순위/구체적 대상 포함)", "desc": "실행 방법, 목표 KPI 및 기대 정량 효과를 포함한 상세 내용 (2~3문장)" }`).join(',\n    ')}
  ]
}
`;
}

/**
 * AI 보고서 모달 및 툴바 이벤트 바인딩
 */
export function bindAiReportEvents() {
    const aiReportModal = $('ai-report-modal');
    const btnCloseReportModal = $('btn-close-report-modal');
    const btnGenerateAiReport = $('btn-generate-ai-report');
    const btnReportEditMode = $('btn-report-edit-mode');
    const reportEditLabel = $('report-edit-label');
    const btnReportCopy = $('btn-report-copy');
    const btnReportCopyMd = $('btn-report-copy-md');
    const btnReportExportHtml = $('btn-report-export-html');
    const btnReportPrint = $('btn-report-print');
    const aiReportPaper = $('ai-report-paper');
    const aiReportContent = $('ai-report-content');
    const aiApiModal = $('ai-api-modal');
    const btnAiApiSettings = $('btn-ai-api-settings');
    const btnCloseApiModal = $('btn-close-api-modal');
    const inputGeminiKey = $('input-gemini-key');
    const inputOpenaiKey = $('input-openai-key');
    const btnSaveApiKeys = $('btn-save-api-keys');
    const btnClearApiKeys = $('btn-clear-api-keys');
    const detailPanel = $('ai-toolbar-detail-panel');
    const btnToggleDetailPanel = $('btn-toggle-detail-panel');
    const customFocusInput = $('ai-report-custom-focus');

    // 모달 열기 버튼들
    $('btn-print-report')?.addEventListener('click', () => openAiReportStudio());
    $('btn-open-report-from-analysis')?.addEventListener('click', () => openAiReportStudio());
    $('btn-auto-report-quick')?.addEventListener('click', () => openAiReportStudio({ stream: true }));

    // 사이드바 AI 추천 보고서 배지 클릭 시 자동 추천 모드로 모달 오픈
    const sidebarRecBadge = $('ai-recommended-report-badge');
    sidebarRecBadge?.addEventListener('click', () => {
        const aiReportType = $('ai-report-type');
        if (aiReportType) aiReportType.value = 'auto';
        openAiReportStudio({ stream: true });
    });

    // 상세 작성 옵션 패널 접기/펼치기
    btnToggleDetailPanel?.addEventListener('click', () => {
        if (!detailPanel) return;
        const isHidden = detailPanel.style.display === 'none';
        detailPanel.style.display = isHidden ? 'flex' : 'none';
        btnToggleDetailPanel.textContent = isHidden ? '🎛️ 상세 옵션 접기 ▴' : '🎛️ 상세 옵션 펼치기 ▾';
    });

    // 중점 분석 키워드 빠른 추가 칩
    document.querySelectorAll('.ai-focus-preset-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            if (!customFocusInput) return;
            const phrase = btn.getAttribute('data-focus') || '';
            if (!phrase) return;
            const current = customFocusInput.value.trim();
            if (current.includes(phrase)) return;
            customFocusInput.value = current ? `${current}, ${phrase}` : phrase;
            customFocusInput.focus();
        });
    });

    // 중점 분석 입력창에서 Enter 입력 시 즉시 재작성
    customFocusInput?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && appState.parsedData) {
            e.preventDefault();
            generateAIReport({ stream: true });
        }
    });

    // 세부 포함 섹션 체크박스 변경 시 즉시 보고서 갱신
    [
        'opt-include-trend',
        'opt-include-roadmap',
        'opt-include-3d'
    ].forEach(id => {
        $(id)?.addEventListener('change', () => {
            if (appState.parsedData) generateAIReport({ stream: false });
        });
    });

    // 보고서 유형 셀렉트박스 변경 시 UI 상태 업데이트
    const aiReportType = $('ai-report-type');
    const autoBadge = $('ai-report-auto-badge');
    const reasonBox = $('ai-report-detected-reason');
    const aiReportTone = $('ai-report-tone');
    const toneAutoBadge = $('ai-tone-auto-badge');
    const toneReasonBox = $('ai-tone-detected-reason');

    aiReportType?.addEventListener('change', () => {
        if (aiReportType.value === 'auto') {
            if (autoBadge) {
                autoBadge.textContent = 'AI 추천 ON';
                autoBadge.style.background = 'linear-gradient(135deg, #4f46e5, #7c3aed)';
            }
            updateReportRecommendationUI();
        } else {
            if (autoBadge) {
                autoBadge.textContent = '수동 선택';
                autoBadge.style.background = '#475569';
            }
            if (reasonBox) {
                reasonBox.innerHTML = `<strong>[유형 수동]</strong> ${aiReportType.selectedOptions[0]?.textContent.split(' ')[1] || '선택됨'}`;
            }
            if (aiReportTone && aiReportTone.value === 'auto') {
                const recTone = inferBestReportTone(aiReportType.value);
                if (toneReasonBox) {
                    toneReasonBox.innerHTML = `&nbsp;•&nbsp; <strong>[어조 추천]</strong> ${recTone.name}`;
                }
            }
        }
    });

    // 어조 셀렉트박스 변경 시 상태 업데이트
    aiReportTone?.addEventListener('change', () => {
        if (aiReportTone.value === 'auto') {
            if (toneAutoBadge) {
                toneAutoBadge.textContent = 'AI 어조 ON';
                toneAutoBadge.style.background = 'linear-gradient(135deg, #4f46e5, #7c3aed)';
            }
            updateReportRecommendationUI();
        } else {
            if (toneAutoBadge) {
                toneAutoBadge.textContent = '수동 선택';
                toneAutoBadge.style.background = '#475569';
            }
            if (toneReasonBox) {
                toneReasonBox.innerHTML = `&nbsp;•&nbsp; <strong>[어조 수동]</strong> ${aiReportTone.selectedOptions[0]?.textContent.split(' ')[1] || '선택됨'}`;
            }
        }
    });

    // 모달 상단 배지 클릭 시 언제든 AI 자동 추천으로 재설정
    autoBadge?.addEventListener('click', () => {
        if (aiReportType) {
            aiReportType.value = 'auto';
            aiReportType.dispatchEvent(new Event('change'));
            generateAIReport();
        }
    });

    toneAutoBadge?.addEventListener('click', () => {
        if (aiReportTone) {
            aiReportTone.value = 'auto';
            aiReportTone.dispatchEvent(new Event('change'));
            generateAIReport();
        }
    });
    btnGenerateAiReport?.addEventListener('click', () => generateAIReport({ stream: true }));

    const aiReportDepth = $('ai-report-depth');
    const depthAutoBadge = $('ai-depth-auto-badge');
    const depthReasonBox = $('ai-depth-detected-reason');
    aiReportDepth?.addEventListener('change', () => {
        if (aiReportDepth.value === 'auto') {
            if (depthAutoBadge) {
                depthAutoBadge.textContent = 'AI 심층 ON';
                depthAutoBadge.style.background = 'linear-gradient(135deg, #4f46e5, #7c3aed)';
            }
            updateReportRecommendationUI();
        } else {
            if (depthAutoBadge) {
                depthAutoBadge.textContent = '수동 선택';
                depthAutoBadge.style.background = '#475569';
            }
            if (depthReasonBox) {
                depthReasonBox.innerHTML = `&nbsp;•&nbsp; <strong>[깊이 수동]</strong> ${DEPTH_LABELS[aiReportDepth.value] || aiReportDepth.value}`;
            }
        }
        if (appState.parsedData) generateAIReport({ stream: false });
    });
    depthAutoBadge?.addEventListener('click', () => {
        if (aiReportDepth) {
            aiReportDepth.value = 'auto';
            aiReportDepth.dispatchEvent(new Event('change'));
        }
    });

    // 닫기 핸들러
    btnCloseReportModal?.addEventListener('click', () => {
        if (aiReportModal) aiReportModal.style.display = 'none';
    });
    aiReportModal?.addEventListener('click', (e) => {
        if (e.target === aiReportModal) aiReportModal.style.display = 'none';
    });

    // 직접 편집 모드 토글
    btnReportEditMode?.addEventListener('click', () => {
        appState.isReportEditMode = !appState.isReportEditMode;
        if (aiReportPaper) aiReportPaper.classList.toggle('editing', appState.isReportEditMode);
        if (aiReportContent) {
            aiReportContent.querySelectorAll('.report-editable').forEach(el => {
                el.contentEditable = appState.isReportEditMode ? 'true' : 'false';
            });
        }
        if (btnReportEditMode) btnReportEditMode.classList.toggle('active', appState.isReportEditMode);
        if (reportEditLabel) reportEditLabel.textContent = appState.isReportEditMode ? '편집 완료' : '직접 편집';
        showToast(appState.isReportEditMode ? '✏️ <strong>직접 편집 모드가 켜졌습니다:</strong> 보고서 텍스트를 클릭하여 자유롭게 수정한 후 인쇄할 수 있습니다.' : '💾 <strong>편집 완료:</strong> 수정된 내용이 저장되었습니다.');
    });

    // 클립보드 텍스트 복사
    btnReportCopy?.addEventListener('click', async () => {
        if (!aiReportContent || !aiReportContent.innerText.trim()) {
            showToast('⚠️ 복사할 보고서 내용이 없습니다.');
            return;
        }
        try {
            await navigator.clipboard.writeText(aiReportContent.innerText);
            showToast('📋 <strong>보고서 복사 완료!</strong> 워드, 노션, 슬랙 등에 바로 붙여넣기(Ctrl+V)하실 수 있습니다.');
        } catch (err) {
            console.error('클립보드 복사 에러:', err);
            showToast('⚠️ 클립보드 복사에 실패했습니다.');
        }
    });

    // 클립보드 Markdown 복사
    btnReportCopyMd?.addEventListener('click', async () => {
        if (!aiReportContent || !aiReportContent.innerText.trim()) {
            showToast('⚠️ 복사할 보고서 내용이 없습니다.');
            return;
        }
        try {
            const md = convertReportElementToMarkdown(aiReportContent);
            await navigator.clipboard.writeText(md);
            showToast('📝 <strong>Markdown 복사 완료!</strong> 노션·깃허브·옵시디언에 표와 구조 그대로 붙여넣기 하실 수 있습니다.');
        } catch (err) {
            console.error('Markdown 복사 에러:', err);
            showToast('⚠️ Markdown 복사에 실패했습니다.');
        }
    });

    // 단일 HTML 보고서 저장
    btnReportExportHtml?.addEventListener('click', exportReportAsHTML);

    // 인쇄
    btnReportPrint?.addEventListener('click', printCurrentReport);

    // API 설정 모달
    btnAiApiSettings?.addEventListener('click', () => {
        if (inputGeminiKey) inputGeminiKey.value = localStorage.getItem('agy_gemini_api_key') || '';
        if (inputOpenaiKey) inputOpenaiKey.value = localStorage.getItem('agy_openai_api_key') || '';
        if (aiApiModal) aiApiModal.style.display = 'flex';
    });
    btnCloseApiModal?.addEventListener('click', () => {
        if (aiApiModal) aiApiModal.style.display = 'none';
    });
    aiApiModal?.addEventListener('click', (e) => {
        if (e.target === aiApiModal) aiApiModal.style.display = 'none';
    });

    btnSaveApiKeys?.addEventListener('click', () => {
        if (inputGeminiKey) localStorage.setItem('agy_gemini_api_key', inputGeminiKey.value.trim());
        if (inputOpenaiKey) localStorage.setItem('agy_openai_api_key', inputOpenaiKey.value.trim());
        showToast('🔑 <strong>API 키 저장 완료:</strong> 브라우저 로컬 저장소에 안전하게 보관되었습니다.');
        if (aiApiModal) aiApiModal.style.display = 'none';
    });

    btnClearApiKeys?.addEventListener('click', () => {
        localStorage.removeItem('agy_gemini_api_key');
        localStorage.removeItem('agy_openai_api_key');
        if (inputGeminiKey) inputGeminiKey.value = '';
        if (inputOpenaiKey) inputOpenaiKey.value = '';
        showToast('🗑️ 저장된 API 키가 모두 삭제되었습니다.');
    });

    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (aiApiModal && aiApiModal.style.display !== 'none') aiApiModal.style.display = 'none';
            else if (aiReportModal && aiReportModal.style.display !== 'none') aiReportModal.style.display = 'none';
        }
    });
}
