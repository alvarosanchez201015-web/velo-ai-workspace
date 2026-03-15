import React from 'react';

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null, errorInfo: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
        console.error("Uncaught error:", error, errorInfo);
        this.setState({ errorInfo });
    }

    render() {
        if (this.state.hasError) {
            return (
                <div className="min-h-screen bg-[#191C1F] text-white flex flex-col items-center justify-center p-8 font-sans">
                    <div className="bg-[#22282F] p-8 rounded-3xl border border-red-500/20 max-w-2xl w-full shadow-2xl">
                        <h1 className="text-3xl font-bold text-red-500 mb-4">System Critical Failure</h1>
                        <p className="text-gray-400 mb-6">The application encountered a fatal runtime error.</p>

                        <div className="bg-[#191C1F] p-4 rounded-xl border border-white/5 overflow-auto max-h-[400px] mb-6">
                            <code className="text-red-400 block mb-2 font-mono text-sm">{this.state.error && this.state.error.toString()}</code>
                            {this.state.errorInfo && (
                                <pre className="text-gray-500 text-xs font-mono whitespace-pre-wrap">
                                    {this.state.errorInfo.componentStack}
                                </pre>
                            )}
                        </div>

                        <button
                            onClick={() => window.location.reload()}
                            className="px-6 py-3 bg-[#7F84F6] hover:bg-[#6c71e0] text-white rounded-xl font-bold transition-all"
                        >
                            Reboot System
                        </button>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
