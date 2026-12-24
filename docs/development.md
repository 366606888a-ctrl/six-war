# 开发与验证

[返回《六国志》首页](../README.md) · [设计总纲](design.md) · [创作资料目录](liuguozhi/README.md) · [协作规范](../AGENTS.md) · [任务交接](tasks/README.md)

## 第一次运行

用浏览器打开仓库内的 HTML 即可运行。仅阅读或试排时无需构建。开发战斗原型使用 Node.js 22 或 24，构建和测试都只用 Node.js 内置模块。

```sh
git clone https://github.com/366606888a-ctrl/six-war.git
cd six-war
npm test
```

第一次跑测试可先确认检出的离线页与源码一致。修改原型后运行 `npm run build`，再运行 `npm test`，将生成的 `index.html` 和对应源码一起提交。

## 数据来源

| 入口 | 运行时读取什么 | 当前边界 |
| --- | --- | --- |
| [战斗原型](../index.html) | 构建时把 `src/` 与 `assets/` 嵌入单文件 | 使用原型兵表和每方 9 个固定阵位，可交战与复盘 |
| [六国编军](liuguozhi/muster.html) | 页内 `DATA` 存六国兵牌与军制，`GUARD` 存守关初阵与换兵示例 | 每方 21 格自由部署，支持规则与军费检查 |
| [第一回与北门演武](liuguozhi/01.html) | `template#draft` 内嵌一份完整编军页 | 可从小说进入守关初阵，独立于根目录战斗引擎 |

以上都是早期试演入口。构建脚本只生成根目录的 `index.html`。修改旧版 [XLSX](liuguozhi/army-book.xlsx) 或 [Markdown](liuguozhi/armies.md) 不会重建编军页。历史 ZIP [只供追溯](decisions.md#d-006-旧资料包)，不随现行兵表更新。

**阵码兼容性**　原型战帖用 `TL1-`，守关与会战各用 `SG1-`、`LG1-`。三者分开读取。六国阵码按前、中、后三排逐格记录，保留空位，军费上限另设。报告问题时请附时期、预算、阵码和提交号。改动国家、兵牌、将领或军制顺序前，先用已保存的阵码验证兼容性。

## 新版数据交接

[D-007](decisions.md#d-007-新版数据与验证) 约定了新版接入方向。现有原型仍按上表独立运行。

1. 策划提供一份主表，标明适用时期、稳定编号、费用、开放条件和数值。角色名称、显示顺序和技能文案不参与身份或规则判断。
2. 程序接入时再引入 `data/`，让编军与战斗读取同一份校验后的数据。对应旧阵码给出迁移或拒绝导入的预期，不能静默换人、换位。
3. 先用中性测试兵种核对 21 格首帧与朝向、留空位置、换边、存取和回放。改名或重排后再验证角色身份及解锁范围保持不变。
4. 交接时附提交号、规则版本、时期、预算、双方阵容和关键事件。下方旧版编军步骤只验证试演页，结果与新版接入验收分开记录。

## 修改战斗原型

| 文件 | 修改内容 |
| --- | --- |
| [src/roster.js](../src/roster.js) | 兵将名册、基础属性、转职、装备、技能、分数与预设阵容 |
| [src/battle.js](../src/battle.js) | 寻路、克制、伤害、天赋、胜负和回放数据 |
| [src/pieces.js](../src/pieces.js) · [src/map.js](../src/map.js) | Canvas 棋子、战场、选取和战斗特效 |
| [src/game.html](../src/game.html) · [src/ui.js](../src/ui.js) | 竖屏布局、编队、回放、战报、战帖与本地保存 |
| [assets](../assets) | 原型人物立绘、关隘背景和书法字体 |
| [scripts/build.mjs](../scripts/build.mjs) | 把上述源码和素材打包为根目录的单文件网页 |
| [tests](../tests) | 单位定制与计分、技能施放、预设对阵、重播和交换阵营校验 |

`npm test` 先检查构建产物，再跑[名册](../tests/test-roster.js)、[预设阵容](../tests/test-presets.js)与[战斗](../tests/test-battle.js)测试。它们覆盖原型，六国页要单独检查。

## 验证六国编军

1. 打开 `docs/liuguozhi/muster.html`，在「旧朝末年 · 守关」选玄丘。应有 8 队、1500 分，贾朔在前排第四格。
2. 点「载入换兵示例」，应变为 1485 分。撤销后恢复双弓与 1500 分。在「存取阵容」复制以 `SG1-` 开头的阵码。
3. 把守关军费调到 5000 分。玄丘仍只能选 8 种基础兵，且只有贾朔能领队。
4. 切到「六国并立 · 会战」，选择玄丘。应能查看 3 种军制、20 张兵牌、4 位将领。导入上一步的守关阵码应被拒绝。回到守关后应能载入。
5. 用浏览器打开 `docs/liuguozhi/01.html`，点「北门八队」→「用贾朔的八队人试排」。核对初阵和换兵费用与独立编军页一致。

接入自动战斗时，先检查 [battle.js](../src/battle.js) 的 `START` 与 `prepare`。当前引擎只认 9 个位置，越界位置可能被改到其他空位。后续接入要保留 21 格位置与朝向，详见[战斗接入验收](design.md#战斗接入验收)。

## 重新截取界面

这一步可选。使用 Python 3.10 或更新版本和带中文字体的环境，运行以下命令。

```sh
python -m pip install playwright
python -m playwright install chromium
python scripts/capture.py
```

可用环境变量 `CHROMIUM_PATH` 指定本机 Chromium。脚本把截图和图注写入 `build/screens/` 与 `build/rows.json`，不会覆盖已归档的界面稿。改动预设阵容或招式后，请对照实际战况更新图注。

## 字体

原型标题使用 Ma Shan Zheng，版权归 The Ma Shan Zheng Project Authors 所有。字体附带 [SIL Open Font License 1.1](../assets/fonts/OFL.txt)，离线网页中也保留了许可全文。
