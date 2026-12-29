// Adapted from Vantaloom/plugin-conversations v3.3.6, GPL-3.0. Modified 2026-12-28 for the standalone folder panel.
import { Seam } from "@vantaloom/workbench-kernel"
import { TREE_DOT_X, type TreeNode } from "@vantaloom/plugin-sdk/plugins/sidebar/api"
import type { WorkbenchDragPayload } from "@vantaloom/plugin-sdk/plugins/drag-drop/api"
import type { SidebarConversation } from "@vantaloom/plugin-sdk/plugins/conversation-list/contract"
import {
  CONVERSATION_LIST_SEAMS, type ConversationRowActions, type ConversationRowAppearance, type ConversationRowProps,
} from "@vantaloom/plugin-sdk/plugins/conversation-list/extension-points"

export interface ConversationTreeOptions {
  items: SidebarConversation[]
  activeRoute: string
  routeOf: (conversation: SidebarConversation) => string
  onOpen: (conversation: SidebarConversation) => void
  actionsFor: (conversation: SidebarConversation) => ConversationRowActions
  scope: ConversationRowProps["scope"]
  appearance?: ConversationRowAppearance
  revealChildren?: boolean
  dragSection?: ConversationRowProps["dragSection"]
  buildDragPayload?: (
    conversation: SidebarConversation,
    dragSection: NonNullable<ConversationRowProps["dragSection"]>
  ) => WorkbenchDragPayload | null
}

function flattenUnrevealedConversations(
  items: ReadonlyArray<SidebarConversation>
): SidebarConversation[] {
  const visited = new Set<string>()
  const out: SidebarConversation[] = []
  const walk = (list: ReadonlyArray<SidebarConversation>, expectedArchived?: boolean) => {
    for (const c of list) {
      if (visited.has(c.id)) continue
      visited.add(c.id)
      const isArch = Boolean(c.archived)
      if (expectedArchived === undefined || isArch === expectedArchived) {
        out.push({ ...c, children: undefined })
      }
      if (c.children && c.children.length > 0) {
        walk(c.children, expectedArchived ?? isArch)
      }
    }
  }
  walk(items)
  return out
}

/** 把会话（连同分支 / 子代理）变成文件树节点；行走 sidebar.conversation.row 缝。 */
export function conversationTreeNodes(options: ConversationTreeOptions): TreeNode[] {
  const {
    items, activeRoute, routeOf, onOpen, actionsFor, scope, appearance,
    dragSection = "loose", buildDragPayload,
  } = options
  const revealChildren = options.revealChildren ?? true
  const effectiveItems =
    !revealChildren && items.some((c) => c.children && c.children.length > 0)
      ? flattenUnrevealedConversations(items)
      : items
  return effectiveItems.map((conversation) => ({
    key: conversation.id,
    anchorX: TREE_DOT_X,
    anchorHalf: 3,
    makeWaySlot:
      scope.kind === "agents" && buildDragPayload
        ? {
            scope: "conversations",
            rowKind: "item",
            id: conversation.id,
            section: dragSection,
            folderId: conversation.folderId ?? "",
          }
        : undefined,
    row: (
      <Seam<ConversationRowProps>
        id={CONVERSATION_LIST_SEAMS.conversationRow}
        props={{
          conversation,
          active: activeRoute === routeOf(conversation),
          onOpen: () => onOpen(conversation),
          actions: actionsFor(conversation),
          scope,
          appearance,
          dragSection,
          buildDragPayload: buildDragPayload ? () => buildDragPayload(conversation, dragSection) : undefined,
        }}
      />
    ),
    children:
      revealChildren && conversation.children && conversation.children.length > 0
        ? conversationTreeNodes({ ...options, items: conversation.children })
        : undefined,
  }))
}
