# 文件夹新建会话

适用于 Vantaloom 接口 1.2、官方「对话」3.3.6。安装包带有已编译的前端和完整源码。

1. 解压后，在「已安装插件」里挂载开发目录，选择包含 `plugin.json` 的 `folder-conversations` 目录。
2. 启用「文件夹新建会话」。如果之前挂载过旧示例，请先停用它。
3. 右键会话文件夹，选「在此文件夹新建会话」，选择智能体。也可点击行尾的「+」或「…」。空文件夹和嵌套文件夹均可用。
4. 停用本插件可恢复原面板。

插件通过 `sidebar.panel.conversations` 替换会话列表面板，复用官方会话行、智能体选择器、会话服务和侧栏树。其他同时替换该面板的插件会竞争同一个位置。官方面板后续的布局变更需要在这里同步。

会话服务按会话 ID 排队执行创建和归入文件夹两次写入。若创建成功但归入失败，服务会提示错误，会话可能出现在文件夹外。

## 扩展

其他插件可以通过 `ctx.ui.contributeSlot` 注册 `sidebar.conversations.folder-menu` 和 `sidebar.conversations.folder-actions`。前者的 `menuKind` 区分 `context` 和 `dropdown`，普通菜单项使用上下文提供的 `Item` 和 `Separator`。两处都提供当前文件夹 ID、名称、父 ID、展开状态、数量及展开方法。类型定义见 `ui/folder-slots.ts`。

## 构建

将 [Vantaloom-plugins 的 plugin-sdk 分支](https://github.com/Vantaloom/Vantaloom-plugins/tree/plugin-sdk) 检出到同级的 `Vantaloom-ui` 目录。此版本使用 SDK 快照 `97deed5855e9affc743ab003979613106c5e0e5c`。在插件目录使用 Node.js 24 执行

```sh
npm install --prefix ../Vantaloom-ui/sdk/web
node ../Vantaloom-ui/sdk/web/node_modules/typescript/bin/tsc -p .
node ../Vantaloom-ui/sdk/web/check.mjs
node --import ../Vantaloom-ui/sdk/web/test.mjs --test "ui/**/*.test.ts"
node ../Vantaloom-ui/sdk/web/build.mjs
```

会话列表、筛选和拖放逻辑基于 [Vantaloom/plugin-conversations v3.3.6](https://github.com/Vantaloom/plugin-conversations/tree/v3.3.6/plugins/builtin.conversations/ui/list) 改编，2026-12-28 修改为独立面板，加入文件夹操作插槽和新建会话功能。采用 GNU GPL v3，见 LICENSE。图标许可见 LICENSE-lucide。
