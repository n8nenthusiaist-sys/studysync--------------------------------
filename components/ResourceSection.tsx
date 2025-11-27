import React, { useState, useRef } from 'react';
import { FileText, Link as LinkIcon, Image as ImageIcon, Download, Plus, Sparkles, X, Loader, Upload } from 'lucide-react';
import { Resource, User } from '../types';
import { summarizeResource } from '../services/geminiService';

interface ResourceSectionProps {
  resources: Resource[];
  onAddResource: (resource: Resource) => void;
  currentUser: User;
}

const ResourceSection: React.FC<ResourceSectionProps> = ({ resources, onAddResource, currentUser }) => {
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [summarizingId, setSummarizingId] = useState<string | null>(null);
  const [summaryResult, setSummaryResult] = useState<{id: string, text: string} | null>(null);
  
  // Upload Form State
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const mapMimeToType = (mime: string): Resource['type'] => {
    if (mime.includes('pdf')) return 'pdf';
    if (mime.includes('image')) return 'image';
    if (mime.includes('word') || mime.includes('document')) return 'doc';
    return 'doc'; // default
  };

  const handleUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) return;

    const type = mapMimeToType(selectedFile.type);
    // Create a blob URL for the uploaded file to make it accessible in this session
    const objectUrl = URL.createObjectURL(selectedFile);

    const resource: Resource = {
      id: `r${Date.now()}`,
      name: selectedFile.name,
      type: type,
      url: objectUrl,
      uploadedBy: currentUser.name,
      date: 'Току-що'
    };
    onAddResource(resource);
    setIsUploadOpen(false);
    setSelectedFile(null);
  };

  const handleDownload = (resource: Resource) => {
    // Create a temporary anchor to trigger download
    const link = document.createElement('a');
    link.href = resource.url;
    link.download = resource.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSummarize = async (resource: Resource) => {
    setSummarizingId(resource.id);
    const summary = await summarizeResource(resource.name, resource.type);
    setSummaryResult({ id: resource.id, text: summary });
    setSummarizingId(null);
  };

  const getIcon = (type: Resource['type']) => {
    switch (type) {
      case 'pdf': return <FileText size={24} className="text-red-500" />;
      case 'link': return <LinkIcon size={24} className="text-blue-500" />;
      case 'image': return <ImageIcon size={24} className="text-purple-500" />;
      default: return <FileText size={24} className="text-slate-500" />;
    }
  };

  return (
    <div className="p-6 bg-white h-full overflow-y-auto relative">
      <div className="flex justify-between items-center mb-6">
        <h3 className="font-bold text-slate-800 text-lg">Споделени ресурси</h3>
        <button 
          onClick={() => setIsUploadOpen(true)}
          className="flex items-center text-sm bg-slate-900 text-white px-3 py-2 rounded-md hover:bg-slate-700 transition-colors"
        >
          <Plus size={16} className="mr-1" /> Качи
        </button>
      </div>

      <div className="space-y-3">
        {resources.length === 0 ? (
          <div className="text-center py-10 text-slate-400">
            <FileText size={48} className="mx-auto mb-3 opacity-20" />
            <p>Все още няма споделени ресурси.</p>
          </div>
        ) : (
          resources.map(res => (
            <div key={res.id} className="border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors group">
              <div className="flex items-center p-3">
                <div className="p-2 bg-slate-100 rounded-md mr-3">
                  {getIcon(res.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-slate-900 truncate">{res.name}</h4>
                  <p className="text-xs text-slate-500">
                    Добавено от {res.uploadedBy} • {res.date}
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <button 
                    onClick={() => handleSummarize(res)}
                    disabled={summarizingId === res.id}
                    className="p-2 text-indigo-500 hover:bg-indigo-50 rounded-full transition-all"
                    title="Генерирай AI резюме"
                  >
                    {summarizingId === res.id ? <Loader size={20} className="animate-spin"/> : <Sparkles size={20} />}
                  </button>
                  <button 
                    onClick={() => handleDownload(res)}
                    className="p-2 text-slate-400 hover:text-orange-600 hover:bg-orange-50 rounded-full transition-all"
                    title="Изтегли"
                  >
                    <Download size={20} />
                  </button>
                </div>
              </div>
              
              {/* Summary Display */}
              {summaryResult?.id === res.id && (
                <div className="mx-3 mb-3 mt-1 bg-indigo-50 p-3 rounded-md border border-indigo-100 relative">
                   <button 
                    onClick={() => setSummaryResult(null)}
                    className="absolute top-2 right-2 text-indigo-300 hover:text-indigo-500"
                   >
                     <X size={14} />
                   </button>
                   <h5 className="text-xs font-bold text-indigo-800 mb-1 flex items-center">
                     <Sparkles size={12} className="mr-1"/> AI Резюме
                   </h5>
                   <div className="text-xs text-indigo-900 whitespace-pre-line">
                     {summaryResult.text}
                   </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Upload Modal */}
      {isUploadOpen && (
        <div className="absolute inset-0 bg-white/95 z-10 flex flex-col items-center justify-center p-6 backdrop-blur-sm">
           <div className="w-full max-w-sm bg-white p-6 rounded-xl shadow-lg border border-slate-100">
             <h3 className="text-lg font-bold mb-4">Качи файл</h3>
             <form onSubmit={handleUpload} className="space-y-4">
               <div 
                  className="border-2 border-dashed border-slate-300 rounded-lg p-8 text-center hover:bg-slate-50 transition-colors cursor-pointer"
                  onClick={() => fileInputRef.current?.click()}
               >
                 <input 
                   ref={fileInputRef}
                   type="file" 
                   className="hidden" 
                   onChange={handleFileSelect}
                 />
                 <Upload size={32} className="mx-auto text-slate-400 mb-2" />
                 <p className="text-sm text-slate-600 font-medium">
                   {selectedFile ? selectedFile.name : "Натиснете за избор на файл"}
                 </p>
                 <p className="text-xs text-slate-400 mt-1">PDF, Документи, Изображения</p>
               </div>

               <div className="flex space-x-3 pt-2">
                 <button 
                  type="button" 
                  onClick={() => {
                    setIsUploadOpen(false);
                    setSelectedFile(null);
                  }} 
                  className="flex-1 py-2 border border-slate-300 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors"
                 >
                   Отказ
                 </button>
                 <button 
                  type="submit" 
                  disabled={!selectedFile}
                  className="flex-1 py-2 bg-slate-900 text-white rounded-lg text-sm font-bold hover:bg-slate-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                 >
                   Качи
                 </button>
               </div>
             </form>
           </div>
        </div>
      )}
    </div>
  );
};

export default ResourceSection;