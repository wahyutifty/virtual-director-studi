import React, { useState, useRef, useEffect } from 'react';
import { 
  Upload, Wand2, Play, Pause, Copy, ExternalLink, 
  Image as ImageIcon, Video, Mic, Home, ShoppingBag, 
  AlertCircle, Loader2, X, CheckCircle2, ChevronDown, 
  RefreshCw, Sparkles, ArrowRight, FileText, Speaker, 
  Images, Music, FileDown, Monitor, Smartphone, Users, 
  MessageCircle, Trash2, User
} from 'lucide-react';
import { Inputs, Shot, Metadata, FileData } from './types';
import { CONTENT_STYLES, STORY_FLOWS, LANGUAGES, SCRIPT_STYLES, VOICE_OPTIONS } from './constants';
import { ensureString, safeArray, useJSZip, copyTextToClipboard, base64ToArrayBuffer, pcmToWav } from './utils';
import { GeminiService } from './services/geminiService';

// --- FUNGSI PEMANGGIL EXTENSION ---
const generateWithExtension = (prompt: string): Promise<string> => {
  return new Promise((resolve, reject) => {
    // 1. Siapkan penerima hasil
    const handleResult = (event: any) => {
      window.removeEventListener("TENTATIF_IMAGE_RECEIVED", handleResult);
      if (event.detail && event.detail.imageUrl) {
        resolve(event.detail.imageUrl); // Sukses
      } else {
        reject("Gagal menerima gambar dari extension");
      }
    };

    // 2. Pasang telinga
    window.addEventListener("TENTATIF_IMAGE_RECEIVED", handleResult);

    // 3. Teriakkan perintah ke Extension
    // Timeout 60 detik jaga-jaga kalau extension macet
    setTimeout(() => {
        window.removeEventListener("TENTATIF_IMAGE_RECEIVED", handleResult);
        reject("Timeout: Extension tidak merespon dalam 60 detik.");
    }, 60000);

    const event = new CustomEvent("TENTATIF_GENERATE", { 
      detail: { prompt: prompt } 
    });
    window.dispatchEvent(event);
  });
};

// --- HELPER COMPONENTS ---

const TypewriterText = ({ text }: { text: string }) => {
    const [displayedText, setDisplayedText] = useState('');
    
    useEffect(() => {
        let index = 0;
        let isDeleting = false;
        let timeout: any;

        const animate = () => {
            if (!isDeleting && index <= text.length) {
                setDisplayedText(text.substring(0, index));
                index++;
                timeout = setTimeout(animate, 100);
            } else if (isDeleting && index >= 0) {
                setDisplayedText(text.substring(0, index));
                index--;
                timeout = setTimeout(animate, 50);
            } else if (index > text.length) {
                isDeleting = true;
                timeout = setTimeout(animate, 2000); 
            } else if (index < 0) {
                isDeleting = false;
                timeout = setTimeout(animate, 500); 
            }
        };

        animate();
        return () => clearTimeout(timeout);
    }, [text]);

    return (
        <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">
            {displayedText}
            <span className="animate-pulse text-indigo-600 ml-1">|</span>
        </span>
    );
};

const WelcomeModal = ({ onClose }: { onClose: () => void }) => {
    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-4 animate-in fade-in duration-500">
            <div className="bg-white/90 backdrop-blur-2xl border border-white/80 shadow-[0_20px_50px_rgba(8,_112,_184,_0.3)] rounded-[2rem] p-8 max-w-sm w-full relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-500"></div>
                
                <div className="text-center mb-6">
                    <h2 className="text-2xl font-black text-slate-900 tracking-tight mb-1">Hallo Affiliator 136</h2>
                    <p className="text-slate-500 text-xs font-medium uppercase tracking-widest">Welcome to Future Studio</p>
                </div>
                
                <div className="space-y-3 mb-8">
                    <a href="https://youtu.be/VLf_9JVS_6I" target="_blank" rel="noreferrer" className="flex items-center gap-3 p-3 bg-white border border-slate-200 rounded-xl hover:border-indigo-400 hover:shadow-md transition-all group">
                        <div className="bg-red-50 text-red-600 p-2 rounded-lg group-hover:bg-red-100 transition-colors"><Monitor size={16} /></div>
                        <span className="text-sm font-bold text-slate-700 group-hover:text-indigo-600">Tutorial Desktop</span>
                    </a>
                    <a href="https://youtu.be/BtZdJQkF-Ro" target="_blank" rel="noreferrer" className="flex items-center gap-3 p-3 bg-white border border-slate-200 rounded-xl hover:border-indigo-400 hover:shadow-md transition-all group">
                        <div className="bg-blue-50 text-blue-600 p-2 rounded-lg group-hover:bg-blue-100 transition-colors"><Smartphone size={16} /></div>
                        <span className="text-sm font-bold text-slate-700 group-hover:text-indigo-600">Tutorial HP</span>
                    </a>
                    <a href="https://t.me/+0ya6fSZRW_5mZDdl" target="_blank" rel="noreferrer" className="flex items-center gap-3 p-3 bg-white border border-slate-200 rounded-xl hover:border-indigo-400 hover:shadow-md transition-all group">
                        <div className="bg-sky-50 text-sky-600 p-2 rounded-lg group-hover:bg-sky-100 transition-colors"><Users size={16} /></div>
                        <span className="text-sm font-bold text-slate-700 group-hover:text-indigo-600">Group Telegram</span>
                    </a>
                    <a href="https://wa.me/6288985584050" target="_blank" rel="noreferrer" className="flex items-center gap-3 p-3 bg-white border border-slate-200 rounded-xl hover:border-indigo-400 hover:shadow-md transition-all group">
                        <div className="bg-green-50 text-green-600 p-2 rounded-lg group-hover:bg-green-100 transition-colors"><MessageCircle size={16} /></div>
                        <span className="text-sm font-bold text-slate-700 group-hover:text-indigo-600">WA Admin</span>
                    </a>
                </div>

                <div className="text-center">
                    <p className="text-[10px] font-bold text-slate-400 mb-4 bg-slate-50 py-1.5 rounded-lg border border-slate-100 inline-block px-4">
                        ⚠️ 1 USER 1 LINK
                    </p>
                    <button 
                        onClick={onClose}
                        className="w-full py-3.5 bg-slate-900 text-white rounded-xl font-bold text-sm shadow-lg hover:bg-black hover:shadow-xl hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2"
                    >
                        Masuk ke Tool <ArrowRight size={16}/>
                    </button>
                </div>
            </div>
        </div>
    );
};

