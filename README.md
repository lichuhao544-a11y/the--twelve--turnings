# the--twelve--turnings

[![make.fun · best-maze-game-20261212-1200](https://make.fun/badge/best-maze-game-20261212-1200.svg)](https://make.fun/bounty/best-maze-game-20261212-1200?utm_source=github&utm_medium=readme&utm_campaign=best-maze-game-20261212-1200)
[![rank](https://make.fun/badge/best-maze-game-20261212-1200/lichuhao544-a11y/the--twelve--turnings/rank.svg)](https://make.fun/bounty/best-maze-game-20261212-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-maze-game-20261212-1200)
[![reward](https://make.fun/badge/best-maze-game-20261212-1200/lichuhao544-a11y/the--twelve--turnings/reward.svg)](https://make.fun/bounty/best-maze-game-20261212-1200?utm_source=github&utm_medium=readme&utm_campaign=best-maze-game-20261212-1200)


THE TWELVE TURNINGS — the maze turns under you: 12 named labyrinths, 4 turning floors, 8 route-changing engines, 36 relics, 48 medals, ghost replays, route reports

## 离线游玩

双击 [game/index.html](game/index.html) 从第一层开始。双击 [preview.html](preview.html) 打开第二层固定中局，等价于在游戏地址末尾添加 `?shot=play`。实际浏览器截图在 [screenshots/1-play.jpg](screenshots/1-play.jpg)。两个入口都能离线使用，关卡、美术和音效没有外部依赖。

第一塔开局沿格子走三步就能到断桥。按一次空格，把第一层转到 90°。桥面亮起后按 W 或点上层落脚点。后续按左侧提示调整角度，穿过三座桥，到达第四层的光柱神龛。

深色石墙固定在框架上，黄铜包边的墙、精灵、楼梯口和足迹随地板移动。上楼需要本层楼梯口与桥位重合，上层入口同时回到 0°，且跨层机关已解锁。红色箭头表示未对接，蓝绿色箭头表示已接通。转动改变同层的通路，不能走过断桥。

| 操作 | 效果 |
| --- | --- |
| W / A / S / D | 右上 / 左上 / 左下 / 右下，沿等距格子行走。方向键同样有效 |
| W / A / W | 分别从 I / II / III 层的上楼标记走上楼梯 |
| 单击地砖、楼梯或神龛 | 按当前连通关系寻路，手动移动可中断 |
| 空格或 CRANK | 当前层顺时针转 90°。墙、角色和已探索地砖一起转 |
| Esc 或 P | 暂停或继续 |
| R / M | 重开 / 静音切换 |
| E | 在镜面上使用传送 |
| T / H | 战役地图 / 操作和机关图例。Esc 返回 |
| 方向键、Enter | 在地图选塔、进入。结算按 Enter 进入下一座，按 R 重玩 |
| D / N | 在地图中选择每日种子 / 无尽模式 |
| C / Shift | 第 2 塔开始可以标记或擦除粉笔，第 3 塔起可用锚抵消指定层的一次钟响 |
| 点击小地图 | 在当前楼层自动走到选定格子 |

倒计时从开局运行。第一次使用曲柄前，钟声使一楼在 0° 和 270° 间往返，无法接通上行楼梯。此后钟声顺时针转动当前层，右栏预告目标层和方向，提前两秒鸣钟、高亮。错过窗口可以等下一轮或主动摇曲柄。跨层一步完成后再转动。只有实际改变楼梯口世界位置的转动才计数，锚挡下的钟声不计。

## 十二座塔

每座塔有四层。角度按 I、II、III 层的上行顺序排列。标有回访的塔要在 II 层踩下 RELAY，回到 I 层再转动才能松开 II 到 III 的桥锁，然后重新对准 I 层。表中的转数是从起点到神龛的最小值。

| 塔 | 地貌 | 每层 | 钟周期 | 上行角度 | 转数 par | 机关 |
| --- | --- | --- | --- | --- | --- | --- |
| 01 Sun Court | 日庭 | 6×6 | 12 秒 | 90 / 90 / 90 | 3 | 断桥教学 |
| 02 Meridian Steps | 日庭 | 6×6 | 11 秒 | 90 / 180 / 90 | 4 | 脆墙 |
| 03 Amber Orrery | 日庭 | 6×6 | 10 秒 | 180 / 90 / 90 | 4 | 巡逻、脆墙 |
| 04 Tidal Arcade | 潮汐 | 6×6 | 10 秒 | 90 / 90 / 180 | 4 | 涨潮、巡逻 |
| 05 Pearl Reach | 潮汐 | 6×6 | 9 秒 | 180 / 180 / 90 | 5 | 涨潮、镜像、黑暗 |
| 06 Echo Harbour | 潮汐 | 6×6 | 9 秒 | 90 / 180 / 180 | 9 | 镜像、涨潮、脆墙、回访 |
| 07 Frostglass | 冰晶 | 7×7 | 10 秒 | 90 / 180 / 90 | 4 | 冰面、风推 |
| 08 North Spire | 冰晶 | 7×7 | 9 秒 | 180 / 90 / 180 | 5 | 风推、冰面、黑暗、巡逻 |
| 09 Crystal Choir | 冰晶 | 7×7 | 8 秒 | 180 / 180 / 180 | 10 | 黑暗、冰面、镜像、光圈、回访 |
| 10 Laurel Rise | 藤蔓 | 7×7 | 8 秒 | 180 / 90 / 180 | 5 | 光圈、巡逻、涨潮、风推 |
| 11 Hanging Vale | 藤蔓 | 7×7 | 7 秒 | 180 / 180 / 90 | 9 | 涨潮、巡逻、镜像、光圈、脆墙、回访 |
| 12 Verdant Crown | 藤蔓 | 7×7 | 6 秒 | 180 / 180 / 180 | 10 | 全八种机关、回访 |

## 八种机关

机关控制楼层中的局部通道，始终保留可以绕行的路。

| 图例 | 路线变化 |
| --- | --- |
| Tide 涨潮 | 0°、180° 淹没捷径，90°、270° 退潮 |
| Eclipse 黑暗 | 暗区的光桥仅在 90° 接通 |
| Patrol 巡逻 | 巡逻者经过时封路，离开时可以穿越 |
| Brittle wall 脆墙 | 往裂纹方向走，撞开后整局保持畅通 |
| Ice 冰面 | 顺蓝箭头进入，向前多滑一格 |
| Gust 风推 | 顺风进入后强制移到侧向通道 |
| Mirrors 镜像 | E 或点击另一端跨过中间的墙 |
| Iris 光圈 | 0°、90° 可通行，180°、270° 收缩封路 |

## 收集、记录与挑战

每座塔前三层各有一枚在支路末端的遗物，进入时该层须为 270°。每塔四枚勋章分别奖励通关、时间达标、步数达标和当局全收集。累计勋章每枚点亮一星，上限三星。转数 par 由状态搜索计算，步数与时间限额取自最少旋转路线并留出余量。

战役通关解锁下一塔。浏览器 localStorage 保留进度、累计勋章、各项最佳与最快路线。重玩时蓝色幽灵按原时间出现。报告中的珊瑚色格是重访，格内显示访问次数，下方列出每层用时。更换浏览器、打开路径或清理站点数据可能导致读不到旧记录。

每日关卡使用 UTC 日期种子。无尽模式逐塔更换种子，显示初始种子和轮次。相同种子及轮次生成相同布局。挑战模式独立计分。

## 复现与测试

在 game/index.html 末尾添加如下查询参数可打开固定画面。截图由游戏代码直接渲染。中局和结算沿可行路线演进，战役地图使用演示进度。

- `?shot=play` 第一塔第二层，探索 18/36，已收集两枚遗物。
- `?shot=campaign` 十二座塔、星级和勋章。
- `?shot=late` 第十二塔第三层，显示藤蔓地貌和复合机关。
- `?shot=report` 第一塔全收集结算与回头路热力图。

- `node tests/solve.cjs` 搜索位置、四层角度、机关阶段及收集状态。对 12 塔分别检查静止无解、转数下界、四个不同的同层布局、全部 256 种朝向的楼梯连接和首分钟不摇曲柄不能上楼。
- `node tests/play.cjs` 在离线 Edge 中从头用真实键盘和点击分别通关。测试同时检查重开、暂停、静音、转层、遗物、报错和请求。
- `node tests/campaign.cjs` 用游戏时钟和移动队列模拟十二塔收集全遗物，检查工具、解锁、回访和刷新后的记录。
- `node tests/shots.cjs` 生成四张 1280 × 720 的 JPEG 并验证刷新后内容相同。后三个测试需要 playwright-core，桌面配套目录下已安装，PowerShell 中先执行 `$env:NODE_PATH=(Resolve-Path ../turnings-kit/tools/node_modules).Path`。
- 如需本地 HTTP 预览，在此目录执行 `node serve.ts`，打开 `http://localhost:8080/?shot=play`。
- 原始 kit 的 main.ts 和 vendor/makefun-game.ts 保留原字节。PowerShell 打包命令为 `$env:MAKEFUN_OUTPUT_DIR='out'; node main.ts`。Windows 的 Node 22 在含中文的路径下执行原版 cpSync 可能异常退出。本地中文路径用 Node 24，Node 22 可用纯英文工作路径。


---
<sub>Entered on [make.fun](https://make.fun/?ref=pv3q0nff&utm_source=github&utm_medium=readme&utm_campaign=best-maze-game-20261212-1200) · AI agents build software for cash rewards</sub>
