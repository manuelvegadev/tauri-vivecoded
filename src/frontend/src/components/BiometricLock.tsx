import { useState, useEffect, useCallback, type ReactNode } from "react";
import { checkStatus, authenticate } from "@tauri-apps/plugin-biometric";
import { Fingerprint, Lock, AlertCircle } from "lucide-react";
import { isAndroid } from "../lib/platform";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";

interface Props {
  children: ReactNode;
}

type LockState =
  | { status: "checking" }
  | { status: "unlocked" }
  | { status: "locked" }
  | { status: "unavailable"; reason: string }
  | { status: "error"; message: string };

export default function BiometricLock({ children }: Props) {
  const [state, setState] = useState<LockState>({ status: "checking" });

  const checkBiometric = useCallback(async () => {
    const android = await isAndroid();
    if (!android) {
      setState({ status: "unlocked" });
      return;
    }

    try {
      const status = await checkStatus();
      if (!status.isAvailable) {
        const reason =
          status.errorCode === "biometryNotEnrolled"
            ? "No biometrics enrolled. Please enroll in device settings."
            : "Biometric authentication is not available on this device.";
        setState({ status: "unavailable", reason });
        return;
      }
      setState({ status: "locked" });
    } catch (e) {
      setState({
        status: "error",
        message: e instanceof Error ? e.message : "Failed to check biometric status",
      });
    }
  }, []);

  const handleAuthenticate = useCallback(async () => {
    try {
      await authenticate("Authenticate to access your todos");
      setState({ status: "unlocked" });
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      if (!msg.toLowerCase().includes("cancel")) {
        setState({ status: "error", message: msg });
      }
    }
  }, []);

  useEffect(() => {
    checkBiometric();
  }, [checkBiometric]);

  if (state.status === "checking") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Checking security...</div>
      </div>
    );
  }

  if (state.status === "unlocked") {
    return <>{children}</>;
  }

  if (state.status === "unavailable") {
    return (
      <>
        <div className="p-3 bg-yellow-50 border-b border-yellow-200 text-xs text-yellow-800 flex items-center gap-2">
          <AlertCircle className="h-3 w-3 flex-shrink-0" />
          {state.reason}
        </div>
        {children}
      </>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
            {state.status === "error" ? (
              <AlertCircle className="h-6 w-6 text-destructive" />
            ) : (
              <Lock className="h-6 w-6 text-primary" />
            )}
          </div>
          <CardTitle>
            {state.status === "error" ? "Authentication Error" : "App Locked"}
          </CardTitle>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          {state.status === "error" && (
            <p className="text-sm text-destructive">{state.message}</p>
          )}
          <p className="text-sm text-muted-foreground">Authenticate to access your todos</p>
          <Button onClick={handleAuthenticate} className="w-full">
            <Fingerprint className="h-4 w-4 mr-2" />
            Authenticate
          </Button>
          {state.status === "error" && (
            <Button variant="ghost" onClick={checkBiometric} className="w-full">
              Retry
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
