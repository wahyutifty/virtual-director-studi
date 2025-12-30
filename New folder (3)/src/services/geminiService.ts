import { Inputs, CreativePlan } from '../types';
import { CONTENT_STYLES, STORY_FLOWS } from '../constants';
import { ensureString, safeArray } from '../utils';

const buildCreativePlanPayload = (style: string, lang: string, description: string, scriptStyle: string, fileCount: number) => {
    let shotStructure = `${5} SHOTS WAJIB.`;
    
    if (style === 'treadmill') {
        shotStructure = `${fileCount} SHOTS LOOPING. KONSEP: Model berjalan di Walking Pad (Treadmill) menghadap kamera (Front View). SETIAP SHOT adalah looping yang sama, dengan model yang sama dan background yang sama, HANYA BAJU YANG BERUBAH.`;
    } else if (style === 'mannequin') {
        shotStructure = `2 SHOTS WAJIB. Shot 1: Mannequin Display (Half Body/Hanger). Shot 2: On-Model (Pemakaian Real).`;
    } else if (style === 'realestate') {
        shotStructure = `${fileCount} SHOTS TOTAL (1 SHOT PER ROOM). Urutan: Room 1, Room 2, dst. Deteksi fungsi ruangan dari gambar dan tentukan pose model yang sesuai.`;
    } else if (STORY_FLOWS[style]) {
        shotStructure = `${STORY_FLOWS[style].length} SHOTS: ${STORY_FLOWS[style].join(' -> ')}.`;
    }

    let extraInstructions = "";
    if (style === 'ugc') {
        extraInstructions = `
        MODE UGC:
        1. REALISME: Raw Footage style.
        2. INTERAKSI: Model memegang, menunjuk, atau menggunakan produk. JANGAN HANYA DITARUH.
        3. SHOT 1 (MASALAH): Tampilkan masalah/barang rusak.
        4. SHOT 2 (TRANSISI): Model MEMEGANG produk, menunjukkan kemasan/detail fisik ke kamera (First Impression).
        5. SHOT 3 (SOLUSI): Baru di sini produk mulai digunakan/ diaplikasikan (Action shot).
        `;
    } else if (style === 'aesthetic') {
        extraInstructions = `
        MODE AESTHETIC POV (HANDS ONLY):
        1. KONSEP: Point of View (POV) Shot yang sangat estetik dan calming.
        2. SUBJEK: HANYA TANGAN (Hands Only) yang terlihat memegang atau berinteraksi dengan produk.
        3. ALUR CERITA (STRICT):
           - SHOT 1: HOLDING. Tangan memegang produk dengan lembut (Introduction).
           - SHOT 2: CLOSE UP. Produk didekatkan ke lensa kamera (Extreme Close Up).
           - SHOT 3: ACTIVATION. Aksi Menghidupkan/Membuka produk (tutup dibuka, tombol ditekan).
           - SHOT 4: USAGE. Aksi Menggunakan produk (tekstur keluar, dioles ke tangan, disemprot).
           - SHOT 5: HOLDING. Tangan memegang produk lagi (CTA/Closing).
        4. BACKGROUND: KONSISTENSI MUTLAK. Jangan ubah background antar shot. GUNAKAN 'ENVIRONMENT LOCK'.
        `;
    } else if (style === 'ads') {
        extraInstructions = `
        MODE PROFESSIONAL ADS (HYBRID MODEL & B-ROLL):
        1. STRUKTUR:
           - SHOT 1: MODEL (Medium shot) memegang produk dengan elegan/profesional.
           - SHOT 2, 3, 4: B-ROLL (Close up produk). Bisa gaya CGI/3D/Cinematic. TIDAK ADA MANUSIA. Fokus estetika produk.
           - SHOT 5: MODEL (Medium shot) tersenyum/merekomendasikan produk.
        2. STYLE: High-end TV Commercial. Lighting studio dramatis.
        `;
    } else if (style === 'mannequin') {
        extraInstructions = `
        MODE MANNEQUIN (RETAIL DISPLAY):
        1. KONSEP: Simpel 2 Shot. Display Produk -> Pemakaian.
        2. SHOT 1 (DISPLAY): HANYA BAJU pada manekin setengah badan (Half Body Mannequin) atau hanger estetik. Fokus pada produk. TIDAK ADA ORANG.
        3. SHOT 2 (ON MODEL): Model asli memakai baju tersebut.
        `;
    } else if (style === 'presentation') { // FASHION B-ROLL
        extraInstructions = `
        MODE FASHION B-ROLL:
        1. VIBE UTAMA: "ELEGANT & PROFESSIONAL". Model harus terlihat seperti model runway/majalah profesional.
        2. GERAKAN TUBUH: Fokus pada bahasa tubuh yang luwes (fluid), elegan, dan berkelas. Hindari pose kaku.
        3. CAMERA: 
           - SHOT 1: WAJIB HIGH ANGLE + FISHEYE (Efek unik/trendy).
           - SHOT 2-5: Cinematic angles yang menonjolkan keanggunan gerakan dan outfit.
        4. BACKGROUND: KONSISTENSI ADALAH KUNCI. Background TIDAK BOLEH BERUBAH antar shot.
        5. STRUKTUR SHOT:
           - SHOT 1: HIGH ANGLE + FISHEYE LENS. Model posing cool/trendy.
           - SHOT 2: ELEGANT WALK (Model berjalan pelan dan anggun).
           - SHOT 3: DYNAMIC TURN (Model berputar pelan menunjukkan flow baju).
           - SHOT 4: SIDE/BACK ANGLE (Siluet estetis).
           - SHOT 5: CONFIDENT GAZE (Tatapan mata ke kamera, fierce/elegant).
        `;
    } else if (style === 'realestate') {
        extraInstructions = `
        MODE REAL ESTATE (LIFESTYLE TOUR):
        1. TUGAS: Buat prompt visual untuk setiap ruangan yang diupload.
        2. KONTEKS & INTERAKSI (WAJIB):
           - Sesuaikan pose model dengan FUNGSI RUANGAN.
           - Ruang Tamu: Duduk santai di sofa, memegang majalah/remot, atau berdiri menikmati pemandangan.
           - Dapur: Memegang cangkir kopi, memotong buah, atau bersandar di counter.
           - Kamar Tidur: Duduk/berbaring di kasur, membaca buku, atau stretching.
           - Kamar Mandi: Di depan cermin (skincare) atau di bathtub.
           - Kolam Renang: Duduk di pinggir kolam, memegang minuman dingin.
        3. VIBE: Relax, Luxury, Homey.
        `;
    }

    return { 
        systemInstruction: `
        Anda adalah AI Creative Director untuk AI Virtual Director PRO.
        
        BAHASA: Gunakan Bahasa Indonesia yang deskriptif dan detail untuk semua visual prompt dan script.
        
        ATURAN VISUAL UTAMA: 
        1. **BACKGROUND**: Wajib konsisten (kecuali mode Ads/Mannequin yg boleh variasi artistic).
        2. **ANTI-WHITE BG**: Hindari putih polos membosankan.
        3. **MODEL**: WAJIB ASIAN / INDONESIAN LOOKING (Black/Dark Brown Hair, Asian features). Jangan generate wajah Western/Bule kecuali diminta.
        4. **KONSISTENSI PRODUK (WAJIB)**: 
           - Analisis gambar produk input dengan sangat detail (warna, jenis kerah, panjang lengan, tekstur).
           - Tuliskan deskripsi fisik produk ini secara eksplisit di "consistency_profile".
           - Gunakan deskripsi ini di SETIAP shot prompt untuk mencegah halusinasi AI (misal: jangan ubah kaos hitam jadi kemeja abu).

        PENTING: SEMUA PROMPT (termasuk untuk Dreamina, Grok, Meta) WAJIB DALAM BAHASA INDONESIA.
        
        RUMUS PROMPT KHUSUS PLATFORM:
        1. **Dreamina & Meta**: [Deskripsi Visual Detail (Sebutkan Warna & Jenis Baju secara Eksplisit) + Gerakan Kamera Slow Motion] + "--negative_prompt gerakan berlebihan, morphing, perubahan warna baju, baju berbeda, tangan aneh, distorsi"
        2. **Grok**: [Deskripsi Visual Detail] + "--script" "[Tulis potongan naskah PENDEK khusus untuk shot ini saja]" + "--negative_prompt gerakan berlebihan, morphing, perubahan warna baju, baju berbeda, tangan aneh, distorsi"
        
        ${extraInstructions}
        
        OUTPUT JSON ONLY: 
        { 
            "tiktokScript": "Naskah narasi lengkap (Max 60 kata)", 
            "shotScripts": ["Naskah pendek shot 1 (untuk lip sync)", "Naskah pendek shot 2", ...],
            "shotPrompts": ["Deskripsi Visual Prompt 1 (Bahasa Indonesia)", ...], 
            "platformPrompts": [
                { 
                    "dreamina": "Prompt lengkap Dreamina (Bahasa Indonesia) sesuai rumus...", 
                    "grok": "Prompt lengkap Grok (Bahasa Indonesia) sesuai rumus...", 
                    "meta": "Prompt lengkap Meta (Bahasa Indonesia) sesuai rumus..." 
                }, 
                ... (sesuai jumlah shot)
            ],
            "tiktokMetadata": { "keywords": ["tag1"], "description": "Judul" },
            "consistency_profile": "Ringkasan visual (Model Asia, Deskripsi Baju Detail: Warna, Jenis, Tekstur)"
        }`,
        userQuery: `Buat konten: ${description}. Gaya: ${style}. Bahasa: ${lang}. Tone: ${scriptStyle}. Struktur: ${shotStructure}`
    };
};

