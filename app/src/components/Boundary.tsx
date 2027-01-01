import { Component, type ReactNode } from "react";

interface Props {
  children: ReactNode;
  fallback: ReactNode;
  /** Try the children again when this changes, such as after new data arrives. */
  retryOn?: unknown;
  onError?: () => void;
}

/** Shows `fallback` when something inside fails to draw, instead of leaving a blank page. */
export default class Boundary extends Component<Props, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onError?.(); }
  componentDidUpdate(prev: Props) {
    if (this.state.failed && prev.retryOn !== this.props.retryOn) this.setState({ failed: false });
  }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}
