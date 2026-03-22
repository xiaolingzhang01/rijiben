# 🚀 GitHub Actions 自动构建 APK

本项目已配置 GitHub Actions，每次推送代码到仓库时会自动构建 APK。

## 📋 使用步骤

### 1. 创建 GitHub 仓库

1. 访问 https://github.com/new
2. 创建一个新仓库（如 `mindflow-app`）
3. 不要初始化 README（因为项目中已有）

### 2. 上传代码到 GitHub

```bash
# 在项目目录中执行
cd mindflow/

# 初始化 Git
git init

# 添加所有文件
git add .

# 提交
git commit -m "Initial commit"

# 关联远程仓库（替换为你的仓库地址）
git remote add origin https://github.com/你的用户名/mindflow-app.git

# 推送代码
git push -u origin main
```

### 3. 触发构建

推送代码后，GitHub Actions 会自动开始构建：

1. 打开 GitHub 仓库页面
2. 点击 **Actions** 标签
3. 查看构建进度

构建大约需要 5-10 分钟。

### 4. 下载 APK

构建完成后：

1. 进入完成的 workflow 运行页面
2. 在 **Artifacts** 部分下载 APK：
   - `app-debug` - 调试版本（推荐测试用）
   - `app-release` - 发布版本（未签名）

## 🔧 手动触发构建

也可以在 GitHub 页面手动触发：

1. 打开仓库的 **Actions** 页面
2. 选择 **Build APK** workflow
3. 点击 **Run workflow**

## 📝 工作流说明

工作流文件位置：`.github/workflows/build-apk.yml`

构建流程：
1. 检出代码
2. 安装 Node.js 18
3. 安装 Java 17
4. 安装 Android SDK
5. 安装项目依赖
6. 构建 Web 资源 (webpack)
7. 添加 Android 平台 (Capacitor)
8. 同步资源
9. 构建 Debug APK
10. 构建 Release APK
11. 上传产物

## ❓ 常见问题

### Q: 构建失败怎么办？
A: 查看 Actions 页面的日志，常见问题：
- 依赖安装失败 → 检查 package.json
- Gradle 构建失败 → 检查 Android 平台是否正确添加

### Q: 如何修改构建配置？
A: 编辑 `.github/workflows/build-apk.yml` 文件

### Q: Release APK 为什么是未签名的？
A: GitHub Actions 构建的是未签名 APK。如需发布到应用商店，需要：
1. 本地生成签名密钥
2. 配置签名信息
3. 或使用 EAS 构建（支持自动签名）

## 🔄 替代方案

如果 GitHub Actions 构建遇到问题，可以使用：

### 方案一：EAS 云构建（最简单）
```bash
eas build --platform android --profile preview
```

### 方案二：本地构建
```bash
./quick-build.sh
```

### 方案三：Docker 构建
```bash
docker build -t mindflow-builder .
docker run --rm -v "$(pwd)/output:/output" mindflow-builder
```

## 📱 安装 APK

下载 APK 后，传输到手机安装：
1. 启用"安装未知来源应用"
2. 点击 APK 文件安装

---

**注意**: GitHub Actions 免费账户有 2000 分钟/月的构建时间限制，本项目构建一次约 10 分钟，足够个人使用。
