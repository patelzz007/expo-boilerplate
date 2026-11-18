import UploadIcon from "lucide-react-native/icons/upload";
import { Alert } from "@/ui/components/alert";
import { Button } from "@/ui/components/button";
import { Progress } from "@/ui/components/progress";
import * as React from "react";
import { Text, View } from "react-native";
import { formatFileSize, useFileUpload, type UploadFile } from "@/ui/lib/use-file-upload";

import { useSimulatedUploads } from "./file-upload-simulation";

const PERCENT = 100;

export function FileUpload5Example(): React.JSX.Element {
  const upload = useFileUpload({ maxFiles: 5 });
  useSimulatedUploads(upload);
  const choose = React.useCallback((): void => {
    upload.openPicker().catch((): void => {
      // The picker could not open: nothing was picked.
    });
  }, [upload]);
  return (
    <View className="gap-3">
      <Button label="Choose files" icon={UploadIcon} variant="outline" onPress={choose} />
      {upload.files.map((file: UploadFile): React.JSX.Element => (
        <View key={file.id} className="gap-2 rounded-card border border-border bg-card p-3">
          <View className="flex-row items-center gap-2">
            <Text numberOfLines={1} className="flex-1 font-sans-medium text-body text-foreground">
              {file.name}
            </Text>
            <Text className="font-sans text-caption text-muted-foreground">
              {file.size === null ? "" : formatFileSize(file.size)}
            </Text>
          </View>
          {file.status === "uploading" ? (
            <Progress value={(file.progress ?? 0) * PERCENT} accessibilityLabel={`Uploading ${file.name}`} size="sm" />
          ) : null}
          {file.status === "error" ? <Alert tone="error" message={file.error ?? "The upload failed."} /> : null}
          {file.status === "done" ? (
            <Text className="font-sans text-caption text-success-foreground">Uploaded</Text>
          ) : null}
        </View>
      ))}
    </View>
  );
}
