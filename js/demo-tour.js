/**
 * ==============================================================================
 * [demo-tour.js] 2D_3D_Report1 풀 오토 시네마틱 쇼케이스 + AI 한국어 음성 내레이션
 * ==============================================================================
 * [시연 시나리오 순서: 3D 심층 시연 우선 진행 ➔ 2D 연동 차트 & 통계 분석 시연]
 * [특징: Web Speech API 기반 실시간 고품질 한국어 TTS 음성 내레이션 탑재]
 * 
 * [PART 1: 3D 심층 공간 시각화 시연]
 *  - STEP 1: 3D 데이터 주입 & 순수 3D 풀스크린 뷰포트 확보
 *  - STEP 2: 3D 60fps WebGPU 파이프라인 & 360° 시네마틱 카메라 자동 회전
 *  - STEP 3: 3D 지오메트리 모핑 (원기둥 타워 ➔ 피라미드 타워)
 *  - STEP 4: 3D 다차원 모핑 (3D 도넛 링 차트 ➔ 3D 산악형 면적 차트)
 *  - STEP 5: 3D 다각도 카메라 시점 전환 (탑뷰 ➔ 정면 ➔ 아이소 원위치)
 * 
 * [PART 2: 2D 차트 & AI 통계 분석 연계 시연]
 *  - STEP 6: 2D 피그마 글래스 차트 패널 오픈 & 2D 막대/라인 차트 표출
 *  - STEP 7: 2D 도넛 차트 모핑 & 1.5×IQR 이상치 감지 및 기술통계 분석 메뉴 오픈
 *  - STEP 8: 3D ⟷ 2D 인터랙티브 동기화 & 실시간 라이트·다크 테마 반응
 *  - STEP 9: 4단계 심층 AI 자동 분석 보고서 스튜디오 생성 및 완료
 * ==============================================================================
 */

import { $, appState, showToast } from './state.js';
import { sync3DStyleUI } from './ui.js';

// 고품질 비즈니스 시연 데이터셋 (전국 8대 주요 거점)
export const DEMO_DATASET = {
    headers: ['지역본부', '매출액 (억원)', '영업이익 (억원)', '성장률 (%)', '임직원수 (명)'],
    rows: [
        ['서울 본사 (HQ)', 4850, 970, 24.5, 1250],
        ['경기 판교 R&D 센터', 3920, 860, 38.2, 890],
        ['부산 센텀 글로벌지사', 2410, 480, 18.4, 420],
        ['대전 대덕 테크노밸리', 1980, 390, 15.1, 380],
        ['대구 디지털 혁신센터', 1540, 280, 12.0, 290],
        ['광주 첨단 AI클러스터', 1320, 240, 31.8, 210],
        ['인천 송도 스마트물류', 2870, 520, 22.3, 560],
        ['울산 미래모빌리티 랩', 2190, 410, 19.7, 340]
    ]
};

// =============================================================================
// 🎙️ Typecast 고음질 AI 음성 내레이션 + Web Speech API TTS 이중 시스템
// =============================================================================
let isVoiceEnabled = true;
const tourAudioPlayer = new Audio();
tourAudioPlayer.preload = 'auto';

// 브라우저 오디오 자동재생 잠금 해제 헬퍼
function unlockAudio() {
    try {
        const p = tourAudioPlayer.play();
        if (p !== undefined) {
            p.then(() => {
                tourAudioPlayer.pause();
                tourAudioPlayer.currentTime = 0;
            }).catch(() => {});
        }
    } catch (e) { /* ignore */ }
}

function stopSpeech() {
    try {
        tourAudioPlayer.pause();
        tourAudioPlayer.currentTime = 0;
    } catch (e) { /* ignore */ }
    if ('speechSynthesis' in window) {
        try {
            window.speechSynthesis.cancel();
        } catch (e) { /* ignore */ }
    }
}

