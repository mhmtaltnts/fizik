// src/components/ui/success-modal.jsx
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CheckCircle2 } from "lucide-react";

export function SuccessModal({
  isOpen,
  onClose,
  title,
  message,
  buttonText = "Tamam",
}) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <div className="flex flex-col items-center gap-4">
            <CheckCircle2 className="h-12 w-12 text-green-500" />
            <DialogTitle className="text-center">{title}</DialogTitle>
          </div>
          <DialogDescription className="text-center">
            {message}
          </DialogDescription>
        </DialogHeader>
        <div className="mt-4 flex justify-center">
          <Button onClick={onClose} className="px-8">
            {buttonText}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
