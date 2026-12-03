/**
 * ==============================================================================
 * [main-desktop.js] 3D & 2D 데이터 시각화 웹 플랫폼 - PC 데스크톱 플랫폼 전용
 * ==============================================================================
 */

import { $, appState, showToast } from './state.js';
import { sync3DStyleUI } from './ui.js';
import { applyVisualization, createProcessData, initCoreSubsystems } from './app-core.js';

export { applyVisualization };

export const processData = createProcessData((menuPanel) => {
    if (menuPanel) menuPanel.classList.add('open');
});

/**
 * 데스크톱 전용 키보드 단축키
 */
function setupDesktopKeyboardShortcuts() {
    window.addEventListener('keydown', (e) => {
        const active = document.activeElement;
        if (active && (active.tagName === 'INPUT' || active.tagName === 'SELECT' || active.tagName === 'TEXTAREA')) {
            return;
        }

        const keyMap = {
            'r': 'btn-reset-camera', 'R': 'btn-reset-camera',
            'f': 'btn-fullscreen', 'F': 'btn-fullscreen',
            'g': 'btn-toggle-grid', 'G': 'btn-toggle-grid',
            'l': 'btn-toggle-labels', 'L': 'btn-toggle-labels',
            't': 'btn-toggle-timeline', 'T': 'btn-toggle-timeline',
            'm': 'btn-toggle-menu', 'M': 'btn-toggle-menu',
            'p': 'btn-print-report', 'P': 'btn-print-report'
        };

        if (e.key === ' ') {
            e.preventDefault();
            $('btn-auto-rotate')?.click();
            return;
        }

        if (keyMap[e.key]) {
            $(keyMap[e.key])?.click();
            return;
        }

        const styles = ['box', 'cylinder', 'donut', 'pie', 'pyramid', 'line', 'area', 'scatter', 'surface'];
        const idx = parseInt(e.key, 10) - 1;
        if (styles[idx]) {
            sync3DStyleUI(styles[idx]);
            if (appState.parsedData) applyVisualization();
            showToast(`🧊 3D 스타일: ${styles[idx]} 적용`);
        }
    });
}

/**
 * 플랫폼 전환 버튼 바인딩
 */
function setupPlatformSwitcher() {
    const btnSwitch = $('btn-switch-to-mobile');
    btnSwitch?.addEventListener('click', (e) => {
        e.preventDefault();
        try {
            localStorage.setItem('preferred_platform', 'mobile');
        } catch (err) { /* ignore */ }
        window.location.href = 'mobile.html';
    });
}

/**
 * 데스크톱 애플리케이션 진입점
 */
async function bootstrapDesktopApp() {
    try {
        console.log('🖥️ [PC 데스크톱 플랫폼] 모듈 초기화 시작...');
        appState.platform = 'desktop';

        await initCoreSubsystems(processData, { enableDesktopExtras: true });
        setupDesktopKeyboardShortcuts();
        setupPlatformSwitcher();

        console.log('✅ [PC 데스크톱 플랫폼] 모든 서브시스템 초기화 완료!');
    } catch (err) {
        console.error('데스크톱 초기화 실패:', err);
        showToast('⚠️ 3D 렌더링 엔진 초기화 중 오류가 발생했습니다.');
    }
}

bootstrapDesktopApp();
