import { useEffect, useState } from "react";
import Toast from "react-bootstrap/Toast";

interface ToastOptions { title: string; message: string }

const ToastManager: { triggerToast: ((options: ToastOptions) => void) | null } = {
  triggerToast: null,
};

function ToastAlert() {
  const [show, setShow] = useState(false);
  const [message, setMessage] = useState("");
  const [title, setTitle] = useState("");

  useEffect(() => {
    ToastManager.triggerToast = ({ message, title }) => {
      setMessage(message);
      setShow(true);
      setTitle(title);
    };
    return () => {
      ToastManager.triggerToast = null;
    };
  }, []);

  return (
    <Toast
      onClose={() => setShow(false)}
      show={show}
      delay={5000}
      autohide
      style={{ zIndex: 2, position: "fixed", top: 10, right: 10 }}
    >
      <Toast.Header>
        <strong className="me-auto">{title}</strong>
      </Toast.Header>
      <Toast.Body>{message}</Toast.Body>
    </Toast>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const toast = (options: ToastOptions) => {
  if (ToastManager.triggerToast) {
    ToastManager.triggerToast(options);
  } else {
    console.error("ToastAlert is not mounted yet!");
  }
};

export default ToastAlert;
