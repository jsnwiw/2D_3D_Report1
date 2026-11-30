/**
 * ==============================================================================
 * [js/device-modes.js] 3D & 2D 인터랙티브 데이터 분석 시스템 - 디바이스 모드 매니저
 * ==============================================================================
 * 지원 모드:
 * 1. desktop : 데스크탑 모드 (1440px+ 대화면 고해상도 모니터, 와이드 멀티윈도우 최적화)
 * 2. laptop  : 노트북 모드   (13~16인치 랩탑 디스플레이 1366x768~1080p 고배율 콤팩트 최적화)
 * 3. mobile  : 휴대폰 모드   (스마트폰 터치 뷰포트, 하단 퀵 액션바, 풀스크린 탭뷰 최적화)
 * ==============================================================================
 */

import { $, appState, showToast } from './state.js';
import { handleAdaptiveResize } from './renderer3d.js';

export const DEVICE_MODES = {
    DESKTOP: 'desktop',
    LAPTOP: 'laptop',
    MOBILE: 'mobile'
};

const STORAGE_KEY = 'preferred_device_mode';
const FRAME_STORAGE_KEY = 'phone_simulator_active';

/**
 * 디바이스 모드 즉시 전환
 * @param {'desktop'|'laptop'|'mobile'} mode - 전환할 디바이스 모드
 * @param {boolean} [notify=true] - 토스트 안내 메시지 노출 여부
 */
export function setDeviceMode(mode, notify = true) {
    if (!['desktop', 'laptop', 'mobile'].includes(mode)) {
        mode = 'desktop';
    }

    appState.deviceMode = mode;
    try {
        localStorage.setItem(STORAGE_KEY, mode);
    } catch (e) {
        // ignore
    }

    // HTML 및 Body 요소에 모드 식별자 반영
    document.documentElement.setAttribute('data-device-mode', mode);
    document.body.classList.remove('device-desktop', 'device-laptop', 'device-mobile');
    document.body.classList.add(`device-${mode}`);

    // 상단 바 버튼 상태 갱신
    const topBarBtns = document.querySelectorAll('.device-mode-btn');
    topBarBtns.forEach(btn => {
        const isMatch = btn.dataset.mode === mode;
        btn.classList.toggle('active', isMatch);
        btn.setAttribute('aria-checked', isMatch ? 'true' : 'false');
    });

    // 사이드 메뉴 버튼 및 뱃지 상태 갱신
    const menuBtns = document.querySelectorAll('.menu-device-btn');
    menuBtns.forEach(btn => {
        const isMatch = btn.dataset.mode === mode;
        btn.classList.toggle('active', isMatch);
    });

    const menuBadge = $('menu-device-current-badge');
    if (menuBadge) {
        if (mode === 'desktop') menuBadge.textContent = '🖥️ 데스크탑 모드';
        else if (mode === 'laptop') menuBadge.textContent = '💻 노트북 모드';
        else if (mode === 'mobile') menuBadge.textContent = '📱 휴대폰 모드';
    }

    // 모바일이 아닐 때는 프레임 시뮬레이터 비활성화
    if (mode !== 'mobile') {
        document.documentElement.removeAttribute('data-phone-frame');
    } else {
        const savedFrame = localStorage.getItem(FRAME_STORAGE_KEY) === 'true';
        if (savedFrame && window.innerWidth > 768) {
            document.documentElement.setAttribute('data-phone-frame', 'true');
        }
    }

    // 프레임 토글 버튼 텍스트 갱신
    updatePhoneFrameBtnUI();

    // 3D 렌더러 및 2D 차트 크기/화각 자동 동기화
    handleAdaptiveResize();
    if (appState.chart2d) {
        setTimeout(() => {
            try { appState.chart2d.resize(); } catch (e) {}
        }, 60);
    }
    if (appState.miniChart) {
        setTimeout(() => {
            try { appState.miniChart.resize(); } catch (e) {}
        }, 60);
    }

    // 토스트 피드백 표시
    if (notify) {
        if (mode === 'desktop') {
            showToast('🖥️ <strong>데스크탑 모드</strong>로 전환되었습니다. (1440p+ 와이드 고해상도 최적화)', 2500);
        } else if (mode === 'laptop') {
            showToast('💻 <strong>노트북 모드</strong>로 전환되었습니다. (13~16인치 콤팩트 화면 & 균형 뷰 최적화)', 2500);
        } else if (mode === 'mobile') {
            showToast('📱 <strong>휴대폰 모드</strong>로 전환되었습니다. (터치 뷰포트 & 하단 빠른 메뉴 활성화)', 2500);
        }
    }
}

