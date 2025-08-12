import React, { createContext, useContext, useState, ReactNode } from "react";
import Modal from "react-modal";
import { ToastContainer, Toast, ToastType } from "../components/Toast";
import { X } from "lucide-react";

// Set the app element for accessibility
if (typeof window !== "undefined") {
  Modal.setAppElement("#root");
}

interface ModalOptions {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  type?: "danger" | "warning" | "info";
  onConfirm?: () => void;
}

interface NotificationContextType {
  showToast: (message: string, type?: ToastType, duration?: number) => void;
  showModal: (options: ModalOptions) => Promise<boolean>;
}

const NotificationContext = createContext<NotificationContextType | undefined>(
  undefined
);

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error(
      "useNotification must be used within a NotificationProvider"
    );
  }
  return context;
};

export const NotificationProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [modalState, setModalState] = useState<{
    isOpen: boolean;
    options: ModalOptions;
    resolve?: (value: boolean) => void;
  }>({ isOpen: false, options: { title: "", message: "" } });

  const showToast = (
    message: string,
    type: ToastType = "info",
    duration: number = 5000
  ) => {
    const id = Math.random().toString(36).substr(2, 9);
    const newToast: Toast = { id, message, type };
    setToasts((prev) => [...prev, newToast]);

    setTimeout(() => {
      removeToast(id);
    }, duration);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  };

  const showModal = (options: ModalOptions): Promise<boolean> => {
    return new Promise((resolve) => {
      setModalState({
        isOpen: true,
        options,
        resolve,
      });
    });
  };

  const handleModalConfirm = () => {
    if (modalState.options.onConfirm) {
      modalState.options.onConfirm();
    }
    modalState.resolve?.(true);
    setModalState((prev) => ({ ...prev, isOpen: false }));
  };

  const handleModalCancel = () => {
    modalState.resolve?.(false);
    setModalState((prev) => ({ ...prev, isOpen: false }));
  };

  const getButtonColor = (type: string = "info") => {
    switch (type) {
      case "danger":
        return "bg-red-600 hover:bg-red-700 focus:ring-red-500";
      case "warning":
        return "bg-yellow-600 hover:bg-yellow-700 focus:ring-yellow-500";
      case "info":
        return "bg-blue-600 hover:bg-blue-700 focus:ring-blue-500";
      default:
        return "bg-blue-600 hover:bg-blue-700 focus:ring-blue-500";
    }
  };

  const modalStyles = {
    overlay: {
      backgroundColor: "rgba(0, 0, 0, 0.75)",
      zIndex: 1000,
    },
    content: {
      top: "50%",
      left: "50%",
      right: "auto",
      bottom: "auto",
      marginRight: "-50%",
      transform: "translate(-50%, -50%)",
      padding: "0",
      border: "none",
      borderRadius: "12px",
      maxWidth: "500px",
      width: "90%",
    },
  };

  return (
    <NotificationContext.Provider value={{ showToast, showModal }}>
      {children}
      <ToastContainer toasts={toasts} onRemove={removeToast} />

      <Modal
        isOpen={modalState.isOpen}
        onRequestClose={handleModalCancel}
        style={modalStyles}
        contentLabel={modalState.options.title}
      >
        <div className="bg-white rounded-lg p-6">
          <div className="flex justify-between items-start mb-4">
            <h3 className="text-lg font-medium text-gray-900">
              {modalState.options.title}
            </h3>
            <button
              onClick={handleModalCancel}
              className="text-gray-400 hover:text-gray-600 focus:outline-none"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          <div className="mb-6">
            <p className="text-sm text-gray-500">
              {modalState.options.message}
            </p>
          </div>

          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
            <button
              onClick={handleModalCancel}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              {modalState.options.cancelText || "Cancel"}
            </button>
            <button
              onClick={handleModalConfirm}
              className={`px-4 py-2 text-sm font-medium text-white rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 ${getButtonColor(
                modalState.options.type
              )}`}
            >
              {modalState.options.confirmText || "Confirm"}
            </button>
          </div>
        </div>
      </Modal>
    </NotificationContext.Provider>
  );
};
