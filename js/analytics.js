/**
 * ==============================================================================
 * [analytics.js] 스마트 데이터 분석, 8대 기술통계, IQR 이상치 탐지 & 시각화 추천 엔진
 * ==============================================================================
 */
import { $, appState, showToast } from './state.js';

const DATE_PATTERNS = [
    /^\d{4}[-/]\d{1,2}[-/]\d{1,2}$/,
    /^\d{1,2}[-/]\d{1,2}[-/]\d{4}$/,
    /^\d{4}년/,
    /^\d{4}$/
];

export function fmt(n) {
    return typeof n === 'number' ? n.toLocaleString(undefined, { maximumFractionDigits: 2 }) : n;
}

export function statRow(label, value) {
    return `<div class="stat-row"><span class="stat-label">${label}</span><span class="stat-value">${value}</span></div>`;
}

/**
 * 수치 배열에 대한 요약 통계 및 IQR/Z-Score 기반 이상치 판별기 생성
 */
export function computeSeriesStats(values) {
    const nums = (values || []).map(v => Number(v)).filter(v => Number.isFinite(v));
    if (nums.length === 0) {
        return {
            count: 0, sum: 0, mean: 0, median: 0, stddev: 0,
            q1: 0, q3: 0, iqr: 0, upperLimit: Infinity, lowerLimit: -Infinity,
            min: 0, max: 0, isOutlier: () => false, getOutlierType: () => null
        };
    }

    const count = nums.length;
    const sum = nums.reduce((a, b) => a + b, 0);
    const mean = sum / count;
    const sorted = [...nums].sort((a, b) => a - b);
    const min = sorted[0];
    const max = sorted[count - 1];
    const median = count % 2 === 0
        ? (sorted[count / 2 - 1] + sorted[count / 2]) / 2
        : sorted[Math.floor(count / 2)];
    const q1 = sorted[Math.floor(count * 0.25)];
    const q3 = sorted[Math.floor(count * 0.75)];
    const rawIqr = q3 - q1;
    const variance = nums.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0) / count;
    const stddev = Math.sqrt(variance);

    const useIqr = rawIqr > 1e-9;
    const iqr = rawIqr;
    const upperLimit = useIqr ? q3 + 1.5 * rawIqr : (stddev > 1e-9 ? mean + 2.0 * stddev : Infinity);
    const lowerLimit = useIqr ? q1 - 1.5 * rawIqr : (stddev > 1e-9 ? mean - 2.0 * stddev : -Infinity);

    const getOutlierType = (v) => {
        if (!Number.isFinite(v) || count < 4) return null;
        if (v > upperLimit) return 'high';
        if (v < lowerLimit) return 'low';
        return null;
    };

    return {
        count, sum, mean, median, stddev, q1, q3, iqr,
        upperLimit, lowerLimit, min, max,
        isOutlier: (v) => getOutlierType(v) !== null,
        getOutlierType
    };
}

/**
 * 3D/2D 공용 기준 평면(평균/중앙값/목표) 설정 및 값 반환
 */
export function getActiveThresholdInfo(valuesOrStats) {
    const stats = Array.isArray(valuesOrStats) ? computeSeriesStats(valuesOrStats) : valuesOrStats;
    const toggleEl = $('toggle-threshold-plane');
    const modeEl = $('threshold-mode');
    const targetEl = $('threshold-target-value');

    const enabled = toggleEl ? toggleEl.checked : appState.showThresholdPlane !== false;
    const mode = modeEl ? modeEl.value : (appState.thresholdMode || 'mean');
    const rawTarget = targetEl && targetEl.value !== ''
        ? parseFloat(targetEl.value)
        : appState.thresholdTargetValue;

    if (!stats || !stats.count) {
        return { enabled: false, mode, value: 0, label: '평균선', colorHex: 0x10b981, cssColor: '#10b981' };
    }

    if (mode === 'median') {
        return { enabled, mode: 'median', value: stats.median, label: '중앙값선', colorHex: 0x6366f1, cssColor: '#6366f1' };
    }
    if (mode === 'target' && Number.isFinite(rawTarget)) {
        return { enabled, mode: 'target', value: rawTarget, label: '목표선', colorHex: 0xf59e0b, cssColor: '#f59e0b' };
    }
    return { enabled, mode: 'mean', value: stats.mean, label: '평균선', colorHex: 0x10b981, cssColor: '#10b981' };
}

/**
 * 3D/2D 이상치 강조 활성화 여부 확인
 */
export function isOutlierHighlightEnabled() {
    const el = $('toggle-outlier-highlight');
    return el ? el.checked : appState.highlightOutliers3D !== false;
}

/**
 * 데이터셋 기술통계 및 컬럼 속성 분류
 */