interface UploadCardProps {
  label: string;
  hasFile: boolean;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  icon?: React.ReactNode;
  fileData?: FileData | null;
  onClear: () => void;
}

const UploadCard: React.FC<UploadCardProps> = ({ label, hasFile, onChange, icon, fileData, onClear }) => {
    const displayIcon = icon || <Upload size={16}/>;
    return (
        <label className={`relative flex flex-col items-center justify-center h-24 rounded-2xl border-2 border-dashed cursor-pointer transition-all duration-300 group overflow-hidden ${hasFile ? 'bg-white border-indigo-300 shadow-md' : 'bg-white/40 border-white/60 hover:border-indigo-300 hover:bg-white/60'}`}>
            {hasFile && fileData ? (
                <div className="absolute inset-0 z-0">
                    <img src={`data:${fileData.mimeType};base64,${fileData.data}`} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" alt="Preview" />
                    <div className="absolute inset-0 bg-indigo-900/30"></div>
                </div>
            ) : null}
            <div className={`mb-1 p-2 rounded-full transition-transform duration-300 group-hover:scale-110 relative z-10 ${hasFile ? 'bg-indigo-500 text-white' : 'bg-white text-slate-400 shadow-sm'}`}>
                {hasFile ? <CheckCircle2 size={16}/> : displayIcon}
            </div>
            <span className={`text-[10px] font-bold relative z-10 ${hasFile ? 'text-white drop-shadow-md' : 'text-slate-500'}`}>{label}</span>
            <input type="file" accept="image/*" onChange={onChange} className="hidden" />
            
            {hasFile && (
                <button 
                    onClick={(e) => { e.preventDefault(); onClear(); }}
                    className="absolute top-1 right-1 z-20 bg-red-500 text-white p-1 rounded-full hover:bg-red-600 shadow-sm"
                >
                    <Trash2 size={10}/>
                </button>
            )}
        </label>
    );
};

const SelectBox = ({ label, icon, value, onChange, options }: any) => (
    <div className="relative group">
        <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-slate-400">{icon}</div>
        <select value={value} onChange={onChange} className="w-full bg-white/50 border border-white/60 rounded-xl pl-9 pr-8 py-3 text-xs text-slate-700 font-bold outline-none focus:bg-white focus:border-indigo-300 shadow-sm appearance-none cursor-pointer transition-all">
            {options.map((o: any) => <option key={o.v} value={o.v}>{o.l}</option>)}
        </select>
        <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-slate-400"><ChevronDown size={12} /></div>
    </div>
);

// --- FALLBACK GENERATOR ---
const generateFallbackPrompt = (tool: string, shot: Shot) => {
    const visual = ensureString(shot.visual_prompt) || "Adegan visual tidak tersedia.";
    const script = ensureString(shot.voiceover_script) || "";
    
    // Translated & Strengthened Negatives
    const negativeBase = "--negative_prompt teks, caption, grafis, watermark, UI, kartun, anime, palsu, distorsi, wajah barat, rambut pirang, orang utuh (kecuali diminta), background asli, background sumber, background input, sisa background, tembok asli";
    const stableNegative = "gerakan berlebihan, morphing, perubahan bentuk produk, tangan aneh, anatomi buruk, glitch, pergerakan kamera cepat, zoom cepat, baju berubah warna, model berubah, baju tidak konsisten";

    switch (tool) {
        case 'dreamina': 
        case 'meta':
            return `${visual}, Very Slow Zoom In, Slow Motion, fotorealistik, 8k, model Indonesia, Baju Konsisten. ${negativeBase}, ${stableNegative}`;
            
        case 'grok': 
            return `${visual}, Very Slow Zoom In --script "${script}" ${negativeBase}, ${stableNegative}`;
            
        default: 
            return visual;
    }
};

interface GlassShotCardProps {
    shot: Shot;
    index: number;
    onRegenerate: (index: number) => void;
    flowLabel: string;
}

