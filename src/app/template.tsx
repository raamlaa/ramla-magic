/** Re-mounts on every navigation, so each page gets a short entrance. */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="rz-page">{children}</div>;
}