export function analyzeData(data) {
    const { headers, rows } = data;
    const colCount = headers.length, rowCount = rows.length;
    const columnTypes = [], numericCols = [], categoryCols = [], dateCols = [];

    for (let c = 0; c < colCount; c++) {
        let valueCount = 0;
        let numericCount = 0;
        let dateCount = 0;
        for (const row of rows) {
            const value = row[c];
            if (value === '') continue;
            valueCount++;
            if (!isNaN(parseFloat(value)) && isFinite(value)) numericCount++;
            if (DATE_PATTERNS.some(pattern => pattern.test(value))) dateCount++;
        }
        const denominator = Math.max(valueCount, 1);
        const numRatio = numericCount / denominator;
        const dateRatio = dateCount / denominator;

        if (numRatio >= 0.8) { columnTypes.push('number'); numericCols.push(c); }
        else if (dateRatio >= 0.6) { columnTypes.push('date'); dateCols.push(c); }
        else { columnTypes.push('category'); categoryCols.push(c); }
    }

    const numericStats = {};
    numericCols.forEach(c => {
        const vals = rows.map(r => parseFloat(r[c])).filter(v => !isNaN(v));
        if (!vals.length) return;
        const sum = vals.reduce((a, b) => a + b, 0);
        const mean = sum / vals.length;
        const sorted = [...vals].sort((a, b) => a - b);
        numericStats[headers[c]] = {
            sum, mean, min: sorted[0], max: sorted[sorted.length - 1],
            median: sorted[Math.floor(sorted.length / 2)], count: vals.length,
            stddev: Math.sqrt(vals.reduce((s, v) => s + (v - mean) ** 2, 0) / vals.length)
        };
    });

    const categoryInfo = {};
    categoryCols.forEach(c => {
        const unique = new Set();
        for (const row of rows) {
            if (row[c] !== '') unique.add(row[c]);
        }
        categoryInfo[headers[c]] = { uniqueCount: unique.size, topValues: [...unique].slice(0, 20) };
    });

    const recommendedCharts = getRecommendations(rowCount, numericCols, categoryCols, dateCols, headers, categoryInfo);
    return { rowCount, colCount, columnTypes, numericCols, categoryCols, dateCols, numericStats, categoryInfo, recommendedCharts, headers };
}

function getRecommendations(rowCount, numericCols, categoryCols, dateCols, headers, categoryInfo) {
    const recs = [];
    const hasDate = dateCols.length > 0, hasCat = categoryCols.length > 0, hasNum = numericCols.length > 0;

    if (hasDate && hasNum) recs.push({ type: 'line', reason: '시계열 추세 분석' });
    if (hasCat && hasNum) {
        const uq = categoryInfo[headers[categoryCols[0]]]?.uniqueCount || 0;
        if (uq <= 8) { recs.push({ type: 'pie', reason: `${uq}개 카테고리 비율` }); recs.push({ type: 'doughnut', reason: '도넛 비율' }); }
        if (uq <= 15) { recs.push({ type: 'bar', reason: '카테고리별 비교' }); recs.push({ type: 'radar', reason: '다항목 비교' }); }
        else recs.push({ type: 'horizontalBar', reason: `많은 항목(${uq}개) 가로 비교` });
    }
    if (numericCols.length >= 2) recs.push({ type: 'scatter', reason: '수치 상관관계 분석' });
    if (!hasCat && !hasDate && hasNum) recs.push({ type: 'bar', reason: '수치 비교' });
    if (!recs.length) recs.push({ type: 'bar', reason: '기본 막대' });
    return recs;
}

/**
 * 분석 결과 UI 표출
 */
export function displayAnalysis(analysis) {
    const analysisSection = $('analysis-section');
    const analysisResultEl = $('analysis-result');
    if (analysisSection) analysisSection.style.display = '';
    if (!analysisResultEl) return;

    const tl = { number: '숫자', date: '날짜', category: '문자' };
    let html = '';
    html += statRow('행 × 열', `${analysis.rowCount} × ${analysis.colCount}`);
    html += `<div class="stat-row"><span class="stat-label">컬럼</span><span class="stat-value" style="font-size:11px;">`;
    analysis.columnTypes.forEach((t, i) => { html += `${analysis.headers[i]}(${tl[t]}) `; });
    html += `</span></div>`;

    Object.entries(analysis.numericStats).forEach(([col, s]) => {
        html += `<div style="margin-top:8px;"><strong style="color:#4338ca;">${col}</strong></div>`;
        html += statRow('평균', fmt(s.mean));
        html += statRow('범위', `${fmt(s.min)} ~ ${fmt(s.max)}`);
        html += statRow('합계', fmt(s.sum));
        html += statRow('표준편차', fmt(s.stddev));
    });

    html += `<div id="dynamic-recommend-box"></div>`;
    analysisResultEl.innerHTML = html;
    renderAIInsights(analysis);
}

/**
 * AI 인사이트 & 이상치(Anomaly) 자동 브리핑 렌더러
 */
