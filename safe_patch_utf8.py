# -*- coding: utf-8 -*-
import sys

def patch_desktop():
    path = r"C:\Users\ii768\.gemini\antigravity\scratch\2D_3D_Report1\desktop\desktop.html"
    with open(path, "r", encoding="utf-8") as f:
        content = f.read()

    # 1. 상단 바에 '🎬 발표 시연' 버튼 추가
    target_btn = 'id="btn-print-report"'
    demo_btn = '<button id="btn-start-demo" class="topbar-demo-btn" title="원클릭 발표 시연 모드">🎬 발표 시연</button>\n            '
    if 'id="btn-start-demo"' not in content and target_btn in content:
        idx = content.find('<button id="btn-print-report"')
        content = content[:idx] + demo_btn + content[idx:]

    # 2. 업로드 패널에 '시연용 샘플 데이터 즉시 불러오기' 버튼 추가
    target_upload = '<div class="upload-ai-quick-row">'
    demo_upload = '''<div class="upload-ai-quick-row" style="margin-bottom: 6px;">
                <button type="button" id="btn-load-demo-data" class="upload-ai-quick-btn" style="background: linear-gradient(135deg, #4f46e5, #7c3aed); border: 1px solid rgba(255,255,255,0.25);" title="시연용 샘플 비즈니스 데이터셋을 즉시 로드합니다">
                    🚀 시연용 샘플 데이터 즉시 불러오기 (Demo Data)
                </button>
            </div>
            '''
    if 'id="btn-load-demo-data"' not in content and target_upload in content:
        idx = content.find(target_upload)
        content = content[:idx] + demo_upload + content[idx:]

    # 3. 스크립트 태그 추가
    target_script = '<script type="module" src="../js/main-desktop.js"></script>'
    demo_script = '<script type="module" src="../js/main-desktop.js"></script>\n    <script type="module" src="../js/demo-tour.js"></script>'
    if 'src="../js/demo-tour.js"' not in content and target_script in content:
        content = content.replace(target_script, demo_script, 1)

    with open(path, "w", encoding="utf-8") as f:
        f.write(content)
    print("desktop.html safely patched in UTF-8.")

def patch_index():
    path = r"C:\Users\ii768\.gemini\antigravity\scratch\2D_3D_Report1\index.html"
    with open(path, "r", encoding="utf-8") as f:
        content = f.read()

    target_btn = '<button id="btn-print-report"'
    demo_btn = '<button id="btn-start-demo" class="topbar-demo-btn" title="원클릭 발표 시연 모드">🎬 발표 시연</button>\n            '
    if 'id="btn-start-demo"' not in content and target_btn in content:
        idx = content.find(target_btn)
        content = content[:idx] + demo_btn + content[idx:]

    target_upload = '<div class="upload-ai-quick-row">'
    demo_upload = '''<div class="upload-ai-quick-row" style="margin-bottom: 6px;">
                <button type="button" id="btn-load-demo-data" class="upload-ai-quick-btn" style="background: linear-gradient(135deg, #4f46e5, #7c3aed); border: 1px solid rgba(255,255,255,0.25);" title="시연용 샘플 비즈니스 데이터셋을 즉시 로드합니다">
                    🚀 시연용 샘플 데이터 즉시 불러오기 (Demo Data)
                </button>
            </div>
            '''
    if 'id="btn-load-demo-data"' not in content and target_upload in content:
        idx = content.find(target_upload)
        content = content[:idx] + demo_upload + content[idx:]

    target_script = '<script type="module" src="js/main.js"></script>'
    demo_script = '<script type="module" src="js/main.js"></script>\n    <script type="module" src="js/demo-tour.js"></script>'
    if 'src="js/demo-tour.js"' not in content and target_script in content:
        content = content.replace(target_script, demo_script, 1)

    with open(path, "w", encoding="utf-8") as f:
        f.write(content)
    print("index.html safely patched in UTF-8.")

