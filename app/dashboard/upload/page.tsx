import { UploadForm } from "@/components/dashboard/upload-form";

export default function UploadPage() {
  return (
    <div className="p-8 max-w-lg">
      <h1 className="text-base font-bold tracking-tight mb-8">Upload Mix</h1>
      <UploadForm />
    </div>
  );
}
