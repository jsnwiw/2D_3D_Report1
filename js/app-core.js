/**
 * ==============================================================================
 * [app-core.js] 3D & 2D 데이터 시각화 웹 플랫폼 - 공통 오케스트레이터 코어
 * ==============================================================================
 * main.js, main-desktop.js, main-mobile.js 간의 중복 로직을 통합합니다.
 * ==============================================================================
 */

import { $, appState, showToast } from './state.js';
import { loadAndParseFile, exportFilteredCSV } from './parser.js';
import {
    analyzeData,
    displayAnalysis,
    updateAxisSelectors,
    updateFilter,
    inferBest3DStyle,
    getDynamicRecommendations,
    updateColorThemeRecommendationUI
} from './analytics.js';
import { initThreeScene, render3DVisualization, bindCameraControls } from './renderer3d.js';
import { render2DChart, bindChartPanelControls, getFilteredRows } from './chart2d.js';
import { initTimePlayer, bindTimelineEvents, updateTimePlayerUI } from './timeline.js';
import { bindAiReportEvents, updateReportRecommendationUI } from './ai-report.js';
import {
    setupAccordionUI,
    setupMenuScroll,
    setupUploadCardToggle,
    setupGpuModal,
    setupDragAndDrop,
    setupTopBarActions,
    setupLightingControls,
    openAccordionSection,
    initSystemInfo,
    setupFloating3DToolbar,
    sync3DStyleUI
} from './ui.js';

// 전역 훅 등록 (모듈 간 상호 호출용)
window.__openAccordionSection = openAccordionSection;
window.__getFilteredRows = getFilteredRows;

/**
 * 3D 및 2D 시각화 통합 적용
 */
export function applyVisualization() {
    if (!appState.parsedData) return;
    const res = render2DChart();
    if (res && res.labels && res.values) {
        // 부하로 인해 자동 2D 전용 전환된 상태에서 데이터 개수가 줄어들면 3D 라이트/일반 3D로 자동 복원
        if (
            appState.lowSpecMode &&
            appState.lowSpecType === '2d-only' &&
            appState.lowSpecAutoTriggered &&
            !appState.lowSpecManualOverride &&
            appState.autoAdaptLowSpec &&
            res.labels.length <= 50 &&
            window.__setLowSpecMode
        ) {
            window.__setLowSpecMode(appState.hardwareLowSpec, '3d-lite', { autoRecovered: !appState.hardwareLowSpec });
            return;
        }
        render3DVisualization(res.labels, res.values);
        if (window.__renderLowSpecChartWithData) {
            const yName = appState.parsedData.headers[appState.analysisResult?.bestYCol || 1] || '지표';
            window.__renderLowSpecChartWithData(res.labels, res.values, yName);
        }
    }
    if (appState.analysisResult) {
        updateTimePlayerUI();
    }
}
window.__applyVisualization = applyVisualization;

/**
 * 데이터 로드 완료 후 통합 분석 및 시각화 파이프라인 구동
 */
export function createProcessData(onAfterProcess) {
    function processData(sourceName) {
        if (!appState.parsedData) return;

        // 1. 기술통계 및 이상치 분석
        appState.analysisResult = analyzeData(appState.parsedData);
        displayAnalysis(appState.analysisResult);

        // 2. 축 선택자 초기화
        updateAxisSelectors(appState.analysisResult);

        // 2-1. 지능형 3D 컬러 테마 추천 실시간 계산 및 UI 갱신
        updateColorThemeRecommendationUI();

        // 3. 타임라인 및 시각화 적용
        initTimePlayer();
        applyVisualization();
        sync3DStyleUI(appState.current3DStyle || 'box');

        // 4. 상태 표시줄 갱신
        const statusIndicator = $('status-indicator');
        if (statusIndicator) {
            statusIndicator.textContent = `● ${sourceName}`;
            statusIndicator.className = 'status online';
        }

        // 5. 업로드 카드 자동 접기
        const uploadCard = $('upload-panel');
        if (uploadCard) {
            uploadCard.classList.add('collapsed');
            document.body.classList.add('upload-collapsed');
        }

        // 6. 플랫폼별 패널 후처리
        openAccordionSection('viz-section');
        if (onAfterProcess) onAfterProcess($('menu-panel'));

        // 7. AI 최적 추천 보고서 유형 배지 갱신
        updateReportRecommendationUI();
    }
    window.__processData = processData;
    return processData;
}

