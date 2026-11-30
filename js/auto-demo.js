/**
 * ==============================================================================
 * [js/auto-demo.js] 3D & 2D 데이터 시각화 - 자동 시연 모드 (Auto-Demo Mode)
 * ==============================================================================
 * - 샘플 데이터 자동 로드 (오프라인/file:// 환경에서도 동작하도록 내장 데이터셋 제공)
 * - 6종 3D 차트 스타일 + 카메라 시점 프리셋 + 3D 자동 회전 순차 시연
 * - 플로팅 시연 컨트롤 바 (일시정지/재개, 이전/다음, 종료, 진행률 바)
 * - URL 파라미터 (?autoDemo=1 또는 ?demo=1) 지원
 * ==============================================================================
 */

import { $, appState, showToast } from './state.js';
import { parseCSV } from './parser.js';
import { sync3DStyleUI } from './ui.js';

const SAMPLE_CSV_DATA = [
    '지역,매출액(억원),성장률(%),고객수(천명),목표달성률(%)',
    '서울,485,18.4,142,112',
    '경기,420,15.2,128,108',
    '부산,290,11.8,86,98',
    '인천,245,14.1,74,104',
    '대구,210,9.5,63,95',
    '대전,195,12.7,58,102',
    '광주,178,10.3,52,96',
    '울산,164,8.9,46,93',
    '세종,142,21.6,39,118',
    '제주,128,16.5,35,109'
].join('\n');

const DEMO_STEPS = [
    { style: 'box', label: '3D 입체 직육면체 막대', viewBtn: 'btn-iso-view' },
    { style: 'cylinder', label: '3D 원기둥 타워 막대', viewBtn: 'btn-reset-camera' },
    { style: 'donut', label: '3D 도넛 링 차트', viewBtn: 'btn-top-view' },
    { style: 'pyramid', label: '3D 피라미드 타워', viewBtn: 'btn-iso-view' },
    { style: 'line', label: '3D 입체 튜브 라인', viewBtn: 'btn-front-view' },
    { style: 'area', label: '3D 산악형 면적 차트', viewBtn: 'btn-reset-camera' }
];

const STEP_DURATION_MS = 4000;

const demoState = {
    isRunning: false,
    isPaused: false,
    stepIndex: 0,
    timerId: null,
    didEnableAutoRotate: false
};

function ensureSampleDataLoaded() {
    if (appState.parsedData && appState.parsedData.rows?.length) return;

    const parsed = parseCSV(SAMPLE_CSV_DATA);
    if (!parsed) return;

    appState.parsedData = parsed;
    appState.currentUploadedFile = { name: 'auto_demo_sample.csv', size: SAMPLE_CSV_DATA.length };

    const fileNameDisplay = $('file-name-display');
    if (fileNameDisplay) {
        fileNameDisplay.textContent = '🎬 auto_demo_sample.csv (자동 시연용 샘플 데이터)';
    }

    if (typeof window.__processData === 'function') {
        window.__processData('자동 시연 샘플');
    }
}

function updateDemoBarUI() {
    const bar = $('auto-demo-bar');
    const stepText = $('auto-demo-step-text');
    const pauseBtn = $('auto-demo-toggle-pause');
    const progressFill = $('auto-demo-progress-fill');
    const topBtn = $('btn-auto-demo');

    if (topBtn) {
        topBtn.classList.toggle('active', demoState.isRunning);
    }

    if (!bar) return;
    bar.hidden = !demoState.isRunning;

    if (!demoState.isRunning) return;

    const step = DEMO_STEPS[demoState.stepIndex];
    if (stepText && step) {
        stepText.textContent = `${demoState.stepIndex + 1}/${DEMO_STEPS.length} · ${step.label}`;
    }
    if (pauseBtn) {
        pauseBtn.textContent = demoState.isPaused ? '▶ 재개' : '⏸ 일시정지';
    }
    if (progressFill) {
        progressFill.style.transition = 'none';
        progressFill.style.width = '0%';
        if (!demoState.isPaused) {
            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    progressFill.style.transition = `width ${STEP_DURATION_MS}ms linear`;
                    progressFill.style.width = '100%';
                });
            });
        }
    }
}

