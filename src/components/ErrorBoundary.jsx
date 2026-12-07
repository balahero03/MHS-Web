import React from 'react'
import { RotateCw } from 'lucide-react'
import '../pages/NotFound.css'

// If a page throws while rendering, show a way out instead of a blank screen.
// App.jsx keys it by address, so moving to another page starts fresh.
class ErrorBoundary extends React.Component {
    state = { failed: false }

    static getDerivedStateFromError() {
        return { failed: true }
    }

    componentDidCatch(error, info) {
        console.error('page crashed', error, info.componentStack)
    }

    render() {
        if (!this.state.failed) return this.props.children
        return (
            <div className="container nf" role="alert">
                <div className="nf-card">
                    <p className="nf-code">1/0</p>
                    <p className="nf-math">this page divided by zero</p>
                    <h1>Something went wrong.</h1>
                    <p className="nf-lead">Reloading usually fixes it. If you were registering, nothing was sent unless you saw &ldquo;You&rsquo;re registered!&rdquo;.</p>
                    <div className="nf-actions">
                        <button type="button" className="nf-btn nf-btn-solid" onClick={() => window.location.reload()}><RotateCw size={16} /> Reload the page</button>
                        <a href="/" className="nf-btn">Back to home</a>
                    </div>
                </div>
            </div>
        )
    }
}

export default ErrorBoundary
