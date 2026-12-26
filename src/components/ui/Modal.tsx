import { Modal as BootstrapModal } from "react-bootstrap";
import type { ReactNode } from "react";

export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
  size,
  variant = "form",
  busy = false,
}: {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  footer?: ReactNode;
  size?: "sm" | "lg" | "xl";
  variant?: "form" | "confirmation";
  busy?: boolean;
}) {
  return (
    <BootstrapModal
      show={open}
      onHide={() => {
        if (!busy) onClose();
      }}
      size={size}
      centered
      backdrop={variant === "confirmation" ? "static" : true}
      keyboard={!busy}
    >
      <BootstrapModal.Header closeButton={!busy}>
        {title && <BootstrapModal.Title>{title}</BootstrapModal.Title>}
      </BootstrapModal.Header>
      <BootstrapModal.Body>{children}</BootstrapModal.Body>
      {footer && <BootstrapModal.Footer>{footer}</BootstrapModal.Footer>}
    </BootstrapModal>
  );
}