/**
 * 데스크탑/노트북 화면에서 모바일 프레임 목업 시뮬레이터 뷰 토글
 */
export function togglePhoneFrame(forcedState) {
    const isFrame = forcedState !== undefined 
        ? forcedState 
        : document.documentElement.getAttribute('data-phone-frame') !== 'true';

    if (isFrame) {
        document.documentElement.setAttribute('data-phone-frame', 'true');
        localStorage.setItem(FRAME_STORAGE_KEY, 'true');
        showToast('📱 <strong>스마트폰 기기 프레임 뷰</strong>가 활성화되었습니다.', 2000);
    } else {
        document.documentElement.removeAttribute('data-phone-frame');
        localStorage.setItem(FRAME_STORAGE_KEY, 'false');
        showToast('📐 <strong>화면 꽉찬 모바일 뷰</strong>로 전환되었습니다.', 2000);
    }

    updatePhoneFrameBtnUI();
    handleAdaptiveResize();
    if (appState.chart2d) {
        setTimeout(() => {
            try { appState.chart2d.resize(); } catch (e) {}
        }, 60);
    }
}

/**
 * 프레임 토글 버튼 라벨 동기화
 */
function updatePhoneFrameBtnUI() {
    const btn = $('btn-toggle-phone-frame');
    if (!btn) return;
    const isFrame = document.documentElement.getAttribute('data-phone-frame') === 'true';
    btn.innerHTML = isFrame ? '📱 꽉찬 뷰로 보기' : '📱 스마트폰 프레임';
    btn.title = isFrame ? '모바일 화면을 브라우저 가로 폭에 맞춥니다' : '아이폰/갤럭시 형태의 스마트폰 프레임으로 미리보기합니다';
}

/**
 * 초기 디바이스 모드 감지 및 이벤트 등록
 */
export function initDeviceModes() {
    // 1. URL 쿼리 파라미터 감지 (?mode=desktop, ?mode=laptop, ?mode=mobile)
    const urlParams = new URLSearchParams(window.location.search);
    const modeParam = urlParams.get('mode');

    // 2. 저장된 사용자 기본 설정 로드
    let preferredMode = null;
    try {
        preferredMode = localStorage.getItem(STORAGE_KEY);
    } catch (e) {}

    // 3. 우선순위: URL 파라미터 > localStorage > 화면 해상도 기반 자동 감지
    let initialMode = 'desktop';
    if (['desktop', 'laptop', 'mobile'].includes(modeParam)) {
        initialMode = modeParam;
    } else if (['desktop', 'laptop', 'mobile'].includes(preferredMode)) {
        initialMode = preferredMode;
    } else {
        const w = window.innerWidth;
        if (w <= 768) {
            initialMode = 'mobile';
        } else if (w <= 1400) {
            initialMode = 'laptop';
        } else {
            initialMode = 'desktop';
        }
    }

    // 4. 모드 초기 적용
    setDeviceMode(initialMode, false);

    // 5. 클릭 이벤트 바인딩 (상단 바 버튼 & 메뉴 버튼)
    document.addEventListener('click', (e) => {
        const targetBtn = e.target.closest('.device-mode-btn, .menu-device-btn');
        if (targetBtn && targetBtn.dataset.mode) {
            e.preventDefault();
            setDeviceMode(targetBtn.dataset.mode, true);
        }

        if (e.target.closest('#btn-toggle-phone-frame')) {
            e.preventDefault();
            togglePhoneFrame();
        }
    });

    // 6. 키보드 단축키 지원 (Alt + 1: 데스크탑, Alt + 2: 노트북, Alt + 3: 휴대폰)
    window.addEventListener('keydown', (e) => {
        // 텍스트 입력 중일 때는 단축키 무시
        if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;

        if (e.altKey && e.key === '1') {
            e.preventDefault();
            setDeviceMode('desktop', true);
        } else if (e.altKey && e.key === '2') {
            e.preventDefault();
            setDeviceMode('laptop', true);
        } else if (e.altKey && e.key === '3') {
            e.preventDefault();
            setDeviceMode('mobile', true);
        }
    });

    console.log(`📱 [DeviceModes] 초기 디바이스 모드 활성화: ${initialMode}`);
}

window.__setDeviceMode = setDeviceMode;
window.__togglePhoneFrame = togglePhoneFrame;
