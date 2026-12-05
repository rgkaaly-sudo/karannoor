import React from "react";

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || "Unexpected application error.",
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("App ErrorBoundary:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: "100dvh",
            display: "grid",
            placeItems: "center",
            padding: 24,
            background: "#0b1120",
            color: "#f8fafc",
            textAlign: "center",
            fontFamily: "Plus Jakarta Sans, system-ui, sans-serif",
          }}
        >
          <div
            style={{
              maxWidth: 420,
              padding: 24,
              borderRadius: 18,
              border: "1px solid #233044",
              background: "#151e31",
            }}
          >
            <h2 style={{ fontSize: "1.2rem", fontWeight: 800, marginBottom: 8 }}>
              Something went wrong
            </h2>
            <p style={{ fontSize: "0.9rem", color: "#cbd5e1", marginBottom: 16 }}>
              Please refresh the page to continue studying on Karanoor.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              style={{
                background: "#5a4bda",
                color: "#fff",
                border: "none",
                padding: "10px 18px",
                borderRadius: 10,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Reload Karanoor
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
