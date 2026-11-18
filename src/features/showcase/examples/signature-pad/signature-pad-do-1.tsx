import { Button } from "@/ui/components/button";
import { SignaturePad, useSignatureHistory } from "@/ui/components/signature-pad";
import * as React from "react";
import { View } from "react-native";

export function SignaturePadDo1Example(): React.JSX.Element {
  const signature = useSignatureHistory();
  return (
    <View className="gap-2">
      <SignaturePad strokes={signature.strokes} onChange={signature.onChange} />
      <Button label="Clear" variant="ghost" size="sm" onPress={signature.clear} />
    </View>
  );
}
