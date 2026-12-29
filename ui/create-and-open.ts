// Adapted from Vantaloom/plugin-conversations v3.3.6, GPL-3.0. Modified 2026-12-28 to support folder targets.
import type { Context } from "@vantaloom/workbench-kernel"
import { resolveInitialConversationPool } from "@vantaloom/plugin-sdk/plugins/acp/api"
import type { NewConversationTarget } from "@vantaloom/plugin-sdk/plugins/conversation-list/extension-points"
import type { ConversationFolderContext } from "./folder-slots"

export function createAndOpen(ctx: Context, target: NewConversationTarget, folder?: ConversationFolderContext) {
  // 选择智能体期间，目标文件夹可能已被删除。
  if (folder && !ctx.conversations.folders().some((f) => f.id === folder.folderId)) return
  const pool = target.trackMode && target.connectionPoolKey
    ? target
    : resolveInitialConversationPool(ctx, target.runtime, target.machine)
  let record
  try {
    record = ctx.conversations.create({
      machine: target.machine,
      runtime: target.runtime,
      runtimeName: target.runtimeName,
      trackMode: pool.trackMode,
      connectionPoolKey: pool.connectionPoolKey,
      launchConfigJson: target.launchConfigJson,
      temporary: target.temporary,
    })
  } catch {
    // 断开连接时会话服务已提示错误。
    return
  }
  if (folder) {
    // 3.3.6 的 create 没有 folderId，服务会按会话 ID 顺序提交这两次写入。
    ctx.conversations.update(record.id, { folderId: folder.folderId })
    folder.expand()
  }
  ctx.shell.navigate(`/conversations/${record.id}`)
  ctx.shell.record("conversations", `新建对话 -> ${target.machineName ?? "本机"} · ${target.runtimeName}`)
}
