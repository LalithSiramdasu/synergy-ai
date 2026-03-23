import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Card } from './Card';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = { hasError: false };

  public static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('UI rendering error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto mt-10 w-full max-w-3xl px-4">
          <Card>
            <h2 className="text-xl font-bold text-rose-200">Something went wrong</h2>
            <p className="mt-2 text-sm text-slate-300">
              The interface encountered an unexpected error. Please refresh the page.
            </p>
          </Card>
        </div>
      );
    }

    return this.props.children;
  }
}
