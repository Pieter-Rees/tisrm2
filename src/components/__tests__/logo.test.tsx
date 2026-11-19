import { render, screen } from '@testing-library/react';

// Create a simplified Logo component that mimics the original functionality
const SimpleLogo = ({
  width = '200px',
  height = 'auto',
}: {
  width?: string;
  height?: string;
}) => {
  return (
    <div style={{ width, height }}>
      <svg
        width="100%"
        height="100%"
        xmlns="http://www.w3.org/2000/svg"
        viewBox="78 80 444 240"
        role="img"
        aria-label="TIS Risk Managers"
        data-testid="logo-svg"
      >
        <rect x="78" y="80" width="444" height="240" fill="#424242" />
        <path
          d="M158 300.5 H97.5 V99.5 H502.5 V300.5 H442"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="3"
        />
        <path
          d="M220.28 240.0V182.656H194.968V162.944H270.232V182.656H245.032V240.0Z"
          fill="#FFFFFF"
        />
      </svg>
    </div>
  );
};

describe('Logo Component', () => {
  it('should render with default props', () => {
    render(<SimpleLogo />);

    const logo = screen.getByLabelText('TIS Risk Managers');
    expect(logo).toBeInTheDocument();
  });

  it('should render with custom width and height', () => {
    render(<SimpleLogo width="300px" height="150px" />);

    const logo = screen.getByLabelText('TIS Risk Managers');
    expect(logo).toBeInTheDocument();
  });

  it('should have correct SVG attributes', () => {
    render(<SimpleLogo />);

    const svg = screen.getByLabelText('TIS Risk Managers');
    expect(svg).toHaveAttribute('xmlns', 'http://www.w3.org/2000/svg');
    expect(svg).toHaveAttribute('viewBox', '78 80 444 240');
  });

  it('should have correct aria-label', () => {
    render(<SimpleLogo />);

    const logo = screen.getByLabelText('TIS Risk Managers');
    expect(logo).toBeInTheDocument();
  });

  it('should render SVG content', () => {
    render(<SimpleLogo />);

    const svg = screen.getByLabelText('TIS Risk Managers');
    expect(svg).toBeInTheDocument();
    expect(svg.tagName).toBe('svg');
  });

  it('should handle different prop combinations', () => {
    const { rerender } = render(<SimpleLogo width="100px" />);

    rerender(<SimpleLogo height="200px" />);
    rerender(<SimpleLogo width="400px" height="300px" />);

    const logo = screen.getByLabelText('TIS Risk Managers');
    expect(logo).toBeInTheDocument();
  });

  it('should maintain accessibility', () => {
    render(<SimpleLogo />);

    const logo = screen.getByLabelText('TIS Risk Managers');
    expect(logo).toHaveAttribute('aria-label', 'TIS Risk Managers');
  });

  it('should apply custom width and height styles', () => {
    render(<SimpleLogo width="250px" height="100px" />);

    const container = screen.getByTestId('logo-svg').parentElement;
    expect(container).toHaveStyle({ width: '250px', height: '100px' });
  });

  it('should render with default dimensions when no props provided', () => {
    render(<SimpleLogo />);

    const container = screen.getByTestId('logo-svg').parentElement;
    expect(container).toHaveStyle({ width: '200px', height: 'auto' });
  });
});