// 브라우저 기본 Web Speech API 한국어 TTS (폴백 엔진)
function speakWithBrowserTTS(text) {
    if (!isVoiceEnabled || !text || !('speechSynthesis' in window)) return;
    try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'ko-KR';
        utterance.rate = 1.05;
        utterance.pitch = 1.0;

        const voices = window.speechSynthesis.getVoices();
        const koVoice = voices.find(v => (v.lang && (v.lang.includes('ko') || v.lang.includes('KO'))) || (v.name && v.name.includes('Korean')));
        if (koVoice) {
            utterance.voice = koVoice;
        }

        window.speechSynthesis.speak(utterance);
        console.log('🔊 Web Speech API 한국어 TTS 재생:', text.slice(0, 25) + '...');
    } catch (e) {
        console.warn('🔊 Web Speech API TTS 오류:', e);
    }
}

if ('speechSynthesis' in window) {
    window.speechSynthesis.onvoiceschanged = () => {
        try { window.speechSynthesis.getVoices(); } catch (e) {}
    };
}

function speakSpeech(text, phase) {
    console.log(`🔊 speakSpeech called – phase: ${phase}, voiceEnabled: ${isVoiceEnabled}`);
    if (!isVoiceEnabled) return;
    stopSpeech();

    if (!phase) {
        if (text) speakWithBrowserTTS(text);
        return;
    }

    try {
        // 1순위: Typecast 사전 생성 고음질 MP3 재생
        const audioUrl = new URL(`../audio/step_${phase}.mp3?v=tc3`, import.meta.url).href;
        tourAudioPlayer.src = audioUrl;
        tourAudioPlayer.load();

        const playPromise = tourAudioPlayer.play();
        if (playPromise !== undefined) {
            playPromise.then(() => {
                console.log(`🔊 Typecast 고음질 MP3 재생 시작: step_${phase}.mp3`);
            }).catch((err) => {
                console.warn(`🔊 Typecast MP3 재생 대기/차단 (step_${phase}.mp3). Web Speech TTS로 즉시 전환:`, err);
                speakWithBrowserTTS(text);
            });
        }
    } catch (e) {
        console.warn('🔊 Typecast MP3 로드 예외. Web Speech TTS로 폴백:', e);
        speakWithBrowserTTS(text);
    }
}

// 안전한 전역 함수 호출 헬퍼
function safeProcessData(label) {
    if (typeof window.__processData === 'function') {
        window.__processData(label);
    }
}

function safeApplyVisualization() {
    if (typeof window.__applyVisualization === 'function') {
        window.__applyVisualization();
    }
}

/**
 * 3D 스타일 변경
 */
function set3DStyle(styleName) {
    appState.current3DStyle = styleName;
    const barStyleSelect = $('bar-style');
    if (barStyleSelect) barStyleSelect.value = styleName;
    const quickStyle = $('quick-bar-style');
    if (quickStyle) quickStyle.value = styleName;
    sync3DStyleUI(styleName);
    safeApplyVisualization();
}

/**
 * 2D 차트 스타일 변경
 */
function set2DChartType(type) {
    const chartTypeSelect = $('chart-type-select');
    if (chartTypeSelect) {
        chartTypeSelect.value = type;
    }
    safeApplyVisualization();
}

/**
 * 데모 데이터셋 로드
 */
export function loadDemoDataset(showToastMsg = true) {
    appState.parsedData = JSON.parse(JSON.stringify(DEMO_DATASET));
    const fileNameEl = $('file-name');
    if (fileNameEl) {
        fileNameEl.textContent = '🚀 시연용_전국_지사별_실적_데이터.xlsx (8개 지사 · 4대 지표)';
    }
    safeProcessData('시연 라이브 데모');
    if (showToastMsg && typeof showToast === 'function') {
        showToast('🚀 시연용 비즈니스 데이터셋이 로드되었습니다!');
    }
}

