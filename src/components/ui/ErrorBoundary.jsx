import { Component } from 'react'

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    console.error('[ErrorBoundary]', error, info)
  }

  render() {
    if (this.state.error) {
      return (
        <div className="flex flex-col gap-4 p-6 text-center">
          <p className="text-alert font-bold text-lg">Error al renderizar</p>
          <pre className="text-muted text-xs text-left bg-card border border-border rounded-xl p-4 overflow-auto whitespace-pre-wrap">
            {this.state.error.message}
            {'\n\n'}
            {this.state.error.stack}
          </pre>
          <button
            onClick={() => this.setState({ error: null })}
            className="text-primary text-sm underline"
          >
            Reintentar
          </button>
        </div>
      )
    }
    return this.props.children
  }
}
