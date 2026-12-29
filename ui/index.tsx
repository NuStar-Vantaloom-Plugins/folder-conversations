import { PlusIcon, SquarePenIcon } from "lucide-react"
import { type Context, Seam } from "@vantaloom/workbench-kernel"
import { NewConversationButton, NewConversationContextSubMenu } from "@vantaloom/plugin-sdk/plugins/conversation-list/api"
import {
  CONVERSATION_LIST_SEAMS, type NewConversationMenuProps, type NewConversationTarget,
} from "@vantaloom/plugin-sdk/plugins/conversation-list/extension-points"
import { useFlyoutRetain } from "@vantaloom/plugin-sdk/plugins/sidebar/api"
import { registerMessages, useT } from "@vantaloom/plugin-sdk/shared/i18n"
import { MENU_CONTENT_CLASS } from "@vantaloom/plugin-sdk/shared/menu"
import { DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger } from "@vantaloom/ui/components/dropdown-menu"

import { MESSAGES, NS } from "./i18n"

import { ConversationsInnerPanel } from "./conversations-panel"
import { FOLDER_SLOTS, type ConversationFolderContext, type ConversationFolderMenuContext } from "./folder-slots"
import { createAndOpen } from "./create-and-open"

export const inject = ["ui", "conversations", "shell", "tabs", "machines"]

function FolderAction({ pick }: NewConversationMenuProps) {
  const t = useT(NS)
  const retain = useFlyoutRetain()
  return (
    <NewConversationButton trigger="row" label={t("folder.create")} onPick={pick} onOpenChange={retain}>
      <PlusIcon />
    </NewConversationButton>
  )
}

function FolderMenu({ kind, pick }: NewConversationMenuProps & { kind: "context" | "dropdown" }) {
  const t = useT(NS)
  if (kind === "context") {
    return <NewConversationContextSubMenu label={t("folder.create")} icon={<SquarePenIcon />} onPick={pick} />
  }
  return (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger><SquarePenIcon />{t("folder.create")}</DropdownMenuSubTrigger>
      <DropdownMenuSubContent className={MENU_CONTENT_CLASS}>
        <Seam<NewConversationMenuProps> id={CONVERSATION_LIST_SEAMS.newConversationMenu} props={{ pick }} />
      </DropdownMenuSubContent>
    </DropdownMenuSub>
  )
}

export function apply(ctx: Context) {
  ctx.effect(() => registerMessages(NS, MESSAGES))
  ctx.ui.override(CONVERSATION_LIST_SEAMS.conversationsPanel, ConversationsInnerPanel)
  const pickIn = (folder: ConversationFolderContext) => (target: NewConversationTarget) =>
    createAndOpen(ctx, target, folder)

  ctx.ui.contributeSlot<ConversationFolderContext>(FOLDER_SLOTS.folderActions, {
    id: "folder-conversation.create",
    render: (folder) => <FolderAction pick={pickIn(folder)} />,
  })
  ctx.ui.contributeSlot<ConversationFolderMenuContext>(FOLDER_SLOTS.folderMenu, {
    id: "folder-conversation.create",
    render: (folder) => <FolderMenu kind={folder.menuKind} pick={pickIn(folder)} />,
  })
}