// 자동 시연 타임라인 시나리오: [3D 먼저 시연 ➔ 2D 시연] + [전문 한국어 내레이션 음성]
const AUTO_SCENARIO = [
    // =========================================================================
    // [PART 1: 3D 심층 공간 시각화 시연]
    // =========================================================================
    {
        phase: 1,
        part: "PART 1 · 3D VISUALIZATION",
        duration: 5200,
        badge: "STEP 1 · 3D SPACE INIT",
        title: "🧊 [3D] 데이터 로드 & 순수 3D 공간 뷰포트 확보",
        caption: "대용량 비즈니스 데이터를 메모리에 정규화하고 2D 패널을 접어 3D 공간을 전면에 극대화합니다. 3D 입체 직육면체(Box) 타워를 구축합니다.",
        speech: "3D 공간 데이터 분석 시연을 시작합니다. 전국 8개 주요 거점의 실적 데이터를 파싱하여 3차원 입체 공간에 직육면체 타워로 배치합니다.",
        run: () => {
            loadDemoDataset(false);
            set3DStyle('box');

            // 3D 공간 집중을 위해 2D 차트 및 메뉴 숨김
            const chartPanel = $('chart-panel');
            if (chartPanel) chartPanel.style.display = 'none';
            const menuPanel = $('menu-panel');
            if (menuPanel && menuPanel.classList.contains('open')) {
                menuPanel.classList.remove('open');
            }

            if (appState.controls) {
                appState.controls.autoRotate = false;
                appState.camera?.position.set(0, 14, 26);
                appState.controls.target.set(0, 2, 0);
                appState.controls.update();
            }
        }
    },
    {
        phase: 2,
        part: "PART 1 · 3D VISUALIZATION",
        duration: 6000,
        badge: "STEP 2 · 3D 360° ORBIT",
        title: "🌐 [3D] WebGPU 60fps 시네마틱 360도 궤도 회전",
        caption: "차세대 WebGPU 저수준 가속 파이프라인으로 입체 3D 공간을 360도 회전하며 데이터 타워 간 높낮이와 입체 그림자(Shadow)를 조망합니다.",
        speech: "차세대 웹지피유 가속 파이프라인으로 입체 공간을 60프레임으로 렌더링합니다. 카메라가 360도 회전하며 데이터 간 높낮이와 그림자를 조망합니다.",
        run: () => {
            if (appState.controls) {
                appState.controls.autoRotate = true;
                appState.controls.autoRotateSpeed = 2.4;
            }
        }
    },
    {
        phase: 3,
        part: "PART 1 · 3D VISUALIZATION",
        duration: 5800,
        badge: "STEP 3 · 3D GEOMETRY",
        title: "● [3D] 지오메트리 모핑: 원기둥 ➔ 피라미드 타워",
        caption: "데이터 볼륨을 극대화하는 '3D 원기둥 타워 막대'로 모핑한 후, 비용/손실 강조용 '3D 피라미드 타워'로 실시간 변환합니다.",
        speech: "3D 지오메트리를 동적으로 모핑합니다. 데이터 볼륨감을 높이는 원기둥 타워와, 비용 및 리스크를 강조하는 피라미드 타워로 실시간 변환됩니다.",
        run: () => {
            set3DStyle('cylinder');
            setTimeout(() => {
                if (isTourRunning) set3DStyle('pyramid');
            }, 2700);
        }
    },
    {
        phase: 4,
        part: "PART 1 · 3D VISUALIZATION",
        duration: 5800,
        badge: "STEP 4 · 3D MULTI-STYLE",
        title: "🍩 [3D] 지오메트리 모핑: 3D 도넛 링 ➔ 산악형 면적 차트",
        caption: "비중 분석을 위한 '3D 도넛 링 차트'로 전환한 후, 공간 지형을 시각화하는 '3D 산악형 면적(Area) 차트'로 지연 없이 전환합니다.",
        speech: "비중 분석을 위한 3D 도넛 링 차트와, 공간 볼륨을 입체적으로 시각화하는 3D 산악형 면적 차트로 지연 없이 전환합니다.",
        run: () => {
            set3DStyle('donut');
            setTimeout(() => {
                if (isTourRunning) set3DStyle('area');
            }, 2800);
        }
    },
    {
        phase: 5,
        part: "PART 1 · 3D VISUALIZATION",
        duration: 5800,
        badge: "STEP 5 · 3D CAMERA PRESETS",
        title: "🎥 [3D] 시점 프리셋 순회: 탑뷰 ➔ 정면 ➔ 아이소 원위치",
        caption: "카메라 시점을 3D 탑뷰(상공)에서 정면(Front), 대각 입체 뷰(Isometric)로 연속 전환하여 다각도 분석 뷰를 시연합니다.",
        speech: "카메라 시점을 상공 탑뷰, 정면, 그리고 대각 입체 뷰로 연속 전환하여 3D 공간을 다각도에서 분석합니다.",
        run: () => {
            set3DStyle('box');
            if (appState.controls) appState.controls.autoRotate = false;

            // 탑뷰 시점
            $('btn-top-view')?.click();

            setTimeout(() => {
                if (isTourRunning) $('btn-front-view')?.click();
            }, 1900);

            setTimeout(() => {
                if (isTourRunning) {
                    $('btn-iso-view')?.click();
                    if (appState.controls) {
                        appState.controls.autoRotate = true;
                        appState.controls.autoRotateSpeed = 1.8;
                    }
                }
            }, 3700);
        }
    },

    // =========================================================================
    // [PART 2: 2D 차트 & AI 통계 분석 연계 시연]
    // =========================================================================
    {
        phase: 6,
        part: "PART 2 · 2D & ANALYTICS",
        duration: 5800,
        badge: "STEP 6 · 2D CHART INTEGRATION",
        title: "📊 [2D] 피그마 글래스 2D 분석 그래프 패널 오픈",
        caption: "3D 시각화와 실시간 1:1 동기화되는 좌측 하단 Figma Glassmorphism 2D 차트 패널을 열고, 8개 지역본부의 정밀 2D 막대/라인 차트를 표출합니다.",
        speech: "이어서 2D 차트 분석을 연계합니다. 3D 데이터와 실시간으로 동기화되는 피그마 글래스 2D 분석 그래프를 표출합니다.",
        run: () => {
            const chartPanel = $('chart-panel');
            if (chartPanel) {
                chartPanel.style.display = '';
            }
            set2DChartType('bar');

            setTimeout(() => {
                if (isTourRunning) set2DChartType('line');
            }, 2700);
        }
    },
    {
        phase: 7,
        part: "PART 2 · 2D & ANALYTICS",
        duration: 6200,
        badge: "STEP 7 · 2D DONUT & AI STATS",
        title: "🍩 [2D] 2D 도넛 차트 모핑 & AI 이상치(IQR) 통계 패널",
        caption: "2D 보조 차트를 원형 비중(도넛)으로 변환하고, 우측 메뉴를 열어 1.5×IQR 기반 이상치 탐지 및 컬럼별 수치 기술통계 요약을 동기화합니다.",
        speech: "2D 보조 차트를 도넛 차트로 모핑하고, 사분위수 기반 이상치 감지와 기술통계 요약 패널을 동기화합니다.",
        run: () => {
            set2DChartType('doughnut');

            // 메뉴 열기
            const menuPanel = $('menu-panel');
            if (menuPanel && !menuPanel.classList.contains('open')) {
                $('btn-toggle-menu')?.click();
            }
            // 통계 아코디언 오픈
            if (window.__openAccordionSection) {
                window.__openAccordionSection('analysis-section');
            }
        }
    },
    {
        phase: 8,
        part: "PART 2 · 2D & ANALYTICS",
        duration: 5500,
        badge: "STEP 8 · 3D ⟷ 2D SYNC & THEME",
        title: "🌓 [통합] 3D ⟷ 2D 실시간 테마 반응 동기화",
        caption: "다크 모드와 라이트 모드를 실시간 전환하여 3D 씬의 조명/안개 효과와 2D 글래스 차트 캔버스가 무지연으로 실시간 동기화되는 모습을 시연합니다.",
        speech: "다크 모드와 라이트 모드 전환 시, 3차원 공간 조명과 2D 차트 캔버스가 실시간으로 완벽하게 동기화됩니다.",
        run: () => {
            const themeBtn = $('theme-toggle') || $('btn-toggle-theme');
            if (themeBtn) {
                themeBtn.click();
                setTimeout(() => {
                    if (isTourRunning && themeBtn) themeBtn.click();
                }, 2500);
            }
        }
    },
    {
        phase: 9,
        part: "PART 3 · COMPLETE",
        duration: 7500,
        badge: "STEP 9 · AI REPORT STUDIO",
        title: "🤖 [완결] 4단계 심층 AI 자동 통계 보고서 작성",
        caption: "데이터 전체를 4단계 심층 알고리즘(표준 통계 ➔ 이상치 감사 ➔ 스트레스 테스트 ➔ Z-Score)으로 분석하여 인쇄용 AI 보고서를 즉시 자동 작성합니다.",
        speech: "마지막으로 4단계 심층 인공지능 감사 보고서를 자동 작성합니다. 3D와 2D가 융합된 통합 데이터 분석 시연을 마칩니다.",
        run: () => {
            const reportBtn = $('btn-print-report') || $('btn-auto-report-quick');
            if (reportBtn) {
                reportBtn.click();
            }
            if (appState.controls) {
                appState.controls.autoRotate = true;
                appState.controls.autoRotateSpeed = 1.0;
            }
        }
    }
];

