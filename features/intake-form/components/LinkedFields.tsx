// "use client";

// import { FC, useEffect, useRef } from "react";
// import { useController, useWatch } from "react-hook-form";

// type LinkedFieldsProps = {
//   // eslint-disable-next-line @typescript-eslint/no-explicit-any
//   control: any;
//   a: string; // name of the first field
//   b: string; // name of the second field
// };

// type Side = "a" | "b";

// const LinkedFields: FC<LinkedFieldsProps> = ({ control, a, b }) => {
//   const valueA = useWatch({ control, name: a });
//   const valueB = useWatch({ control, name: b });
//   const fieldA = useController({ name: a, control });
//   const fieldB = useController({ name: b, control });

//   const previousA = useRef(valueA);
//   const previousB = useRef(valueB);
//   const lastEdited = useRef<Side | null>(null);
//   const pending = useRef<{ side: Side; value: string } | null>(null);
//   // If the two already differ when the page opens, the person chose that
//   const stopped = useRef(Boolean(valueA && valueB && valueA !== valueB));

//   useEffect(() => {
//     const changed: Side[] = [];
//     if (valueA !== previousA.current) changed.push("a");
//     if (valueB !== previousB.current) changed.push("b");
//     previousA.current = valueA;
//     previousB.current = valueB;

//     changed.forEach((side) => {
//       const value = side === "a" ? valueA : valueB;

//       // 1. This change is our own copy, not the person's edit
//       if (pending.current?.side === side && pending.current.value === value) {
//         pending.current = null;
//         return;
//       }
//       if (stopped.current || !value) return;

//       // 2. The other field was edited after the first one: stop copying
//       if (lastEdited.current && lastEdited.current !== side) {
//         stopped.current = true;
//         return;
//       }
//       lastEdited.current = side;

//       // 3. Copy the value into the other field
//       const otherValue = side === "a" ? valueB : valueA;
//       if (otherValue !== value) {
//         const other: Side = side === "a" ? "b" : "a";
//         pending.current = { side: other, value };
//         (other === "a" ? fieldA : fieldB).field.onChange(value);
//       }
//     });
//   }, [valueA, valueB, fieldA.field, fieldB.field]);

//   return null;
// };

// export default LinkedFields;