export const GeminiService = {
    getCreativePlan: async (apiKey: string, style: string, files: Inputs, description: string, language: string, scriptStyle: string): Promise<CreativePlan> => {
        let dynamicCount = 5;
        if (style === 'treadmill') dynamicCount = files.outfitImages.filter(x => x).length || 5;
        if (style === 'realestate') dynamicCount = files.locationImages.filter(x => x).length || 5;

        // 1. BYPASS MODE: Jika API Key kosong, kita buat Rencana Dummy biar langsung ke tahap Generate Gambar
        if (!apiKey || apiKey.trim() === "") {
            console.warn("⚠️ API Key kosong. Menggunakan Mode Dummy Plan.");
            const dummyShots = Array(dynamicCount).fill(0).map((_, i) => ({
                 visual_prompt: `Shot ${i+1}: ${description || 'Konten kreatif'}. Gaya ${style}. (Mode Tanpa API Key)`,
                 voiceover_script: `Ini adalah naskah dummy untuk shot ${i+1}. Silakan edit naskah ini.`
            }));
            
            return {
                tiktokMetadata: { description: "Draft Campaign (No API Key)", keywords: ["ai", "content", "viral"] },
                tiktokScript: "Ini adalah naskah dummy karena API Key Gemini kosong. Silakan isi API Key untuk hasil cerdas.",
                shotPrompts: dummyShots.map(s => s.visual_prompt),
                shotScripts: dummyShots.map(s => s.voiceover_script),
                platformPrompts: [],
                consistency_profile: "Mode Tanpa API Key - Deskripsi visual tidak tersedia."
            };
        }

        const imageParts: any[] = [];
        const addImg = (f: any) => { if(f && f.data) imageParts.push({ inlineData: { mimeType: f.mimeType, data: f.data } }); };
        
        const validInputs = CONTENT_STYLES[style].inputs;
        const isValid = (key: string) => {
            if (key === 'productImage') return validInputs.some((k: string) => ['productImage', 'foodImage', 'locationImage', 'outfitImage'].includes(k));
            return validInputs.includes(key);
        };

        if (isValid('productImage')) addImg(files.productImage);
        if (isValid('modelImage')) addImg(files.modelImage);
        if (isValid('backgroundImage')) addImg(files.backgroundImage);
        if (style === 'treadmill') files.outfitImages.filter(x => x).forEach(addImg);
        if (style === 'realestate') files.locationImages.filter(x => x).forEach(addImg);

        const { systemInstruction, userQuery } = buildCreativePlanPayload(style, language, description, scriptStyle, dynamicCount);

        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                systemInstruction: { parts: [{ text: systemInstruction }] },
                contents: [{ parts: [{ text: userQuery }, ...imageParts] }],
                generationConfig: { responseMimeType: "application/json" }
            })
        });

        const data = await response.json();
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!text) throw new Error("Gagal membuat rencana.");
        
        try {
            return JSON.parse(text);
        } catch (e) {
            const cleanText = text.replace(/```json|```/g, "").trim();
            return JSON.parse(cleanText);
        }
    },

    generateImage: async (apiKey: string, prompt: string, activeFiles: any[], style: string, hasCustomBg: boolean, hasCustomModel: boolean) => {
        let negative = "background putih, background studio, background polos, teks, grafis, watermark, rambut pirang, mata biru, wajah barat, background asli, background sumber, background input";
        let styleDirective = "GAYA: RAW, OTENTIK, REALISTIS. MODEL: WAJAH ASIA/INDONESIA.";
        let strongPrompt = "";

        let consistencyDirective = "";
        if (style !== 'treadmill' && style !== 'aesthetic') {
            consistencyDirective = `
            PROTOKOL KONSISTENSI BAJU (SANGAT PENTING):
            1. ANALISIS GAMBAR INPUT (OUTFIT) SECARA MENDALAM. Perhatikan WARNA (Hex/Tone), JENIS (Kaos/Kemeja/Jaket), KERAH, dan LENGAN.
            2. KLONING VISUAL: Kamu WAJIB menyalin outfit ini PERSIS ke dalam gambar output.
            3. DILARANG KERAS: Mengubah warna (misal: Hitam jadi Abu), mengubah jenis (Kaos jadi Kemeja), atau menambah motif.
            4. JIKA GAMBAR BURAM, prioritaskan warna dominan dari input.
            5. JANGAN biarkan lighting mengubah warna baju secara drastis. Hitam harus tetap Hitam Pekat.
            `;
            
            negative += ", warna baju berubah, model baju berubah, kaos jadi kemeja, warna pudar, abu-abu (jika hitam), putih (jika hitam)";
        }

        if (style === 'aesthetic') {
            styleDirective = "GAYA: POV SHOT. HANYA TANGAN YANG TERLIHAT. ESTETIK.";
            negative += ", wajah, kepala, badan, kaki, orang utuh, tubuh manusia, selfie, model full body, background berubah";
            let bgInstruction = hasCustomBg 
                ? "BACKGROUND: GUNAKAN GAMBAR REFERENSI BACKGROUND YANG DIBERIKAN SECARA PERSIS. JANGAN UBAH LOKASI." 
                : "BACKGROUND: Aesthetic, dreamy, soft focus background (Cream/Pastel/Nature). KONSISTEN UNTUK SEMUA SHOT.";

            strongPrompt = `
                TUGAS: POV HAND SHOT.
                REFERENSI INPUT: GAMBAR PRODUK.
                INSTRUKSI: Tampilkan tangan manusia (tanpa wajah/tubuh) sedang memegang/berinteraksi dengan produk.
                AKSI: ${prompt}
                ${bgInstruction}
                (8k, Fotorealistik, Soft Lighting, POV)
            `;
        }
        else if (style === 'mannequin') {
            if (!hasCustomModel) { 
                 styleDirective = "GAYA: FOTOGRAFI PRODUK FASHION. MANEKIN SETENGAH BADAN ATAU TAMPILAN GANTUNGAN.";
                 negative += ", manusia, model, wajah, tubuh, kulit, tangan, kaki, kepala, baju terdistorsi, background berantakan, manekin full body";
                 let bgInstruction = "BACKGROUND: Background studio netral dan bersih untuk menonjolkan produk.";
                 
                 strongPrompt = `
                    TUGAS: RENDER MANEKIN SETENGAH BADAN.
                    REFERENSI INPUT: GAMBAR PRODUK yang disediakan.
                    INSTRUKSI: Tampilkan item pakaian pada MANEKIN SETENGAH BADAN atau GANTUNGAN. Fokus pada torso/bentuk.
                    AKSI: ${prompt}
                    ${bgInstruction}
                    ${consistencyDirective}
                    (Fotografi Produk Berkualitas Tinggi, 8k, Pencahayaan Lembut)
                `;
            } else {
                styleDirective = "GAYA: KATALOG FASHION ON-MODEL.";
                strongPrompt = `
                    TUGAS: PEMOTRETAN MODEL FASHION.
                    INPUT 1: REFERENSI MODEL (Gunakan wajah/tubuh ini).
                    INPUT 2: REFERENSI PRODUK (Gunakan outfit ini).
                    INSTRUKSI: Model dari Input 1 memakai outfit dari Input 2.
                    AKSI: ${prompt}
                    ${consistencyDirective}
                    (Fotorealistik, 8k)
                `;
            }
        }
        else if (style === 'realestate') {
            styleDirective = "GAYA: FOTOGRAFI LIFESTYLE REAL ESTATE MEWAH.";
            negative += ", ruangan terdistorsi, berantakan, resolusi rendah, anatomi buruk, baju berubah, wajah berubah, model melayang, tangan kosong";
            
            strongPrompt = `
                TUGAS: KOMPOSIT LIFESTYLE REAL ESTATE (SADAR KONTEKS).
                INPUT 1: REFERENSI MODEL (Wajah & Outfit).
                INPUT 2: REFERENSI RUANGAN (Background).
                
                INSTRUKSI:
                1. LINGKUNGAN: Gunakan INPUT 2 (Ruangan) PERSIS sebagai background. Jangan ubah struktur ruangan.
                2. SEGMENTASI: EKSTRAK model dari INPUT 1.
                3. KOMPOSIT: Tempatkan model yang diekstrak ke dalam Ruangan INPUT 2 secara alami.
                4. KONSISTENSI: WAJIB GUNAKAN WAJAH DAN OUTFIT PERSIS dari INPUT 1.
                5. AKSI & INTERAKSI: ${prompt}
                   - Pastikan model berinteraksi dengan lingkungan (misal: duduk di sofa, memegang cangkir, bersandar di dinding).
                6. PENCAHAYAAN: Berikan bayangan dari model ke lantai/furniture ruangan agar sesuai dengan pencahayaan ruangan.
                ${consistencyDirective}
                
                (8k, Fotorealistik, Gaya Architectural Digest)
            `;
        }
        else if (style === 'presentation') {
             let refCount = 0;
             let modelRef = "", productRef = "", bgRef = "";
             if (hasCustomModel) { refCount++; modelRef = `GAMBAR ${refCount}: REFERENSI MODEL (Gunakan Wajah/Tubuh ini).`; }
             refCount++; productRef = `GAMBAR ${refCount}: REFERENSI OUTFIT (Gunakan Pakaian ini).`;
             if (hasCustomBg) { refCount++; bgRef = `GAMBAR ${refCount}: REFERENSI BACKGROUND (Gunakan Lingkungan ini).`; }
             
             let bgInstruction = hasCustomBg 
                ? "Cocokkan PERSIS dengan [REFERENSI BACKGROUND]. JANGAN ubah lokasi." 
                : "GUNAKAN BACKGROUND STUDIO FASHION MINIMALIS YANG BERSIH (Warna Netral). Jaga konsistensi.";

             strongPrompt = `
                TUGAS: GENERASI FASHION B-ROLL (KONSISTENSI KETAT).
                REFERENSI INPUT: ${modelRef} ${productRef} ${bgRef}
                INSTRUKSI:
                1. SUBJEK: Orang dari [REFERENSI MODEL] memakai pakaian dari [REFERENSI OUTFIT].
                2. BACKGROUND: ${bgInstruction}
                3. AKSI: ${prompt}
                4. KONSISTENSI: PERTAHANKAN WAJAH, TUBUH, DAN BACKGROUND PERSIS SAMA seperti referensi. HANYA UBAH POSE/ANGLE.
                ${consistencyDirective}
                NEGATIVE: ${negative}, cgi, render 3d, kartun, ilustrasi, pose kaku, background berantakan
                (8k, Fotorealistik, High Fashion)
             `;
        } 
        else {
            if (style === 'ads') {
                styleDirective = "GAYA: IKLAN TV KELAS ATAS. CAMPURAN MODEL ASIA REALISTIS & SHOT PRODUK CGI 3D.";
                negative += ", kualitas rendah, buram, amatir, wajah terdistorsi, tangan buruk"; 
            } else {
                 negative += ", cgi, render 3d, kartun, ilustrasi, objek melayang, palsu, kulit plastik";
            }

            let backgroundDirective = "";
            if (hasCustomBg) {
                 backgroundDirective = "INSTRUKSI BACKGROUND: GUNAKAN GAMBAR REFERENSI BACKGROUND YANG DIBERIKAN. GABUNGKAN PRODUK/MODEL SECARA NATURAL KE DALAM BACKGROUND INI. SESUAIKAN PENCAHAYAAN DAN PERSPEKTIF.";
            } else {
                 backgroundDirective = `
                 INSTRUKSI BACKGROUND (PENTING): 
                 1. ISOLASI SUBJEK: Deteksi model/orang dalam gambar input.
                 2. HAPUS BACKGROUND: Buang sepenuhnya background asli dari gambar input (Cut out).
                 3. GENERATE BARU: Buat background baru yang 100% berbeda sesuai deskripsi: "${prompt}".
                 4. LARANGAN: Background asli foto input TIDAK BOLEH MUNCUL SEDIKITPUN.
                 `;
            }

            let modelDirective = "MODEL: WAJAH ASIA/INDONESIA.";
            if (hasCustomModel) {
                modelDirective = `
                 !!! ISOLASI WAJAH & TUBUH !!!
                 1. **SUMBER**: Gunakan orang dari "REFERENSI MODEL".
                 2. **ISOLASI**: EKSTRAK orang dari background Referensi Model. ABAIKAN background Referensi Model.
                 3. **AKSI**: Tempatkan orang yang diekstrak ini ke dalam scene target.
                 4. **KUNCI WAJAH**: Pastikan wajah cocok persis dengan Referensi Model.
                `;
            }

            strongPrompt = `
                DIREKTIF VISUAL KETAT:
                ${styleDirective}
                ${modelDirective}
                ${backgroundDirective}
                ${consistencyDirective}
                
                ATURAN MODEL:
                - FITUR ASIA / INDONESIA (Rambut gelap, warna kulit hangat).
                
                NEGATIVE: ${negative}, background asli, background lama, sisa background, tembok asli, ruangan asli, kebocoran background
                AKSI: ${prompt}
                (Resolusi 8k, High Fidelity)
            `;
        }

        const imageParts = activeFiles.map(f => ({ inlineData: { mimeType: f.mimeType || 'image/png', data: f.data } }));
        
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image-preview:generateContent?key=${apiKey}`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts: [{ text: strongPrompt }, ...imageParts] }],
                generationConfig: { responseModalities: ["IMAGE"], sampleCount: 1 }
            })
        });
        const data = await response.json();
        const b64 = data.candidates?.[0]?.content?.parts?.find((p: any) => p.inlineData)?.inlineData?.data;
        if (!b64) throw new Error("Gagal generate gambar");
        return b64;
    },

    generateTTS: async (apiKey: string, text: string, voice: string) => {
        const payload = {
            contents: [{ parts: [{ text }] }],
            generationConfig: {
                responseModalities: ["AUDIO"],
                speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } }
            }
        };
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${apiKey}`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
        });
        const data = await response.json();
        const audioData = data.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (!audioData) throw new Error("Gagal generate audio");
        return audioData;
    }
};