let currentScenarioIndex = 0;
let stepTimer = null;
let progressInterval = null;
let isTourRunning = false;
let isPaused = false;

/**
 * 시연 UI 배너 컨테이너 주입
 */
function ensureAutoTourUI() {
    let container = $('auto-tour-banner');
    if (!container) {
        container = document.createElement('div');
        container.id = 'auto-tour-banner';
        container.className = 'auto-tour-caption-bar';
        container.innerHTML = `
            <div class="auto-tour-inner">
                <div class="auto-tour-left">
                    <div class="auto-tour-tag-row">
                        <span id="auto-tour-part-badge" style="font-size:10px; font-weight:800; background:#4f46e5; color:#fff; padding:2px 7px; border-radius:4px;">3D FIRST</span>
                        <span id="auto-tour-badge" class="auto-tour-badge">STEP 1</span>
                        <span id="auto-tour-phase-text" class="auto-tour-phase">1 / 9 단계 진행 중</span>
                    </div>
                    <h3 id="auto-tour-title" class="auto-tour-title">자동 시연 준비 중...</h3>
                    <p id="auto-tour-caption" class="auto-tour-desc"></p>
                </div>
                <div class="auto-tour-controls">
                    <button type="button" id="auto-tour-voice-btn" class="auto-tour-ctrl-btn" title="음성 안내 켜기/끄기 (TTS)" style="font-size:14px;">🔊</button>
                    <button type="button" id="auto-tour-prev-btn" class="auto-tour-ctrl-btn" title="이전 단계">⏮</button>
                    <button type="button" id="auto-tour-pause-btn" class="auto-tour-ctrl-btn primary" title="일시정지/재생">⏸</button>
                    <button type="button" id="auto-tour-next-btn" class="auto-tour-ctrl-btn" title="다음 단계">⏭</button>
                    <button type="button" id="auto-tour-close-btn" class="auto-tour-ctrl-btn danger" title="시연 종료">✕</button>
                </div>
            </div>
            <div class="auto-tour-progress-track">
                <div id="auto-tour-step-progress" class="auto-tour-progress-bar"></div>
            </div>
        `;
        document.body.appendChild(container);

        // 이벤트 바인딩
        $('auto-tour-voice-btn')?.addEventListener('click', toggleVoice);
        $('auto-tour-close-btn')?.addEventListener('click', stopAutoTour);
        $('auto-tour-pause-btn')?.addEventListener('click', togglePauseAutoTour);
        $('auto-tour-prev-btn')?.addEventListener('click', () => jumpToStep(currentScenarioIndex - 1));
        $('auto-tour-next-btn')?.addEventListener('click', () => jumpToStep(currentScenarioIndex + 1));
    }
    return container;
}

