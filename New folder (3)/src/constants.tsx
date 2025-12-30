import React from 'react';
import { 
  User, Tv, Camera, RefreshCw, Footprints, Building, Wand2, Coffee, Video, Plane
} from 'lucide-react';

export const CONTENT_STYLES: Record<string, any> = {
  ugc: { 
      id: 'ugc', 
      name: 'UGC Review', 
      icon: <User size={18} />, 
      description: 'Review Jujur & Testimoni. Cocok untuk membangun kepercayaan pelanggan (social proof) dengan gaya "orang biasa" yang relatable.', 
      inputs: ['productImage', 'modelImage', 'scriptTopic'] 
  },
  ads: { 
      id: 'ads', 
      name: 'Professional Ads', 
      icon: <Tv size={18} />, 
      description: 'Iklan TV Komersial High-End. Kombinasi model profesional & shot produk sinematik 3D/CGI. Cocok untuk branding mewah.', 
      inputs: ['productImage', 'modelImage', 'scriptTopic'] 
  },
  presentation: { 
      id: 'presentation', 
      name: 'Fashion B-Roll', 
      icon: <Camera size={18} />, 
      description: 'Video Fashion Profesional (1 BG, 1 Model). Fokus gerakan model & outfit. Shot 1 Fisheye.', 
      inputs: ['productImage', 'scriptTopic', 'modelImage', 'backgroundImage'] 
  },
  mannequin: { 
      id: 'mannequin', 
      name: 'Mannequin 2 Shot', 
      icon: <RefreshCw size={18} />, 
      description: 'Display Fashion Simpel. Shot 1: Mannequin Setengah Badan (Fokus Baju). Shot 2: On-Model.', 
      inputs: ['productImage', 'modelImage'] 
  },
  treadmill: { 
      id: 'treadmill', 
      name: 'Runway Loop', 
      icon: <Footprints size={18} />, 
      description: 'Video Looping Cepat. Model berjalan di tempat (treadmill) untuk showcase banyak outfit secara bergantian.', 
      inputs: ['special_batch_mode', 'modelImage', 'backgroundImage'] 
  },
  realestate: { 
      id: 'realestate', 
      name: 'Real Estate Tour', 
      icon: <Building size={18} />, 
      description: 'Tur Properti Realistis. Model akan berinteraksi (duduk/tidur/minum) sesuai fungsi ruangan.', 
      inputs: ['modelImage', 'realEstateBatch'] 
  },
  aesthetic: { 
      id: 'aesthetic', 
      name: 'Aesthetic POV', 
      icon: <Wand2 size={18} />, 
      description: 'POV Tangan Estetik. 5 Shot Story (Pegang->Close Up->Pakai).', 
      inputs: ['productImage', 'backgroundImage'] 
  },
  foodie: { 
      id: 'foodie', 
      name: 'Foodie Ad', 
      icon: <Coffee size={18} />, 
      description: 'Sinematik Kuliner. Shot makro makanan yang menggugah selera dengan lighting dramatis. Cocok untuk F&B.', 
      inputs: ['foodImage', 'scriptTopic', 'modelImage'] 
  },
  cinematic: { 
      id: 'cinematic', 
      name: 'Cinematic', 
      icon: <Video size={18} />, 
      description: 'Gaya Film Layar Lebar. Mengutamakan lighting dramatis dan komposisi artistik. Cocok untuk fashion high-end atau story.', 
      inputs: ['outfitImage', 'modelImage', 'mood'] 
  },
  travel: { 
      id: 'travel', 
      name: 'Travel Vlog', 
      icon: <Plane size={18} />, 
      description: 'Vlog Liburan & Wisata. Menampilkan experience lokasi wisata dan keindahan alam bersama model.', 
      inputs: ['locationImage', 'modelImage'] 
  }
};

export const STORY_FLOWS: Record<string, string[]> = {
    ugc: ["SHOT 1: MASALAH", "SHOT 2: TRANSISI", "SHOT 3: SOLUSI", "SHOT 4: DEMO", "SHOT 5: CTA"],
    ads: ["SHOT 1: MODEL", "SHOT 2: B-ROLL", "SHOT 3: B-ROLL", "SHOT 4: B-ROLL", "SHOT 5: MODEL"],
    presentation: ["SHOT 1: HIGH ANGLE", "SHOT 2: ELEGANT WALK", "SHOT 3: DYNAMIC TURN", "SHOT 4: ANGLE", "SHOT 5: VIBE"],
    mannequin: [
        "SHOT 1: MANNEQUIN DISPLAY", 
        "SHOT 2: ON-MODEL REVEAL"
    ],
    realestate: [
        "RUANG 1: LIFESTYLE",
        "RUANG 2: LIFESTYLE",
        "RUANG 3: LIFESTYLE",
        "RUANG 4: LIFESTYLE",
        "RUANG 5: LIFESTYLE"
    ],
    aesthetic: [
        "SHOT 1: HOLDING (Pegang Produk)",
        "SHOT 2: CLOSE UP (Didekatkan ke Kamera)",
        "SHOT 3: ACTIVATION (Buka/Hidupkan)",
        "SHOT 4: USAGE (Pakai/Oles/Semprot)",
        "SHOT 5: HOLDING AGAIN (Pegang Lagi/Closing)"
    ]
};

export const LANGUAGES = [ { id: 'Indonesian', name: 'Bahasa Indonesia (ID)' }, { id: 'Malay', name: 'Bahasa Melayu (MY)' }, { id: 'English', name: 'English (US)' } ];
export const SCRIPT_STYLES = [ { id: 'Direct & Clear', name: 'Jelas (Direct)' }, { id: 'Poetic', name: 'Puitis' }, { id: 'Casual', name: 'Santai (Gaul)' }, { id: 'Professional', name: 'Profesional' }, { id: 'Hype', name: 'Hype (Racun)' } ];
export const VOICE_OPTIONS = [ { id: 'Puck', name: 'Pria - Ramah' }, { id: 'Fenrir', name: 'Pria - Berat' }, { id: 'Charon', name: 'Pria - Narator' }, { id: 'Kore', name: 'Wanita - Ceria' }, { id: 'Aoede', name: 'Wanita - Elegan' }, { id: 'Leda', name: 'Wanita - Story' } ];
