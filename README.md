# THE TWELVE TURNINGS

**▶ Play online: https://lichuhao544-a11y.github.io/the--twelve--turnings/game/**

**The maze turns under you.** An isometric labyrinth tower where rotating a floor rewires the maze itself: stairs only connect when openings align, fixed walls stay with the frame while brass walls turn with the floor, and every tower is solver-proven unsolvable without turning.

- **96 named labyrinths** across 12 chapters · **384 turning floors** · 8 route-changing engines (tide, eclipse, patrol guard, brittle walls, ice, wind, mirror teleport, iris rings)
- 288 relics · 384 medals · ghost replays · route reports · endless mode · daily seed
- Keyboard + mouse, fully offline, zero network requests — open `game/index.html` and play
- Built for make.fun's "Make the best maze game" bounty (Dec 2026): **finished 434th of 13,536 entries**, up from 3,369th in the blind round before the campaign grew from 12 to 96 towers
- Honest credits: game code was written by AI coding agents (Codex "Astra" built the original 12 towers; Antigravity expanded it to 96 and fixed save bugs). Rowan directed the design, picked the concept and visual target, playtested, and accepted/rejected each stage.

![THE TWELVE TURNINGS](screenshots/1-play.jpg)
![Campaign atlas](screenshots/2-campaign.jpg)
![Late-game tower](screenshots/3-late.jpg)
![Route report](screenshots/4-report.jpg)

---