/**
 * 음성 안내 토글 (🔊 / 🔇)
 */
function toggleVoice() {
    isVoiceEnabled = !isVoiceEnabled;
    const btn = $('auto-tour-voice-btn');
    if (btn) {
        btn.textContent = isVoiceEnabled ? '🔊' : '🔇';
        btn.title = isVoiceEnabled ? '음성 안내 끄기' : '음성 안내 켜기';
    }
    if (!isVoiceEnabled) {
        stopSpeech();
        if (typeof showToast === 'function') showToast('🔇 음성 내레이션이 꺼졌습니다.');
    } else {
        if (typeof showToast === 'function') showToast('🔊 음성 내레이션이 켜졌습니다.');
        const step = AUTO_SCENARIO[currentScenarioIndex];
        if (step && step.speech && isTourRunning && !isPaused) {
            speakSpeech(step.speech, step.phase);
        }
    }
}

/**
 * 특정 단계 실행
 */
function executeScenarioStep(index) {
    if (index >= AUTO_SCENARIO.length) {
        // 완료 후 자연스럽게 유지
        ensureAutoTourUI();
        const badge = $('auto-tour-badge');
        const title = $('auto-tour-title');
        const caption = $('auto-tour-caption');
        if (badge) badge.textContent = 'FINISHED';
        if (title) title.textContent = '🎉 3D & 2D 라이브 시연이 모두 완료되었습니다!';
        if (caption) caption.textContent = '이제 3D 공간을 마우스로 자유롭게 조작하거나 원하는 데이터 파일을 업로드해 보세요.';
        return;
    }
    if (index < 0) index = 0;
    currentScenarioIndex = index;
    const step = AUTO_SCENARIO[currentScenarioIndex];

    const banner = ensureAutoTourUI();
    banner.style.display = 'block';

    const partBadge = $('auto-tour-part-badge');
    const badge = $('auto-tour-badge');
    const phaseText = $('auto-tour-phase-text');
    const title = $('auto-tour-title');
    const caption = $('auto-tour-caption');

    if (partBadge) {
        partBadge.textContent = step.part || 'DEMO';
        if (step.part && step.part.includes('3D')) {
            partBadge.style.background = 'linear-gradient(135deg, #06b6d4, #3b82f6)';
        } else if (step.part && step.part.includes('2D')) {
            partBadge.style.background = 'linear-gradient(135deg, #10b981, #059669)';
        } else {
            partBadge.style.background = 'linear-gradient(135deg, #8b5cf6, #6366f1)';
        }
    }
    if (badge) badge.textContent = step.badge;
    if (phaseText) phaseText.textContent = `${step.phase} / ${AUTO_SCENARIO.length} 단계`;
    if (title) title.textContent = step.title;
    if (caption) caption.textContent = step.caption;

    // 단계별 실행
    try {
        step.run();
    } catch (e) {
        console.warn('Step 실행 중 경미한 에러:', e);
    }

    // 🎙️ 음성 내레이션 출력
    if (step.speech && isVoiceEnabled) {
        speakSpeech(step.speech, step.phase);
    }

    // 프로그레스 바 카운트다운 시작
    startStepTimer(step.duration);
}