const GlassShotCard: React.FC<GlassShotCardProps> = ({ shot, index, onRegenerate, flowLabel }) => {
    const [tool, setTool] = useState<string | null>(null); 
    const [showTools, setShowTools] = useState(false);
    const prompts = shot.platformPrompts || {}; 
    
    const getDisplayPrompt = (t: string) => {
        let p = t === 'dreamina' ? prompts.dreamina : (t === 'grok' ? prompts.grok : prompts.meta);
        if (!p || p === "Prompt loading..." || p.includes("...")) {
            return generateFallbackPrompt(t, shot);
        }
        return ensureString(p);
    };

    const TOOL_LINKS: Record<string, string> = {
        dreamina: "https://dreamina.capcut.com/ai-tool/home",
        grok: "https://grok.com/",
        meta: "https://www.meta.ai/"
    };

    return (
        <div className="group relative bg-white rounded-3xl overflow-hidden shadow-[0_10px_30px_rgb(0,0,0,0.05)] border border-white hover:shadow-[0_20px_40px_rgb(0,0,0,0.1)] transition-all duration-500 hover:-translate-y-2">
            <div className="relative aspect-[9/16] bg-slate-100 overflow-hidden">
                {shot.isLoading ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-indigo-500 bg-slate-50"><Loader2 className="w-8 h-8 animate-spin mb-2" /><span className="text-[10px] font-bold tracking-widest uppercase opacity-50">Rendering</span></div>
                ) : shot.imageUrl ? (
                    <>
                        <img src={shot.imageUrl} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" alt={`Shot ${index + 1}`} />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                        <div className="absolute top-3 left-3 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-[10px] font-bold text-slate-800 shadow-sm">{ensureString(flowLabel)}</div>
                        <button onClick={() => onRegenerate(index)} className="absolute top-3 right-3 bg-white/90 p-2 rounded-full text-slate-600 hover:text-indigo-600 shadow-sm hover:scale-110 transition-all opacity-0 group-hover:opacity-100 z-10"><RefreshCw size={14} /></button>
                    </>
                ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-red-400 text-xs gap-2"><AlertCircle size={20}/><button onClick={() => onRegenerate(index)} className="underline hover:text-red-600 font-medium">Retry</button></div>
                )}
            </div>
            <div className="p-4 bg-white relative z-20">
                {!showTools ? (
                    <button 
                        onClick={() => setShowTools(true)}
                        className="w-full py-3 bg-indigo-600 text-white rounded-xl text-xs font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 hover:shadow-xl transition-all flex items-center justify-center gap-2 group/btn"
                    >
                        <Video size={16} className="group-hover/btn:animate-bounce"/> Hasilkan Video
                    </button>
                ) : (
                    <div className="animate-in slide-in-from-bottom-2 fade-in duration-300">
                         <div className="flex justify-between items-center mb-2 px-1">
                            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">Pilih Platform AI</span>
                            <button onClick={() => { setShowTools(false); setTool(null); }} className="text-slate-400 hover:text-red-500 transition-colors"><X size={14}/></button>
                         </div>
                        <div className="flex gap-1 bg-slate-50 p-1 rounded-xl">
                            {['dreamina', 'grok', 'meta'].map(t => (
                                <button key={t} onClick={() => setTool(tool === t ? null : t)} className={`flex-1 py-2 text-[10px] uppercase font-bold rounded-lg transition-all ${tool === t ? 'bg-white text-indigo-600 shadow-md ring-1 ring-black/5' : 'text-slate-500 hover:bg-white/50 hover:text-slate-700'}`}>{t}</button>
                            ))}
                        </div>
                    </div>
                )}

                {tool && showTools && (
                    <div className="absolute bottom-full left-0 right-0 p-4 bg-white/95 backdrop-blur-xl border-t border-white/50 shadow-2xl rounded-t-3xl animate-in slide-in-from-bottom-2 z-30">
                        <div className="flex justify-between items-center mb-2"><span className="text-[10px] font-bold text-indigo-500 uppercase">{tool} Prompt</span><button onClick={() => setTool(null)} className="text-slate-400 hover:text-slate-600"><X size={14}/></button></div>
                        <div className="h-24 overflow-y-auto custom-scrollbar text-[10px] text-slate-600 font-mono leading-tight mb-3 bg-slate-50 p-2 rounded-lg border border-slate-100">{getDisplayPrompt(tool)}</div>
                        
                        <button onClick={() => {copyTextToClipboard(getDisplayPrompt(tool)); alert('Copied!');}} className="w-full py-2 bg-slate-900 text-white rounded-xl text-[10px] font-bold flex items-center justify-center gap-1 hover:bg-black transition-colors mb-2"><Copy size={12}/> Copy Prompt</button>
                        
                        <a href={TOOL_LINKS[tool]} target="_blank" rel="noreferrer" className="w-full py-2 bg-indigo-600 text-white rounded-xl text-[10px] font-bold flex items-center justify-center gap-1 hover:bg-indigo-700 transition-colors">
                            <ExternalLink size={12}/> Buka {tool.charAt(0).toUpperCase() + tool.slice(1)}
                        </a>
                    </div>
                )}
            </div>
        </div>
    );
};

