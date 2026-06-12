import { TreePine } from "lucide-react";

export default function Header() {
  return (
    <header className="bg-green-700">
      <div className="flex items-center gap-2 px-6 py-3">
        <TreePine className="h-6 w-6 text-white" />
        <p className="text-base font-semibold text-white">
          IMA - Instituto do Meio Ambiente
        </p>
      </div>
    </header>
  );
}