export function renderAIInsights(analysis) {
    const box = $('ai-insight-box');
    const xAxisSelect = $('x-axis-select');
    const yAxisSelect = $('y-axis-select');
    if (!box || !appState.parsedData || !yAxisSelect || !xAxisSelect) return;

    const yIdx = parseInt(yAxisSelect.value);
    const xIdx = parseInt(xAxisSelect.value);
    if (isNaN(yIdx) || isNaN(xIdx) || !appState.parsedData.headers[yIdx]) return;

    const yColName = appState.parsedData.headers[yIdx];
    const rows = appState.parsedData.rows;
    const items = [];
    rows.forEach((r, i) => {
        const val = parseFloat(String(r[yIdx] ?? '').replace(/,/g, '').trim());
        if (!Number.isFinite(val)) return;
        items.push({
            label: String(r[xIdx] || `항목 #${i + 1}`),
            value: val,
            idx: i
        });
    });

    if (items.length === 0) {
        box.innerHTML = '';
        return;
    }

    const seriesStats = computeSeriesStats(items.map(d => d.value));
    const { sum, count, mean, median, q1, q3, stddev } = seriesStats;
    items.sort((a, b) => a.value - b.value);

    const outliers = items.filter(d => seriesStats.isOutlier(d.value));
    const topOutlier = outliers.reduce(
        (top, item) => !top || item.value > top.value ? item : top,
        null
    );

    const top1 = items[count - 1];
    const bottom1 = items[0];
    const spreadRatio = bottom1.value > 0 && top1.value >= 0 ? `${(top1.value / bottom1.value).toFixed(1)}배` : fmt(top1.value - bottom1.value);
    const aboveMeanCount = items.filter(d => d.value >= mean).length;
    const aboveMeanPct = ((aboveMeanCount / count) * 100).toFixed(1);

    // 파레토 80/20 법칙
    const top20Count = Math.max(1, Math.round(count * 0.2));
    const top20Sum = items.slice(count - top20Count).reduce((acc, cur) => acc + cur.value, 0);
    const top20Share = sum > 0 ? ((top20Sum / sum) * 100).toFixed(1) : '0.0';

    // 변동계수 (CV)
    const cv = Math.abs(mean) > 1e-9 ? (stddev / Math.abs(mean)) : 0;
    const cvPct = (cv * 100).toFixed(1);

    let cvDesc = '항목 간 편차가 적당하며 안정적인 분포입니다.';
    if (cv < 0.3) cvDesc = '모든 항목이 고르게 평준화되어 차이가 적습니다.';
    else if (cv > 0.8) cvDesc = '항목 간 격차가 극심하여 상위 항목에 쏠려 있습니다.';

    // 다변량 최상위 상관 지표 자동 탐색
    let corrLine = '';
    const otherNumCols = (analysis.numericCols || []).filter(ci => ci !== yIdx && ci !== xIdx);
    if (otherNumCols.length > 0) {
        let bestCorr = null;
        for (const ci of otherNumCols) {
            const pairs = rows
                .map(r => [parseFloat(String(r[yIdx] ?? '').replace(/,/g, '')), parseFloat(String(r[ci] ?? '').replace(/,/g, ''))])
                .filter(([a, b]) => Number.isFinite(a) && Number.isFinite(b));
            if (pairs.length < 3) continue;
            const mx = pairs.reduce((s, p) => s + p[0], 0) / pairs.length;
            const my = pairs.reduce((s, p) => s + p[1], 0) / pairs.length;
            let num = 0, dx = 0, dy = 0;
            for (const [a, b] of pairs) {
                num += (a - mx) * (b - my);
                dx += (a - mx) ** 2;
                dy += (b - my) ** 2;
            }
            const rVal = (dx > 0 && dy > 0) ? (num / Math.sqrt(dx * dy)) : 0;
            if (!bestCorr || Math.abs(rVal) > Math.abs(bestCorr.r)) {
                bestCorr = { name: appState.parsedData.headers[ci], r: rVal };
            }
        }
        if (bestCorr) {
            const dir = bestCorr.r >= 0 ? '양(+)' : '음(-)';
            corrLine = `
        <div class="ai-insight-item">
            🔗 <strong>핵심 연관 지표:</strong> [${bestCorr.name}]과 상관계수 <strong>r=${bestCorr.r.toFixed(2)}</strong> (${dir}의 상관, R²=${(bestCorr.r ** 2).toFixed(2)})를 보입니다.
        </div>`;
        }
    }

    let html = `
    <div class="ai-insight-header">
        <div class="ai-insight-title">
            <span>✨ AI 실시간 심층 인사이트</span>
        </div>
        <span class="ai-insight-badge">자동 정밀 분석</span>
    </div>
    <div class="ai-insight-list">
        <div class="ai-insight-item highlight">
            📌 <strong>규모·분포 요약:</strong> [${yColName}] 총합 <strong>${fmt(sum)}</strong> · 평균 <strong>${fmt(Math.round(mean))}</strong> · 중앙값 <strong>${fmt(Math.round(median))}</strong> (Q1 ${fmt(Math.round(q1))} ~ Q3 ${fmt(Math.round(q3))})
        </div>
        <div class="ai-insight-item">
            🏆 <strong>상·하위 격차:</strong> 1위 <strong>[${top1.label}]</strong>(${fmt(top1.value)}) vs 최하위 <strong>[${bottom1.label}]</strong>(${fmt(bottom1.value)}) → 격차 <strong>${spreadRatio}</strong> · 평균 이상 <strong>${aboveMeanCount}건(${aboveMeanPct}%)</strong>
        </div>
        <div class="ai-insight-item">
            📊 <strong>파레토 & 변동성:</strong> 상위 <strong>${top20Count}개(${Math.round(top20Count/count*100)}%)</strong>가 <strong>${top20Share}%</strong> 점유 · 변동계수(CV) <strong>${cvPct}%</strong> (${cvDesc})
        </div>
        ${corrLine}
    `;

    if (outliers.length > 0) {
        const ratio = mean > 0 ? (topOutlier.value / mean).toFixed(1) : '-';
        html += `
        <div class="ai-insight-item outlier">
            ⚠️ <strong>이상치(Anomaly) 감지 (${outliers.length}건):</strong> [${topOutlier.label}] 항목이 <strong>${fmt(topOutlier.value)}</strong>로 평균의 <strong>${ratio}배</strong>에 달하는 통계적 극단값입니다.
            <button type="button" id="btn-highlight-outliers" class="ai-outlier-btn">
                ⚡ 이상치 ${outliers.length}건 3D 집중 하이라이트
            </button>
        </div>
        `;
    } else {
        html += `
        <div class="ai-insight-item">
            ✅ <strong>이상치 검증:</strong> 1.5×IQR 기준을 벗어나는 극단적 이상치가 없으며 안정적입니다.
        </div>
        `;
    }

    html += `</div>`;
    box.innerHTML = html;

    $('btn-highlight-outliers')?.addEventListener('click', () => {
        if (!outliers.length) return;
        const outlierToggle = $('toggle-outlier-highlight');
        if (outlierToggle && !outlierToggle.checked) {
            outlierToggle.checked = true;
            appState.highlightOutliers3D = true;
            if (window.__applyVisualization) window.__applyVisualization();
        }
        const matchedIdx = appState.dataObjects.findIndex(obj =>
            obj?.userData?.name === topOutlier.label && Number(obj?.userData?.value) === topOutlier.value
        );
        const idxToUse = matchedIdx !== -1 ? matchedIdx : topOutlier.idx;
        const target = appState.dataObjects[idxToUse];
        if (target && window.__selectObject) {
            window.__selectObject(target, idxToUse);
            showToast(`🎯 이상치 <strong>[${topOutlier.label}]</strong>에 카메라를 집중했습니다!`);
        } else {
            showToast(`⚠️ [${topOutlier.label}] 항목이 현재 필터 범위 밖에 있습니다. 필터를 초기화하면 3D에서 바로 확인할 수 있습니다.`);
        }
    });
}

