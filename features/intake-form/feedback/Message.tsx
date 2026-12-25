import BodyText from "@/components/elements/text/BodyText";

export default function Message({ text }: { text: string }) {
  return (
    <div className="min-h-screen bg-white">
      <main className="mx-auto max-w-md p-6 text-center">
        <BodyText>{text}</BodyText>
      </main>
    </div>
  );
}
