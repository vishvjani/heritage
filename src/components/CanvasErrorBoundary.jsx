import React from 'react';

export default class CanvasErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="canvas-fallback">
          <span className="eyebrow">3D VIEWPORT NOTICE</span>
          <h3>Unable to initialize WebGL scene</h3>
          <p>Please check hardware acceleration or reload the architectural experience.</p>
          <button
            type="button"
            className="btn-gold"
            onClick={() => this.setState({ hasError: false })}
          >
            RETRY 3D SCENE
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
