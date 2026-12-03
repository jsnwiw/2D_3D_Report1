/**
 * ==============================================================================
 * [main-mobile.js] 3D & 2D 데이터 시각화 웹 플랫폼 - 스마트폰 / 모바일 플랫폼 전용
 * ==============================================================================
 */

import { $, appState, showToast } from './state.js';
import { applyVisualization, createProcessData, initCoreSubsystems } from './app-core.js';

export { applyVisualization };

export const processData = createProcessData((menuPanel) => {
    if (menuPanel) menuPanel.classList.remove('open');
    showToast('🎉 3D 시각화 완료! 화면을 터치하여 회전하고 하단 메뉴를 활용하세요.', 3000);
});

/**
 * 모바일 전용 터치 및 하단 바 제어
 */
function setupMobileSpecificControls() {
    const mobileActionBar = $('mobile-action-bar');
    const mobileChartAction = $('mobile-chart-action');
    const menuPanel = $('menu-panel');

    mobileChartAction?.addEventListener('click', () => {
        const chartPanel = $('chart-panel');
        if (!chartPanel) return;
        if (!appState.parsedData) {
            showToast('📁 먼저 데이터(CSV/엑셀) 파일을 선택해 주세요.', 2400);
            return;
        }
        if (chartPanel.style.display === 'none' || !chartPanel.style.display) {
            chartPanel.style.display = 'flex';
            if (appState.chart2d) {
                setTimeout(() => appState.chart2d.resize(), 50);
            }
        } else {
            chartPanel.style.display = 'none';
        }
    });

    mobileActionBar?.addEventListener('click', (event) => {
        const action = event.target.closest('[data-mobile-target]');
        if (action) {
            $(action.dataset.mobileTarget)?.click();
        }
    });

    $('canvas-container')?.addEventListener('touchstart', () => {
        if (menuPanel && menuPanel.classList.contains('open')) {
            menuPanel.classList.remove('open');
            if (appState.controls) appState.controls.enabled = true;
        }
    }, { passive: true });
}

/**
 * 플랫폼 전환 버튼 바인딩
 */
function setupPlatformSwitcher() {
    const btnSwitch = $('btn-switch-to-desktop');
    btnSwitch?.addEventListener('click', (e) => {
        e.preventDefault();
        try {
            localStorage.setItem('preferred_platform', 'desktop');
        } catch (err) { /* ignore */ }
        window.location.href = 'desktop.html';
    });
}

/**
 * 모바일 애플리케이션 진입점
 */
async function bootstrapMobileApp() {
    try {
        console.log('📱 [스마트폰 모바일 플랫폼] 모듈 초기화 시작...');
        appState.platform = 'mobile';

        await initCoreSubsystems(processData, { enableDesktopExtras: false });
        setupMobileSpecificControls();
        setupPlatformSwitcher();

        console.log('✅ [스마트폰 모바일 플랫폼] 모든 서브시스템 초기화 완료!');
    } catch (err) {
        console.error('모바일 초기화 실패:', err);
        showToast('⚠️ 3D 렌더링 엔진 초기화 중 오류가 발생했습니다.');
    }
}

bootstrapMobileApp();