/**
 * 3D 스타일 자동 추천
 */
export function inferBest3DStyle(labels, values, analysis) {
    if (!analysis) return 'box';

    // 1. 2D 보조 차트 타입이 선택되어 있다면 3D 시각화도 자연스럽게 대응되는 3D 형태로 동기화
    const chartTypeSelect = $('chart-type-select');
    if (chartTypeSelect && chartTypeSelect.value && chartTypeSelect.value !== 'auto') {
        const ct = chartTypeSelect.value;
        if (ct === 'pie') return 'pie';
        if (ct === 'doughnut') return 'donut';
        if (ct === 'line') return 'line';
        if (ct === 'scatter') return 'scatter';
        if (ct === 'polarArea') return 'donut';
    }

    const xAxisSelect = $('x-axis-select');
    const yAxisSelect = $('y-axis-select');
    const xIdx = parseInt(xAxisSelect ? xAxisSelect.value : 0);
    const yIdx = parseInt(yAxisSelect ? yAxisSelect.value : (analysis.numericCols[0] || 0));
    const isXDate = analysis.dateCols.includes(xIdx);
    const count = labels.length;
    const yHeader = (analysis.headers[yIdx] || '').toLowerCase();

    // 2. 시계열/날짜 기준 데이터는 3D 입체 라인 또는 산악 면적
    if (isXDate) return count >= 10 ? 'area' : 'line';

    // 3. 비율, 점유율, 비중 데이터는 3D 도넛 또는 파이
    const sum = values.reduce((a, b) => a + b, 0);
    const isRatio = values.every(v => v >= 0) && (Math.abs(sum - 100) < 2 || values.every(v => v <= 1));
    if (isRatio || yHeader.includes('비율') || yHeader.includes('점유') || yHeader.includes('rate') || yHeader.includes('share') || yHeader.includes('percent') || yHeader.includes('마진')) {
        return count <= 8 ? 'donut' : 'pie';
    }

    // 4. 비용, 손실, 리스크 관련 지표는 피라미드 타워
    if (yHeader.includes('비용') || yHeader.includes('손실') || yHeader.includes('지출') || yHeader.includes('cost') || yHeader.includes('expense') || yHeader.includes('loss')) {
        return 'pyramid';
    }

    // 5. 음수 데이터가 포함되어 있으면 직육면체 박스
    const hasNegative = values.some(v => v < 0);
    if (hasNegative) return 'box';

    // 6. 데이터 개수별 형태
    if (count <= 10) return 'cylinder';
    if (count <= 25) return 'box';
    if (count <= 50) return 'scatter';
    return 'surface';
}

