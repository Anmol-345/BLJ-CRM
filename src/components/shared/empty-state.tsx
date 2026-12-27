import * as React from "react";
import { ReceiptText } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <Card className="p-6 md:p-8 text-center flex flex-col items-center gap-3">
      <div className="w-12 h-12 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-primary dark:text-dark-primary flex items-center justify-center">
        <ReceiptText className="w-5 h-5" />
      </div>
      <div>
        <h3 className="text-[15px] font-semibold text-light-on-surface dark:text-dark-on-surface">
          {title}
        </h3>
        <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
          {description}
        </p>
      </div>
      {actionLabel && onAction ? (
        <Button variant="secondary" size="sm" onClick={onAction}>
          {actionLabel}
        </Button>
      ) : null}
    </Card>
  );
}
