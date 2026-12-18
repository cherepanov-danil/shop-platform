import { Component } from 'react'
import { Link } from 'react-router'

class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, info) {
    console.error('ErrorBoundary поймал ошибку:', error, info)
  }

  componentDidUpdate(prevProps) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false, error: null })
    }
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null })
  }

  render() {
    if (this.state.hasError) {
      return (
        <section className="details narrow error-boundary">
          <h2>Что-то пошло не так</h2>
          <p>Произошла ошибка при отображении страницы.</p>
          {this.state.error?.message && (
            <p className="error">{this.state.error.message}</p>
          )}
          <div className="cart-actions" style={{ marginTop: 16 }}>
            <button type="button" onClick={this.handleReset}>
              Попробовать снова
            </button>
            <Link to="/">← На главную</Link>
          </div>
        </section>
      )
    }
    return this.props.children
  }
}

export default ErrorBoundary