/**
 * 데이터 특성, 컬럼명, 값 분포 및 통계를 종합 분석하여 최적의 3D 렌더링 색상 테마 자동 추천
 */
export function inferBestColorTheme(labels, values, analysis) {
    if (!analysis) return { theme: 'ocean', name: '🌊 오션 블루/시안', reason: '표준 비즈니스 데이터 기본 테마' };

    const yAxisSelect = $('y-axis-select');
    const xAxisSelect = $('x-axis-select');
    const yIdx = parseInt(yAxisSelect ? yAxisSelect.value : (analysis.numericCols[0] || 0));
    const xIdx = parseInt(xAxisSelect ? xAxisSelect.value : 0);
    const yHeader = (analysis.headers[yIdx] || '').toLowerCase();
    const xHeader = (analysis.headers[xIdx] || '').toLowerCase();
    const isXDate = analysis.dateCols.includes(xIdx);
    const count = labels ? labels.length : (values ? values.length : 0);

    const hasNegative = values && values.some(v => v < 0);
    const sum = values && values.length ? values.reduce((a, b) => a + b, 0) : 0;
    const isRatio = values && values.length > 0 && values.every(v => v >= 0) && (Math.abs(sum - 100) < 2 || values.every(v => v <= 1));

    // 1. 비용, 손실, 지출, 부채, 리스크, 불량, 결함, 이상치 -> 🔥 파이어 & 플레임 (Fire & Flame)
    if (/비용|손실|지출|부채|위험|리스크|에러|불량|결함|장애|감소|하락|손해|cost|expense|loss|debt|risk|error|defect|fail|drop/i.test(yHeader)) {
        return {
            theme: 'fire',
            name: '🔥 파이어 & 플레임',
            reason: `비용/리스크/손실 지표(${analysis.headers[yIdx]})에 맞춰 위험도와 주의를 강조하는 불꽃 컬러를 추천합니다.`
        };
    }

    // 2. 이익, 수익, 마진, 순이익, 자산, ESG, 친환경, 헬스케어 -> 🌿 에메랄드 그린 (Emerald Green)
    if (/이익|수익|마진|순익|자산|자본|영업이익|친환경|환경|esg|탄소|녹색|에너지|의료|건강|생태|profit|margin|income|revenue_net|asset|green|eco|health/i.test(yHeader) || /환경|자연|eco|green/i.test(xHeader)) {
        return {
            theme: 'emerald',
            name: '🌿 에메랄드 그린',
            reason: `수익성 및 친환경·지속가능성 지표(${analysis.headers[yIdx]})에 최적화된 안정적인 성장 컬러를 추천합니다.`
        };
    }

    // 3. 우수 성과, VIP, 목표 달성률, 등급, 점수, 랭킹 1위 -> 🥇 골드 & 럭셔리 (Gold & Luxury)
    if (/달성|목표|우수|성과|vip|골드|랭킹|순위|스코어|포인트|보너스|금리|환율|target|score|rank|grade|gold|achievement|bonus/i.test(yHeader)) {
        return {
            theme: 'gold',
            name: '🥇 골드 & 럭셔리',
            reason: `성과 달성 및 우수 랭킹 지표(${analysis.headers[yIdx]})를 돋보이게 하는 프리미엄 골드 테마를 추천합니다.`
        };
    }

    // 4. AI, 테크, 반도체, 센서, IT, 사이버, GPU, 전력 -> ⚡ 네온 사이버펑크 (Neon Cyberpunk)
    if (/ai|인공지능|센서|gpu|반도체|컴퓨팅|네트워크|전력|속도|헤르츠|iot|사이버|보안|코인|암호화|tech|cyber|crypto|server|cpu|power/i.test(yHeader) || /tech|ai|장비|기기/i.test(xHeader)) {
        return {
            theme: 'neon',
            name: '⚡ 네온 사이버펑크',
            reason: `첨단 IT/하드웨어/AI 기술 데이터(${analysis.headers[yIdx]})에 어울리는 하이테크 네온 발광 테마를 추천합니다.`
        };
    }

    // 5. 마케팅, 이벤트, 광고, 방문자수, 클릭수, 조회수, 소셜 -> 🌅 선셋 오렌지/핑크 (Sunset Orange/Pink)
    if (/마케팅|광고|방문|클릭|조회|유입|전환|트래픽|이벤트|sns|유저|회원|구독|visitor|click|view|traffic|event|marketing|conversion|subscribe/i.test(yHeader)) {
        return {
            theme: 'sunset',
            name: '🌅 선셋 오렌지/핑크',
            reason: `사용자 반응 및 마케팅·트래픽 지표(${analysis.headers[yIdx]})에 적합한 생동감 넘치는 선셋 테마를 추천합니다.`
        };
    }

    // 6. 시계열 추세, 연구개발(R&D), 과학, 예측, 공간 흐름 -> 🌌 오로라 판타지 (Aurora Fantasy)
    if (isXDate || /연구|개발|시계열|추세|트렌드|r&d|forecast|trend|predict|science/i.test(yHeader) || /시간|날짜|분기|월|year|date|month/i.test(xHeader)) {
        return {
            theme: 'aurora',
            name: '🌌 오로라 판타지',
            reason: `시간에 따른 추세 변화(${analysis.headers[yIdx]})와 연속적인 흐름을 입체적으로 투영하는 오로라 테마를 추천합니다.`
        };
    }

    // 7. 고객만족도, 설문조사, 교육, 복지, HR, 감성 지표 -> 🌸 파스텔 마카롱 (Pastel Macaron)
    if (/만족|설문|응답|고객|cs|교육|복지|인사|hr|평가|감성|행복|survey|satisfaction|feedback|education/i.test(yHeader)) {
        return {
            theme: 'pastel',
            name: '🌸 파스텔 마카롱',
            reason: `고객 만족도 및 설문·인적 데이터(${analysis.headers[yIdx]})에 친근하고 부드러운 파스텔 톤을 추천합니다.`
        };
    }

    // 8. 음수 데이터 포함 시 명암 극대화 -> 🌅 선셋
    if (hasNegative) {
        return {
            theme: 'sunset',
            name: '🌅 선셋 오렌지/핑크',
            reason: `음수와 양수가 공존하는 변동 지표(${analysis.headers[yIdx]})에서 값의 명암 대비가 가장 뚜렷합니다.`
        };
    }

    // 9. 점유율/비율 또는 다항목(7~20개) 구분 필요 시 -> 🌈 비비드 레인보우 (Vibrant Rainbow)
    if (isRatio || (count >= 7 && count <= 25)) {
        return {
            theme: 'vibrant',
            name: '🌈 비비드 레인보우',
            reason: `다양한 항목(${count}개) 간의 범주 구분을 시각적으로 뚜렷하게 분리해 주는 다채로운 스펙트럼 테마입니다.`
        };
    }

    // 10. 기본 매출/수량/표준 비즈니스 데이터 -> 🌊 오션 블루/시안 (Ocean Blue/Cyan)
    return {
        theme: 'ocean',
        name: '🌊 오션 블루/시안',
        reason: `신뢰도 높은 표준 비즈니스 분석(${analysis.headers[yIdx]})에 가장 적합한 딥 오션 그라디언트를 추천합니다.`
    };
}

