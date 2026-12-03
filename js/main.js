/**
 * ==============================================================================
 * [main.js] 3D & 2D 인터랙티브 데이터 시각화 웹 플랫폼 - 메인 오케스트레이터
 * ==============================================================================
 */

import { appState, showToast } from './state.js';
import { applyVisualization, createProcessData, initCoreSubsystems } from './app-core.js';

export { applyVisualization };

export const processData = createProcessData((menuPanel) => {
    if (window.innerWidth > 600) {
        if (menuPanel) menuPanel.classList.add('open');
    } else {
        if (menuPanel) menuPanel.classList.remove('open');
        showToast('🎉 3D 시각화 완료! 화면을 터치하여 차트를 회전하고 둘러보세요.', 2800);
    }
});

async function bootstrapApp() {
    if (window.__initLowSpecStateOnLoad) {
        window.__initLowSpecStateOnLoad();
        console.log('[LowSpec] 초기 상태 적용:', {
            mode: appState.lowSpecMode,
            type: appState.lowSpecType,
            autoAdapt: appState.autoAdaptLowSpec
        });
    }
    try {
        console.log('🚀 3D 데이터 시각화 웹 플랫폼 모듈 로드 시작...');
        await initCoreSubsystems(processData, { enableDesktopExtras: true });
        console.log('✅ 모든 서브시스템 및 모듈 초기화 완료!');
    } catch (err) {
        console.error('애플리케이션 초기화 실패:', err);
        showToast('⚠️ 3D 렌더링 엔진 초기화 중 오류가 발생했습니다.');
    }
}

bootstrapApp();
