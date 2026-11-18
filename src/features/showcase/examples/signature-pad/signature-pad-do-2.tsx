import { SignaturePad, useSignatureHistory } from "@/ui/components/signature-pad";
import * as React from "react";

export function SignaturePadDo2Example(): React.JSX.Element {
  const signature = useSignatureHistory();
  return <SignaturePad strokes={signature.strokes} onChange={signature.onChange} size="lg" />;
}
