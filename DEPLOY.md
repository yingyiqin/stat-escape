# 部署说明：把游戏放上 GitHub，用一个链接直接玩

> 目标：把 `stat-escape-vn/` 这个文件夹变成 `https://你的用户名.github.io/stat-escape/`，学生点开就能玩，不用下载、不用装任何东西。
>
> 全程不需要命令行，也不需要懂代码。**大约 8 分钟**。

---

## 一、先准备这三样

1. 一个 GitHub 账号（没有就先去 https://github.com 注册，邮箱验证一下）。
2. 本机的这个文件夹：`stat-escape-vn/`
3. 确认里面有这些内容（缺一个都会白屏）：

```
stat-escape-vn/
├── index.html          ← 必须有，且必须在最外层
├── css/
├── js/
├── scenes/
├── img/
├── README.md
└── DEPLOY.md
```

> ⚠️ 常见错误：把整个 `stat-escape-vn` 文件夹拖进去，导致网址变成 `…/stat-escape-vn/stat-escape-vn/`。**要拖的是文件夹里面的内容**，不是文件夹本身。

---

## 二、建仓库（1 分钟）

1. 登录 GitHub，点右上角 **+** → **New repository**。
2. **Repository name** 填 `stat-escape`（全小写，不要中文）。
3. 选 **Public**（免费版 Pages 必须公开仓库）。
4. 下面的 Add README / .gitignore / license 都**不要勾**。
5. 点 **Create repository**。

---

## 三、上传文件（3 分钟）

1. 在新仓库页面，点 **Add file** → **Upload files**。
2. 打开本机的 `stat-escape-vn` 文件夹，**全选里面的内容**（`index.html`、`css`、`js`、`scenes`、`img`、`README.md`、`DEPLOY.md`），拖到网页的虚线框里。
3. 等进度条走完（约 2 MB），页面下方 Commit changes 输入框保持默认即可。
4. 点绿色的 **Commit changes**。

> 隐藏文件 `.nojekyll`（如果 Windows 里看不到它，就跳过）：
> 点 **Add file → Create new file**，文件名填 `.nojekyll`，内容留空，直接 Commit。

---

## 四、开启网页服务（1 分钟）

1. 仓库顶部点 **Settings**（齿轮）。
2. 左侧菜单拉到最下面，点 **Pages**。
3. **Source** 选 **Deploy from a branch**。
4. **Branch** 选 `main`，右侧目录选 `/ (root)`，点 **Save**。
5. 等 1～2 分钟，刷新本页，顶部会出现一行：
   `Your site is live at https://你的用户名.github.io/stat-escape/`

**这个链接就是游戏地址。** 手机、教室电脑、微信里发给学生，都能直接打开。

---

## 五、以后怎么改内容

改完本机文件后，回到仓库：

- 单个文件：点进文件 → 右上角铅笔图标 → 改 → Commit changes；
- 多个文件：**Add file → Upload files**，重新拖一次覆盖，Commit。

提交后约 1 分钟自动生效（浏览器可能要强制刷新：`Ctrl + F5`）。

---

## 六、常见问题

| 现象 | 原因 | 处理 |
|---|---|---|
| 打开是 404 | Pages 还没部署完 / 分支选错 | 等 2 分钟；Settings → Pages 确认是 `main` + `/ (root)` |
| 页面白屏、无样式 | `index.html` 不在仓库最外层 | 把 `index.html` 移到根目录（和 `css`、`js` 同级） |
| 人物和背景不显示 | `img/` 没上传或路径被改 | 确认仓库里有 `img/char_chen.webp` 等 11 个文件 |
| 改了没变化 | CDN 缓存 | 等 1～2 分钟，`Ctrl + F5` |
| 存档丢失 | 换了设备/清了浏览器数据 | 正常现象，存档只在本机浏览器 |
| 想用自定义域名 | — | Settings → Pages → Custom domain 填写并配置 DNS |

---

## 七、备选：命令行方式（会用 git 的话）

```bash
cd stat-escape-vn
git init
git add .
git commit -m "stat-escape v3.1"
git branch -M main
git remote add origin https://github.com/<你的用户名>/stat-escape.git
git push -u origin main
```

推送后按「第四节」开启 Pages 即可。

---

## 八、Gitee 镜像（国内访问更快）

GitHub Pages 在国内偶尔不稳定，可以同时放一份到 Gitee：

1. https://gitee.com 注册并**实名认证**（必须）。
2. 新建仓库 `stat-escape`（公开）。
3. 上传同一批文件。
4. 仓库页 → **服务** → **Gitee Pages** → 分支 `master`/`main` → **启动**。
5. 得到 `https://你的用户名.gitee.io/stat-escape/`。

> 注意：Gitee 免费版每次推送后需要在后台**手动点「更新」**才会重新部署，不自动更新。

---

## 九、给学生的说明（可直接复制）

> 打开链接 `https://你的用户名.github.io/stat-escape/` 即可开始。
> 建议用电脑 Chrome / Edge，手机也能玩。
> 进度自动存在你自己的浏览器里，换设备不会同步；成绩单可以下载成图片。
> 如果打不开，换网络或稍后再试（GitHub 偶尔不稳定）。
