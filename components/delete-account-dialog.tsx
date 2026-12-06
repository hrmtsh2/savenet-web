"use client"

import { useState, useTransition } from "react"
import { signOut } from "next-auth/react"
import { toast } from "sonner"
import { deleteAccount } from "@/app/actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

export function DeleteAccountDialog() {
  const [open, setOpen] = useState(false)
  const [confirmation, setConfirmation] = useState("")
  const [pending, startTransition] = useTransition()

  function confirmDeletion() {
    startTransition(async () => {
      const result = await deleteAccount(confirmation)
      if ("error" in result) {
        toast.error(result.error)
        return
      }
      await signOut({ redirect: false })
      window.location.assign("/login")
    })
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (pending) return
        setOpen(nextOpen)
        if (!nextOpen) setConfirmation("")
      }}
    >
      <DialogTrigger render={<Button type="button" variant="destructive" />}>
        Delete account
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete your SaveNet account?</DialogTitle>
          <DialogDescription>
            This permanently deletes your saved posts, labels, chats, settings, digests, and stored thumbnails. Your sign-in-provider account will also be deleted. Other web sessions will sign out on their next session check; the extension will clear its token and local retry/log data the next time it checks in.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-2">
          <label htmlFor="delete-account-confirmation" className="text-sm font-medium">
            Type DELETE to confirm
          </label>
          <Input
            id="delete-account-confirmation"
            autoComplete="off"
            value={confirmation}
            onChange={(event) => setConfirmation(event.target.value)}
          />
        </div>
        <DialogFooter>
          <DialogClose render={<Button type="button" variant="ghost" disabled={pending} />}>
            Cancel
          </DialogClose>
          <Button
            type="button"
            variant="destructive"
            onClick={confirmDeletion}
            disabled={pending || confirmation !== "DELETE"}
          >
            {pending ? "Deleting account..." : "Permanently delete account"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
