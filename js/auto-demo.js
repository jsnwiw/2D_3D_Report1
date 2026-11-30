/**
 * ==============================================================================
 * [js/auto-demo.js] 3D & 2D 데이터 시각화 - 전체 기능 자동 시연 모드 (Auto-Demo Mode)
 * ==============================================================================
 * - 샘플 데이터 자동 로드 (오프라인/file:// 환경에서도 동작하도록 내장 데이터셋 제공)
 * - 9종 3D 차트 스타일 + 카메라 시점 + 타임라인 + 다크/라이트 테마 + GPU 모니터 + AI 보고서 순차 시연
 * - 단계별 실시간 자막 및 플로팅 시연 컨트롤 바 (이전/일시정지/다음/종료)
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
    {
        style: 'box',
        label: '3D 입체 막대 & 데이터 분석',
        subtitle: '샘플 데이터를 불러와 3D 입체 막대와 좌측 2D 차트·기술통계를 동시에 생성합니다.',
        viewBtn: 'btn-iso-view'
    },
    {
        style: 'cylinder',
        label: '3D 원기둥 타워 & 시점 맞춤',
        subtitle: '원기둥 타워 차트로 전환하고 화면 크기에 맞춰 카메라 시점을 자동 최적화합니다.',
        viewBtn: 'btn-reset-camera'
    },
    {
        style: 'donut',
        label: '3D 도넛 링 & 탑뷰 시점',
        subtitle: '도넛 링 차트를 위에서 내려다보며 전체 대비 지역별 비중을 한눈에 파악합니다.',
        viewBtn: 'btn-top-view'
    },
    {
        style: 'pie',
        label: '3D 파이 슬라이스 차트',
        subtitle: '3D 파이 슬라이스로 각 항목의 점유율을 입체 비율로 시각화합니다.',
        viewBtn: 'btn-iso-view'
    },
    {
        style: 'pyramid',
        label: '3D 피라미드 타워',
        subtitle: '피라미드 타워 형태로 상위 성과 지역의 집중도를 입체감 있게 표현합니다.',
        viewBtn: 'btn-iso-view'
    },
    {
        style: 'line',
        label: '3D 튜브 라인 & 정면 시점',
        subtitle: '정면 시점의 3D 튜브 라인 차트로 지표 간의 연속적인 흐름과 추세를 강조합니다.',
        viewBtn: 'btn-front-view'
    },
    {
        style: 'area',
        label: '3D 산악형 면적 차트',
        subtitle: '산악형 면적 차트로 전체 데이터 분포와 누적 볼륨감을 시각적으로 요약합니다.',
        viewBtn: 'btn-reset-camera'
    },
    {
        style: 'scatter',
        label: '3D 입체 산점도',
        subtitle: '3D 공간 좌표에 데이터 포인트를 배치해 분포 패턴과 이상치를 탐색합니다.',
        viewBtn: 'btn-iso-view'
    },
    {
        style: 'surface',
        label: '3D 곡면 서피스',
        subtitle: '연속적인 3D 곡면 서피스로 다차원 데이터 지형을 입체적으로 시각화합니다.',
        viewBtn: 'btn-iso-view'
    },
    {
        style: 'box',
        label: '시계열 타임라인 플레이어',
        subtitle: '다차원 타임라인 플레이어를 열어 지표별 변화 과정을 애니메이션으로 확인합니다.',
        viewBtn: 'btn-reset-camera',
        onEnter: () => {
            const bar = $('time-player-bar');
            if (bar && bar.style.display === 'none') $('btn-toggle-timeline')?.click();
        },
        onLeave: () => {
            const bar = $('time-player-bar');
            if (bar && bar.style.display !== 'none') $('btn-close-time-player')?.click();
        }
    },
    {
        style: 'cylinder',
        label: '다크 · 라이트 테마 전환',
        subtitle: '다크 모드와 라이트 모드를 실시간으로 전환해 어떤 환경에서도 선명한 가독성을 제공합니다.',
        viewBtn: 'btn-iso-view',
        onEnter: () => {
            $('theme-toggle')?.click();
        },
        onLeave: () => {
            $('theme-toggle')?.click();
        }
    },
    {
        style: 'box',
        label: 'GPU 가속 엔진 & 실시간 FPS',
        subtitle: 'WebGPU/WebGL 하드웨어 가속 상태와 실시간 FPS 성능 스파크라인을 확인합니다.',
        onEnter: () => {
            $('gpu-engine-badge')?.click();
        },
        onLeave: () => {
            $('btn-close-gpu-modal')?.click();
        }
    },
    {
        style: 'box',
        label: 'AI 자동 분석 보고서 스튜디오',
        subtitle: 'AI가 데이터를 정밀 분석하여 A4 인쇄용 보고서를 자동으로 작성하는 스튜디오를 시연합니다.',
        onEnter: () => {
            $('btn-print-report')?.click();
        },
        onLeave: () => {
            $('btn-close-report-modal')?.click();
        }
    }
];

const STEP_DURATION_MS = 4000;

const demoState = {
    isRunning: false,
    isPaused: false,
    stepIndex: 0,
    activeStepCleanup: null,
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

function cleanupActiveStep() {
    if (typeof demoState.activeStepCleanup === 'function') {
        try {
            demoState.activeStepCleanup();
        } catch (e) {
            // ignore
        }
        demoState.activeStepCleanup = null;
    }
}

function updateDemoBarUI() {
    const bar = $('auto-demo-bar');
    const stepText = $('auto-demo-step-text');
    const subtitleEl = $('auto-demo-subtitle');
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
    if (subtitleEl && step) {
        subtitleEl.textContent = step.subtitle || '';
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
    cleanupActiveStep();

    const step = DEMO_STEPS[demoState.stepIndex];
    if (!step) return;

    if (step.style) {
        appState.current3DStyle = step.style;
        sync3DStyleUI(step.style);

        const quickSelect = $('quick-bar-style');
        if (quickSelect) quickSelect.value = step.style;

        if (typeof window.__applyVisualization === 'function') {
            window.__applyVisualization();
        }
    }

    if (step.viewBtn) {
        $(step.viewBtn)?.click();
    }

    if (typeof step.onEnter === 'function') {
        step.onEnter();
    }
    demoState.activeStepCleanup = typeof step.onLeave === 'function' ? step.onLeave : null;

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
    showToast('🎬 <strong>전체 기능 자동 시연 모드</strong>가 시작되었습니다.', 2800);
}

export function stopAutoDemo(notify = true) {
    if (!demoState.isRunning) return;

    if (demoState.timerId) {
        clearTimeout(demoState.timerId);
        demoState.timerId = null;
    }

    cleanupActiveStep();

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