/**
 * 실시간 AI 색상 추천 UI 갱신 함수
 */
export function updateColorThemeRecommendationUI() {
    if (!appState.parsedData || !appState.analysisResult) return null;
    const yAxisSelect = $('y-axis-select');
    const xAxisSelect = $('x-axis-select');
    const colorThemeSelect = $('color-theme-select');
    const autoColorBadge = $('auto-color-badge');
    const recommendedColorText = $('recommended-color-text');

    const xIdx = parseInt(xAxisSelect ? xAxisSelect.value : 0);
    const yIdx = parseInt(yAxisSelect ? yAxisSelect.value : (appState.analysisResult.numericCols[0] || 0));

    let rows = [];
    if (window.__getFilteredRows) {
        rows = window.__getFilteredRows();
    } else if (appState.parsedData.rows) {
        rows = appState.parsedData.rows;
    }

    const labels = rows.map(r => r[xIdx]);
    const values = rows.map(r => parseFloat(r[yIdx]) || 0);

    const rec = inferBestColorTheme(labels, values, appState.analysisResult);
    appState.recommendedColorTheme = rec;

    if (recommendedColorText) {
        recommendedColorText.innerHTML = `<span style="color:#38bdf8; font-weight:700;">${rec.name}</span><br><span style="font-size:10px; color:#94a3b8; font-weight:normal;">${rec.reason}</span>`;
    }

    if (colorThemeSelect) {
        if (colorThemeSelect.value === 'auto') {
            if (autoColorBadge) {
                autoColorBadge.textContent = '자동 추천 ON';
                autoColorBadge.className = 'badge-auto-on';
            }
        } else {
            if (autoColorBadge) {
                autoColorBadge.textContent = '수동 선택';
                autoColorBadge.className = 'badge-auto-off';
            }
        }
    }

    return rec;
}

/**
 * 2D 차트 동적 추천
 */
