"use client";

import { FC, useEffect, useRef } from "react";
import { useController, useWatch } from "react-hook-form";

type ResetOnChangeProps = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  control: any;
  parent: string;
  child: string;
  // Optional: clear only when this result changes (not on every new value)
  getKey?: (value: unknown) => unknown;
};

const ResetOnChange: FC<ResetOnChangeProps> = ({
  control,
  parent,
  child,
  getKey,
}) => {
  const parentValue = useWatch({ control, name: parent });
  const { field } = useController({ control, name: child });
  const { onChange } = field;
  const key = getKey ? getKey(parentValue) : parentValue;
  const previous = useRef(key);

  useEffect(() => {
    if (previous.current !== key) {
      previous.current = key;
      onChange("");
    }
  }, [key, onChange]);

  return null;
};

export default ResetOnChange;
