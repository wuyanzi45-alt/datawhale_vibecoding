# 🍳 Cooker 3D (3D 厨房大乱斗)

一个基于 React 和 Three.js 开发的 3D 烹饪模拟游戏，致敬经典的《胡闹厨房》(Overcooked)。
玩家需要扮演一名像素小厨师，在紧张的时间压力下完成切菜、煮汤、装盘和送餐的全套流程！

![Game Screenshot](https://via.placeholder.com/800x450?text=Cooker+3D+Gameplay)

## 🎮 游戏玩法 (Gameplay)

你的目标是在倒计时结束前，尽可能多地完成订单。

### 核心循环
1.  **获取食材**：从板条箱中取出番茄 (`Tomato`) 或蔬菜 (`Vegetable`)。
2.  **切菜**：把食材放到切菜板 (`Chopping Board`) 上进行处理。
3.  **烹饪**：将切好的食材放入锅 (`Pot`) 中，在炉灶 (`Stove`) 上煮熟。
    *   *提示：可以混合食材制作混合汤！*
4.  **装盘**：将煮好的汤倒入盘子 (`Plate`)。
5.  **上菜**：将做好的菜品送到传菜口 (`Delivery Counter`)。

### 📋 菜谱 (Recipes)
*   🥣 **番茄汤 (Tomato Soup)**: 3个切碎的番茄
*   🥗 **蔬菜汤 (Veggie Soup)**: 3个切碎的蔬菜
*   🍲 **混合汤 (Mixed Soup)**: 番茄 + 蔬菜的完美结合

## ⌨️ 操作指南 (Controls)

*   **W / A / S / D** 或 **方向键**：移动角色
*   **空格键 (Space)**：交互 / 拿起物品 / 放下物品 / 切菜
*   **交互规则**：
    *   拿起锅时，可以随时把手中的食材放入锅中（无论锅在地上还是灶台上）。
    *   如果不小心拿错了东西，可以把物品暂时放在地上的任意位置。

## 🛠️ 技术栈 (Tech Stack)

本项目使用现代前端技术构建：

*   **核心框架**: [React 18](https://react.dev/)
*   **3D 引擎**: [Three.js](https://threejs.org/) + [React Three Fiber](https://docs.pmnd.rs/react-three-fiber)
*   **状态管理**: [Zustand](https://github.com/pmndrs/zustand)
*   **构建工具**: [Vite](https://vitejs.dev/)
*   **语言**: TypeScript

## 🚀 本地运行 (Development)

如果你想在本地运行或修改这个项目：

1.  **克隆仓库**
    ```bash
    git clone https://github.com/wuyanzi45-alt/datawhale_vibecoding.git
    cd datawhale_vibecoding
    ```

2.  **安装依赖**
    ```bash
    npm install
    ```

3.  **启动开发服务器**
    ```bash
    npm run dev
    ```
    打开浏览器访问 `http://localhost:5173` 即可开始游戏。

4.  **构建生产版本**
    ```bash
    npm run build
    ```

## 📝 待办事项 / 计划特性 (Roadmap)

- [x] 基础移动和物理碰撞
- [x] 核心烹饪循环 (切菜 -> 煮 -> 装盘)
- [x] 多种食谱 (番茄/蔬菜/混合)
- [x] 交付特效与计分系统
- [ ] 增加背景音乐和音效
- [ ] 增加更多关卡设计
- [ ] 多人联机模式 (Multiplayer)

## 📄 许可证 (License)

MIT License