export function getDynamicRecommendations(labels, values, analysis) {
    if (!analysis) return [];
    const xAxisSelect = $('x-axis-select');
    const xIdx = parseInt(xAxisSelect ? xAxisSelect.value : 0);
    const isXDate = analysis.dateCols.includes(xIdx);
    const count = labels.length;
    const recs = [];

    if (isXDate) {
        recs.push({ type: 'line', reason: `X축[${analysis.headers[xIdx]}]이 시계열 데이터이므로 추세선이 적합합니다.` });
    }
    const sum = values.reduce((a, b) => a + b, 0);
    const isRatio = values.every(v => v >= 0) && (Math.abs(sum - 100) < 2 || values.every(v => v <= 1));
    if (isRatio && count <= 8) {
        recs.push({ type: 'doughnut', reason: '비중(구성비) 비교에 도넛 차트가 최적입니다.' });
        recs.push({ type: 'pie', reason: '전체 대비 비율을 한눈에 파악할 수 있습니다.' });
    }
    if (count <= 15) {
        recs.push({ type: 'bar', reason: `${count}개 항목 간 크기 비교에 표준 세로 막대가 가장 직관적입니다.` });
    } else {
        recs.push({ type: 'horizontalBar', reason: `항목 수가 ${count}개로 많아 가로 막대 차트가 시인성이 좋습니다.` });
    }
    return recs;
}

/**
 * X/Y축 셀렉터 및 필터 옵션 초기화
 */
export function updateAxisSelectors(analysis) {
    const vizSection = $('viz-section');
    const filterSection = $('filter-section');
    const xAxisSelect = $('x-axis-select');
    const yAxisSelect = $('y-axis-select');
    const limitSelect = $('limit-select');
    const sortSelect = $('sort-select');
    const filterKeyword = $('filter-keyword');
    const rangeMin = $('range-min');
    const rangeMax = $('range-max');

    if (vizSection) vizSection.style.display = '';
    if (filterSection) filterSection.style.display = '';

    if (xAxisSelect && yAxisSelect) {
        xAxisSelect.innerHTML = '';
        yAxisSelect.innerHTML = '';
        analysis.headers.forEach((h, i) => {
            xAxisSelect.appendChild(new Option(h, i));
            yAxisSelect.appendChild(new Option(h, i));
        });

        const defX = [...analysis.categoryCols, ...analysis.dateCols, 0][0];
        const defY = analysis.numericCols.length ? analysis.numericCols[0] : (analysis.headers.length > 1 ? 1 : 0);
        xAxisSelect.value = defX;
        yAxisSelect.value = defY;
        updateFilter(defX);

        if (appState.parsedData && appState.parsedData.rows.length > 30) {
            if (limitSelect) limitSelect.value = '30';
            if (sortSelect) sortSelect.value = 'desc';
        } else {
            if (limitSelect) limitSelect.value = 'all';
        }
        if (filterKeyword) filterKeyword.value = '';

        const yColName = analysis.headers[defY];
        if (analysis.numericStats[yColName]) {
            if (rangeMin) rangeMin.placeholder = `최소 (${fmt(analysis.numericStats[yColName].min)})`;
            if (rangeMax) rangeMax.placeholder = `최대 (${fmt(analysis.numericStats[yColName].max)})`;
        }
    }
}

/**
 * 카테고리 필터 옵션 갱신
 */
export function updateFilter(colIdx) {
    const dataFilter = $('data-filter');
    if (!dataFilter) return;
    dataFilter.innerHTML = '<option value="all">전체 보기</option>';
    if (!appState.parsedData) return;
    const seen = new Set();
    const options = document.createDocumentFragment();
    for (const row of appState.parsedData.rows) {
        const value = row[colIdx];
        if (seen.has(value)) continue;
        seen.add(value);
        options.appendChild(new Option(value, value));
        if (seen.size === 60) break;
    }
    dataFilter.appendChild(options);
}

/**
 * 데이터 통계 및 컬럼 특성을 기반으로 최적의 AI 보고서 유형 추천
 */
