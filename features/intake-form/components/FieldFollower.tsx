"use client";

import { FC, useEffect, useRef } from "react";
import { useController, useWatch } from "react-hook-form";

type FieldFollowerProps = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  control: any;
  from: string; // the field to watch
  to: string; // the field that copies its value
};

const FieldFollower: FC<FieldFollowerProps> = ({ control, from, to }) => {
  const source = useWatch({ control, name: from });
  const target = useController({ name: to, control });
  const previous = useRef(source);

  useEffect(() => {
    if (source && source !== previous.current) {
      target.field.onChange(source);
    }
    previous.current = source;
  }, [source, target.field]);

  return null;
};

export default FieldFollower;
