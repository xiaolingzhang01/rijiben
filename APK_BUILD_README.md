# 🚀 MindFlow APK 构建包 - 使用说明

## 📦 包内容

- **文件名**: `mindflow-apk-ready.tar.gz`
- **大小**: 85 KB
- **项目**: 思绪MindFlow AI日记APP v1.0.0

## 🎯 三种构建方式

### 方式一：EAS云构建 ⭐推荐（最简单）

**无需安装Android SDK，5分钟完成**

```bash
# 1. 解压项目
tar -xzf mindflow-apk-ready.tar.gz
cd mindflow/

# 2. 安装依赖
npm install --legacy-peer-deps

# 3. 安装EAS CLI
npm install -g eas-cli

# 4. 注册/登录Expo账号 (免费)
eas login
# 按提示访问 https://expo.dev/signup 注册

# 5. 构建APK
eas build --platform android --profile preview

# 6. 等待构建完成 (约5-10分钟)
# APK下载链接将发送到邮箱
```

---

### 方式二：本地构建（需要Android环境）

**完全免费，适合有开发环境的用户**

#### 前置要求
- Node.js >= 16
- Java JDK 17
- Android SDK

#### 快速构建

```bash
# 1. 解压项目
tar -xzf mindflow-apk-ready.tar.gz
cd mindflow/

# 2. 运行一键构建脚本
./quick-build.sh
```

#### 手动构建步骤

```bash
# 1. 安装依赖
npm install --legacy-peer-deps

# 2. 构建Web资源
npm run build

# 3. 添加Android平台
npx cap add android

# 4. 同步资源
npx cap sync

# 5. 构建APK
cd android
./gradlew assembleDebug

# APK输出位置
# android/app/build/outputs/apk/debug/app-debug.apk
```

---

### 方式三：Docker构建（最稳定）

**环境隔离，无需本地配置**

```bash
# 1. 解压项目
tar -xzf mindflow-apk-ready.tar.gz
cd mindflow/

# 2. 构建Docker镜像
docker build -t mindflow-builder .

# 3. 运行构建
docker run --rm -v "$(pwd)/output:/output" mindflow-builder

# 4. 获取APK
# output/app-debug.apk
```

---

## 📱 安装APK到手机

### 方法1: 使用ADB
```bash
# 启用手机USB调试后
adb install app-debug.apk
```

### 方法2: 直接传输
1. 将APK文件传输到手机
2. 在手机上允许"安装未知来源应用"
3. 点击APK文件安装

---

## 📂 项目结构

```
mindflow/
├── 📄 START_HERE.md          # 快速开始指南
├── 📄 BUILD_GUIDE.md         # 详细构建指南
├── 📄 README.md              # 项目说明
├── 🔧 package.json           # 依赖配置
├── 🔧 capacitor.config.json  # Capacitor配置
├── 🔧 eas.json               # EAS构建配置
├── 🔧 app.config.ts          # Expo配置
├── 🔧 webpack.config.js      # Webpack配置
├── 🔨 quick-build.sh         # 一键构建脚本
├── 🔨 build-apk.sh           # 高级构建脚本
├── 📱 App.web.tsx            # Web/移动端入口
├── 📱 App.tsx                # React Native入口
├── 🎨 preview.html           # 浏览器预览
└── 📦 src/                   # 源代码
    ├── components/           # UI组件
    ├── screens/              # 页面
    ├── services/ai/          # AI引擎
    ├── models/               # 数据模型
    ├── stores/               # 状态管理
    └── ...
```

---

## ❓ 常见问题

### Q: EAS构建需要付费吗？
**A:** 免费账户每月有30次构建额度，足够个人使用。

### Q: 构建失败怎么办？
**A:** 
1. 检查Node.js版本: `node -v` (需要>=16)
2. 清除缓存: `npm cache clean --force`
3. 删除node_modules重新安装

### Q: APK安装失败？
**A:** 
1. 检查手机是否允许"未知来源"安装
2. 检查APK是否完整下载
3. 检查手机Android版本 (需要>=8.0)

### Q: 如何修改应用名称/图标？
**A:** 编辑 `app.config.ts` 文件：
```typescript
name: '你的应用名',
slug: 'your-app',
icon: './assets/your-icon.png',
```

---

## 🔗 相关链接

- **React Native**: https://reactnative.dev/
- **Expo**: https://expo.dev/
- **Capacitor**: https://capacitorjs.com/
- **EAS构建**: https://docs.expo.dev/build/introduction/

---

## 💡 提示

- 首次构建建议用 **EAS云构建**，最简单
- 频繁构建建议配置 **本地环境**，更快速
- 团队协作建议用 **Docker构建**，环境统一

---

**祝你使用愉快！** 🎉
