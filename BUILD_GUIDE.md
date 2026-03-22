# MindFlow APK 构建指南

## 🚀 快速构建 (推荐)

### 方式一：EAS云构建 (最简单，5分钟完成)

```bash
# 1. 安装EAS CLI
npm install -g eas-cli

# 2. 登录Expo账号 (免费注册: https://expo.dev/signup)
eas login

# 3. 构建APK
eas build --platform android --profile preview
```

构建完成后，APK下载链接会发送到邮箱。

---

### 方式二：本地构建 (需要Android环境)

#### 环境要求
- Node.js >= 16
- Java JDK 17
- Android SDK

#### 步骤

```bash
# 1. 安装依赖
npm install

# 2. 构建Web资源
npx webpack --mode production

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

## 📋 详细环境配置

### Ubuntu/Debian

```bash
# 安装Java
sudo apt update
sudo apt install openjdk-17-jdk

# 安装Android SDK
mkdir -p ~/Android/Sdk
cd ~/Android/Sdk
wget https://dl.google.com/android/repository/commandlinetools-linux-11076708_latest.zip
unzip commandlinetools-linux-*.zip
mkdir -p cmdline-tools/latest
mv cmdline-tools/* cmdline-tools/latest/ 2>/dev/null || true

# 设置环境变量
echo 'export ANDROID_HOME=$HOME/Android/Sdk' >> ~/.bashrc
echo 'export PATH=$PATH:$ANDROID_HOME/cmdline-tools/latest/bin' >> ~/.bashrc
echo 'export PATH=$PATH:$ANDROID_HOME/platform-tools' >> ~/.bashrc
source ~/.bashrc

# 安装SDK组件
sdkmanager "platforms;android-34" "build-tools;34.0.0"
```

### macOS

```bash
# 安装Homebrew (如未安装)
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# 安装Java和Android SDK
brew install openjdk@17
brew install android-sdk

# 设置环境变量
echo 'export ANDROID_HOME=$HOME/Library/Android/sdk' >> ~/.zshrc
echo 'export PATH=$PATH:$ANDROID_HOME/emulator' >> ~/.zshrc
echo 'export PATH=$PATH:$ANDROID_HOME/platform-tools' >> ~/.zshrc
source ~/.zshrc
```

### Windows

1. 安装Java 17: https://adoptium.net/
2. 安装Android Studio: https://developer.android.com/studio
3. 在Android Studio中安装SDK Platforms和SDK Tools

---

## 🔧 项目结构

```
mindflow/
├── App.web.tsx          # 主应用入口
├── package.json         # 依赖配置
├── capacitor.config.json # Capacitor配置
├── eas.json             # EAS构建配置
├── app.config.ts        # Expo配置
├── webpack.config.js    # Webpack配置
├── public/              # 静态资源
└── dist/                # 构建输出
```

---

## ❓ 常见问题

### Q: EAS构建需要付费吗？
A: 免费账户每月有30次构建额度，足够个人使用。

### Q: 本地构建和EAS构建有什么区别？
A: - 本地构建：完全免费，但需要配置环境
   - EAS构建：云端自动构建，无需配置环境

### Q: 如何安装APK到手机？
A: ```bash
   # 启用USB调试后
   adb install app-debug.apk
   ```

---

## 📱 安装到手机

1. 下载APK文件
2. 在手机上允许"安装未知来源应用"
3. 点击APK文件安装
4. 打开"思绪MindFlow"开始使用

