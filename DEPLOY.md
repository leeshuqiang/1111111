# 上线说明

这个项目是纯静态站点，最简单的上线方式是 `GitHub Pages`。

## 方案一：GitHub Pages

### 1. 新建仓库
- 在 GitHub 新建一个空仓库，例如 `zhongguose-clone`
- 把当前目录所有文件作为仓库根目录上传

### 2. 推送代码
示例命令：

```bash
git init
git add .
git commit -m "Initial site"
git branch -M main
git remote add origin <你的仓库地址>
git push -u origin main
```

### 3. 打开 Pages
- 进入仓库 `Settings`
- 打开 `Pages`
- `Build and deployment` 选择 `GitHub Actions`

仓库里已经包含工作流文件：
- `.github/workflows/deploy-pages.yml`

推送到 `main` 后会自动发布。

### 4. 访问地址
默认地址通常是：

```text
https://<你的 GitHub 用户名>.github.io/<仓库名>/
```

## 自定义域名

如果你有自己的域名，可以在仓库 `Settings > Pages` 里填写自定义域名。

如果要启用自定义域名，建议额外创建一个 `CNAME` 文件，内容只放你的域名，例如：

```text
colors.example.com
```

## 方案二：Cloudflare Pages / Vercel

这个项目同样适合直接托管到静态站平台：
- 构建命令：留空
- 输出目录：根目录 `/`

因为本项目没有打包步骤，连接 Git 仓库后基本可以直接发布。
