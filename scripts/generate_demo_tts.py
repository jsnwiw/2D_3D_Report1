"""
Typecast API를 사용하여 2D_3D_Report1 시연(js/demo-tour.js)의 9단계 한국어 내레이션 오디오(MP3)를
사전 생성하는 로컬/빌드 스크립트입니다.

- 정적 GitHub Pages 배포 환경에 맞춰 브라우저에 X-API-KEY를 노출하지 않고
  로컬에서 audio/step_1.mp3 ~ audio/step_9.mp3 파일을 생성합니다.
- 공식 typecast-python SDK를 사용하며, attribution(source="api-page", generated_by="antigravity")을 유지합니다.

사용법:
  1) pip install --upgrade typecast-python
  2) 환경변수 설정:
     $env:TYPECAST_API_KEY="YOUR_API_KEY"
     $env:TYPECAST_VOICE_ID="tc_... 또는 uc_..."
  3) python scripts/generate_demo_tts.py
"""

import argparse
import os
from pathlib import Path
from typecast import Typecast
from typecast.models import TTSModel, TTSRequest, SmartPrompt, Output, VoicesV2Filter


DEMO_STEPS = [
    (1, "3D 공간 데이터 분석 시연을 시작합니다. 전국 8개 주요 거점의 실적 데이터를 파싱하여 3차원 입체 공간에 직육면체 타워로 배치합니다."),
    (2, "차세대 웹지피유 가속 파이프라인으로 입체 공간을 60프레임으로 렌더링합니다. 카메라가 360도 회전하며 데이터 간 높낮이와 그림자를 조망합니다."),
    (3, "3D 지오메트리를 동적으로 모핑합니다. 데이터 볼륨감을 높이는 원기둥 타워와, 비용 및 리스크를 강조하는 피라미드 타워로 실시간 변환됩니다."),
    (4, "비중 분석을 위한 3D 도넛 링 차트와, 공간 볼륨을 입체적으로 시각화하는 3D 산악형 면적 차트로 지연 없이 전환합니다."),
    (5, "카메라 시점을 상공 탑뷰, 정면, 그리고 대각 입체 뷰로 연속 전환하여 3D 공간을 다각도에서 분석합니다."),
    (6, "이어서 2D 차트 분석을 연계합니다. 3D 데이터와 실시간으로 동기화되는 피그마 글래스 2D 분석 그래프를 표출합니다."),
    (7, "2D 보조 차트를 도넛 차트로 모핑하고, 사분위수 기반 이상치 감지와 기술통계 요약 패널을 동기화합니다."),
    (8, "다크 모드와 라이트 모드 전환 시, 3차원 공간 조명과 2D 차트 캔버스가 실시간으로 완벽하게 동기화됩니다."),
    (9, "마지막으로 4단계 심층 인공지능 감사 보고서를 자동 작성합니다. 3D와 2D가 융합된 통합 데이터 분석 시연을 마칩니다."),
]


def create_client() -> Typecast:
    api_key = os.environ.get("TYPECAST_API_KEY")
    if not api_key:
        raise SystemExit(
            "오류: TYPECAST_API_KEY 환경변수가 설정되지 않았습니다.\n"
            "https://studio.typecast.ai/developers/api 에서 API 키를 발급받아 환경변수에 설정하세요."
        )
    return Typecast(
        api_key=api_key,
        source="api-page",
        generated_by="antigravity",
    )


def list_voices(client: Typecast) -> None:
    voices = client.voices_v3(VoicesV2Filter(model=TTSModel.SSFM_V31))
    print(f"총 {len(voices)}개의 ssfm-v31 보이스를 찾았습니다 (상위 20개):")
    for v in voices[:20]:
        print(f"  {v.voice_id} | {v.voice_name}")


def generate_all(client: Typecast, voice_id: str, output_dir: Path) -> None:
    output_dir.mkdir(parents=True, exist_ok=True)
    for idx, (phase, text) in enumerate(DEMO_STEPS):
        prev_text = DEMO_STEPS[idx - 1][1] if idx > 0 else None
        next_text = DEMO_STEPS[idx + 1][1] if idx + 1 < len(DEMO_STEPS) else None

        request = TTSRequest(
            text=text,
            model="ssfm-v31",
            voice_id=voice_id,
            language="kor",
            prompt=SmartPrompt(
                emotion_type="smart",
                previous_text=prev_text,
                next_text=next_text,
            ),
            output=Output(audio_format="mp3"),
        )
        out_path = output_dir / f"step_{phase}.mp3"
        response = client.text_to_speech(request)
        out_path.write_bytes(response.audio_data)
        print(f"생성 완료: {out_path}")


DEFAULT_VOICE_ID = "tc_6af54d77f4d336c400d1370d"


def main() -> None:
    parser = argparse.ArgumentParser(description="Typecast API로 데모 투어 MP3 음성을 생성합니다.")
    parser.add_argument(
        "--voice-id",
        default=os.environ.get("TYPECAST_VOICE_ID", DEFAULT_VOICE_ID),
        help=f"사용할 Typecast voice_id (기본값: {DEFAULT_VOICE_ID})",
    )
    parser.add_argument("--list-voices", action="store_true", help="사용 가능한 ssfm-v31 보이스 목록 출력")
    parser.add_argument("--out-dir", default="audio", help="MP3 저장 폴더 (기본값: audio)")
    args = parser.parse_args()

    client = create_client()

    if args.list_voices:
        list_voices(client)
        return

    if not args.voice_id:
        raise SystemExit(
            "오류: voice_id가 지정되지 않았습니다.\n"
            "--voice-id <tc_... 또는 uc_...> 또는 TYPECAST_VOICE_ID 환경변수를 지정하거나,\n"
            "--list-voices 로 보이스 목록을 먼저 확인하세요."
        )

    generate_all(client, args.voice_id, Path(args.out_dir))


if __name__ == "__main__":
    main()
