# 麻将工作区（桥接仓库）

这个仓库**只放工作区级的辅助脚本与 pnpm workspace 配置**。七个实际项目各自是独立仓库，需要一起 clone 到同一个父目录，形成完整工作区：

```
<工作区>/
├── Majiang/           主工程（页面、构建）        https://github.com/Scurry30/Majiang
├── majiang-core/      核心规则引擎               https://github.com/Scurry30/majiang-core
├── majiang-ai/        AI 策略                    https://github.com/Scurry30/majiang-ai
├── majiang-ui/        UI 组件                    https://github.com/Scurry30/majiang-ui
├── majiang-wenling/   温岭麻将引擎                https://github.com/Scurry30/majiang-wenling
├── majiang-taizhou/   路桥麻将引擎                https://github.com/Scurry30/majiang-taizhou
├── majiang-online/    联机对战服务（Socket.IO）    https://github.com/Scurry30/majiang-online
├── pnpm-workspace.yaml   ← 本仓库
├── build.ps1            ← 本仓库
└── check.ps1            ← 本仓库
```

## 为什么拆成这样

主工程依赖的 `@kobalab/majiang-core/-ai/-ui` 在 npm 上只是发布快照。要「改子包 → 主工程立刻生效 → 各自提交回自己的 fork」，必须让 `node_modules` 里的这几个包变成指向本地仓库的软链接，而不是 store 里的拷贝。pnpm 只有在 workspace 里才会做软链接，所以把六个引擎/组件仓库登记进同一个 `pnpm-workspace.yaml`。

`majiang-online` 不在 workspace 里：它自带 `package-lock.json`，用 npm 独立装依赖，避免 `socket.io` 混进主工程的依赖树。

## 快速开始

```bash
# 1. 平行 clone 七个仓库到同一父目录（目录名必须与上表一致）
git clone https://github.com/Scurry30/Majiang.git
git clone https://github.com/Scurry30/majiang-core.git
git clone https://github.com/Scurry30/majiang-ai.git
git clone https://github.com/Scurry30/majiang-ui.git
git clone https://github.com/Scurry30/majiang-wenling.git
git clone https://github.com/Scurry30/majiang-taizhou.git
git clone https://github.com/Scurry30/majiang-online.git
git clone https://github.com/Scurry30/majiang-workspace.git mahjong-workspace-src   # 把本仓库的脚本拷到父目录

# 2. 把本仓库的辅助文件放到父目录根目录
cp mahjong-workspace-src/{pnpm-workspace.yaml,pnpm-lock.yaml,build.ps1,check.ps1,serve.py,start-mahjong.ps1,开麻将.cmd} .
cp -r mahjong-workspace-src/i18n .

# 3. 安装依赖（Node 18+，pnpm 9+）
pnpm install

# 4. 构建
powershell -NoProfile -ExecutionPolicy Bypass -File build.ps1

# 5. 启动本地服务并打开页面
开麻将.cmd
```

> Windows 上若 PowerShell 执行策略拦截脚本，用 `-ExecutionPolicy Bypass` 运行；`check.ps1` 直接双击可能被拦，需在 PowerShell 里带该参数执行。

## 测试

```powershell
# 温岭引擎快检（默认）
powershell -NoProfile -ExecutionPolicy Bypass -File check.ps1

# 路桥引擎快检（8 套）
powershell -NoProfile -ExecutionPolicy Bypass -File check.ps1 --only=taizhou

# 温岭全量（含 AI）
powershell -NoProfile -ExecutionPolicy Bypass -File check.ps1 -Full
```

## 联机对战

`majiang-online` 需要主工程的 `Majiang/dist` 提供页面，所以先构建主工程，再启服务：

```bash
cd Majiang && node tools/build.js && node_modules/.bin/pug -o dist -P src/html/page/
cd ../majiang-online && npm install && npm start     # 默认 3000 端口，启动时打印局域网地址
```

服务端通过 Socket.IO 下发按座位裁剪过的视图，引擎只在服务端运行。想在本机试四个人，开四个标签并分别指定身份（同一浏览器共用 localStorage，否则会互相当成同一人踢掉）：

```
http://localhost:3000/?uid=a   ← b / c / d 同理
```

测试（含 socket 集成与 jsdom 真点真渲染）：

```bash
cd majiang-online && npm run test:unit && npm run test:net
```

## 注意事项

- `pnpm-workspace.yaml` 里开启了 `linkWorkspacePackages: true`，但**不要**开 `shamefullyHoist`，否则 workspace 软链会被摊平成真实目录，改子包就不再实时生效。
- pug 版本由 `overrides: pug ^3.0.4` 钉住（pug 2 会触发 acorn 版本冲突，导致编译失败）。
- `dist/` 是构建产物，不入库；每次改完源码需要重新执行 `build.ps1`。
