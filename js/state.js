/**
 * ==============================================================================
 * [state.js] 3D 데이터 시각화 웹 플랫폼 - 전역 상태 및 공유 유틸리티
 * ==============================================================================
 */

// DOM 셀렉터 헬퍼
export const $ = id => document.getElementById(id);

// 시스템 정보 수집 (CPU 모델, GPU 렌더러, 벤더 등)
export function getSystemInfo() {
    const platform = navigator.platform || 'Win32';
    const cpuCores = navigator.hardwareConcurrency || 4;
    let gpuRenderer = '감지 중...';
    let gpuVendor = '감지 중...';
    try {
        const canvas = document.createElement('canvas');
        const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
        if (gl) {
            const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
            if (debugInfo) {
                const rendererParam = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL);
                const vendorParam = gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL);
                if (rendererParam) gpuRenderer = rendererParam;
                if (vendorParam) gpuVendor = vendorParam;
            }
        }
    } catch (e) {
        // ignore
    }
    return { platform, cpuCores, gpuRenderer, gpuVendor };
}

// 전역 공유 상태 컨테이너
export const appState = {
    // 파싱된 데이터 및 분석 결과
    parsedData: null,
    analysisResult: null,
    currentUploadedFile: null,
    selectedFilter: 'all',
    filterKeyword: '',
    dataLimit: 30, // 기본 상위 30개 표시 (대용량 최적화)

    // 저사양 기기 최적화 및 렉 방지 모드 (기본값: 일반 3D 시각화 + 자동 감지 ON)
    lowSpecMode: false,
    lowSpecType: '3d-lite', // '3d-lite' (3D 저사양 모델 최적화) 또는 '2d-only' (초경량 2D 모드)
    autoAdaptLowSpec: true, // 하드웨어/FPS 부하 감지 시 자동으로 저사양 ON/OFF 전환
    lowSpecManualOverride: false, // 사용자가 수동으로 전환 시 자동 전환 일시 억제
    lowSpecAutoTriggered: false, // 런타임 부하 감지로 자동 전환되었는지 여부
    hardwareLowSpec: false, // 초기 하드웨어 사양 자체가 저사양인지 여부
    hardwareReason: '표준/고사양 기기 감지',

    // Three.js 씬 및 3D 렌더링 객체
    scene: null,
    camera: null,
    renderer: null,
    controls: null,
    gridHelper: null,
    dirLight: null,
    ambientLight: null,
    dataObjects: [],
    domLabels: [],
    dataBounds: { minX: -10, maxX: 10, maxH: 10 },
    activeMeshIndex: -1,
    showLabels: true,
    current3DStyle: 'box', // 현재 적용된 3D 시각화 지오메트리 스타일
    showThresholdPlane: true,
    thresholdMode: 'mean', // 'mean' | 'median' | 'target'
    thresholdTargetValue: null,
    highlightOutliers3D: true,
    outlierHalos: [],

    // 2D Chart.js 인스턴스
    chart2d: null,
    miniChart: null,

    // GPU 하드웨어 정보 및 실시간 실측 엔진 상태
    gpuEngineState: {
        isWebGPU: true,
        backendName: 'WebGPU (Vulkan / Direct3D 12 Low-level)',
        gpuName: '하드웨어 감지 중...',
        vendor: '감지 중...',
        architecture: '감지 중...',
        featuresCount: 0,
        fps: 0,
        frameTimeMs: '0.0',
        minFps: 999,
        maxFps: 0,
        avgFps: 0,
        fpsHistory: [] // 최근 실측 프레임레이트 기록 (스파크라인 그래프용)
    },

    // AI 보고서 상태
    isReportEditMode: false,
    currentReportDataCache: null,

    // 시계열 타임라인 플레이어 상태
    timePlayerState: {
        numericCols: [],
        currentIndex: 0,
        isPlaying: false,
        timerId: null,
        speed: 900
    }
};

// 브라우저 전역 객체에 공유
window.appState = appState;

