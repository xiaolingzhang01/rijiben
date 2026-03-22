#!/bin/bash
# MindFlow 快速构建脚本
# 使用方法: ./quick-build.sh

set -e

echo "🚀 MindFlow APK 快速构建"
echo "========================="
echo ""

# 检查Node.js
if ! command -v node >/dev/null 2>&1; then
    echo "❌ 未安装Node.js，请先安装 https://nodejs.org"
    exit 1
fi

echo "✅ Node.js版本: $(node -v)"
echo ""

# 安装依赖
echo "📦 安装依赖..."
npm install --legacy-peer-deps

# 构建Web资源
echo "🔨 构建Web资源..."
npx webpack --mode production

# 检查是否安装了Capacitor Android平台
if [ ! -d "android" ]; then
    echo "📱 添加Android平台..."
    npx cap add android
fi

# 同步资源
echo "🔄 同步资源到Android项目..."
npx cap sync

# 检查Android SDK
if [ -z "$ANDROID_HOME" ]; then
    echo ""
    echo "⚠️  未设置ANDROID_HOME环境变量"
    echo ""
    echo "请设置Android SDK环境变量:"
    echo "  export ANDROID_HOME=/path/to/android-sdk"
    echo ""
    echo "或使用EAS云构建 (无需本地Android环境):"
    echo "  npm install -g eas-cli"
    echo "  eas build --platform android --profile preview"
    echo ""
    exit 1
fi

# 构建APK
echo "📲 构建APK..."
cd android
./gradlew assembleDebug

echo ""
echo "✅ 构建成功!"
echo ""
echo "📍 APK位置:"
echo "   $(pwd)/app/build/outputs/apk/debug/app-debug.apk"
echo ""
echo "📲 安装到手机:"
echo "   adb install app/build/outputs/apk/debug/app-debug.apk"
echo ""