function startStepTimer(durationMs) {
    clearTimeout(stepTimer);
    clearInterval(progressInterval);

    const progressBar = $('auto-tour-step-progress');
    const start = performance.now();

    progressInterval = setInterval(() => {
        if (isPaused) return;
        const elapsed = performance.now() - start;
        const pct = Math.min(100, (elapsed / durationMs) * 100);
        if (progressBar) progressBar.style.width = `${pct}%`;
    }, 40);

    stepTimer = setTimeout(() => {
        clearInterval(progressInterval);
        if (isTourRunning && !isPaused) {
            executeScenarioStep(currentScenarioIndex + 1);
        }
    }, durationMs);
}

function jumpToStep(idx) {
    clearTimeout(stepTimer);
    clearInterval(progressInterval);
    stopSpeech();
    executeScenarioStep(idx);
}

/**
 * 일시 정지 및 재개
 */
export function togglePauseAutoTour() {
    isPaused = !isPaused;
    const btn = $('auto-tour-pause-btn');
    if (btn) {
        btn.textContent = isPaused ? '▶' : '⏸';
        btn.title = isPaused ? '시연 계속 재생' : '시연 일시정지';
    }
    if (isPaused) {
        clearTimeout(stepTimer);
        clearInterval(progressInterval);
        stopSpeech();
        if (appState.controls) appState.controls.autoRotate = false;
        if (typeof showToast === 'function') showToast('⏸ 시연이 일시 정지되었습니다.');
    } else {
        if (appState.controls) appState.controls.autoRotate = true;
        executeScenarioStep(currentScenarioIndex);
    }
}