def patch_style():
    path = r"C:\Users\ii768\.gemini\antigravity\scratch\2D_3D_Report1\style.css"
    with open(path, "r", encoding="utf-8") as f:
        content = f.read()

    css_addon = """
/* ==============================================================================
 * [Live Demo Tour] 발표 시연 모드 스타일 (UTF-8 보장)
 * ============================================================================== */
.topbar-demo-btn {
  background: linear-gradient(135deg, #6366f1 0%, #a855f7 100%) !important;
  color: #ffffff !important;
  font-weight: 700 !important;
  border: 1px solid rgba(255, 255, 255, 0.25) !important;
  box-shadow: 0 4px 14px rgba(99, 102, 241, 0.35) !important;
  padding: 6px 14px !important;
  border-radius: 8px !important;
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.topbar-demo-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(99, 102, 241, 0.55) !important;
  filter: brightness(1.1);
}

.auto-tour-caption-bar {
  display: none;
  position: fixed;
  bottom: 24px;
  left: 50%;
  transform: translateX(-50%);
  width: 820px;
  max-width: calc(100vw - 32px);
  background: rgba(15, 23, 42, 0.94);
  backdrop-filter: blur(24px);
  -webkit-backdrop-filter: blur(24px);
  border: 1px solid rgba(129, 140, 248, 0.45);
  border-radius: 18px;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.65), 0 0 30px rgba(99, 102, 241, 0.25);
  z-index: 999999;
  overflow: hidden;
  color: #f8fafc;
  animation: bannerFadeUp 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}

@keyframes bannerFadeUp {
  from { opacity: 0; transform: translate(-50%, 25px); }
  to { opacity: 1; transform: translate(-50%, 0); }
}

.auto-tour-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 22px;
  gap: 16px;
}

.auto-tour-left {
  flex: 1;
}

.auto-tour-tag-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
}

.auto-tour-badge {
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.08em;
  background: linear-gradient(135deg, #3b82f6, #06b6d4);
  color: #ffffff;
  padding: 2px 8px;
  border-radius: 4px;
}

.auto-tour-phase {
  font-size: 11px;
  color: #94a3b8;
  font-weight: 500;
}

.auto-tour-title {
  margin: 0 0 4px 0;
  font-size: 16px;
  font-weight: 700;
  color: #ffffff;
}

.auto-tour-desc {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.5;
  color: #cbd5e1;
}

.auto-tour-controls {
  display: flex;
  align-items: center;
  gap: 6px;
}

.auto-tour-ctrl-btn {
  background: rgba(51, 65, 85, 0.7);
  border: 1px solid rgba(148, 163, 184, 0.2);
  color: #f1f5f9;
  border-radius: 8px;
  padding: 8px 12px;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.15s ease;
}

.auto-tour-ctrl-btn:hover {
  background: rgba(71, 85, 105, 0.95);
  transform: translateY(-1px);
}

.auto-tour-ctrl-btn.primary {
  background: linear-gradient(135deg, #3b82f6, #6366f1);
  border: none;
  color: #ffffff;
  font-weight: 700;
  padding: 8px 16px;
  box-shadow: 0 4px 14px rgba(59, 130, 246, 0.4);
}

.auto-tour-ctrl-btn.danger:hover {
  background: rgba(239, 68, 68, 0.85);
  color: #ffffff;
}

.auto-tour-progress-track {
  width: 100%;
  height: 4px;
  background: rgba(51, 65, 85, 0.5);
}

.auto-tour-progress-bar {
  height: 100%;
  width: 0%;
  background: linear-gradient(90deg, #3b82f6, #10b981, #a855f7);
  transition: width 0.05s linear;
}
"""
    if '.auto-tour-caption-bar' not in content:
        content += css_addon
        with open(path, "w", encoding="utf-8") as f:
            f.write(content)
        print("style.css safely updated in UTF-8.")

if __name__ == "__main__":
    patch_desktop()
    patch_index()
    patch_style()
