import { getFileType } from "@/ui-kit-logic";
import { FileType } from "@/ui/components/file-type";
import * as React from "react";

export function FileTypeDo1Example(): React.JSX.Element {
  return <FileType type={getFileType("Q3 report.pdf")} className="self-center" />;
}
