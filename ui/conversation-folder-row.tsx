// Adapted from Vantaloom/plugin-conversations v3.3.6, GPL-3.0. Modified 2026-12-28 for the standalone folder panel.
import * as React from "react"
import {
  EllipsisIcon, FolderIcon, FolderOpenIcon, FolderPlusIcon, PencilIcon, Trash2Icon,
} from "lucide-react"

import {
  ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuSeparator, ContextMenuTrigger,
} from "@vantaloom/ui/components/context-menu"
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@vantaloom/ui/components/dropdown-menu"
import { MarqueeText } from "@vantaloom/ui/components/marquee-text"
import { cn } from "@vantaloom/ui/lib/utils"
import { Slot } from "@vantaloom/workbench-kernel"
import {
  FOLDER_TREE_DRAG_ATTRS, useDragClickGuard, useLongPressDrag, useWorkbenchDragSnapshot,
} from "@vantaloom/plugin-sdk/plugins/drag-drop/api"
import { type FolderRow, RowHoverButton, useFlyoutRetain } from "@vantaloom/plugin-sdk/plugins/sidebar/api"
import { useT } from "@vantaloom/plugin-sdk/shared/i18n"
import { MENU_CONTENT_CLASS } from "@vantaloom/plugin-sdk/shared/menu"

import {
  FOLDER_SLOTS, type ConversationFolderContext, type ConversationFolderMenuContext,
} from "./folder-slots"
import { NS } from "./i18n"

export type ConversationFolderRowProps = Required<React.ComponentProps<typeof FolderRow>> & {
  scope: "conversations"
  onExpand: () => void
}

export function ConversationFolderRow({
  id, name, parentFolderId, scope, open, count, onToggle, onExpand, onRename, onCreateSubfolder, onDelete, buildDragPayload,
}: ConversationFolderRowProps) {
  const _t = useT(NS)
  const retainContext = useFlyoutRetain()
  const retainDropdown = useFlyoutRetain()
  const row = React.useRef<HTMLDivElement>(null)
  const drag = useWorkbenchDragSnapshot()
  const dragging = drag.active && drag.item?.sidebarScope === scope &&
    drag.item.sidebarNodeKind === "folder" && drag.item.id === id
  const suppressClick = useDragClickGuard()
  const handlePointerDown = useLongPressDrag({ getRowElement: () => row.current, buildPayload: buildDragPayload })
  const [renaming, setRenaming] = React.useState(false)
  const renameRequested = React.useRef(false)

  // 等菜单交还焦点再挂载输入框，避免自动聚焦触发一次空的失焦提交。
  function closeAutoFocus(event: Event) {
    if (!renameRequested.current) return
    event.preventDefault()
    renameRequested.current = false
    setRenaming(true)
  }

  const context: ConversationFolderContext = {
    scope, folderId: id, folderName: name, parentFolderId, open, count,
    expand: onExpand,
  }
  function menu(menuKind: ConversationFolderMenuContext["menuKind"]) {
    const Item = menuKind === "context" ? ContextMenuItem : DropdownMenuItem
    const Separator = menuKind === "context" ? ContextMenuSeparator : DropdownMenuSeparator
    return (
      <>
        <Slot<ConversationFolderMenuContext>
          id={FOLDER_SLOTS.folderMenu}
          context={{ ...context, menuKind, Item, Separator }}
        />
        <Item onSelect={onCreateSubfolder}>
          <FolderPlusIcon />
          {_t("action.newSubfolder")}
        </Item>
        <Item onSelect={() => { renameRequested.current = true }}>
          <PencilIcon />
          {_t("action.rename")}
        </Item>
        <Separator />
        <Item variant="destructive" onSelect={onDelete}>
          <Trash2Icon />
          {_t("action.deleteFolder")}
        </Item>
      </>
    )
  }

  const Icon = open ? FolderOpenIcon : FolderIcon
  if (renaming) {
    return (
      <div className="flex items-center gap-2 px-3 py-1 text-body">
        <Icon className="size-4 shrink-0 text-muted-foreground" />
        <input
          autoFocus
          aria-label={_t("action.rename")}
          defaultValue={name}
          onFocus={(event) => event.currentTarget.select()}
          onBlur={(event) => {
            const next = event.currentTarget.value.trim()
            setRenaming(false)
            if (next && next !== name) onRename(next)
          }}
          onKeyDown={(event) => {
            event.stopPropagation()
            if (event.nativeEvent.isComposing) return
            if (event.key === "Escape") event.currentTarget.value = name
            if (event.key === "Enter" || event.key === "Escape") {
              event.preventDefault()
              event.currentTarget.blur()
            }
          }}
          className="min-w-0 flex-1 rounded-sm bg-background px-1 text-foreground ring-1 ring-ring/40 outline-none select-text"
        />
      </div>
    )
  }

  return (
    <ContextMenu onOpenChange={retainContext}>
      <ContextMenuTrigger asChild>
        <div
          ref={row}
          {...{
            [FOLDER_TREE_DRAG_ATTRS.folderHeader]: id,
            [FOLDER_TREE_DRAG_ATTRS.folderName]: name,
            [FOLDER_TREE_DRAG_ATTRS.rowId]: id,
            [FOLDER_TREE_DRAG_ATTRS.rowKind]: "folder",
            [FOLDER_TREE_DRAG_ATTRS.rowSection]: "folder-list",
            [FOLDER_TREE_DRAG_ATTRS.rowFolder]: parentFolderId,
          }}
          className={cn(
            "group/folder relative flex items-center rounded-lg text-body text-foreground/80 hover:bg-muted hover:text-foreground data-[state=open]:bg-muted",
            dragging && "opacity-35 ring-1 ring-dashed ring-border"
          )}
        >
          <button
            type="button"
            aria-expanded={open}
            onPointerDown={handlePointerDown}
            onClick={() => { if (!suppressClick()) onToggle() }}
            className="flex min-w-0 flex-1 items-center gap-2 rounded-lg px-3 py-1 text-left"
          >
            <Icon className="size-4 shrink-0 text-muted-foreground" />
            <MarqueeText className="flex-1">{name}</MarqueeText>
            <span className="text-micro text-muted-foreground tabular-nums">{count}</span>
          </button>
          <div className="pointer-events-none absolute right-1 flex items-center gap-0.5 rounded-md bg-background opacity-0 group-hover/folder:pointer-events-auto group-hover/folder:opacity-100 focus-within:pointer-events-auto focus-within:opacity-100 has-[[aria-expanded=true]]:pointer-events-auto has-[[aria-expanded=true]]:opacity-100">
            <Slot<ConversationFolderContext> id={FOLDER_SLOTS.folderActions} context={context} />
            <DropdownMenu onOpenChange={retainDropdown}>
              <DropdownMenuTrigger asChild>
                <RowHoverButton label={_t("action.more")}><EllipsisIcon /></RowHoverButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className={MENU_CONTENT_CLASS} onCloseAutoFocus={closeAutoFocus}>
                {menu("dropdown")}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </ContextMenuTrigger>
      <ContextMenuContent className={MENU_CONTENT_CLASS} onCloseAutoFocus={closeAutoFocus}>
        {menu("context")}
      </ContextMenuContent>
    </ContextMenu>
  )
}