// ---------------------------------------------------------------------------
// 하드웨어 사양 기반 저사양 자동 감지 & 초기 상태 결정 (기본: 일반 3D 시각화)
// ---------------------------------------------------------------------------
export function detectHardwareLowSpecProfile() {
    const mem = navigator.deviceMemory || 8;
    const cores = navigator.hardwareConcurrency || 8;
    const info = getSystemInfo();
    const gpuStr = String(info.gpuRenderer || '').toLowerCase();

    let maxRenderbuffer = 8192;
    try {
        const c = document.createElement('canvas');
        const gl = c.getContext('webgl') || c.getContext('experimental-webgl');
        if (gl) {
            maxRenderbuffer = gl.getParameter(gl.MAX_RENDERBUFFER_SIZE) || 8192;
        }
    } catch (e) { /* ignore */ }

    const isSoftwareOrLegacyGpu =
        /swiftshader|llvmpipe|microsoft basic render|mali-4|adreno \(tm\) [234]\d{2}|powervr sgx/i.test(gpuStr) ||
        (/intel\(r\) hd graphics\b/i.test(gpuStr) && !/uhd|iris|arc/i.test(gpuStr));

    const reasons = [];
    if (mem <= 2) reasons.push(`메모리 ${mem}GB`);
    if (cores < 4) reasons.push(`CPU ${cores}코어`);
    if (maxRenderbuffer <= 4096) reasons.push(`렌더버퍼 ${maxRenderbuffer}px`);
    if (isSoftwareOrLegacyGpu) reasons.push('저사양/소프트웨어 GPU');

    const isLowSpec = reasons.length > 0;
    return {
        isLowSpec,
        mem,
        cores,
        gpuRenderer: info.gpuRenderer,
        reason: isLowSpec ? `저사양 하드웨어 감지 (${reasons.join(', ')})` : `표준/고사양 기기 (${cores}코어 · 일반 3D 모드)`
    };
}

export function resolveInitialLowSpecState() {
    const hw = detectHardwareLowSpecProfile();
    appState.hardwareLowSpec = hw.isLowSpec;
    appState.hardwareReason = hw.reason;

    let isManual = false;
    let savedMode = null;
    let savedType = '3d-lite';
    let savedAutoAdapt = null;

    try {
        isManual = localStorage.getItem('lowSpecManual') === 'true';
        savedMode = localStorage.getItem('lowSpecMode');
        savedType = localStorage.getItem('lowSpecType') || '3d-lite';
        savedAutoAdapt = localStorage.getItem('autoAdaptLowSpec');
    } catch (e) { /* ignore */ }

    const autoAdapt = savedAutoAdapt !== null ? savedAutoAdapt !== 'false' : true;

    // 수동 고정 설정이 있으면 존중하고, 아니면 하드웨어 감지에 따라 자동 켜기/끄기 (기본 일반 3D 우선)
    if (isManual && savedMode !== null) {
        return {
            enabled: savedMode === 'true',
            type: savedType === '2d-only' ? '2d-only' : '3d-lite',
            autoAdapt,
            manual: true,
            hardwareLowSpec: hw.isLowSpec,
            hardwareReason: hw.reason
        };
    }

    return {
        enabled: hw.isLowSpec,
        type: '3d-lite',
        autoAdapt,
        manual: false,
        hardwareLowSpec: hw.isLowSpec,
        hardwareReason: hw.reason
    };
}

window.__getInitialLowSpecState = resolveInitialLowSpecState;

window.__initLowSpecStateOnLoad = () => {
    const init = resolveInitialLowSpecState();
    appState.lowSpecMode = init.enabled;
    appState.lowSpecType = init.type;
    appState.autoAdaptLowSpec = init.autoAdapt;
    appState.lowSpecManualOverride = init.manual;
    appState.lowSpecAutoTriggered = !init.manual && init.enabled;
};

// 알림 토스트 팝업 헬퍼
let toastTimer = null;
export function showToast(msg, duration = 3000) {
    const toast = $('toast-notification');
    if (!toast) return;
    toast.innerHTML = msg;
    toast.style.display = 'block';
    toast.style.opacity = '1';
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => { toast.style.display = 'none'; }, 300);
    }, duration);
}

// 비동기 지연 헬퍼
export function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}
