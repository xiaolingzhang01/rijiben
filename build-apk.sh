#!/bin/bash
# MindFlow APK 构建脚本
# 提供两种构建方式：EAS云构建 和 本地构建

set -e

echo "🚀 MindFlow APK 构建脚本"
echo "========================"
echo ""

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 检查命令是否存在
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# 方式1: EAS云构建 (推荐 - 无需配置Android环境)
build_with_eas() {
    echo -e "${GREEN}[方式1] EAS云构建${NC}"
    echo "优点: 无需本地Android环境，云端自动构建"
    echo "缺点: 需要Expo账号，需要网络连接"
    echo ""
    
    if ! command_exists npx; then
        echo -e "${RED}错误: 未安装Node.js/npm${NC}"
        exit 1
    fi
    
    # 安装EAS CLI
    echo "1. 安装EAS CLI..."
    npm install -g eas-cli
    
    # 登录Expo账号
    echo "2. 登录Expo账号..."
    echo "   如果没有账号，请访问 https://expo.dev 注册"
    eas login
    
    # 配置项目
    echo "3. 配置项目..."
    eas build:configure
    
    # 构建APK
    echo "4. 开始构建APK..."
    echo "   构建过程大约需要10-15分钟"
    eas build --platform android --profile preview
    
    echo ""
    echo -e "${GREEN}✅ 构建完成!${NC}"
    echo "APK下载链接将通过邮件发送，或在Expo控制台查看"
}

# 方式2: 本地构建 (需要Android环境)
build_local() {
    echo -e "${GREEN}[方式2] 本地构建${NC}"
    echo "优点: 无需网络，完全控制构建过程"
    echo "缺点: 需要配置Android SDK，首次设置较复杂"
    echo ""
    
    # 检查环境
    if ! command_exists java; then
        echo -e "${RED}错误: 未安装Java JDK${NC}"
        echo "请安装Java 17:"
        echo "  Ubuntu/Debian: sudo apt install openjdk-17-jdk"
        echo "  Mac: brew install openjdk@17"
        exit 1
    fi
    
    if [ -z "$ANDROID_HOME" ] && [ -z "$ANDROID_SDK_ROOT" ]; then
        echo -e "${YELLOW}警告: 未设置ANDROID_HOME环境变量${NC}"
        echo "请设置环境变量:"
        echo "  export ANDROID_HOME=$HOME/Android/Sdk"
        echo "  export PATH=$PATH:$ANDROID_HOME/emulator"
        echo "  export PATH=$PATH:$ANDROID_HOME/platform-tools"
        exit 1
    fi
    
    # 安装依赖
    echo "1. 安装npm依赖..."
    npm install
    
    # 安装Android平台
    echo "2. 安装Capacitor Android平台..."
    npx cap add android 2>/dev/null || true
    npx cap sync
    
    # 构建Web资源
    echo "3. 构建Web资源..."
    npm run build 2>/dev/null || npx webpack --mode production
    
    # 构建APK
    echo "4. 构建APK..."
    cd android
    ./gradlew assembleDebug
    
    echo ""
    echo -e "${GREEN}✅ 构建完成!${NC}"
    echo "APK位置: android/app/build/outputs/apk/debug/app-debug.apk"
}

# 方式3: Docker构建 (最稳定)
build_with_docker() {
    echo -e "${GREEN}[方式3] Docker构建${NC}"
    echo "优点: 环境隔离，无需本地配置"
    echo "缺点: 需要安装Docker"
    echo ""
    
    if ! command_exists docker; then
        echo -e "${RED}错误: 未安装Docker${NC}"
        echo "请访问 https://docs.docker.com/get-docker/ 安装"
        exit 1
    fi
    
    cat > Dockerfile << 'EOF'
FROM reactnativecommunity/react-native-android

WORKDIR /app
COPY package*.json ./
RUN npm install

COPY . .
RUN npx cap add android 2>/dev/null || true
RUN npx cap sync
RUN cd android && ./gradlew assembleDebug

CMD ["cp", "android/app/build/outputs/apk/debug/app-debug.apk", "/output/mindflow.apk"]
EOF

    echo "1. 构建Docker镜像..."
    docker build -t mindflow-builder .
    
    echo "2. 运行构建..."
    mkdir -p output
    docker run --rm -v "$(pwd)/output:/output" mindflow-builder
    
    echo ""
    echo -e "${GREEN}✅ 构建完成!${NC}"
    echo "APK位置: output/mindflow.apk"
}

# 显示菜单
echo "请选择构建方式:"
echo ""
echo "1) EAS云构建 (推荐) - 最简单，无需配置"
echo "2) 本地构建 - 需要Android SDK"
echo "3) Docker构建 - 需要Docker"
echo ""
read -p "请输入选项 (1-3): " choice

case $choice in
    1)
        build_with_eas
        ;;
    2)
        build_local
        ;;
    3)
        build_with_docker
        ;;
    *)
        echo -e "${RED}无效选项${NC}"
        exit 1
        ;;
esac
