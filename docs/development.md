# 开发与验证

[返回《六国志》首页](../README.md) · [创作资料目录](liuguozhi/README.md)

以下命令维护仓库根目录的自动战斗原型。六国分期编军、随回演武和小说在 `docs/liuguozhi/` 下独立维护。修改原稿或军表后，记得核对相应的网页、PDF 与资料压缩包。

使用 Node.js 22 或 24，在仓库根目录运行以下命令。构建和规则测试只用 Node.js 内置模块，无需安装 npm 依赖。

```sh
npm run build
npm test
```

| 文件 | 修改内容 |
| --- | --- |
| [src/roster.js](../src/roster.js) | 兵将名册、基础属性、转职、装备、技能、分数与预设阵容 |
| [src/battle.js](../src/battle.js) | 寻路、克制、伤害、天赋、胜负和回放数据 |
| [src/pieces.js](../src/pieces.js) · [src/map.js](../src/map.js) | Canvas 棋子、战场、选取和战斗特效 |
| [src/game.html](../src/game.html) · [src/ui.js](../src/ui.js) | 竖屏布局、编队、回放、战报、战帖与本地保存 |
| [assets](../assets) | 原型人物立绘、关隘背景和书法字体 |
| [scripts/build.mjs](../scripts/build.mjs) | 把上述源码和素材打包为根目录的单文件网页 |
| [tests](../tests) | 单位定制与计分、技能施放、预设对阵、重播和交换阵营校验 |

修改源码或素材后重新构建，一并提交 `index.html`。测试会先检查它与源码是否一致。调整规则时留意 `TL1-` 的兼容性，阵营、单位、选项的顺序都影响旧战帖。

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
