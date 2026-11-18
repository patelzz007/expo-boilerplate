import { Button } from "@/ui/components/button";
import * as React from "react";
import { Text, View } from "react-native";
import { useFileUpload } from "@/ui/lib/use-file-upload";

export function FileUploadDo1Example(): React.JSX.Element {
  const upload = useFileUpload({ accept: ["application/pdf"] });
  const choose = React.useCallback((): void => {
    upload.openPicker().catch((): void => {
      // Nothing was picked.
    });
  }, [upload]);
  return (
    <View className="gap-1">
      <Button label="Choose file" variant="outline" onPress={choose} />
      <Text className="font-sans text-caption text-muted-foreground">PDF, up to 10 MB.</Text>
    </View>
  );
}
