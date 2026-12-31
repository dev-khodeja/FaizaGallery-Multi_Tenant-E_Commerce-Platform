import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error('UI error:', error, info);
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4 text-center gap-3">
        <h1 className="text-xl font-semibold text-gray-800">Something went wrong</h1>
        <p className="text-gray-500 text-sm">Please try again.</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-2 px-5 py-2 rounded-md bg-gray-900 text-white text-sm"
        >
          Reload page
        </button>
      </div>
    );
  }
}
