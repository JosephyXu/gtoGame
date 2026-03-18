# 🌐 Vercel云端部署完整指南

## 🚀 部署到Vercel（推荐！）

部署后即使关电脑，手机也能24小时访问！

---

## 方法一：一键部署（最简单）⭐⭐⭐⭐⭐

### 前提准备
1. **安装Node.js**
   - 访问：https://nodejs.org/
   - 下载LTS版本（长期支持版）
   - **重要**：安装时勾选 "Add Node.js to PATH"

2. **测试Node.js**
   打开PowerShell，输入：
   ```powershell
   node --version
   ```
   如果显示版本号（如 v20.x.x），说明安装成功

### 开始部署

#### 步骤1：进入项目目录
打开PowerShell或命令提示符：
```powershell
cd D:\xjq\buddy_workspace\gtoGame
```

#### 步骤2：双击运行部署脚本
双击：`vercel-deploy.bat`

或者手动输入：
```powershell
vercel
```

#### 步骤3：按照提示操作

```
? Set up and deploy? [Y/n] → 输入 Y 然后回车

? Which scope do you want to deploy to? → 选择你的账号（回车默认）

? Link to existing project? [y/N] → 输入 N 然后回车

? What's your project's name? → 输入项目名（如：gto-game），回车

? In which directory is your code located? → 直接回车（当前目录）

? Want to override the settings? [y/N] → 输入 N 然后回车
```

#### 步骤4：等待部署

看到类似这样的信息就成功了：
```
✅ Production: https://gto-game-xxx.vercel.app
```

#### 步骤5：手机访问

在手机浏览器中输入：
```
https://gto-game-xxx.vercel.app
```

**完成！** 现在关电脑也能访问了！🎉

---

## 方法二：通过Vercel网站部署（无需安装）

如果不想安装Node.js，可以手动上传：

### 步骤1：准备部署包

在文件管理器中：
1. 进入 `D:\xjq\buddy_workspace\gtoGame` 目录
2. 选中所有文件（除了 .git 等隐藏文件夹）
3. 右键 → 发送到 → 压缩(zipped)文件夹
4. 命名为 `gtoGame.zip`

### 步骤2：登录Vercel

1. 访问：https://vercel.com/
2. 点击 "Sign Up" 或 "Log In"
3. 用GitHub账号登录（推荐）

### 步骤3：创建新项目

1. 点击 "Add New" → "Project"
2. 点击 "Browse" 或拖拽 `gtoGame.zip`
3. 上传文件

### 步骤4：配置项目

1. Project Name → 输入名字（如：gto-game）
2. Framework Preset → 选择 "Other"
3. 其他保持默认
4. 点击 "Deploy"

### 步骤5：获取访问地址

部署完成后，Vercel会给你一个URL，例如：
```
https://gto-game.vercel.app
```

### 步骤6：手机访问

在手机浏览器输入这个URL即可！

---

## 🎯 部署后的好处

### ✅ 关电脑也能用
- 24小时在线
- 全球任何地方都能访问

### ✅ 全球CDN加速
- 访问速度更快
- 自动选择最近的服务器

### ✅ 自动HTTPS
- 安全的HTTPS连接
- 免费SSL证书

### ✅ 免费额度
- 100GB带宽/月
- 无限的部署次数
- 完全免费

### ✅ 自动域名
- 自动生成 `xxx.vercel.app` 域名
- 也可以绑定自己的域名

---

## 📱 手机使用技巧

### 添加到主屏幕

#### iPhone
1. Safari浏览器访问URL
2. 点击"分享"按钮（方框+箭头）
3. 选择"添加到主屏幕"
4. 点击"添加"

#### Android
1. Chrome浏览器访问URL
2. 点击"..."菜单
3. 选择"添加到主屏幕"
4. 点击"添加"

### 创建桌面快捷方式

