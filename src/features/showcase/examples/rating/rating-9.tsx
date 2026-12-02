import { Button } from "@/ui/components/button";
import { Field } from "@/ui/components/field";
import { Rating } from "@/ui/components/rating";
import { Textarea } from "@/ui/components/textarea";
import * as React from "react";
import { Text, View } from "react-native";

import { ignorePress, itemAt, type NonEmpty } from "../example-support";

/** What the card says back for each score, 0 to 5. */
const REPLIES: NonEmpty<string> = [
  "Tap a star to rate.",
  "Sorry it went badly.",
  "Sorry it fell short.",
  "Thanks, noted.",
  "Glad you liked it.",
  "Wonderful, thank you!",
];

export function Rating9Example(): React.JSX.Element {
  const [value, setValue] = React.useState<number>(0);
  const [comment, setComment] = React.useState<string>("");
  return (
    <View className="gap-3">
      <Rating value={value} onChange={setValue} size="lg" accessibilityLabel="Your rating" />
      <Text className="font-sans text-body text-foreground">{itemAt(REPLIES, Math.ceil(value))}</Text>
      <Field label="Comment" optional="optional">
        <Textarea value={comment} onChange={setComment} size="sm" />
      </Field>
      <Button label="Post review" disabled={value === 0} onPress={ignorePress} />
    </View>
  );
}
