import React from "react";

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Error caught by boundary:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-slate-50">
          <div className="rounded-lg bg-white p-8 text-center shadow">
            <h2 className="mb-4 text-2xl font-bold text-slate-900">
              Bir Hata Oluştu
            </h2>
            <p className="mb-6 text-slate-600">
              Sayfa yüklenirken bir sorun oluştu.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="rounded bg-blue-600 px-6 py-2 text-white hover:bg-blue-700"
            >
              Yeniden Yükle
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
