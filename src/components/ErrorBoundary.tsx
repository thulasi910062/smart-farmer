import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F5F4EC] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white rounded-2xl border border-[#174D32]/15 p-8 space-y-4 text-center">
            <h1 className="text-2xl font-bold text-[#174D32]">Something went wrong</h1>
            <p className="text-sm text-[#526358] break-words">{this.state.message}</p>
            <button
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.reload();
              }}
              className="px-5 py-2.5 rounded-lg bg-[#174D32] text-white text-sm font-semibold cursor-pointer"
            >
              Reload Smart Farmer
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