export function inferBestReportType(ctx = {}) {
    const {
        yColName = '',
        count = 0,
        mean = 0,
        median = 0,
        cv = 0,
        outliers = [],
        top20Share = 0,
        topBottomRatio = 1,
        isDate = false
    } = ctx;

    const name = String(yColName).toLowerCase();

    // 1. 리스크/위험 지표 또는 극심한 이상치/고변동성
    if (/리스크|손실|불량|사고|결함|위험|error|loss|risk|defect|delay|fail/i.test(name) || outliers.length >= 3 || cv >= 75) {
        return {
            type: 'risk',
            name: '🚨 이상치 & 리스크 정밀 진단 보고서',
            reason: outliers.length > 0 
                ? `1.5×IQR 이상치 ${outliers.length}건 및 변동계수(${cv.toFixed(1)}%)가 높아 위험도 진단이 필수적입니다.`
                : `변동계수(${cv.toFixed(1)}%)가 높아 실적 편차 관리 및 안전망 수립이 권장됩니다.`
        };
    }

    // 2. 비용/원가/지출 관련 지표 또는 롱테일 구조
    if (/비용|원가|지출|소모|인력|예산|자원|cost|expense|spending|budget/i.test(name) || (parseFloat(top20Share) >= 70 && count >= 20)) {
        return {
            type: 'efficiency',
            name: '💡 자원 최적화 & 효율성 극대화 감사',
            reason: `비용/자원 투입 항목으로 상위 집중도(${top20Share}%)와 하위 롱테일의 효율성 개선이 핵심입니다.`
        };
    }

    // 3. 성과/실적/매출/랭킹 벤치마킹
    if (/매출|실적|판매|수주|점수|성적|달성|평가|score|sales|revenue|rank|target/i.test(name) || topBottomRatio >= 5) {
        return {
            type: 'performance',
            name: '🏆 성과 평가 & 랭킹 벤치마킹 보고서',
            reason: `항목 간 성과 격차(${topBottomRatio}배)가 뚜렷하여 최상위 챔피언 모범사례 벤치마킹에 최적입니다.`
        };
    }

    // 4. 성장/전망/트래픽/시계열
    if (isDate || /성장|전망|예측|트래픽|방문|사용자|회원|신규|growth|forecast|traffic|user|visit/i.test(name)) {
        return {
            type: 'forecast',
            name: '🔮 성장 잠재력 & 미래 예측 시나리오',
            reason: `시간 흐름 또는 성장 잠재력 지표로 단기·중기 예측 시나리오 분석에 적합합니다.`
        };
    }

    // 5. 왜도 및 분포 구조 (평균과 중앙값 괴리)
    const meanMedianDiffRatio = mean > 0 ? (Math.abs(mean - median) / mean) : 0;
    if (meanMedianDiffRatio >= 0.25 || (cv >= 20 && cv <= 50)) {
        return {
            type: 'distribution',
            name: '🌊 데이터 분포 & 사분위(IQR) 구조 분석',
            reason: `평균과 중앙값의 차이가 존재하고 사분위수(Q1~Q3) 중심의 분포 밀집도 진단이 유용합니다.`
        };
    }

    // 6. 다변량 및 대규모 표본
    if (count >= 50) {
        return {
            type: 'statistical',
            name: '📈 데이터 통계 & 트렌드 심층 분석',
            reason: `표본 수(${count}개)가 충분하여 8대 기술통계 및 정규성 유의성 검정에 가장 적합합니다.`
        };
    }

    // 7. 실무 과제/플랜
    if (/과제|프로젝트|계획|이행|목표|plan|task|kpi|action/i.test(name)) {
        return {
            type: 'action_plan',
            name: '🎯 실무 액션 플랜 & KPI 실행 로드맵',
            reason: `실무 액션 아이템과 단계별 실행 로드맵 수립에 최적화된 데이터입니다.`
        };
    }

    // 8. 표본이 매우 적을 때
    if (count <= 5) {
        return {
            type: 'summary',
            name: '⚡ C-Level 핵심 3줄 요약 브리핑',
            reason: `항목 수가 간결하여 경영진을 위한 핵심 3대 지표 압축 브리핑이 효과적입니다.`
        };
    }

    // 9. 기본 종합 경영 보고서
    return {
        type: 'business',
        name: '📊 종합 경영·비즈니스 전략 보고서',
        reason: `전체적인 현황 파악 및 파레토 80/20 전략 수립에 가장 균형 잡힌 보고서입니다.`
    };
}

/**
 * 보고서 유형 및 데이터 특성을 기반으로 최적의 분석 어조 자동 추천
 */
export function inferBestReportTone(reportType = 'business', ctx = {}) {
    switch (reportType) {
        case 'risk':
            return {
                tone: 'audit',
                name: '⚖️ 엄격한 감사·컴플라이언스체',
                reason: '이상치 및 변동 리스크 데이터에는 단호하고 명확한 감사 어조가 가장 효과적입니다.'
            };
        case 'statistical':
        case 'distribution':
            return {
                tone: 'academic',
                name: '🔬 데이터 사이언스 분석가체',
                reason: '기술통계 및 사분위수(IQR) 검증에는 객관적이고 학술적인 분석가 어조가 적합합니다.'
            };
        case 'summary':
            return {
                tone: 'briefing',
                name: '⚡ 초단축 개조식 브리핑체',
                reason: 'C-Level 경영진의 즉각적인 의사결정을 위해 군더더기 없는 개조식 요약이 최적입니다.'
            };
        case 'forecast':
            return {
                tone: 'inspirational',
                name: '🚀 스타트업 그로스 해킹체',
                reason: '미래 성장 시나리오와 잠재력 확장을 위해 진취적인 성장 드라이브 어조가 어울립니다.'
            };
        case 'action_plan':
            return {
                tone: 'practical',
                name: '💡 알기 쉬운 실무 보고체',
                reason: '현업 부서 실무진의 즉각적인 실행을 유도하기 위해 친절하고 명확한 실무 어조가 좋습니다.'
            };
        case 'efficiency':
            return {
                tone: 'consulting',
                name: '🏛️ 전략 컨설팅 자문체',
                reason: '자원 재배치 및 비용 절감 의사결정을 위해 설득력 높은 전략 컨설턴트 어조가 적합합니다.'
            };
        case 'performance':
        case 'business':
        default:
            return {
                tone: 'formal',
                name: '👔 전문 비즈니스 격식체',
                reason: '공문서 및 공식 경영 보고서에 가장 신뢰성 높은 정통 비즈니스 격식체입니다.'
            };
    }
}
