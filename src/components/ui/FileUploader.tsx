import { useRef } from 'react';
import { Button } from './button';
import { UploadCloud } from 'lucide-react';
import { MboxCoordinator } from '@/lib/parser/coordinator';

export function FileUploader() {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const coordinator = new MboxCoordinator(file);
      await coordinator.start();
    }
  };

  return (
    <div>
      <input 
        type="file" 
        accept=".mbox" 
        className="hidden" 
        ref={fileInputRef} 
        onChange={handleFileChange}
      />
      <Button size="sm" onClick={() => fileInputRef.current?.click()} className="gap-2">
        <UploadCloud className="w-4 h-4" />
        Upload MBOX
      </Button>
    </div>
  );
}
