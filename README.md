# ![六国志](docs/project/banner.svg)

![战斗原型 v0.1.0 · 六国重构中 · JavaScript 与 Canvas · Node.js 22 或 24](docs/project/status.svg)

**《六国志》是一款以战前编军与布阵为核心的架空历史战棋。** 玩家用有限的军费选将、配兵、排阵。两军自动交锋后，玩家可以从战报回看决定胜负的那一步。

[世界观](docs/liuguozhi/yong.md) · [设计总纲](docs/design.md) · [兵书](docs/liuguozhi/army-book.pdf) · [开发](#开发者指南) · [美术](docs/liuguozhi/art.md) · [进度](#开发进度) · [资料](#资料中心)

## 项目概述

游戏与同名权谋战争小说同步创作。**小说决定这一仗能调来谁，玩家决定这些人怎么打。** 同一位将领，守关时只能带地方兵，立国后才有机会统率常备军。

优先适配手机竖屏，兼容桌面浏览器。以下两个入口均可下载 HTML 后离线打开。

| 离线网页下载 | 当前功能 |
| --- | --- |
| [六国编军](https://github.com/366606888a-ctrl/six-war/raw/refs/heads/main/docs/liuguozhi/muster.html) | 选时期，在 21 格内布阵并保存阵码。尚未接入战斗 |
| [战斗原型](https://github.com/366606888a-ctrl/six-war/raw/refs/heads/main/index.html) | 用原型兵表在 9 个指定位置布阵，自动交战并复盘 |

**当前任务**　统一兵书、编军页和战斗引擎对兵将、费用、阵位的定义。下一阶段让引擎按六国军表和玩家选定的阵位开战。

## 创作理念

- **少规则，多选择。** 同价换装要有取舍，同一国、同一军制也要容得下多种阵形。
- **六国皆为人族，各有完整军备。** 地理和政治影响治军。临津靠航运立国，军规「护航」鼓励相邻部队互保。
- **精锐有成军史。** 晋阳要等诸郡交马、工坊备甲、老兵带出新兵，才能组建具装槊骑。调高守关预算也不会提前解锁这支部队。

[六国精锐的来历](docs/liuguozhi/armies.md#精锐的来路) · [设计总纲与战例](docs/design.md)

<details>
<summary>设计借鉴 · 从历史群像到桌面战棋</summary>

| 参考 | 项目取舍 |
| --- | --- |
| 《三国志》系列 | 让人物经历和国力随历史演变 |
| 《三国演义》 | 用章回和群像呈现同一战役中的不同决断 |
| 《全面战争：战锤》三部曲 | 各国有完整军备，擅长的协同方式各异 |
| 《战锤 40,000》桌面战棋 | 将限分、军队规则、分遣编制和换装用于战前决策 |
| 自走棋类游戏 | 玩家排阵，两军自动交锋，战后复盘改阵 |

[查看各项设计在六国中的具体用法](docs/design.md#设计借鉴)

</details>

## 核心玩法

**选时期与国家 → 限分编军 → 部署阵形 → 自动交战 → 复盘改阵**

战场 **11 行 × 7 列**，每方占 **3 行 × 7 列**。六国规则允许 21 格自由部署，将领随队同格。守关暂用 1500 分，会战暂用 5000 分，预算可调，兵种按历史时期开放。

**试一阵**　打开六国编军，选「旧朝末年 · 守关」→「玄丘」。横幅上的八队兵正好用完 1500 分。点「载入换兵示例」，右后方的弓手换成标枪兵，军费降到 1485 分。右翼有了近距离破盾的手段，城头却少了一队弓手。

## 系统设计

下图展示目标玩法。虚线标出六国编军与战斗引擎之间尚待接通的部分。

```mermaid
flowchart TB
    A["小说战役 · 历史时期"] --> D["可选兵将"]
    B["国家 · 军规与军制"] --> D
    C["军费上限"] --> E["限分编军"]
    D --> E
    E --> F["21 格部署"]
    F -.-> G["自动交战"]
    G --> H["战报与回放"]
    H -->|改阵再战| E
    classDef source fill:#f5ebd6,stroke:#ae8745,color:#42321a
    classDef muster fill:#1b4945,stroke:#63978c,color:#ffffff
    classDef combat fill:#f6e5dc,stroke:#b8583a,color:#692b1e
    class A,B,C source
    class D,E,F muster
    class G,H combat
```

[军规、军制与武备](docs/design.md#军事体系) · [阵码与数据来源](docs/development.md#数据来源)

## 世界观与六国

大雍三百年筑**锁龙闸**驯大河、定鼎**雍京**，末年因**水、粮、路、言四「壅」（堵塞）**而衰。北口之外的集权强权**大朔**铁骑南下，直逼**锁龙关**。朝廷下旨毁闸断桥以自保，代价是下游**沿江四十七镇**。六道统帅不奉诏、不毁闸，正面挡住大朔铁骑——大雍中央集权根基一夜尽失，雍京沦为诏书不出宫门的空壳皇城。九年后六国并立，大朔磨刀待发，共守旧约将满，谁来接管这座锁龙关？

[![六国舆图。大河自西峡至锁龙关（锁龙闸），分出北渠、正流与南汊；大雍旧都雍京紧贴锁龙关正南，北岸为十阶镇与沿江四十七镇，晋阳与上京之间为通往大朔的北口。](docs/liuguozhi/atlas.svg)](docs/liuguozhi/yong.md)

| 六国领袖 | 政治主张 | 治军特色 |
| --- | --- | --- |
| 晋阳<br>[王岳](docs/liuguozhi/world.md#晋阳--王岳字景行推举天下共主) | 共推统帅 | **合击**<br>协同进攻 |
| 临津<br>[刘济](docs/liuguozhi/world.md#临津--刘济字通川立六国公市) | 共设公市 | **护航**<br>邻队互保 |
| 玄丘<br>[贾朔](docs/liuguozhi/world.md#玄丘--贾朔字子初让诸城自立盟约) | 诸城议盟 | **接旗**<br>后队接战 |
| 铎城<br>[于砺](docs/liuguozhi/world.md#铎城--于砺字克成把水陆命脉交给公匠) | 公匠管闸 | **凿甲**<br>穿甲减防 |
| 上京<br>[高衡](docs/liuguozhi/world.md#上京--高衡字允中重立能审国君的公廷) | 公廷审君 | **列阵**<br>盾弩同列 |
| 苍梧<br>[高骞](docs/liuguozhi/world.md#苍梧--高骞字子游给每个人一条离开的路) | 跨境择籍 | **藏锋**<br>伏兵待机 |

[大雍、大朔与锁龙关](docs/liuguozhi/yong.md) · [六主列传](docs/liuguozhi/leaders.md) · [二十四位将领（旧稿）](docs/liuguozhi/art.md#人物索引) · [六项守关任务](docs/liuguozhi/armies.md#旧朝末年--守关) · [十五段邦交与恩怨](docs/liuguozhi/world.md#六国往来)

## 项目架构

| 工作方向 | 从这里开始 |
| --- | --- |
| 系统策划 | [设计总纲](docs/design.md) → [分期军表](docs/liuguozhi/armies.md) → [会战兵书](docs/liuguozhi/army-book.pdf) |
| 小说与设定 | [世界观硬基准](docs/liuguozhi/yong.md) → [六主列传](docs/liuguozhi/leaders.md) → [创作纲领](docs/liuguozhi/README.md) → [世界设定（旧稿）](docs/liuguozhi/world.md) → [第一回（旧稿）](docs/liuguozhi/01.md) |
| 美术 | [人物、时代与军备依据](docs/liuguozhi/art.md) → [原型素材](assets/) |
| 程序与测试 | [源码](src/) → [构建脚本](scripts/build.mjs) → [测试](tests/) · [开发文档](docs/development.md) |

## 开发进度

| 模块 | 状态 | 可核对的成果 |
| --- | --- | --- |
| 战斗与回放 | 🟢 原型可运行 | [战斗推演](src/battle.js) · [回放校验](tests/test-battle.js) |
| 世界与人物 | 🟡 地基封板，六主列传草案完成 | [大雍、大朔与锁龙关](docs/liuguozhi/yong.md) · [六主列传](docs/liuguozhi/leaders.md) · [新版舆图](docs/liuguozhi/atlas.svg) · [旧版设定稿](docs/liuguozhi/world.md) |
| 历史小说 | 🟡 第一回试稿 | [正文与北门阵图](docs/liuguozhi/01.pdf) |
| 兵书与编军 | 🟡 可独立试排 | [两期军表](docs/liuguozhi/armies.md) · [编军页源码](docs/liuguozhi/muster.html) |
| 新版美术 | 🟡 独立创作 | [协作资料](docs/liuguozhi/art.md)，新版素材待整合 |
| 六国对战 | ⚪ 待开发 | [阵位、军规接入与平衡验证](docs/design.md#战斗接入验收) |
| 历史战役 | ⚪ 待规划 | [候选战事](docs/liuguozhi/world.md#北门以外还有三场仗)，尚无关卡判定 |

## 开发路线图

下列版本用于安排工作。当前代码版本为 [0.1.0](package.json)，后续里程碑均为计划。

| 版本 | 里程碑与完成标志 |
| --- | --- |
| v0.1 | **原型验证**　能编队、自动交战并复现战报 |
| **v0.2** | **六国重构（当前）**　统一人名、兵表、时期和部署规则 |
| v0.3 | **军事体系**　六国兵将、军制与 21 格阵形能进入战斗 |
| v0.4 | **美术整合**　新人物、兵种、战场与界面在手机上可辨识 |
| v0.5 | **对战验证**　多种阵容完成换边测试，关键战况可复盘 |
| v0.6 | **历史演进**　按小说战役限制兵源与军费，判定任务成败 |
| v1.0 | **正式版**　从选国编军到对战复盘，全程使用六国规则与美术 |

## 开发者指南

使用 **Node.js 22 或 24**，无需安装 npm 依赖。在仓库根目录运行原型测试。

```sh
npm test
```

修改 `src/` 或原型素材后运行 `npm run build`，再运行 `npm test`，将生成的 `index.html` 与源码一并提交。六国编军页独立维护，按[编军验证步骤](docs/development.md#验证六国编军)单独检查。

讨论规则改动时，请附上时期、国家、军费上限和阵码，说明这次改动给玩家增加了哪种选择，又让他付出什么代价。

## 资料中心

[世界观硬基准](docs/liuguozhi/yong.md) · [六主列传](docs/liuguozhi/leaders.md) · [新版六国舆图](docs/liuguozhi/atlas.svg) · [设计总纲](docs/design.md) · [创作资料目录](docs/liuguozhi/README.md) · [世界设定集 PDF](docs/liuguozhi/world.pdf) · [兵书 XLSX](https://github.com/366606888a-ctrl/six-war/raw/refs/heads/main/docs/liuguozhi/army-book.xlsx) · [第一回与演武 HTML](https://github.com/366606888a-ctrl/six-war/raw/refs/heads/main/docs/liuguozhi/01.html) · [小说与编军资料包 ZIP](https://github.com/366606888a-ctrl/six-war/raw/refs/heads/main/docs/liuguozhi/liuguozhi.zip)
