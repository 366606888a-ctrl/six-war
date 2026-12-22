"""从仓库根目录的 index.html 生成竖屏界面截图和图注。"""

import json
import os
from pathlib import Path

from playwright.sync_api import Page, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
BUILD = ROOT / "build"
SCREENS = BUILD / "screens"
PHONE = {"width": 390, "height": 844}


def capture(page: Page) -> list[dict]:
    rows = []
    panel = page.locator("#pc")
    group = "组军"

    def tap(*actions):
        for action in actions:
            page.locator(f'[data-a="{action}"]').first.tap()

    def seek(frame):
        page.locator("#scrub").fill(str(frame))

    def shot(title, desc, *, expand=True, appendix=False):
        page.locator(".toast").wait_for(state="hidden")
        height = PHONE["height"]
        if expand and panel.is_visible():
            overflow = panel.evaluate("el => el.scrollHeight - el.clientHeight")
            if overflow > 0:
                height += overflow + 3
                page.set_viewport_size({**PHONE, "height": height})
                panel.evaluate("el => el.scrollTop = 0")
                page.wait_for_function(
                    "() => { const el = document.querySelector('#pc'); "
                    "return el.scrollHeight <= el.clientHeight + 1 }"
                )

        # 暂停时画布每 58 毫秒更新一次，等待缩放或跳帧后的画面稳定。
        page.wait_for_timeout(155)
        number = "record" if appendix else f"{len(rows) + 1:02d}"
        page.screenshot(path=SCREENS / f"{number}.png", animations="disabled")
        if not appendix:
            rows.append(dict(id=number, title=title, desc=desc, group=group, height=height))
        print(number, title, height)
        if height != PHONE["height"]:
            page.set_viewport_size(PHONE)

    shot("天龙关对阵", "天策府在下方，玄机阁在上方。两军各出七队。")
    tap("team:0", "school")
    shot("六派择一", "同样的三千分，六派各有一项全军天赋。")
    tap("back")
    shot("我方编队", "七队用了 2785 分。剩下 215 分可以换装，也够再添一队陷阵死士。")
    tap("add")
    shot("调遣兵将", "每派有一名主将、三名副将和六种兵。将领各限一人，兵种可以重复。")

    group = "定制"
    tap("back", "edit:1")
    shot("主将专精", "王哥基础 560 分，配上白马银枪和「先登」，合计 635 分。")
    tap("back", "edit:0", "opt:1:2", "opt:4:2")
    shot("副将定制", "裴照夜穿明光甲，改用六钧锏和「卷尘」。他能同时打到三人，总价升至 580 分。")
    tap("back", "edit:3", "opt:0:2")
    shot("兵种转职", "转为轻槊骑花费 55 分，换来射程加一格、移速加 10，代价是攻击减 4。")
    tap("back", "add", "recruit:3")
    shot("超分提示", "余下 215 分，招募燕疏桐需要 380 分。先腾出 165 分才能上阵。")
    tap("back", "back", "deploy", "slot:1")
    shot("调整站位", "选中王哥，再点裴照夜就能交换两人位置。本组战斗截图保留原阵。")
    tap("close", "team:1")
    shot("敌方编队", "对练时可以自行调整红方，也能用好友的战帖换入整支队伍。")

    group = "观战"
    tap("close", "fight")
    seek(4.4)
    shot("三骑冲锋", "第 1.6 秒，三支骑队同时冲锋，赤羽神射从后排支援。")
    seek(15.3)
    shot("两军交锋", "第 6 秒，天策甲士为三队加盾，玄机术士同时施展「开枢」。")
    tap("check:0", "detail:1")
    shot("临阵查验", "王哥只剩 28 点生命。暂停后可以看他的护盾、招式、装备和选敌顺序。")
    tap("close", "check:1")
    shot("敌军战况", "红方各队按开战时的次序排列，兵将溃败后仍能查阅配置。")
    tap("close")
    seek(66.3)
    shot("战局转折", "第 26.4 秒，陷阵死士和刘哥同一刻溃败，两方各剩两队。")

    group = "复盘"
    seek(110)
    shot("胜负结算", "第 44 秒，玄机阁的千机弩卫独存，剩下 295 点生命。")
    tap("report")
    shot("战后统计", "逐队比较伤害、治疗和击溃数，查清主力是否打出了应有的作用。", expand=False)
    shot("完整战报", "每条记录均能回看。", appendix=True)
    panel.get_by_role("heading", name="战斗记录").evaluate(
        "el => el.scrollIntoView({block: 'start'})"
    )
    shot("回看战斗记录", "颜色区分双方。点一条记录，棋盘会回到当时的站位和血量。", expand=False)

    group = "战帖"
    tap("post", "single")
    shot("单方战帖", "复制己方阵容码，交给使用相同版本的朋友。载入时只替换对手。")
    tap("pair")
    shot("双阵回放", "双方对局码保留两支阵容和全部站位，朋友载入后可以重看这一仗。")
    tap("close")
    page.locator("#help").tap()
    shot("演武规则", "随时查阅编队上限、相克关系和回放操作。")
    return rows


def main():
    SCREENS.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH") or None)
        page = browser.new_page(
            viewport=PHONE, device_scale_factor=2, is_mobile=True, has_touch=True, locale="zh-CN"
        )
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.set_content((ROOT / "index.html").read_text(encoding="utf-8"))
        page.evaluate("document.fonts.ready")
        rows = capture(page)
        browser.close()
        if errors:
            raise RuntimeError("\n".join(errors))
    (BUILD / "rows.json").write_text(
        json.dumps(rows, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )


if __name__ == "__main__":
    main()