function applyCurrentDemoStep() {
    const step = DEMO_STEPS[demoState.stepIndex];
    if (!step) return;

    appState.current3DStyle = step.style;
    sync3DStyleUI(step.style);

    const quickSelect = $('quick-bar-style');
    if (quickSelect) quickSelect.value = step.style;

    if (typeof window.__applyVisualization === 'function') {
        window.__applyVisualization();
    }

    if (step.viewBtn) {
        $(step.viewBtn)?.click();
    }

    updateDemoBarUI();
}

function scheduleNextStep() {
    if (demoState.timerId) {
        clearTimeout(demoState.timerId);
        demoState.timerId = null;
    }
    if (!demoState.isRunning || demoState.isPaused) return;

    demoState.timerId = setTimeout(() => {
        demoState.stepIndex = (demoState.stepIndex + 1) % DEMO_STEPS.length;
        applyCurrentDemoStep();
        scheduleNextStep();
    }, STEP_DURATION_MS);
}

export function startAutoDemo() {
    if (demoState.isRunning) return;

    // 2D 전용 저사양 모드일 경우 3D 뷰로 전환해 시연 효과를 극대화
    if (appState.lowSpecMode && appState.lowSpecType === '2d-only') {
        $('lowspec-to-3d-btn')?.click();
    }

    ensureSampleDataLoaded();

    demoState.isRunning = true;
    demoState.isPaused = false;
    demoState.stepIndex = 0;

    if (appState.controls && !appState.controls.autoRotate) {
        $('btn-auto-rotate')?.click();
        demoState.didEnableAutoRotate = true;
    } else {
        demoState.didEnableAutoRotate = false;
    }

    applyCurrentDemoStep();
    scheduleNextStep();
    showToast('🎬 <strong>자동 시연 모드</strong>가 시작되었습니다. (3D 차트 & 시점 자동 전환)', 2800);
}

export function stopAutoDemo(notify = true) {
    if (!demoState.isRunning) return;

    if (demoState.timerId) {
        clearTimeout(demoState.timerId);
        demoState.timerId = null;
    }

    demoState.isRunning = false;
    demoState.isPaused = false;

    if (demoState.didEnableAutoRotate && appState.controls?.autoRotate) {
        $('btn-auto-rotate')?.click();
    }
    demoState.didEnableAutoRotate = false;

    updateDemoBarUI();
    if (notify) {
        showToast('⏹ 자동 시연 모드를 종료했습니다.', 2000);
    }
}

export function toggleAutoDemo() {
    if (demoState.isRunning) stopAutoDemo();
    else startAutoDemo();
}

export function initAutoDemo() {
    $('btn-auto-demo')?.addEventListener('click', toggleAutoDemo);

    $('auto-demo-prev')?.addEventListener('click', () => {
        if (!demoState.isRunning) return;
        demoState.stepIndex = (demoState.stepIndex - 1 + DEMO_STEPS.length) % DEMO_STEPS.length;
        applyCurrentDemoStep();
        scheduleNextStep();
    });

    $('auto-demo-next')?.addEventListener('click', () => {
        if (!demoState.isRunning) return;
        demoState.stepIndex = (demoState.stepIndex + 1) % DEMO_STEPS.length;
        applyCurrentDemoStep();
        scheduleNextStep();
    });

    $('auto-demo-toggle-pause')?.addEventListener('click', () => {
        if (!demoState.isRunning) return;
        demoState.isPaused = !demoState.isPaused;
        updateDemoBarUI();
        if (!demoState.isPaused) scheduleNextStep();
        else if (demoState.timerId) {
            clearTimeout(demoState.timerId);
            demoState.timerId = null;
        }
    });

    $('auto-demo-stop')?.addEventListener('click', () => stopAutoDemo(true));

    try {
        const params = new URLSearchParams(window.location.search);
        if (params.get('autoDemo') === '1' || params.get('demo') === '1') {
            setTimeout(() => startAutoDemo(), 400);
        }
    } catch (e) {
        // ignore
    }
}
