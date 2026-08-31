# live2d-on-openlist

在 OpenList 页面右下角引入 Live2D 模型（示例模型为八千代）的项目。

## 目录结构

```
live2d-on-openlist/
├── yachiyo/                  # Live2D 原始模型目录
├── public/
│   ├── index.html            # 本地预览页
│   ├── live2d.css            # Live2D 挂件样式
│   ├── live2d.js             # Live2D 加载脚本
│   └── live2d/yachiyo/       # 已复制到项目中的模型文件
├── docker-compose.yml        # Docker 静态资源服务（方法二使用）
├── nginx.conf                # Nginx 配置（方法二使用）
├── serve.py                  # 无 Docker 时的 CORS 静态服务器（方法二使用）
├── prepare.sh                # Linux/macOS 同步模型脚本
├── openlist-snippet.html     # 可直接参考的 OpenList 注入片段
└── README.md
```

需要上传到 CDN / 服务器的核心文件是 `public/` 里的内容：

```
live2d.css
live2d.js
live2d/yachiyo/（整个模型目录）
```

---

# 方法一：通过 CDN 接入（推荐）

这种方式不需要在服务器上额外运行 Live2D 静态服务。你只需要把 `public/` 里的文件上传到任意 CDN / 对象存储 / GitHub，然后在 OpenList 后台粘贴对应的 CDN 地址即可。

## 1. 上传 public 内容到 CDN

把 `public/` 目录中的以下内容上传到你的 CDN 根目录：

```
live2d.css
live2d.js
live2d/yachiyo/
```

上传完成后，你的 CDN 上应该有这些可直接访问的文件：

```
https://你的CDN根地址/live2d.css
https://你的CDN根地址/live2d.js
https://你的CDN根地址/live2d/yachiyo/yachiyo.model3.json
```

### 使用 GitHub + jsDelivr 的示例

如果你把项目推送到 GitHub 公共仓库：

```
https://github.com/你的用户名/你的仓库
```

并且把 `public/` 里的内容放在仓库根目录下，那么 jsDelivr 地址为：

```
https://cdn.jsdelivr.net/gh/你的用户名/你的仓库@main/live2d.css
https://cdn.jsdelivr.net/gh/你的用户名/你的仓库@main/live2d.js
https://cdn.jsdelivr.net/gh/你的用户名/你的仓库@main/live2d/yachiyo/yachiyo.model3.json
```

> 也可以使用 release tag 代替 `main`，例如 `@v1.0.0`。

## 2. 打开 OpenList 设置

登录 OpenList 管理后台，进入「设置」页面，找到：

- `Customize Head`（自定义 Head）
- `Customize Body`（自定义 Body）

## 3. 在 Customize Head 中粘贴

```html
<link rel="stylesheet" href="https://你的CDN根地址/live2d.css">
```

## 4. 在 Customize Body 中粘贴

```html
<script>
window.OpenListLive2DConfig = {
  modelPath: "https://你的CDN根地址/live2d/yachiyo/yachiyo.model3.json",
  width: 320,
  height: 420,
  scale: 0.18,
  mobileScale: 0.1,
  enableMobile: true
};
</script>
<script src="https://你的CDN根地址/live2d.js"></script>
```

把 `https://你的CDN根地址` 换成你实际的 CDN 根地址。

## 5. 注意事项

- `live2d.js` 会从公共 CDN 加载 `pixi.js`、`live2dcubismcore.min.js`、`pixi-live2d-display`，所以使用本方法时浏览器需要能访问外网。
- CDN 必须允许跨域访问（一般 CDN / jsDelivr 默认允许 `Access-Control-Allow-Origin: *`）。
- 如果 OpenList 使用 HTTPS，CDN 地址也必须使用 HTTPS。

---

# 方法二：自建静态资源服务器（不使用 CDN）

如果不想使用 CDN，可以用 Docker 或 Python 在本机/服务器上托管 `public/` 目录。

## 2.1 Docker 方式

```bash
cd live2d-on-openlist
docker compose up -d
```

访问预览地址：

```
http://服务器IP:8080/
```

然后在 OpenList 的 **Customize Head** 中粘贴：

```html
<link rel="stylesheet" href="http://服务器IP:8080/live2d.css">
```

在 **Customize Body** 中粘贴：

```html
<script>
window.OpenListLive2DConfig = {
  modelPath: "http://服务器IP:8080/live2d/yachiyo/yachiyo.model3.json",
  width: 320,
  height: 420,
  scale: 0.18,
  mobileScale: 0.1,
  enableMobile: true
};
</script>
<script src="http://服务器IP:8080/live2d.js"></script>
```

## 2.2 Python 方式

在项目根目录运行：

```bash
python3 serve.py
```

默认端口 `8080`，也可以指定端口：

```bash
python3 serve.py 9000
```

然后同样把上面 OpenList 片段里的 `服务器IP:8080` 替换成实际地址。

---

## 重新部署模型

如果模型文件有更新，重新复制 `yachiyo` 目录：

```bash
# Linux/macOS
./prepare.sh

# Windows PowerShell，在项目根目录执行
Copy-Item -Path yachiyo -Destination public/live2d/yachiyo -Recurse -Force
```

## 离线部署（可选）

`live2d.js` 默认从 CDN 加载运行库：

- `pixi.js`
- `live2dcubismcore.min.js`
- `pixi-live2d-display/cubism4.min.js`

如果服务器/浏览器无法访问外网，可以手动下载这三个文件放到 `public/vendor/` 下，然后修改 `live2d.js` 中的 `CDN` 地址为同域路径：

```js
var CDN = {
  pixi: '/vendor/pixi.min.js',
  cubismCore: '/vendor/live2dcubismcore.min.js',
  cubism4: '/vendor/cubism4.min.js'
};
```

## 配置项说明

`window.OpenListLive2DConfig` 支持以下字段：

| 字段 | 默认值 | 说明 |
|---|---|---|
| `modelPath` | `/live2d/yachiyo/yachiyo.model3.json` | 模型 json 地址 |
| `width` | `480` | 挂件最大宽度，实际会按模型自动收紧 |
| `height` | `630` | 挂件最大高度，实际会按模型自动收紧 |
| `scale` | `0.27` | 桌面端最大缩放，超出容器会自动缩小到完整显示 |
| `mobileScale` | `0.15` | 移动端最大缩放，超出容器会自动缩小到完整显示 |
| `enableMobile` | `true` | 是否在移动端显示 |
| `draggable` | `true` | 是否允许拖动 Live2D 模型 |
| `collapsible` | `true` | 是否显示收缩按钮 |
| `collapsed` | `false` | 初始是否收缩 |
| `zIndex` | `9999` | 挂件层级 |
| `position` | `bottom-left` | 显示位置 |
