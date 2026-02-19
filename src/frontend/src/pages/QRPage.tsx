import { useState, useEffect, useRef } from "react";
import { scan, Format, cancel } from "@tauri-apps/plugin-barcode-scanner";
import { getCurrentWebviewWindow } from "@tauri-apps/api/webviewWindow";
import { Copy, Loader2, QrCode, X } from "lucide-react";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { isDesktop } from "../lib/platform";

export default function QRPage() {
  const [scanning, setScanning] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [resultFormat, setResultFormat] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [onDesktop, setOnDesktop] = useState(false);
  const loaderTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    isDesktop().then(setOnDesktop);
    return () => {
      if (loaderTimer.current) clearTimeout(loaderTimer.current);
    };
  }, []);

  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const appContainer = document.getElementById("app-container");
    const webview = getCurrentWebviewWindow();

    if (scanning) {
      webview.setBackgroundColor({ r: 0, g: 0, b: 0, a: 0 });
      html.style.background = "transparent";
      body.style.background = "transparent";
      if (appContainer) appContainer.style.background = "transparent";
    } else {
      webview.setBackgroundColor(null);
      html.style.background = "";
      body.style.background = "";
      if (appContainer) appContainer.style.background = "";
    }
    return () => {
      webview.setBackgroundColor(null);
      html.style.background = "";
      body.style.background = "";
      if (appContainer) appContainer.style.background = "";
    };
  }, [scanning]);

  const handleScan = async () => {
    setLoading(true);
    setResult(null);
    setResultFormat(null);
    setError(null);

    // Start camera in background while page stays visible with button spinner
    const scanPromise = scan({ windowed: true, formats: Object.values(Format) });

    // Once camera is ready, switch to scanning UI (transparent + cancel button)
    loaderTimer.current = setTimeout(() => {
      setLoading(false);
      setScanning(true);
    }, 600);

    try {
      const scanned = await scanPromise;
      setResult(scanned.content);
      setResultFormat(scanned.format);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      if (!msg.toLowerCase().includes("cancel")) {
        setError(msg);
      }
    } finally {
      if (loaderTimer.current) clearTimeout(loaderTimer.current);
      setScanning(false);
      setLoading(false);
    }
  };

  const handleCancel = () => {
    if (loaderTimer.current) clearTimeout(loaderTimer.current);
    setScanning(false);
    setLoading(false);
    cancel().catch(() => {});
  };

  const handleCopy = async () => {
    if (!result) return;
    await navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      {/* Cancel overlay: visible once camera is showing */}
      {scanning && (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-end"
          style={{ background: "transparent", paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
        >
          <button
            onClick={handleCancel}
            className="mb-12 flex items-center gap-2 bg-black/70 text-white px-8 py-4 rounded-full text-base font-medium"
          >
            <X className="h-5 w-5" />
            Cancel
          </button>
        </div>
      )}

      <div className={scanning ? "invisible" : ""}>
        <div className="max-w-2xl mx-auto space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <QrCode className="h-5 w-5" />
                Code Scanner
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {onDesktop ? (
                <div className="flex flex-col items-center gap-3 py-8 text-center">
                  <QrCode className="h-12 w-12 text-muted-foreground/40" />
                  <p className="text-sm font-medium">Not available on macOS</p>
                  <p className="text-sm text-muted-foreground">
                    Code scanning requires a camera and is only supported on Android.
                  </p>
                </div>
              ) : (
                <>
                  <p className="text-sm text-muted-foreground">
                    Uses the device camera to scan QR codes, barcodes, and more.
                  </p>

                  <div className="flex gap-2">
                    <Button onClick={handleScan} disabled={loading}>
                      {loading ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Opening...
                        </>
                      ) : (
                        "Start Scanning"
                      )}
                    </Button>
                  </div>

                  {error && (
                    <div className="text-sm text-destructive p-2 rounded bg-destructive/10">{error}</div>
                  )}

                  {result && (
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium">Scanned Result:</p>
                        {resultFormat && <Badge variant="secondary">{resultFormat}</Badge>}
                      </div>
                      <div className="flex items-center gap-2 p-3 rounded border bg-muted">
                        <p className="text-sm flex-1 break-all">{result}</p>
                        <Button size="sm" variant="ghost" onClick={handleCopy}>
                          <Copy className="h-4 w-4" />
                          {copied ? "Copied!" : "Copy"}
                        </Button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
