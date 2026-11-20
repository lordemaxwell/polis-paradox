# 《完美切分》（The Perfect Slice）
> **An Interactive Guide to the Paradox of Fairness**  
> 一款借鉴 Nicky Case《信任的进化》节奏、基于 Deborah Stone《政策悖论》的“可探索式解释”（Explorable Explanation）交互网页游戏。

---

## 💡 核心设计理念

“什么是公平？”  
是每人分一样大的蛋糕？是干活多的人多分？还是快饿死的人多分？  
在《完美切分》中，你将扮演手握切刀的值日生，面对形态各异、诉求不同的小生物。你将发现：**每一次看似绝对正义的“公平切法”，都在让另一个群体付出代价。**

- **理论依托**：Deborah Stone《政策悖论》（*Policy Paradox* - Equity 章节）
- **交互形式**：手绘涂鸦风、物理切刀划线交互、微观表情反馈、群体演化沙盒
- **最终顿悟**：从厨房餐桌的切蛋糕，自然升华到教育分配、医疗配额、税收与现代民主的取舍。

---

## 🗺️ 关卡架构设计

| 章节 | 标题 | 核心操作 | 冲突与打脸 | Stone 理论映射 |
| :--- | :--- | :--- | :--- | :--- |
| **Scene 0** | **几何两半** | 鼠标划线切蛋糕 | 两个体型相同的小人吃饱，自鸣得意：“公平真简单” | 基准线（Same size share） |
| **Scene 1** | **体型之争** | 切给大胃怪与小雀斑 | 等分切大胃怪饿扁，按需切小雀斑抗议凭什么胖子特权 | Recipients: Membership & Need |
| **Scene 2** | **谁烤的蛋糕** | 切给劳动小怪与瘫痪怪 | 奖励劳动者引发残障抗议，均分导致劳动者掀桌摆烂 | Recipients: Merit vs Equality |
| **Scene 3** | **毒药与蜜糖** | 切巧克力草莓蛋糕 | 有人巧克力过敏，有人只要草莓。物理等重无法代表幸福度 | Items: Value & Boundaries |
| **Scene 4** | **抛弃切刀** | 发叉子抢夺 / 轮盘大转盘 | 自由市场丛林抢夺 vs 命运抽签洗白责任 | Process: Competition & Lottery |
| **Scene 5** | **演化沙盒** | 自由调节 4 个社会滑块 | 观察 100 只小生物在不同政策规则下 50 代的繁衍与撕裂 | The Polis Simulation |
| **Ending** | **现实的回响** | 蛋糕转变为现实地图 | 顿悟：现实中没有免费的公平，谁在替我们承担代价？ | The Commons & Democracy |

---

## 🛠️ 技术架构

- **Runtime**: Vite + React 18 + TypeScript
- **Styling**: Tailwind CSS
- **Visuals**: HTML5 Canvas / SVG (Doodle 手绘简笔画动效)
- **State Machine**: 确定性状态机与轻量事件驱动

---

## 🚀 启动与开发

```bash
# 安装依赖
npm install

# 启动本地开发服务器
npm run dev

# 打包构建静态网页
npm run build
```
