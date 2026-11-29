# -*- coding: utf-8 -*-

path = r"C:\Users\ii768\.gemini\antigravity\scratch\2D_3D_Report1\create_ppt.py"
with open(path, "r", encoding="utf-8") as f:
    code = f.read()

# 폰트명 상수 정의 추가
if 'FONT_FAMILY = "맑은 고딕"' not in code:
    code = code.replace(
        'TEXT_SUB = RGBColor(203, 213, 225)     # Slate 300 (#CBD5E1)',
        'TEXT_SUB = RGBColor(203, 213, 225)     # Slate 300 (#CBD5E1)\n    FONT_FAMILY = "맑은 고딕"'
    )

# add_header 폰트 지정
code = code.replace('p_tag.font.bold = True', 'p_tag.font.bold = True\n        p_tag.font.name = FONT_FAMILY')
code = code.replace('p_title.font.color.rgb = TEXT_WHITE', 'p_title.font.color.rgb = TEXT_WHITE\n        p_title.font.name = FONT_FAMILY')

# add_card 폰트 지정
code = code.replace('p0.space_after = Pt(14)', 'p0.font.name = FONT_FAMILY\n        p0.space_after = Pt(14)')
code = code.replace('p.space_after = Pt(8)', 'p.font.name = FONT_FAMILY\n            p.space_after = Pt(8)')

# 표지 폰트 지정
code = code.replace('b_p.alignment = PP_ALIGN.CENTER', 'b_p.font.name = FONT_FAMILY\n    b_p.alignment = PP_ALIGN.CENTER')
code = code.replace('p1.space_after = Pt(12)', 'p1.font.name = FONT_FAMILY\n    p1.space_after = Pt(12)')
code = code.replace('p2.font.color.rgb = TEXT_MUTED', 'p2.font.color.rgb = TEXT_MUTED\n    p2.font.name = FONT_FAMILY')
code = code.replace('info_p.space_after = Pt(4)', 'info_p.font.name = FONT_FAMILY\n    info_p.space_after = Pt(4)')
code = code.replace('info_p2.alignment = PP_ALIGN.CENTER', 'info_p2.font.name = FONT_FAMILY\n    info_p2.alignment = PP_ALIGN.CENTER')

with open(path, "w", encoding="utf-8") as f:
    f.write(code)

print("create_ppt.py font set to Malgun Gothic.")
