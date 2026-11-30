import { brandPaths } from './brand-marks';

function Brand({ name, size = 24, ...props }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}><path d={brandPaths[name]} /></svg>;
}

export const AppleLogo = props => <Brand name="apple" {...props} />;
export const WindowsLogo = props => <Brand name="windows" {...props} />;