/**
 * 시각화 옵션 및 필터 인터랙션 이벤트 바인딩
 */
export function bindFilterAndOptionEvents(processData) {
    const csvUpload = $('csv-upload');
    const autoRecommendToggle = $('auto-recommend-toggle');
    const autoRecommendStatusBadge = $('auto-recommend-status-badge');
    const appliedRecommendNotice = $('applied-recommend-notice');
    const btnForceRecommend = $('btn-force-recommend');
    const xAxisSelect = $('x-axis-select');
    const yAxisSelect = $('y-axis-select');
    const barStyleSelect = $('bar-style');
    const quickBarStyle = $('quick-bar-style');
    const chartTypeSelect = $('chart-type-select');
    const applyBtn = $('apply-btn');
    const dataFilter = $('data-filter');
    const btnApplyRange = $('btn-apply-range');
    const sortSelect = $('sort-select');
    const filterKeyword = $('filter-keyword');
    const limitSelect = $('limit-select');
    const btnFilterTop10 = $('btn-filter-top10');
    const btnFilterAboveAvg = $('btn-filter-above-avg');
    const btnFilterTop20pct = $('btn-filter-top20pct');
    const btnFilterAll = $('btn-filter-all');
    const colorThemeSelect = $('color-theme-select');
    const customColorGroup = $('custom-color-group');
    const customColorPicker = $('custom-theme-color-picker');
    const customColorCode = $('custom-theme-color-code');
    const rangeMin = $('range-min');
    const rangeMax = $('range-max');
    const toggleThresholdPlane = $('toggle-threshold-plane');
    const thresholdModeSelect = $('threshold-mode');
    const thresholdTargetRow = $('threshold-target-row');
    const thresholdTargetInput = $('threshold-target-value');
    const toggleOutlierHighlight = $('toggle-outlier-highlight');
    const btnExportFilteredCsv = $('btn-export-filtered-csv');
    const btnExportTableCsv = $('btn-export-table-csv');

    // 파일 업로드
    csvUpload?.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) loadAndParseFile(file, processData);
    });

    // 추천 토글
    autoRecommendToggle?.addEventListener('change', () => {
        const isAuto = autoRecommendToggle.checked;
        if (autoRecommendStatusBadge) {
            autoRecommendStatusBadge.textContent = isAuto ? 'ON (자동)' : 'OFF (수동)';
            autoRecommendStatusBadge.className = isAuto ? 'badge-auto-on' : 'badge-auto-off';
        }
        if (appliedRecommendNotice) {
            appliedRecommendNotice.textContent = isAuto
                ? '선택한 데이터에 맞춰 3D 및 2D 시각화가 최적으로 자동 적용됩니다.'
                : '수동 설정 모드입니다. 원하는 3D 형태와 2D 차트를 직접 지정하세요.';
        }
    });

    // 추천 즉시 적용
    btnForceRecommend?.addEventListener('click', () => {
        if (!appState.parsedData || !appState.analysisResult) return;
        const xIdx = parseInt(xAxisSelect.value);
        const yIdx = parseInt(yAxisSelect.value);
        const rows = getFilteredRows();
        const labels = rows.map(r => r[xIdx]);
        const values = rows.map(r => parseFloat(r[yIdx]) || 0);

        const best3D = inferBest3DStyle(labels, values, appState.analysisResult);
        if (barStyleSelect) barStyleSelect.value = best3D;
        if (quickBarStyle) quickBarStyle.value = best3D;

        if (colorThemeSelect) colorThemeSelect.value = 'auto';
        updateColorThemeRecommendationUI();

        const recs = getDynamicRecommendations(labels, values, appState.analysisResult);
        const valid2DTypes = ['bar', 'horizontalBar', 'line', 'pie', 'doughnut', 'scatter', 'radar', 'polarArea'];
        const matched2D = recs.find(r => valid2DTypes.includes(r.type === 'donut' ? 'doughnut' : r.type));
        if (matched2D && chartTypeSelect) {
            chartTypeSelect.value = matched2D.type === 'donut' ? 'doughnut' : matched2D.type;
        }
        applyVisualization();
        showToast('✨ 최적 시각화 추천(3D 형태, 컬러 테마, 2D 차트)이 즉시 적용되었습니다!');
    });

    // 축 및 시각화 형태 변경
    xAxisSelect?.addEventListener('change', () => {
        if (!appState.parsedData) return;
        updateFilter(parseInt(xAxisSelect.value));
        updateColorThemeRecommendationUI();
        applyVisualization();
    });
    yAxisSelect?.addEventListener('change', () => {
        if (appState.parsedData) {
            updateColorThemeRecommendationUI();
            applyVisualization();
            updateReportRecommendationUI();
        }
    });
    quickBarStyle?.addEventListener('change', () => {
        sync3DStyleUI(quickBarStyle.value);
        if (appState.parsedData) applyVisualization();
    });
    barStyleSelect?.addEventListener('change', () => {
        sync3DStyleUI(barStyleSelect.value);
        if (appState.parsedData) applyVisualization();
    });
    chartTypeSelect?.addEventListener('change', () => {
        const chartType = chartTypeSelect.value;
        if (chartType === 'pie') sync3DStyleUI('pie');
        else if (chartType === 'doughnut' || chartType === 'polarArea') sync3DStyleUI('donut');
        else if (chartType === 'line') sync3DStyleUI('line');
        else if (chartType === 'scatter') sync3DStyleUI('scatter');
        if (appState.parsedData) applyVisualization();
    });
    applyBtn?.addEventListener('click', () => {
        if (appState.parsedData) applyVisualization();
    });

    // 필터 & 정렬
    dataFilter?.addEventListener('change', () => { if (appState.parsedData) applyVisualization(); });
    btnApplyRange?.addEventListener('click', () => { if (appState.parsedData) applyVisualization(); });
    sortSelect?.addEventListener('change', () => { if (appState.parsedData) applyVisualization(); });
    filterKeyword?.addEventListener('input', () => { if (appState.parsedData) applyVisualization(); });
    limitSelect?.addEventListener('change', () => { if (appState.parsedData) applyVisualization(); });

    // 퀵 필터 버튼들
    btnFilterTop10?.addEventListener('click', () => {
        if (limitSelect) limitSelect.value = '10';
        if (sortSelect) sortSelect.value = 'desc';
        if (appState.parsedData) applyVisualization();
    });

    btnFilterAboveAvg?.addEventListener('click', () => {
        if (!appState.analysisResult || !appState.parsedData) return;
        const yIdx = parseInt(yAxisSelect.value);
        const colName = appState.parsedData.headers[yIdx];
        const stats = appState.analysisResult.numericStats[colName];
        if (stats && stats.mean !== undefined) {
            if (rangeMin) rangeMin.value = Math.round(stats.mean);
            if (rangeMax) rangeMax.value = '';
            applyVisualization();
        }
    });

    btnFilterTop20pct?.addEventListener('click', () => {
        if (!appState.parsedData) return;
        const yIdx = parseInt(yAxisSelect.value);
        const vals = appState.parsedData.rows.map(r => parseFloat(r[yIdx]) || 0).sort((a, b) => a - b);
        if (vals.length) {
            const threshold = vals[Math.floor(vals.length * 0.8)];
            if (rangeMin) rangeMin.value = Math.round(threshold);
            if (rangeMax) rangeMax.value = '';
            applyVisualization();
        }
    });

    btnFilterAll?.addEventListener('click', () => {
        if (rangeMin) rangeMin.value = '';
        if (rangeMax) rangeMax.value = '';
        if (dataFilter) dataFilter.value = 'all';
        if (filterKeyword) filterKeyword.value = '';
        if (limitSelect) limitSelect.value = 'all';
        if (sortSelect) sortSelect.value = 'none';
        if (appState.parsedData) applyVisualization();
    });

    // 3D 기준 평면 & 이상치 하이라이트
    toggleThresholdPlane?.addEventListener('change', () => {
        appState.showThresholdPlane = toggleThresholdPlane.checked;
        if (appState.parsedData) applyVisualization();
    });
    thresholdModeSelect?.addEventListener('change', () => {
        appState.thresholdMode = thresholdModeSelect.value;
        if (thresholdTargetRow) {
            thresholdTargetRow.style.display = thresholdModeSelect.value === 'target' ? 'flex' : 'none';
        }
        if (thresholdModeSelect.value === 'target' && thresholdTargetInput && !thresholdTargetInput.value && appState.parsedData) {
            const yIdx = parseInt(yAxisSelect?.value || 1);
            const colName = appState.parsedData.headers[yIdx];
            const meanVal = appState.analysisResult?.numericStats?.[colName]?.mean;
            if (Number.isFinite(meanVal)) {
                thresholdTargetInput.value = Math.round(meanVal * 1.1);
                appState.thresholdTargetValue = parseFloat(thresholdTargetInput.value);
            }
        }
        if (appState.parsedData) applyVisualization();
    });
    thresholdTargetInput?.addEventListener('input', () => {
        const val = parseFloat(thresholdTargetInput.value);
        appState.thresholdTargetValue = Number.isFinite(val) ? val : null;
        if (appState.parsedData && appState.thresholdMode === 'target') applyVisualization();
    });
    toggleOutlierHighlight?.addEventListener('change', () => {
        appState.highlightOutliers3D = toggleOutlierHighlight.checked;
        if (appState.parsedData) applyVisualization();
    });

    // 필터링된 데이터 CSV 내보내기
    const handleExportFilteredCsv = () => {
        if (!appState.parsedData) {
            showToast('⚠️ 먼저 CSV 또는 엑셀 데이터를 업로드해 주세요.');
            return;
        }
        const filteredRows = getFilteredRows();
        const fileName = appState.currentUploadedFile?.name || 'dataset';
        exportFilteredCSV(appState.parsedData.headers, filteredRows, fileName);
    };
    btnExportFilteredCsv?.addEventListener('click', handleExportFilteredCsv);
    btnExportTableCsv?.addEventListener('click', handleExportFilteredCsv);

    // 저사양 자동 감지 On/Off 토글 바인딩
    const autoAdaptToggle = $('menu-autoadapt-toggle');
    if (autoAdaptToggle) {
        autoAdaptToggle.checked = appState.autoAdaptLowSpec !== false;
        autoAdaptToggle.addEventListener('change', () => {
            const enabled = autoAdaptToggle.checked;
            appState.autoAdaptLowSpec = enabled;
            try {
                localStorage.setItem('autoAdaptLowSpec', enabled ? 'true' : 'false');
            } catch (e) {}

            if (enabled) {
                appState.lowSpecManualOverride = false;
                try { localStorage.removeItem('lowSpecManual'); } catch (e) {}
                if (window.__getInitialLowSpecState && window.__setLowSpecMode) {
                    const state = window.__getInitialLowSpecState();
                    window.__setLowSpecMode(state.enabled, state.type, {
                        autoTriggered: state.enabled,
                        autoRecovered: !state.enabled && appState.lowSpecMode
                    });
                }
                showToast('🤖 <strong>저사양 자동 감지 활성화</strong>: 기기 사양 및 실시간 FPS에 따라 자동으로 저사양 모드를 켜거나 끕니다.');
            } else {
                showToast('⚙️ 저사양 자동 전환이 꺼졌습니다. 필요 시 수동으로 전환할 수 있습니다.');
            }
        });
    }

    // 컬러 테마
    colorThemeSelect?.addEventListener('change', () => {
        const autoColorBadge = $('auto-color-badge');
        if (autoColorBadge) {
            if (colorThemeSelect.value === 'auto') {
                autoColorBadge.textContent = '자동 추천 ON';
                autoColorBadge.className = 'badge-auto-on';
            } else {
                autoColorBadge.textContent = '수동 선택';
                autoColorBadge.className = 'badge-auto-off';
            }
        }
        if (customColorGroup) customColorGroup.style.display = colorThemeSelect.value === 'custom' ? '' : 'none';
        updateColorThemeRecommendationUI();
        if (appState.parsedData) applyVisualization();
    });
    customColorPicker?.addEventListener('input', (e) => {
        if (customColorCode) customColorCode.value = e.target.value.toUpperCase();
        if (appState.parsedData) applyVisualization();
    });
    customColorCode?.addEventListener('input', (e) => {
        let val = e.target.value.trim();
        if (!val.startsWith('#')) val = '#' + val;
        if (/^#[0-9A-Fa-f]{6}$/.test(val)) {
            if (customColorPicker) customColorPicker.value = val;
            if (appState.parsedData) applyVisualization();
        }
    });
}

/**
 * 공통 서브시스템 초기화
 */
export async function initCoreSubsystems(processData, { enableDesktopExtras = true } = {}) {
    await initThreeScene();
    bindCameraControls();
    bindChartPanelControls();
    bindTimelineEvents();
    bindAiReportEvents();
    setupAccordionUI();
    setupMenuScroll();
    setupUploadCardToggle();
    setupGpuModal();
    if (enableDesktopExtras) setupDragAndDrop(processData);
    setupTopBarActions();
    setupLightingControls();
    bindFilterAndOptionEvents(processData);
    if (enableDesktopExtras) setupFloating3DToolbar(applyVisualization);
    initSystemInfo();
}
