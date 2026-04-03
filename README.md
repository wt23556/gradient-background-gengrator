# Gradient Background Generator

一个强大的 Next.js 应用程序，用于创建精美的 SVG 渐变背景，支持实时预览和自定义调色板。

## 功能特性

- **实时预览**: 随着颜色修改时即时查看渐变背景的更新
- **交互式色轮**: 在一个色轮上同时选择多种颜色，支持拖拽操作
- **双模式选择**:
  - 自由选择模式: 完全自由地添加和选择颜色
  - 推荐搭配模式: 基于专业配色算法的配色方案推荐
- **多种配色算法**:
  - 互补色 (Complementary)
  - 类似色 (Analogous)
  - 三分色 (Triadic)
  - 分裂互补色 (Split Complementary)
  - 四元色 (Tetradic)
  - 同色系 (Monochromatic)
- **预设模板**: 从专业设计的色彩组合中选择
- **API 集成**: 通过 REST API 程序化生成渐变
- **SVG 导出**: 将创作下载为高质量 SVG 文件
- **响应式设计**: 在桌面和移动设备上完美运行

## 开发

运行 Next.js 开发服务器:

```bash
npm run dev
```

在浏览器中打开 [http://localhost:3000](http://localhost:3000) 查看效果。

## 预览

在 Cloudflare 运行时本地预览应用:

```bash
npm run preview
```

## 部署

部署应用到 Cloudflare:

```bash
npm run deploy
```

## 测试

运行代码检查:

```bash
npm run lint
```

## 自定义域名

部署的应用可通过以下地址访问:

**gbg.nuclearrockstone.xyz**

相应配置您的 DNS 和 Cloudflare 设置（添加适当的 CNAME/A 记录并将域名路由到您的 Cloudflare 部署）。

## API 使用

使用 REST API 程序化生成渐变:

```
GET https://gbg.nuclearrockstone.xyz/api?colors=hex_FF0000&colors=hex_00FF00&width=800&height=600
```

### 参数:
- `colors`: 带有 `hex_` 前缀的十六进制颜色（例如，`hex_FF0000` 代表红色）
- `width`: 图像宽度，单位像素 (100-2000)
- `height`: 图像高度，单位像素 (100-2000)

## 配色算法说明

### 1. 互补色 (Complementary)
在色轮上相差 180 度的颜色，形成高对比度，视觉冲击力强。

### 2. 类似色 (Analogous)
色轮上相邻的颜色（相差 30 度），色调和谐统一。

### 3. 三分色 (Triadic)
色轮上相差 120 度的三种颜色，平衡且富有活力。

### 4. 分裂互补色 (Split Complementary)
互补色两侧的两个颜色，比纯互补色更柔和。

### 5. 四元色 (Tetradic)
两组互补色的组合，丰富而复杂的色彩方案。

### 6. 同色系 (Monochromatic)
同一色相的不同明度和饱和度，优雅且协调。

## 技术栈

- **Next.js 15** - React 框架
- **React 19** - UI 库
- **TypeScript** - 类型安全
- **Tailwind CSS** - 样式框架
- **Lucide React** - 图标库

## 了解更多

要了解更多关于 Next.js 的信息，请查看以下资源:

- [Next.js 文档](https://nextjs.org/docs) - 了解 Next.js 功能和 API
- [学习 Next.js](https://nextjs.org/learn) - 交互式 Next.js 教程

您可以查看 [Next.js GitHub 仓库](https://github.com/vercel/next.js)，欢迎您的反馈和贡献！