// --- MAIN APP COMPONENT ---
const App = () => {
  const [showWelcome, setShowWelcome] = useState(true);
  const [apiKey, setApiKey] = useState(process.env.API_KEY || ""); 
  const [selectedStyle, setSelectedStyle] = useState('aesthetic'); 
  useJSZip(); 
  
  const [inputs, setInputs] = useState<Inputs>({
    productImage: null, modelImage: null, backgroundImage: null,
    outfitImages: [null, null, null, null, null, null],
    locationImages: [null, null, null, null, null, null],
    topic: '', mood: 'Soft', language: 'Indonesian', scriptStyle: 'Direct & Clear'
  });
  
  const [storyboard, setStoryboard] = useState<Shot[]>([]);
  const [metadata, setMetadata] = useState<Metadata | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [consistencyContext, setConsistencyContext] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isGeneratingImages, setIsGeneratingImages] = useState(false);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [selectedVoice, setSelectedVoice] = useState('Puck'); 
  const [isPlaying, setIsPlaying] = useState(false);
  
  const [editableScript, setEditableScript] = useState('');
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // AUTO-RESET AUDIO URL WHEN SCRIPT OR VOICE CHANGES
  useEffect(() => {
    setAudioUrl(null);
    setIsPlaying(false);
  }, [editableScript, selectedVoice]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, type: string, index: number | null = null) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = (reader.result as string).split(',')[1];
        const fileData = { data: base64, mimeType: file.type };
        if (type === 'general') setInputs(prev => ({ ...prev, productImage: fileData }));
        else if (type === 'model') setInputs(prev => ({ ...prev, modelImage: fileData }));
        else if (type === 'background') setInputs(prev => ({ ...prev, backgroundImage: fileData }));
        else if (type === 'outfit' && index !== null) {
            const newOutfits = [...inputs.outfitImages];
            newOutfits[index] = fileData;
            setInputs(prev => ({ ...prev, outfitImages: newOutfits }));
        }
        else if (type === 'location' && index !== null) {
            const newLocations = [...inputs.locationImages];
            newLocations[index] = fileData;
            setInputs(prev => ({ ...prev, locationImages: newLocations }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleClearFile = (type: string, index: number | null = null) => {
      if (type === 'general') setInputs(prev => ({ ...prev, productImage: null }));
      else if (type === 'model') setInputs(prev => ({ ...prev, modelImage: null }));
      else if (type === 'background') setInputs(prev => ({ ...prev, backgroundImage: null }));
      else if (type === 'outfit' && index !== null) {
          const newOutfits = [...inputs.outfitImages];
          newOutfits[index] = null;
          setInputs(prev => ({ ...prev, outfitImages: newOutfits }));
      }
      else if (type === 'location' && index !== null) {
          const newLocations = [...inputs.locationImages];
          newLocations[index] = null;
          setInputs(prev => ({ ...prev, locationImages: newLocations }));
      }
  };

  const handleGenerateStoryboard = async () => {
    if (selectedStyle === 'treadmill' && !inputs.outfitImages.some(img => img !== null)) return setError("Upload minimal 1 baju.");
    if (selectedStyle === 'realestate' && !inputs.locationImages.some(img => img !== null)) return setError("Upload minimal 1 foto ruangan.");
    if (selectedStyle !== 'realestate' && CONTENT_STYLES[selectedStyle].inputs.some((i: string) => i.includes('Image')) && !inputs.productImage && selectedStyle !== 'treadmill') return setError("Upload produk utama.");

    setIsAnalyzing(true); setError(null); setProgress('Merancang Strategi...');
    setStoryboard([]); setMetadata(null);

    try {
        const plan = await GeminiService.getCreativePlan(apiKey, selectedStyle, inputs, inputs.topic, inputs.language, inputs.scriptStyle);
        
        const meta = {
            title: ensureString(plan.tiktokMetadata?.description) || "Campaign",
            hashtags: safeArray(plan.tiktokMetadata?.keywords).map((k: string) => `#${ensureString(k)}`).join(' '),
            script_outline: ensureString(plan.tiktokScript)
        };
        setMetadata(meta);
        setEditableScript(meta.script_outline);
        setConsistencyContext(ensureString(plan.consistency_profile));

        // FOR REAL ESTATE: FORCE SHOT COUNT TO MATCH UPLOADED IMAGES
        const validLocationImages = inputs.locationImages.filter(img => img !== null);
        
        let initialShots: Shot[] = [];
        
        if (selectedStyle === 'realestate') {
            // Strict loop based on UPLOADED IMAGES, not AI plan
            initialShots = validLocationImages.map((img, idx) => ({
                shot_number: idx + 1,
                visual_prompt: safeArray(plan.shotPrompts)[idx] || `Tampilkan model di ruangan ${idx + 1}`, // Fallback if AI plan has fewer items
                platformPrompts: plan.platformPrompts?.[idx] || {},
                voiceover_script: safeArray(plan.shotScripts)[idx] || "", 
                imageUrl: null,
                isLoading: true,
                locationImage: img, // DIRECTLY ASSIGN IMAGE
                modelImage: inputs.modelImage
            }));
        } else {
            // Standard behavior for other modes
            initialShots = safeArray(plan.shotPrompts).map((prompt: string, idx: number) => ({
                shot_number: idx + 1,
                visual_prompt: ensureString(prompt),
                platformPrompts: plan.platformPrompts?.[idx] || {},
                voiceover_script: safeArray(plan.shotScripts)[idx] || "", 
                imageUrl: null,
                isLoading: true,
                outfitImage: (selectedStyle === 'treadmill') ? inputs.outfitImages[idx] : null,
                locationImage: null // Not used here
            }));
        }

        setStoryboard(initialShots);
        
        setIsAnalyzing(false); setIsGeneratingImages(true); setProgress('Rendering Visual...');
        
        const updatedShots = [...initialShots];
        const validInputs = CONTENT_STYLES[selectedStyle].inputs;
        const hasCustomBg = inputs.backgroundImage && validInputs.includes('backgroundImage');
        const hasCustomModel = inputs.modelImage && validInputs.includes('modelImage');

        const isValid = (key: string) => {
            if (key === 'productImage') return validInputs.some((k: string) => ['productImage', 'foodImage', 'locationImage', 'outfitImage'].includes(k));
            return validInputs.includes(key);
        };

        for (let i = 0; i < updatedShots.length; i++) {
            let activeRefs = [];
            let currentShotHasModel = hasCustomModel;
            
            // Logic persiapan referensi gambar (tetap ada meski tidak dikirim ke extension)
            if (selectedStyle === 'mannequin') { 
                if (i === 0) { 
                    if (inputs.productImage && isValid('productImage')) activeRefs.push(inputs.productImage);
                    currentShotHasModel = false; 
                } else {
                    if (inputs.modelImage && isValid('modelImage')) activeRefs.push(inputs.modelImage); 
                    if (inputs.productImage && isValid('productImage')) activeRefs.push(inputs.productImage); 
                }
            }
            else if (selectedStyle === 'ugc') {
                if (i === 0) {
                    if (inputs.modelImage && isValid('modelImage')) activeRefs.push(inputs.modelImage);
                } else {
                    if (inputs.modelImage && isValid('modelImage')) activeRefs.push(inputs.modelImage); 
                    if (inputs.productImage && isValid('productImage')) activeRefs.push(inputs.productImage); 
                }
            } 
            else if (selectedStyle === 'presentation') {
                if (inputs.modelImage && isValid('modelImage')) activeRefs.push(inputs.modelImage); 
                if (inputs.productImage && isValid('productImage')) activeRefs.push(inputs.productImage);
                if (inputs.backgroundImage && isValid('backgroundImage')) activeRefs.push(inputs.backgroundImage);
            }
            else if (selectedStyle === 'ads') {
                if (i === 0 || i === 4) {
                     if (inputs.productImage && isValid('productImage')) activeRefs.push(inputs.productImage);
                     if (inputs.modelImage && isValid('modelImage')) activeRefs.push(inputs.modelImage);
                     if (inputs.backgroundImage && isValid('backgroundImage')) activeRefs.push(inputs.backgroundImage);
                } else {
                     if (inputs.productImage && isValid('productImage')) activeRefs.push(inputs.productImage);
                     if (inputs.backgroundImage && isValid('backgroundImage')) activeRefs.push(inputs.backgroundImage);
                }
            }
            else if (selectedStyle === 'treadmill') {
                if (updatedShots[i].outfitImage) activeRefs.push(updatedShots[i].outfitImage);
                if (inputs.modelImage && isValid('modelImage')) activeRefs.push(inputs.modelImage);
                if (inputs.backgroundImage && isValid('backgroundImage')) activeRefs.push(inputs.backgroundImage);
            } 
            else if (selectedStyle === 'realestate') {
                // FORCE MODEL + ROOM PHOTO ORDER
                if (inputs.modelImage) activeRefs.push(inputs.modelImage); // Input 1: Model
                if (updatedShots[i].locationImage) activeRefs.push(updatedShots[i].locationImage); // Input 2: Room
                currentShotHasModel = true; 
            }
            else {
                if (inputs.productImage && isValid('productImage')) activeRefs.push(inputs.productImage);
                if (inputs.modelImage && isValid('modelImage')) activeRefs.push(inputs.modelImage);
                if (inputs.backgroundImage && isValid('backgroundImage')) activeRefs.push(inputs.backgroundImage);
            }

            try {
                // IMPLEMENTASI HYBRID MODE
                // JIKA ADA API KEY -> Pakai Gemini (Lebih Bagus & Konsisten karena kirim gambar referensi)
                if (apiKey && apiKey.length > 10) {
                     const url = await GeminiService.generateImage(apiKey, updatedShots[i].visual_prompt, activeRefs, selectedStyle, hasCustomBg, currentShotHasModel);
                     updatedShots[i].imageUrl = `data:image/png;base64,${url}`;
                } 
                // JIKA TIDAK ADA API KEY -> Pakai Extension (Gratis/Unlimited, hanya teks)
                else {
                     const imageUrl = await generateWithExtension(updatedShots[i].visual_prompt); 
                     updatedShots[i].imageUrl = imageUrl;
                }
            } catch (e) { updatedShots[i].error = "Gagal render: " + String(e); }
            updatedShots[i].isLoading = false;
            setStoryboard([...updatedShots]);
            setProgress(`Shot ${i + 1}/${updatedShots.length} Selesai...`);
        }
        setIsGeneratingImages(false); setProgress('Selesai!');
    } catch (err: any) { console.error(err); setError("Gagal: " + (err.message || String(err))); setIsAnalyzing(false); setIsGeneratingImages(false); }
  };

  const handleRegenerateShot = async (index: number) => {
      const updatedStoryboard = [...storyboard];
      const shot = updatedStoryboard[index];
      updatedStoryboard[index].isLoading = true;
      updatedStoryboard[index].error = null;
      updatedStoryboard[index].imageUrl = null; 
      setStoryboard(updatedStoryboard);
      
      const validInputs = CONTENT_STYLES[selectedStyle].inputs;
      const hasCustomBg = inputs.backgroundImage && validInputs.includes('backgroundImage');
      const hasCustomModel = inputs.modelImage && validInputs.includes('modelImage');
      const isValid = (key: string) => {
          if (key === 'productImage') return validInputs.some((k: string) => ['productImage', 'foodImage', 'locationImage', 'outfitImage'].includes(k));
          return validInputs.includes(key);
      };

      let activeRefs = [];
      let currentShotHasModel = hasCustomModel;

      if (selectedStyle === 'mannequin') {
          if (index === 0) { 
              if (inputs.productImage && isValid('productImage')) activeRefs.push(inputs.productImage);
              currentShotHasModel = false;
          } else {
              if (inputs.modelImage && isValid('modelImage')) activeRefs.push(inputs.modelImage); 
              if (inputs.productImage && isValid('productImage')) activeRefs.push(inputs.productImage); 
          }
      }
      else if (selectedStyle === 'ugc') {
          if (index === 0) {
              if (inputs.modelImage && isValid('modelImage')) activeRefs.push(inputs.modelImage);
          } else {
              if (inputs.modelImage && isValid('modelImage')) activeRefs.push(inputs.modelImage); 
              if (inputs.productImage && isValid('productImage')) activeRefs.push(inputs.productImage);
          }
      } 
      else if (selectedStyle === 'presentation') {
          if (inputs.modelImage && isValid('modelImage')) activeRefs.push(inputs.modelImage); 
          if (inputs.productImage && isValid('productImage')) activeRefs.push(inputs.productImage);
          if (inputs.backgroundImage && isValid('backgroundImage')) activeRefs.push(inputs.backgroundImage);
      }
      else if (selectedStyle === 'ads') {
          if (index === 0 || index === 4) {
               if (inputs.productImage && isValid('productImage')) activeRefs.push(inputs.productImage);
               if (inputs.modelImage && isValid('modelImage')) activeRefs.push(inputs.modelImage);
               if (inputs.backgroundImage && isValid('backgroundImage')) activeRefs.push(inputs.backgroundImage);
          } else {
               if (inputs.productImage && isValid('productImage')) activeRefs.push(inputs.productImage);
               if (inputs.backgroundImage && isValid('backgroundImage')) activeRefs.push(inputs.backgroundImage);
          }
      }
      else if (selectedStyle === 'treadmill') {
          if (updatedStoryboard[index].outfitImage) activeRefs.push(updatedStoryboard[index].outfitImage);
          if (inputs.modelImage && isValid('modelImage')) activeRefs.push(inputs.modelImage);
          if (inputs.backgroundImage && isValid('backgroundImage')) activeRefs.push(inputs.backgroundImage);
      }
      else if (selectedStyle === 'realestate') {
          if (inputs.modelImage) activeRefs.push(inputs.modelImage);
          if (updatedStoryboard[index].locationImage) activeRefs.push(updatedStoryboard[index].locationImage);
          currentShotHasModel = true;
      }
      else {
          if (inputs.productImage && isValid('productImage')) activeRefs.push(inputs.productImage);
          if (inputs.modelImage && isValid('modelImage')) activeRefs.push(inputs.modelImage);
          if (inputs.backgroundImage && isValid('backgroundImage')) activeRefs.push(inputs.backgroundImage);
      }

      try {
          let imageUrl = '';
          // IMPLEMENTASI HYBRID MODE DI REGENERATE
          if (apiKey && apiKey.length > 10) {
             const b64 = await GeminiService.generateImage(apiKey, shot.visual_prompt, activeRefs, selectedStyle, hasCustomBg, currentShotHasModel);
             imageUrl = `data:image/png;base64,${b64}`;
          } else {
             imageUrl = await generateWithExtension(shot.visual_prompt);
          }

          const finalStoryboard = [...storyboard]; 
          finalStoryboard[index].isLoading = false;
          finalStoryboard[index].imageUrl = imageUrl;
          setStoryboard(finalStoryboard);
      } catch (e) {
          const finalStoryboard = [...storyboard];
          finalStoryboard[index].isLoading = false;
          finalStoryboard[index].error = "Regen Gagal";
          setStoryboard(finalStoryboard);
      }
  };

  const handleGenerateAudio = async () => {
    const fullScript = editableScript || metadata?.script_outline;
    if (!fullScript) return setError("Naskah kosong.");
    setProgress(`Generating Audio (${selectedVoice})...`); setError(null);
    try {
      const b64Audio = await GeminiService.generateTTS(apiKey, fullScript, selectedVoice);
      const pcmData = base64ToArrayBuffer(b64Audio);
      const wavBlob = pcmToWav(new Int16Array(pcmData), 1, 24000);
      const url = URL.createObjectURL(wavBlob);
      setAudioUrl(url); setProgress("");
    } catch (err: any) { setError(`Gagal: ${err.message || String(err)}`); setProgress(""); }
  };

  const downloadImages = async () => {
        if (!window.JSZip || storyboard.length === 0) return alert("Belum ada gambar.");
        const zip = new window.JSZip();
        storyboard.forEach((shot, i) => {
            if(shot.imageUrl) zip.file(`scene_${i+1}.png`, shot.imageUrl.split(',')[1], { base64: true });
        });
        const content = await zip.generateAsync({ type: "blob" });
        const link = document.createElement("a");
        link.href = URL.createObjectURL(content);
        link.download = `Campaign_Images.zip`;
        link.click();
  };

  const downloadDoc = () => {
      if (!metadata) return;
      
      let txtContent = `JUDUL: ${ensureString(metadata.title)}\n`;
      txtContent += `HASHTAGS: ${ensureString(metadata.hashtags)}\n\n`;
      txtContent += `==========================================\n`;
      txtContent += `NASKAH (SCRIPT)\n`;
      txtContent += `==========================================\n\n`;
      txtContent += `${ensureString(editableScript)}\n\n`;
      txtContent += `==========================================\n`;
      txtContent += `PROMPTS VISUAL\n`;
      txtContent += `==========================================\n\n`;

      storyboard.forEach((s, i) => {
          txtContent += `SHOT ${i + 1}:\n`;
          txtContent += `Visual: ${ensureString(s.visual_prompt)}\n`;
          
          if (s.platformPrompts) {
              txtContent += `\n[Dreamina Prompt]:\n${ensureString(s.platformPrompts.dreamina)}\n`;
              txtContent += `\n[Grok Prompt]:\n${ensureString(s.platformPrompts.grok)}\n`;
              txtContent += `\n[Meta Prompt]:\n${ensureString(s.platformPrompts.meta)}\n`;
          }
          txtContent += `\n------------------------------------------\n\n`;
      });

      const blob = new Blob([txtContent], { type: 'text/plain' });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `Campaign_Script.txt`;
      link.click();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50 text-slate-800 font-sans selection:bg-indigo-100 relative overflow-x-hidden">
        {/* Welcome Modal */}
        {showWelcome && <WelcomeModal onClose={() => setShowWelcome(false)} />}

        {/* Background Ambient Elements */}
        <div className="fixed inset-0 pointer-events-none z-0">
            <div className="absolute -top-[20%] -left-[10%] w-[60%] h-[60%] rounded-full bg-gradient-to-r from-blue-100 to-indigo-100 blur-[120px] opacity-60"></div>
            <div className="absolute top-[30%] -right-[10%] w-[50%] h-[50%] rounded-full bg-gradient-to-l from-purple-100 to-pink-100 blur-[100px] opacity-50"></div>
        </div>

        {/* Floating Glass Header */}
        <header className="fixed top-0 left-0 right-0 z-50 px-4 py-3">
            <div className="max-w-4xl mx-auto bg-white/70 backdrop-blur-xl border border-white/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-full px-6 py-2 flex items-center justify-between transition-all hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)]">
                <div className="flex items-center gap-3">
                    <img 
                        src="https://github.com/wahyutifty/grog-affi/blob/main/Tentatif.jpg?raw=true" 
                        alt="Logo" 
                        className="w-8 h-8 rounded-full shadow-md object-cover"
                    />
                    <div>
                        <h1 className="text-sm font-bold tracking-tight text-slate-800">TENTATIF VIRTUAL DIRECTOR <span className="text-indigo-600">PRO</span></h1>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-2">v3.27 Ultra Consistency</span>
                </div>
            </div>
        </header>

        <main className="relative z-10 max-w-7xl mx-auto px-4 pt-24 pb-12 flex flex-col items-center gap-8">
            
            {/* CENTRAL INPUT STACK */}
            {!storyboard.length && !isAnalyzing && (
                <div className="w-full max-w-2xl animate-in fade-in slide-in-from-bottom-8 duration-700">
                    <div className="text-center mb-8">
                        <h2 className="text-3xl md:text-4xl font-black text-slate-800 tracking-tight mb-2">Create Magic. <TypewriterText text="Instantly." /></h2>
                        <p className="text-slate-500 font-medium">Studio kreatif otomatis untuk konten viral Anda.</p>
                    </div>

                    <div className="bg-white/60 backdrop-blur-xl border border-white/80 shadow-[0_20px_40px_rgb(0,0,0,0.05)] rounded-[2.5rem] p-8 space-y-8">
                        <div className="space-y-4">
                            <label className="text-xs font-extrabold text-slate-400 uppercase tracking-widest ml-1">1. Pilih Gaya</label>
                            <div className="grid grid-cols-4 gap-2">
                                {Object.values(CONTENT_STYLES).map((style: any) => (
                                    <button key={style.id} onClick={() => setSelectedStyle(style.id)} className={`flex flex-col items-center justify-center p-3 rounded-2xl transition-all duration-300 border ${selectedStyle === style.id ? 'bg-white border-indigo-200 shadow-xl scale-105 z-10' : 'bg-white/40 border-white/50 hover:bg-white/80 hover:shadow-md hover:scale-105'}`}>
                                        <div className={`mb-1 p-2 rounded-full ${selectedStyle === style.id ? 'bg-indigo-50 text-indigo-600' : 'bg-slate-50 text-slate-400'}`}>{style.icon}</div>
                                        <span className={`text-[9px] font-bold text-center ${selectedStyle === style.id ? 'text-slate-800' : 'text-slate-400'}`}>{style.name}</span>
                                    </button>
                                ))}
                            </div>
                            {/* Style Description Box */}
                            <div className="mt-3 p-3 bg-indigo-50/50 border border-indigo-100 rounded-xl text-xs text-slate-600 flex items-start gap-2">
                                <div className="mt-0.5 text-indigo-500"><AlertCircle size={14}/></div>
                                <div>
                                    <span className="font-bold text-indigo-900">{CONTENT_STYLES[selectedStyle].name}:</span> {CONTENT_STYLES[selectedStyle].description}
                                </div>
                            </div>
                        </div>

                        <div className="space-y-4">
                             <label className="text-xs font-extrabold text-slate-400 uppercase tracking-widest ml-1">2. Upload Asset</label>
                             <div className="grid grid-cols-2 gap-4">
                                {CONTENT_STYLES[selectedStyle].inputs.some((i: string) => i.includes('Image') || i === 'realEstateBatch') && selectedStyle !== 'realestate' && selectedStyle !== 'treadmill' && (
                                     <UploadCard 
                                        label={selectedStyle === 'mannequin' ? "1. Foto di Manekin (Wajib)" : "Produk (Wajib)"} 
                                        hasFile={!!inputs.productImage} 
                                        fileData={inputs.productImage} 
                                        onChange={(e) => handleFileUpload(e, 'general')} 
                                        onClear={() => handleClearFile('general')}
                                    />
                                )}
                                
                                {selectedStyle === 'realestate' && (
                                    <div className="col-span-2 grid grid-cols-3 gap-2">
                                        {[0,1,2,3,4,5].map(i => (
                                            <UploadCard 
                                                key={i} 
                                                label={`Ruangan ${i+1}`} 
                                                hasFile={!!inputs.locationImages[i]} 
                                                fileData={inputs.locationImages[i]}
                                                onChange={(e) => handleFileUpload(e, 'location', i)} 
                                                onClear={() => handleClearFile('location', i)}
                                                icon={<Home size={14}/>} 
                                            />
                                        ))}
                                    </div>
                                )}

                                {selectedStyle === 'treadmill' && (
                                    <div className="col-span-2 grid grid-cols-3 gap-2">
                                        {[0,1,2,3,4,5].map(i => (
                                            <UploadCard 
                                                key={i} 
                                                label={`Baju ${i+1}`} 
                                                hasFile={!!inputs.outfitImages[i]}
                                                fileData={inputs.outfitImages[i]} 
                                                onChange={(e) => handleFileUpload(e, 'outfit', i)} 
                                                onClear={() => handleClearFile('outfit', i)}
                                                icon={<ShoppingBag size={14}/>} 
                                            />
                                        ))}
                                    </div>
                                )}

                                {CONTENT_STYLES[selectedStyle].inputs.includes('modelImage') && (
                                     <UploadCard 
                                        label={selectedStyle === 'mannequin' ? "2. Foto Model (Referensi Fit)" : "Model (Opsional)"} 
                                        hasFile={!!inputs.modelImage} 
                                        fileData={inputs.modelImage} 
                                        onChange={(e) => handleFileUpload(e, 'model')} 
                                        onClear={() => handleClearFile('model')}
                                        icon={<User size={16}/>} 
                                    />
                                )}
                                {CONTENT_STYLES[selectedStyle].inputs.includes('backgroundImage') && (
                                     <UploadCard 
                                        label="Background (Opsional)" 
                                        hasFile={!!inputs.backgroundImage} 
                                        fileData={inputs.backgroundImage} 
                                        onChange={(e) => handleFileUpload(e, 'background')} 
                                        onClear={() => handleClearFile('background')}
                                        icon={<ImageIcon size={16}/>} 
                                    />
                                )}
                             </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                             <SelectBox label="Bahasa" icon={<div className="text-slate-400">🌐</div>} value={inputs.language} onChange={(e: any) => setInputs({...inputs, language: e.target.value})} options={LANGUAGES.map(l => ({v: l.id, l: l.name}))} />
                             <SelectBox label="Tone Naskah" icon={<div className="text-slate-400">🖊️</div>} value={inputs.scriptStyle} onChange={(e: any) => setInputs({...inputs, scriptStyle: e.target.value})} options={SCRIPT_STYLES.map(s => ({v: s.id, l: s.name}))} />
                        </div>
                        
                        <div className="relative group">
                            <textarea value={inputs.topic} onChange={(e) => setInputs({...inputs, topic: e.target.value})} placeholder="Jelaskan detail produk atau topik konten..." className="w-full bg-white/50 border border-white/80 rounded-2xl p-4 text-sm text-slate-700 placeholder:text-slate-400 focus:bg-white focus:border-indigo-200 outline-none h-24 shadow-inner resize-none transition-all" />
                        </div>

                        <button onClick={handleGenerateStoryboard} className="w-full py-4 rounded-2xl font-bold text-sm text-white shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all flex items-center justify-center gap-2 bg-slate-900 overflow-hidden relative group">
                            <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-[length:200%_auto] animate-gradient"></div>
                            <span className="relative flex items-center gap-2"><Sparkles size={16} /> Generate Campaign</span>
                        </button>
                         {error && <p className="text-red-500 text-xs text-center bg-red-50 p-2 rounded-lg">{error}</p>}
                    </div>
                </div>
            )}

            {/* PROCESSING STATE */}
            {(isAnalyzing || isGeneratingImages) && (
                <div className="flex flex-col items-center justify-center min-h-[50vh] animate-in fade-in zoom-in duration-500">
                    <div className="relative mb-6">
                        <div className="absolute inset-0 bg-indigo-500 blur-2xl opacity-20 animate-pulse rounded-full"></div>
                        <div className="bg-white p-6 rounded-3xl shadow-xl relative z-10"><Loader2 size={40} className="text-indigo-600 animate-spin" /></div>
                    </div>
                    <h3 className="text-xl font-bold text-slate-800 mb-2">{progress}</h3>
                    <p className="text-slate-400 text-sm">AI sedang bekerja meracik visual & naskah...</p>
                </div>
            )}

            {/* RESULT GALLERY */}
            {storyboard.length > 0 && (
                <div className="w-full animate-in slide-in-from-bottom-12 duration-700">
                    <div className="flex justify-between items-end mb-8 px-4">
                        <div>
                             <h2 className="text-lg md:text-2xl font-bold text-slate-800 mb-1">{ensureString(metadata?.title) || "Campaign Result"}</h2>
                             <div className="flex gap-2">
                                 {metadata?.hashtags && <span className="text-[10px] md:text-xs text-indigo-500 bg-indigo-50 px-2 py-1 rounded-md">{ensureString(metadata.hashtags)}</span>}
                             </div>
                        </div>
                        <div className="flex gap-3">
                             <button onClick={() => { setStoryboard([]); setMetadata(null); }} className="px-4 py-2 bg-white border border-white/60 shadow-sm rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all">+ Buat Baru</button>
                             <div className="h-8 w-px bg-slate-200 mx-1"></div>
                             
                             {/* AUDIO GENERATOR IN HEADER */}
                             {!audioUrl ? (
                                <button onClick={handleGenerateAudio} className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-all flex items-center gap-2"><Mic size={14}/> Buat Audio</button>
                             ) : (
                                <div className="flex items-center gap-2 bg-white border border-indigo-100 rounded-xl p-1 pr-3 shadow-sm">
                                    <button onClick={() => { if(audioRef.current) isPlaying ? audioRef.current.pause() : audioRef.current.play(); setIsPlaying(!isPlaying); }} className="w-8 h-8 bg-indigo-100 text-indigo-600 rounded-lg flex items-center justify-center hover:bg-indigo-200 transition-colors">{isPlaying ? <Pause size={14}/> : <Play size={14}/>}</button>
                                    <span className="text-[10px] font-bold text-indigo-900 uppercase">Voice Ready</span>
                                    <audio ref={audioRef} src={audioUrl} onEnded={() => setIsPlaying(false)} className="hidden" />
                                </div>
                             )}
                        </div>
                    </div>
                    
                    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-12">
                        {/* SCRIPT EDITOR CARD */}
                        <div className="lg:col-span-1">
                             <div className="bg-white/80 backdrop-blur-xl border border-white/60 shadow-lg rounded-3xl p-5 sticky top-24">
                                 <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                                    <FileText size={14}/> Naskah (Edit)
                                 </h3>
                                 <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 mb-3">
                                     <textarea 
                                        value={editableScript}
                                        onChange={(e) => setEditableScript(e.target.value)}
                                        className="w-full h-40 bg-transparent text-xs text-slate-700 font-medium leading-relaxed resize-none outline-none"
                                        placeholder="Naskah akan muncul di sini..."
                                     />
                                     <div className="flex justify-end mt-2">
                                         <button onClick={() => {copyTextToClipboard(editableScript); alert('Copied');}} className="text-[10px] text-indigo-500 font-bold hover:text-indigo-700">Copy</button>
                                     </div>
                                 </div>
                                 
                                 <div className="space-y-2">
                                     <label className="text-[10px] font-bold text-slate-400">Pilih Suara</label>
                                     <SelectBox label="Voice" icon={<Speaker size={12}/>} value={selectedVoice} onChange={(e: any) => setSelectedVoice(e.target.value)} options={VOICE_OPTIONS.map(v => ({v: v.id, l: v.name}))} />
                                 </div>
                             </div>
                        </div>

                        {/* VISUAL GRID */}
                        <div className="lg:col-span-3 grid grid-cols-2 lg:grid-cols-3 gap-3 md:gap-6">
                             {storyboard.map((shot, idx) => (
                                 <GlassShotCard key={idx} shot={shot} index={idx} onRegenerate={handleRegenerateShot} flowLabel={STORY_FLOWS[selectedStyle]?.[idx]?.split(":")[0] || `Shot ${idx+1}`} />
                             ))}
                        </div>
                    </div>

                    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-white/80 backdrop-blur-md border border-white/50 shadow-2xl rounded-2xl p-2 flex gap-2 z-40 transform hover:-translate-y-1 transition-all duration-300">
                         <button onClick={downloadImages} className="px-6 py-3 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-black transition-colors flex items-center gap-2"><Images size={14}/> Download All</button>
                         {audioUrl && (
                             <a href={audioUrl} download="voiceover.wav" className="px-4 py-3 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-xl text-xs font-bold transition-colors flex items-center gap-2"><Music size={14}/> Audio</a>
                         )}
                         <button onClick={downloadDoc} className="px-4 py-3 bg-slate-100 text-slate-600 hover:bg-slate-200 rounded-xl text-xs font-bold transition-colors flex items-center gap-2"><FileDown size={14}/> Doc</button>
                    </div>
                </div>
            )}
        </main>
    </div>
  );
};

export default App;