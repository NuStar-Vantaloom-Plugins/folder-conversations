import type * as React from "react"
import type { MenuItemComponent } from "@vantaloom/plugin-sdk/plugins/conversation-list/extension-points"

export const FOLDER_SLOTS = {
  folderActions: "sidebar.conversations.folder-actions",
  folderMenu: "sidebar.conversations.folder-menu",
} as const

export interface ConversationFolderContext {
  scope: "conversations"
  /** 当前文件夹本身的 id，空文件夹也有。 */
  folderId: string
  folderName: string
  /** 顶层为空字符串。 */
  parentFolderId: string
  open: boolean
  /** 当前分组中包含子文件夹在内的会话数。 */
  count: number
  /** 在插件向文件夹加入会话后展开它。 */
  expand: () => void
}

export interface ConversationFolderMenuContext extends ConversationFolderContext {
  /** 普通项用 Item / Separator。子菜单按 menuKind 选择对应的菜单组件。 */
  menuKind: "context" | "dropdown"
  Item: MenuItemComponent
  Separator: React.ComponentType
}