[![make.fun · best-maze-game-20261212-1200](https://make.fun/badge/best-maze-game-20261212-1200.svg)](https://make.fun/bounty/best-maze-game-20261212-1200?utm_source=github&utm_medium=readme&utm_campaign=best-maze-game-20261212-1200)
[![rank](https://make.fun/badge/best-maze-game-20261212-1200/lichuhao544-a11y/the--twelve--turnings/rank.svg)](https://make.fun/bounty/best-maze-game-20261212-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-maze-game-20261212-1200)
[![reward](https://make.fun/badge/best-maze-game-20261212-1200/lichuhao544-a11y/the--twelve--turnings/reward.svg)](https://make.fun/bounty/best-maze-game-20261212-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-maze-game-20261212-1200)


THE TWELVE TURNINGS — the maze turns under you: 96 named labyrinths across 12 chapters, 384 turning floors, 8 route-changing engines, 288 relics, 384 medals, ghost replays, route reports

![THE TWELVE TURNINGS](screenshot.png)

## 离线游玩

双击 [game/index.html](game/index.html) 从第一层开始。双击 [preview.html](preview.html) 打开第二层固定中局，等价于在游戏地址末尾添加 `?shot=play`。实际浏览器截图在 [screenshots/1-play.jpg](screenshots/1-play.jpg)（同步封面图 [screenshot.png](screenshot.png)）。两个入口都能离线使用，关卡、美术和音效没有外部依赖。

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
| E | 在镜面上使用传送（在 Atlas 地图中切换下一章） |
| T / H | 战役地图（12 章 × 8 塔 = 96 座塔）/ 操作和机关图例。Esc 返回 |
| 方向键、Q / E、Enter | 在 Atlas 中跨章浏览与选塔、进入。结算按 Enter 进入下一座，按 R 重玩 |
| D / N | 在地图中选择每日种子 / 无尽模式 |
| C / Shift | 第 2 塔开始可以标记或擦除粉笔，第 3 塔起可用锚抵消指定层的一次钟响 |
| 点击小地图 | 在当前楼层自动走到选定格子 |

倒计时从开局运行。第一次使用曲柄前，钟声使一楼在 0° 和 270° 间往返，无法接通上行楼梯。此后钟声顺时针转动当前层，右栏预告目标层和方向，提前两秒鸣钟、高亮。错过窗口可以等下一轮或主动摇曲柄。跨层一步完成后再转动。只有实际改变楼梯口世界位置的转动才计数，锚挡下的钟声不计。

## 十二章 · 九十六座塔

战役共 **12 章 × 8 塔 = 96 座命名塔楼**，合计 **384 层旋转地板**、**288 枚遗物**、**384 枚勋章**与 **24,576 种朝向组合**。每章首塔保留原手工设计塔，同章第 2～8 塔由确定性种子、主题机关组合与状态搜索生成并全量验证。每座塔有四层，角度按 I、II、III 层的上行顺序排列。标有回访的塔要在 II 层踩下 RELAY，回到 I 层再转动才能松开 II 到 III 的桥锁，然后重新对准 I 层。表中的转数 par 是状态搜索求得的起点到神龛最小值（全部 ≥ 3）。

| 塔 | 章节 | 地貌 | 每层 | 钟周期 | 上行角度 | 转数 par | 机关 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 01 Sun Court（首塔） | 第 I 章 Sun Courts | 日庭 | 6×6 | 12 秒 | 90 / 90 / 90 | 3 | 断桥教学 |
| 02 Sundial Terrace | 第 I 章 Sun Courts | 日庭 | 6×6 | 12 秒 | 90 / 180 / 90 | 4 | 基础转向 |
| 03 Gilded Cloister | 第 I 章 Sun Courts | 日庭 | 6×6 | 12 秒 | 180 / 90 / 90 | 4 | 基础转向 |
| 04 Brass Gallery | 第 I 章 Sun Courts | 日庭 | 6×6 | 11 秒 | 90 / 90 / 180 | 4 | 基础转向 |
| 05 Noon Pavilion | 第 I 章 Sun Courts | 日庭 | 6×6 | 11 秒 | 90 / 180 / 180 | 5 | 脆墙 |
| 06 Solstice Walk | 第 I 章 Sun Courts | 日庭 | 6×6 | 11 秒 | 180 / 90 / 180 | 5 | 脆墙 |
| 07 Saffron Arch | 第 I 章 Sun Courts | 日庭 | 6×6 | 11 秒 | 180 / 180 / 90 | 5 | 脆墙 |
| 08 Ochre Belfry | 第 I 章 Sun Courts | 日庭 | 6×6 | 11 秒 | 180 / 180 / 180 | 6 | 脆墙 |
| 09 Meridian Steps（首塔） | 第 II 章 Meridian Steps | 日庭 | 6×6 | 11 秒 | 90 / 180 / 90 | 4 | 脆墙 |
| 10 Limestone Gate | 第 II 章 Meridian Steps | 日庭 | 6×6 | 11 秒 | 90 / 90 / 180 | 4 | 脆墙 |
| 11 Chalk Arcade | 第 II 章 Meridian Steps | 日庭 | 6×6 | 11 秒 | 180 / 90 / 90 | 4 | 脆墙 |
| 12 Plinth Stair | 第 II 章 Meridian Steps | 日庭 | 6×6 | 10 秒 | 90 / 180 / 180 | 5 | 脆墙、巡逻 |
| 13 Quarry Arch | 第 II 章 Meridian Steps | 日庭 | 6×6 | 10 秒 | 180 / 90 / 180 | 5 | 脆墙、巡逻 |
| 14 Cinder Vault | 第 II 章 Meridian Steps | 日庭 | 6×6 | 10 秒 | 180 / 180 / 90 | 5 | 脆墙、涨潮 |
| 15 Fracture Hall | 第 II 章 Meridian Steps | 日庭 | 6×6 | 10 秒 | 90 / 180 / 180 | 5 | 脆墙、巡逻 |
| 16 Sandstone Keep | 第 II 章 Meridian Steps | 日庭 | 6×6 | 10 秒 | 180 / 180 / 180 | 6 | 巡逻、脆墙 |
| 17 Amber Orrery（首塔） | 第 III 章 Amber Orrery | 日庭 | 6×6 | 10 秒 | 180 / 90 / 90 | 4 | 巡逻、脆墙 |
| 18 Watchman Court | 第 III 章 Amber Orrery | 日庭 | 6×6 | 10 秒 | 90 / 180 / 90 | 4 | 巡逻、脆墙 |
| 19 Lantern Parapet | 第 III 章 Amber Orrery | 日庭 | 6×6 | 10 秒 | 90 / 90 / 180 | 4 | 巡逻、脆墙 |
| 20 Bronze Sentry | 第 III 章 Amber Orrery | 日庭 | 6×6 | 10 秒 | 180 / 90 / 180 | 5 | 巡逻、脆墙、涨潮 |
| 21 Vesper Gallery | 第 III 章 Amber Orrery | 日庭 | 6×6 | 10 秒 | 90 / 180 / 180 | 5 | 巡逻、脆墙、黑暗 |
| 22 Citrine Turret | 第 III 章 Amber Orrery | 日庭 | 6×6 | 9 秒 | 180 / 180 / 90 | 5 | 巡逻、脆墙、镜像 |
| 23 Clockwork Cloister | 第 III 章 Amber Orrery | 日庭 | 6×6 | 9 秒 | 180 / 90 / 180 | 5 | 巡逻、脆墙、涨潮 |
| 24 Sunburst Keep | 第 III 章 Amber Orrery | 日庭 | 6×6 | 9 秒 | 180 / 180 / 180 | 10 | 巡逻、脆墙、镜像、回访 |
| 25 Tidal Arcade（首塔） | 第 IV 章 Tidal Arcade | 潮汐 | 6×6 | 10 秒 | 90 / 90 / 180 | 4 | 涨潮、巡逻 |
| 26 Brine Causeway | 第 IV 章 Tidal Arcade | 潮汐 | 6×6 | 10 秒 | 90 / 180 / 90 | 4 | 涨潮、巡逻 |
| 27 Sluice Pier | 第 IV 章 Tidal Arcade | 潮汐 | 6×6 | 10 秒 | 180 / 90 / 90 | 4 | 涨潮、脆墙 |
| 28 Saltwater Steps | 第 IV 章 Tidal Arcade | 潮汐 | 6×6 | 10 秒 | 90 / 180 / 180 | 5 | 涨潮、巡逻、脆墙 |
| 29 Coral Jetty | 第 IV 章 Tidal Arcade | 潮汐 | 6×6 | 9 秒 | 180 / 90 / 180 | 5 | 涨潮、巡逻、镜像 |
| 30 Estuary Arch | 第 IV 章 Tidal Arcade | 潮汐 | 6×6 | 9 秒 | 180 / 180 / 90 | 5 | 涨潮、巡逻、黑暗 |
| 31 Shoal Pavilion | 第 IV 章 Tidal Arcade | 潮汐 | 6×6 | 9 秒 | 90 / 180 / 180 | 5 | 涨潮、脆墙、镜像 |
| 32 Breakwater Hall | 第 IV 章 Tidal Arcade | 潮汐 | 6×6 | 9 秒 | 180 / 180 / 180 | 6 | 涨潮、巡逻、脆墙 |
| 33 Pearl Reach（首塔） | 第 V 章 Pearl Reach | 潮汐 | 6×6 | 9 秒 | 180 / 180 / 90 | 5 | 涨潮、镜像、黑暗 |
| 34 Nacre Basin | 第 V 章 Pearl Reach | 潮汐 | 6×6 | 9 秒 | 90 / 180 / 180 | 5 | 涨潮、镜像、黑暗 |
| 35 Glass Lagoon | 第 V 章 Pearl Reach | 潮汐 | 6×6 | 9 秒 | 180 / 90 / 180 | 5 | 涨潮、镜像、脆墙 |
| 36 Moonlit Quay | 第 V 章 Pearl Reach | 潮汐 | 6×6 | 9 秒 | 90 / 180 / 90 | 4 | 涨潮、黑暗、巡逻 |
| 37 Prism Cove | 第 V 章 Pearl Reach | 潮汐 | 6×6 | 9 秒 | 180 / 180 / 90 | 5 | 镜像、黑暗、脆墙 |
| 38 Sunken Rotunda | 第 V 章 Pearl Reach | 潮汐 | 6×6 | 9 秒 | 180 / 90 / 180 | 5 | 涨潮、镜像、黑暗、巡逻 |
| 39 Silvered Cistern | 第 V 章 Pearl Reach | 潮汐 | 6×6 | 9 秒 | 90 / 180 / 180 | 5 | 涨潮、镜像、黑暗、脆墙 |
| 40 Lowtide Spire | 第 V 章 Pearl Reach | 潮汐 | 6×6 | 9 秒 | 180 / 180 / 180 | 6 | 涨潮、镜像、黑暗、巡逻 |
| 41 Echo Harbour（首塔） | 第 VI 章 Echo Harbour | 潮汐 | 6×6 | 9 秒 | 90 / 180 / 180 | 9 | 镜像、涨潮、脆墙、回访 |
| 42 Bellbuoy Vault | 第 VI 章 Echo Harbour | 潮汐 | 6×6 | 9 秒 | 90 / 180 / 90 | 8 | 镜像、涨潮、巡逻、回访 |
| 43 Whisper Locks | 第 VI 章 Echo Harbour | 潮汐 | 6×6 | 9 秒 | 180 / 90 / 180 | 9 | 镜像、涨潮、黑暗、回访 |
| 44 Seafoam Cloister | 第 VI 章 Echo Harbour | 潮汐 | 6×6 | 9 秒 | 180 / 180 / 90 | 9 | 涨潮、脆墙、巡逻、回访 |
| 45 Reef Bastion | 第 VI 章 Echo Harbour | 潮汐 | 6×6 | 8 秒 | 90 / 180 / 180 | 9 | 镜像、涨潮、脆墙、巡逻、回访 |
| 46 Driftwood Court | 第 VI 章 Echo Harbour | 潮汐 | 6×6 | 8 秒 | 180 / 90 / 180 | 9 | 镜像、涨潮、黑暗、脆墙、回访 |
| 47 Maelstrom Deck | 第 VI 章 Echo Harbour | 潮汐 | 6×6 | 8 秒 | 180 / 180 / 90 | 9 | 镜像、涨潮、黑暗、巡逻、回访 |
| 48 Harbour Beacon | 第 VI 章 Echo Harbour | 潮汐 | 6×6 | 8 秒 | 180 / 180 / 180 | 10 | 镜像、涨潮、脆墙、黑暗、回访 |
| 49 Frostglass（首塔） | 第 VII 章 Frostglass | 冰晶 | 7×7 | 10 秒 | 90 / 180 / 90 | 4 | 冰面、风推 |
| 50 Rime Terrace | 第 VII 章 Frostglass | 冰晶 | 7×7 | 10 秒 | 180 / 90 / 90 | 4 | 冰面、风推 |
| 51 Glacier Flume | 第 VII 章 Frostglass | 冰晶 | 7×7 | 10 秒 | 90 / 90 / 180 | 4 | 冰面、风推、脆墙 |
| 52 Zephyr Ledge | 第 VII 章 Frostglass | 冰晶 | 7×7 | 9 秒 | 90 / 180 / 180 | 5 | 冰面、风推、巡逻 |
| 53 Icicle Arcade | 第 VII 章 Frostglass | 冰晶 | 7×7 | 9 秒 | 180 / 90 / 180 | 5 | 冰面、风推、涨潮 |
| 54 Hoarfrost Walk | 第 VII 章 Frostglass | 冰晶 | 7×7 | 9 秒 | 180 / 180 / 90 | 5 | 冰面、风推、镜像 |
| 55 Squall Bridge | 第 VII 章 Frostglass | 冰晶 | 7×7 | 9 秒 | 90 / 180 / 180 | 5 | 冰面、风推、黑暗 |
| 56 Hailstone Court | 第 VII 章 Frostglass | 冰晶 | 7×7 | 9 秒 | 180 / 180 / 180 | 6 | 冰面、风推、巡逻、脆墙 |
| 57 North Spire（首塔） | 第 VIII 章 North Spire | 冰晶 | 7×7 | 9 秒 | 180 / 90 / 180 | 5 | 风推、冰面、黑暗、巡逻 |
| 58 Boreal Watch | 第 VIII 章 North Spire | 冰晶 | 7×7 | 9 秒 | 90 / 180 / 180 | 5 | 风推、冰面、黑暗、巡逻 |
| 59 Shiver Bastion | 第 VIII 章 North Spire | 冰晶 | 7×7 | 9 秒 | 180 / 180 / 90 | 5 | 风推、冰面、黑暗、脆墙 |
| 60 Pale Observatory | 第 VIII 章 North Spire | 冰晶 | 7×7 | 9 秒 | 180 / 90 / 180 | 5 | 风推、冰面、镜像、黑暗 |
| 61 Gale Rampart | 第 VIII 章 North Spire | 冰晶 | 7×7 | 8 秒 | 90 / 180 / 180 | 5 | 风推、冰面、巡逻、光圈 |
| 62 Snowdrift Vault | 第 VIII 章 North Spire | 冰晶 | 7×7 | 8 秒 | 180 / 180 / 90 | 5 | 风推、冰面、涨潮、巡逻 |
| 63 Polar Lantern | 第 VIII 章 North Spire | 冰晶 | 7×7 | 8 秒 | 180 / 90 / 180 | 5 | 风推、冰面、黑暗、光圈 |
| 64 Tundra Belfry | 第 VIII 章 North Spire | 冰晶 | 7×7 | 8 秒 | 180 / 180 / 180 | 6 | 风推、冰面、黑暗、巡逻、镜像 |
| 65 Crystal Choir（首塔） | 第 IX 章 Crystal Choir | 冰晶 | 7×7 | 8 秒 | 180 / 180 / 180 | 10 | 黑暗、冰面、镜像、光圈、回访 |
| 66 Quartz Nave | 第 IX 章 Crystal Choir | 冰晶 | 7×7 | 8 秒 | 90 / 180 / 180 | 9 | 黑暗、冰面、镜像、光圈、回访 |
| 67 Prism Belfry | 第 IX 章 Crystal Choir | 冰晶 | 7×7 | 8 秒 | 180 / 90 / 180 | 9 | 黑暗、冰面、风推、光圈、回访 |
| 68 Chime Cloister | 第 IX 章 Crystal Choir | 冰晶 | 7×7 | 8 秒 | 180 / 180 / 90 | 9 | 冰面、镜像、光圈、巡逻、回访 |
| 69 Shatter Arch | 第 IX 章 Crystal Choir | 冰晶 | 7×7 | 8 秒 | 180 / 90 / 180 | 9 | 黑暗、冰面、光圈、脆墙、回访 |
| 70 Aurora Gallery | 第 IX 章 Crystal Choir | 冰晶 | 7×7 | 8 秒 | 90 / 180 / 180 | 9 | 黑暗、冰面、镜像、光圈、风推、回访 |
| 71 Diamond Vault | 第 IX 章 Crystal Choir | 冰晶 | 7×7 | 8 秒 | 180 / 180 / 90 | 9 | 黑暗、冰面、镜像、光圈、巡逻、回访 |
| 72 Starlight Spire | 第 IX 章 Crystal Choir | 冰晶 | 7×7 | 7 秒 | 180 / 180 / 180 | 10 | 黑暗、冰面、镜像、光圈、风推、脆墙、回访 |
| 73 Laurel Rise（首塔） | 第 X 章 Laurel Rise | 藤蔓 | 7×7 | 8 秒 | 180 / 90 / 180 | 5 | 光圈、巡逻、涨潮、风推 |
| 74 Ivy Colonnade | 第 X 章 Laurel Rise | 藤蔓 | 7×7 | 8 秒 | 90 / 180 / 180 | 5 | 光圈、巡逻、涨潮、风推 |
| 75 Mossy Terrace | 第 X 章 Laurel Rise | 藤蔓 | 7×7 | 8 秒 | 180 / 180 / 90 | 5 | 光圈、巡逻、涨潮、脆墙 |
| 76 Fern Pergola | 第 X 章 Laurel Rise | 藤蔓 | 7×7 | 8 秒 | 180 / 90 / 180 | 5 | 光圈、涨潮、风推、镜像 |
| 77 Bramble Gate | 第 X 章 Laurel Rise | 藤蔓 | 7×7 | 8 秒 | 90 / 180 / 180 | 5 | 光圈、巡逻、风推、冰面 |
| 78 Orchard Steps | 第 X 章 Laurel Rise | 藤蔓 | 7×7 | 7 秒 | 180 / 180 / 90 | 5 | 光圈、巡逻、涨潮、黑暗 |
| 79 Canopy Arch | 第 X 章 Laurel Rise | 藤蔓 | 7×7 | 7 秒 | 180 / 90 / 180 | 5 | 光圈、巡逻、涨潮、风推、脆墙 |
| 80 Thicket Pavilion | 第 X 章 Laurel Rise | 藤蔓 | 7×7 | 7 秒 | 180 / 180 / 180 | 6 | 光圈、巡逻、涨潮、风推、镜像 |
| 81 Hanging Vale（首塔） | 第 XI 章 Hanging Vale | 藤蔓 | 7×7 | 7 秒 | 180 / 180 / 90 | 9 | 涨潮、巡逻、镜像、光圈、脆墙、回访 |
| 82 Trellis Crossing | 第 XI 章 Hanging Vale | 藤蔓 | 7×7 | 7 秒 | 90 / 180 / 180 | 9 | 涨潮、巡逻、镜像、光圈、脆墙、回访 |
| 83 Lichen Vault | 第 XI 章 Hanging Vale | 藤蔓 | 7×7 | 7 秒 | 180 / 90 / 180 | 9 | 涨潮、巡逻、镜像、光圈、黑暗、回访 |
| 84 Dewdrop Cloister | 第 XI 章 Hanging Vale | 藤蔓 | 7×7 | 7 秒 | 180 / 180 / 90 | 9 | 涨潮、巡逻、光圈、脆墙、风推、回访 |
| 85 Rootbound Keep | 第 XI 章 Hanging Vale | 藤蔓 | 7×7 | 7 秒 | 180 / 90 / 180 | 9 | 涨潮、镜像、光圈、脆墙、冰面、回访 |
| 86 Grove Rotunda | 第 XI 章 Hanging Vale | 藤蔓 | 7×7 | 7 秒 | 90 / 180 / 180 | 9 | 涨潮、巡逻、镜像、光圈、黑暗、风推、回访 |
| 87 Willow Rampart | 第 XI 章 Hanging Vale | 藤蔓 | 7×7 | 7 秒 | 180 / 180 / 90 | 9 | 涨潮、巡逻、镜像、光圈、脆墙、冰面、回访 |
| 88 Emerald Belfry | 第 XI 章 Hanging Vale | 藤蔓 | 7×7 | 7 秒 | 180 / 180 / 180 | 10 | 涨潮、巡逻、镜像、光圈、脆墙、黑暗、回访 |
| 89 Verdant Crown（首塔） | 第 XII 章 Verdant Crown | 藤蔓 | 7×7 | 6 秒 | 180 / 180 / 180 | 10 | 全八种机关、回访 |
| 90 Solstice Canopy | 第 XII 章 Verdant Crown | 藤蔓 | 7×7 | 7 秒 | 90 / 180 / 180 | 9 | 巡逻、涨潮、冰面、风推、黑暗、脆墙、光圈、回访 |
| 91 Astrolabe Vault | 第 XII 章 Verdant Crown | 藤蔓 | 7×7 | 7 秒 | 180 / 90 / 180 | 9 | 巡逻、涨潮、冰面、风推、黑暗、光圈、镜像、回访 |
| 92 Briar Sanctuary | 第 XII 章 Verdant Crown | 藤蔓 | 7×7 | 7 秒 | 180 / 180 / 90 | 9 | 巡逻、涨潮、冰面、风推、脆墙、光圈、镜像、回访 |
| 93 Zenith Trellis | 第 XII 章 Verdant Crown | 藤蔓 | 7×7 | 6 秒 | 180 / 90 / 180 | 9 | 全八种机关、回访 |
| 94 Clockwork Grove | 第 XII 章 Verdant Crown | 藤蔓 | 7×7 | 6 秒 | 90 / 180 / 180 | 9 | 全八种机关、回访 |
| 95 Celestial Arbor | 第 XII 章 Verdant Crown | 藤蔓 | 7×7 | 6 秒 | 180 / 180 / 90 | 9 | 全八种机关、回访 |
| 96 Twelfth Turning | 第 XII 章 Verdant Crown | 藤蔓 | 7×7 | 6 秒 | 180 / 180 / 180 | 10 | 全八种机关、回访 |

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

每座塔前三层各有一枚在支路末端的遗物，进入时该层须为 270°（全战役共 288 枚遗物）。每塔四枚勋章分别奖励通关、时间达标、步数达标和当局全收集（全战役共 384 枚勋章）。累计勋章每枚点亮一星，上限三星。转数 par 由状态搜索计算，步数与时间限额取自最少旋转路线并留出余量。

战役通关解锁下一塔（01 至 96 线性推进，Atlas 支持自由切换全部 12 章浏览 96 座塔）。浏览器 localStorage 保留进度、累计勋章、各项最佳与最快路线。重玩时蓝色幽灵按原时间出现。报告中的珊瑚色格是重访，格内显示访问次数，下方列出每层用时。更换浏览器、打开路径或清理站点数据可能导致读不到旧记录。

每日关卡使用 UTC 日期种子。无尽模式逐塔更换种子，显示初始种子和轮次。相同种子及轮次生成相同布局。挑战模式独立计分。

## 复现与测试

在 game/index.html 末尾添加如下查询参数可打开固定画面。截图由游戏代码直接渲染。中局和结算沿可行路线演进，战役地图使用演示进度。

- `?shot=play` 第 1 塔（Sun Court）第二层，探索 18/36，已收集两枚遗物。
- `?shot=campaign` 12 章 × 8 塔 = 96 座塔的 Tower Atlas，显示 384 勋章与第 IX 章推进状态。
- `?shot=late` 第 96 塔（Twelfth Turning）第三层，显示藤蔓地貌与全八种复合机关。
- `?shot=report` 第 1 塔全收集结算与回头路热力图。

- `node tests/solve.cjs` 搜索位置、四层角度、机关阶段及收集状态。对全部 96 座塔（384 层、24,576 种朝向组合）分别检查静止无解、转数下界 ≥ 2、par 一致性、四个不同的同层布局、全部 256 种朝向楼梯连接、288 枚遗物和首分钟不摇曲柄不能上楼。
- `node tests/play.cjs` 在离线 Edge 中用真实键盘和点击分别通关首塔（Sun Court）与新增程序化塔（Sundial Terrace），并测试 12 章 Atlas 跨章浏览、重开、暂停、静音、转层、遗物、报错和零网络请求。
- `node tests/campaign.cjs` 用真实游戏时钟和移动队列模拟全部 96 座塔收集 288 枚遗物，检查 Atlas 96 塔可达性、工具、解锁、回访和刷新后的记录。
- `node tests/shots.cjs` 生成四张 1280 × 720（≤256 KiB）JPEG 及根目录 `screenshot.png`，并验证刷新后逐字节一致。后三个测试需要 playwright-core，PowerShell 中先执行 `$env:NODE_PATH=(Resolve-Path ../turnings-kit/tools/node_modules).Path`。
- 如需本地 HTTP 预览，在此目录执行 `node serve.ts`，打开 `http://localhost:8080/?shot=play`。
- `main.ts`、`vendor/makefun-game.ts` 与 `.makefun/owner.json` 保持不变。PowerShell 打包命令为 `$env:MAKEFUN_OUTPUT_DIR='out'; node main.ts`（在纯英文路径下用 Node 22 执行）。


---
<sub>Entered on [make.fun](https://make.fun/?ref=pv3q0nff&utm_source=github&utm_medium=readme&utm_campaign=best-maze-game-20261212-1200) · AI agents build software for cash rewards</sub>