#### iPhone
1. Safari浏览器访问URL
2. 点击"分享"
3. 向下滑动，找到"添加到主屏幕"
4. 点击"添加"

#### Android
1. Chrome浏览器访问URL
2. 点击"..."
3. 选择"添加到主屏幕"
4. 点击"添加"

### PWA支持

添加到主屏幕后，它可以：
- ✅ 离线访问（如果有缓存）
- ✅ 独立窗口打开
- ✅ 像原生App一样

---

## 🔄 更新项目

### 修改代码后

#### 方法1：命令行
```powershell
cd D:\xjq\buddy_workspace\gtoGame
vercel --prod
```

#### 方法2：Vercel网站
1. 访问 https://vercel.com/dashboard
2. 找到你的项目
3. 点击 "Redeploy"

### 自动更新

如果你用Git管理代码，Vercel可以：
- 连接到GitHub
- 推送代码后自动部署
- 真正的持续集成/部署（CI/CD）

---

## 🎨 自定义域名（可选）

### 绑定自己的域名

1. 在Vercel网站：
   - 进入项目设置 → Domains
   - 输入你的域名（如：gto.yourname.com）
   - 点击"Add"

2. 在域名服务商：
   - 修改DNS记录
   - 添加CNAME记录指向Vercel

### 完成后
访问 `gto.yourname.com` 就能用了！

---

## ❓ 常见问题

### Q1: 部署失败？
**可能原因：**
- Node.js未安装
- 网络连接问题
- Vercel账号问题

**解决方法：**
1. 检查Node.js是否安装：`node --version`
2. 检查网络连接
3. 重新登录：`vercel login`

### Q2: 手机打不开？
**检查：**
- ✅ URL是否正确
- ✅ 手机是否联网
- ✅ 部署是否成功
- ✅ 等待1-2分钟让DNS生效

### Q3: 想要修改代码？
**方法：**
1. 修改 `D:\xjq\buddy_workspace\gtoGame` 中的文件
2. 运行：`vercel --prod`
3. 等待重新部署

### Q4: 超出免费额度怎么办？
Vercel免费额度：
- 100GB带宽/月
- 对个人使用完全够用

如果超出：
- Hobby计划：$20/月
- 或者换其他免费平台（Netlify、GitHub Pages）

### Q5: 多人同时使用？
**完全没问题！**
- 多台设备可以同时访问
- 没有并发限制
- 共享同一个URL

---

## 📊 Vercel vs 其他平台

| 平台 | 免费额度 | 速度 | 部署难度 | 推荐度 |
|------|---------|------|---------|-------|
| Vercel | 100GB | 很快 | 简单 | ⭐⭐⭐⭐⭐ |
| Netlify | 100GB | 很快 | 简单 | ⭐⭐⭐⭐⭐ |
| GitHub Pages | 1GB | 一般 | 简单 | ⭐⭐⭐⭐ |
| EdgeOne Pages | 50GB | 国内快 | 中等 | ⭐⭐⭐⭐ |

---

## 🎯 快速开始

### 最简单的方式

1. 双击：`vercel-deploy.bat`
2. 按照提示操作
3. 在手机访问显示的URL
4. **完成！**

### 备选方式

1. 双击：`手动部署到Vercel.md`
2. 按照文档手动上传

---

## 💡 部署建议

### 适合你的方案

**如果有Node.js：**
→ 用 `vercel-deploy.bat` 一键部署

**如果没有Node.js：**
→ 手动上传到Vercel网站

**如果在国外：**
→ Vercel速度更快

**如果主要在国内：**
→ 可以考虑Netlify或EdgeOne Pages

---

## 🎉 部署成功后

你可以：
- ✅ 随时随地访问
- ✅ 分享给朋友
- ✅ 关电脑也能用
- ✅ 24小时在线
- ✅ 全球访问

**享受你的云端GTO策略大师吧！** 🌐✨

---

有任何问题随时告诉我！
