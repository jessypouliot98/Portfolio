import type { ReactNode } from "react";
export default function Layout({children}: {children: ReactNode}) {
  return <html lang="en"><body style={{maxWidth: 900, margin:"3rem auto", padding:"0 1rem", fontFamily:"system-ui"}}>{children}</body></html>;
}