/**
 * 자동 시연 시작
 */
export function startAutoTour() {
    isTourRunning = true;
    isPaused = false;
    currentScenarioIndex = 0;
    ensureAutoTourUI().style.display = 'block';

    const pauseBtn = $('auto-tour-pause-btn');
    if (pauseBtn) pauseBtn.textContent = '⏸';

    executeScenarioStep(0);
    if (typeof showToast === 'function') {
        showToast('🎬 [3D 우선 ➔ 2D 연계] 음성 안내 발표 시연을 시작합니다!', 3000);
    }
}

/**
 * 자동 시연 종료
 */
export function stopAutoTour() {
    isTourRunning = false;
    isPaused = false;
    clearTimeout(stepTimer);
    clearInterval(progressInterval);
    stopSpeech();

    const banner = $('auto-tour-banner');
    if (banner) banner.style.display = 'none';

    // 2D 차트 복원
    const chartPanel = $('chart-panel');
    if (chartPanel) chartPanel.style.display = '';

    if (appState.controls) {
        appState.controls.autoRotate = false;
    }
    if (typeof showToast === 'function') {
        showToast('시연 모드가 종료되었습니다.');
    }
}

// 전역 훅 등록
window.__startAutoTour = startAutoTour;
window.__stopAutoTour = stopAutoTour;
window.__togglePauseAutoTour = togglePauseAutoTour;
window.__loadDemoDataset = loadDemoDataset;
window.__toggleVoice = toggleVoice;

// DOM 준비 시 이벤트 리스너 안전 바인딩
function initTourBinding() {
    // 상단 바 '🎬 발표 시연' 버튼 바인딩 (사용자가 클릭했을 때만 실행!)
    const startDemoBtn = $('btn-start-demo');
    if (startDemoBtn) {
        startDemoBtn.onclick = (e) => {
            e.preventDefault();
            if (isTourRunning) {
                stopAutoTour();
            } else {
                startAutoTour();
            }
        };
    }

    // 업로드 패널 내 데모 데이터 로드 버튼
    const loadDemoBtn = $('btn-load-demo-data');
    if (loadDemoBtn) {
        loadDemoBtn.onclick = (e) => {
            e.preventDefault();
            loadDemoDataset(true);
        };
    }

    // ※ 사용자가 직접 '🎬 발표 시연' 버튼을 누르기 전에는 절대로 자동 실행되지 않습니다.
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTourBinding);
} else {
    initTourBinding();
}
