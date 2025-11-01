import { createContext, useContext, useEffect } from "react";

type ModelContextType = {
  onClose: () => void;
};

const ModalContext = createContext<ModelContextType>({
  onClose: () => {},
});

export const Modal = ({
  isOpen,
  onClose,
  children,
}: {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
}) => {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  if (!isOpen) return null;
  return (
    <ModalContext.Provider value={{ onClose }}>
      <div
        className="fixed inset-0 flex items-center justify-center bg-black/50 z-50"
        onClick={onClose}
      >
        <div
          className="bg-white rounded-2xl shadow-lg p-4 w-96 animate-fadeIn"
          onClick={(e) => e.stopPropagation()}
        >
          {children}
        </div>
      </div>
    </ModalContext.Provider>
  );
};

Modal.Header = function ModalHeader({ title }: { title: string }) {
  const { onClose } = useContext(ModalContext);
  return (
    <div className="flex justify-between items-center border-b pb-2 mb-2">
      <h2 className="text-xl font-bold">{title}</h2>
      <button onClick={onClose} className="text-gray-500 hover:text-black">
        ✕
      </button>
    </div>
  );
};

Modal.Body = function ModalBody({ children }: { children: React.ReactNode }) {
  return <div className="mb-4">{children}</div>;
};

Modal.Footer = function ModalFooter({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="flex justify-end space-x-2">{children}</div>;
};

// Custom modal bileşenleri oluşturma
