import { useState, useEffect, useRef } from 'react';
import { ShieldAlert, Image as ImageIcon } from 'lucide-react';

interface SafeEmailFrameProps {
  html: string;
}

export function SafeEmailFrame({ html }: SafeEmailFrameProps) {
  const [loadImages, setLoadImages] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  // When loadImages changes or html changes, update iframe content
  useEffect(() => {
    if (!iframeRef.current) return;
    
    // Create a Blob containing the HTML with a CSP meta tag
    const csp = loadImages 
      ? "default-src 'none'; style-src 'unsafe-inline'; img-src * data: blob:;"
      : "default-src 'none'; style-src 'unsafe-inline'; img-src data: blob:;";
      
    // Inject CSP and base target
    const safeHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta http-equiv="Content-Security-Policy" content="${csp}">
          <base target="_blank">
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; margin: 0; padding: 16px; color: #333; background: #fff; word-break: break-word; }
            a { color: #0066cc; }
            img { max-width: 100%; height: auto; }
          </style>
        </head>
        <body>
          ${html}
        </body>
      </html>
    `;

    const blob = new Blob([safeHtml], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    
    iframeRef.current.src = url;

    return () => {
      URL.revokeObjectURL(url);
    };
  }, [html, loadImages]);

  // Handle dynamic height resizing
  const handleLoad = () => {
    if (iframeRef.current && iframeRef.current.contentWindow) {
      try {
        const height = iframeRef.current.contentWindow.document.body.scrollHeight;
        iframeRef.current.style.height = `${Math.max(height, 200)}px`;
      } catch (e) {
        // Cross-origin restriction might block access if sandboxing is too strict, but blob URL usually allows it if same origin or if no allow-same-origin is provided it might fail.
        // We'll set a default minimum height.
        iframeRef.current.style.height = '600px';
      }
    }
  };

  const hasRemoteImages = html.includes('<img') && html.match(/src=["'](http|https):\/\//i);

  return (
    <div className="flex flex-col gap-4">
      {hasRemoteImages && !loadImages && (
        <div className="flex items-center justify-between bg-muted/20 border border-border/40 rounded p-3">
          <div className="flex items-center gap-3">
            <ShieldAlert className="w-4 h-4 text-primary" />
            <span className="text-xs text-foreground/80">Remote content blocked to protect your privacy.</span>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setLoadImages(true)}
              className="px-3 py-1.5 bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 rounded transition-colors text-xs font-semibold flex items-center gap-2"
            >
              <ImageIcon className="w-3.5 h-3.5" />
              Load Images
            </button>
            <button 
              onClick={() => alert("Remote images can reveal that an email has been opened and may expose network information (like your IP address) to external tracking servers.")}
              className="px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground/80 transition-colors"
            >
              Why?
            </button>
          </div>
        </div>
      )}
      
      <div className="bg-white rounded border border-border/40 overflow-hidden">
        <iframe
          ref={iframeRef}
          sandbox="allow-popups allow-popups-to-escape-sandbox"
          onLoad={handleLoad}
          className="w-full border-none min-h-[400px]"
          title="Email Content"
        />
      </div>
    </div>
  );
}
